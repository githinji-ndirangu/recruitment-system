import {useEffect, useMemo, useState} from 'react'
import {ArrowRight, BookOpen, ChevronDown, List, Printer, ThumbsDown, ThumbsUp} from 'lucide-react'
import {useAuth} from '../auth'
import {useBranding} from '../branding'
import {Btn, Card, PageHeader, SearchBox, Tooltip, cx, go} from '../ui'
import {PAGE_PERMISSIONS} from '../permissions'
import {TUTORIAL_GROUPS} from '../tutorials'

const FEEDBACK_KEY = 'irms.tutorials.feedback'

const readFeedback = () => {
  try {
    return JSON.parse(localStorage.getItem(FEEDBACK_KEY)) || {}
  } catch {
    return {}
  }
}

const writeFeedback = (value) => {
  try {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(value))
  } catch {
    // The choice still shows for this session.
  }
}

const blockText = (block) => {
  const parts = [block.title, block.text, block.label]
  if (Array.isArray(block.items)) {
    block.items.forEach((item) => {
      if (Array.isArray(item)) parts.push(...item)
      else parts.push(item)
    })
  }
  return parts.filter(Boolean).join(' ')
}

/** {company} is the only placeholder the tutorial copy uses. */
const brandText = (value, name) => (typeof value === 'string' ? value.replace(/\{company\}/g, name) : value)

const sectionText = (section, name = '') => brandText(`${section.title} ${section.blocks.map(blockText).join(' ')}`, name).toLowerCase()

function Callout({kind, children}) {
  const styles = kind === 'tip'
    ? 'border-primary-200 bg-primary-50 text-primary-800 dark:border-primary-800 dark:bg-primary-950/50 dark:text-primary-200'
    : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'

  return (
    <div className={cx('rounded-lg border px-3 py-2 text-sm', styles)}>
      <span className="font-semibold">{kind === 'tip' ? 'Tip · ' : 'Warning · '}</span>
      {children}
    </div>
  )
}

function Block({block, enabled, can, brandName}) {
  const t = (value) => brandText(value, brandName)

  if (block.t === 'p') return <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t(block.text)}</p>

  if (block.t === 'list') {
    return <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{block.items.map((item) => <li key={item}>{t(item)}</li>)}</ul>
  }

  if (block.t === 'steps') {
    return <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{block.items.map((item) => <li key={item}>{t(item)}</li>)}</ol>
  }

  if (block.t === 'tip' || block.t === 'warning') return <Callout kind={block.t}>{t(block.text)}</Callout>

  if (block.t === 'defs') {
    return (
      <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
        {block.items.map(([term, meaning]) => (
          <div key={term} className="py-2 first:pt-0 last:pb-0 sm:grid sm:grid-cols-[190px_1fr] sm:gap-3">
            <dt className="font-medium text-slate-900 dark:text-slate-100">{t(term)}</dt>
            <dd className="mt-0.5 text-slate-600 dark:text-slate-300 sm:mt-0">{t(meaning)}</dd>
          </div>
        ))}
      </dl>
    )
  }

  if (block.t === 'link') {
    const permission = PAGE_PERMISSIONS[block.page]
    if (enabled && permission && !can(permission)) return null
    return <Btn v="outline" onClick={() => go(block.page)}>{t(block.label)}<ArrowRight size={14}/></Btn>
  }

  return null
}

export default function Tutorials({id}) {
  const {enabled, can} = useAuth()
  const brand = useBranding()
  const [q, setQ] = useState('')
  const [closed, setClosed] = useState({})
  const [tocOpen, setTocOpen] = useState(false)
  const [feedback, setFeedback] = useState(readFeedback)

  const allowed = (section) => !enabled || !section.permission || can(section.permission)

  const groups = useMemo(() => {
    const term = q.trim().toLowerCase()

    return TUTORIAL_GROUPS.map((group) => ({
      ...group,
      sections: group.sections.filter((section) => allowed(section) && (!term || sectionText(section, brand.name).includes(term))),
    })).filter((group) => group.sections.length > 0)
    // `allowed` reads the auth context, which is stable for a signed-in user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brand.name, can, enabled, q])

  const total = groups.reduce((count, group) => count + group.sections.length, 0)

  // A deep link such as #/tutorials/getting-started opens that section and
  // brings it into view, without a forced tour.
  useEffect(() => {
    if (!id) return undefined
    setClosed((current) => (current[id] ? {...current, [id]: false} : current))
    const timer = window.setTimeout(() => {
      document.getElementById(`tut-${id}`)?.scrollIntoView({block: 'start'})
    }, 80)
    return () => window.clearTimeout(timer)
  }, [id])

  const rate = (sectionId, value) => {
    const next = {...feedback, [sectionId]: value}
    setFeedback(next)
    writeFeedback(next)
  }

  return (
    <>
      <PageHeader title="Help & Tutorials" sub={`Guides, business rules and answers for the ${brand.name} workspace`}>
        <Btn v="outline" icon={Printer} onClick={() => window.print()} className="no-print">Print this page</Btn>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-[250px_1fr]">
        <div className="no-print">
          <button
            type="button"
            aria-expanded={tocOpen}
            aria-controls="tutorial-toc"
            onClick={() => setTocOpen((open) => !open)}
            className="mb-2 flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
          >
            <span className="flex items-center gap-2"><List size={15}/>Contents</span>
            <ChevronDown size={15} className={cx('transition motion-reduce:transition-none', tocOpen && 'rotate-180')}/>
          </button>

          <nav
            id="tutorial-toc"
            aria-label="Tutorial contents"
            className={cx('h-fit rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:block', tocOpen ? 'block' : 'hidden')}
          >
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100"><BookOpen size={15}/>Contents</div>
            <ul className="space-y-2">
              {groups.map((group) => (
                <li key={group.id}>
                  <a href={`#/tutorials/${group.sections[0].id}`} onClick={() => setTocOpen(false)} className="block text-xs font-semibold uppercase text-slate-500 hover:text-primary-700 dark:text-slate-400 dark:hover:text-primary-300">{group.title}</a>
                  <ul className="mt-1 space-y-0.5">
                    {group.sections.map((section) => (
                      <li key={section.id}>
                        <a href={`#/tutorials/${section.id}`} onClick={() => setTocOpen(false)} className="block rounded px-1 py-0.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-primary-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-primary-200">{section.title}</a>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            {!groups.length && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Nothing matches your search.</p>}
          </nav>
        </div>

        <div className="min-w-0 space-y-4">
          <Card className="no-print">
            <div className="flex flex-wrap items-center gap-2">
              <SearchBox value={q} onChange={setQ} placeholder="Search the guides"/>
              <span className="text-xs text-slate-500 dark:text-slate-400">{total} {total === 1 ? 'section' : 'sections'}{q.trim() ? ' match' : ''}</span>
              <div className="ml-auto flex flex-wrap gap-1.5">
                <Btn v="ghost" onClick={() => setClosed({})}>Expand all</Btn>
                <Btn v="ghost" onClick={() => setClosed(Object.fromEntries(TUTORIAL_GROUPS.flatMap((group) => group.sections).map((section) => [section.id, true])))}>Collapse all</Btn>
              </div>
            </div>
          </Card>

          {!groups.length && (
            <Card><p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">No section matches “{q.trim()}”. Try a shorter word, or browse the contents.</p></Card>
          )}

          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`tutorial-group-${group.id}`} className="space-y-3">
              <div>
                <h2 id={`tutorial-group-${group.id}`} className="text-base font-semibold text-slate-900 dark:text-slate-100">{brandText(group.title, brand.name)}</h2>
                <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{brandText(group.intro, brand.name)}</p>
              </div>

              {group.sections.map((section) => {
                const open = q.trim() ? true : !closed[section.id]
                const bodyId = `tut-body-${section.id}`
                const choice = feedback[section.id]

                return (
                  <article key={section.id} id={`tut-${section.id}`} className="scroll-mt-6 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={bodyId}
                        onClick={() => setClosed((current) => ({...current, [section.id]: open}))}
                        className="flex w-full items-center justify-between gap-3 rounded-t-xl px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-600 dark:text-slate-100 dark:hover:bg-slate-800/60 dark:focus-visible:ring-primary-400"
                      >
                        {brandText(section.title, brand.name)}
                        <ChevronDown size={16} className={cx('shrink-0 transition motion-reduce:transition-none', open && 'rotate-180')}/>
                      </button>
                    </h3>
                    <div id={bodyId} hidden={!open} className="print-expand space-y-3 border-t border-slate-100 px-4 py-4 dark:border-slate-800">
                      {section.blocks.map((block, index) => <Block key={index} block={block} enabled={enabled} can={can} brandName={brand.name}/>)}

                      <div className="no-print flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <span>Was this helpful?</span>
                        {[['up', 'Yes', ThumbsUp], ['down', 'No', ThumbsDown]].map(([value, label, Icon]) => (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={choice === value}
                            onClick={() => rate(section.id, value)}
                            className={cx('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium transition', choice === value ? 'border-primary-600 bg-primary-50 text-primary-800 dark:border-primary-500 dark:bg-primary-950 dark:text-primary-200' : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800')}
                          >
                            <Icon size={12}/>{label}
                          </button>
                        ))}
                        {choice && <span className="text-primary-700 dark:text-primary-300">Thanks — saved on this device.</span>}
                      </div>
                    </div>
                  </article>
                )
              })}
            </section>
          ))}

          <Card className="no-print">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <BookOpen size={15} className="text-primary-700 dark:text-primary-300"/>
              Still stuck? Ask an administrator, or check the tooltip on the figure you are looking at.
              <Tooltip content="Every tooltip and HelpTip on this page comes from the same help text as the one in the app.">
                <span className="cursor-help text-xs text-slate-500 underline decoration-dotted dark:text-slate-400">About this help</span>
              </Tooltip>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
