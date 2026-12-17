import {useEffect, useRef, useState} from 'react'
import {LayoutDashboard,Briefcase,Building2,Users,GitMerge,Plane,FileText,Share2,Wallet,Receipt,BarChart3,ShieldCheck,Settings as SetI,Search,Bell,ChevronsLeft,ChevronsRight,Menu,RotateCcw,LogOut,UserRound,BookOpen} from 'lucide-react'
import {useDB} from './store'
import {useAuth} from './auth'
import {useHash,go,cx,Avatar,inp,Btn,Modal,Confirm,Tooltip} from './ui'
import {fmtDate} from './lib'
import ErrorBoundary from './components/ErrorBoundary'
import ThemeMenu from './components/ThemeMenu'
import {BrandMark, useBranding} from './branding'
import {useIdleTimeout} from './hooks/useIdleTimeout'
import Dashboard from './pages/Dashboard'
import Jobs from './pages/Jobs'
import Employers from './pages/Employers'
import Candidates from './pages/Candidates'
import Applications from './pages/Applications'
import Deployments from './pages/Deployments'
import Documents from './pages/Documents'
import Brokers from './pages/Brokers'
import Finance from './pages/Finance'
import Expenses from './pages/Expenses'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import Tutorials from './pages/Tutorials'
import {PAGE_PERMISSIONS} from './permissions'
import {NoAccess,NotFound,Splash} from './pages/Status'

const NAV=[['Overview',[['dashboard','Dashboard',LayoutDashboard]]],['Recruitment',[['jobs','Job Opportunities',Briefcase],['employers','Foreign Employers',Building2],['candidates','Candidates',Users],['applications','Applications & Matching',GitMerge],['deployments','Deployments',Plane]]],['Operations',[['documents','Documents',FileText],['brokers','Brokers & Referrals',Share2],['finance','Finance & Payments',Wallet],['expenses','Expenses & Commissions',Receipt]]],['Management',[['reports','Reports & Analytics',BarChart3],['users','Users & Permissions',ShieldCheck],['settings','Settings',SetI]]],['Help',[['tutorials','Help & Tutorials',BookOpen]]]]
const PAGES={dashboard:Dashboard,jobs:Jobs,employers:Employers,candidates:Candidates,applications:Applications,deployments:Deployments,documents:Documents,brokers:Brokers,finance:Finance,expenses:Expenses,reports:Reports,settings:Settings,users:Settings,tutorials:Tutorials}
const API_PAGES={...PAGES,profile:Profile}

// A sidebar item. Collapsed, it is icon-only, so the label becomes a tooltip.
function SideLink({href,label,Icon,active,collapsed,onClick}){
const link=<a href={href} title={label} aria-current={active?'page':undefined} onClick={onClick} className={cx('flex h-10 items-center gap-3 rounded-lg px-3 text-sm',active?'bg-white font-medium text-primary-700 shadow-sm ring-1 ring-slate-200/70 dark:bg-slate-800 dark:text-primary-300 dark:ring-slate-700':'text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800',collapsed?'justify-center':'mb-0.5')}><Icon size={18} className="shrink-0"/>{!collapsed&&<span className="truncate">{label}</span>}</a>
return collapsed?<Tooltip content={label} placement="bottom" display="block" className="mb-0.5">{link}</Tooltip>:link}

export default function App(){
const h=useHash(),[page='dashboard',id]=h.replace(/^#\/?/,'').split('/')
const {enabled,user,logout,can}=useAuth()
const [col,setCol]=useState(false),[mob,setMob]=useState(false),[q,setQ]=useState(''),[bell,setBell]=useState(false),[prof,setProf]=useState(false),[resetOpen,setResetOpen]=useState(false),[searchHits,setSearchHits]=useState([])

const effectivePage=enabled?(page||'dashboard'):page
const permission=enabled?PAGE_PERMISSIONS[effectivePage]:null
const denied=enabled&&effectivePage!=='profile'&&effectivePage!=='login'&&permission&&!can(permission)
const unknown=enabled&&effectivePage!=='login'&&effectivePage!=='profile'&&!API_PAGES[effectivePage]
const Page=enabled?(unknown?NotFound:denied?NoAccess:API_PAGES[effectivePage]||NotFound):(PAGES[page]||Dashboard)
const {warning,stay}=useIdleTimeout(enabled&&!!user&&!user?.must_change_password,logout)
useEffect(()=>{if(enabled&&user&&!user.must_change_password&&(page==='login'||page===''))go('dashboard')},[enabled,user,page])
const visibleNav=NAV.map(([group,items])=>[group,items.filter(([key])=>!enabled||!PAGE_PERMISSIONS[key]||can(PAGE_PERMISSIONS[key]))]).filter(([,items])=>items.length)
const activeKey=enabled?effectivePage:page
const displayName=enabled?user?.name||'Staff':"Amina Njoroge"
const displayRole=enabled?user?.role?.name||'Staff':'Administrator'
if(enabled&&effectivePage==='login')return <Splash/>
return <ErrorBoundary><Workspace effectivePage={effectivePage} page={page} id={id} Page={Page} col={col} setCol={setCol} mob={mob} setMob={setMob} q={q} setQ={setQ} bell={bell} setBell={setBell} prof={prof} setProf={setProf} resetOpen={resetOpen} setResetOpen={setResetOpen} searchHits={searchHits} setSearchHits={setSearchHits} visibleNav={visibleNav} activeKey={activeKey} displayName={displayName} displayRole={displayRole} enabled={enabled} can={can} logout={logout} warning={warning} stay={stay}/></ErrorBoundary>
}

function Workspace({effectivePage,page,id,Page,col,setCol,mob,setMob,q,setQ,bell,setBell,prof,setProf,resetOpen,setResetOpen,searchHits,setSearchHits,visibleNav,activeKey,displayName,displayRole,enabled,can,logout,warning,stay}){
const brand=useBranding()
const dbStore=useDB()
const store=dbStore || {}
const {db,reset,loading:dbLoading,error,refresh,markAllNotificationsRead,markNotificationRead,loadUnreadCount,loadSearch,toast}=store
const notifications=db?.notifications||[]
const [unread,setUnread]=useState(0)
const [hi,setHi]=useState(0),[searchOpen,setSearchOpen]=useState(false)
const searchBox=useRef(null)
// Demo mode keeps its always-visible dropdown; API mode closes on Escape or a
// click elsewhere, so it only shows while the box has focus.
const showHits=searchOpen&&searchHits.length>0
const notificationsSupported=!enabled||(db?.meta?.modules?.dashboard??true)
useEffect(()=>{if(db?.notifications)setUnread(db.notifications.filter(n=>!n.read).length)},[db?.notifications])
// The badge is polled every minute in API mode and only while the tab is
// visible, so a background tab never keeps asking for it. A count that was
// already in flight when the user marked something read must not put the old
// number back, so each tick is stamped and a stale answer is dropped.
const badgeEpoch=useRef(0)
useEffect(()=>{
  if(!enabled||!notificationsSupported||!loadUnreadCount)return
  const tick=()=>{if(document.visibilityState==='hidden')return
    const started=badgeEpoch.current
    loadUnreadCount().then(n=>{if(badgeEpoch.current===started)setUnread(n)}).catch(()=>{})}
  tick()
  const timer=window.setInterval(tick,60000)
  document.addEventListener('visibilitychange',tick)
  return()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',tick)}
},[enabled,notificationsSupported,loadUnreadCount])
// One click clears every notification the viewer can see; a failure has to be
// visible, never a silent no-op.
const markAllRead=async()=>{
  if(!markAllNotificationsRead){toast?.('Notifications are not available for your account.','err');return}
  badgeEpoch.current+=1
  try{await markAllNotificationsRead();setUnread(0)}
  catch(err){toast?.(err?.message||'Unable to update notifications.','err')}
}
const markOneRead=async n=>{
  if(n.read)return
  badgeEpoch.current+=1
  try{await markNotificationRead?.(n.id);setUnread(u=>Math.max(0,u-1))}
  catch(err){toast?.(err?.message||'Unable to mark that notification as read.','err')}
}
// Outside a click on the search box closes its dropdown, so a stray click on
// the page never leaves results floating over the header.
useEffect(()=>{
  const close=e=>{if(searchBox.current&&!searchBox.current.contains(e.target))setSearchOpen(false)}
  document.addEventListener('mousedown',close)
  return()=>document.removeEventListener('mousedown',close)
},[enabled])
useEffect(()=>{
  const term=q.trim()
  if(term.length<2){setSearchHits([]);setHi(0);return}
  // API mode asks the server after a pause so typing a name sends one request,
  // not one per keystroke. Only categories this user may open come back.
  if(enabled){
    if(!loadSearch)return
    let alive=true
    const timer=window.setTimeout(()=>{
      const toHits=prefix=>rows=>(rows||[]).map(r=>[r.route,r.label,r.detail?prefix+' · '+r.detail:prefix])
      loadSearch(term).then(r=>{
        if(!alive)return
        setSearchHits([...toHits('Candidate')(r.candidates),...toHits('Job')(r.jobs),...toHits('Employer')(r.employers)])
        setHi(0)
      }).catch(()=>{if(alive)setSearchHits([])})
    },300)
    return()=>{alive=false;window.clearTimeout(timer)}
  }
  const term2=term.toLowerCase()
  const canSee=(collection)=>!enabled||(db?.meta?.modules?.[collection]??true)
  const hits=[
    ...(canSee('candidates')?(db?.candidates||[]).filter(c=>(c.name+c.phone+c.id+c.idNo).toLowerCase().includes(term2)).slice(0,4).map(c=>['candidates/'+c.id,c.name,'Candidate · '+c.occupation]):[]),
    ...(canSee('job_opportunities')?(db?.jobs||[]).filter(j=>j.title.toLowerCase().includes(term2)).slice(0,3).map(j=>['jobs/'+j.id,j.title,'Job · '+j.country]):[]),
    ...(canSee('employers')?(db?.employers||[]).filter(e=>e.name.toLowerCase().includes(term2)).slice(0,3).map(e=>['employers/'+e.id,e.name,'Employer · '+e.country]):[]),
  ]
  setSearchHits(hits)
},[q,db?.candidates,db?.jobs,db?.employers,db?.meta,enabled,loadSearch])
// A refresh after the first load keeps the shell on screen; only a workspace
// with no data at all waits on the (invisible) placeholder.
if(enabled&&dbLoading&&!db?.meta?.generatedAt)return <Splash/>
const Side=<aside className={cx('flex h-full flex-col border-r border-slate-200 bg-slate-50 no-print dark:border-slate-800 dark:bg-slate-900',col?'w-16':'w-64')}>
<div className={cx('flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 dark:border-slate-800',col?'justify-center px-2':'px-4')}><BrandMark/>{!col&&<div className="min-w-0 leading-tight"><div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{brand.shortName || brand.name}</div><div className="truncate text-xs text-slate-500 dark:text-slate-400">{brand.tagline}</div></div>}</div>
<nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">{visibleNav.map(([g,items])=><div key={g}>{!col&&<div className="mb-1.5 px-3 text-[11px] font-semibold uppercase text-slate-400 dark:text-slate-500">{g}</div>}{items.map(([k,l,I])=><SideLink key={k} href={'#/'+k} label={l} Icon={I} active={activeKey===k} collapsed={col} onClick={()=>setMob(false)}/>)}</div>)}</nav>
<Tooltip content={col?'Expand sidebar':'Collapse sidebar'} display="block"><button onClick={()=>setCol(!col)} aria-label={col?'Expand sidebar':'Collapse sidebar'} aria-expanded={!col} className="hidden h-11 w-full items-center justify-center gap-2 border-t border-slate-200 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 lg:flex">{col?<ChevronsRight size={16}/>:<><ChevronsLeft size={16}/>Collapse</>}</button></Tooltip></aside>
return <div className="app-shell flex bg-white dark:bg-slate-950 dark:text-slate-100">
<div className="hidden lg:block">{Side}</div>
{mob&&<div className="fixed inset-0 z-40 flex bg-slate-900/40 pt-[env(safe-area-inset-top)] dark:bg-slate-950/70 lg:hidden no-print" onClick={()=>setMob(false)}><div className="h-full shadow-xl" onClick={e=>e.stopPropagation()}>{Side}</div></div>}
<div className="flex min-w-0 flex-1 flex-col">
<header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)] no-print dark:border-slate-800 dark:bg-slate-900"><div className="flex h-14 items-center gap-3 px-4">
<Tooltip content="Open navigation"><button className="lg:hidden" aria-label="Open navigation" aria-expanded={mob} onClick={()=>setMob(true)}><Menu size={20}/></button></Tooltip>
<div className="relative min-w-0 flex-1 sm:max-w-md" ref={searchBox}><Search size={15} className="absolute left-3 top-2.5 text-slate-400 dark:text-slate-500"/><input value={q} onChange={e=>{setQ(e.target.value);setSearchOpen(true)}} onFocus={()=>setSearchOpen(true)} onKeyDown={e=>{
if(e.key==='Escape'){setSearchOpen(false);setQ('')}
else if(e.key==='ArrowDown'&&showHits){e.preventDefault();setHi(i=>(i+1)%searchHits.length)}
else if(e.key==='ArrowUp'&&showHits){e.preventDefault();setHi(i=>(i-1+searchHits.length)%searchHits.length)}
else if(e.key==='Enter'&&showHits&&searchHits[hi]){e.preventDefault();go(searchHits[hi][0]);setQ('');setSearchOpen(false)}
}} aria-label="Search candidates, jobs and employers" placeholder="Search candidates, jobs, employers…" className={cx(inp,'bg-slate-50 pl-9 focus:bg-white dark:focus:bg-slate-900')}/>
{showHits&&<div className="absolute left-0 right-0 top-11 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">{searchHits.map((r,i)=><button key={r[0]} onClick={()=>{go(r[0]);setQ('');setSearchOpen(false)}} className={cx('block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800',i===hi&&'bg-primary-50 dark:bg-primary-950/60')}><div className="font-medium">{r[1]}</div><div className="text-xs text-slate-500 dark:text-slate-400">{r[2]}</div></button>)}</div>}</div>
<div className="ml-auto flex shrink-0 items-center gap-1.5">
<div className="relative"><Tooltip content={unread>0?`Notifications, ${unread} unread`:'Notifications'}><button onClick={()=>{setBell(!bell);setProf(false)}} aria-label={unread>0?`Notifications, ${unread} unread`:'Notifications'} aria-expanded={bell} className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"><Bell size={18}/>{unread>0&&<span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">{unread}</span>}</button></Tooltip>
{bell&&<div className="absolute right-0 top-11 w-80 rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"><div className="flex justify-between border-b border-slate-100 px-4 py-2.5 text-sm font-semibold dark:border-slate-800">Notifications<button className="text-xs font-normal text-primary-700 dark:text-primary-300" onClick={markAllRead}>Mark all read</button></div><div className="max-h-80 overflow-y-auto">{notificationsSupported&&notifications.map(n=><button key={n.id} onClick={()=>{markOneRead(n);if(n.link){window.location.hash=n.link;setBell(false)}}} className={cx('block w-full border-b border-slate-50 px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800',!n.read&&'bg-primary-50/50 dark:bg-primary-950/40')}><div className={n.link?'text-primary-800 dark:text-primary-300':undefined}>{n.text}</div><div className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{n.at?fmtDate(n.at):''}{n.at&&n.link?' · ':''}{n.link?'View':''}</div></button>)}{!notificationsSupported&&<div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">Notifications are not available for your account.</div>}</div></div>}</div>
<div className="relative"><button onClick={()=>{setProf(!prof);setBell(false)}} aria-label="Account menu" aria-expanded={prof} className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-slate-100 dark:hover:bg-slate-800"><Avatar name={displayName}/><div className="hidden text-left leading-tight sm:block"><div className="text-sm font-medium">{displayName}</div><div className="text-[11px] text-slate-500 dark:text-slate-400">{displayRole}</div></div></button>
{prof&&<div className="absolute right-0 top-12 w-60 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
<div className="flex items-center gap-2.5 px-2 py-2">
<BrandMark size="sm"/>
<div className="min-w-0 leading-tight">
<div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{brand.name}</div>
<div className="truncate text-[11px] text-slate-500 dark:text-slate-400">{brand.tagline}</div>
</div>
</div>
<div className="my-1 border-t border-slate-100 dark:border-slate-800"/>
{enabled?<>
<button onClick={()=>{go('profile');setProf(false)}} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><UserRound size={15}/>Profile</button>
{(can('settings.view')||can('users.view'))&&<button onClick={()=>{go(can('users.view')?'users':'settings');setProf(false)}} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><SetI size={15}/>Settings</button>}
<button onClick={()=>{go('tutorials');setProf(false)}} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><BookOpen size={15}/>Help &amp; tutorials</button>
</>:<>
<button onClick={()=>{go('settings');setProf(false)}} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><SetI size={15}/>Settings</button>
<button onClick={()=>{go('tutorials');setProf(false)}} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"><BookOpen size={15}/>Help &amp; tutorials</button>
</>}
<div className="my-1 border-t border-slate-100 dark:border-slate-800"/>
<ThemeMenu/>
<div className="my-1 border-t border-slate-100 dark:border-slate-800"/>
{enabled
?<button onClick={()=>{setProf(false);logout()}} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"><LogOut size={15}/>Log out</button>
:<button onClick={()=>{setResetOpen(true);setProf(false)}} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"><RotateCcw size={15}/>Reset demo data</button>}
</div>}</div></div></div></header>
<main className="flex-1 overflow-y-auto p-4 lg:p-6 dark:bg-slate-950" onClick={()=>{setBell(false);setProf(false)}}><div className="mx-auto max-w-[1400px]">
{enabled&&error&&<div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"><span>{error}</span><Btn v="outline" onClick={refresh}>Retry</Btn></div>}
<ErrorBoundary><Page id={id} route={enabled?effectivePage:page}/></ErrorBoundary></div></main></div>
{resetOpen&&<Confirm msg="Reset all demo data to the original seed? This cannot be undone." onClose={()=>setResetOpen(false)} onYes={reset}/>}
{warning&&<Modal title="Session timeout" onClose={stay} footer={<><Btn v="outline" onClick={stay}>Stay signed in</Btn><Btn v="danger" icon={LogOut} onClick={logout}>Log out</Btn></>}><p className="text-sm text-slate-600 dark:text-slate-300">You have been inactive for a while. You will be signed out soon to protect your account.</p></Modal>}
</div>}
