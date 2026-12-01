import React from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App'
import {AuthProvider} from './auth'
import {DBProvider} from './store'

createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <DBProvider>
      <App />
    </DBProvider>
  </AuthProvider>,
)
