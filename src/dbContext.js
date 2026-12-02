// The DB context lives in its own dependency-free module so the demo provider
// and the API provider publish to the same context, and pages never import a
// provider module just to read the store.
import {createContext, useContext} from 'react'

export const DBContext = createContext(null)

export function useDB() {
  return useContext(DBContext)
}
