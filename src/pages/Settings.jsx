import {useState} from 'react'
import {Plus,Trash2,Pencil} from 'lucide-react'
import {useDB} from '../store'
import {useAuth} from '../auth'
import {Btn,Card,PageHeader,Badge,Table,Tabs,FormModal,inp,Confirm,Tooltip,HelpTip} from '../ui'
import {MODULES} from '../data'
import {help,roleHelp} from '../helpText'
import SettingsUsers from './SettingsUsers'
import SettingsAccess from './SettingsAccess'
import SettingsReferences from './SettingsReferences'
import SettingsCompany from './SettingsCompany'

const ALL_TABS=['Company','Users','Roles & Permissions','Countries','Job Categories','Document Types','Fee Categories','Expense Categories','Commission Rules']

export default function Settings({route}){
const {apiMode}=useDB()
return apiMode?<ApiSettings route={route}/>:<DemoSettings route={route}/>
}

function ApiSettings({route}){
const {can}=useAuth()
const tabs=ALL_TABS.filter(tab=>tab!=='Users'?can('settings.view'):can('users.view'))
const [tab,setTab]=useState(route==='users'&&can('users.view')?'Users':(tabs.includes('Company')?'Company':tabs[0]))
return <><PageHeader title={route==='users'?'Users & Permissions':'Settings'} sub="Manage access and system reference data"/>
<Tabs tabs={tabs} value={tab} onChange={setTab}/>
{tab==='Company'&&<SettingsCompany/>}
{tab==='Users'&&<SettingsUsers/>}
{tab==='Roles & Permissions'&&<SettingsAccess/>}
{['Countries','Job Categories','Document Types','Fee Categories','Expense Categories','Commission Rules'].includes(tab)&&<SettingsReferences tab={tab}/>}
</>}

function ListEd({k,label}){const {db,setSettings,toast}=useDB(),[v,setV]=useState(''),items=db.settings[k]
const add=()=>{const x=v.trim();if(!x)return;if(items.includes(x)){toast('Already exists','err');return}setSettings({[k]:[...items,x]});setV('')}
return <Card title={label}><div className="mb-3 flex gap-2"><input className={inp} value={v} onChange={e=>setV(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder={`Add ${label.toLowerCase()}`}/><Btn icon={Plus} onClick={add}>Add</Btn></div><ul className="divide-y rounded-lg border border-slate-200 dark:border-slate-800">{items.map(i=><li key={i} className="flex items-center justify-between px-3 py-2 text-sm">{i}<Tooltip content={`Delete ${i}`}><Btn v="ghost" icon={Trash2} aria-label={`Delete ${i}`} onClick={()=>setSettings({[k]:items.filter(x=>x!==i)})}/></Tooltip></li>)}</ul></Card>}

function DemoSettings({route}){
const {db,save,remove,setSettings,toast}=useDB(),[tab,setTab]=useState(route==='users'?'Users':'Company'),[m,setM]=useState(null),[del,setDel]=useState(null),s=db.settings
const roles=Object.keys(s.roles)
const uf=[{k:'name',l:'Full name',req:1},{k:'email',l:'Email',t:'email',req:1},{k:'role',l:'Role',t:'select',opts:roles,req:1,help:help.userRole},{k:'status',l:'Status',t:'select',opts:['Active','Suspended'],req:1}]
const upd=(coll,item)=>setSettings({[coll]:s[coll].some(x=>x.id===item.id)?s[coll].map(x=>x.id===item.id?item:x):[{...item,id:item.id||coll[0].toUpperCase()+'-'+String(Date.now()).slice(-5)},...s[coll]]})
const rf=[{k:'name',l:'Rule name',req:1},{k:'type',l:'Type',t:'select',opts:['Fixed','Percentage'],req:1},{k:'value',l:'Value',t:'number',req:1}]
return <><PageHeader title={route==='users'?'Users & Permissions':'Settings'} sub="Manage access and system reference data"/>
<Tabs tabs={ALL_TABS} value={tab} onChange={setTab}/>
{tab==='Company'&&<SettingsCompany/>}
{tab==='Users'&&<Card pad={false} title="System users" action={<Btn icon={Plus} onClick={()=>setM({users:{status:'Active',role:roles[0]}})}>Add user</Btn>}><Table rows={s.users} cols={[{h:'Name',r:u=><b>{u.name}</b>},{h:'Email',r:u=>u.email},{h:'Role',r:u=><Badge t="blue">{u.role}</Badge>},{h:'Status',r:u=><Badge>{u.status}</Badge>},{h:'',r:u=><div className="flex"><Tooltip content={`Edit ${u.name}`}><Btn v="ghost" icon={Pencil} aria-label={`Edit ${u.name}`} onClick={()=>setM({users:u})}/></Tooltip><Tooltip content={`Remove ${u.name}`}><Btn v="ghost" icon={Trash2} aria-label={`Remove ${u.name}`} onClick={()=>setDel(u)}/></Tooltip></div>}]}/></Card>}
{tab==='Roles & Permissions'&&<Card pad={false} title={<span className="inline-flex items-center gap-1">Module access by role<HelpTip text={help.roleMatrix} label="module access by role"/></span>}><div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400"><th className="px-4 py-2.5 text-left font-medium">Module</th>{roles.map(r=><th key={r} className="px-4 text-center font-medium"><span className="inline-flex items-center gap-1">{r}<HelpTip text={roleHelp[r]} label={r}/></span></th>)}</tr></thead><tbody className="divide-y dark:divide-slate-800">{MODULES.map(mo=><tr key={mo}><td className="px-4 py-2.5">{mo}</td>{roles.map(r=><td key={r} className="text-center"><input type="checkbox" disabled={r==='Admin'} checked={s.roles[r].includes(mo)} onChange={e=>setSettings({roles:{...s.roles,[r]:e.target.checked?[...s.roles[r],mo]:s.roles[r].filter(x=>x!==mo)}})}/></td>)}</tr>)}</tbody></table></div></Card>}
{tab==='Countries'&&<ListEd k="countries" label="Countries"/>}{tab==='Job Categories'&&<ListEd k="categories" label="Job Categories"/>}{tab==='Document Types'&&<ListEd k="docTypes" label="Document Types"/>}{tab==='Fee Categories'&&<ListEd k="feeCats" label="Fee Categories"/>}
{tab==='Commission Rules'&&<Card pad={false} title={<span className="inline-flex items-center gap-1">Commission rules<HelpTip text={help.commissionRulesNote} label="commission rules"/></span>} action={<Btn icon={Plus} onClick={()=>setM({rules:{type:'Fixed'}})}>Add rule</Btn>}><div className="border-b border-slate-100 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">These rules are not yet applied to commission calculations. Commissions currently use each broker's own terms.</div><Table rows={s.rules} cols={[{h:'Rule',r:r=><b>{r.name}</b>},{h:'Type',r:r=>r.type},{h:'Value',r:r=>r.type==='Fixed'?'KES '+r.value.toLocaleString():r.value+'%'},{h:'',r:r=><div className="flex"><Tooltip content={`Edit ${r.name}`}><Btn v="ghost" icon={Pencil} aria-label={`Edit ${r.name}`} onClick={()=>setM({rules:r})}/></Tooltip><Tooltip content={`Delete ${r.name}`}><Btn v="ghost" icon={Trash2} aria-label={`Delete ${r.name}`} onClick={()=>setSettings({rules:s.rules.filter(x=>x.id!==r.id)})}/></Tooltip></div>}]}/></Card>}
{tab==='Expense Categories'&&<ListEd k="expenseCats" label="Expense Categories"/>}
{m?.users&&<FormModal wide={false} title="User" fields={uf} initial={m.users} onClose={()=>setM(null)} onSave={v=>{upd('users',v);toast('User saved')}}/>}
{m?.rules&&<FormModal wide={false} title="Commission rule" fields={rf} initial={m.rules} onClose={()=>setM(null)} onSave={v=>{upd('rules',{...v,value:+v.value});toast('Rule saved')}}/>}
{del&&<Confirm msg={`Remove ${del.name}?`} onClose={()=>setDel(null)} onYes={()=>setSettings({users:s.users.filter(x=>x.id!==del.id)})}/>}</>}
