import {Monitor, Moon, Sun} from 'lucide-react'
import {useTheme} from '../theme'
import {cx} from '../ui'

const OPTIONS = [
  ['light', 'Light', Sun],
  ['dark', 'Dark', Moon],
  ['system', 'System', Monitor],
]

/**
 * Sun / moon / monitor control. The pressed button is the current choice; the
 * group label spells it out for screen readers.
 */
export default function ThemeToggle({compact = false, className = ''}) {
  const {preference, setTheme} = useTheme()
  const current = OPTIONS.find(([value]) => value === preference) || OPTIONS[2]

  return (
    <div
      role="group"
      aria-label={`Colour theme, currently ${current[1].toLowerCase()}`}
      title={`Theme: ${current[1]}`}
      className={cx(
        'inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm',
        'dark:border-slate-700 dark:bg-slate-900',
        className,
      )}
    >
      {OPTIONS.map(([value, label, Icon]) => {
        const active = preference === value
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={active}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            className={cx(
              'inline-flex h-7 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-medium transition',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-1 dark:focus-visible:ring-primary-400 dark:focus-visible:ring-offset-slate-900',
              active
                ? 'bg-primary-50 text-primary-800 dark:bg-primary-950 dark:text-primary-200'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200',
            )}
          >
            <Icon size={14} />
            {!compact && <span>{label}</span>}
          </button>
        )
      })}
    </div>
  )
}
