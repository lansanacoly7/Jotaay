import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Award, BookOpen, Clapperboard, CreditCard, LayoutDashboard, LogOut, Menu, Moon, Settings, Sun, Tags, Users } from 'lucide-react'
import { api, type Row, type User } from './api'
import { resources } from './fields'
import { Detail, List } from './Catalog'
import Dashboard from './Dashboard'
import { Members, Payments } from './Business'
import Preferences from './Settings'
import { message, usePreference } from './ui'
import './admin.css'

const pages = [
  { key: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, group: 'Pilotage' },
  { key: 'members', label: 'Abonnés', icon: Users, group: 'Pilotage', business: 'member' },
  { key: 'payments', label: 'Paiements', icon: CreditCard, group: 'Pilotage', business: 'payment' },
  { key: 'series', label: 'Séries', icon: Clapperboard, group: 'Contenu' },
  { key: 'books', label: 'Livres', icon: BookOpen, group: 'Contenu' },
  { key: 'categories', label: 'Catégories', icon: Tags, group: 'Contenu' },
  { key: 'badges', label: 'Badges', icon: Award, group: 'Contenu' },
  { key: 'settings', label: 'Paramètres', icon: Settings, group: 'Compte' },
]

// Adresses : #/admin/<page> puis /<id> ou /new
const parse = () => {
  const [, section, id] = window.location.hash.replace(/^#\/?/, '').split('/')
  return { section: pages.some(p => p.key === section) ? section : 'dashboard', id }
}
const go = (path: string) => { window.location.hash = `#/admin/${path}` }

export default function Admin() {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [route, setRoute] = useState(parse)
  const [failure, setFailure] = useState('')
  const [menu, setMenu] = useState(false)
  const [theme, setTheme] = usePreference('jotaay-admin-theme', 'dark')
  const [motion, setMotion] = usePreference('jotaay-admin-motion', 'on')
  const look = { 'data-theme': theme, 'data-motion': motion }

  useEffect(() => { api<{ user: User | null }>('session/').then(d => setUser(d.user)).catch(e => setFailure(message(e))) }, [])
  useEffect(() => { const listen = () => { setRoute(parse()); setMenu(false); window.scrollTo(0, 0) }; window.addEventListener('hashchange', listen); return () => window.removeEventListener('hashchange', listen) }, [])
  useEffect(() => { document.body.style.background = theme === 'light' ? '#f5f2ec' : '#0b0b0f' }, [theme])

  if (failure) return <div className="adm adm-center" {...look}><p className="adm-error">Le backend ne répond pas. {failure}</p></div>
  if (user === undefined) return <div className="adm adm-center" {...look}><span className="adm-loader" aria-label="Chargement" /></div>
  if (!user) return <div className="adm" {...look}><Login onLogin={setUser} /></div>

  const signOut = () => api('logout/', 'POST').then(() => setUser(null)).catch(e => setFailure(message(e)))
  const can = (resource: string, action: string) => user.permissions[resource]?.includes(action) ?? false
  const allowed = pages.filter(p => p.business ? user.business.includes(p.business) : resources[p.key] ? can(p.key, 'view') : true)
  const current = allowed.find(p => p.key === route.section)
  const name = user.name || user.username

  const content = () => {
    if (!current) return <p>Votre rôle ne donne pas accès à cette rubrique.</p>
    if (route.section === 'dashboard') return <Dashboard name={name} go={go} canAdd={can('series', 'add')} />
    if (route.section === 'members') return <Members />
    if (route.section === 'payments') return <Payments />
    if (route.section === 'settings') return <Preferences theme={theme} setTheme={setTheme} motion={motion} setMotion={setMotion} onProfile={full => setUser({ ...user, name: full })} />
    if (route.id) return <Detail section={route.section} id={route.id} can={can} go={go} />
    return <List resource={route.section} can={can} onOpen={(row: Row) => go(`${route.section}/${row.id}`)} onNew={() => go(`${route.section}/new`)} />
  }

  return <div className="adm adm-shell" {...look}>
    <aside className={`adm-nav ${menu ? 'is-open' : ''}`}>
      <strong className="adm-brand"><span className="adm-mark">J</span><span>JOTAAY<small>Administration</small></span></strong>
      {['Pilotage', 'Contenu', 'Compte'].map(group => <nav key={group} aria-label={group}><h4>{group}</h4>
        {allowed.filter(p => p.group === group).map(p => <button key={p.key} className={route.section === p.key ? 'active' : ''} onClick={() => go(p.key)}><p.icon size={17} />{p.label}</button>)}
      </nav>)}
      <div className="adm-nav-foot"><a href="#/"><ArrowLeft size={15} /> Voir le site</a><button onClick={signOut}><LogOut size={15} /> Se déconnecter</button></div>
    </aside>
    <div className="adm-body">
      <header className="adm-top">
        <button className="adm-icon adm-burger" onClick={() => setMenu(!menu)} aria-label="Menu"><Menu size={18} /></button>
        <span className="adm-crumb">{current?.label}</span>
        <button className="adm-icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button className="adm-user" onClick={() => go('settings')}><span className="adm-avatar">{name[0].toUpperCase()}</span>{name}</button>
      </header>
      <main className="adm-main" key={`${route.section}-${route.id ?? ''}`}>{content()}</main>
    </div>
  </div>
}

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [slides, setSlides] = useState<{ image: string; title: string }[]>([])
  const [slide, setSlide] = useState(0)
  useEffect(() => { fetch('/api/catalog/').then(r => r.json()).then(d => setSlides(d.series.slice(0, 5).map((s: any) => ({ image: s.banner, title: s.title })))).catch(() => {}) }, [])
  useEffect(() => { if (slides.length < 2) return; const timer = window.setInterval(() => setSlide(s => (s + 1) % slides.length), 5000); return () => window.clearInterval(timer) }, [slides.length])

  const submit = (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('')
    api<{ user: User }>('login/', 'POST', { username, password }).then(d => onLogin(d.user)).catch(e => { setError(message(e)); setBusy(false) })
  }
  return <div className="adm-login-page">
    <div className="adm-slides">
      {slides.map((s, i) => <div key={s.image} className={i === slide ? 'on' : ''} style={{ backgroundImage: `url("${s.image}")` }} />)}
      <div className="adm-slides-text"><h1>Des histoires<br />qui nous ressemblent.</h1><p>{slides[slide]?.title}</p></div>
    </div>
    <form className="adm-login" onSubmit={submit}>
      <strong className="adm-brand"><span className="adm-mark">J</span><span>JOTAAY<small>Administration</small></span></strong>
      <h2>Bon retour</h2>
      <label>Identifiant<input autoFocus required autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} /></label>
      <label>Mot de passe<input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button className="adm-primary" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
      <a href="#/">Retour au site</a>
    </form>
  </div>
}
