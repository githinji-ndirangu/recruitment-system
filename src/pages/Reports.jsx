import {useEffect,useState} from 'react'
import {Download} from 'lucide-react'
import {ResponsiveContainer,BarChart,Bar,XAxis,YAxis,Tooltip,CartesianGrid,Legend} from 'recharts'
import {useDB} from '../store'
import {Card,PageHeader,Sel,Table,cx,Btn,inp,Tooltip as Tip,HelpTip} from '../ui'
import {jobStats,readiness,paidBy,byId,money} from '../lib'
import {STAGES} from '../data'
import {downloadCsv,csvFilename} from '../csv'
import {useTheme,chartTheme} from '../theme'
import {useIsNarrow} from '../hooks/useMediaQuery'
import {YWrapTick} from '../components/Charts'
import {help,reportHelp} from '../helpText'
const grp=(list,key,f)=>Object.values(list.reduce((a,x)=>{const k=key(x);a[k]=a[k]||{name:k};f(a[k],x);return a},{}))
const R={
'Vacancies by country':(db,jobs)=>({keys:['Total','Remaining'],data:grp(jobs,j=>j.country,(o,j)=>{o.Total=(o.Total||0)+j.vacancies;o.Remaining=(o.Remaining||0)+jobStats(db,j).remaining})}),
'Vacancies by job category':(db,jobs)=>({keys:['Total','Remaining'],data:grp(jobs,j=>j.category,(o,j)=>{o.Total=(o.Total||0)+j.vacancies;o.Remaining=(o.Remaining||0)+jobStats(db,j).remaining})}),
'Candidate distribution':db=>({keys:['Candidates','Available'],data:grp(db.candidates,c=>c.category,(o,c)=>{o.Candidates=(o.Candidates||0)+1;o.Available=(o.Available||0)+(c.availability==='Available'?1:0)})}),
'Surplus & shortages':(db,jobs)=>({keys:['Vacancies Remaining','Qualified Available'],extra:['Supply'],data:jobs.map(j=>{const s=jobStats(db,j);return{name:j.title,'Vacancies Remaining':s.remaining,'Qualified Available':s.qualified,Supply:s.diff>0?`Surplus +${s.diff}`:s.diff<0?`Shortage ${s.diff}`:'Balanced'}})}),
'Document readiness':db=>({keys:['Verified','In progress','Missing / issues'],data:db.settings.docTypes.map(t=>{const st=db.candidates.map(c=>c.docs?.[t]?.status||'Missing');return{name:t,Verified:st.filter(x=>x==='Verified').length,'In progress':st.filter(x=>['Uploaded','Under Review'].includes(x)).length,'Missing / issues':st.filter(x=>['Missing','Rejected','Expired'].includes(x)).length}})}),
'Recruitment pipeline':(db,jobs)=>({keys:['Applications'],data:STAGES.map(s=>({name:s,Applications:db.applications.filter(a=>a.stage===s&&jobs.some(j=>j.id===a.jobId)).length}))}),
'Successful deployments':(db,jobs)=>({keys:['Deployed'],data:grp(jobs,j=>j.country,(o,j)=>{o.Deployed=(o.Deployed||0)+db.applications.filter(a=>a.jobId===j.id&&a.stage==='Deployed').length})}),
'Collections & outstanding':db=>({keys:['Paid','Outstanding'],data:db.candidates.map(c=>({name:c.name,Paid:paidBy(db,c.id),Outstanding:Math.max(0,c.feeAgreed-paidBy(db,c.id))})).sort((a,b)=>b.Outstanding-a.Outstanding).slice(0,10)}),
'Recruitment expenses':db=>({keys:['Amount'],data:grp(db.expenses,x=>x.category,(o,x)=>{o.Amount=(o.Amount||0)+x.amount})}),
'Broker commissions':db=>({keys:['Earned','Paid','Outstanding'],data:db.brokers.map(b=>{const c=db.commissions.filter(x=>x.brokerId===b.id),e=c.reduce((a,x)=>a+x.amount,0),p=c.reduce((a,x)=>a+x.paid,0);return{name:b.name,Earned:e,Paid:p,Outstanding:e-p}})}),
'Recruitment profitability':(db,jobs)=>({keys:['Revenue','Expenses','Commissions','Profit'],data:jobs.map(j=>{const r=db.payments.filter(x=>x.jobId===j.id).reduce((a,x)=>a+x.amount,0),e=db.expenses.filter(x=>x.jobId===j.id).reduce((a,x)=>a+x.amount,0),c=db.commissions.filter(x=>x.jobId===j.id).reduce((a,x)=>a+x.paid,0);return{name:j.title,Revenue:r,Expenses:e,Commissions:c,Profit:r-e-c}})})}
const csvRows=(data,keys,extra)=>data.map(d=>[d.name,...keys.map(k=>d[k]),...extra.map(k=>d[k])])
const csvExport=(name,keys,extra,data)=>downloadCsv(csvFilename(name),['Name',...keys,...extra],csvRows(data,keys,extra))
export default function Reports(){const {apiMode}=useDB()
return apiMode?<ApiReports/>:<DemoReports/>}

function DemoReports(){const {isDark}=useTheme(),C=chartTheme(isDark)
const {db}=useDB(),[rep,setRep]=useState('Vacancies by country'),[co,setCo]=useState(''),[ca,setCa]=useState('')
const jobs=db.jobs.filter(j=>(!co||j.country===co)&&(!ca||j.category===ca)),{keys,data,extra=[]}=R[rep](db,jobs)
return <><div className="no-print"><PageHeader title="Reports & Analytics" sub="Operational and financial insight"><Sel className="!w-40" all="All countries" value={co} onChange={setCo} options={db.settings.countries}/><Sel className="!w-40" all="All categories" value={ca} onChange={setCa} options={db.settings.categories}/></PageHeader></div>
<div className="grid gap-4 lg:grid-cols-[230px_1fr]"><Card pad={false} className="h-fit no-print"><ul className="p-1.5">{Object.keys(R).map(k=><li key={k}><Tip content={reportHelp[k]} display="block"><button onClick={()=>setRep(k)} className={cx('w-full rounded-lg px-3 py-2 text-left text-sm',rep===k?'bg-primary-50 font-medium text-primary-800 dark:bg-primary-950/60 dark:text-primary-200':'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800')}>{k}</button></Tip></li>)}</ul></Card>
<div className="space-y-4 min-w-0"><Card title={rep} className="no-print"><ReportChart data={data} keys={keys} C={C}/></Card>
<Card pad={false}><div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 dark:border-slate-800"><h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{rep}</h3><Btn v="outline" icon={Download} className="no-print" onClick={()=>csvExport(rep,keys,extra,data)}>Download CSV</Btn></div>
<Table rows={data.map((d,i)=>({id:i,...d}))} empty="No data for the selected filters" cols={[{h:'Name',r:d=>d.name},...keys.map(k=>({h:k,r:d=>typeof d[k]==='number'?d[k].toLocaleString():d[k]})),...extra.map(k=>({h:k,r:d=>d[k]}))]}/></Card></div></div></>}

// API mode: the report list, the rows and the series keys all come from the
// server, which also decides which reports this role may open.
function ApiReports(){
const {isDark}=useTheme(),C=chartTheme(isDark)
const {db,loadReports,loadReport}=useDB(),[list,setList]=useState([]),[listError,setListError]=useState(''),[key,setKey]=useState('')
const [co,setCo]=useState(''),[ca,setCa]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState('')
const [data,setData]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[attempt,setAttempt]=useState(0)
useEffect(()=>{let active=true
loadReports().then(rows=>{if(!active)return;setList(rows||[]);setListError('');setKey(current=>current||rows?.[0]?.key||'')})
.catch(err=>{if(active)setListError(err?.message||'Unable to load the report list.')})
return()=>{active=false}},[loadReports])
useEffect(()=>{if(!key)return
let active=true
setLoading(true);setError('')
loadReport(key,{country:co,category:ca,from,to}).then(d=>{if(active)setData(d)})
.catch(err=>{if(active)setError(err?.message||'Unable to load this report.')})
.finally(()=>{if(active)setLoading(false)})
return()=>{active=false}},[key,co,ca,from,to,attempt,loadReport])
const keys=data?.columns||[],extra=data?.extra||[],rows=data?.rows||[]
const fmt=v=>data?.money?money(v):(typeof v==='number'?v.toLocaleString():v)
return <><div className="no-print"><PageHeader title="Reports & Analytics" sub="Operational and financial insight"><Sel className="!w-40" all="All countries" value={co} onChange={setCo} options={db.settings.countries}/><Sel className="!w-40" all="All categories" value={ca} onChange={setCa} options={db.settings.categories}/><input aria-label="From date" type="date" className={cx(inp,'!w-40')} value={from} onChange={e=>setFrom(e.target.value)}/><input aria-label="To date" type="date" className={cx(inp,'!w-40')} value={to} onChange={e=>setTo(e.target.value)}/></PageHeader></div>
<p className="mb-4 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 no-print">Date filters narrow the reports built from dated records: pipeline, deployments, collections, expenses, broker commissions and profitability.<HelpTip text={help.reportFilters} label="report filters"/></p>
<div className="grid gap-4 lg:grid-cols-[230px_1fr]"><Card pad={false} className="h-fit no-print">{listError?<div className="p-4 text-sm text-red-700 dark:text-red-300">{listError}</div>:<ul className="p-1.5">{list.map(r=><li key={r.key}><Tip content={reportHelp[r.name]} display="block"><button onClick={()=>setKey(r.key)} className={cx('w-full rounded-lg px-3 py-2 text-left text-sm',key===r.key?'bg-primary-50 font-medium text-primary-800 dark:bg-primary-950/60 dark:text-primary-200':'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800')}>{r.name}</button></Tip></li>)}{!list.length&&<li className="px-3 py-4 text-sm text-slate-500 dark:text-slate-400">No reports available for your role.</li>}</ul>}</Card>
<div className="space-y-4 min-w-0">{loading?<Card><div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">Loading report…</div></Card>
:error?<Card><div className="flex flex-wrap items-center justify-between gap-3 py-2"><span className="text-sm text-red-700 dark:text-red-300">{error}</span><Btn v="outline" onClick={()=>setAttempt(n=>n+1)}>Retry</Btn></div></Card>
:<><Card title={data?.name||'Report'} className="no-print">{rows.length?<ReportChart data={rows} keys={keys} C={C}/>:<div className="flex h-72 items-center justify-center text-sm text-slate-500 dark:text-slate-400">No data for the selected filters</div>}
{data?.notes&&<p className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">{data.notes}</p>}</Card>
<Card pad={false}><div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 dark:border-slate-800"><h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{data?.name||'Report'}</h3><Btn v="outline" icon={Download} className="no-print" onClick={()=>csvExport(data?.name||'report',keys,extra,rows)}>Download CSV</Btn></div>
<Table rows={rows.map((d,i)=>({id:i,...d}))} empty="No data for the selected filters" cols={[{h:'Name',r:d=>d.name},...keys.map(k=>({h:k,r:d=>fmt(d[k])})),...extra.map(k=>({h:k,r:d=>d[k]}))]}/></Card></>}</div></div></>}

/**
 * Reports reuse the dashboard's axis switch: on phones the bars lie down so a
 * long row name (candidate, job title) keeps its own column instead of a
 * rotated label colliding with its neighbours.
 */
function ReportChart({data, keys, C}) {
  const narrow = useIsNarrow()

  if (narrow) {
    const height = Math.max(180, data.length * (keys.length > 1 ? 46 : 34))
    return (
      <div style={{height}}>
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{top: 4, right: 8, bottom: 4, left: 0}}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={C.grid}/>
            <XAxis type="number" tick={{fontSize: 11, fill: C.ticks}} tickLine={false} axisLine={false}/>
            <YAxis
              type="category"
              dataKey="name"
              width={112}
              interval={0}
              tickLine={false}
              axisLine={false}
              tick={(props) => <YWrapTick {...props} fill={C.ticks} maxChars={16} fontSize={11}/>}
            />
            <Tooltip contentStyle={C.tooltip} labelStyle={{color: C.tooltipLabel}} cursor={{fill: C.cursor}}/>
            <Legend wrapperStyle={{fontSize: 11, color: C.legend}}/>
            {keys.map((key, index) => <Bar key={key} dataKey={key} fill={C.series[index % 4]} radius={[0, 4, 4, 0]}/>)}
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return (
    <div className="h-72">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid}/>
          <XAxis dataKey="name" tick={{fontSize: 11, fill: C.ticks}} tickLine={false} axisLine={false} interval={0} angle={data.length > 6 ? -20 : 0} height={data.length > 6 ? 70 : 30} textAnchor={data.length > 6 ? 'end' : 'middle'}/>
          <YAxis tick={{fontSize: 11, fill: C.ticks}} tickLine={false} axisLine={false}/>
          <Tooltip contentStyle={C.tooltip} labelStyle={{color: C.tooltipLabel}} cursor={{fill: C.cursor}}/>
          <Legend wrapperStyle={{fontSize: 11, color: C.legend}}/>
          {keys.map((key, index) => <Bar key={key} dataKey={key} fill={C.series[index % 4]} radius={[3, 3, 0, 0]}/>)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
