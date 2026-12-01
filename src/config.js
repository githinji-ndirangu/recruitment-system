// Build-time configuration only. Keep this module dependency-free: `api.js`
// imports it, and `store.jsx` imports `api.js`, so a back-import from here
// would create a cycle that breaks provider initialisation.
const FLAG = import.meta.env.VITE_USE_API
const RAW_URL = import.meta.env.VITE_API_URL

export const USE_API = FLAG === undefined || FLAG === null || FLAG === false ? false : String(FLAG) === 'true'

export const API_URL = RAW_URL === undefined || RAW_URL === null || RAW_URL === false ? 'http://localhost:8000' : String(RAW_URL)
