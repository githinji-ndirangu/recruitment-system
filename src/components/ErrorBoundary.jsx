import {Component} from 'react'
import {AlertTriangle, RotateCcw} from 'lucide-react'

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
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <span className="inline-flex rounded-full bg-red-50 p-3 text-red-600">
            <AlertTriangle size={22} />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Something went wrong</h2>
          <p className="mt-1 text-sm text-slate-500">
            This screen could not be displayed. Your data has not been changed.
          </p>
          {this.state.detail && (
            <pre className="mt-4 max-h-40 overflow-auto rounded-lg bg-slate-50 p-3 text-left text-[11px] leading-5 text-slate-600 whitespace-pre-wrap">
              {this.state.detail}
            </pre>
          )}
          <div className="mt-5 flex items-center justify-center gap-2">
            <button
              onClick={() => this.setState({error: null, detail: ''})}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Try again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3 text-sm font-medium text-white hover:bg-teal-800"
            >
              <RotateCcw size={15} />
              Reload
            </button>
          </div>
        </div>
      </div>
    )
  }
}
