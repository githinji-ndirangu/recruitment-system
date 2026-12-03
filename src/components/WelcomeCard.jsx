import {useState} from 'react'
import {BookOpen, X} from 'lucide-react'
import {useAuth} from '../auth'
import {Btn, Tooltip, go} from '../ui'

/** Per-user key, so two staff sharing a browser both get the card once. */
const storageKey = (enabled, user) => `irms.welcome.${enabled ? user?.id || 'staff' : 'demo'}`

/**
 * A one-time nudge on the Dashboard. It is dismissed for good per user and
 * never opens a tour on its own; the link goes to Getting started.
 */
export default function WelcomeCard() {
  const {enabled, user} = useAuth()
  const key = storageKey(enabled, user)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(key) === 'dismissed'
    } catch {
      return false
    }
  })

  if (dismissed) return null

  const dismiss = () => {
    try {
      localStorage.setItem(key, 'dismissed')
    } catch {
      // The card still closes for this session.
    }
    setDismissed(true)
  }

  return (
    <section className="mb-4 flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4 dark:border-teal-800 dark:bg-teal-950/40">
      <span className="rounded-lg bg-teal-700 p-2 text-white"><BookOpen size={16}/></span>
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-semibold text-teal-900 dark:text-teal-100">New here? Start with the help centre</h2>
        <p className="mt-0.5 text-sm text-teal-800 dark:text-teal-200">
          Short guides follow a candidate from a job order to a completed placement, and explain the rules behind the figures.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Btn onClick={() => go('tutorials/getting-started')}>Open Getting started</Btn>
          <Btn v="ghost" onClick={dismiss}>Got it</Btn>
        </div>
      </div>
      <Tooltip content="Dismiss welcome card">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss welcome card"
          className="rounded p-1 text-teal-700 hover:bg-teal-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:text-teal-300 dark:hover:bg-teal-900/60 dark:focus-visible:ring-teal-400"
        >
          <X size={16}/>
        </button>
      </Tooltip>
    </section>
  )
}
