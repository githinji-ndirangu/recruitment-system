import React from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App'
import {AuthProvider} from './auth'
import {DBProvider} from './store'
import ErrorBoundary from './components/ErrorBoundary'

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <AuthProvider>
      <DBProvider>
        <App />
      </DBProvider>
    </AuthProvider>
  </ErrorBoundary>,
)
