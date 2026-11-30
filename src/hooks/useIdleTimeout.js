import {useCallback, useEffect, useRef, useState} from 'react'

const DEFAULT_WARN_MS = 25 * 60 * 1000
const DEFAULT_TIMEOUT_MS = 30 * 60 * 1000

export function useIdleTimeout(enabled, onTimeout, warnMs = DEFAULT_WARN_MS, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const [warning, setWarning] = useState(false)
  const timers = useRef({warn: null, logout: null})
  const warningRef = useRef(false)
  const timeoutRef = useRef(onTimeout)
  timeoutRef.current = onTimeout

  const clear = useCallback(() => {
    if (timers.current.warn) window.clearTimeout(timers.current.warn)
    if (timers.current.logout) window.clearTimeout(timers.current.logout)
    timers.current = {warn: null, logout: null}
  }, [])

  const start = useCallback(() => {
    clear()
    warningRef.current = false
    setWarning(false)

    timers.current.warn = window.setTimeout(() => {
      warningRef.current = true
      setWarning(true)
    }, warnMs)

    timers.current.logout = window.setTimeout(() => {
      timeoutRef.current?.()
    }, timeoutMs)
  }, [clear, timeoutMs, warnMs])

  useEffect(() => {
    if (!enabled) {
      clear()
      warningRef.current = false
      setWarning(false)
      return undefined
    }

    start()

    const activity = () => {
      if (!warningRef.current) start()
    }
    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart']

    events.forEach((event) => window.addEventListener(event, activity, true))

    return () => {
      events.forEach((event) => window.removeEventListener(event, activity, true))
      clear()
    }
  }, [clear, enabled, start])

  return {warning, stay: start}
}
