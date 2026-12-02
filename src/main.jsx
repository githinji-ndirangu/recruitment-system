import React from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import Root from './Root'
import {AuthProvider} from './auth'
import {ThemeProvider} from './ThemeProvider'
import ErrorBoundary from './components/ErrorBoundary'

createRoot(document.getElementById('root')).render(
  <ErrorBoundary>
    <AuthProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </AuthProvider>
  </ErrorBoundary>,
)
