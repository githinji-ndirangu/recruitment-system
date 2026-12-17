import {useEffect,useState} from 'react'
import {Plus,Receipt as RI,Ban} from 'lucide-react'
import {useDB} from '../store'
import {BrandMark, useBranding} from '../branding'
import {Btn,Card,PageHeader,Badge,Table,Sel,SearchBox,FormModal,Modal,Stat,Tabs,Progress,cx,inp,go,HelpTip} from '../ui'
import {byId,fmtDate,money} from '../lib'
import {help} from '../helpText'
const METHODS=['M-Pesa','Bank Transfer','Cash','Cheque']
export function PaymentForm({init,onClose}){const {db,save,notify,apiMode,createPayment}=useDB()
const f=[{k:'candId',l:'Candidate',t:'select',opts:db.candidates.map(c=>[c.id,c.name]),req:1},{k:'jobId',l:'Linked job opening',t:'select',opts:db.jobs.map(j=>[j.id,j.title])},{k:'type',l:'Payment type',t:'select',opts:db.settings.feeCats,req:1},{k:'amount',l:'Amount (KES)',t:'number',req:1},{k:'method',l:'Method',t:'select',opts:METHODS,req:1},{k:'ref',l:'Transaction reference',req:1,help:help.paymentRef},{k:'date',l:'Date',t:'date',req:1},{k:'confirmOverpay',l:'Overpayment',t:'select',opts:['No','Yes'],noBlank:1,help:help.overpayment}]
return <FormModal title="Record payment" fields={f} initial={{confirmOverpay:'No',...init}} onClose={onClose} validate={v=>+v.amount<=0?{amount:'Must be greater than 0'}:{}} saveLabel="Record payment" onSave={async v=>{const values={...v,amount:+v.amount,confirmOverpay:v.confirmOverpay==='Yes'}
if(apiMode)return createPayment(values)
const c=byId(db.candidates,v.candId);save('payments',{...values},'P',`Payment of ${money(+v.amount)} recorded for ${c.name}`);notify(`Payment ${v.ref} received from ${c.name}`)}}/>}
/**
 * The receipt is printed from the server's receipt endpoint, so the agency
 * details and the recorder's name always match the stored payment.
 */
function ReceiptModal({payment,onClose}){const {apiMode,loadReceipt,db}=useDB(),[data,setData]=useState(null),[err,setErr]=useState('')
const brand=useBranding()
useEffect(()=>{if(!apiMode)return;let live=true;loadReceipt(payment.id).then(r=>{if(live)setData(r)}).catch(e=>{if(live)setErr(e?.message||'Unable to load the receipt.')});return()=>{live=false}},[apiMode,loadReceipt,payment.id])
// While the receipt is open, printing shows only this block on white. The body
// class is removed on close so every other print job behaves as before.
useEffect(()=>{document.body.classList.add('printing-receipt');return()=>document.body.classList.remove('printing-receipt')},[])
const receipt=apiMode?data:{number:payment.id,date:payment.date,amount:payment.amount,method:payment.method,reference:payment.ref,type:payment.type,candidate:{name:byId(db.candidates,payment.candId)?.name},job:byId(db.jobs,payment.jobId)?{title:byId(db.jobs,payment.jobId).title}:null,recordedBy:null,agency:{name:brand.name,location:'Nairobi, Kenya'},voided:!!payment.voided,voidReason:payment.voidReason}
return <Modal title="Payment receipt" onClose={onClose} footer={<Btn onClick={()=>window.print()} disabled={!receipt}>Print</Btn>}>{err&&<div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{err}</div>}
{!receipt?<p className="text-sm text-slate-500 dark:text-slate-400">Loading receipt…</p>:<div className="rounded-xl border border-dashed border-slate-300 p-5 text-sm print-area dark:border-slate-700"><div className="text-center"><div className="mb-2 flex justify-center"><BrandMark size="lg"/></div><div className="font-semibold">{receipt.agency?.name}</div><div className="text-xs text-slate-500 dark:text-slate-400">{receipt.agency?.location}</div></div>
<dl className="mt-4 space-y-2">{[['Receipt no.',receipt.number],['Date',fmtDate(receipt.date)],['Received from',receipt.candidate?.name],['For',receipt.type],['Job opening',receipt.job?.title],['Method',receipt.method],['Reference',receipt.reference],['Recorded by',receipt.recordedBy]].filter(([k,v])=>v||k!=='Recorded by').map(([k,v])=><div key={k} className="flex justify-between gap-4"><dt className="text-slate-500 dark:text-slate-400">{k}</dt><dd className="text-right font-medium">{v||'—'}</dd></div>)}<div className="flex justify-between border-t pt-2 text-base"><dt>Amount</dt><dd className="font-semibold">{money(receipt.amount)}</dd></div></dl>
{receipt.voided&&<p className="mt-3 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">Voided: {receipt.voidReason}</p>}</div>}</Modal>}
/** Voiding keeps the row and its reason, and removes the amount from totals. */
function VoidModal({payment,onClose}){const {voidPayment}=useDB(),[reason,setReason]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
const submit=async()=>{if(reason.trim().length<3){setErr('Describe the reason in at least three characters.');return}setBusy(true);setErr('')
try{await voidPayment(payment.id,reason.trim());onClose()}catch(e){setErr(e?.message||'Unable to void this payment.')}finally{setBusy(false)}}
return <Modal title={`Void payment ${payment.id}`} onClose={busy?()=>{}:onClose} footer={<><Btn v="outline" onClick={onClose} disabled={busy}>Cancel</Btn><Btn className="!bg-red-600" onClick={submit} disabled={busy}>{busy?'Voiding…':'Void payment'}</Btn></>}>
<p className="mb-3 flex items-start gap-1 text-sm text-slate-600 dark:text-slate-300"><span>The payment stays in the ledger with the reason recorded and is taken out of every total. Payments are never edited or deleted.</span><HelpTip text={help.paymentImmutable} label="why payments cannot be edited"/></p>
{err&&<div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{err}</div>}
<div className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">Reason<HelpTip text={help.voidReason} label="void reason"/></div><textarea rows={3} value={reason} onChange={e=>setReason(e.target.value)} placeholder="e.g. Recorded against the wrong candidate" className={cx(inp,'h-auto py-2')}/></Modal>}
export default function Finance(){const {db,apiMode,loadFinanceSummary}=useDB(),[tab,setTab]=useState('Transactions'),[q,setQ]=useState(''),[me,setMe]=useState(''),[m,setM]=useState(0),[rc,setRc]=useState(null),[voiding,setVoiding]=useState(null),[summary,setSummary]=useState(null)
// The server computes the totals per candidate so no candidate's overpayment
// can cancel another candidate's shortfall. It is re-read after every payment
// because the payment list is part of the dependency list.
useEffect(()=>{if(!apiMode)return;let live=true;loadFinanceSummary().then(s=>{if(live)setSummary(s)}).catch(()=>{});return()=>{live=false}},[apiMode,loadFinanceSummary,db.payments])
const paidOf=id=>db.payments.filter(p=>p.candId===id&&!p.voided).reduce((a,p)=>a+p.amount,0)
const demoBalances=db.candidates.map(c=>({id:c.id,name:c.name,due:+c.feeAgreed||0,paid:paidOf(c.id)})).filter(x=>x.due>0).map(x=>({...x,balance:Math.max(0,x.due-x.paid),status:x.paid>=x.due?'Cleared':x.paid>0?'Partial':'Unpaid'}))
const demoCollected=db.payments.filter(p=>!p.voided).reduce((a,p)=>a+p.amount,0)
const balances=apiMode&&summary?summary.balances:demoBalances
const collected=apiMode&&summary?summary.totals.collected:demoCollected
const expected=apiMode&&summary?summary.totals.expected:db.candidates.reduce((a,c)=>a+(+c.feeAgreed||0),0)
const outstanding=apiMode&&summary?summary.totals.outstanding:demoBalances.reduce((a,x)=>a+x.balance,0)
const transactions=apiMode&&summary?summary.totals.transactions:db.payments.filter(p=>!p.voided).length
const rows=db.payments.filter(p=>(!q||(byId(db.candidates,p.candId)?.name+p.ref).toLowerCase().includes(q.toLowerCase()))&&(!me||p.method===me))
return <><PageHeader title="Finance & Payments" sub="Candidate fees, collections and outstanding balances"><Btn icon={Plus} onClick={()=>setM(1)}>Record payment</Btn></PageHeader>
<div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total collected" value={money(collected)} help={help.totalCollected}/><Stat label="Expected fees" value={money(expected)} help={help.expectedFees}/><Stat label="Outstanding" value={money(outstanding)} help={help.feeOutstanding}/><Stat label="Transactions" value={transactions} help={help.financeTransactions}/></div>
<Tabs tabs={['Transactions','Outstanding Balances']} value={tab} onChange={setTab}/>
{tab==='Transactions'?<Card pad={false}><div className="flex gap-2 border-b border-slate-100 p-3 dark:border-slate-800"><SearchBox value={q} onChange={setQ} placeholder="Candidate or reference"/><Sel className="!w-40" all="All methods" value={me} onChange={setMe} options={METHODS}/></div>
<Table rows={rows} cols={[{h:'Date',r:p=>fmtDate(p.date)},{h:'Candidate',r:p=><button className={cx('font-medium hover:text-primary-700 dark:hover:text-primary-400',p.voided&&'text-slate-400 dark:text-slate-500')} onClick={()=>go('candidates/'+p.candId)}>{byId(db.candidates,p.candId)?.name}</button>},{h:'Job',r:p=>byId(db.jobs,p.jobId)?.title||'—'},{h:'Type',r:p=>p.type},{h:'Method',r:p=>p.method},{h:'Reference',r:p=><code className={cx('text-xs',p.voided&&'text-slate-400 line-through dark:text-slate-500')}>{p.ref||'—'}</code>},{h:'Amount',r:p=><b className={cx(p.voided&&'text-slate-400 line-through dark:text-slate-500')}>{money(p.amount)}</b>},{h:'Status',help:help.paymentImmutable,r:p=>p.voided?<div className="max-w-48"><Badge t="gray">Voided</Badge><div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.voidReason}</div></div>:'—'},{h:'',r:p=><div className="flex justify-end gap-1"><Btn v="ghost" icon={RI} onClick={()=>setRc(p)}>Receipt</Btn>{apiMode&&!p.voided&&<Btn v="ghost" icon={Ban} onClick={()=>setVoiding(p)}>Void</Btn>}</div>}]}/></Card>
:<Card pad={false}><Table rows={balances} cols={[{h:'Candidate',r:x=><button className="font-medium hover:text-primary-700 dark:hover:text-primary-400" onClick={()=>go('candidates/'+x.id)}>{x.name||byId(db.candidates,x.id)?.name}</button>},{h:'Agreed',help:help.feeAgreed,r:x=>money(x.due)},{h:'Paid',help:help.feePaid,r:x=>money(x.paid)},{h:'Progress',r:x=><div className="w-28"><Progress value={x.due?x.paid/x.due*100:0}/></div>},{h:'Balance',help:help.feeOutstanding,r:x=><b>{money(x.balance)}</b>},{h:'Status',r:x=><Badge t={x.status==='Cleared'?'green':x.status==='Partial'?'amber':'red'}>{x.status}</Badge>}]}/></Card>}
{m?<PaymentForm init={{date:new Date().toISOString().slice(0,10),method:'M-Pesa'}} onClose={()=>setM(0)}/>:null}
{rc&&<ReceiptModal payment={rc} onClose={()=>setRc(null)}/>}
{voiding&&<VoidModal payment={voiding} onClose={()=>setVoiding(null)}/>}</>}
