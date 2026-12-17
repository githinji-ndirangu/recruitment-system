import {useState} from 'react'
import {LogOut, ShieldCheck} from 'lucide-react'
import {useAuth} from '../auth'
import {BrandMark, useBranding} from '../branding'
import PasswordForm from '../components/PasswordForm'
import {Btn} from '../ui'

export default function ChangePassword() {
  const {user, api, setUser, logout} = useAuth()
  const brand = useBranding()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (payload) => {
    setLoading(true)
    setError('')

    try {
      await api.post('/profile/password', payload)
      setUser((current) => (current ? {...current, must_change_password: false} : current))
    } catch (err) {
      const firstValidationError = err?.payload?.errors
        ? Object.values(err.payload.errors)[0]?.[0]
        : null
      setError(firstValidationError || err?.message || 'Unable to change your password.')
    } finally {
      setLoading(false)
    }
  }

  // Same shell as the sign-in screen, without the hero image.
  return (
    <div className="min-h-[100dvh] bg-white dark:bg-slate-950">
      <div className="flex min-h-[100dvh] overflow-y-auto px-4 py-10 sm:px-6">
        <div className="m-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <BrandMark size="lg" className="hidden sm:flex" />
            <div className="min-w-0">
              <div className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100">{brand.name}</div>
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">{brand.tagline}</div>
            </div>
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="mb-6 flex items-start gap-3">
              <span className="rounded-lg bg-primary-50 p-2 text-primary-600 dark:bg-primary-950/60 dark:text-primary-300">
                <ShieldCheck size={20} />
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Change your password</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {user?.name || 'Your account'} needs a new password before the workspace opens.
                </p>
              </div>
            </div>

            <PasswordForm
              onSubmit={submit}
              loading={loading}
              error={error}
              submitLabel="Set new password"
            />
          </section>

          <div className="mt-5 flex justify-center">
            <Btn v="ghost" icon={LogOut} onClick={logout}>
              Sign out
            </Btn>
          </div>

          <p className="mt-5 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Authorised {brand.name} staff only.
          </p>
        </div>
      </div>
    </div>
  )
}
