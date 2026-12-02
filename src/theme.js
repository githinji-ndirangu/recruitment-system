import {createContext, useContext} from 'react'

export const THEME_KEY = 'irms.theme'
export const THEMES = ['light', 'dark', 'system']
export const DEFAULT_THEME = 'system'

export const isTheme = (value) => THEMES.includes(value)

/** Reads the local choice. Storage failures (private mode) fall back to system. */
export function readTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    return isTheme(stored) ? stored : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

export function storeTheme(value) {
  try {
    if (isTheme(value)) localStorage.setItem(THEME_KEY, value)
  } catch {
    // The choice still applies for this session.
  }
}

export const systemPrefersDark = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches

/** Turns a preference into the theme that is actually painted. */
export const resolveTheme = (preference) =>
  preference === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : preference

/**
 * Paints the resolved theme on <html> and tells the browser which native
 * controls and scrollbars to render.
 */
export function applyTheme(resolved) {
  if (typeof document === 'undefined') return
  const dark = resolved === 'dark'
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

export const ThemeContext = createContext(null)

/**
 * The provider publishes the preference and a setter. The fallback keeps a
 * stray render (an error screen above the provider) from crashing.
 */
export function useTheme() {
  const context = useContext(ThemeContext)
  if (context) return context

  const dark =
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  return {
    preference: DEFAULT_THEME,
    resolved: dark ? 'dark' : 'light',
    isDark: dark,
    setTheme: async () => ({ok: false, error: null}),
  }
}

/**
 * Chart colours for Recharts. The dark series sit at the 300/400 level so
 * every line, bar and legend label keeps its contrast on slate-900.
 */
export function chartTheme(dark) {
  if (dark) {
    return {
      series: ['#2dd4bf', '#38bdf8', '#fbbf24', '#a78bfa', '#fb7185', '#94a3b8'],
      grid: '#1e293b',
      axis: '#334155',
      ticks: '#94a3b8',
      surface: '#0f172a',
      cursor: 'rgba(148, 163, 184, 0.14)',
      tooltip: {
        backgroundColor: '#0f172a',
        border: '1px solid #334155',
        borderRadius: 8,
        color: '#f1f5f9',
        fontSize: 12,
      },
      tooltipLabel: '#f1f5f9',
      legend: '#cbd5e1',
    }
  }

  return {
    series: ['#0f766e', '#0ea5e9', '#f59e0b', '#8b5cf6', '#ef4444', '#64748b'],
    grid: '#e2e8f0',
    axis: '#e2e8f0',
    ticks: '#475569',
    surface: '#ffffff',
    cursor: 'rgba(15, 23, 42, 0.04)',
    tooltip: {
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: 8,
      color: '#0f172a',
      fontSize: 12,
    },
    tooltipLabel: '#0f172a',
    legend: '#475569',
  }
}
