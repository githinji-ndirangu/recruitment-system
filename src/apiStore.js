import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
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
  applications: '/applications',
}

/** Replaces a row by id, or prepends it when it does not exist yet. */
const upsertRow = (list = [], item) =>
  list.some((row) => row.id === item.id) ? list.map((row) => (row.id === item.id ? item : row)) : [item, ...list]

/**
 * API-backed implementation of the useDB() contract. It hydrates from
 * /api/bootstrap, calls the REST API for writes, and keeps the same
 * collection names and field shapes the pages already expect.
 */
export function useApiDb(api, toast) {
  const [db, setDb] = useState(EMPTY_DB)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Read through a ref where a callback only needs the latest names for a
  // toast, so those callbacks keep a stable identity for the pages.
  const dbRef = useRef(db)
  useEffect(() => {
    dbRef.current = db
  }, [db])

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

  /**
   * The agreed fee has its own route because it is finance data: the server
   * accepts it only from a user holding finance.edit, and the response carries
   * the fee back only for viewers who may see it.
   */
  const setCandidateFee = useCallback(
    async (id, feeAgreed) => {
      const payload = await api.patch(`/candidates/${encodeURIComponent(id)}/fee`, {feeAgreed})
      const saved = resourceData(payload)
      upsert('candidates', saved)
      toast('Agreed fee updated')
      return saved
    },
    [api, toast, upsert],
  )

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

  /**
   * Applies the stage-move bundle the server returns, so job statistics,
   * candidate availability and the deployment list are never stale after a
   * move. Nothing here is guessed locally.
   */
  const applyMove = useCallback((bundle) => {
    setDb((current) => {
      const next = {...current}

      if (bundle.application) next.applications = upsertRow(current.applications, bundle.application)
      if (bundle.job) next.jobs = upsertRow(current.jobs, bundle.job)
      if (bundle.candidate) next.candidates = upsertRow(current.candidates, bundle.candidate)
      if (bundle.deployment) next.deployments = upsertRow(current.deployments, bundle.deployment)

      return next
    })
  }, [])

  /**
   * Moves an application through the pipeline. The server owns the rules, so
   * state only changes from its response; a 409 leaves everything untouched
   * and surfaces the server message.
   */
  const moveApp = useCallback(
    async (appId, stage) => {
      if (!appId || !stage) return false

      try {
        const payload = await api.patch(`/applications/${encodeURIComponent(appId)}/stage`, {stage})
        applyMove(resourceData(payload) || {})
        toast(`Moved to ${stage}`)
        return true
      } catch (err) {
        toast(err?.message || 'Unable to move this application.', 'err')
        return false
      }
    },
    [api, applyMove, toast],
  )

  /**
   * Payments are create-only: the server refuses edits and deletes, and a
   * mistake is corrected by voiding. Errors are re-thrown so the form can show
   * the server's explanation, including the overpayment refusal.
   */
  const createPayment = useCallback(
    async (values) => {
      const payload = await api.post('/payments', values)
      const saved = resourceData(payload)
      upsert('payments', saved)
      const candidate = (dbRef.current.candidates || []).find((row) => row.id === saved.candId)
      toast(`Payment of ${saved.amount?.toLocaleString?.() ?? saved.amount} recorded for ${candidate?.name || 'the candidate'}`)
      return saved
    },
    [api, toast, upsert],
  )

  const voidPayment = useCallback(
    async (id, reason) => {
      const payload = await api.post(`/payments/${encodeURIComponent(id)}/void`, {reason})
      const saved = resourceData(payload)
      upsert('payments', saved)
      toast(`Payment ${id} voided`)
      return saved
    },
    [api, toast, upsert],
  )

  /** Agency-wide finance figures, computed per candidate by the server. */
  const loadFinanceSummary = useCallback(async () => resourceData(await api.get('/finance/summary')), [api])

  /** Dashboard figures. Sections the role cannot open are absent server-side. */
  const loadDashboard = useCallback(async () => resourceData(await api.get('/dashboard')), [api])

  /** The reports this role may open, as advertised by the server. */
  const loadReports = useCallback(async () => resourceData(await api.get('/reports')) || [], [api])

  /** One report's rows plus the series keys its chart uses. */
  const loadReport = useCallback(
    async (key, filters = {}) => {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([name, value]) => {
        if (value !== undefined && value !== null && String(value) !== '') params.set(name, value)
      })
      const query = params.toString()

      return resourceData(await api.get(`/reports/${encodeURIComponent(key)}${query ? `?${query}` : ''}`))
    },
    [api],
  )

  /** Per-user unread badge for the bell, polled while the tab is visible. */
  const loadUnreadCount = useCallback(async () => {
    const payload = resourceData(await api.get('/notifications/unread-count'))

    return payload?.unread ?? 0
  }, [api])

  /** The activity feed, already filtered for the viewer, optionally per candidate. */
  const loadActivity = useCallback(
    async ({candidate, page} = {}) => {
      const params = new URLSearchParams()
      if (candidate) params.set('candidate', candidate)
      if (page) params.set('page', String(page))
      const query = params.toString()

      return resourceData(await api.get(`/activity${query ? `?${query}` : ''}`)) || []
    },
    [api],
  )

  /** Header type-ahead. Categories the viewer cannot open come back absent. */
  const loadSearch = useCallback(
    async (term) => resourceData(await api.get(`/search?q=${encodeURIComponent(term)}`)) || {},
    [api],
  )

  /** Everything the printed receipt needs, including the agency details. */
  const loadReceipt = useCallback(
    async (id) => resourceData(await api.get(`/payments/${encodeURIComponent(id)}/receipt`)),
    [api],
  )

  /**
   * Expenses are corrected by voiding, never by deleting, so the running costs
   * keep their history. Errors are re-thrown so the form can show the reason.
   */
  const createExpense = useCallback(
    async (values) => {
      const saved = resourceData(await api.post('/expenses', values))
      upsert('expenses', saved)
      toast(`Expense of ${saved.amount?.toLocaleString?.() ?? saved.amount} recorded`)
      return saved
    },
    [api, toast, upsert],
  )

  const updateExpense = useCallback(
    async (id, values) => {
      const saved = resourceData(await api.patch(`/expenses/${encodeURIComponent(id)}`, values))
      upsert('expenses', saved)
      toast('Expense updated')
      return saved
    },
    [api, toast, upsert],
  )

  const voidExpense = useCallback(
    async (id, reason) => {
      const saved = resourceData(await api.post(`/expenses/${encodeURIComponent(id)}/void`, {reason}))
      upsert('expenses', saved)
      toast(`Expense ${id} voided`)
      return saved
    },
    [api, toast, upsert],
  )

  /**
   * Commission status is derived by the server from the approval marker and
   * the payments behind it, so nothing here sends a status.
   */
  const createCommission = useCallback(
    async (values) => {
      const saved = resourceData(await api.post('/commissions', values))
      upsert('commissions', saved)
      toast(`Commission of ${saved.amount?.toLocaleString?.() ?? saved.amount} recorded`)
      return saved
    },
    [api, toast, upsert],
  )

  const approveCommission = useCallback(
    async (id) => {
      const saved = resourceData(await api.post(`/commissions/${encodeURIComponent(id)}/approve`))
      upsert('commissions', saved)
      toast(`Commission ${id} approved`)
      return saved
    },
    [api, toast, upsert],
  )

  const payCommission = useCallback(
    async (id, values) => {
      const bundle = resourceData(await api.post(`/commissions/${encodeURIComponent(id)}/payments`, values)) || {}
      if (bundle.commission) upsert('commissions', bundle.commission)
      toast(`Commission payment of ${bundle.payment?.amount?.toLocaleString?.() ?? ''} recorded`)
      return bundle
    },
    [api, toast, upsert],
  )

  const voidCommissionPayment = useCallback(
    async (id, paymentId, reason) => {
      const bundle =
        resourceData(
          await api.post(
            `/commissions/${encodeURIComponent(id)}/payments/${encodeURIComponent(paymentId)}/void`,
            {reason},
          ),
        ) || {}
      if (bundle.commission) upsert('commissions', bundle.commission)
      toast(`Commission payment ${paymentId} voided`)
      return bundle
    },
    [api, toast, upsert],
  )

  /** Every payment recorded against one commission, voided ones included. */
  const loadCommissionPayments = useCallback(
    async (id) => (resourceData(await api.get(`/commissions/${encodeURIComponent(id)}`)) || {}).payments || [],
    [api],
  )

  /**
   * Deployment edits (visa, contract, flight, travel date, status) go through
   * the server, which owns the travel-date and readiness rules and forwards
   * status changes to the stage service. The returned bundle refreshes the
   * application stage, the candidate availability and the job statistics at the
   * same time, so no page has to mirror those rules locally.
   */
  const updateDeployment = useCallback(
    async (id, values) => {
      const payload = await api.patch(`/deployments/${encodeURIComponent(id)}`, values)
      const bundle = resourceData(payload) || {}
      applyMove(bundle)
      toast('Deployment updated')
      return bundle
    },
    [api, applyMove, toast],
  )

  const deleteDeployment = useCallback(
    async (id, msg) => {
      try {
        await api.delete(`/deployments/${encodeURIComponent(id)}`)
        replace('deployments', id)
        if (msg) toast(msg)
        return true
      } catch (err) {
        // A deployed record is refused by the server; show its reason.
        toast(err?.message || 'Unable to delete this deployment.', 'err')
        return false
      }
    },
    [api, replace, toast],
  )

  const assignApp = useCallback(
    async (candId, jobId) => {
      try {
        const payload = await api.post('/applications', {candId, jobId})
        const saved = resourceData(payload)
        upsert('applications', saved)

        const candidate = (dbRef.current.candidates || []).find((row) => row.id === candId)
        const job = (dbRef.current.jobs || []).find((row) => row.id === jobId)
        toast(`${candidate?.name || 'Candidate'} matched to ${job?.title || 'the opening'}`)

        return saved
      } catch (err) {
        toast(err?.message || 'Unable to assign this candidate.', 'err')
        return null
      }
    },
    [api, toast, upsert],
  )

  /**
   * Server-ranked candidates for one opening, with the score breakdown and the
   * allocation flags. Reading stays server-side so the matching view cannot
   * disagree with the API about who is unavailable.
   */
  const loadMatches = useCallback(
    async (jobId, {includeOtherCategories = false, includeUnavailable = false} = {}) => {
      if (!jobId) return []

      const params = new URLSearchParams()
      if (includeOtherCategories) params.set('include_other_categories', 'true')
      if (includeUnavailable) params.set('include_unavailable', 'true')

      const query = params.toString()
      const payload = await api.get(`/jobs/${encodeURIComponent(jobId)}/matches${query ? `?${query}` : ''}`)

      return resourceData(payload) || []
    },
    [api],
  )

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
      assignApp,
      updateDeployment,
      deleteDeployment,
      createPayment,
      voidPayment,
      loadFinanceSummary,
      loadDashboard,
      loadReports,
      loadReport,
      loadUnreadCount,
      loadActivity,
      loadSearch,
      loadReceipt,
      createExpense,
      updateExpense,
      voidExpense,
      createCommission,
      approveCommission,
      payCommission,
      voidCommissionPayment,
      loadCommissionPayments,
      loadMatches,
      uploadCandidatePhoto,
      removeCandidatePhoto,
      uploadCandidateCv,
      removeCandidateCv,
      setCandidateFee,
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
      assignApp,
      updateDeployment,
      deleteDeployment,
      createPayment,
      voidPayment,
      loadFinanceSummary,
      loadDashboard,
      loadReports,
      loadReport,
      loadUnreadCount,
      loadActivity,
      loadSearch,
      loadReceipt,
      createExpense,
      updateExpense,
      voidExpense,
      createCommission,
      approveCommission,
      payCommission,
      voidCommissionPayment,
      loadCommissionPayments,
      loadMatches,
      uploadCandidatePhoto,
      removeCandidatePhoto,
      uploadCandidateCv,
      removeCandidateCv,
      setCandidateFee,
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
