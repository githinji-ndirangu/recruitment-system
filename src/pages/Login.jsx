import {useState} from 'react'
import {Eye, EyeOff, Loader2, LockKeyhole, Mail} from 'lucide-react'
import {useAuth} from '../auth'
import {BRAND_INITIALS, BrandMark, useBranding} from '../branding'
import {Btn, Tooltip, cx, inp} from '../ui'

// The hero photo is optional. import.meta.glob only lists files that exist, so a
// missing asset yields an empty object (the build still succeeds) and the panel
// falls back to its gradient.
const HERO = import.meta.glob('../assets/login-hero.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const HERO_SRC = Object.values(HERO)[0] || ''

export default function Login() {
  const {login, sessionMessage, clearSessionMessage} = useAuth()
  const brand = useBranding()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setFieldErrors({})

    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'Enter your email address.'
    if (!password) nextErrors.password = 'Enter your password.'
    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors)
      return
    }

    setLoading(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[100dvh] bg-white dark:bg-slate-950 lg:grid lg:h-[100dvh] lg:grid-cols-2">
      <HeroPanel />

      <div className="flex min-h-[100dvh] overflow-y-auto px-4 py-10 sm:px-6 lg:min-h-0 lg:px-10">
        <div className="m-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <BrandMark size="lg" className="hidden sm:flex" />
            <div className="min-w-0">
              <div className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100">{brand.name}</div>
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">{brand.tagline}</div>
            </div>
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Staff sign in</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Access the {brand.name} recruitment workspace.</p>
            </div>

            {sessionMessage && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                {sessionMessage}
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Email</span>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-3.5 text-slate-400 dark:text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      setFieldErrors((current) => ({...current, email: ''}))
                    }}
                    className={cx(inp, '!h-11 pl-9')}
                    placeholder={`you@${brand.emailDomain}`}
                    autoComplete="username"
                    autoFocus
                  />
                </div>
                {fieldErrors.email && <span className="mt-1 block text-xs text-red-600 dark:text-red-400">{fieldErrors.email}</span>}
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Password</span>
                <div className="relative">
                  <LockKeyhole size={15} className="absolute left-3 top-3.5 text-slate-400 dark:text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setFieldErrors((current) => ({...current, password: ''}))
                    }}
                    className={cx(inp, '!h-11 pl-9 pr-10')}
                    placeholder="Your password"
                    autoComplete="current-password"
                  />
                  <Tooltip content={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-2.5">
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </Tooltip>
                </div>
                {fieldErrors.password && (
                  <span className="mt-1 block text-xs text-red-600 dark:text-red-400">{fieldErrors.password}</span>
                )}
              </label>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
                  <LockKeyhole size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Btn type="submit" disabled={loading} className="!h-11 w-full" onClick={clearSessionMessage}>
                {loading && <Loader2 size={15} className="animate-spin" />}
                {loading ? 'Signing in…' : 'Sign in'}
              </Btn>
            </form>

            <p className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Contact your administrator for access.
            </p>
          </section>

          <p className="mt-5 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Authorised {brand.name} staff only.
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * The left half from 1024px up: the photo (or the gradient when the file is
 * missing) with the brand and the access note over a dark scrim.
 */
function HeroPanel() {
  const brand = useBranding()

  return (
    <aside className="relative hidden overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-indigo-800 lg:block">
      {HERO_SRC && (
        <img
          src={HERO_SRC}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-slate-900/10" />
      <div className="relative flex h-full flex-col justify-between p-10 xl:p-12">
        <div className="flex items-center gap-3 text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-sm font-bold ring-1 ring-white/25">
            {BRAND_INITIALS}
          </span>
          <span className="text-xs font-medium uppercase text-white/75">{brand.workspace}</span>
        </div>
        <div className="max-w-sm text-white">
          <p className="text-3xl font-semibold">{brand.name}</p>
          <p className="mt-2 text-sm text-white/80">{brand.tagline}</p>
          <p className="mt-6 text-xs font-medium uppercase text-white/60">Staff access only.</p>
        </div>
      </div>
    </aside>
  )
}
