import {useEffect, useState} from 'react'
import {Loader2, Save, Trash2} from 'lucide-react'
import {useAuth} from '../auth'
import {useDB} from '../store'
import {BrandMark, brandingFromPayload, useBranding} from '../branding'
import {Btn, Card, FileBtn, Lbl, cx, inp} from '../ui'

/**
 * Settings -> Company. The company name, short name, tagline and logo in one
 * place; saving updates the whole shell immediately, without a reload.
 *
 * API mode writes /settings/branding and the logo endpoints; demo mode writes
 * settings.branding in the local store and keeps the logo as a data URL. The
 * client checks the same logo rules as the server so a bad file never travels.
 */

const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const MAX_BYTES = 1024 * 1024
const MIN_PIXELS = 64
const MAX_PIXELS = 2000
const NAME_MAX = 80
const TAGLINE_MAX = 120
const SHORT_NAME_MAX = 30

/** Same rules the API enforces, checked before the file leaves the browser. */
function inspectLogo(file) {
  return new Promise((resolve, reject) => {
    if (!LOGO_TYPES.includes(file.type)) {
      reject('The logo must be a PNG, JPG or WebP image.')
      return
    }

    if (file.size > MAX_BYTES) {
      reject('The logo may not be larger than 1 MB.')
      return
    }

    const url = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(url)
      if (image.naturalWidth > MAX_PIXELS || image.naturalHeight > MAX_PIXELS) {
        reject('The logo may not be larger than 2000 × 2000 pixels.')
      } else if (image.naturalWidth < MIN_PIXELS || image.naturalHeight < MIN_PIXELS) {
        reject('The logo must be at least 64 × 64 pixels.')
      } else {
        resolve()
      }
    }

    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject('That file is not a readable image.')
    }

    image.src = url
  })
}

const readDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('That file could not be read.'))
    reader.readAsDataURL(file)
  })

const FIELD_NAMES = {name: 'name', tagline: 'tagline', shortName: 'shortName', logo: 'logo'}

export default function SettingsCompany() {
  const {enabled, api, can} = useAuth()
  const {db, setSettings} = useDB()
  const brand = useBranding()
  const editable = !enabled || can('settings.edit')

  const [form, setForm] = useState({name: brand.name, shortName: brand.shortName, tagline: brand.tagline})
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [logoBusy, setLogoBusy] = useState(false)
  const [logoPreview, setLogoPreview] = useState('')

  // API mode may finish loading branding after this tab mounts.
  useEffect(() => {
    setForm({name: brand.name, shortName: brand.shortName, tagline: brand.tagline})
  }, [brand.name, brand.shortName, brand.tagline])

  const set = (key, value) => {
    setForm((current) => ({...current, [key]: value}))
    setErrors((current) => ({...current, [key]: ''}))
    setMessage('')
  }

  const fail = (caught) => {
    const bag = caught?.payload?.errors || {}
    const next = {}

    Object.entries(bag).forEach(([key, value]) => {
      next[FIELD_NAMES[key] || key] = Array.isArray(value) ? value[0] : String(value)
    })

    if (Object.keys(next).length) setErrors(next)
    else setError(caught?.message || 'Unable to save the company details.')
  }

  const save = async (event) => {
    event.preventDefault()
    setErrors({})
    setError('')
    setMessage('')

    const payload = {
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      shortName: form.shortName.trim(),
    }

    if (payload.name.length < 2) {
      setErrors({name: 'The company name must be at least 2 characters.'})
      return
    }

    setSaving(true)

    try {
      if (enabled) {
        const response = await api.put('/settings/branding', payload)
        brand.apply(brandingFromPayload(response))
        setMessage('Company details saved.')
      } else {
        const stored = db.settings.branding || {}
        setSettings({
          branding: {
            ...stored,
            company_name: payload.name,
            company_tagline: payload.tagline || 'Recruitment Management System',
            company_short_name: payload.shortName,
          },
        })
        brand.apply({
          name: payload.name,
          tagline: payload.tagline || 'Recruitment Management System',
          shortName: payload.shortName,
        })
        setMessage('Company details saved on this device.')
      }
    } catch (caught) {
      fail(caught)
    } finally {
      setSaving(false)
    }
  }

  const upload = async (file) => {
    if (!file) return

    setErrors((current) => ({...current, logo: ''}))
    setError('')
    setMessage('')

    try {
      await inspectLogo(file)
    } catch (reason) {
      setErrors((current) => ({...current, logo: String(reason)}))
      return
    }

    setLogoBusy(true)

    try {
      const preview = await readDataUrl(file)
      setLogoPreview(preview)

      if (enabled) {
        const body = new FormData()
        body.append('logo', file)
        const response = await api.post('/settings/branding/logo', body)
        brand.apply(brandingFromPayload(response))
        setMessage('Logo updated.')
      } else {
        const stored = db.settings.branding || {}
        setSettings({branding: {...stored, logo: preview}})
        brand.apply({logoUrl: preview})
        setMessage('Logo updated on this device.')
      }
    } catch (caught) {
      fail(caught)
    } finally {
      setLogoBusy(false)
      setLogoPreview('')
    }
  }

  const removeLogo = async () => {
    setLogoBusy(true)
    setErrors((current) => ({...current, logo: ''}))
    setError('')
    setMessage('')

    try {
      if (enabled) {
        const response = await api.delete('/settings/branding/logo')
        brand.apply(brandingFromPayload(response))
        setMessage('Logo removed.')
      } else {
        const stored = db.settings.branding || {}
        setSettings({branding: {...stored, logo: ''}})
        brand.apply({logoUrl: ''})
        setMessage('Logo removed on this device.')
      }
    } catch (caught) {
      fail(caught)
    } finally {
      setLogoBusy(false)
    }
  }

  const preview = {name: form.name || brand.name, logoUrl: logoPreview || brand.logoUrl}

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="space-y-4">
        <Card title="Company identity">
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Lbl l="Company name *" err={errors.name}>
                <input
                  className={inp}
                  value={form.name}
                  onChange={(event) => set('name', event.target.value)}
                  maxLength={NAME_MAX}
                  disabled={!editable}
                  placeholder="Company name"
                />
              </Lbl>
              <Lbl l="Short name" err={errors.shortName}>
                <input
                  className={inp}
                  value={form.shortName}
                  onChange={(event) => set('shortName', event.target.value)}
                  maxLength={SHORT_NAME_MAX}
                  disabled={!editable}
                  placeholder="Optional"
                />
              </Lbl>
              <Lbl l="Tagline" err={errors.tagline} span>
                <input
                  className={inp}
                  value={form.tagline}
                  onChange={(event) => set('tagline', event.target.value)}
                  maxLength={TAGLINE_MAX}
                  disabled={!editable}
                  placeholder="Recruitment Management System"
                />
              </Lbl>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              The short name is used in the sidebar when it is set, otherwise the full name. The tagline sits under it
              on the sidebar, the login screen and in the account menu.
            </p>

            {!editable && (
              <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                You have view-only access to company settings.
              </p>
            )}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
                {error}
              </div>
            )}
            {message && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                {message}
              </div>
            )}

            {editable && (
              <div className="flex justify-end">
                <Btn type="submit" icon={saving ? Loader2 : Save} disabled={saving || logoBusy}>
                  {saving ? 'Saving…' : 'Save company details'}
                </Btn>
              </div>
            )}
          </form>
        </Card>

        <Card
          title="Logo"
          action={
            brand.logoUrl && editable ? (
              <Btn v="ghost" icon={Trash2} onClick={removeLogo} disabled={logoBusy}>
                Remove logo
              </Btn>
            ) : null
          }
        >
          <div className="flex flex-wrap items-start gap-4">
            <BrandMark size="xl" brand={preview} className="shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              {editable ? (
                <FileBtn
                  accept="image/png,image/jpeg,image/webp"
                  onFileObject={upload}
                  disabled={logoBusy}
                >
                  {logoBusy ? 'Uploading…' : brand.logoUrl ? 'Replace logo' : 'Upload logo'}
                </FileBtn>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {brand.logoUrl ? 'A logo is set.' : 'No logo set.'}
                </p>
              )}
              <p className={cx('text-xs', errors.logo ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400')}>
                {errors.logo || 'PNG, JPG or WebP only. Up to 1 MB, at least 64 × 64 px and no more than 2000 × 2000 px. SVG is not accepted.'}
              </p>
              {!editable && !brand.logoUrl && (
                <p className="text-xs text-slate-500 dark:text-slate-400">Changing the logo needs settings edit access.</p>
              )}
            </div>
          </div>
        </Card>
      </div>

      <Card title="Preview">
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          This is how the sidebar and the login header will look with these details.
        </p>

        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase text-slate-400 dark:text-slate-500">Sidebar header</p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <BrandMark brand={preview} />
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {form.shortName || form.name || 'Company name'}
                  </div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {form.tagline || 'Recruitment Management System'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase text-slate-400 dark:text-slate-500">Login header</p>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <BrandMark size="lg" brand={preview} />
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {form.name || 'Company name'}
                  </div>
                  <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {form.tagline || 'Recruitment Management System'}
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="h-10 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60" />
                <div className="h-10 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60" />
                <div className="h-10 rounded-xl bg-primary-600" />
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          The browser tab title becomes “{form.name || brand.name} · Recruitment”.
        </p>
      </Card>
    </div>
  )
}
