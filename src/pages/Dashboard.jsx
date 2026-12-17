import {useEffect,useState} from 'react'
import {Users,Briefcase,Layers,Loader,PlaneTakeoff,Wallet} from 'lucide-react'
import {ResponsiveContainer,AreaChart,Area,XAxis,YAxis,Tooltip,CartesianGrid,BarChart,Bar,PieChart,Pie,Cell,Legend} from 'recharts'
import {useDB} from '../store'
import {Stat,Card,PageHeader,Badge,Avatar,go,Btn} from '../ui'
import {jobStats,money,byId,fmtDate} from '../lib'
import {useTheme,chartTheme} from '../theme'
import {STAGES} from '../data'
import {kpiHelp} from '../helpText'
import WelcomeCard from '../components/WelcomeCard'
export default function Dashboard(){
const {apiMode}=useDB()
return apiMode?<ApiDashboard/>:<DemoDashboard/>}

function DemoDashboard(){
const {isDark}=useTheme(),C=chartTheme(isDark)
const {db}=useDB(),active=db.jobs.filter(j=>['Open','In Progress'].includes(j.status))
const avail=active.reduce((a,j)=>a+jobStats(db,j).remaining,0)
const proc=db.applications.filter(a=>['Employer Approved','Processing','Ready for Deployment'].includes(a.stage)).length
const dep=db.applications.filter(a=>a.stage==='Deployed').length
const months=[...Array(6)].map((_,i)=>{const d=new Date();d.setMonth(d.getMonth()-5+i);return{k:d.toISOString().slice(0,7),name:d.toLocaleString('en',{month:'short'})}})
const act=months.map(m=>({name:m.name,Applications:db.applications.filter(a=>String(a.date||'').startsWith(m.k)).length,Registrations:db.candidates.filter(c=>String(c.created||'').startsWith(m.k)).length}))
const byC=Object.entries(db.candidates.reduce((a,c)=>{const k=c.prefCountries[0];a[k]=(a[k]||0)+1;return a},{})).map(([name,Candidates])=>({name,Candidates}))
const byCat=Object.entries(db.jobs.reduce((a,j)=>{a[j.category]=(a[j.category]||0)+j.vacancies;return a},{})).map(([name,value])=>({name,value}))
const pipe=STAGES.map(s=>({name:s.replace('Ready for Deployment','Ready').replace('Employer Approved','Approved').replace('Rejected/Withdrawn','Rejected'),Count:db.applications.filter(a=>a.stage===s).length}))
return <>
<PageHeader title="Dashboard" sub="Overview of your international recruitment business"/>
<WelcomeCard/>
<div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
<Stat label="Total candidates" value={db.candidates.length} icon={Users} sub={`${db.candidates.filter(c=>c.availability==='Available').length} available`} help={kpiHelp['Total candidates']}/>
<Stat label="Active job openings" value={active.length} icon={Briefcase} sub={`${db.jobs.length} total orders`} help={kpiHelp['Active job openings']}/>
<Stat label="Available vacancies" value={avail} icon={Layers} sub="Unallocated positions" help={kpiHelp['Available vacancies']}/>
<Stat label="In processing" value={proc} icon={Loader} sub="Approved → ready" help={kpiHelp['In processing']}/>
<Stat label="Deployments" value={dep} icon={PlaneTakeoff} sub="Successfully placed" help={kpiHelp.Deployments}/>
<Stat label="Total collections" value={money(db.payments.reduce((a,p)=>a+p.amount,0))} icon={Wallet} sub={`${db.payments.length} payments`} help={kpiHelp['Total collections']}/></div>
<div className="mt-4 grid gap-4 lg:grid-cols-3">
<Card title="Recruitment activity" className="lg:col-span-2"><div className="h-64"><ResponsiveContainer><AreaChart data={act}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid}/><XAxis dataKey="name" tick={{fontSize:12, fill:C.ticks}} tickLine={false} axisLine={false}/><YAxis tick={{fontSize:12, fill:C.ticks}} tickLine={false} axisLine={false} allowDecimals={false}/><Tooltip contentStyle={C.tooltip} labelStyle={{color:C.tooltipLabel}} cursor={{fill:C.cursor}}/><Legend wrapperStyle={{fontSize:12, color:C.legend}}/><Area type="monotone" dataKey="Applications" stroke={C.series[0]} fill={C.series[0]+"22"}/><Area type="monotone" dataKey="Registrations" stroke={C.series[1]} fill={C.series[1]+"22"}/></AreaChart></ResponsiveContainer></div></Card>
<Card title="Vacancies by category"><div className="h-64"><ResponsiveContainer><PieChart><Pie data={byCat} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={2}>{byCat.map((_,i)=><Cell key={i} fill={C.series[i%6]} stroke={C.surface}/>)}</Pie><Tooltip contentStyle={C.tooltip} labelStyle={{color:C.tooltipLabel}} cursor={{fill:C.cursor}}/><Legend wrapperStyle={{fontSize:12, color:C.legend}}/></PieChart></ResponsiveContainer></div></Card>
<Card title="Candidates by preferred country"><div className="h-56"><ResponsiveContainer><BarChart data={byC}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid}/><XAxis dataKey="name" tick={{fontSize:11, fill:C.ticks}} tickLine={false} axisLine={false}/><YAxis tick={{fontSize:12, fill:C.ticks}} tickLine={false} axisLine={false} allowDecimals={false}/><Tooltip contentStyle={C.tooltip} labelStyle={{color:C.tooltipLabel}} cursor={{fill:C.cursor}}/><Bar dataKey="Candidates" fill={C.series[0]} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card>
<Card title="Recruitment pipeline" className="lg:col-span-2"><div className="h-56"><ResponsiveContainer><BarChart data={pipe}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid}/><XAxis dataKey="name" tick={{fontSize:11, fill:C.ticks}} tickLine={false} axisLine={false} interval={0}/><YAxis tick={{fontSize:12, fill:C.ticks}} tickLine={false} axisLine={false} allowDecimals={false}/><Tooltip contentStyle={C.tooltip} labelStyle={{color:C.tooltipLabel}} cursor={{fill:C.cursor}}/><Bar dataKey="Count" fill={C.series[1]} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card></div>
<div className="mt-4 grid gap-4 lg:grid-cols-3">
<Card title="Recent job openings" action={<button className="text-xs text-primary-700 dark:text-primary-300" onClick={()=>go('jobs')}>View all</button>}><ul className="space-y-3">{[...db.jobs].reverse().slice(0,5).map(j=>{const s=jobStats(db,j);return <li key={j.id} className="flex cursor-pointer items-center justify-between text-sm" onClick={()=>go('jobs/'+j.id)}><div><div className="font-medium">{j.title}</div><div className="text-xs text-slate-500 dark:text-slate-400">{j.country} · {s.remaining}/{j.vacancies} open</div></div><Badge>{j.status}</Badge></li>})}</ul></Card>
<Card title="Recent candidates" action={<button className="text-xs text-primary-700 dark:text-primary-300" onClick={()=>go('candidates')}>View all</button>}><ul className="space-y-3">{[...db.candidates].sort((a,b)=>String(b.created||'').localeCompare(String(a.created||''))).slice(0,5).map(c=><li key={c.id} className="flex cursor-pointer items-center gap-3 text-sm" onClick={()=>go('candidates/'+c.id)}><Avatar name={c.name} photo={c.photo}/><div className="flex-1"><div className="font-medium">{c.name}</div><div className="text-xs text-slate-500 dark:text-slate-400">{c.occupation}</div></div><span className="text-xs text-slate-400 dark:text-slate-500">{fmtDate(c.created)}</span></li>)}</ul></Card>
<Card title="Recent activity"><ul className="space-y-3">{db.activity.slice(0,6).map(a=><li key={a.id} className="flex gap-2 text-sm"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-600 dark:bg-primary-400"/><div><div>{a.text}</div><div className="text-xs text-slate-400 dark:text-slate-500">{fmtDate(a.at)}</div></div></li>)}</ul></Card></div></>}

// API mode: every figure arrives already filtered for the signed-in role, so a
// section the role cannot open is simply absent and its card is not rendered.
function ApiDashboard(){
const {isDark}=useTheme(),C=chartTheme(isDark)
const {loadDashboard}=useDB(),[data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true)
const load=()=>{setLoading(true);setError('');loadDashboard().then(d=>setData(d)).catch(err=>setError(err?.message||'Unable to load the dashboard.')).finally(()=>setLoading(false))}
useEffect(()=>{let active=true
setLoading(true);setError('')
loadDashboard().then(d=>{if(active)setData(d)}).catch(err=>{if(active)setError(err?.message||'Unable to load the dashboard.')}).finally(()=>{if(active)setLoading(false)})
return()=>{active=false}},[loadDashboard])
if(loading)return <><PageHeader title="Dashboard" sub="Overview of your international recruitment business"/><Card><div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">Loading dashboard…</div></Card></>
if(error)return <><PageHeader title="Dashboard" sub="Overview of your international recruitment business"/><Card><div className="flex flex-wrap items-center justify-between gap-3 py-2"><span className="text-sm text-red-700 dark:text-red-300">{error}</span><Btn v="outline" onClick={load}>Retry</Btn></div></Card></>
const k=data?.kpis||{},s=data?.series||{},r=data?.recent||{}
const cards=[
k.candidates&&{label:'Total candidates',value:k.candidates.total,icon:Users,sub:`${k.candidates.available} available`,help:kpiHelp['Total candidates']},
k.jobs&&{label:'Active job openings',value:k.jobs.active,icon:Briefcase,sub:`${k.jobs.total} total orders`,help:kpiHelp['Active job openings']},
k.jobs&&{label:'Available vacancies',value:k.jobs.vacanciesRemaining,icon:Layers,sub:'Unallocated positions',help:kpiHelp['Available vacancies']},
k.processing!==undefined&&{label:'In processing',value:k.processing,icon:Loader,sub:'Approved → ready',help:kpiHelp['In processing']},
k.deployments!==undefined&&{label:'Deployments',value:k.deployments,icon:PlaneTakeoff,sub:'Successfully placed',help:kpiHelp.Deployments},
k.collections&&{label:'Total collections',value:money(k.collections.total),icon:Wallet,sub:`${k.collections.payments} payments`,help:kpiHelp['Total collections']},
].filter(Boolean)
const charts=[]
if(s.activity)charts.push(<Card key="activity" title="Recruitment activity" className="lg:col-span-2"><div className="h-64"><ResponsiveContainer><AreaChart data={s.activity}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid}/><XAxis dataKey="name" tick={{fontSize:12, fill:C.ticks}} tickLine={false} axisLine={false}/><YAxis tick={{fontSize:12, fill:C.ticks}} tickLine={false} axisLine={false} allowDecimals={false}/><Tooltip contentStyle={C.tooltip} labelStyle={{color:C.tooltipLabel}} cursor={{fill:C.cursor}}/><Legend wrapperStyle={{fontSize:12, color:C.legend}}/><Area type="monotone" dataKey="Applications" stroke={C.series[0]} fill={C.series[0]+"22"}/><Area type="monotone" dataKey="Registrations" stroke={C.series[1]} fill={C.series[1]+"22"}/></AreaChart></ResponsiveContainer></div></Card>)
if(s.vacanciesByCategory)charts.push(<Card key="categories" title="Vacancies by category"><div className="h-64"><ResponsiveContainer><PieChart><Pie data={s.vacanciesByCategory} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={2}>{s.vacanciesByCategory.map((_,i)=><Cell key={i} fill={C.series[i%6]} stroke={C.surface}/>)}</Pie><Tooltip contentStyle={C.tooltip} labelStyle={{color:C.tooltipLabel}} cursor={{fill:C.cursor}}/><Legend wrapperStyle={{fontSize:12, color:C.legend}}/></PieChart></ResponsiveContainer></div></Card>)
if(s.candidatesByCountry)charts.push(<Card key="countries" title="Candidates by preferred country"><div className="h-56"><ResponsiveContainer><BarChart data={s.candidatesByCountry}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid}/><XAxis dataKey="name" tick={{fontSize:11, fill:C.ticks}} tickLine={false} axisLine={false}/><YAxis tick={{fontSize:12, fill:C.ticks}} tickLine={false} axisLine={false} allowDecimals={false}/><Tooltip contentStyle={C.tooltip} labelStyle={{color:C.tooltipLabel}} cursor={{fill:C.cursor}}/><Bar dataKey="Candidates" fill={C.series[0]} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card>)
if(s.pipeline)charts.push(<Card key="pipeline" title="Recruitment pipeline" className="lg:col-span-2"><div className="h-56"><ResponsiveContainer><BarChart data={s.pipeline}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid}/><XAxis dataKey="name" tick={{fontSize:11, fill:C.ticks}} tickLine={false} axisLine={false} interval={0}/><YAxis tick={{fontSize:12, fill:C.ticks}} tickLine={false} axisLine={false} allowDecimals={false}/><Tooltip contentStyle={C.tooltip} labelStyle={{color:C.tooltipLabel}} cursor={{fill:C.cursor}}/><Bar dataKey="Count" fill={C.series[1]} radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card>)
const lists=[]
if(r.jobs)lists.push(<Card key="jobs" title="Recent job openings" action={<button className="text-xs text-primary-700 dark:text-primary-300" onClick={()=>go('jobs')}>View all</button>}><ul className="space-y-3">{r.jobs.map(j=><li key={j.id} className="flex cursor-pointer items-center justify-between text-sm" onClick={()=>go('jobs/'+j.id)}><div><div className="font-medium">{j.title}</div><div className="text-xs text-slate-500 dark:text-slate-400">{j.country} · {j.remaining}/{j.vacancies} open</div></div><Badge>{j.status}</Badge></li>)}</ul></Card>)
if(r.candidates)lists.push(<Card key="candidates" title="Recent candidates" action={<button className="text-xs text-primary-700 dark:text-primary-300" onClick={()=>go('candidates')}>View all</button>}><ul className="space-y-3">{r.candidates.map(c=><li key={c.id} className="flex cursor-pointer items-center gap-3 text-sm" onClick={()=>go('candidates/'+c.id)}><Avatar name={c.name} photo={c.photo}/><div className="flex-1"><div className="font-medium">{c.name}</div><div className="text-xs text-slate-500 dark:text-slate-400">{c.occupation}</div></div><span className="text-xs text-slate-400 dark:text-slate-500">{fmtDate(c.created)}</span></li>)}</ul></Card>)
if(r.activity)lists.push(<Card key="activity" title="Recent activity"><ul className="space-y-3">{r.activity.map(a=><li key={a.id} className="flex gap-2 text-sm"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-600 dark:bg-primary-400"/><div><div>{a.text}</div><div className="text-xs text-slate-400 dark:text-slate-500">{a.actor?`${a.actor} · `:''}{fmtDate(a.at)}</div></div></li>)}{!r.activity.length&&<li className="text-sm text-slate-500 dark:text-slate-400">No activity recorded yet.</li>}</ul></Card>)
return <>
<PageHeader title="Dashboard" sub="Overview of your international recruitment business"/>
<WelcomeCard/>
{cards.length>0&&<div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">{cards.map(c=><Stat key={c.label} label={c.label} value={c.value} icon={c.icon} sub={c.sub} help={c.help}/>)}</div>}
{charts.length>0&&<div className="mt-4 grid gap-4 lg:grid-cols-3">{charts}</div>}
{lists.length>0&&<div className="mt-4 grid gap-4 lg:grid-cols-3">{lists}</div>}
{!cards.length&&!charts.length&&!lists.length&&<Card><div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">There is nothing on the dashboard for your role yet.</div></Card>}</>}
