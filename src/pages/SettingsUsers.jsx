import {useEffect, useState} from 'react'
import {KeyRound, Pencil, Plus, RefreshCw, ShieldOff, ShieldCheck, Trash2} from 'lucide-react'
import {resourceData} from '../api'
import {useAuth} from '../auth'
import {fmtDate} from '../lib'
import {Badge, Btn, Card, Confirm, HelpTip, Lbl, Modal, Sel, Table, Tooltip, inp} from '../ui'
import {help} from '../helpText'

function UserForm({existing, roles, api, onClose, onSaved, onTemporaryPassword}) {
  const [name, setName] = useState(existing?.name || '')
  const [email, setEmail] = useState(existing?.email || '')
  const [phone, setPhone] = useState(existing?.phone || '')
  const [roleId, setRoleId] = useState(existing?.role?.id || roles[0]?.id || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const save = async () => {
    setError('')

    // The role list carries the numeric role id, which is what the user
    // endpoints expect. An untouched empty select must not become 0.
    const chosenRole = roleId === '' || roleId === null ? NaN : Number(roleId)

    if (!Number.isInteger(chosenRole)) {
      setError('Choose a role for this user.')
      return
    }

    setSaving(true)

    try {
      if (existing) {
        await api.patch(`/users/${existing.id}`, {name, email, phone})
        if (chosenRole !== Number(existing.role?.id)) {
          await api.patch(`/users/${existing.id}/role`, {role_id: chosenRole})
        }
        onSaved()
        onClose()
      } else {
        const payload = await api.post('/users', {
          name,
          email,
          phone,
          role_id: chosenRole,
        })
        onSaved()
        onTemporaryPassword({
          email,
          temporary_password: payload.temporary_password,
          mode: 'created',
        })
        onClose()
      }
    } catch (err) {
      setError(err?.message || 'Unable to save this user.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title={existing ? 'Edit user' : 'Add user'}
      onClose={onClose}
      wide={false}
      footer={
        <>
          <Btn v="outline" onClick={onClose}>Cancel</Btn>
          <Btn onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save user'}</Btn>
        </>
      }
    >
      <div className="space-y-4">
        {!existing && (
          <div className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs text-primary-800 dark:border-primary-800 dark:bg-primary-950/50 dark:text-primary-200">
            A temporary password will be generated and shown once after creation.
          </div>
        )}
        <Lbl l="Full name">
          <input className={inp} value={name} onChange={(event) => setName(event.target.value)} />
        </Lbl>
        <Lbl l="Email">
          <input className={inp} type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </Lbl>
        <Lbl l="Phone">
          <input className={inp} value={phone} onChange={(event) => setPhone(event.target.value)} />
        </Lbl>
        <Lbl l="Role" help={help.userRole}>
          <Sel
            value={roleId}
            onChange={setRoleId}
            options={roles.map((role) => [role.id, role.name])}
          />
        </Lbl>
        {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{error}</div>}
      </div>
    </Modal>
  )
}

function TemporaryPassword({value, onClose}) {
  if (!value) return null

  return (
    <Modal
      title="Temporary password"
      onClose={onClose}
      footer={<Btn onClick={onClose}>Done</Btn>}
    >
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Password for <b>{value.email}</b>. This is shown once; share it securely.
      </p>
      <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 font-mono text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
        {value.temporary_password}
      </div>
      <p className="mt-3 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
        The user will be required to change this password at first sign-in.
        <HelpTip text={help.temporaryPassword} label="temporary password"/>
      </p>
    </Modal>
  )
}

export default function SettingsUsers() {
  const {api, user: currentUser, can} = useAuth()
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(null)
  const [temporary, setTemporary] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')

    try {
      const [userPayload, rolePayload] = await Promise.all([
        api.get('/users'),
        api.get('/roles'),
      ])
      setUsers(userPayload?.data || userPayload || [])
      setRoles(rolePayload?.data || rolePayload || [])
    } catch (err) {
      setError(err?.message || 'Unable to load users.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const run = async (action, successMessage) => {
    setError('')
    try {
      await action()
      await load()
      return successMessage
    } catch (err) {
      setError(err?.message || 'Unable to update this user.')
      return ''
    }
  }

  const resetPassword = async (user) => {
    setError('')
    try {
      const payload = await api.post(`/users/${user.id}/reset-password`, {})
      setTemporary({
        email: user.email,
        temporary_password: payload.temporary_password,
        mode: 'reset',
      })
    } catch (err) {
      setError(err?.message || 'Unable to reset this password.')
    }
  }

  const remove = async (user) => {
    setConfirmDelete(null)
    await run(() => api.delete(`/users/${user.id}`))
  }

  return (
    <Card
      pad={false}
      title="System users"
      action={
        <div className="flex items-center gap-2">
          <Btn v="ghost" icon={RefreshCw} onClick={load} disabled={loading}>Refresh</Btn>
          {can('users.create') && <Btn icon={Plus} onClick={() => setForm({})}>Add user</Btn>}
        </div>
      }
    >
      {error && <div className="mx-4 mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{error}</div>}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500 dark:text-slate-400">
          Loading users…
        </div>
      ) : (
        <Table
          rows={users}
          empty="No users found"
          cols={[
            {
              h: 'User',
              r: (user) => (
                <div>
                  <div className="font-medium text-slate-900 dark:text-slate-100">{user.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
                </div>
              ),
            },
            {h: 'Role', r: (user) => <Badge t="blue">{user.role?.name || '—'}</Badge>},
            {h: 'Status', r: (user) => <Badge>{user.status}</Badge>},
            {h: 'Last login', r: (user) => fmtDate(user.last_login_at)},
            {
              h: '',
              r: (user) => (
                <div className="flex items-center justify-end gap-1">
                  <Tooltip content="Edit user"><Btn v="ghost" icon={Pencil} aria-label="Edit user" onClick={() => setForm(user)} /></Tooltip>
                  <Tooltip content="Reset password"><Btn v="ghost" icon={KeyRound} aria-label="Reset password" onClick={() => resetPassword(user)} /></Tooltip>
                  {user.id !== currentUser?.id && (
                    <>
                      {user.status === 'Active' ? (
                        <Tooltip content="Suspend user">
                          <Btn
                            v="ghost"
                            icon={ShieldOff}
                            aria-label="Suspend user"
                            onClick={() => run(() => api.post(`/users/${user.id}/suspend`, {}))}
                          />
                        </Tooltip>
                      ) : (
                        <Tooltip content="Reactivate user">
                          <Btn
                            v="ghost"
                            icon={ShieldCheck}
                            aria-label="Reactivate user"
                            onClick={() => run(() => api.post(`/users/${user.id}/reactivate`, {}))}
                          />
                        </Tooltip>
                      )}
                      <Tooltip content="Delete user">
                        <Btn
                          v="ghost"
                          icon={Trash2}
                          aria-label="Delete user"
                          className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                          onClick={() => setConfirmDelete(user)}
                        />
                      </Tooltip>
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}

      {form && (
        <UserForm
          existing={form.id ? form : null}
          roles={roles}
          api={api}
          onClose={() => setForm(null)}
          onSaved={load}
          onTemporaryPassword={setTemporary}
        />
      )}
      <TemporaryPassword value={temporary} onClose={() => setTemporary(null)} />
      {confirmDelete && (
        <Confirm
          msg={`Delete ${confirmDelete.name}? Their account will be soft-deleted.`}
          onClose={() => setConfirmDelete(null)}
          onYes={() => remove(confirmDelete)}
        />
      )}
    </Card>
  )
}
