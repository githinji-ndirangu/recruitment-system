import {Children, cloneElement, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState} from 'react'
import {createPortal} from 'react-dom'
import {HelpCircle} from 'lucide-react'

/**
 * A dependency-free tooltip. The bubble is rendered in a portal on <body>, so a
 * table, the Kanban board or a modal never clips it, and it is placed after the
 * trigger is measured: it flips above/below and shifts sideways to stay in the
 * viewport.
 *
 * Opens on hover after a short delay and on keyboard focus. Closes on mouse
 * leave, blur, Escape and a tap elsewhere. Escape is captured before other
 * document listeners, so dismissing a tooltip inside a modal does not also
 * close the modal.
 *
 * `content` accepts a plain string, JSX, or {title, text, list} for rich copy.
 */

const GAP = 8
const EDGE = 8

const cx = (...parts) => parts.filter(Boolean).join(' ')

function TipBody({content}) {
  if (content === null || content === undefined || content === false) return null
  if (typeof content === 'string' || typeof content === 'number') return <p>{content}</p>
  if (Array.isArray(content)) {
    return <ul className="list-disc space-y-0.5 pl-4">{content.map((item, index) => <li key={index}>{item}</li>)}</ul>
  }
  if (isValidElement(content)) return content

  const {title, text, list} = content

  return (
    <>
      {title && <p className="font-semibold">{title}</p>}
      {text && <p>{text}</p>}
      {Array.isArray(list) && list.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          {list.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
      )}
    </>
  )
}

export function Tooltip({
  content,
  children,
  placement = 'top',
  delay = 130,
  className = '',
  display = 'inline-flex',
  focusable = false,
  disabled = false,
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const trigger = useRef(null)
  const tip = useRef(null)
  const timer = useRef(null)
  const touchAt = useRef(0)

  const clear = useCallback(() => {
    if (timer.current) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  const hide = useCallback(() => {
    clear()
    setOpen(false)
    setPos(null)
  }, [clear])

  const show = useCallback((wait = delay) => {
    if (disabled || !content) return
    clear()
    if (wait <= 0) setOpen(true)
    else timer.current = window.setTimeout(() => setOpen(true), wait)
  }, [clear, content, delay, disabled])

  useEffect(() => () => clear(), [clear])

  // Escape closes the bubble first; a pointerdown anywhere else also closes it.
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      event.preventDefault()
      hide()
    }
    const onDown = (event) => {
      if (trigger.current?.contains(event.target)) return
      if (tip.current?.contains(event.target)) return
      hide()
    }
    document.addEventListener('keydown', onKey, true)
    document.addEventListener('pointerdown', onDown, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('pointerdown', onDown, true)
    }
  }, [hide, open])

  useLayoutEffect(() => {
    if (!open) return undefined
    const place = () => {
      const anchor = trigger.current
      const bubble = tip.current
      if (!anchor || !bubble) return
      const rect = anchor.getBoundingClientRect()
      const width = bubble.offsetWidth
      const height = bubble.offsetHeight
      const vw = document.documentElement.clientWidth
      const vh = document.documentElement.clientHeight
      let side = placement === 'bottom' ? 'bottom' : 'top'

      if (side === 'top' && rect.top - height - GAP < EDGE) side = 'bottom'
      else if (side === 'bottom' && rect.bottom + height + GAP > vh - EDGE) side = 'top'
      if (side === 'bottom' && rect.bottom + height + GAP > vh - EDGE) side = 'top'
      if (side === 'top' && rect.top - height - GAP < EDGE) side = 'bottom'

      const top = side === 'top' ? rect.top - height - GAP : rect.bottom + GAP
      const centred = rect.left + rect.width / 2 - width / 2
      const left = Math.min(Math.max(EDGE, centred), Math.max(EDGE, vw - width - EDGE))

      setPos({top: Math.max(EDGE, top), left, side})
    }

    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [content, open, placement])

  const child = Children.count(children) === 1 && isValidElement(children) ? children : null
  const describedBy = open ? id : undefined
  // While the bubble is open, the trigger itself carries aria-describedby, so a
  // screen reader announces the explanation on the focused button. When closed
  // the tree is left exactly as the caller wrote it.
  const triggerNode = child && !focusable && describedBy
    ? cloneElement(child, {
        'aria-describedby': [child.props['aria-describedby'], describedBy].filter(Boolean).join(' '),
      })
    : children

  return (
    <>
      <span
        ref={trigger}
        className={cx(display, className)}
        tabIndex={focusable ? 0 : undefined}
        aria-describedby={focusable ? describedBy : undefined}
        onMouseEnter={() => {
          if (Date.now() - touchAt.current > 600) show()
        }}
        onMouseLeave={hide}
        onFocus={() => show(0)}
        onBlur={hide}
        onPointerDown={(event) => {
          if (event.pointerType !== 'touch') return
          touchAt.current = Date.now()
          if (open) hide()
          else show(0)
        }}
      >
        {triggerNode}
      </span>
      {open && content && createPortal(
        <div
          ref={tip}
          role="tooltip"
          id={id}
          style={{top: pos?.top ?? 0, left: pos?.left ?? 0, maxWidth: `min(20rem, calc(100vw - ${EDGE * 2}px))`, visibility: pos ? 'visible' : 'hidden'}}
          className="pointer-events-none fixed z-[200] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-left text-xs leading-relaxed text-slate-100 shadow-xl transition-opacity duration-100 motion-reduce:transition-none dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/40"
        >
          <TipBody content={content}/>
        </div>,
        document.body,
      )}
    </>
  )
}

/**
 * The small "?" affordance used beside labels and column headers. It shares the
 * tooltip bubble above, so the copy lives in helpText.js and nowhere else.
 */
export function HelpTip({text, label, placement = 'top', className = ''}) {
  const name = label || (typeof text === 'string' ? text : text?.title) || 'this field'

  return (
    <Tooltip content={text} placement={placement}>
      <button
        type="button"
        aria-label={`Help: ${name}`}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
        }}
        className={cx(
          'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:text-slate-500 dark:hover:text-slate-200 dark:focus-visible:ring-primary-400',
          className,
        )}
      >
        <HelpCircle size={14} aria-hidden="true"/>
      </button>
    </Tooltip>
  )
}
