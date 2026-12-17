import {useEffect, useState} from 'react'

/**
 * True while the viewport matches the query. Charts cannot swap layout with CSS,
 * so the dashboard asks this instead of rendering two charts at once.
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : true,
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined

    const media = window.matchMedia(query)
    const change = (event) => setMatches(event.matches)
    setMatches(media.matches)

    if (media.addEventListener) media.addEventListener('change', change)
    else media.addListener(change)

    return () => {
      if (media.removeEventListener) media.removeEventListener('change', change)
      else media.removeListener(change)
    }
  }, [query])

  return matches
}

/** Phones get the horizontal chart layouts. */
export const useIsNarrow = () => !useMediaQuery('(min-width: 640px)')
