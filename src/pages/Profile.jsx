import {useEffect, useRef, useState} from 'react'
import {Camera, Check, Loader2, Mail, Phone, ShieldCheck} from 'lucide-react'
import {resourceData} from '../api'
import {useAuth} from '../auth'
import {useTheme} from '../theme'
import PasswordForm from '../components/PasswordForm'
import {fmtDate} from '../lib'
import {help} from '../helpText'
import {Avatar, Badge, Btn, Card, Lbl, PageHeader, Sel, Tooltip, inp} from '../ui'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function Profile() {
  const {user, api, setUser} = useAuth()
  const {preference, setTheme} = useTheme()
  const fileInput = useRef(null)
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [themeMessage, setThemeMessage] = useState('')
  const [savingTheme, setSavingTheme] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    setName(user?.name || '')
    setPhone(user?.phone || '')
  }, [user?.id])

  useEffect(() => {
    let active = true
    let objectUrl = ''

    if (user?.avatar_url) {
      api.getBlob('/profile/avatar')
        .then((blob) => {
          if (!active) return
          objectUrl = URL.createObjectURL(blob)
          setAvatarPreview(objectUrl)
        })
        .catch(() => {})
    } else {
      setAvatarPreview('')
    }

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [api, user?.avatar_url])

  useEffect(() => {
    if (!avatarFile) return undefined
    const objectUrl = URL.createObjectURL(avatarFile)
    setAvatarPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [avatarFile])

  const chooseAvatar = (event) => {
    const file = event.target.files?.[0]
    setProfileError('')

    if (!file) return

    if (!AVATAR_TYPES.includes(file.type)) {
      setProfileError('Avatar must be a JPG, PNG, or WebP image.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setProfileError('Avatar must be 2 MB or smaller.')
      event.target.value = ''
      return
    }

    setAvatarFile(file)
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setSavingProfile(true)
    setProfileError('')
    setProfileSuccess('')

    const form = new FormData()
    form.append('name', name)
    form.append('phone', phone)
    if (avatarFile) form.append('avatar', avatarFile)

    try {
      const payload = await api.patch('/profile', form)
      setUser(resourceData(payload))
      setAvatarFile(null)
      if (fileInput.current) fileInput.current.value = ''
      setProfileSuccess('Profile updated.')
    } catch (error) {
      setProfileError(error?.message || 'Unable to update your profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const saveTheme = async (nextTheme) => {
    setSavingTheme(true)
    setThemeMessage('')

    const result = await setTheme(nextTheme)
    setThemeMessage(
      result.ok
        ? result.remote
          ? 'Theme preference saved.'
          : 'Theme preference saved on this device.'
        : 'Theme applied on this device. The server could not save the preference.',
    )
    setSavingTheme(false)
  }

  const changePassword = async (payload) => {
    setSavingPassword(true)
    setPasswordError('')
    setPasswordSuccess('')

    try {
      await api.post('/profile/password', payload)
      setUser((current) => (current ? {...current, must_change_password: false} : current))
      setPasswordSuccess('Password changed. Other sessions have been signed out.')
    } catch (error) {
      const firstValidationError = error?.payload?.errors
        ? Object.values(error.payload.errors)[0]?.[0]
        : null
      setPasswordError(firstValidationError || error?.message || 'Unable to change your password.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <>
      <PageHeader title="Profile" sub="Your account details, security, and preferences" />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <Avatar name={user?.name || '?'} photo={avatarPreview} size={84} />
              <Tooltip content="Choose profile photo" className="absolute -bottom-1 -right-1">
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="rounded-full border border-slate-200 bg-white p-1.5 text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:shadow-none dark:hover:bg-slate-800"
                  aria-label="Choose profile photo"
                >
                  <Camera size={14} />
                </button>
              </Tooltip>
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={chooseAvatar}
                className="hidden"
              />
            </div>
            <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">{user?.name}</h2>
            <div className="mt-1">
              <Badge t="blue">{user?.role?.name || 'Staff'}</Badge>
            </div>
            <div className="mt-4 w-full space-y-2 text-left text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2"><Mail size={14} className="text-slate-400 dark:text-slate-500" />{user?.email}</div>
              <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400 dark:text-slate-500" />{user?.phone || 'No phone number'}</div>
              <div className="flex items-center gap-2"><ShieldCheck size={14} className="text-slate-400 dark:text-slate-500" />Last login: {fmtDate(user?.last_login_at)}</div>
            </div>
          </div>
        </Card>

        <Card title="Personal details" className="lg:col-span-2">
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Lbl l="Full name">
                <input className={inp} value={name} onChange={(event) => setName(event.target.value)} />
              </Lbl>
              <Lbl l="Phone" help={help.phoneKenyan}>
                <input className={inp} value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+254 712 345 678" />
              </Lbl>
              <Lbl l="Email" span>
                <input className={inp} value={user?.email || ''} disabled />
              </Lbl>
            </div>

            {profileError && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{profileError}</div>}
            {profileSuccess && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">{profileSuccess}</div>}

            <div className="flex justify-end">
              <Btn type="submit" disabled={savingProfile}>
                {savingProfile && <Loader2 size={15} className="animate-spin" />}
                {savingProfile ? 'Saving…' : 'Save profile'}
              </Btn>
            </div>
          </form>
        </Card>

        <Card title="Appearance">
          <Lbl l="Theme preference">
            <Sel
              value={preference}
              onChange={saveTheme}
              options={[['system', 'System default'], ['light', 'Light'], ['dark', 'Dark']]}
            />
          </Lbl>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Choose a fixed theme or follow your operating system. The choice applies immediately and is saved to your account.
          </p>
          {savingTheme && <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Loader2 size={13} className="animate-spin" />Saving…</div>}
          {themeMessage && <div className="mt-2 text-xs text-primary-700 dark:text-primary-300">{themeMessage}</div>}
        </Card>

        <Card title="Change password" className="lg:col-span-2">
          <PasswordForm
            onSubmit={changePassword}
            loading={savingPassword}
            error={passwordError}
            submitLabel="Change password"
          />
          {passwordSuccess && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
              <Check size={15} />
              {passwordSuccess}
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
