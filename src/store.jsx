import {useEffect,useRef,useState} from 'react'
import {seed,ALLOC} from './data'
import {jobStats} from './lib'
import {DBContext} from './dbContext'
import {Toasts} from './components/Toasts'
export {useDB} from './dbContext'
const KEY='irms.v1'
const load=()=>{try{const s=localStorage.getItem(KEY);if(s)return JSON.parse(s)}catch{}return seed()}

export function LocalDBProvider({children}){
const [db,setDb]=useState(load),ref=useRef(db);ref.current=db
const [toasts,setToasts]=useState([])
useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}},[db])
// Branding lives in db.settings: tell BrandingProvider so the sidebar, login
// header and tab title follow an edit (or a demo reset) without a reload.
useEffect(()=>{window.dispatchEvent(new Event('irms:branding'))},[db.settings])
const toast=(m,t='ok')=>{const id=Math.random();setToasts(x=>[...x,{id,m,t}]);setTimeout(()=>setToasts(x=>x.filter(y=>y.id!==id)),3200)}
const log=(text,candId)=>setDb(d=>({...d,activity:[{id:'L'+Math.random(),text,candId,at:new Date().toISOString()},...d.activity].slice(0,200)}))
const notify=text=>setDb(d=>({...d,notifications:[{id:'N'+Math.random(),text,read:false,at:new Date().toISOString()},...d.notifications]}))
const save=(coll,item,prefix,msg)=>{const list=ref.current[coll];let it=item
if(!it.id){const n=Math.max(0,...list.map(x=>+String(x.id).split('-')[1]||0))+1;it={...item,id:`${prefix}-${String(n).padStart(3,'0')}`}}
setDb(d=>({...d,[coll]:d[coll].some(x=>x.id===it.id)?d[coll].map(x=>x.id===it.id?it:x):[it,...d[coll]]}))
if(msg){toast(msg);log(msg,it.candId||(coll==='candidates'?it.id:undefined))}return it}
const remove=(coll,id,msg)=>{setDb(d=>({...d,[coll]:d[coll].filter(x=>x.id!==id)}));if(msg){toast(msg);log(msg)}}
const setSettings=p=>setDb(d=>({...d,settings:{...d.settings,...p}}))
const moveApp=(appId,stage)=>{const d=ref.current,a=d.applications.find(x=>x.id===appId),job=d.jobs.find(x=>x.id===a.jobId)
if(ALLOC.includes(stage)&&!ALLOC.includes(a.stage)){
if(jobStats(d,job).remaining<=0){toast('No remaining vacancies for this opening','err');return false}
if(d.applications.some(x=>x.candId===a.candId&&x.id!==a.id&&ALLOC.includes(x.stage))){toast('Candidate is already allocated to another opening','err');return false}}
save('applications',{...a,stage})
if(['Processing','Ready for Deployment','Deployed'].includes(stage)&&!d.deployments.some(x=>x.appId===a.id))save('deployments',{appId:a.id,candId:a.candId,jobId:a.jobId,visa:'Not Started',contract:'Pending',flight:'Not Booked',travelDate:'',status:'Preparing'},'D')
if(stage==='Deployed')setDb(s=>({...s,deployments:s.deployments.map(x=>x.appId===a.id?{...x,status:'Deployed'}:x),candidates:s.candidates.map(c=>c.id===a.candId?{...c,availability:'Placed'}:c)}))
const c=d.candidates.find(x=>x.id===a.candId);log(`${c?.name} moved to "${stage}" for ${job.title}`,a.candId);toast(`Moved to ${stage}`);return true}
const assignApp=(candId,jobId)=>{const d=ref.current,j=d.jobs.find(x=>x.id===jobId),c=d.candidates.find(x=>x.id===candId)
return save('applications',{candId,jobId,stage:'Matched',date:new Date().toISOString().slice(0,10)},'A',`${c?.name} matched to ${j?.title}`)}
const reset=()=>{localStorage.removeItem(KEY);setDb(seed());toast('Demo data reset')}
// Both providers hand the bell a promise, so one click handler works in demo
// mode and API mode without a typeof check.
const markAllNotificationsRead=()=>{setDb(d=>({...d,notifications:d.notifications.map(n=>({...n,read:true}))}));return Promise.resolve()}
const markNotificationRead=id=>{setDb(d=>({...d,notifications:d.notifications.map(n=>({...n,read:n.id===id?true:n.read}))}));return Promise.resolve()}
// Demo mirror of a deployment reaching Deployed: the page no longer touches
// setDb itself, and the API mode gets the same effect from the stage service.
const applyDeploymentStatus=(appId,candId,status)=>{if(status!=='Deployed')return
setDb(d=>({...d,applications:d.applications.map(a=>a.id===appId?{...a,stage:'Deployed'}:a),candidates:d.candidates.map(c=>c.id===candId?{...c,availability:'Placed'}:c)}))}
return <DBContext.Provider value={{db,save,remove,moveApp,assignApp,setSettings,applyDeploymentStatus,toast,log,notify,reset,setDb,apiMode:false,loading:false,error:'',refresh:()=>Promise.resolve(),markAllNotificationsRead,markNotificationRead}}>{children}<Toasts toasts={toasts}/></DBContext.Provider>}
