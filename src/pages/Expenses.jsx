import {useEffect,useState} from 'react'
import {Plus,Trash2,Check,Ban,Pencil,Coins} from 'lucide-react'
import {useDB} from '../store'
import {Btn,Card,PageHeader,Badge,Table,FormModal,Modal,Tabs,Stat,Sel,cx,inp,Tooltip} from '../ui'
import {byId,fmtDate,money} from '../lib'
import {EXP_CATS} from '../data'
import {help} from '../helpText'
const METHODS=['M-Pesa','Bank Transfer','Cash','Cheque']
const today=()=>new Date().toISOString().slice(0,10)
/** Voiding keeps the row and its reason; the amount leaves the totals. */
function ReasonModal({title,note,onConfirm,onClose}){const [reason,setReason]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
const submit=async()=>{if(reason.trim().length<3){setErr('Describe the reason in at least three characters.');return}setBusy(true);setErr('')
try{await onConfirm(reason.trim());onClose()}catch(e){setErr(e?.message||'Unable to void this record.')}finally{setBusy(false)}}
return <Modal title={title} onClose={busy?()=>{}:onClose} footer={<><Btn v="outline" onClick={onClose} disabled={busy}>Cancel</Btn><Btn className="!bg-red-600" onClick={submit} disabled={busy}>{busy?'Voiding…':'Void'}</Btn></>}>
<p className="mb-3 text-sm text-slate-600 dark:text-slate-300">{note}</p>
{err&&<div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{err}</div>}
<textarea rows={3} value={reason} onChange={e=>setReason(e.target.value)} placeholder="e.g. Recorded against the wrong opening" className={cx(inp,'h-auto py-2')}/></Modal>}
/**
 * One commission's payments, with the void action. Voiding re-derives the
 * commission status on the server, so the ledger refreshes from the response.
 */
function CommissionPayments({commission,onClose}){const {loadCommissionPayments,voidCommissionPayment}=useDB(),[rows,setRows]=useState(null),[err,setErr]=useState(''),[target,setTarget]=useState(null)
const load=()=>loadCommissionPayments(commission.id).then(setRows).catch(e=>setErr(e?.message||'Unable to load the payments.'))
useEffect(()=>{load()},[commission.id])
return <Modal title={`Payments · commission ${commission.id}`} onClose={onClose} wide>
{err&&<div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">{err}</div>}
{target?<ReasonModal title={`Void payment ${target.id}`} note="The payment stays on the commission with the reason recorded and stops counting towards the paid total." onConfirm={async r=>{await voidCommissionPayment(commission.id,target.id,r);setTarget(null);await load()}} onClose={()=>setTarget(null)}/>
:rows===null?<p className="text-sm text-slate-500 dark:text-slate-400">Loading payments…</p>
:<Table rows={rows} empty="No payments recorded against this commission" cols={[{h:'Date',r:p=>fmtDate(p.date)},{h:'Amount',r:p=><b className={cx(p.voided&&'text-slate-400 line-through dark:text-slate-500')}>{money(p.amount)}</b>},{h:'Method',r:p=>p.method},{h:'Reference',r:p=><code className="text-xs">{p.ref||'—'}</code>},{h:'Status',r:p=>p.voided?<div className="max-w-48"><Badge t="gray">Voided</Badge><div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.voidReason}</div></div>:'—'},{h:'',r:p=>p.voided?null:<Btn v="ghost" icon={Ban} onClick={()=>setTarget(p)}>Void</Btn>}]}/>}</Modal>}
export default function Expenses(){const {db,save,remove,toast,apiMode,createExpense,updateExpense,voidExpense,createCommission,approveCommission,payCommission}=useDB()
const [tab,setTab]=useState('Expenses'),[m,setM]=useState(0),[edit,setEdit]=useState(null),[c,setC]=useState(0),[p,setP]=useState(null),[payments,setPayments]=useState(null),[cat,setCat]=useState(''),[voiding,setVoiding]=useState(null)
const cands=db.candidates.map(x=>[x.id,x.name]),jobs=db.jobs.map(j=>[j.id,j.title])
const ef=[{k:'category',l:'Category',t:'select',opts:EXP_CATS,req:1},{k:'desc',l:'Description',req:1},{k:'amount',l:'Amount (KES)',t:'number',req:1},{k:'date',l:'Date',t:'date',req:1},{k:'candId',l:'Candidate',t:'select',opts:cands},{k:'jobId',l:'Job opening',t:'select',opts:jobs}]
const cf=[{k:'brokerId',l:'Broker',t:'select',opts:db.brokers.map(b=>[b.id,b.name]),req:1},{k:'candId',l:'Candidate',t:'select',opts:cands,req:1},{k:'jobId',l:'Job opening',t:'select',opts:jobs,req:1},{k:'amount',l:'Commission amount (KES)',t:'number',ph:'Leave blank to auto-calculate',help:help.commissionAmount}]
const pf=[{k:'pay',l:'Payment amount (KES)',t:'number',req:1,help:help.commissionPayments}]
const pfApi=[{k:'amount',l:'Payment amount (KES)',t:'number',req:1,help:help.commissionPayments},{k:'date',l:'Date',t:'date',req:1},{k:'method',l:'Method',t:'select',opts:METHODS,req:1},{k:'ref',l:'Transaction reference',ph:'Required except for cash',help:help.paymentRef}]
const expenses=db.expenses.filter(x=>!cat||x.category===cat),led=db.commissions
const activeExpenses=db.expenses.filter(x=>!x.voided)
const balanceOf=x=>x.balance??(x.amount-x.paid)
const approvedOf=x=>x.approved??x.status!=='Pending'
const saveExpense=async v=>{const values={...v,amount:+v.amount}
if(!apiMode)return save('expenses',{...values},'X',`Expense of ${money(+v.amount)} recorded`)
return edit?updateExpense(edit.id,values):createExpense(values)}
const saveCommission=v=>{
if(apiMode)return createCommission({brokerId:v.brokerId,candId:v.candId,jobId:v.jobId,amount:+v.amount||null})
const b=byId(db.brokers,v.brokerId),cd=byId(db.candidates,v.candId);const amt=+v.amount||(b.commType==='Fixed'?b.commValue:Math.round((+cd?.feeAgreed||0)*b.commValue/100))
return save('commissions',{...v,amount:amt,paid:0,status:'Pending',date:today()},'M',`Commission of ${money(amt)} recorded for ${b.name}`)}
const approve=async x=>{try{return apiMode?await approveCommission(x.id):save('commissions',{...x,status:'Approved'},'M','Commission approved')}catch(e){toast(e?.message||'Unable to approve this commission.','err')}}
const savePayment=async v=>{if(apiMode)return payCommission(p.id,{amount:+v.amount,date:v.date,method:v.method,ref:v.ref||null})
const paid=p.paid+ +v.pay;return save('commissions',{...p,paid,status:paid>=p.amount?'Paid':'Partially Paid'},'M',`Commission payment of ${money(+v.pay)} recorded`)}
return <><PageHeader title="Expenses & Commissions" sub="Recruitment costs and broker commission ledger">{tab==='Expenses'?<Btn icon={Plus} onClick={()=>{setEdit(null);setM(1)}}>Add expense</Btn>:<Btn icon={Plus} onClick={()=>setC(1)}>Record commission</Btn>}</PageHeader>
<div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total expenses" value={money(activeExpenses.reduce((a,x)=>a+x.amount,0))}/><Stat label="Commissions earned" value={money(led.reduce((a,x)=>a+x.amount,0))} help={help.commissionTotals}/><Stat label="Commissions paid" value={money(led.reduce((a,x)=>a+x.paid,0))} help={help.commissionTotals}/><Stat label="Commissions outstanding" value={money(led.reduce((a,x)=>a+balanceOf(x),0))} help={help.commissionBalance}/></div>
<Tabs tabs={['Expenses','Commission Ledger']} value={tab} onChange={setTab}/>
{tab==='Expenses'?<Card pad={false}><div className="border-b border-slate-100 p-3 dark:border-slate-800"><Sel className="!w-48" all="All categories" value={cat} onChange={setCat} options={EXP_CATS}/></div><Table rows={expenses} cols={[{h:'Date',r:x=>fmtDate(x.date)},{h:'Category',r:x=><Badge t="blue">{x.category}</Badge>},{h:'Description',r:x=><span className={cx(x.voided&&'text-slate-400 line-through dark:text-slate-500')}>{x.desc}</span>},{h:'Job',r:x=>byId(db.jobs,x.jobId)?.title||'—'},{h:'Amount',r:x=><b className={cx(x.voided&&'text-slate-400 line-through dark:text-slate-500')}>{money(x.amount)}</b>},{h:'Status',r:x=>x.voided?<div className="max-w-48"><Badge t="gray">Voided</Badge><div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{x.voidReason}</div></div>:'—'},{h:'',r:x=>x.voided?null:<div className="flex justify-end gap-1">{apiMode?<><Btn v="ghost" icon={Pencil} onClick={()=>{setEdit(x);setM(1)}}>Edit</Btn><Btn v="ghost" icon={Ban} onClick={()=>setVoiding({kind:'expense',row:x})}>Void</Btn></>:<Tooltip content="Delete expense"><Btn v="ghost" icon={Trash2} aria-label="Delete expense" onClick={()=>remove('expenses',x.id,'Expense deleted')}/></Tooltip>}</div>}]}/></Card>
:<Card pad={false}><Table rows={led} cols={[{h:'Broker',r:x=>byId(db.brokers,x.brokerId)?.name},{h:'Candidate',r:x=>byId(db.candidates,x.candId)?.name},{h:'Job',r:x=>byId(db.jobs,x.jobId)?.title},{h:'Amount',help:help.commissionAmount,r:x=>money(x.amount)},{h:'Paid',help:help.commissionPayments,r:x=>money(x.paid)},{h:'Balance',help:help.commissionBalance,r:x=><b>{money(balanceOf(x))}</b>},{h:'Status',help:help.commissionStatus,r:x=><Badge>{x.status}</Badge>},{h:'',r:x=><div className="flex justify-end gap-1">{!approvedOf(x)&&<Btn v="outline" icon={Check} onClick={()=>approve(x)}>Approve</Btn>}{approvedOf(x)&&balanceOf(x)>0&&<Btn v="outline" icon={Coins} onClick={()=>setP(x)}>Pay</Btn>}{apiMode&&<Btn v="ghost" icon={Ban} onClick={()=>setPayments(x)}>Payments</Btn>}</div>}]}/></Card>}
{m?<FormModal wide={false} title={edit?'Edit expense':'Add expense'} fields={ef} initial={edit?{...edit,amount:edit.amount}:{date:today(),category:'Medical'}} onClose={()=>{setM(0);setEdit(null)}} onSave={saveExpense}/>:null}
{c?<FormModal wide={false} title="Record commission" fields={cf} initial={{}} onClose={()=>setC(0)} onSave={saveCommission}/>:null}
{p&&<FormModal wide={false} title={`Pay commission · balance ${money(balanceOf(p))}`} fields={apiMode?pfApi:pf} initial={apiMode?{amount:balanceOf(p),date:today(),method:'M-Pesa'}:{pay:balanceOf(p)}} onClose={()=>setP(null)}
validate={v=>(apiMode?+v.amount:+v.pay)<=0||(apiMode?+v.amount:+v.pay)>balanceOf(p)?{[apiMode?'amount':'pay']:apiMode?`Enter an amount up to ${money(balanceOf(p))}`:'Enter an amount up to the balance'}:{}}
onSave={savePayment}/>}
{voiding?.kind==='expense'&&<ReasonModal title={`Void expense ${voiding.row.id}`} note="The expense stays in the ledger with the reason recorded and is taken out of the totals." onConfirm={r=>voidExpense(voiding.row.id,r)} onClose={()=>setVoiding(null)}/>}
{payments&&<CommissionPayments commission={payments} onClose={()=>setPayments(null)}/>}</>}
