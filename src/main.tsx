import React, { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AuthProvider } from './lib/auth'
import './styles.css'

const root = createRoot(document.getElementById('root')!)
const isAdmin = () => /^#\/?admin(\/|$)/.test(window.location.hash)
const inAdmin = isAdmin()

// Switching between site and admin reloads so each app owns its own state.
window.addEventListener('hashchange', () => {
  if (isAdmin() !== inAdmin) window.location.reload()
})

if (inAdmin) {
  const Admin = lazy(() => import('./admin/Admin'))
  root.render(
    <React.StrictMode>
      <Suspense fallback={<p role="status" style={{ padding: 32, color: '#fff' }}>Chargement…</p>}>
        <Admin />
      </Suspense>
    </React.StrictMode>,
  )
} else {
  root.render(
    <React.StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </React.StrictMode>,
  )
}
