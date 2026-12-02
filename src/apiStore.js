import {useCallback, useEffect, useMemo, useState} from 'react'
import {resourceData} from './api'

const EMPTY_DB = {
  employers: [],
  jobs: [],
  candidates: [],
  brokers: [],
  applications: [],
  payments: [],
  expenses: [],
  commissions: [],
  deployments: [],
  notifications: [],
  activity: [],
  settings: {
    users: [],
    roles: {},
    roleDetails: [],
    countries: [],
    categories: [],
    docTypes: [],
    feeCats: [],
    expenseCats: [],
    rules: [],
    modules: {},
  },
  meta: {modules: {}},
}

/**
 * Collection name -> REST path. Any collection listed here is read/write in
 * API mode; everything else stays read-only until its module is migrated.
 */
const WRITABLE = {
  employers: '/employers',
  brokers: '/brokers',
  jobs: '/jobs',
  candidates: '/candidates',
}

/**
 * API-backed implementation of the useDB() contract. It hydrates from
 * /api/bootstrap, calls the REST API for writes, and keeps the same
 * collection names and field shapes the pages already expect.
 */
export function useApiDb(api, toast) {
  const [db, setDb] = useState(EMPTY_DB)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const apply = useCallback((payload) => {
    const next = payload && payload.data !== undefined ? payload.data : payload
    if (!next) return
    setDb((current) => ({...current, ...next}))
  }, [])

  const bootstrap = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const payload = await api.get('/bootstrap')
      apply(payload)
    } catch (err) {
      setError(err?.message || 'Unable to load workspace data.')
    } finally {
      setLoading(false)
    }
  }, [api, apply])

  useEffect(() => {
    bootstrap()
  }, [bootstrap])

  const upsert = useCallback((collection, item) => {
    setDb((current) => {
      const list = current[collection] || []
      const exists = list.some((row) => row.id === item.id)

      return {
        ...current,
        [collection]: exists
          ? list.map((row) => (row.id === item.id ? item : row))
          : [item, ...list],
      }
    })
  }, [])

  const replace = useCallback((collection, id) => {
    setDb((current) => ({
      ...current,
      [collection]: (current[collection] || []).filter((row) => row.id !== id),
    }))
  }, [])

  const save = useCallback(
    async (collection, item, prefix, msg) => {
      if (WRITABLE[collection]) {
        const path = WRITABLE[collection]
        const payload = await api.request(item.id ? `${path}/${encodeURIComponent(item.id)}` : path, {
          method: item.id ? 'PATCH' : 'POST',
          body: item,
        })
        const saved = resourceData(payload)
        upsert(collection, saved)
        if (msg) toast(msg)
        return saved
      }

      if (collection === 'settings.rules') {
        const path = '/reference/rules'
        const payload = await api.request(item.id ? `${path}/${encodeURIComponent(item.id)}` : path, {
          method: item.id ? 'PATCH' : 'POST',
          body: {name: item.name, type: item.type, value: Number(item.value)},
        })
        const saved = resourceData(payload)
        setDb((current) => {
          const rules = current.settings.rules || []
          return {
            ...current,
            settings: {
              ...current.settings,
              rules: rules.some((rule) => rule.id === saved.id)
                ? rules.map((rule) => (rule.id === saved.id ? saved : rule))
                : [...rules, saved],
            },
          }
        })
        if (msg) toast(msg)
        return saved
      }

      throw new Error(`Module "${collection}" is read-only until its API integration is complete.`)
    },
    [api, toast, upsert],
  )

  const remove = useCallback(
    async (collection, id, msg) => {
      try {
        if (WRITABLE[collection]) {
          await api.delete(`${WRITABLE[collection]}/${encodeURIComponent(id)}`)
          replace(collection, id)
          if (msg) toast(msg)
          return true
        }

        if (collection === 'settings.rules') {
          await api.delete(`/reference/rules/${encodeURIComponent(id)}`)
          setDb((current) => ({
            ...current,
            settings: {
              ...current.settings,
              rules: (current.settings.rules || []).filter((rule) => rule.id !== id),
            },
          }))
          if (msg) toast(msg)
          return true
        }

        throw new Error(`Module "${collection}" is read-only until its API integration is complete.`)
      } catch (error) {
        // Deletion refusals (409) and permission errors must reach the user;
        // the confirmation dialog closes immediately after calling this.
        toast(error?.message || 'Unable to delete this record.', 'err')
        return false
      }
    },
    [api, replace, toast],
  )

  /**
   * Candidate photo and CV live on the private disk, so they are sent as
   * multipart and read back through the authenticated blob client.
   */
  const sendCandidateFile = useCallback(
    async (id, kind, file) => {
      const form = new FormData()
      form.append(kind, file)
      const payload = await api.request(`/candidates/${encodeURIComponent(id)}/${kind}`, {
        method: 'POST',
        body: form,
      })
      const saved = resourceData(payload)
      upsert('candidates', saved)
      return saved
    },
    [api, upsert],
  )

  const clearCandidateFile = useCallback(
    async (id, kind, msg) => {
      const payload = await api.request(`/candidates/${encodeURIComponent(id)}/${kind}`, {method: 'DELETE'})
      const saved = resourceData(payload)
      upsert('candidates', saved)
      if (msg) toast(msg)
      return saved
    },
    [api, toast, upsert],
  )

  const uploadCandidatePhoto = useCallback((id, file) => sendCandidateFile(id, 'photo', file), [sendCandidateFile])
  const removeCandidatePhoto = useCallback((id, msg) => clearCandidateFile(id, 'photo', msg), [clearCandidateFile])
  const uploadCandidateCv = useCallback((id, file) => sendCandidateFile(id, 'cv', file), [sendCandidateFile])
  const removeCandidateCv = useCallback((id, msg) => clearCandidateFile(id, 'cv', msg), [clearCandidateFile])

  const candidateDocumentPath = (id, type, forFile = false) =>
    `/candidates/${encodeURIComponent(id)}/documents/${encodeURIComponent(type)}${forFile ? '/file' : ''}`

  const setDocumentStatus = useCallback(
    async (id, type, status, dates = {}) => {
      const payload = await api.request(candidateDocumentPath(id, type), {
        method: 'PATCH',
        body: {status, ...dates},
      })
      const saved = resourceData(payload)
      upsert('candidates', saved)
      return saved
    },
    [api, upsert],
  )

  const uploadDocumentFile = useCallback(
    async (id, type, file) => {
      const form = new FormData()
      form.append('file', file)
      const payload = await api.request(candidateDocumentPath(id, type, true), {method: 'POST', body: form})
      const saved = resourceData(payload)
      upsert('candidates', saved)
      return saved
    },
    [api, upsert],
  )

  const deleteDocumentFile = useCallback(
    async (id, type, msg) => {
      const payload = await api.request(candidateDocumentPath(id, type, true), {method: 'DELETE'})
      const saved = resourceData(payload)
      upsert('candidates', saved)
      if (msg) toast(msg)
      return saved
    },
    [api, toast, upsert],
  )

  const moveApp = useCallback(async () => {
    throw new Error('Applications are read-only until their API integration is complete.')
  }, [])

  const setSettings = useCallback(async (patch) => {
    if (patch.roles?.__syncRole) {
      const {roleId, permissions} = patch.roles.__syncRole
      const payload = await api.put(`/roles/${encodeURIComponent(roleId)}/permissions`, {permissions})
      const updated = resourceData(payload)
      setDb((current) => ({
        ...current,
        settings: {
          ...current.settings,
          roleDetails: (current.settings.roleDetails || []).map((role) =>
            role.id === updated.id ? {...role, permissions: updated.permissions} : role,
          ),
        },
      }))
      return updated
    }

    throw new Error('That settings change is not available through the API yet.')
  }, [api])

  const notify = useCallback(async (text) => toast(text), [toast])

  const log = useCallback(async () => {
    // Activity entries are written by server-side services; refresh to pick them up.
    await bootstrap()
  }, [bootstrap])

  const markAllNotificationsRead = useCallback(async () => {
    await api.patch('/notifications/read-all', {})
    setDb((current) => ({
      ...current,
      notifications: (current.notifications || []).map((notification) => ({...notification, read: true})),
    }))
  }, [api])

  const markNotificationRead = useCallback(async (id) => {
    await api.patch(`/notifications/${encodeURIComponent(id)}/read`, {})
    setDb((current) => ({
      ...current,
      notifications: (current.notifications || []).map((notification) =>
        notification.id === id ? {...notification, read: true} : notification,
      ),
    }))
  }, [api])

  const saveSettingsList = useCallback(
    async (key, name) => {
      const paths = {countries: 'countries', categories: 'categories', docTypes: 'docTypes', feeCats: 'feeCats', expenseCats: 'expenseCats'}
      const path = paths[key]
      if (!path) throw new Error('Unknown reference list.')
      const body = key === 'countries' ? {name, currency_code: 'USD'} : {name}
      const payload = await api.post(`/reference/${path}`, body)
      const saved = resourceData(payload)
      setDb((current) => ({
        ...current,
        settings: {...current.settings, [key]: [...(current.settings[key] || []), saved.name]},
      }))
      return saved
    },
    [api],
  )

  const deleteSettingsListItem = useCallback(async (key, name) => {
    const paths = {countries: 'countries', categories: 'categories', docTypes: 'docTypes', feeCats: 'feeCats', expenseCats: 'expenseCats'}
    const path = paths[key]
    if (!path) throw new Error('Unknown reference list.')
    await api.delete(`/reference/${path}/${encodeURIComponent(name)}`)
    setDb((current) => ({
      ...current,
      settings: {...current.settings, [key]: (current.settings[key] || []).filter((item) => item !== name)},
    }))
  }, [api])

  const refresh = bootstrap
  const reset = useCallback(() => {}, [])

  const value = useMemo(
    () => ({
      db,
      save,
      remove,
      moveApp,
      uploadCandidatePhoto,
      removeCandidatePhoto,
      uploadCandidateCv,
      removeCandidateCv,
      setDocumentStatus,
      uploadDocumentFile,
      deleteDocumentFile,
      setSettings,
      saveSettingsList,
      deleteSettingsListItem,
      toast,
      log,
      notify,
      markAllNotificationsRead,
      markNotificationRead,
      reset,
      setDb,
      apiMode: true,
      loading,
      error,
      refresh,
    }),
    [
      db,
      save,
      remove,
      moveApp,
      uploadCandidatePhoto,
      removeCandidatePhoto,
      uploadCandidateCv,
      removeCandidateCv,
      setDocumentStatus,
      uploadDocumentFile,
      deleteDocumentFile,
      setSettings,
      saveSettingsList,
      deleteSettingsListItem,
      toast,
      log,
      notify,
      markAllNotificationsRead,
      markNotificationRead,
      reset,
      loading,
      error,
      refresh,
    ],
  )

  return value
}
