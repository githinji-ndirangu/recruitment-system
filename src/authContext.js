// The auth context lives in its own dependency-free module so consumers
// (store) and the provider (auth) always share the exact same object,
// regardless of bundler module ordering or HMR state.
import {createContext} from 'react'

export const AuthContext = createContext(null)
