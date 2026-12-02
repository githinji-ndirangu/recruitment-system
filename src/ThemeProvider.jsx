import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {useAuth} from './auth'
import {
  DEFAULT_THEME,
  THEME_KEY,
  ThemeContext,
  applyTheme,
  isTheme,
  readTheme,
  storeTheme,
} from './theme'

/**
 * Owns the light | dark | system choice. The local key paints the app before
 * React mounts; once a user signs in, the account preference replaces it and
 * every change is mirrored to the API. A refused save leaves the local choice
 * in place so the UI never breaks over a preference.
 */
export function ThemeProvider({children}) {
  const {enabled, user, api, setUser} = useAuth()
  const [preference, setPreference] = useState(readTheme)
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
  const syncedUser = useRef(null)

  const resolved = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference

  useEffect(() => {
    applyTheme(resolved)
  }, [resolved])

  // 'system' follows the operating system live, including while the app is open.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const change = (event) => setSystemDark(event.matches)
    setSystemDark(media.matches)
    if (media.addEventListener) media.addEventListener('change', change)
    else media.addListener(change)
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', change)
      else media.removeListener(change)
    }
  }, [])

  // A choice made in another tab follows here, so both stay in step.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === THEME_KEY && isTheme(event.newValue)) setPreference(event.newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // The account value wins on sign-in, not on every user refresh: a local
  // choice that could not be saved must not flip back on the next profile load.
  useEffect(() => {
    if (!enabled) return
    if (!user) {
      syncedUser.current = null
      return
    }
    if (syncedUser.current === user.id) return
    syncedUser.current = user.id
    const saved = user.preferences?.theme
    if (isTheme(saved)) {
      setPreference(saved)
      storeTheme(saved)
    }
  }, [enabled, user])

  const setTheme = useCallback(
    async (next) => {
      if (!isTheme(next)) return {ok: false, error: null}
      setPreference(next)
      storeTheme(next)

      if (!enabled || !user || !api) return {ok: true, remote: false}

      try {
        const payload = await api.patch('/profile/preferences', {theme: next})
        const saved = payload && payload.data !== undefined ? payload.data : payload
        if (saved?.preferences) {
          setUser?.((current) =>
            current
              ? {...current, preferences: {...(current.preferences || {}), ...saved.preferences}}
              : current,
          )
        }
        return {ok: true, remote: true}
      } catch (error) {
        return {ok: false, remote: true, error}
      }
    },
    [enabled, user, api, setUser],
  )

  const value = useMemo(
    () => ({
      preference: preference || DEFAULT_THEME,
      resolved,
      isDark: resolved === 'dark',
      setTheme,
    }),
    [preference, resolved, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
