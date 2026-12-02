// TEMPORARY diagnostic capture for the API-mode blank screen. Mounted only
// when VITE_USE_API is true; remove once the API composition is verified.
import {Component, useEffect, useState} from 'react'

export class RootErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = {error: null, info: null}
  }

  static getDerivedStateFromError(error) {
    return {error}
  }

  componentDidCatch(error, info) {
    this.setState({info: info?.componentStack || null})
    console.error('IRMS root render error:', error)
  }

  render() {
    if (!this.state.error) return this.props.children

    const error = this.state.error

    return (
      <div style={{minHeight: '100vh', background: '#fef2f2', padding: 20, font: '13px/1.6 monospace', color: '#7f1d1d'}}>
        <h1 style={{fontSize: 16, fontWeight: 700, marginBottom: 8}}>IRMS root render error</h1>
        <p style={{marginBottom: 8}}>{String(error?.message || error)}</p>
        <pre style={{whiteSpace: 'pre-wrap', background: '#fff', border: '1px solid #fecaca', padding: 12, marginBottom: 12}}>
          {String(error?.stack || error)}
        </pre>
        {this.state.info && (
          <pre style={{whiteSpace: 'pre-wrap', background: '#fff', border: '1px solid #fecaca', padding: 12}}>
            {this.state.info}
          </pre>
        )}
        <button
          onClick={() => window.location.reload()}
          style={{marginTop: 12, height: 34, padding: '0 14px', border: '1px solid #b91c1c', background: '#fff', color: '#b91c1c', borderRadius: 8}}
        >
          Reload
        </button>
      </div>
    )
  }
}

export function DebugPanel() {
  const [items, setItems] = useState([])

  useEffect(() => {
    const push = (source, detail) =>
      setItems((list) => [{source, detail, at: new Date().toISOString()}, ...list].slice(0, 10))

    const onError = (event) =>
      push(
        'window.error',
        `${event.message || 'no message'}\n${event.error?.stack || ''}\n(${event.filename || '?'}:${event.lineno || 0}:${event.colno || 0})`,
      )
    const onRejection = (event) =>
      push('unhandledrejection', String(event.reason?.stack || event.reason?.message || event.reason))

    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)

    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  return (
    <div
      id="irms-debug"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        maxHeight: '45vh',
        overflow: 'auto',
        background: '#111827',
        color: '#f9fafb',
        font: '11px/1.5 monospace',
        padding: 8,
        borderTop: '2px solid #f59e0b',
      }}
    >
      <div style={{fontWeight: 700}}>IRMS debug capture — window errors and unhandled rejections ({items.length})</div>
      {!items.length && <div style={{opacity: 0.7}}>Nothing captured yet.</div>}
      {items.map((item, index) => (
        <pre key={index} style={{whiteSpace: 'pre-wrap', margin: '6px 0 0', paddingTop: 6, borderTop: '1px solid #374151'}}>
          {`[${item.at}] ${item.source}\n${item.detail}`}
        </pre>
      ))}
    </div>
  )
}
