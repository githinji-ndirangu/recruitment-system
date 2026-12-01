// Provider composition lives in its own module so the provider stack has a
// single, acyclic import edge: auth and store are imported here only.
import {AuthProvider} from './auth'
import {DBProvider} from './store'

export function AppProviders({children}) {
  return (
    <AuthProvider>
      <DBProvider>{children}</DBProvider>
    </AuthProvider>
  )
}
