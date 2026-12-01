import {useCallback, useEffect, useRef, useState} from 'react'

// Defaults match the product requirement (warn at 25 min, log out at 30 min).
export const IDLE_WARN_MS = 25 * 60 * 1000
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000

export function useIdleTimeout(enabled, onTimeout, warnMs = IDLE_WARN_MS, timeoutMs = IDLE_TIMEOUT_MS) {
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
    const onStorage = (event) => {
      if (event.key === 'irms.idle.ping' && !warningRef.current) start()
    }
    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart']

    events.forEach((event) => window.addEventListener(event, activity, true))
    window.addEventListener('storage', onStorage)

    return () => {
      events.forEach((event) => window.removeEventListener(event, activity, true))
      window.removeEventListener('storage', onStorage)
      clear()
    }
  }, [clear, enabled, start])

  return {warning, stay: start}
}
