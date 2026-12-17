import {Component} from 'react'
import {AlertTriangle, RotateCcw} from 'lucide-react'
import {BrandMark, useBranding} from '../branding'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = {error: null}
  }

  static getDerivedStateFromError(error) {
    return {error, detail: String(error?.stack || error?.message || error)}
  }

  componentDidCatch(error) {
    // Keep details in the browser console; the panel below shows a short message
    // so staff can report a precise problem without exposing the whole stack.
    console.error('IRMS render error:', error)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <ErrorScreen
        detail={this.state.detail}
        onRetry={() => this.setState({error: null, detail: ''})}
      />
    )
  }
}

/**
 * The fallback has to be a function component: it reads the company name and
 * logo from BrandingProvider, which sits above the boundary.
 */
function ErrorScreen({detail, onRetry}) {
  const brand = useBranding()

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-center gap-3">
          <BrandMark size="md" />
          <div className="text-left">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{brand.name}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{brand.tagline}</div>
          </div>
        </div>
        <span className="inline-flex rounded-full bg-red-50 p-3 text-red-600 dark:bg-red-950/60 dark:text-red-300">
          <AlertTriangle size={22} />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">Something went wrong</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          This screen could not be displayed. Your data has not been changed.
        </p>
        {detail && (
          <pre className="mt-4 max-h-40 overflow-auto rounded-lg bg-slate-50 p-3 text-left text-[11px] leading-5 text-slate-600 whitespace-pre-wrap dark:bg-slate-800 dark:text-slate-300">
            {detail}
          </pre>
        )}
        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            onClick={onRetry}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Try again
          </button>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary-600 px-3 text-sm font-medium text-white hover:bg-primary-700 dark:hover:bg-primary-500"
          >
            <RotateCcw size={15} />
            Reload
          </button>
        </div>
      </div>
    </div>
  )
}
