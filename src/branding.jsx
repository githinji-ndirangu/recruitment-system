/**
 * Company name and mark in one place. The defaults keep the current wording;
 * a deployment can override the name or tagline at build time with
 * VITE_BRAND_NAME / VITE_BRAND_TAGLINE, so no screen hardcodes them.
 *
 * Components import useBranding() for the text and <BrandMark /> for the square
 * badge. Keep this module dependency-free: it is rendered by the login screen
 * before any provider exists.
 */
const env = import.meta.env || {}

const clean = (value) => (typeof value === 'string' ? value.trim() : '')

export const BRAND = {
  name: clean(env.VITE_BRAND_NAME) || 'Safari Global',
  tagline: clean(env.VITE_BRAND_TAGLINE) || 'Recruitment Management System',
  workspace: 'International Recruitment Management System',
  emailDomain: 'safariglobal.co.ke',
}

export function useBranding() {
  return BRAND
}

const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

export const BRAND_INITIALS = initials(BRAND.name)

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-sm',
  lg: 'h-11 w-11 text-lg',
}

/** The square brand badge: initials on the primary accent. */
export function BrandMark({size = 'md', className = ''}) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-lg bg-primary-600 font-bold text-white ${SIZES[size] || SIZES.md} ${className}`}
    >
      {initials(BRAND.name)}
    </span>
  )
}
