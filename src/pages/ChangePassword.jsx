import {useState} from 'react'
import {LogOut, ShieldCheck} from 'lucide-react'
import {useAuth} from '../auth'
import PasswordForm from '../components/PasswordForm'
import {Btn} from '../ui'

export default function ChangePassword() {
  const {user, api, setUser, logout} = useAuth()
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-700 text-lg font-bold text-white shadow-sm">
            S
          </span>
          <div>
            <div className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">Safari Global</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Recruitment Management System</div>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <span className="rounded-full bg-primary-50 p-2 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Change your password</h1>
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
      </div>
    </div>
  )
}
