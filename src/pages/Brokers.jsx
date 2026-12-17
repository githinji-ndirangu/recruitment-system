import {useState} from 'react'
import {Plus,Pencil,Trash2} from 'lucide-react'
import {useDB} from '../store'
import {useAuth} from '../auth'
import {Btn,Card,PageHeader,Badge,Table,FormModal,Modal,Confirm,Stat,go,Tooltip} from '../ui'
import {byId,money} from '../lib'
import {ALLOC} from '../data'
import {help} from '../helpText'

export const brokerStats=(db,b)=>{const refs=db.candidates.filter(c=>c.brokerId===b.id),cm=db.commissions.filter(x=>x.brokerId===b.id),earned=cm.reduce((a,x)=>a+x.amount,0),paid=cm.reduce((a,x)=>a+x.paid,0)
return{refs,placed:db.applications.filter(a=>ALLOC.includes(a.stage)&&refs.some(c=>c.id===a.candId)).length,earned,paid,out:earned-paid}}

const brokerFields=[{k:'name',l:'Full name',req:1},{k:'phone',l:'Phone',req:1},{k:'email',l:'Email',t:'email'},{k:'county',l:'County'},{k:'commType',l:'Commission type',t:'select',opts:['Fixed','Percentage'],req:1,help:help.brokerCommType},{k:'commValue',l:'Value (KES or %)',t:'number',req:1,help:help.brokerCommValue},{k:'status',l:'Status',t:'select',opts:['Active','Inactive'],req:1}]
const brokerValidate=v=>v.commType==='Percentage'&&+v.commValue>100?{commValue:'Max 100%'}:{}

export default function Brokers(){
const {apiMode}=useDB()
return apiMode?<ApiBrokers/>:<DemoBrokers/>
}

function DemoBrokers(){
const {db,save,remove}=useDB(),[m,setM]=useState(null),[sel,setSel]=useState(null),[del,setDel]=useState(null)
return <BrokerView db={db} sel={sel} setSel={setSel} setM={setM} setDel={setDel} canCreate canEdit canDelete m={m} del={del}
notice="" validate={brokerValidate}
onSave={v=>save('brokers',{...v,commValue:+v.commValue},'B',`Broker ${v.name} saved`)}
onDelete={d=>remove('brokers',d.id,'Broker deleted')}/>
}

function ApiBrokers(){
const {db,save,remove}=useDB(),{can}=useAuth(),[m,setM]=useState(null),[sel,setSel]=useState(null),[del,setDel]=useState(null)
const canEdit=can('brokers.edit'),canDelete=can('brokers.delete'),canCreate=can('brokers.create')
return <BrokerView db={db} sel={sel} setSel={setSel} setM={setM} setDel={setDel} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} m={m} del={del}
notice={!canEdit?'You have view-only access to brokers.':''} validate={brokerValidate}
onSave={v=>save('brokers',{...v,commValue:+v.commValue},'B',`Broker ${v.name} saved`)}
onDelete={d=>remove('brokers',d.id,'Broker deleted')}/>
}

function BrokerView({db,sel,setSel,setM,setDel,canCreate,canEdit,canDelete,m,del,notice,validate,onSave,onDelete}){
const b=sel&&byId(db.brokers,sel),bs=b&&brokerStats(db,b)
return <><PageHeader title="Brokers & Referrals" sub="Agents who refer candidates and their commission arrangements">{canCreate&&<Btn icon={Plus} onClick={()=>setM({commType:'Fixed',status:'Active'})}>Add broker</Btn>}</PageHeader>
<Card pad={false}><Table rows={db.brokers} onRow={r=>setSel(r.id)} cols={[{h:'Broker',r:r=><><div className="font-medium text-slate-900 dark:text-slate-100">{r.name}</div><div className="text-xs text-slate-500 dark:text-slate-400">{r.phone}</div></>},{h:'Referred',r:r=>brokerStats(db,r).refs.length},{h:'Placements',r:r=>brokerStats(db,r).placed},{h:'Arrangement',help:help.brokerCommValue,r:r=>r.commType==='Fixed'?money(r.commValue)+' per placement':r.commValue+'% of fees'},{h:'Earned',r:r=>money(brokerStats(db,r).earned)},{h:'Paid',r:r=>money(brokerStats(db,r).paid)},{h:'Outstanding',r:r=><b>{money(brokerStats(db,r).out)}</b>},{h:'Status',r:r=><Badge>{r.status}</Badge>},{h:'',r:r=><div className="flex" onClick={e=>e.stopPropagation()}>{canEdit&&<Tooltip content={`Edit ${r.name}`}><Btn v="ghost" icon={Pencil} aria-label={`Edit ${r.name}`} onClick={()=>setM(r)}/></Tooltip>}{canDelete&&<Tooltip content={`Delete ${r.name}`}><Btn v="ghost" icon={Trash2} aria-label={`Delete ${r.name}`} onClick={()=>setDel(r)}/></Tooltip>}</div>}]}/></Card>
{b&&<Modal drawer title={b.name} onClose={()=>setSel(null)}><div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3"><Stat label="Earned" value={money(bs.earned)}/><Stat label="Paid" value={money(bs.paid)}/><Stat label="Outstanding" value={money(bs.out)}/></div>
<h4 className="mb-2 text-sm font-semibold">Referred candidates ({bs.refs.length})</h4><ul className="mb-5 divide-y rounded-lg border dark:border-slate-800">{bs.refs.map(c=><li key={c.id} className="flex cursor-pointer justify-between px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800" onClick={()=>{setSel(null);go('candidates/'+c.id)}}>{c.name}<Badge>{c.availability}</Badge></li>)}</ul>
<h4 className="mb-2 text-sm font-semibold">Commissions</h4><ul className="divide-y rounded-lg border dark:border-slate-800">{db.commissions.filter(x=>x.brokerId===b.id).map(x=><li key={x.id} className="flex justify-between px-3 py-2 text-sm"><span>{byId(db.candidates,x.candId)?.name}</span><span>{money(x.paid)} / {money(x.amount)} <Badge>{x.status}</Badge></span></li>)}</ul></Modal>}
{m&&<FormModal wide={false} title={m.id?'Edit broker':'Add broker'} fields={brokerFields} initial={m} onClose={()=>setM(null)} disabled={!canEdit} notice={notice} validate={validate} onSave={onSave}/>}
{del&&<Confirm msg={`Delete ${del.name}?`} onClose={()=>setDel(null)} onYes={()=>onDelete(del)}/>}</>}
