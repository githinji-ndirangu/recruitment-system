export function Toasts({toasts}) {
  return (
    <div className="fixed bottom-4 right-4 z-[100] space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`rounded-lg px-4 py-2.5 text-sm text-white shadow-lg dark:border dark:border-slate-700 ${
            t.t === 'err' ? 'bg-red-600 dark:bg-red-600 dark:text-white' : 'bg-slate-900 dark:bg-slate-800 dark:text-slate-100'
          }`}
        >
          {t.m}
        </div>
      ))}
    </div>
  )
}
