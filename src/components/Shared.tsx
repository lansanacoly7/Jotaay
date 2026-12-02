import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Coins,
  Crown,
  Film,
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
  return (
    <header className="topbar">
      <a
        className="brand"
        href="#/"
        onClick={(e) => {
          e.preventDefault()
          go('home')
        }}
        aria-label="AUREA Home"
      >
        <AureaLogo />
        <span>AUREA</span>
      </a>

      <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>
          Home
        </button>
        <button
          className={page === 'dramas' || page === 'drama' || page === 'watch' ? 'active' : ''}
          onClick={() => go('dramas')}
        >
          Dramas
        </button>
        <button
          className={page === 'stories' || page === 'story' || page === 'read' ? 'active' : ''}
          onClick={() => go('stories')}
        >
          Stories
        </button>
        <button className={page === 'premium' ? 'active' : ''} onClick={() => go('premium')}>
          Premium
        </button>
        <button className={page === 'library' ? 'active' : ''} onClick={() => go('library')}>
          My Library
        </button>
      </nav>

      <div className="nav-actions">
        <button className="icon-btn" aria-label="Search dramas and stories" onClick={onOpenSearch}>
          <Search size={18} />
        </button>

        <button className="wallet-pill" onClick={() => go('premium')} aria-label="Credit wallet and Premium">
          <Coins size={14} />
          <span>{coins}</span>
          {hasPass ? <span className="pass-tag">PASS</span> : <span className="wallet-word">Coins</span>}
        </button>

        <div className="profile-wrap">
          <button
            className="avatar-btn"
            aria-label="User profile menu"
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
                  <small>{hasPass ? 'AUREA Pass Active' : `${coins} Coins · Free Tier`}</small>
                </div>
              </div>
              <button onClick={() => go('profile')}>
                <User size={15} /> User Profile
              </button>
              <button onClick={() => go('library')}>
                <Library size={15} /> My Library
              </button>
              <button onClick={() => go('premium')}>
                <Crown size={15} /> Premium & Wallet
              </button>
            </div>
          )}
        </div>

        <button
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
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
  onToggleSave,
  onOpen,
}: {
  drama: Drama
  saved: boolean
  onToggleSave: () => void
  onOpen: () => void
}) {
  return (
    <article className="drama-card">
      <button className="drama-card-trigger" onClick={onOpen} aria-label={`Open ${drama.title} ${drama.titleAccent ?? ''}`}>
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
            <Layers size={11} /> {drama.episodes.length} EP
          </span>

          <span className="drama-hover-play">
            <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />
          </span>
        </div>

        <div className="drama-card-meta">
          <h3>
            <DramaTitle drama={drama} />
          </h3>
          <p>
            <span>{drama.genre}</span>
            <span>·</span>
            <span className="star-inline">
              <Star size={11} fill="currentColor" /> {drama.rating}
            </span>
          </p>
        </div>
      </button>

      <button
        className={`drama-bookmark-btn ${saved ? 'saved' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          onToggleSave()
        }}
        aria-label={saved ? 'Remove from My Library' : 'Save to My Library'}
      >
        <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
      </button>
    </article>
  )
}

export function StoryShowcaseCard({ story, onOpen }: { story: Story; onOpen: () => void }) {
  const freeCount = story.chapters.filter((c) => c.free).length
  return (
    <button className="story-card" onClick={onOpen}>
      <div
        className="story-cover-mini"
        style={{
          backgroundImage: `linear-gradient(155deg, ${story.accent}bb, rgba(8,8,11,0.92)), url("${story.cover}")`,
        }}
      >
        <span>{story.title}</span>
      </div>
      <div className="story-card-copy">
        <span className="tag">{story.badge || 'Serialized'}</span>
        <h3>{story.title}</h3>
        <span className="author">by {story.author}</span>
        <div className="stats">
          <span>
            {story.chapters.length} ch · {freeCount} free
          </span>
          <span style={{ color: 'var(--gold)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            Read <ChevronRight size={13} />
          </span>
        </div>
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
          backgroundImage: `linear-gradient(160deg, ${story.accent}b8, rgba(8,8,11,0.94)), url("${story.cover}")`,
        }}
      >
        {story.badge && (
          <span className="pill-badge gold" style={{ position: 'absolute', top: 12, left: 12 }}>
            {story.badge}
          </span>
        )}
        <span className="pill-badge" style={{ position: 'absolute', top: 12, right: 12 }}>
          <Star size={10} fill="currentColor" style={{ color: 'var(--gold)' }} /> {story.rating}
        </span>
        <div className="story-poster-title">{story.title}</div>
        <div className="story-poster-author">{story.author}</div>
      </div>
      <div className="story-poster-footer">
        <strong>{story.title}</strong>
        <small>
          {story.genre} · {story.chapters.length} chapters
        </small>
      </div>
    </button>
  )
}

export function MobileBottomNav({ page, go }: { page: Page; go: (p: string) => void }) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>
        <Home size={19} />
        <span>Home</span>
      </button>
      <button
        className={page === 'dramas' || page === 'drama' || page === 'watch' ? 'active' : ''}
        onClick={() => go('dramas')}
      >
        <Clapperboard size={19} />
        <span>Dramas</span>
      </button>
      <button
        className={page === 'stories' || page === 'story' || page === 'read' ? 'active' : ''}
        onClick={() => go('stories')}
      >
        <BookOpen size={19} />
        <span>Stories</span>
      </button>
      <button className={page === 'premium' ? 'active' : ''} onClick={() => go('premium')}>
        <Sparkles size={19} />
        <span>Premium</span>
      </button>
      <button className={page === 'library' || page === 'profile' ? 'active' : ''} onClick={() => go('library')}>
        <Library size={19} />
        <span>Library</span>
      </button>
    </nav>
  )
}

export function Footer({ go }: { go: (path: string) => void }) {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <div className="brand" style={{ marginBottom: 12 }}>
            <AureaLogo />
            <span>AUREA</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', maxWidth: 320, lineHeight: 1.65 }}>
            A prestige African entertainment house pairing cinematic video dramas with serialized fiction—built in Dakar
            with seamless Wave &amp; Orange Money access.
          </p>
        </div>
        <div className="footer-col">
          <h4>Watch &amp; Read</h4>
          <button onClick={() => go('dramas')}>All Video Dramas</button>
          <button onClick={() => go('stories')}>Serialized Stories</button>
          <button onClick={() => go('drama/house-of-silk')}>House of Silk</button>
          <button onClick={() => go('story/the-silk-heirloom')}>The Silk Heirloom</button>
        </div>
        <div className="footer-col">
          <h4>Membership</h4>
          <button onClick={() => go('premium')}>AUREA Pass</button>
          <button onClick={() => go('premium')}>Credit Wallet</button>
          <button onClick={() => go('premium')}>Wave &amp; Orange Money</button>
        </div>
        <div className="footer-col">
          <h4>Account</h4>
          <button onClick={() => go('library')}>My Library</button>
          <button onClick={() => go('profile')}>User Profile</button>
          <button onClick={() => go('profile')}>Playback Quality</button>
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          paddingTop: 20,
          fontSize: 12,
          color: 'var(--text-muted)',
        }}
      >
        <span>© 2026 AUREA Studios · Dakar</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Film size={13} style={{ color: 'var(--gold)' }} /> 75% Prestige Video Dramas · 25% Serialized Stories
        </span>
      </div>
    </footer>
  )
}
