import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, BookOpen, Clapperboard, CreditCard, LayoutDashboard, LogOut, Menu, Moon, Settings, Sun, Users } from 'lucide-react'
import { api, adminLogin, adminLogout, getSession, type User } from './api'
import { resources } from './fields'
import { Detail, List } from './Catalog'
import Dashboard from './Dashboard'
import { Members, Payments } from './Business'
import Preferences from './Settings'
import { message, usePreference } from './ui'
import './admin.css'

const pages = [
  { key: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, group: 'Pilotage' },
  { key: 'members', label: 'Membres', icon: Users, group: 'Pilotage' },
  { key: 'payments', label: 'Paiements', icon: CreditCard, group: 'Pilotage' },
  { key: 'series', label: 'Séries', icon: Clapperboard, group: 'Contenu' },
  { key: 'episodes', label: 'Épisodes', icon: Clapperboard, group: 'Contenu' },
  { key: 'books', label: 'Histoires', icon: BookOpen, group: 'Contenu' },
  { key: 'chapters', label: 'Chapitres', icon: BookOpen, group: 'Contenu' },
  { key: 'settings', label: 'Paramètres', icon: Settings, group: 'Compte' },
]

function parseRoute() {
  const [path, query = ''] = window.location.hash.replace(/^#\/?/, '').split('?')
  const parts = path.split('/').filter(Boolean)
  const section = parts[0] === 'admin' ? parts : ['admin', ...parts]
  const resource = resources[section[1]] ? section[1] : pages.some(p => p.key === section[1]) ? section[1] : 'dashboard'
  return { resource, id: resources[resource] ? section[2] || '' : '', isNew: section[2] === 'new', query }
}

const route = () => {
  const r = parseRoute()
  if (r.isNew) return `#/admin/${r.resource}/new`
  if (r.id) return `#/admin/${r.resource}/${r.id}`
  return `#/admin/${r.resource}${r.query ? `?${r.query}` : ''}`
}

export default function Admin() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [draft, setDraft] = useState(parseRoute)
  const [view, setView] = useState(parseRoute)
  const [menu, setMenu] = useState(false)
  const [theme, setTheme] = usePreference('jotaay-admin-theme', window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  const [motion, setMotion] = usePreference('jotaay-admin-motion', window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on')

  useEffect(() => { getSession().then(d => setUser(d.user)).finally(() => setReady(true)) }, [])
  useEffect(() => {
    const sync = () => { const next = parseRoute(); setDraft(next); setView(next); setMenu(false) }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (!resources[view.resource]) return
    const timer = setTimeout(() => { if (route() !== `#/admin/${view.resource}${view.query ? `?${view.query}` : ''}`) window.location.hash = `#/admin/${view.resource}${view.query ? `?${view.query}` : ''}` }, 220)
    return () => clearTimeout(timer)
  }, [view.resource, view.query])

  const nav = pages.filter(p => !resources[p.key] || user?.isStaff)
  const can = (_resource: string, _action: string) => Boolean(user?.isStaff)
  const go = (resource: string, id = '', query = '') => { window.location.hash = id ? `#/admin/${resource}/${id}` : `#/admin/${resource}${query ? `?${query}` : ''}` }

  if (!ready) return <div className="adm adm-shell" data-theme={theme}><div className="adm-main"><p className="adm-muted" style={{ padding: 24 }}>Chargement.</p></div></div>
  if (!user) return <Login onLogin={setUser} theme={theme} />

  const page = nav.find(p => p.key === view.resource) ?? nav[0]
  const isDetail = !!resources[view.resource] && (!!view.id || view.isNew)

  return (
    <div className={`adm adm-shell${menu ? ' open' : ''}`} data-theme={theme} data-motion={motion}>
      <aside className="adm-nav">
        <div className="adm-brand"><span className="adm-mark">J</span><div><p>JOTAAY</p><small>Studio</small></div></div>
        <nav>
          {(['Pilotage', 'Contenu', 'Compte'] as const).map(group => <div key={group}>
            <h4>{group}</h4>
            {nav.filter(item => item.group === group).map(item => (
              <button key={item.key} className={page.key === item.key ? 'active' : ''} aria-current={page.key === item.key ? 'page' : undefined} onClick={() => go(item.key)}>
                <item.icon size={17} aria-hidden="true" /><span>{item.label}</span>
              </button>
            ))}
          </div>)}
        </nav>
        <div className="adm-nav-foot">
          <a href="#/">Voir le site</a>
          <small className="adm-muted">{(user as any).name || (user as any).fullName || user.username || (user as any).email}</small>
        </div>
      </aside>

      <div>
        <header className="adm-top">
          <button className="adm-icon adm-burger" aria-label="Menu" onClick={() => setMenu(v => !v)}><Menu size={18} aria-hidden="true" /></button>
          <div className="adm-crumb">{isDetail ? `${page.label}` : page.label}</div>
          <button className="adm-icon" aria-label={theme === 'dark' ? 'Thème clair' : 'Thème sombre'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}</button>
          <button className="adm-btn adm-glass" onClick={async () => { await adminLogout().catch(() => {}); setUser(null) }}><LogOut size={15} aria-hidden="true" /> Déconnexion</button>
        </header>

        <main id="adm-main" className="adm-main">
          <div className="adm-head">
            <div>{isDetail && <button className="adm-glass" onClick={() => go(view.resource)}><ArrowLeft size={14} aria-hidden="true" /> Retour</button>}</div>
            <h2>{isDetail ? (view.isNew ? 'Nouveau' : 'Modifier') : page.label}</h2>
          </div>

          {view.resource === 'dashboard' && <Dashboard onNew={() => go('series', 'new')} onOpen={id => go('series', id)} />}
          {view.resource === 'members' && <Members />}
          {view.resource === 'payments' && <Payments />}
          {view.resource === 'settings' && <Preferences theme={theme} setTheme={setTheme} motion={motion} setMotion={setMotion} onProfile={name => setUser(u => u && ({ ...u, name } as any))} />}
          {resources[view.resource] && !isDetail && <List key={view.resource} resource={view.resource} query={view.query} can={can} onOpen={id => go(view.resource, String(id))} onNew={() => go(view.resource, 'new')} />}
          {resources[view.resource] && isDetail && <Detail key={`${view.resource}-${view.id || 'new'}`} resource={view.resource} id={view.id} can={can} onBack={() => go(view.resource)} onOpen={id => go(view.resource, String(id))} />}
        </main>
      </div>
    </div>
  )
}

function Login({ onLogin, theme }: { onLogin: (user: User) => void; theme: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [slides, setSlides] = useState<{ image: string; title: string }[]>([])
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    fetch('/api/v1/dramas')
      .then(r => r.json())
      .then(d => {
        const items = (d.items || d || []).slice(0, 5).map((s: any) => ({ image: s.banner || s.image || s.poster, title: s.title }))
        setSlides(items.filter((s: any) => s.image))
      })
      .catch(() => {})
  }, [])
  useEffect(() => {
    if (slides.length < 2) return
    const timer = window.setInterval(() => setSlide(s => (s + 1) % slides.length), 5000)
    return () => window.clearInterval(timer)
  }, [slides.length])

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const d = await adminLogin(email, password)
      if (!d.user?.isStaff) { setError("Ce compte n'a pas accès à l'administration."); await adminLogout(); return }
      onLogin({ ...d.user, name: d.user.fullName || d.user.email, username: d.user.email })
    } catch (e) { setError(message(e)) } finally { setBusy(false) }
  }

  return <div className="adm adm-login-page" data-theme={theme}>
    <div className="adm-slides">
      {slides.map((s, i) => <div key={s.image + i} className={i === slide ? 'on' : ''} style={{ backgroundImage: `url("${s.image}")` }} />)}
      <div className="adm-slides-text"><h1>Des histoires<br />qui nous ressemblent.</h1><p>{slides[slide]?.title || 'JOTAAY Studio'}</p></div>
    </div>
    <form className="adm-login" onSubmit={submit}>
      <strong className="adm-brand"><span className="adm-mark">J</span><span>JOTAAY<small>Administration</small></span></strong>
      <h2>Bon retour</h2>
      <label>Email<input autoFocus required autoComplete="username" type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Mot de passe<input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button className="adm-primary" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
      <a href="#/">Retour au site</a>
    </form>
  </div>
}
