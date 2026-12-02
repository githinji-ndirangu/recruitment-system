import React from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import Root from './Root'
import {AuthProvider} from './auth'
import ErrorBoundary from './components/ErrorBoundary'

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <AuthProvider>
      <Root />
    </AuthProvider>
  </ErrorBoundary>,
)
