import App from './App'
import {useAuth} from './auth'
import {USE_API} from './config'
import {LocalDBProvider} from './store'
import {ApiDBProvider} from './ApiDBProvider'
import Login from './pages/Login'
import ChangePassword from './pages/ChangePassword'
import {Splash} from './pages/Status'

/**
 * The single decision point between the demo store and the API store. Both
 * providers expose the same useDB() contract; nothing below this file knows
 * which one is mounted, and neither mode mounts the other's provider.
 */
export default function Root(){
const {loading,user}=useAuth()
if(!USE_API)return <LocalDBProvider><App/></LocalDBProvider>
if(loading)return <Splash/>
if(!user)return <Login/>
if(user.must_change_password)return <ChangePassword/>
return <ApiDBProvider><App/></ApiDBProvider>}
