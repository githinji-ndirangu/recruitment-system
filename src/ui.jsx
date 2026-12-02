import {useEffect,useState} from 'react'
import {X,Search as SI,Upload} from 'lucide-react'
import {useAuthedBlob} from './hooks/useAuthedBlob'
export const cx=(...a)=>a.filter(Boolean).join(' ')
export const go=p=>{window.location.hash='/'+p}
export function useHash(){const[h,s]=useState(window.location.hash);useEffect(()=>{const f=()=>s(window.location.hash);window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);return h}
const T={gray:'bg-slate-100 text-slate-600 ring-slate-200',green:'bg-emerald-50 text-emerald-700 ring-emerald-200',red:'bg-red-50 text-red-700 ring-red-200',amber:'bg-amber-50 text-amber-700 ring-amber-200',blue:'bg-sky-50 text-sky-700 ring-sky-200',violet:'bg-violet-50 text-violet-700 ring-violet-200'}
const M={Verified:'green',Deployed:'green',Paid:'green',Open:'green',Signed:'green',Issued:'green',Booked:'green',Surplus:'green',Active:'green','Employer Approved':'green','Ready for Deployment':'green','Ready to Fly':'green',Available:'green',Approved:'blue',Uploaded:'blue','Under Review':'amber',Pending:'amber',Applied:'blue',Processing:'violet','In Progress':'violet',Interview:'violet',Shortlisted:'blue','Partially Paid':'amber','Available in 30 days':'amber',Preparing:'amber','Not Started':'gray',Shortage:'red',Rejected:'red','Rejected/Withdrawn':'red',Expired:'red',Missing:'red',Closed:'gray',Filled:'blue',Balanced:'blue',Placed:'violet',Draft:'gray'}
export const tone=s=>M[s]||'gray'
export const Badge=({children,t})=><span className={cx('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap',T[t||tone(children)])}>{children}</span>
export const inp='h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20'
export function Btn({v='primary',icon:I,children,className,...p}){const s={primary:'bg-teal-700 text-white hover:bg-teal-800',outline:'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',ghost:'text-slate-600 hover:bg-slate-100',danger:'border border-red-200 bg-white text-red-600 hover:bg-red-50'}[v]
return <button {...p} className={cx('inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition disabled:opacity-50',s,className)}>{I&&<I size={15}/>}{children}</button>}
export const Card=({title,action,children,className,pad=true})=><section className={cx('rounded-xl border border-slate-200 bg-white shadow-sm',className)}>{(title||action)&&<header className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><h3 className="text-sm font-semibold text-slate-900">{title}</h3>{action}</header>}<div className={pad?'p-4':''}>{children}</div></section>
export const PageHeader=({title,sub,children})=><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h1>{sub&&<p className="mt-0.5 text-sm text-slate-500">{sub}</p>}</div><div className="flex flex-wrap items-center gap-2">{children}</div></div>
export const Stat=({label,value,icon:I,sub,tone:t='teal'})=><div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between"><span className="text-xs font-medium text-slate-500">{label}</span>{I&&<span className="rounded-md bg-teal-50 p-1.5 text-teal-700"><I size={15}/></span>}</div><div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{value}</div>{sub&&<div className="mt-0.5 text-xs text-slate-500">{sub}</div>}</div>

export function Modal({title,onClose,children,wide,drawer,footer}){useEffect(()=>{const f=e=>e.key==='Escape'&&onClose();window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[])
return <div className={cx('fixed inset-0 z-50 flex bg-slate-900/40',drawer?'justify-end':'items-center justify-center p-4')} onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
<div className={cx('flex max-h-full flex-col bg-white shadow-xl',drawer?'h-full w-full max-w-xl':cx('w-full rounded-xl',wide?'max-w-3xl':'max-w-lg'))}>
<header className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5"><h2 className="font-semibold text-slate-900">{title}</h2><button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100"><X size={18}/></button></header>
<div className="overflow-y-auto p-5">{children}</div>{footer&&<footer className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">{footer}</footer>}</div></div>}
export const Lbl=({l,children,err,span})=><label className={cx('block',span&&'sm:col-span-2')}><span className="mb-1 block text-xs font-medium text-slate-600">{l}</span>{children}{err&&<span className="mt-1 block text-xs text-red-600">{err}</span>}</label>
export const Sel=({value,onChange,options,all,className})=><select value={value} onChange={e=>onChange(e.target.value)} className={cx(inp,'pr-8',className)}>{all&&<option value="">{all}</option>}{options.map(o=>Array.isArray(o)?<option key={o[0]} value={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}</select>
// A stage select that holds the requested value while the server decides. On a
// refused move it falls back to the stored stage, so the control reverts.
export function StageSelect({value,onChange,options,className,busy,disabled}){
const [pending,setPending]=useState(null)
const shown=pending??value
const change=async next=>{if(next===shown)return;setPending(next);try{await onChange(next)}finally{setPending(null)}}
return <select value={shown} disabled={disabled||busy||pending!==null} onChange={e=>change(e.target.value)} className={cx(inp,'pr-8',className)}>{options.map(o=>Array.isArray(o)?<option key={o[0]} value={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}</select>}
export const SearchBox=({value,onChange,placeholder='Search…'})=><div className="relative"><SI size={15} className="absolute left-3 top-2.5 text-slate-400"/><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} className={cx(inp,'w-56 pl-9')}/></div>
export function FormModal({title,fields,initial={},onSave,onClose,validate,wide=true,saveLabel='Save',disabled=false,notice}){
const [v,setV]=useState(initial),[e,setE]=useState({}),[err,setErr]=useState(''),[busy,setBusy]=useState(false);const set=(k,x)=>setV(s=>({...s,[k]:x}))
const submit=async()=>{const er={};fields.forEach(f=>{const x=v[f.k];if(f.req&&(x===undefined||x===''||(Array.isArray(x)&&!x.length)))er[f.k]='Required';if(f.t==='number'&&x!==''&&x!==undefined&&Number(x)<0)er[f.k]='Must be positive'})
Object.assign(er,validate?.(v)||{});setE(er);setErr('');if(Object.keys(er).length)return
setBusy(true)
try{await onSave(v);onClose()}
catch(error){const bag=error?.payload?.errors||error?.errors||{}
const mapped={};Object.entries(bag).forEach(([key,msgs])=>{mapped[key]=Array.isArray(msgs)?msgs[0]:String(msgs)})
setE(mapped);setErr(Object.keys(mapped).length?'Please fix the highlighted fields.':(error?.message||'Unable to save.'))}
finally{setBusy(false)}}
return <Modal title={title} onClose={busy?()=>{}:onClose} wide={wide} footer={disabled?<Btn v="outline" onClick={onClose}>Close</Btn>:<><Btn v="outline" onClick={onClose} disabled={busy}>Cancel</Btn><Btn onClick={submit} disabled={busy}>{busy?'Saving…':saveLabel}</Btn></>}>
{notice&&<div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">{notice}</div>}
{err&&<div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
<div className="grid gap-4 sm:grid-cols-2">{fields.map(f=><Lbl key={f.k} l={f.l+(f.req?' *':'')} err={e[f.k]} span={f.span}>
{f.t==='select'?<Sel value={v[f.k]??''} onChange={x=>set(f.k,x)} options={f.opts} all={f.req||f.noBlank?undefined:'—'}/>
:f.t==='textarea'?<textarea rows={3} value={v[f.k]??''} onChange={x=>set(f.k,x.target.value)} className={cx(inp,'h-auto py-2')}/>
:f.t==='multi'?<div className="flex flex-wrap gap-1.5">{f.opts.map(o=>{const on=(v[f.k]||[]).includes(o);return <button type="button" key={o} onClick={()=>set(f.k,on?v[f.k].filter(y=>y!==o):[...(v[f.k]||[]),o])} className={cx('rounded-full border px-2.5 py-1 text-xs',on?'border-teal-600 bg-teal-50 text-teal-800':'border-slate-300 text-slate-600 hover:bg-slate-50')}>{o}</button>})}</div>
:f.t==='photo'?<input type="file" accept="image/*" onChange={x=>{const fl=x.target.files[0];if(!fl)return;if(fl.size>150000){setE(s=>({...s,[f.k]:'Max 150KB for demo'}));return}const r=new FileReader();r.onload=()=>set(f.k,r.result);r.readAsDataURL(fl)}} className="text-sm"/>
:<input type={f.t||'text'} value={v[f.k]??''} placeholder={f.ph} disabled={disabled} onChange={x=>set(f.k,x.target.value)} className={inp}/>}</Lbl>)}</div></Modal>}
export const Table=({cols,rows,onRow,empty='No records found'})=><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500">{cols.map(c=><th key={c.h} className={cx('px-4 py-2.5 font-medium whitespace-nowrap',c.cls)}>{c.h}</th>)}</tr></thead>
<tbody className="divide-y divide-slate-100">{rows.map((r,i)=><tr key={r.id||i} onClick={onRow?()=>onRow(r):undefined} className={cx('hover:bg-slate-50/70',onRow&&'cursor-pointer')}>{cols.map(c=><td key={c.h} className={cx('px-4 py-3 align-middle',c.cls)}>{c.r(r)}</td>)}</tr>)}{!rows.length&&<tr><td colSpan={cols.length} className="px-4 py-10 text-center text-slate-400">{empty}</td></tr>}</tbody></table></div>
export const Tabs=({tabs,value,onChange})=><div className="mb-4 flex gap-1 overflow-x-auto border-b border-slate-200">{tabs.map(t=><button key={t} onClick={()=>onChange(t)} className={cx('whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium',value===t?'border-teal-700 text-teal-800':'border-transparent text-slate-500 hover:text-slate-800')}>{t}</button>)}</div>
export const Avatar=({name='?',photo,size=32})=>{const src=useAuthedBlob(photo);return src?<img src={src} alt={name} style={{width:size,height:size}} className="rounded-full object-cover"/>:<span style={{width:size,height:size,fontSize:size/2.8}} className="inline-flex shrink-0 items-center justify-center rounded-full bg-teal-100 font-semibold text-teal-800">{name.split(' ').map(x=>x[0]).slice(0,2).join('')}</span>}
export const Progress=({value,className})=><div className={cx('h-1.5 w-full rounded-full bg-slate-100',className)}><div className={cx('h-full rounded-full',value>=70?'bg-emerald-500':value>=40?'bg-amber-500':'bg-red-400')} style={{width:Math.min(100,value)+'%'}}/></div>
export const Info=({items})=><dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{items.map(([k,v])=><div key={k}><dt className="text-xs text-slate-500">{k}</dt><dd className="text-sm font-medium text-slate-900">{v||'—'}</dd></div>)}</dl>
export const Confirm=({msg,onYes,onClose})=><Modal title="Confirm" onClose={onClose} footer={<><Btn v="outline" onClick={onClose}>Cancel</Btn><Btn className="!bg-red-600" onClick={()=>{onYes();onClose()}}>Delete</Btn></>}><p className="text-sm text-slate-600">{msg}</p></Modal>
export const FileBtn=({onFile,onFileObject,accept,disabled,children})=><label className={cx('inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium hover:bg-slate-50',disabled&&'pointer-events-none opacity-50')}><Upload size={15}/>{children}<input type="file" hidden accept={accept} disabled={disabled} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;onFileObject?.(f);onFile?.(f.name)}}/></label>
