import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Coins,
  Home,
  Library,
  LogIn,
  LogOut,
  Menu,
  Play,
  Search,
  User,
  X,
} from 'lucide-react'
import { ARTWORK, type Drama, type Story } from '../data'
import type { Page } from '../types'
import { useAuth, getUserDisplayName, getUserInitials } from '../lib/auth'

export function JotaayLogo({ className = '' }: { className?: string }) {
  return (
    <img
      src="/images/jotaay-icon.png"
      alt="JOTAAY"
      className={`brand-icon-official ${className}`}
      width={40}
      height={42}
    />
  )
}

export function JotaaySplash({ visible }: { visible: boolean }) {
  if (!visible) return null
  return (
    <div className="jotaay-splash" aria-hidden="true">
      <img
        src="/images/jotaay-icon.png"
        alt="JOTAAY"
        className="jotaay-splash-icon"
      />
      <span className="jotaay-splash-title">JOTAAY</span>
      <div className="jotaay-splash-tagline">
        <span className="jotaay-splash-line" />
        <span>Des histoires qui nous ressemblent.</span>
        <span className="jotaay-splash-line" />
      </div>
    </div>
  )
}

export function Reveal({
  children,
  className = '',
  delay = 0,
  once = true,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  once?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          if (once) observer.disconnect()
        } else if (!once) {
          setVisible(false)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -90px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [once])

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={{ transitionDelay: delay ? `${delay}s` : undefined }}
    >
      {children}
    </div>
  )
}

export function DramaTitle({ drama }: { drama: Drama }) {
  return <>{drama.title}</>
}

export function Header({
  page,
  coins,
  hasPass,
  profileOpen,
  setProfileOpen,
  mobileMenuOpen,
  setMobileMenuOpen,
  onOpenSearch,
  onNotify,
  onOpenAuth,
  go,
}: {
  page: Page
  coins: number
  hasPass: boolean
  profileOpen: boolean
  setProfileOpen: (v: boolean) => void
  mobileMenuOpen: boolean
  setMobileMenuOpen: (v: boolean) => void
  onOpenSearch: () => void
  onNotify?: (msg: string) => void
  onOpenAuth: () => void
  go: (path: string) => void
}) {
  const [scrolled, setScrolled] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const displayName = getUserDisplayName(user) || 'Mon compte'
  const initials = getUserInitials(user)
  const avatarUrl = typeof user?.avatar === 'string' ? user.avatar : null

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`topbar ${scrolled ? 'is-scrolled' : ''} ${page === 'home' ? 'is-home' : ''}`}>
      <a
        className="brand"
        href="#/"
        onClick={(e) => {
          e.preventDefault()
          go('home')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        aria-label="Accueil JOTAAY"
      >
        <JotaayLogo />
        <span>JOTAAY</span>
      </a>

      <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Navigation principale">
        <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>
          Accueil
        </button>
        <button
          className={page === 'dramas' || page === 'drama' || page === 'episodes' || page === 'watch' ? 'active' : ''}
          onClick={() => go('dramas')}
        >
          Séries
        </button>
        <button
          className={page === 'stories' || page === 'story' || page === 'read' ? 'active' : ''}
          onClick={() => go('stories')}
        >
          Histoires
        </button>
        <button className={page === 'premium' ? 'active' : ''} onClick={() => go('premium')}>
          Premium
        </button>
        <button className={page === 'library' ? 'active' : ''} onClick={() => go('library')}>
          Ma bibliothèque
        </button>
      </nav>

      <div className="nav-actions">
        <button className="icon-btn" aria-label="Rechercher" onClick={onOpenSearch}>
          <Search size={18} />
        </button>

        <button
          className="icon-btn nav-bell-btn mobile-only-icon"
          aria-label="Notifications"
          onClick={() => onNotify?.('Nouvel épisode disponible : Le Poids des Héritages')}
        >
          <Bell size={18} />
        </button>

        <div className="profile-wrap">
          <button
            className="avatar-btn"
            aria-label="Menu du profil"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <span className="avatar-circle">
              <img src={ARTWORK.story3} alt="Aïssatou Koné" />
            </span>
            <ChevronDown size={12} style={{ color: 'var(--text-secondary)' }} />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-head">
                <span className="avatar-circle lg">
                  <img src={ARTWORK.story3} alt="Aïssatou Koné" />
                </span>
                <div>
                  <strong>Aïssatou Koné</strong>
                  <small>{hasPass ? 'Membre Premium' : `${coins} crédits`}</small>
                </div>
              </div>
              <button onClick={() => go('profile')}>
                <User size={14} /> Mon profil
              </button>
              <button onClick={() => go('library')}>
                <Library size={14} /> Ma bibliothèque
              </button>
              <button onClick={() => go('premium')}>
                <Coins size={14} /> Premium &amp; Portefeuille
              </button>
            </div>
          )}
        </div>

        <button
          className="mobile-menu-btn"
          aria-label="Ouvrir le menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  )
}

export function DramaCard({
  drama,
  saved,
  compact = false,
  portrait = false,
  onToggleSave,
  onOpen,
}: {
  drama: Drama
  saved: boolean
  compact?: boolean
  portrait?: boolean
  onToggleSave: () => void
  onOpen: () => void
}) {
  return (
    <article className={`drama-card ${portrait ? 'is-portrait' : ''}`}>
      <button
        className="drama-card-btn"
        onClick={onOpen}
        aria-label={`Découvrir ${drama.title}`}
      >
        <div className={`drama-thumb ${portrait ? 'is-portrait' : ''}`}>
          <img src={drama.image} alt={drama.title} loading="lazy" />
          <div className="drama-thumb-overlay" />

          <span className="drama-hover-play">
            <Play size={15} fill="currentColor" style={{ marginLeft: 2 }} />
          </span>

          {portrait && <h4 className="drama-portrait-title">{drama.title}</h4>}
        </div>

        {!portrait && (
          <div className="drama-card-meta">
            <h4>{drama.title}</h4>
            {!compact && (
              <p>
                {drama.genre} · {drama.episodes.length} épisodes
              </p>
            )}
          </div>
        )}
      </button>

      <button
        className={`drama-bookmark-btn ${saved ? 'saved' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          onToggleSave()
        }}
        aria-label={saved ? 'Retirer de ma bibliothèque' : 'Ajouter à ma bibliothèque'}
      >
        <Bookmark size={12} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </article>
  )
}

export function StoryPosterCard({ story, onOpen }: { story: Story; onOpen: () => void }) {
  return (
    <button className="story-poster-card" onClick={onOpen}>
      <div
        className="story-poster-cover"
        style={{
          backgroundImage: `linear-gradient(175deg, rgba(16, 12, 12, 0.18), rgba(10, 8, 8, 0.9)), url("${story.cover}")`,
        }}
      >
        <div className="story-poster-author">{story.author}</div>
        <div className="story-poster-title">{story.title}</div>
      </div>
      <div className="story-poster-footer">
        <strong>{story.title}</strong>
        <small>{story.genre} · {story.totalChaptersLabel} chapitres</small>
      </div>
    </button>
  )
}

export function MobileBottomNav({ page, go }: { page: Page; go: (p: string) => void }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Navigation mobile">
      <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>
        <Home size={18} />
        <span>Accueil</span>
      </button>
      <button
        className={page === 'dramas' || page === 'drama' || page === 'episodes' || page === 'watch' ? 'active' : ''}
        onClick={() => go('dramas')}
      >
        <Clapperboard size={18} />
        <span>Séries</span>
      </button>
      <button
        className={page === 'stories' || page === 'story' || page === 'read' ? 'active' : ''}
        onClick={() => go('stories')}
      >
        <BookOpen size={18} />
        <span>Histoires</span>
      </button>
      <button className={page === 'library' ? 'active' : ''} onClick={() => go('library')}>
        <Bookmark size={18} />
        <span>Bibliothèque</span>
      </button>
      <button className={page === 'profile' || page === 'premium' ? 'active' : ''} onClick={() => go('profile')}>
        <User size={18} />
        <span>Profil</span>
      </button>
    </nav>
  )
}

export function Footer({ go, onNotify }: { go: (path: string) => void; onNotify?: (msg: string) => void }) {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleDispatch = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
    onNotify?.('Inscription confirmée à la lettre JOTAAY')
    window.setTimeout(() => setSubscribed(false), 3600)
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top-band">
          <div>
            <div className="brand">
              <JotaayLogo />
              <span>JOTAAY</span>
            </div>
            <p className="footer-manifesto">
              Des récits ouest-africains, filmés et écrits avec la <em>plus haute exigence du cinéma.</em>
            </p>
          </div>

          <div className="footer-dispatch">
            <label htmlFor="jotaay-dispatch-email">Avant-premières</label>
            <p>Recevez chaque vendredi nos nouvelles séries et chapitres inédits.</p>
            <form className="footer-newsletter-bar" onSubmit={handleDispatch}>
              <input
                id="jotaay-dispatch-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@domaine.com"
                aria-label="Adresse e-mail pour les avant-premières JOTAAY"
              />
              <button type="submit" aria-label="S'inscrire">
                {subscribed ? <Check size={15} /> : <ArrowRight size={15} />}
              </button>
            </form>
          </div>
        </div>

        <div className="footer-columns">
          <div className="footer-col">
            <h4>Regarder (Vidéo)</h4>
            <button onClick={() => go('dramas')}>Toutes les séries ({8})</button>
            <button onClick={() => go('drama/le-poids-des-heritages')}>Le Poids des Héritages</button>
            <button onClick={() => go('drama/la-maison-de-soie')}>La Maison de Soie</button>
            <button onClick={() => go('drama/minuit-a-dakar')}>Minuit à Dakar</button>
          </div>

          <div className="footer-col">
            <h4>Lire (Écriture)</h4>
            <button onClick={() => go('stories')}>Tous les feuilletons ({6})</button>
            <button onClick={() => go('story/les-lettres-de-saint-louis')}>Les Lettres de Saint-Louis</button>
            <button onClick={() => go('story/le-serment-du-plateau')}>Le Serment du Plateau</button>
            <button onClick={() => go('story/les-nuits-de-goree')}>Les Nuits de Gorée</button>
          </div>

          <div className="footer-col">
            <h4>Abonnement</h4>
            <button onClick={() => go('premium')}>Accès mensuel · 3 000 FCFA</button>
            <button onClick={() => go('premium')}>Portefeuille de crédits</button>
            <button onClick={() => go('premium')}>Wave &amp; Orange Money</button>
            <button onClick={() => go('library')}>Ma bibliothèque</button>
          </div>

          <div className="footer-col">
            <h4>Maison</h4>
            <button onClick={() => go('profile')}>Mon profil</button>
            <button onClick={() => onNotify?.('Studios JOTAAY · Almadies, Dakar')}>Studio Dakar</button>
            <button onClick={() => onNotify?.('Appels à projets ouverts chaque trimestre')}>Créateurs &amp; Auteurs</button>
            <button onClick={() => onNotify?.('Service membres · care@jotaay.sn')}>Assistance membres</button>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-meta-group">
            <span>© 2026 JOTAAY Studios</span>
            <span>·</span>
            <span>Dakar, Sénégal</span>
          </div>
          <button className="footer-muted-link" onClick={() => { window.location.hash = '#/admin' }}>Administration</button>

          <div className="footer-meta-group">
            <span className="footer-pay-note">
              <i className="provider-dot wave" /> Wave
            </span>
            <span className="footer-pay-note">
              <i className="provider-dot orange" /> Orange Money
            </span>

            <div className="footer-socials" aria-label="Réseaux sociaux">
              <button aria-label="Instagram" onClick={() => onNotify?.('Suivez @jotaay.studios sur Instagram')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </button>
              <button aria-label="X" onClick={() => onNotify?.('Suivez @jotaaystudios sur X')}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25h6.83l4.713 6.231 5.447-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
                </svg>
              </button>
              <button aria-label="YouTube" onClick={() => onNotify?.('Bandes-annonces JOTAAY sur YouTube')}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export function SectionLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="view-all-link" onClick={onClick}>
      {label} <ChevronRight size={14} />
    </button>
  )
}
