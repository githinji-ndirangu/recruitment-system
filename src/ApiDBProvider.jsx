import {useCallback,useState} from 'react'
import {AlertTriangle} from 'lucide-react'
import {useApiDb} from './apiStore'
import {useAuth} from './auth'
import {DBContext} from './dbContext'
import {Toasts} from './components/Toasts'
import {Btn} from './ui'
import {Splash} from './pages/Status'

function BootstrapError({message,onRetry}){
return <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
<div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
<span className="inline-flex rounded-full bg-red-50 p-3 text-red-600 dark:bg-red-950/60 dark:text-red-400"><AlertTriangle size={22}/></span>
<h1 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">Workspace data did not load</h1>
<p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{message||'The server did not return your workspace data.'}</p>
<Btn className="mt-5" onClick={onRetry}>Retry</Btn>
</div></div>}

/**
 * API-mode store. Mounted only once the user is authenticated, it fetches
 * /api/bootstrap, blocks children behind a splash while that runs, and offers
 * a retry screen when the first load fails. It publishes the same useDB()
 * contract as LocalDBProvider.
 */
export function ApiDBProvider({children}){
const {api}=useAuth()
const [toasts,setToasts]=useState([])
const toast=useCallback((m,t='ok')=>{const id=Math.random();setToasts(x=>[...x,{id,m,t}]);setTimeout(()=>setToasts(x=>x.filter(y=>y.id!==id)),3200)},[])
const store=useApiDb(api,toast)
const hydrated=!!store.db?.meta?.generatedAt
if(store.loading&&!hydrated)return <><Splash label="Loading workspace data…"/><Toasts toasts={toasts}/></>
if(store.error&&!hydrated)return <BootstrapError message={store.error} onRetry={store.refresh}/>
return <DBContext.Provider value={store}>{children}<Toasts toasts={toasts}/></DBContext.Provider>}
