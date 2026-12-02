import {useCallback, useContext, useEffect, useMemo, useState} from 'react'
import {createApiClient} from './api'
import {AuthContext} from './authContext'
import {USE_API} from './config'

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({children}) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(USE_API)
  const [sessionMessage, setSessionMessage] = useState('')

  const handleUnauthorized = useCallback((message = 'Your session expired. Please sign in again.') => {
    setUser(null)
    setSessionMessage(message)
    if (window.location.hash !== '#/login') {
      window.location.hash = '/login'
    }
  }, [])

  const api = useMemo(() => createApiClient(handleUnauthorized), [handleUnauthorized])

  useEffect(() => {
    if (!USE_API) {
      setLoading(false)
      return undefined
    }

    let active = true

    // Any /api/me outcome must end the loading state, including unexpected
    // errors, so the login screen is never replaced by a blank page.
    const finish = () => {
      if (active) setLoading(false)
    }

    try {
      api.me()
        .then((payload) => {
          if (active) setUser(payload)
        })
        .catch((error) => {
          if (!active) return
          if (error?.status !== 401) {
            setSessionMessage(error?.message || 'Unable to restore your session.')
          }
        })
        .finally(finish)
    } catch (error) {
      setSessionMessage(error?.message || 'Unable to restore your session.')
      finish()
    }

    return () => {
      active = false
    }
  }, [api])

  const login = useCallback(
    async (email, password) => {
      const payload = await api.login(email, password)
      setSessionMessage('')
      setUser(payload.user)
      return payload.user
    },
    [api],
  )

  const logout = useCallback(async () => {
    try {
      if (USE_API) await api.logout()
    } catch {
      // The local auth state is cleared regardless of server revocation.
    } finally {
      setUser(null)
      setSessionMessage('')
      window.location.hash = '/login'
    }
  }, [api])

  const refreshMe = useCallback(async () => {
    const payload = await api.me()
    setUser(payload)
    return payload
  }, [api])

  const can = useCallback(
    (permission) => {
      if (!USE_API) return true
      if (!user) return false
      return (user.permissions || []).includes(permission)
    },
    [user],
  )

  const value = useMemo(
    () => ({
      enabled: USE_API,
      user,
      permissions: user?.permissions || [],
      loading,
      sessionMessage,
      login,
      logout,
      refreshMe,
      api,
      can,
      setUser,
      clearSessionMessage: () => setSessionMessage(''),
    }),
    [user, loading, sessionMessage, login, logout, refreshMe, api, can],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
