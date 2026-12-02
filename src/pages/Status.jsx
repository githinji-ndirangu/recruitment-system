import {AlertTriangle, Loader2, Search} from 'lucide-react'
import {Btn, Card, go} from '../ui'

export function Splash({label = 'Loading…'}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-lg font-bold text-white">
          S
        </span>
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Loader2 size={16} className="animate-spin" />
          {label}
        </div>
      </div>
    </div>
  )
}

export function NoAccess() {
  return (
    <Card className="mx-auto mt-10 max-w-lg">
      <div className="flex flex-col items-center px-4 py-8 text-center">
        <span className="rounded-full bg-amber-50 p-3 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
          <AlertTriangle size={24} />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">No access</h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Your role does not have permission to open this module. Contact an administrator if you
          need access.
        </p>
        <Btn className="mt-5" onClick={() => go('dashboard')}>
          Back to dashboard
        </Btn>
      </div>
    </Card>
  )
}

export function NotFound() {
  return (
    <Card className="mx-auto mt-10 max-w-lg">
      <div className="flex flex-col items-center px-4 py-8 text-center">
        <span className="rounded-full bg-slate-100 p-3 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          <Search size={24} />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">Page not found</h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          The page you requested does not exist in this workspace.
        </p>
        <Btn className="mt-5" onClick={() => go('dashboard')}>
          Back to dashboard
        </Btn>
      </div>
    </Card>
  )
}
