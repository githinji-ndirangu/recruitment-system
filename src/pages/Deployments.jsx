import {useState} from 'react'
import {Pencil,Trash2} from 'lucide-react'
import {useDB} from '../store'
import {Btn,Card,PageHeader,Badge,Table,Sel,FormModal,Stat,go,Tooltip} from '../ui'
import {byId,fmtDate} from '../lib'
import {help} from '../helpText'
export default function Deployments(){const {db,save,remove,setDb,apiMode,updateDeployment,deleteDeployment}=useDB(),[st,setSt]=useState(''),[m,setM]=useState(null)
const rows=db.deployments.filter(d=>!st||d.status===st)
const f=[{k:'visa',l:'Visa status',t:'select',opts:['Not Started','Applied','Issued','Rejected'],req:1,help:help.deployVisa},{k:'contract',l:'Contract status',t:'select',opts:['Pending','Signed'],req:1,help:help.deployContract},{k:'flight',l:'Flight arrangement',t:'select',opts:['Not Booked','Booked'],req:1,help:help.deployFlight},{k:'travelDate',l:'Travel date',t:'date',help:help.deployTravelDate},{k:'status',l:'Deployment status',t:'select',opts:['Preparing','Ready to Fly','Deployed'],req:1,help:help.deployStatus}]
// API mode: the server owns the travel-date and readiness rules, moves the
// application stage through DeploymentService -> ApplicationStageService and
// returns the refreshed application, candidate and job stats. Demo mode keeps
// writing the deployment row and mirroring the stage locally, as it always has.
const saveDeployment=v=>apiMode?updateDeployment(m.id,v):save('deployments',v,'D','Deployment updated')
const dropDeployment=d=>apiMode?deleteDeployment(d.id,'Deployment record removed'):remove('deployments',d.id,'Deployment record removed')
return <><PageHeader title="Deployments" sub="Visa, contract and travel tracking through to final deployment"/>
<div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Total records" value={db.deployments.length}/>{['Preparing','Ready to Fly','Deployed'].map(s=><Stat key={s} label={s} value={db.deployments.filter(d=>d.status===s).length} help={help[s==='Preparing'?'deployPreparing':s==='Ready to Fly'?'readyToFly':'deployedRule']}/>)}</div>
<Card pad={false}><div className="border-b border-slate-100 p-3 dark:border-slate-800"><Sel className="!w-44" all="All statuses" value={st} onChange={setSt} options={['Preparing','Ready to Fly','Deployed']}/></div>
<Table rows={rows} cols={[{h:'Candidate',r:d=><button className="font-medium hover:text-teal-700 dark:hover:text-teal-400" onClick={()=>go('candidates/'+d.candId)}>{byId(db.candidates,d.candId)?.name}</button>},{h:'Position',r:d=>byId(db.jobs,d.jobId)?.title},{h:'Destination',r:d=>{const j=byId(db.jobs,d.jobId);return `${j?.city}, ${j?.country}`}},{h:'Visa',help:help.deployVisa,r:d=><Badge>{d.visa}</Badge>},{h:'Contract',help:help.deployContract,r:d=><Badge>{d.contract}</Badge>},{h:'Flight',help:help.deployFlight,r:d=><Badge>{d.flight}</Badge>},{h:'Travel date',help:help.deployTravelDate,r:d=>fmtDate(d.travelDate)},{h:'Status',help:help.deployStatus,r:d=><Badge>{d.status}</Badge>},{h:'',r:d=><div className="flex"><Tooltip content="Edit deployment"><Btn v="ghost" icon={Pencil} aria-label="Edit deployment" onClick={()=>setM(d)}/></Tooltip><Tooltip content="Delete deployment"><Btn v="ghost" icon={Trash2} aria-label="Delete deployment" onClick={()=>dropDeployment(d)}/></Tooltip></div>}]}/></Card>
{m&&<FormModal wide={false} title="Update deployment" fields={f} initial={m} onClose={()=>setM(null)} onSave={v=>{const done=saveDeployment(v);if(!apiMode&&v.status==='Deployed'){setDb(s=>({...s,applications:s.applications.map(a=>a.id===v.appId?{...a,stage:'Deployed'}:a),candidates:s.candidates.map(c=>c.id===v.candId?{...c,availability:'Placed'}:c)}))}return done}}/>}</>}
