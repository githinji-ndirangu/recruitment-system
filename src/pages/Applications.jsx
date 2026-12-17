import {useEffect,useState} from 'react'
import {ChevronDown,Trash2,UserPlus} from 'lucide-react'
import {useDB} from '../store'
import {Btn,Card,PageHeader,Badge,Table,Sel,StageSelect,SearchBox,Progress,go,Stat,Tabs,Avatar,cx,Tooltip,HelpTip} from '../ui'
import {byId,fmtDate,jobStats,readiness,score} from '../lib'
import {STAGES} from '../data'
import {useStageMove} from '../hooks/useStageMove'
import {help,stageHelp} from '../helpText'

// Score components as the server names them in the breakdown payload.
const BREAKDOWN=[['category','Category'],['experience','Experience'],['qualification','Qualification'],['preferredCountry','Preferred country'],['preferredCategory','Preferred category'],['documents','Documents']]

function MatchScore({value,breakdown,className='w-32'}){
return <div className={className}><div className="flex items-center gap-2"><Progress value={value}/><Tooltip content={help.matchScore} focusable><b className="cursor-help text-xs">{value}</b></Tooltip></div>
{breakdown&&<details className="group mt-1 text-xs text-slate-500 dark:text-slate-400"><summary className="flex w-fit cursor-pointer select-none items-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:focus-visible:ring-primary-400"><ChevronDown size={14} className="transition group-open:rotate-180 motion-reduce:transition-none"/><span className="sr-only">Score breakdown</span></summary>
<ul className="mt-1 space-y-0.5">{BREAKDOWN.map(([key,label])=><li key={key} className="flex justify-between gap-3"><span>{label}</span><b className="font-medium text-slate-600 dark:text-slate-300">{breakdown[key]}</b></li>)}
<li className="flex justify-between gap-3 border-t border-slate-100 pt-0.5 text-slate-600 dark:border-slate-800 dark:text-slate-300"><span>Total</span><b>{breakdown.total??value}</b></li></ul></details>}</div>}

export default function Applications({id}){
const {db,remove,toast,apiMode,assignApp,loadMatches}=useDB(),types=db.settings.docTypes
const [tab,setTab]=useState('Matching'),[jobId,setJobId]=useState(id||db.jobs[0]?.id||''),[q,setQ]=useState(''),[st,setSt]=useState(''),[all,setAll]=useState(false),[unavailable,setUnavailable]=useState(false),[drag,setDrag]=useState(null)
const {move,isBusy,isRefused}=useStageMove()
const [matches,setMatches]=useState([]),[matchError,setMatchError]=useState(''),[matchBusy,setMatchBusy]=useState(false),[version,setVersion]=useState(0),[assigning,setAssigning]=useState({})
useEffect(()=>{if(id)setJobId(id)},[id])
// The server ranks, filters and explains the matches in API mode; demo keeps
// its local derivation. `version` re-reads the list after an assign or a move.
useEffect(()=>{
if(!apiMode||!jobId||tab!=='Matching'){if(!apiMode)setMatches([]);return undefined}
let active=true
setMatchBusy(true)
setMatchError('')
loadMatches(jobId,{includeOtherCategories:all,includeUnavailable:unavailable})
.then(rows=>{if(active)setMatches(rows)})
.catch(err=>{if(active)setMatchError(err?.message||'Unable to load matches.')})
.finally(()=>{if(active)setMatchBusy(false)})
return ()=>{active=false}
},[apiMode,jobId,all,unavailable,loadMatches,version,tab])
const moveAndRefresh=async(applicationId,stage)=>{const ok=await move(applicationId,stage);if(ok)setVersion(v=>v+1);return ok}
const job=byId(db.jobs,jobId),s=job&&((apiMode&&job.stats)||jobStats(db,job)),opts=db.jobs.map(j=>[j.id,`${j.title} · ${byId(db.employers,j.employerId)?.name}`])
const scoped=db.applications.filter(a=>(tab==='Matching'||!jobId||a.jobId===jobId||jobId==='ALL')&&(!st||a.stage===st)&&(!q||byId(db.candidates,a.candId)?.name.toLowerCase().includes(q.toLowerCase())))
const assign=async c=>{if(assigning[c.id])return;setAssigning(a=>({...a,[c.id]:true}))
try{const saved=await assignApp(c.id,jobId);if(saved)setVersion(v=>v+1)}finally{setAssigning(a=>{const n={...a};delete n[c.id];return n})}}
const cands=apiMode
?matches.filter(c=>!q||c.name.toLowerCase().includes(q.toLowerCase())).map(c=>({...c,sc:c.score??0,app:c.applicationId?{id:c.applicationId,stage:c.applicationStage}:null}))
:(job?db.candidates.filter(c=>(all||c.category===job.category)&&(!q||c.name.toLowerCase().includes(q.toLowerCase()))).map(c=>({...c,sc:score(c,job,types),app:db.applications.find(a=>a.candId===c.id&&a.jobId===jobId)})).sort((a,b)=>b.sc-a.sc):[])
const jobSel=<Sel className="!w-full sm:!w-72" value={jobId} onChange={setJobId} options={tab==='Matching'?opts:[['ALL','All openings'],...opts]}/>
return <><PageHeader title="Applications & Matching" sub="Match candidates to openings and track them through the pipeline"/>
<Tabs tabs={['Matching','Table','Kanban']} value={tab} onChange={setTab}/>
<div className="mb-4 flex flex-wrap items-center gap-2">{jobSel}<SearchBox value={q} onChange={setQ} placeholder="Search candidate"/>{tab==='Table'&&<><Sel className="!w-48" all="All stages" value={st} onChange={setSt} options={STAGES}/><HelpTip text={help.stageSelect} label="stage select"/></>}{tab==='Matching'&&<label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><input type="checkbox" checked={all} onChange={e=>setAll(e.target.checked)}/>Include other categories</label>}{tab==='Matching'&&apiMode&&<label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><input type="checkbox" checked={unavailable} onChange={e=>setUnavailable(e.target.checked)}/>Include unavailable</label>}</div>
{tab==='Matching'&&job&&<><div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"><Stat label="Total vacancies" value={job.vacancies} help={help.totalVacancies}/><Stat label="Allocated" value={s.allocated} sub="Matched ≠ allocated" help={help.allocated}/><Stat label="Remaining" value={s.remaining} help={help.vacanciesRemaining}/><Stat label="Qualified available" value={s.qualified} help={help.qualifiedAvailable}/><Stat label="Supply" value={<Badge>{s.balance}</Badge>} sub={s.diff===0?'Balanced':`${Math.abs(s.diff)} ${s.diff>0?'surplus':'shortage'}`} help={help.supplyBadge}/></div>
{matchError&&<div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{matchError}</div>}
{matchBusy&&<div className="mb-3 text-sm text-slate-500 dark:text-slate-400">Ranking candidates…</div>}
<Card pad={false}><Table rows={cands} cols={[{h:'Candidate',r:c=><button className="flex items-center gap-2 font-medium hover:text-primary-700 dark:hover:text-primary-400" onClick={()=>go('candidates/'+c.id)}><Avatar name={c.name} photo={c.photo} size={28}/>{c.name}</button>},{h:'Occupation',r:c=>`${c.occupation} · ${c.experience} yrs`},{h:'Docs',r:c=>(typeof c.readiness==='number'?c.readiness:readiness(c,types))+'%'},{h:'Match score',r:c=><MatchScore value={c.sc} breakdown={c.breakdown}/>},{h:'Availability',r:c=><div className="flex flex-col gap-1"><Badge>{c.availability}</Badge>{c.allocatedElsewhere&&<span className="text-xs text-amber-700 dark:text-amber-300">Allocated to {c.allocatedJob}</span>}</div>},
{h:'Action',r:c=>c.app?<StageSelect className="!w-48" value={c.app.stage} busy={isBusy(c.app.id)} onChange={v=>moveAndRefresh(c.app.id,v)} options={STAGES}/>:<Btn v="outline" icon={UserPlus} disabled={c.availability==='Placed'||!!assigning[c.id]} onClick={()=>assign(c)}>{assigning[c.id]?'Assigning…':'Assign'}</Btn>}]}/></Card></>}

{tab==='Table'&&<Card pad={false}><Table rows={scoped} cols={[{h:'Candidate',r:a=>byId(db.candidates,a.candId)?.name},{h:'Job',r:a=>byId(db.jobs,a.jobId)?.title},{h:'Destination',r:a=>byId(db.jobs,a.jobId)?.country},{h:'Score',r:a=>(a.score??score(byId(db.candidates,a.candId),byId(db.jobs,a.jobId),types))+'%'},{h:'Date',r:a=>fmtDate(a.date)},{h:'Stage',r:a=><StageSelect className="!w-48" value={a.stage} busy={isBusy(a.id)} onChange={v=>moveAndRefresh(a.id,v)} options={STAGES}/>},{h:'',r:a=><Tooltip content="Delete application"><Btn v="ghost" icon={Trash2} aria-label="Delete application" onClick={()=>remove('applications',a.id,'Application removed').catch(e=>toast(e?.message||'Unable to delete this application.','err'))}/></Tooltip>}]}/></Card>}
{tab==='Kanban'&&<div className="flex gap-3 overflow-x-auto pb-3">{STAGES.map(stg=>{const items=scoped.filter(a=>a.stage===stg);return <div key={stg} onDragOver={e=>e.preventDefault()} onDrop={()=>{const dropped=drag;setDrag(null);if(dropped)moveAndRefresh(dropped,stg)}} className="w-64 shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-900/60"><div className="mb-2 flex items-center justify-between px-1 text-xs font-semibold text-slate-600 dark:text-slate-300"><span className="flex items-center gap-1">{stg}<HelpTip text={stageHelp[stg]} label={stg}/></span><span className="rounded-full bg-white px-1.5 py-0.5 dark:bg-slate-800 dark:text-slate-200">{items.length}</span></div><div className="space-y-2">{items.map(a=>{const c=byId(db.candidates,a.candId),j=byId(db.jobs,a.jobId),busy=isBusy(a.id),sc=a.score??score(c,j,types);return <div key={a.id} draggable={!busy} onDragStart={()=>setDrag(a.id)} className={cx('rounded-lg border bg-white p-3 text-sm shadow-sm dark:bg-slate-800 dark:shadow-none',busy?'border-primary-300 opacity-60 dark:border-primary-500':'cursor-grab border-slate-200 active:cursor-grabbing dark:border-slate-700',isRefused(a.id)&&'border-red-400 ring-2 ring-red-200 dark:border-red-500 dark:ring-red-900')}><div className="flex items-center gap-2"><Avatar name={c.name} photo={c.photo} size={24}/><span className="font-medium">{c.name}</span></div><div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{j.title} · {j.country}</div><div className="mt-2 flex items-center gap-2"><Progress value={sc}/><span className="text-xs">{busy?'Moving…':sc}</span></div>{busy&&<div className="mt-1 text-xs text-primary-700 dark:text-primary-300">Waiting for the server…</div>}</div>})}</div></div>})}</div>}</>}
