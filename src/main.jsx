import React from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App'
import {AuthProvider} from './auth'
import {DBProvider} from './store'
import {USE_API} from './config'
import {DebugPanel, RootErrorBoundary} from './components/DebugCapture'

const tree = (
  <AuthProvider>
    <DBProvider>
      <App />
    </DBProvider>
  </AuthProvider>
)

// TEMPORARY: API mode mounts a root error boundary plus a visible capture panel
// so a crash above <App /> is readable on screen. Demo mode is untouched.
createRoot(document.getElementById('root')).render(
  USE_API ? (
    <>
      <RootErrorBoundary>{tree}</RootErrorBoundary>
      <DebugPanel />
    </>
  ) : (
    tree
  ),
)
