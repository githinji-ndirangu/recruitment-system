import {useState} from 'react'
import {Download,Trash2} from 'lucide-react'
import {useDB} from '../store'
import {useAuth} from '../auth'
import {Btn,Card,PageHeader,Badge,Sel,SearchBox,Modal,FileBtn,go,Stat,Avatar,Progress,Lbl,inp,HelpTip} from '../ui'
import {byId,readiness} from '../lib'
import {DOC_STATUS} from '../data'
import {help,docStatusHelp} from '../helpText'
const errMsg=e=>{const bag=e?.payload?.errors||{};const first=Object.values(bag)[0];return (Array.isArray(first)?first[0]:first)||e?.message||'Unable to save.'}
export function DocModal({cand,type,onClose}){const {db,save,apiMode,uploadDocumentFile,setDocumentStatus,deleteDocumentFile,toast}=useDB(),{api}=useAuth()
// Read the live row so an upload performed inside this modal refreshes the file details.
const live=byId(db.candidates,cand.id)||cand,cur=live.docs?.[type]||{status:'Missing',file:''}
const [st,setSt]=useState(cur.status||'Missing'),[file,setFile]=useState(cur.file||''),[expiry,setExpiry]=useState(cur.expiry||''),[busy,setBusy]=useState(''),[err,setErr]=useState('')
const pick=async f=>{if(!/\.(pdf|jpg|jpeg|png)$/i.test(f.name))return toast('Document must be a PDF, JPG or PNG file.','err')
if(f.size>8*1024*1024)return toast('Document must be 8 MB or smaller.','err')
setBusy('file');setErr('');try{await uploadDocumentFile(live.id,type,f);setSt('Uploaded');toast('File uploaded')}catch(e){setErr(errMsg(e))}finally{setBusy('')}}
const dropFile=async()=>{setBusy('file');setErr('');try{await deleteDocumentFile(live.id,type,'File removed');setSt('Missing')}catch(e){setErr(errMsg(e))}finally{setBusy('')}}
const download=()=>api.download(cur.url,cur.file||`${type}.pdf`).catch(e=>setErr(errMsg(e)))
const submit=async()=>{setErr('')
if(apiMode){setBusy('save');try{await setDocumentStatus(live.id,type,st,{expiryDate:expiry||null});toast(`${type} set to ${st}`);onClose()}catch(e){setErr(errMsg(e))}finally{setBusy('')}return}
save('candidates',{...live,docs:{...(live.docs||{}),[type]:{status:st,file,date:new Date().toISOString().slice(0,10)}}},'C',`${type} set to ${st}`);onClose()}
return <Modal title={`${type} · ${live.name}`} onClose={busy?()=>{}:onClose} footer={<><Btn v="outline" onClick={onClose} disabled={!!busy}>Cancel</Btn><Btn onClick={submit} disabled={!!busy}>{busy==='save'?'Saving…':'Save'}</Btn></>}>
<div className="space-y-4">{err&&<div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{err}</div>}
<div className="rounded-lg border border-dashed border-slate-300 p-4 dark:border-slate-700">
<div className="flex flex-wrap items-center gap-3"><FileBtn accept=".pdf,.jpg,.jpeg,.png" disabled={!!busy} onFileObject={apiMode?pick:undefined} onFile={apiMode?undefined:n=>{setFile(n);if(st==='Missing')setSt('Uploaded')}}>{busy==='file'?'Uploading…':cur.file?'Replace file':'Choose file'}</FileBtn>
<span className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">{cur.file||'No file uploaded'}{apiMode&&<HelpTip text={help.docFileLimits} label="document file limits"/>}</span>
{apiMode&&cur.url&&<div className="ml-auto flex gap-2"><Btn v="outline" icon={Download} onClick={download} disabled={!!busy}>Download</Btn><Btn v="ghost" icon={Trash2} onClick={dropFile} disabled={!!busy}>Remove</Btn></div>}</div>
{apiMode&&!cur.file&&<p className="mt-2 text-xs text-slate-500 dark:text-slate-400">PDF, JPG or PNG up to 8 MB. Upload the file before setting the status to Uploaded, Under Review or Verified.</p>}</div>
<Lbl l="Status" help={help.docStatus}><Sel value={st} onChange={setSt} options={DOC_STATUS}/></Lbl>
{apiMode&&<Lbl l="Expiry date" help={help.docExpiry}><input type="date" value={expiry} onChange={e=>setExpiry(e.target.value)} className={inp}/></Lbl>}
{apiMode&&cur.date&&<p className="text-xs text-slate-500 dark:text-slate-400">Last file update: {cur.date}{cur.expiry?` · expires ${cur.expiry}`:''}</p>}</div></Modal>}
export default function Documents(){const {db,apiMode}=useDB(),types=db.settings.docTypes,[q,setQ]=useState(''),[st,setSt]=useState(''),[m,setM]=useState(null)
const rdOf=c=>apiMode&&typeof c.readiness==='number'?c.readiness:readiness(c,types)
const rows=db.candidates.filter(c=>(!q||c.name.toLowerCase().includes(q.toLowerCase()))&&(!st||types.some(t=>(c.docs?.[t]?.status||'Missing')===st)))
const cnt=s=>db.candidates.reduce((a,c)=>a+types.filter(t=>(c.docs?.[t]?.status||'Missing')===s).length,0)
return <><PageHeader title="Documents" sub="Document status matrix across all candidates"/>
<div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-6">{DOC_STATUS.map(s=><Stat key={s} label={s} value={cnt(s)} help={docStatusHelp[s]}/>)}</div>
<Card pad={false}><div className="flex flex-wrap gap-2 border-b border-slate-100 p-3 dark:border-slate-800"><SearchBox value={q} onChange={setQ} placeholder="Search candidate"/><Sel className="!w-44" all="Any status" value={st} onChange={setSt} options={DOC_STATUS}/><span className="self-center text-xs text-slate-400 dark:text-slate-500">Click a status to upload or update a document</span></div>
<div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-slate-50/70 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400"><th className="sticky left-0 bg-slate-50 px-4 dark:bg-slate-800 py-2.5 text-left font-medium">Candidate</th><th className="px-3"><span className="inline-flex items-center gap-1">Ready<HelpTip text={help.docReadiness} label="document readiness"/></span></th>{types.map(t=><th key={t} className="min-w-[110px] px-3 py-2.5 text-left font-medium">{t}</th>)}</tr></thead>
<tbody className="divide-y divide-slate-100 dark:divide-slate-800">{rows.map(c=><tr key={c.id}><td className="sticky left-0 bg-white px-4 dark:bg-slate-900 py-2.5"><button className="flex items-center gap-2 whitespace-nowrap font-medium hover:text-teal-700 dark:hover:text-teal-400" onClick={()=>go('candidates/'+c.id)}><Avatar name={c.name} photo={c.photo} size={26}/>{c.name}</button></td><td className="px-3"><div className="w-16"><Progress value={rdOf(c)}/></div></td>
{types.map(t=><td key={t} className="px-3 py-2.5"><button onClick={()=>setM({c,t})}><Badge>{c.docs?.[t]?.status||'Missing'}</Badge></button></td>)}</tr>)}</tbody></table></div></Card>
{m&&<DocModal cand={m.c} type={m.t} onClose={()=>setM(null)}/>}</>}
