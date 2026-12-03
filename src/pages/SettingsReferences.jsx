import {useEffect,useState} from 'react'
import {Pencil,Plus,Trash2} from 'lucide-react'
import {resourceData} from '../api'
import {useAuth} from '../auth'
import {help} from '../helpText'
import {Btn,Card,Confirm,FormModal,Table,Tooltip,HelpTip,inp} from '../ui'

const LIST_MAP = {
  Countries: {key: 'countries', label: 'Countries', path: 'countries', currency: true},
  'Job Categories': {key: 'categories', label: 'Job Categories', path: 'categories'},
  'Document Types': {key: 'docTypes', label: 'Document Types', path: 'docTypes'},
  'Fee Categories': {key: 'feeCats', label: 'Fee Categories', path: 'feeCats'},
  'Expense Categories': {key: 'expenseCats', label: 'Expense Categories', path: 'expenseCats'},
  'Commission Rules': {key: 'rules', label: 'Commission rules', path: 'rules', nested: true},
}

function NameList({config}) {
  const {api,can}=useAuth()
  const editable=can('settings.edit')
  const [name,setName]=useState('')
  const [rows,setRows]=useState([])
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState('')
  const [removing,setRemoving]=useState(null)

  useEffect(()=>{
    let active=true
    setLoading(true)
    api.get(`/reference/${config.path}`)
      .then(payload=>{if(active)setRows(resourceData(payload)||[])})
      .catch(err=>{if(active)setError(err?.message||'Unable to load records.')})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[api,config.path])

  const add=async()=>{
    const value=name.trim()
    if(!value)return
    setSaving(true);setError('')
    try{
      const body=config.currency?{name:value,currency_code:'USD'}:{name:value}
      const payload=await api.post(`/reference/${config.path}`,body)
      const saved=resourceData(payload)
      setRows(list=>[...list,saved])
      setName('')
    }catch(err){
      setError(err?.payload?.errors?.name?.[0]||err?.message||'Unable to add.')
    }finally{setSaving(false)}
  }

  const remove=async()=>{
    if(!removing)return
    try{
      await api.delete(`/reference/${config.path}/${encodeURIComponent(removing)}`)
      setRows(list=>list.filter(row=>row.name!==removing))
    }catch(err){
      setError(err?.message||'Unable to delete.')
    }finally{setRemoving(null)}
  }

  return <Card title={config.label}>
    {error&&<div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{error}</div>}
    {editable&&<div className="mb-3 flex gap-2"><input className={inp} value={name} onChange={event=>setName(event.target.value)} onKeyDown={event=>event.key==='Enter'&&add()} placeholder={`Add ${config.label.toLowerCase()}`}/><Btn icon={Plus} onClick={add} disabled={saving}>{saving?'Saving…':'Add'}</Btn></div>}
    {loading?<div className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">Loading…</div>:<ul className="divide-y rounded-lg border border-slate-200 dark:border-slate-800">{rows.map(item=><li key={item.id} className="flex items-center justify-between px-3 py-2 text-sm">{item.name}{editable&&<Tooltip content={`Delete ${item.name}`}><Btn v="ghost" icon={Trash2} aria-label={`Delete ${item.name}`} onClick={()=>setRemoving(item.name)}/></Tooltip>}</li>)}</ul>}
    {removing&&<Confirm msg={`Delete ${removing}? This is refused if the value is in use.`} onClose={()=>setRemoving(null)} onYes={remove}/>}
  </Card>
}

function RuleList({config}) {
  const {api,can}=useAuth()
  const editable=can('settings.edit')
  const [rows,setRows]=useState([])
  const [error,setError]=useState('')
  const [form,setForm]=useState(null)
  const [del,setDel]=useState(null)

  useEffect(()=>{
    let active=true
    api.get(`/reference/${config.path}`)
      .then(payload=>{if(active)setRows(resourceData(payload)||[])})
      .catch(err=>{if(active)setError(err?.message||'Unable to load rules.')})
    return ()=>{active=false}
  },[api,config.path])

  const fields=[
    {k:'name',l:'Rule name',req:1},
    {k:'type',l:'Type',t:'select',opts:['Fixed','Percentage'],req:1},
    {k:'value',l:'Value',t:'number',req:1},
  ]

  return <Card pad={false} title={<span className="inline-flex items-center gap-1">Commission rules<HelpTip text={help.commissionRulesNote} label="commission rules"/></span>} action={editable&&<Btn icon={Plus} onClick={()=>setForm({type:'Fixed'})}>Add rule</Btn>}>
    {error&&<div className="mx-4 mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{error}</div>}
    <div className="border-b border-slate-100 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">These rules are not yet applied to commission calculations. Commissions currently use each broker's own terms.</div>
    <Table rows={rows} cols={[
      {h:'Rule',r:r=><b>{r.name}</b>},
      {h:'Type',r:r=>r.type},
      {h:'Value',r:r=>r.type==='Fixed'?'KES '+Number(r.value).toLocaleString():r.value+'%'},
      {h:'',r:r=><div className="flex">{editable&&<><Tooltip content={`Edit ${r.name}`}><Btn v="ghost" icon={Pencil} aria-label={`Edit ${r.name}`} onClick={()=>setForm(r)}/></Tooltip><Tooltip content={`Delete ${r.name}`}><Btn v="ghost" icon={Trash2} aria-label={`Delete ${r.name}`} onClick={()=>setDel(r)}/></Tooltip></>}</div>},
    ]}/>
    {form&&<FormModal wide={false} title={form.id?'Edit commission rule':'Add commission rule'} fields={fields} initial={form} onClose={()=>setForm(null)} onSave={async value=>{
      const body={name:value.name,type:value.type,value:Number(value.value)}
      const payload=form.id
        ? await api.patch(`/reference/${config.path}/${encodeURIComponent(form.id)}`,body)
        : await api.post(`/reference/${config.path}`,body)
      const saved=resourceData(payload)
      setRows(list=>list.some(item=>item.id===saved.id)?list.map(item=>item.id===saved.id?saved:item):[...list,saved])
    }}/>}
    {del&&<Confirm msg={`Delete ${del.name}?`} onClose={()=>setDel(null)} onYes={async()=>{
      try{
        await api.delete(`/reference/${config.path}/${encodeURIComponent(del.id)}`)
        setRows(list=>list.filter(item=>item.id!==del.id))
      }catch(err){
        setError(err?.message||'Unable to delete.')
      }
    }}/>}
  </Card>
}

export default function SettingsReferences({tab}) {
  const config=LIST_MAP[tab]
  if(!config)return null
  return config.nested?<RuleList config={config}/>:<NameList config={config}/>
}
