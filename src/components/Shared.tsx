import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Coins,
  Crown,
  Globe,
  Home,
  Layers,
  Library,
  Menu,
  Play,
  Search,
  Sparkles,
  Star,
  User,
  X,
} from 'lucide-react'
import type { Drama, Story } from '../data'
import type { Page } from '../types'

export function AureaLogo({ className = '' }: { className?: string }) {
  return (
    <svg className={`brand-svg ${className}`} viewBox="0 0 28 24" fill="none" aria-hidden="true">
      <path d="M11.5 2L2 22H6.4L11.5 10.6L16.6 22H21L11.5 2Z" fill="currentColor" />
      <path d="M16.8 6.5L13.8 13.2H15.8L17.4 9.5L22.5 22H26.4L19.1 6.5H16.8Z" fill="currentColor" opacity="0.88" />
    </svg>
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
  return (
    <>
      {drama.title}
      {drama.titleAccent ? (
        <>
          {' '}
          <em>{drama.titleAccent}</em>
        </>
      ) : null}
    </>
  )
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
  go: (path: string) => void
}) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`topbar ${scrolled ? 'is-scrolled' : ''}`}>
      <a
        className="brand"
        href="#/"
        onClick={(e) => {
          e.preventDefault()
          go('home')
        }}
        aria-label="Accueil AUREA"
      >
        <AureaLogo />
        <span>AUREA</span>
      </a>

      <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Navigation principale">
        <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>
          Accueil
        </button>
        <button
          className={page === 'dramas' || page === 'drama' || page === 'watch' ? 'active' : ''}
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
        <button className="icon-btn" aria-label="Rechercher une série ou une histoire" onClick={onOpenSearch}>
          <Search size={18} />
        </button>

        <button className="wallet-pill" onClick={() => go('premium')} aria-label="Portefeuille et Pass Premium">
          <Coins size={14} />
          <span>{coins}</span>
          {hasPass ? <span className="pass-tag">PASS</span> : <span className="wallet-word">pièces</span>}
        </button>

        <div className="profile-wrap">
          <button
            className="avatar-btn"
            aria-label="Menu du profil utilisateur"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <span className="avatar-circle">A</span>
            <ChevronDown size={13} style={{ color: '#9c988f' }} />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-head">
                <span className="avatar-circle lg">A</span>
                <div>
                  <strong>Aminata Diop</strong>
                  <small>{hasPass ? 'Pass AUREA Actif' : `${coins} pièces`}</small>
                </div>
              </div>
              <button onClick={() => go('profile')}>
                <User size={15} /> Mon profil
              </button>
              <button onClick={() => go('library')}>
                <Library size={15} /> Ma bibliothèque
              </button>
              <button onClick={() => go('premium')}>
                <Crown size={15} /> Premium &amp; Portefeuille
              </button>
            </div>
          )}
        </div>

        <button
          className="mobile-menu-btn"
          aria-label="Ouvrir le menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  )
}

export function DramaCard({
  drama,
  saved,
  compact = false,
  onToggleSave,
  onOpen,
}: {
  drama: Drama
  saved: boolean
  compact?: boolean
  onToggleSave: () => void
  onOpen: () => void
}) {
  return (
    <article className="drama-card">
      <button
        className="drama-card-trigger"
        onClick={onOpen}
        aria-label={`Découvrir ${drama.title} ${drama.titleAccent ?? ''}`}
      >
        <div className="drama-thumb">
          <img src={drama.image} alt={`${drama.title} ${drama.titleAccent ?? ''}`.trim()} loading="lazy" />
          <div className="drama-thumb-gradient" />

          {drama.badge && (
            <span className={`pill-badge drama-badge-tl ${drama.badge === 'Original' ? 'gold' : ''}`}>
              {drama.badge === 'Original' ? <Crown size={11} /> : null}
              {drama.badge}
            </span>
          )}

          <span className="drama-ep-br">
            <Layers size={11} /> {drama.episodes.length} ÉP
          </span>

          <span className="drama-hover-play">
            <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />
          </span>
        </div>

        <div className="drama-card-meta">
          <h3>
            <DramaTitle drama={drama} />
          </h3>
          {!compact && <p>{drama.genre}</p>}
        </div>
      </button>

      <button
        className={`drama-bookmark-btn ${saved ? 'saved' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          onToggleSave()
        }}
        aria-label={saved ? 'Retirer de ma bibliothèque' : 'Ajouter à ma bibliothèque'}
      >
        <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </article>
  )
}

export function StoryShowcaseCard({ story, onOpen }: { story: Story; onOpen: () => void }) {
  return (
    <button className="story-card" onClick={onOpen}>
      <div
        className="story-cover-mini"
        style={{
          backgroundImage: `linear-gradient(155deg, ${story.accent}bb, rgba(7,7,9,0.92)), url("${story.cover}")`,
        }}
      >
        <span>{story.title}</span>
      </div>
      <div className="story-card-copy">
        <h3>{story.title}</h3>
        <span className="author">{story.author}</span>
        <span className="read-cta">
          Lire le récit <ChevronRight size={13} />
        </span>
      </div>
    </button>
  )
}

export function StoryPosterCard({ story, onOpen }: { story: Story; onOpen: () => void }) {
  return (
    <button className="story-poster-card" onClick={onOpen}>
      <div
        className="story-poster-cover"
        style={{
          backgroundImage: `linear-gradient(160deg, ${story.accent}66, rgba(6,6,8,0.94)), url("${story.cover}")`,
        }}
      >
        <span className="story-cover-frame" aria-hidden="true" />
        {story.badge && (
          <span className="pill-badge gold" style={{ position: 'absolute', top: 16, left: 16 }}>
            {story.badge}
          </span>
        )}
        <span className="pill-badge" style={{ position: 'absolute', top: 16, right: 16 }}>
          <Star size={10} fill="currentColor" style={{ color: 'var(--gold)' }} /> {story.rating}
        </span>
        <div className="story-poster-title">{story.title}</div>
        <div className="story-poster-author">{story.author}</div>
      </div>
      <div className="story-poster-footer">
        <strong>{story.title}</strong>
        <small>
          {story.author} · {story.chapters.length} chapitres
        </small>
      </div>
    </button>
  )
}

export function MobileBottomNav({ page, go }: { page: Page; go: (p: string) => void }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Navigation mobile">
      <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>
        <Home size={19} />
        <span>Accueil</span>
      </button>
      <button
        className={page === 'dramas' || page === 'drama' || page === 'watch' ? 'active' : ''}
        onClick={() => go('dramas')}
      >
        <Clapperboard size={19} />
        <span>Séries</span>
      </button>
      <button
        className={page === 'stories' || page === 'story' || page === 'read' ? 'active' : ''}
        onClick={() => go('stories')}
      >
        <BookOpen size={19} />
        <span>Histoires</span>
      </button>
      <button className={page === 'premium' ? 'active' : ''} onClick={() => go('premium')}>
        <Sparkles size={19} />
        <span>Premium</span>
      </button>
      <button className={page === 'library' || page === 'profile' ? 'active' : ''} onClick={() => go('library')}>
        <Library size={19} />
        <span>Liste</span>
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
    onNotify?.('Inscription confirmée à la lettre AUREA')
    window.setTimeout(() => setSubscribed(false), 3600)
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top-band">
          <div>
            <div className="brand">
              <AureaLogo />
              <span>AUREA</span>
            </div>
            <p className="footer-manifesto">
              Des récits africains, filmés avec la <em>plus haute exigence du cinéma.</em>
            </p>
          </div>

          <div className="footer-dispatch">
            <label htmlFor="aurea-dispatch-email">Avant-premières</label>
            <p>Recevez chaque vendredi nos nouvelles séries et chapitres inédits.</p>
            <form className="footer-newsletter-bar" onSubmit={handleDispatch}>
              <input
                id="aurea-dispatch-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@domaine.com"
                aria-label="Adresse e-mail pour les avant-premières AUREA"
              />
              <button type="submit" aria-label="S’inscrire">
                {subscribed ? <Check size={16} /> : <ArrowRight size={16} />}
              </button>
            </form>
          </div>
        </div>

        <div className="footer-columns">
          <div className="footer-col">
            <h4>Regarder</h4>
            <button onClick={() => go('dramas')}>Toutes les séries</button>
            <button onClick={() => go('drama/house-of-silk')}>La Maison de Soie</button>
            <button onClick={() => go('drama/blood-and-gold')}>Sang &amp; Or</button>
            <button onClick={() => go('drama/midnight-in-dakar')}>Minuit à Dakar</button>
          </div>

          <div className="footer-col">
            <h4>Lire</h4>
            <button onClick={() => go('stories')}>Histoires en feuilleton</button>
            <button onClick={() => go('story/the-silk-heirloom')}>L’Héritage de Soie</button>
            <button onClick={() => go('story/under-the-dakar-sun')}>Sous le Soleil de Dakar</button>
            <button onClick={() => go('story/letters-from-plateau')}>Lettres du Plateau</button>
          </div>

          <div className="footer-col">
            <h4>Abonnement</h4>
            <button onClick={() => go('premium')}>Pass AUREA</button>
            <button onClick={() => go('premium')}>Portefeuille de pièces</button>
            <button onClick={() => go('premium')}>Wave &amp; Orange Money</button>
            <button onClick={() => go('library')}>Ma bibliothèque</button>
          </div>

          <div className="footer-col">
            <h4>Maison</h4>
            <button onClick={() => go('profile')}>Mon profil</button>
            <button onClick={() => onNotify?.('Studios AUREA · Almadies, Dakar')}>Studio Dakar</button>
            <button onClick={() => onNotify?.('Appels à projets ouverts chaque trimestre')}>Créateurs &amp; Auteurs</button>
            <button onClick={() => onNotify?.('Service membres · care@aurea.sn')}>Assistance membres</button>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-meta-group">
            <span>© 2026 AUREA Studios</span>
            <span>·</span>
            <span>Dakar, Sénégal</span>
            <span>·</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Globe size={12} /> FR · XOF (FCFA)
            </span>
          </div>

          <div className="footer-meta-group">
            <span className="provider-chip">
              <i className="provider-dot wave" /> Wave
            </span>
            <span className="provider-chip">
              <i className="provider-dot orange" /> Orange Money
            </span>

            <div className="footer-socials" aria-label="Réseaux sociaux">
              <button aria-label="Instagram" onClick={() => onNotify?.('Suivez @aurea.studios sur Instagram')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </button>
              <button aria-label="X" onClick={() => onNotify?.('Suivez @aureastudios sur X')}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25h6.83l4.713 6.231 5.447-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
                </svg>
              </button>
              <button aria-label="YouTube" onClick={() => onNotify?.('Bandes-annonces AUREA sur YouTube')}>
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
