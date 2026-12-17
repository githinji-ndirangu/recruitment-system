import {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react'
import {API_URL, USE_API} from './config'

/**
 * The company's own identity, loaded once near the top of the tree so the login
 * screen, the shell and every print view agree.
 *
 * API mode reads the public /api/branding payload (five keys, no auth needed);
 * demo mode reads the same fields from the local settings object. Both fall back
 * to DEFAULT_BRAND when anything is missing or the request fails, because a
 * branding problem must never stop somebody signing in.
 */
export const DEFAULT_BRAND = Object.freeze({
  name: 'Safari Global',
  shortName: '',
  tagline: 'Recruitment Management System',
  logoUrl: '',
})

const DEMO_KEY = 'irms.v1'
const BASE = (API_URL || '').replace(/\/$/, '')
const SETTINGS_EVENT = 'irms:branding'

const text = (value) => (typeof value === 'string' ? value.trim() : '')

const normalise = (input = {}) => ({
  name: text(input.name) || DEFAULT_BRAND.name,
  shortName: text(input.shortName),
  tagline: text(input.tagline) || DEFAULT_BRAND.tagline,
  logoUrl: text(input.logoUrl),
})

/** The public /api/branding payload, shaped for the UI. */
export function brandingFromPayload(payload) {
  const version = text(payload?.logoVersion)
  const logoUrl = payload?.hasLogo
    ? `${BASE}/api/branding/logo${version ? `?v=${encodeURIComponent(version)}` : ''}`
    : ''

  return normalise({
    name: payload?.name,
    shortName: payload?.shortName,
    tagline: payload?.tagline,
    logoUrl,
  })
}

/** Demo mode keeps the same field names plus a data URL for the logo. */
export function brandingFromSettings(settings) {
  const stored = settings?.branding || {}

  return normalise({
    name: stored.company_name,
    shortName: stored.company_short_name,
    tagline: stored.company_tagline,
    logoUrl: stored.logo,
  })
}

function readDemoBranding() {
  try {
    const raw = localStorage.getItem(DEMO_KEY)
    return raw ? brandingFromSettings(JSON.parse(raw)?.settings) : {...DEFAULT_BRAND}
  } catch {
    return {...DEFAULT_BRAND}
  }
}

async function readApiBranding() {
  const response = await fetch(`${BASE}/api/branding`, {
    credentials: 'include',
    headers: {Accept: 'application/json'},
  })

  if (!response.ok) throw new Error(`Branding request failed (${response.status}).`)

  return brandingFromPayload(await response.json())
}

export const BrandingContext = createContext(null)

export function BrandingProvider({children}) {
  const [brand, setBrand] = useState(() => (USE_API ? {...DEFAULT_BRAND} : readDemoBranding()))
  // Demo mode knows the company name synchronously; API mode learns it from
  // /api/branding. Screens that print the name wait for `ready` instead of
  // flashing the default and swapping it a moment later. Nothing is ever
  // blocked behind this flag: the login form renders either way.
  const [ready, setReady] = useState(!USE_API)

  const refresh = useCallback(async () => {
    if (!USE_API) {
      setBrand(readDemoBranding())
      setReady(true)
      return
    }

    try {
      setBrand(await readApiBranding())
    } catch {
      // The defaults stay on screen; the next successful sign-in retries.
    } finally {
      // A failed request still ends the wait, so the defaults are printed.
      setReady(true)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Demo mode: the local store announces a settings change (including a reset),
  // and another tab can change it too.
  useEffect(() => {
    if (USE_API) return undefined

    const sync = () => setBrand(readDemoBranding())
    window.addEventListener(SETTINGS_EVENT, sync)
    window.addEventListener('storage', sync)

    return () => {
      window.removeEventListener(SETTINGS_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  // The browser tab follows the company name once branding is known.
  useEffect(() => {
    document.title = `${brand.name} · Recruitment`
  }, [brand.name])

  /** Optimistic update after a save, so the shell changes without a reload. */
  const apply = useCallback((next) => {
    setBrand((current) => normalise({...current, ...next}))
  }, [])

  const value = useMemo(() => ({...brand, ready, apply, refresh}), [brand, ready, apply, refresh])

  return <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>
}

const FALLBACK = {
  ...DEFAULT_BRAND,
  ready: true,
  apply: () => {},
  refresh: async () => {},
}

/**
 * name, shortName, tagline, logoUrl and ready. Components outside the provider
 * (an early error screen) still get the defaults instead of crashing.
 */
export function useBranding() {
  return useContext(BrandingContext) || FALLBACK
}

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-11 w-11 text-lg',
  xl: 'h-16 w-16 text-xl',
}

/**
 * The company mark: the uploaded logo inside a rounded square, or the first
 * letter of the name when there is none. `brand` overrides the context, which
 * the Settings live preview uses for unsaved edits.
 */
export function BrandMark({size = 'md', className = '', brand: preview}) {
  const current = useBranding()
  const brand = preview || current
  const name = text(brand?.name) || DEFAULT_BRAND.name
  const letter = name.charAt(0).toUpperCase() || '?'
  const logoUrl = text(brand?.logoUrl)

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 ${SIZES[size] || SIZES.md} ${className}`}
    >
      {logoUrl ? (
        <img src={logoUrl} alt={name} className="h-full w-full object-contain p-1" />
      ) : (
        <span
          role="img"
          aria-label={name}
          className="flex h-full w-full items-center justify-center rounded-md bg-primary-600 font-bold text-white"
        >
          {letter}
        </span>
      )}
    </span>
  )
}
