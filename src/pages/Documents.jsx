import {useState} from 'react'
import {Download,Trash2} from 'lucide-react'
import {useDB} from '../store'
import {useAuth} from '../auth'
import {Btn,Card,PageHeader,Badge,Sel,SearchBox,Modal,FileBtn,go,Stat,Avatar,Progress,Lbl,inp,HelpTip,Table} from '../ui'
import {byId,fmtDate,readiness} from '../lib'
import {DOC_STATUS} from '../data'
import {help,docStatusHelp} from '../helpText'
// 422 answers carry field errors, 409 answers carry a rule message; both are
// shown inside the dialog, and a rule message is used when no field is named.
const errMsg=e=>{const bag=e?.payload?.errors||{};const first=Object.values(bag)[0];const field=Array.isArray(first)?first[0]:first;return field||e?.payload?.message||e?.message||'Unable to save.'}
// Reviewing a document needs documents.edit; the server refuses it otherwise.
const REVIEW_STATUSES=['Verified','Rejected']
export function DocModal({cand,type,onClose}){const {db,save,apiMode,uploadDocumentFile,setDocumentStatus,deleteDocumentFile,toast}=useDB(),{api,can}=useAuth()
// Read the live row so an upload performed inside this modal refreshes the file details.
const live=byId(db.candidates,cand.id)||cand,cur=live.docs?.[type]||{status:'Missing',file:''}
// The same checks the API applies, so a control that would be refused is not offered.
const canUpload=!apiMode||can('documents.create'),canReview=!apiMode||can('documents.edit'),canDownload=!apiMode||can('documents.view')
const [st,setSt]=useState(cur.status||'Missing'),[file,setFile]=useState(cur.file||''),[expiry,setExpiry]=useState(cur.expiry||''),[busy,setBusy]=useState(''),[err,setErr]=useState('')
const pick=async f=>{if(!canUpload)return
if(!/\.(pdf|jpg|jpeg|png)$/i.test(f.name))return toast('Document must be a PDF, JPG or PNG file.','err')
if(f.size>8*1024*1024)return toast('Document must be 8 MB or smaller.','err')
setBusy('file');setErr('');try{await uploadDocumentFile(live.id,type,f);setSt('Uploaded');toast('File uploaded')}catch(e){setErr(errMsg(e))}finally{setBusy('')}}
const dropFile=async()=>{setBusy('file');setErr('');try{await deleteDocumentFile(live.id,type,'File removed');setSt('Missing')}catch(e){setErr(errMsg(e))}finally{setBusy('')}}
const download=()=>api.download(cur.url,cur.file||`${type}.pdf`).catch(e=>setErr(errMsg(e)))
const submit=async()=>{setErr('')
if(apiMode&&!canReview&&REVIEW_STATUSES.includes(st)){setErr('Only users who can edit documents may verify or reject them.');return}
if(apiMode){setBusy('save');try{await setDocumentStatus(live.id,type,st,{expiryDate:expiry||null});toast(`${type} set to ${st}`);onClose()}catch(e){setErr(errMsg(e))}finally{setBusy('')}return}
save('candidates',{...live,docs:{...(live.docs||{}),[type]:{status:st,file,date:new Date().toISOString().slice(0,10)}}},'C',`${type} set to ${st}`);onClose()}
return <Modal title={`${type} · ${live.name}`} onClose={busy?()=>{}:onClose} footer={<><Btn v="outline" onClick={onClose} disabled={!!busy}>Cancel</Btn><Btn onClick={submit} disabled={!!busy}>{busy==='save'?'Saving…':'Save'}</Btn></>}>
<div className="space-y-4">{err&&<div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{err}</div>}
<div className="rounded-lg border border-dashed border-slate-300 p-4 dark:border-slate-700">
<div className="flex flex-wrap items-center gap-3">{canUpload?<FileBtn accept=".pdf,.jpg,.jpeg,.png" disabled={!!busy} onFileObject={apiMode?pick:undefined} onFile={apiMode?undefined:n=>{setFile(n);if(st==='Missing')setSt('Uploaded')}}>{busy==='file'?'Uploading…':cur.file?'Replace file':'Choose file'}</FileBtn>:<span className="text-xs text-slate-500 dark:text-slate-400">Uploading a file needs document create access.</span>}
<span className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">{cur.file||'No file uploaded'}{apiMode&&<HelpTip text={help.docFileLimits} label="document file limits"/>}</span>
{apiMode&&cur.url&&<div className="ml-auto flex gap-2">{canDownload&&<Btn v="outline" icon={Download} onClick={download} disabled={!!busy}>Download</Btn>}{canUpload&&<Btn v="ghost" icon={Trash2} onClick={dropFile} disabled={!!busy}>Remove</Btn>}</div>}</div>
{apiMode&&!cur.file&&<p className="mt-2 text-xs text-slate-500 dark:text-slate-400">PDF, JPG or PNG up to 8 MB. Upload the file before setting the status to Uploaded, Under Review or Verified.</p>}</div>
<Lbl l="Status" help={help.docStatus}><Sel value={st} onChange={setSt} options={DOC_STATUS}/></Lbl>
{apiMode&&!canReview&&<p className="text-xs text-slate-500 dark:text-slate-400">Verifying or rejecting a document needs document edit access.</p>}
{apiMode&&<Lbl l="Expiry date" help={help.docExpiry}><input type="date" value={expiry} onChange={e=>setExpiry(e.target.value)} className={inp}/></Lbl>}
{apiMode&&cur.date&&<p className="text-xs text-slate-500 dark:text-slate-400">Last file update: {cur.date}{cur.expiry?` · expires ${cur.expiry}`:''}</p>}</div></Modal>}
/**
 * The document list for one candidate. The profile's Documents tab and every
 * list use this component, so the rows, the modal, the permissions and the
 * error handling cannot drift apart. Rows are read from the store on each
 * render, so an upload or a status change from inside the modal refreshes the
 * list and the readiness figure the caller shows, with no page reload.
 */
export function DocumentTable({cand,types}){const {db}=useDB(),live=byId(db.candidates,cand.id)||cand,[open,setOpen]=useState('')
const rows=types.map(t=>({id:t,type:t,...(live.docs?.[t]||{status:'Missing'})}))
return <><Table rows={rows} empty="No document types configured" cols={[{h:'Document',r:r=>r.type},{h:'File',r:r=>r.file||'—'},{h:'Updated',r:r=>fmtDate(r.date)},{h:'Status',help:help.docStatus,r:r=><Badge>{r.status}</Badge>},{h:'',r:r=><Btn v="outline" onClick={()=>setOpen(r.type)}>{r.status==='Missing'?'Upload':'Update'}</Btn>}]}/>
{open?<DocModal cand={live} type={open} onClose={()=>setOpen('')}/>:null}</>}
export default function Documents(){const {db,apiMode}=useDB(),types=db.settings.docTypes,[q,setQ]=useState(''),[st,setSt]=useState(''),[m,setM]=useState(null)
const rdOf=c=>apiMode&&typeof c.readiness==='number'?c.readiness:readiness(c,types)
const rows=db.candidates.filter(c=>(!q||c.name.toLowerCase().includes(q.toLowerCase()))&&(!st||types.some(t=>(c.docs?.[t]?.status||'Missing')===st)))
const cnt=s=>db.candidates.reduce((a,c)=>a+types.filter(t=>(c.docs?.[t]?.status||'Missing')===s).length,0)
return <><PageHeader title="Documents" sub="Document status matrix across all candidates"/>
<div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">{DOC_STATUS.map(s=><Stat key={s} label={s} value={cnt(s)} help={docStatusHelp[s]}/>)}</div>
<Card pad={false}><div className="flex flex-wrap gap-2 border-b border-slate-100 p-3 dark:border-slate-800"><SearchBox value={q} onChange={setQ} placeholder="Search candidate"/><Sel className="!w-44" all="Any status" value={st} onChange={setSt} options={DOC_STATUS}/><span className="self-center text-xs text-slate-400 dark:text-slate-500">Click a status to upload or update a document</span></div>
<div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400"><th className="sticky left-0 bg-slate-50 px-4 py-2.5 text-left dark:bg-slate-800">Candidate</th><th className="px-3"><span className="inline-flex items-center gap-1">Ready<HelpTip text={help.docReadiness} label="document readiness"/></span></th>{types.map(t=><th key={t} className="min-w-[110px] px-3 py-2.5 text-left font-medium">{t}</th>)}</tr></thead>
<tbody className="divide-y divide-slate-100 dark:divide-slate-800">{rows.map(c=><tr key={c.id}><td className="sticky left-0 bg-white px-4 dark:bg-slate-900 py-2.5"><button className="flex items-center gap-2 whitespace-nowrap font-medium hover:text-primary-700 dark:hover:text-primary-400" onClick={()=>go('candidates/'+c.id)}><Avatar name={c.name} photo={c.photo} size={26}/>{c.name}</button></td><td className="px-3"><div className="w-16"><Progress value={rdOf(c)}/></div></td>
{types.map(t=><td key={t} className="px-3 py-2.5"><button onClick={()=>setM({c,t})}><Badge>{c.docs?.[t]?.status||'Missing'}</Badge></button></td>)}</tr>)}</tbody></table></div></Card>
{m&&<DocModal cand={m.c} type={m.t} onClose={()=>setM(null)}/>}</>}
