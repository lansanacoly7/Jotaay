import React, { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { loadCatalog } from './data'
import './styles.css'

const root = createRoot(document.getElementById('root')!)
const message = (text: string) => root.render(<p role="status" style={{ padding: 32, color: '#fff' }}>{text}</p>)
const isAdmin = () => /^#\/?admin(\/|$)/.test(window.location.hash)
const inAdmin = isAdmin()

// Passer du site à l'administration (ou l'inverse) recharge la page : le site reprend ainsi le catalogue à jour.
window.addEventListener('hashchange', () => { if (isAdmin() !== inAdmin) window.location.reload() })

if (inAdmin) {
  const Admin = lazy(() => import('./admin/Admin'))
  root.render(<React.StrictMode><Suspense fallback={null}><Admin /></Suspense></React.StrictMode>)
} else {
  message('Chargement…')
  loadCatalog()
    .then(() => root.render(<React.StrictMode><App /></React.StrictMode>))
    .catch(error => { console.error(error); message('Le catalogue est indisponible pour le moment. Réessayez plus tard.') })
}
