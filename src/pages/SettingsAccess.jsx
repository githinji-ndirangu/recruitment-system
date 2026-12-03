import {Fragment,useEffect,useState} from 'react'
import {Loader2,Lock,RotateCcw} from 'lucide-react'
import {resourceData} from '../api'
import {useAuth} from '../auth'
import {useDB} from '../store'
import {Btn,Card,HelpTip} from '../ui'
import {help,roleHelp} from '../helpText'

const ACTION_LABELS = {view: 'View', create: 'Create', edit: 'Edit', delete: 'Delete'}

export default function SettingsAccess() {
  const {api,can}=useAuth()
  const {db,toast}=useDB()
  const [roles,setRoles]=useState(db.settings.roleDetails||[])
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState('')
  const [error,setError]=useState('')

  const editable=can('users.edit')

  useEffect(()=>{
    let active=true
    setLoading(true)
    api.get('/roles')
      .then(payload=>{if(active)setRoles(resourceData(payload)||[])})
      .catch(err=>{if(active)setError(err?.message||'Unable to load roles.')})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[api])

  const modules=Object.entries(db.settings.modules||{})

  const toggle=(role,slug,checked)=>{
    const next=checked?[...role.permissions,slug]:role.permissions.filter(p=>p!==slug)
    setRoles(list=>list.map(r=>r.id===role.id?{...r,permissions:next}:r))
  }

  const save=async role=>{
    setSaving(role.id);setError('')
    try{
      const payload=await api.put(`/roles/${encodeURIComponent(role.id)}/permissions`,{permissions:role.permissions})
      const saved=resourceData(payload)
      setRoles(list=>list.map(r=>r.id===saved.id?{...r,permissions:saved.permissions}:r))
      toast(`${role.name} permissions saved`)
    }catch(err){setError(err?.message||'Unable to save permissions.')}
    finally{setSaving('')}
  }

  if(loading)return <Card><div className="flex items-center gap-2 py-8 justify-center text-sm text-slate-500 dark:text-slate-400"><Loader2 size={16} className="animate-spin"/>Loading roles…</div></Card>

  return <Card pad={false} title={<span className="inline-flex items-center gap-1">Module access by role<HelpTip text={help.roleMatrix} label="module access by role"/></span>}>
    {error&&<div className="mx-4 mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{error}</div>}
    <div className="overflow-x-auto"><table className="w-full text-sm">
      <thead><tr className="border-b bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400"><th className="px-4 py-2.5 text-left font-medium">Module</th>{roles.map(role=><th key={role.id} className="px-3 py-2.5 text-center font-medium"><span className="inline-flex items-center gap-1">{role.name}<HelpTip text={roleHelp[role.name]} label={role.name}/></span></th>)}</tr></thead>
      <tbody className="divide-y dark:divide-slate-800">
        {modules.map(([module,label])=><Fragment key={module}>
          <tr className="bg-slate-50/60 dark:bg-slate-800/40"><td className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400" colSpan={roles.length+1}>{label}</td></tr>
          {Object.entries(ACTION_LABELS).map(([action,label])=><tr key={action}>
            <td className="px-4 py-1.5 text-xs text-slate-500 dark:text-slate-400">{label}</td>
            {roles.map(role=>{
              const locked=role.id==='administrator'||!editable
              const checked=role.id==='administrator'||role.permissions.includes(`${module}.${action}`)
              return <td key={role.id} className="px-3 py-1.5 text-center">
                <input type="checkbox" checked={checked} disabled={locked} onChange={event=>{
                  setRoles(list=>list.map(r=>{
                    if(r.id!==role.id)return r
                    const has=`${module}.${action}`
                    const next=event.target.checked?[...r.permissions,has]:r.permissions.filter(p=>p!==has)
                    return {...r,permissions:[...new Set(next)]}
                  }))
                }}/>
              </td>
            })}
          </tr>)}
        </Fragment>)}
      </tbody>
    </table></div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Lock size={13}/>The Administrator role always has every permission.</div>
      <div className="flex flex-wrap gap-2">{roles.filter(role=>role.id!=='administrator').map(role=><Btn key={role.id} v="outline" disabled={!editable||saving===role.id} onClick={()=>save(role)}>
        {saving===role.id?<><Loader2 size={14} className="animate-spin"/>Saving…</>:<><RotateCcw size={14}/>Save {role.name}</>}
      </Btn>)}</div>
    </div>
  </Card>
}
