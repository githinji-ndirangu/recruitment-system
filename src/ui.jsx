import {useEffect,useId,useRef,useState} from 'react'
import {X,Search as SI,Upload} from 'lucide-react'
import {useAuthedBlob} from './hooks/useAuthedBlob'
import {Tooltip,HelpTip} from './components/Tooltip'
export {Tooltip,HelpTip}
export const cx=(...a)=>a.filter(Boolean).join(' ')
export const go=p=>{window.location.hash='/'+p}
export function useHash(){const[h,s]=useState(window.location.hash);useEffect(()=>{const f=()=>s(window.location.hash);window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[]);return h}
const T={gray:'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',green:'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',red:'bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800',amber:'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',blue:'bg-primary-50 text-primary-700 ring-primary-200 dark:bg-primary-950/60 dark:text-primary-300 dark:ring-primary-800',violet:'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800'}
const M={Verified:'green',Deployed:'green',Paid:'green',Open:'green',Signed:'green',Issued:'green',Booked:'green',Surplus:'green',Active:'green','Employer Approved':'green','Ready for Deployment':'green','Ready to Fly':'green',Available:'green',Approved:'blue',Uploaded:'blue','Under Review':'amber',Pending:'amber',Applied:'blue',Processing:'violet','In Progress':'violet',Interview:'violet',Shortlisted:'blue','Partially Paid':'amber','Available in 30 days':'amber',Preparing:'amber','Not Started':'gray',Shortage:'red',Rejected:'red','Rejected/Withdrawn':'red',Expired:'red',Missing:'red',Closed:'gray',Filled:'blue',Balanced:'blue',Placed:'violet',Draft:'gray'}
export const tone=s=>M[s]||'gray'
export const Badge=({children,t})=><span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap',T[t||tone(children)])}>{children}</span>
export const inp='h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-primary-500 dark:focus:ring-primary-500/25'
export function Btn({v='primary',icon:I,children,className,...p}){const s={primary:'bg-primary-600 text-white hover:bg-primary-700 dark:bg-primary-600 dark:text-white dark:hover:bg-primary-500',outline:'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800',ghost:'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',danger:'border border-red-200 bg-white text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/40'}[v]
return <button {...p} className={cx('inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:ring-offset-1 disabled:opacity-50 dark:focus-visible:ring-offset-slate-900',s,className)}>{I&&<I size={15}/>}{children}</button>}
export const Card=({title,action,children,className,pad=true})=><section className={cx('rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900',className)}>{(title||action)&&<header className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800"><h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>{action}</header>}<div className={pad?'p-5':''}>{children}</div></section>
export const PageHeader=({title,sub,children})=><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{title}</h1>{sub&&<p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{sub}</p>}</div><div className="flex flex-wrap items-center gap-2">{children}</div></div>
export const Stat=({label,value,icon:I,sub,help})=><div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><div className="flex items-start justify-between gap-2"><span className="flex min-w-0 items-start gap-1 text-xs font-medium text-slate-500 dark:text-slate-400"><span className="min-w-0 break-words">{label}</span>{help&&<HelpTip text={help} label={typeof label==='string'?label:undefined}/>}</span>{I&&<span className="shrink-0 rounded-lg bg-primary-50 p-1.5 text-primary-600 dark:bg-primary-950/60 dark:text-primary-300"><I size={16}/></span>}</div><div className="mt-2 break-words text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">{value}</div>{sub&&<div className="mt-1 break-words text-xs text-slate-500 dark:text-slate-400">{sub}</div>}</div>

export function Modal({title,onClose,children,wide,drawer,footer}){
const panel=useRef(null),closeRef=useRef(onClose),titleId=useId()
closeRef.current=onClose
useEffect(()=>{
  const previous=document.activeElement
  const node=panel.current
  const focusables=()=>Array.from(node?.querySelectorAll('a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')||[]).filter(el=>el.getClientRects().length>0)
  const first=focusables()[0]
  ;(first||node)?.focus()
  const onKey=e=>{
    if(e.key==='Escape'){e.preventDefault();closeRef.current();return}
    if(e.key!=='Tab')return
    const list=focusables()
    if(!list.length){e.preventDefault();return}
    const firstEl=list[0],lastEl=list[list.length-1],active=document.activeElement
    if(e.shiftKey&&(active===firstEl||!node.contains(active))){e.preventDefault();lastEl.focus()}
    else if(!e.shiftKey&&(active===lastEl||!node.contains(active))){e.preventDefault();firstEl.focus()}
  }
  document.addEventListener('keydown',onKey)
  return ()=>{document.removeEventListener('keydown',onKey);if(previous&&typeof previous.focus==='function'&&document.contains(previous))previous.focus()}
},[])
return <div className={cx('fixed inset-0 z-50 flex bg-slate-900/40 dark:bg-slate-950/70',drawer?'justify-end':'items-center justify-center p-4')} onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
<div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId} className={cx('flex max-h-full flex-col bg-white shadow-xl outline-none dark:bg-slate-900 dark:text-slate-100 dark:shadow-none dark:ring-1 dark:ring-slate-800',drawer?'h-full w-full max-w-xl':cx('w-full rounded-xl',wide?'max-w-3xl':'max-w-lg'))}>
<header className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800"><h2 id={titleId} className="font-semibold text-slate-900 dark:text-slate-100">{title}</h2><Tooltip content="Close dialog"><button onClick={onClose} aria-label="Close dialog" className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"><X size={18}/></button></Tooltip></header>
<div className="overflow-y-auto p-5">{children}</div>{footer&&<footer className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">{footer}</footer>}</div></div>}
export const Lbl=({l,children,err,span,help})=><label className={cx('block',span&&'sm:col-span-2')}><span className={cx('mb-1 text-xs font-medium text-slate-600 dark:text-slate-300',help?'flex items-center gap-1':'block')}>{l}{help&&<HelpTip text={help} label={l}/>}</span>{children}{err&&<span className="mt-1 block text-xs text-red-600 dark:text-red-400">{err}</span>}</label>
export const Sel=({value,onChange,options,all,className})=><select value={value} onChange={e=>onChange(e.target.value)} className={cx(inp,'pr-8',className)}>{all&&<option value="">{all}</option>}{options.map(o=>Array.isArray(o)?<option key={o[0]} value={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}</select>
// A stage select that holds the requested value while the server decides. On a
// refused move it falls back to the stored stage, so the control reverts.
export function StageSelect({value,onChange,options,className,busy,disabled}){
const [pending,setPending]=useState(null)
const shown=pending??value
const change=async next=>{if(next===shown)return;setPending(next);try{await onChange(next)}finally{setPending(null)}}
return <select value={shown} disabled={disabled||busy||pending!==null} onChange={e=>change(e.target.value)} className={cx(inp,'pr-8',className)}>{options.map(o=>Array.isArray(o)?<option key={o[0]} value={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}</select>}
export const SearchBox=({value,onChange,placeholder='Search…'})=><div className="relative"><SI size={15} className="absolute left-3 top-2.5 text-slate-400 dark:text-slate-500"/><input value={value} onChange={e=>onChange(e.target.value)} aria-label={placeholder} placeholder={placeholder} className={cx(inp,'w-full pl-9 sm:w-56')}/></div>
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
{notice&&<div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">{notice}</div>}
{err&&<div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{err}</div>}
<div className="grid gap-4 sm:grid-cols-2">{fields.map(f=><Lbl key={f.k} l={f.l+(f.req?' *':'')} err={e[f.k]} span={f.span} help={f.help}>
{f.t==='select'?<Sel value={v[f.k]??''} onChange={x=>set(f.k,x)} options={f.opts} all={f.req||f.noBlank?undefined:'—'}/>
:f.t==='textarea'?<textarea rows={3} value={v[f.k]??''} onChange={x=>set(f.k,x.target.value)} className={cx(inp,'h-auto py-2')}/>
:f.t==='multi'?<div className="flex flex-wrap gap-1.5">{f.opts.map(o=>{const on=(v[f.k]||[]).includes(o);return <button type="button" key={o} onClick={()=>set(f.k,on?v[f.k].filter(y=>y!==o):[...(v[f.k]||[]),o])} className={cx('rounded-full border px-2.5 py-1 text-xs',on?'border-primary-600 bg-primary-50 text-primary-700 dark:border-primary-500 dark:bg-primary-950 dark:text-primary-300':'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800')}>{o}</button>})}</div>
:f.t==='photo'?<input type="file" accept="image/*" onChange={x=>{const fl=x.target.files[0];if(!fl)return;if(fl.size>150000){setE(s=>({...s,[f.k]:'Max 150KB for demo'}));return}const r=new FileReader();r.onload=()=>set(f.k,r.result);r.readAsDataURL(fl)}} className="text-sm dark:text-slate-300"/>
:<input type={f.t||'text'} value={v[f.k]??''} placeholder={f.ph} disabled={disabled} onChange={x=>set(f.k,x.target.value)} className={inp}/>}</Lbl>)}</div></Modal>}
export const Table=({cols,rows,onRow,empty='No records found'})=><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">{cols.map(c=><th key={c.h} className={cx('px-4 py-2.5 whitespace-nowrap',c.cls)}>{c.help?<span className="inline-flex items-center gap-1">{c.h}<HelpTip text={c.help} label={typeof c.h==='string'?c.h:undefined}/></span>:c.h}</th>)}</tr></thead>
<tbody className="divide-y divide-slate-100 dark:divide-slate-800">{rows.map((r,i)=><tr key={r.id||i} onClick={onRow?()=>onRow(r):undefined} tabIndex={onRow?0:undefined} onKeyDown={onRow?e=>{if(e.target!==e.currentTarget)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();onRow(r)}}:undefined} className={cx('hover:bg-slate-50 dark:hover:bg-slate-800/50',onRow&&'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 focus-visible:bg-slate-50/70 dark:focus-visible:ring-primary-400 dark:focus-visible:bg-slate-800/50')}>{cols.map(c=><td key={c.h} className={cx('px-4 py-3 align-middle',c.cls)}>{c.r(r)}</td>)}</tr>)}{!rows.length&&<tr><td colSpan={cols.length} className="px-4 py-10 text-center text-slate-400 dark:text-slate-500">{empty}</td></tr>}</tbody></table></div>
export const Tabs=({tabs,value,onChange})=><div className="mb-4 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800">{tabs.map(t=><button key={t} onClick={()=>onChange(t)} className={cx('whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium',value===t?'border-primary-600 text-primary-700 dark:border-primary-400 dark:text-primary-300':'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200')}>{t}</button>)}</div>
// A null photo makes no request at all, and an image that fails to decode
// falls back to the initials instead of leaving a broken-image icon behind.
export const Avatar=({name='?',photo,size=32})=>{const src=useAuthedBlob(photo),[failed,setFailed]=useState(false)
useEffect(()=>{setFailed(false)},[src])
const initials=<span style={{width:size,height:size,fontSize:size/2.8}} className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300">{name.split(' ').map(x=>x[0]).slice(0,2).join('')}</span>
return src&&!failed?<img src={src} alt={name} onError={()=>setFailed(true)} style={{width:size,height:size}} className="rounded-full object-cover"/>:initials}
export const Progress=({value,className})=><div className={cx('h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800',className)}><div className="h-full rounded-full bg-primary-600 dark:bg-primary-500" style={{width:Math.min(100,value)+'%'}}/></div>
export const Info=({items})=><dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{items.map(([k,v])=><div key={k}><dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt><dd className="text-sm font-medium text-slate-900 dark:text-slate-100">{v||'—'}</dd></div>)}</dl>
// The action is awaited, so the dialog stays open with a busy button while the
// request runs, shows the server's own sentence when it fails (a 409 stays
// readable), and closes only on success. A sync action still works: awaiting a
// plain value resolves immediately.
export function Confirm({msg,onYes,onClose}){
const [busy,setBusy]=useState(false),[err,setErr]=useState('')
const run=async()=>{
  setBusy(true);setErr('')
  try{
    const result=await onYes()
    if(result===false)throw new Error('That could not be completed.')
    onClose()
  }catch(error){setErr(error?.message||'That could not be completed.');setBusy(false)}
}
return <Modal title="Confirm" onClose={busy?()=>{}:onClose} footer={<><Btn v="outline" onClick={onClose} disabled={busy}>Cancel</Btn><Btn className="!bg-red-600 dark:!bg-red-600 dark:hover:!bg-red-500" onClick={run} disabled={busy}>{busy?'Working…':'Delete'}</Btn></>}>
{err&&<div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{err}</div>}
<p className="text-sm text-slate-600 dark:text-slate-300">{msg}</p></Modal>}
export const FileBtn=({onFile,onFileObject,accept,disabled,children})=><label className={cx('inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800',disabled&&'pointer-events-none opacity-50')}><Upload size={15}/>{children}<input type="file" hidden accept={accept} disabled={disabled} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;onFileObject?.(f);onFile?.(f.name)}}/></label>
