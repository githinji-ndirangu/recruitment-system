import {useState} from 'react'
import {Eye, EyeOff, Loader2} from 'lucide-react'
import {Btn, Lbl, Tooltip, cx, inp} from '../ui'
import {help} from '../helpText'

export function passwordStrength(password) {
  if (!password) return 0

  let score = 0
  if (password.length >= 10) score++
  if (password.length >= 14) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  return Math.min(5, score)
}

const LEVELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong']

function StrengthMeter({password}) {
  const score = passwordStrength(password)
  if (!password) return null

  const colors = ['bg-red-400', 'bg-orange-400', 'bg-amber-400', 'bg-sky-500 dark:bg-sky-400', 'bg-primary-600 dark:bg-primary-400']
  const color = colors[Math.max(0, score - 1)] || 'bg-slate-200 dark:bg-slate-700'

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((segment) => (
          <span
            key={segment}
            className={cx('h-1.5 flex-1 rounded-full', segment <= score ? color : 'bg-slate-200 dark:bg-slate-700')}
          />
        ))}
      </div>
      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{LEVELS[score]}</div>
    </div>
  )
}

export default function PasswordForm({
  onSubmit,
  loading = false,
  error = '',
  submitLabel = 'Change password',
  showCurrent = true,
}) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [localError, setLocalError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    setLocalError('')

    if (showCurrent && !currentPassword) {
      setLocalError('Enter your current password.')
      return
    }

    if (!newPassword) {
      setLocalError('Enter a new password.')
      return
    }

    if (newPassword !== confirmPassword) {
      setLocalError('The new passwords do not match.')
      return
    }

    onSubmit({
      current_password: currentPassword,
      password: newPassword,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {showCurrent && (
        <Lbl l="Current password">
          <input
            type={showPassword ? 'text' : 'password'}
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className={inp}
            autoComplete="current-password"
          />
        </Lbl>
      )}

      <Lbl l="New password" help={help.passwordRules}>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className={cx(inp, 'pr-10')}
            autoComplete="new-password"
          />
          <Tooltip content={showPassword ? 'Hide passwords' : 'Show passwords'} className="absolute right-2 top-2">
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </Tooltip>
        </div>
        <StrengthMeter password={newPassword} />
      </Lbl>

      <Lbl l="Confirm new password">
        <input
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className={inp}
          autoComplete="new-password"
        />
      </Lbl>

      {(localError || error) && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
          {localError || error}
        </div>
      )}

      <Btn type="submit" disabled={loading} className="w-full">
        {loading && <Loader2 size={15} className="animate-spin" />}
        {loading ? 'Saving…' : submitLabel}
      </Btn>
    </form>
  )
}
