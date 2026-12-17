import {useEffect, useState} from 'react'
import {Monitor, Moon, Sun} from 'lucide-react'
import {useTheme} from '../theme'
import {cx} from '../ui'

const OPTIONS = [
  ['light', 'Light', Sun],
  ['dark', 'Dark', Moon],
  ['system', 'System', Monitor],
]

/**
 * The light | dark | system choice inside the user menu. It reads and writes the
 * same ThemeProvider as the rest of the app, so an API-mode account still saves
 * the preference to the profile. The pressed option is the current choice.
 */
export default function ThemeMenu() {
  const {preference, setTheme} = useTheme()
  const [message, setMessage] = useState('')
  const current = OPTIONS.find(([value]) => value === preference) || OPTIONS[2]

  useEffect(() => {
    if (!message) return undefined
    const timer = window.setTimeout(() => setMessage(''), 2600)
    return () => window.clearTimeout(timer)
  }, [message])

  const choose = async (value) => {
    if (value === preference) return
    const result = await setTheme(value)
    setMessage(
      result.ok
        ? result.remote
          ? 'Saved to your account'
          : 'Saved on this device'
        : 'Saved on this device only',
    )
  }

  return (
    <div className="px-1 py-1.5">
      <p className="px-2 pb-1 text-[11px] font-semibold uppercase text-slate-400 dark:text-slate-500">Theme</p>
      <div role="group" aria-label={`Colour theme, currently ${current[1].toLowerCase()}`} className="grid grid-cols-3 gap-1">
        {OPTIONS.map(([value, label, Icon]) => {
          const active = preference === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => choose(value)}
              aria-pressed={active}
              aria-label={`${label} theme`}
              className={cx(
                'flex flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40',
                active
                  ? 'bg-primary-50 text-primary-700 ring-1 ring-primary-200 dark:bg-primary-950/60 dark:text-primary-300 dark:ring-primary-800'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200',
              )}
            >
              <Icon size={14} />
              {label}
            </button>
          )
        })}
      </div>
      {message && (
        <p aria-live="polite" className="pt-1.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
          {message}
        </p>
      )}
    </div>
  )
}
