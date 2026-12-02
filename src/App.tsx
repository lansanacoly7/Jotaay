import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Bookmark, BookOpen, BookText, Check, ChevronDown, CircleUserRound, Clapperboard, Coins, Heart, Home, Library, LockKeyhole, LogOut, Mail, Menu, Pause, Play, Search, Send, Settings, SkipBack, SkipForward, Sparkles, Star, Type, Volume2, X } from 'lucide-react'
import { bookCategories, books, categories, coinPacks, heroSeries, series, type Book, type Chapter, type Episode, type Series as SeriesType } from './data'

type Page = 'home' | 'catalog' | 'detail' | 'watch' | 'wallet' | 'library' | 'profile' | 'books' | 'book' | 'read'
type Progress = { seriesId: string; episodeId: string; percent: number }
type Reading = { bookId: string; chapterId: string }
type Transaction = { title: string; detail: string; date: string; amount: number; kind: 'credit' | 'debit' }
const read = <T,>(key: string, fallback: T): T => {
  try { const stored = localStorage.getItem(key); return stored ? JSON.parse(stored) as T : fallback } catch { return fallback }
}
const fmt = (amount: number) => new Intl.NumberFormat('fr-FR').format(amount)
const parseRoute = () => {
  const path = window.location.hash.replace(/^#\/?/, '').split('/')
  if (path[0] === 'series' && path[1]) return { page: 'detail' as Page, seriesId: path[1] }
  if (path[0] === 'watch' && path[1]) return { page: 'watch' as Page, seriesId: path[1], episodeId: path[2] }
  if (path[0] === 'book' && path[1]) return { page: 'book' as Page, bookId: path[1] }
  if (path[0] === 'read' && path[1]) return { page: 'read' as Page, bookId: path[1], chapterId: path[2] }
  if (['catalog', 'wallet', 'library', 'profile', 'books'].includes(path[0])) return { page: path[0] as Page }
  return { page: 'home' as Page }
}
const fallbackImage = 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=900&q=80'
function PosterImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <img className={className} src={src} alt={alt} loading="lazy" onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = fallbackImage }} />
}

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setShown(true); return }
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { setShown(true); io.disconnect() }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${shown ? 'is-visible' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

export default function App() {
  const [route, setRoute] = useState(parseRoute)
  const [coins, setCoins] = useState(() => read('jotaay-coins', 80))
  const [favorites, setFavorites] = useState<string[]>(() => read('jotaay-favorites', ['series-2', 'series-6']))
  const [unlocked, setUnlocked] = useState<string[]>(() => read('jotaay-unlocked', []))
  const [progress, setProgress] = useState<Progress | null>(() => read('jotaay-progress', { seriesId: 'series-2', episodeId: 's2-e2', percent: 38 }))
  const [transactions, setTransactions] = useState<Transaction[]>(() => read('jotaay-transactions', [
    { title: 'Bonus de bienvenue', detail: 'Crédit de démonstration', date: 'Aujourd’hui', amount: 80, kind: 'credit' },
    { title: 'Épisode débloqué', detail: 'Les Secrets de Dakar · Épisode 2', date: 'Hier', amount: -15, kind: 'debit' },
  ]))
  const [toast, setToast] = useState('')
  const [reading, setReading] = useState<Reading | null>(() => read('jotaay-reading', { bookId: 'book-1', chapterId: 'book-1-c1' }))
  const [bookSearch, setBookSearch] = useState('')
  const [bookCategory, setBookCategory] = useState('Tout')
  const [bookFilter, setBookFilter] = useState('Tout')
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [catalogSearch, setCatalogSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('Tout')
  const [filter, setFilter] = useState('Tout')
  const [searchOpen, setSearchOpen] = useState(false)
  const [navSearch, setNavSearch] = useState('')

  useEffect(() => { const listener = () => { setRoute(parseRoute()); setProfileOpen(false); setMobileOpen(false) }; window.addEventListener('hashchange', listener); return () => window.removeEventListener('hashchange', listener) }, [])
  useEffect(() => { localStorage.setItem('jotaay-coins', JSON.stringify(coins)) }, [coins])
  useEffect(() => { localStorage.setItem('jotaay-favorites', JSON.stringify(favorites)) }, [favorites])
  useEffect(() => { localStorage.setItem('jotaay-unlocked', JSON.stringify(unlocked)) }, [unlocked])
  useEffect(() => { localStorage.setItem('jotaay-progress', JSON.stringify(progress)) }, [progress])
  useEffect(() => { localStorage.setItem('jotaay-transactions', JSON.stringify(transactions)) }, [transactions])
  useEffect(() => { localStorage.setItem('jotaay-reading', JSON.stringify(reading)) }, [reading])
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 3200); return () => window.clearTimeout(timer) }, [toast])

  const go = (path: string) => { window.location.hash = path === 'home' ? '#/' : `#/${path}`; setMobileOpen(false); setProfileOpen(false) }
  const openSeries = (item: SeriesType) => go(`series/${item.id}`)
  const toggleFavorite = (id: string) => {
    const removing = favorites.includes(id)
    setFavorites(prev => removing ? prev.filter(item => item !== id) : [...prev, id])
    setToast(removing ? 'Retirée de vos favoris' : 'Ajoutée à votre bibliothèque')
  }
  const startWatching = (item: SeriesType, episode: Episode = item.episodes[0]) => {
    if (!episode.free && !unlocked.includes(episode.id)) { go(`watch/${item.id}/${episode.id}`); return }
    setProgress({ seriesId: item.id, episodeId: episode.id, percent: 2 })
    go(`watch/${item.id}/${episode.id}`)
  }
  const unlockEpisode = (episode: Episode, item: SeriesType) => {
    if (coins < episode.price) { setToast('Solde insuffisant — rechargez votre portefeuille'); go('wallet'); return }
    setCoins(prev => prev - episode.price)
    setUnlocked(prev => [...prev, episode.id])
    setTransactions(prev => [{ title: 'Épisode débloqué', detail: `${item.title} · Épisode ${episode.number}`, date: 'À l’instant', amount: -episode.price, kind: 'debit' }, ...prev])
    setToast('Épisode débloqué. Bon visionnage !')
  }
  const purchasePack = (pack: typeof coinPacks[number]) => {
    setCoins(prev => prev + pack.coins)
    setTransactions(prev => [{ title: `${pack.coins} JOTAAY COINS`, detail: `Simulation · ${fmt(pack.price)} FCFA`, date: 'À l’instant', amount: pack.coins, kind: 'credit' }, ...prev])
    setToast(`${pack.coins} pièces ajoutées à votre portefeuille (simulation)`)
  }

  const currentSeries = series.find(item => item.id === route.seriesId) || heroSeries
  const currentEpisode = currentSeries.episodes.find(item => item.id === route.episodeId) || currentSeries.episodes[0]
  const currentBook = books.find(item => item.id === route.bookId) || books[0]
  const currentChapter = currentBook.chapters.find(item => item.id === route.chapterId) || currentBook.chapters[0]

  const openBook = (item: Book) => go(`book/${item.id}`)
  const startReading = (item: Book, chapter: Chapter = item.chapters[0]) => {
    setReading({ bookId: item.id, chapterId: chapter.id })
    go(`read/${item.id}/${chapter.id}`)
  }
  const unlockChapter = (chapter: Chapter, item: Book) => {
    if (coins < chapter.price) { setToast('Solde insuffisant — rechargez votre portefeuille'); go('wallet'); return }
    setCoins(prev => prev - chapter.price)
    setUnlocked(prev => [...prev, chapter.id])
    setTransactions(prev => [{ title: 'Chapitre débloqué', detail: `${item.title} · Chapitre ${chapter.number}`, date: 'À l’instant', amount: -chapter.price, kind: 'debit' }, ...prev])
    setToast('Chapitre débloqué. Bonne lecture !')
  }

  return <div className="app-shell">
    <Header coins={coins} page={route.page} profileOpen={profileOpen} setProfileOpen={setProfileOpen} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} searchOpen={searchOpen} setSearchOpen={setSearchOpen} navSearch={navSearch} setNavSearch={setNavSearch} go={go} />
    {route.page === 'home' && <HomePage favorites={favorites} progress={progress} toggleFavorite={toggleFavorite} openSeries={openSeries} startWatching={startWatching} go={go} />}
    {route.page === 'catalog' && <CatalogPage search={catalogSearch} setSearch={setCatalogSearch} category={activeCategory} setCategory={setActiveCategory} filter={filter} setFilter={setFilter} openSeries={openSeries} favorites={favorites} toggleFavorite={toggleFavorite} />}
    {route.page === 'detail' && <DetailPage item={currentSeries} favorites={favorites} toggleFavorite={toggleFavorite} openEpisode={startWatching} unlocked={unlocked} go={go} />}
    {route.page === 'watch' && <WatchPage item={currentSeries} episode={currentEpisode} unlocked={unlocked} coins={coins} progress={progress} setProgress={setProgress} unlockEpisode={unlockEpisode} startWatching={startWatching} go={go} />}
    {route.page === 'wallet' && <WalletPage coins={coins} transactions={transactions} purchasePack={purchasePack} />}
    {route.page === 'library' && <LibraryPage favorites={favorites} progress={progress} toggleFavorite={toggleFavorite} openSeries={openSeries} startWatching={startWatching} />}
    {route.page === 'profile' && <ProfilePage coins={coins} favorites={favorites.length} progress={progress} go={go} />}
    {route.page === 'books' && <BooksPage search={bookSearch} setSearch={setBookSearch} category={bookCategory} setCategory={setBookCategory} filter={bookFilter} setFilter={setBookFilter} openBook={openBook} reading={reading} startReading={startReading} />}
    {route.page === 'book' && <BookDetailPage item={currentBook} openChapter={startReading} unlocked={unlocked} reading={reading} go={go} openBook={openBook} />}
    {route.page === 'read' && <ReaderPage item={currentBook} chapter={currentChapter} unlocked={unlocked} coins={coins} unlockChapter={unlockChapter} startReading={startReading} go={go} />}
    {route.page !== 'watch' && <Footer go={go} />}
    <MobileNav page={route.page} go={go} />
    {toast && <div className="toast" role="status"><span className="toast-check"><Check size={15} /></span>{toast}<button onClick={() => setToast('')} aria-label="Fermer"><X size={15} /></button></div>}
    {searchOpen && <div className="search-overlay" onClick={() => setSearchOpen(false)}><form className="search-box" onSubmit={e => { e.preventDefault(); setCatalogSearch(navSearch); setSearchOpen(false); go('catalog') }} onClick={e => e.stopPropagation()}><Search size={22} /><input autoFocus placeholder="Rechercher une série, un genre…" value={navSearch} onChange={e => setNavSearch(e.target.value)} /><button aria-label="Fermer" type="button" onClick={() => setSearchOpen(false)}><X /></button><span>Entrée ↵</span></form></div>}
  </div>
}

function Header({ coins, page, profileOpen, setProfileOpen, mobileOpen, setMobileOpen, searchOpen, setSearchOpen, navSearch, setNavSearch, go }: { coins: number; page: Page; profileOpen: boolean; setProfileOpen: (v: boolean) => void; mobileOpen: boolean; setMobileOpen: (v: boolean) => void; searchOpen: boolean; setSearchOpen: (v: boolean) => void; navSearch: string; setNavSearch: (v: string) => void; go: (path: string) => void }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <header className={`topbar ${scrolled ? 'is-scrolled' : ''}`}>
    <a className="brand" href="#/" onClick={e => { e.preventDefault(); go('home') }} aria-label="Jotaay, accueil"><span className="brand-mark">J</span><span>JOTAAY</span><i>.</i></a>
    <nav className={`main-nav ${mobileOpen ? 'is-open' : ''}`}>
      <button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}>Accueil</button>
      <button className={page === 'catalog' ? 'active' : ''} onClick={() => go('catalog')}>Séries</button>
      <button className={page === 'books' || page === 'book' || page === 'read' ? 'active' : ''} onClick={() => go('books')}>Livres</button>
      <button onClick={() => { go('catalog'); setTimeout(() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' }), 100) }}>Catégories</button>
      <button className={page === 'library' ? 'active' : ''} onClick={() => go('library')}>Ma bibliothèque</button>
      <button className="mobile-menu-link" onClick={() => go('wallet')}>Mon portefeuille</button>
    </nav>
    <div className="nav-actions">
      <button className="icon-button search-trigger" aria-label="Rechercher" onClick={() => setSearchOpen(!searchOpen)}><Search size={19} /></button>
      <button className="coin-pill" onClick={() => go('wallet')}><span className="coin-symbol"><Coins size={15} /></span><span>{fmt(coins)}</span><span className="coin-label">pièces</span></button>
      <div className="profile-wrap">
        <button className="avatar-button" aria-label="Profil" aria-expanded={profileOpen} onClick={() => setProfileOpen(!profileOpen)}><span className="avatar">A</span><ChevronDown size={13} /></button>
        {profileOpen && <div className="profile-menu"><div className="profile-menu-head"><span className="avatar large">A</span><div><strong>Aminata Diop</strong><small>Membre JOTAAY</small></div></div><button onClick={() => go('profile')}><CircleUserRound size={16} /> Mon profil</button><button onClick={() => go('library')}><Library size={16} /> Ma bibliothèque</button><button onClick={() => go('wallet')}><Coins size={16} /> Mon portefeuille</button><button onClick={() => go('profile')}><Settings size={16} /> Paramètres</button><button className="logout" onClick={() => { setProfileOpen(false); alert('Vous êtes déconnecté·e de la démo.') }}><LogOut size={16} /> Se déconnecter</button></div>}
      </div>
      <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Ouvrir le menu">{mobileOpen ? <X /> : <Menu />}</button>
    </div>
  </header>
}

function HomePage({ favorites, progress, toggleFavorite, openSeries, startWatching, go }: { favorites: string[]; progress: Progress | null; toggleFavorite: (id: string) => void; openSeries: (s: SeriesType) => void; startWatching: (s: SeriesType, e?: Episode) => void; go: (p: string) => void }) {
  const continueItem = progress ? series.find(s => s.id === progress.seriesId) : series[1]
  const continueEp = continueItem?.episodes.find(e => e.id === progress?.episodeId) || continueItem?.episodes[1]
  return <main>
    <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,8,11,.97) 0%, rgba(8,8,11,.78) 33%, rgba(8,8,11,.18) 72%, rgba(8,8,11,.05) 100%), linear-gradient(0deg, #0b0b0f 0%, transparent 32%), url("${heroSeries.banner}")` }}>
      <div className="hero-content"><div className="hero-kicker"><span className="trend-mark"><Sparkles size={14} /></span> TOP TENDANCE <span className="kicker-separator">·</span> SÉRIE ORIGINALE</div>
        <div className="hero-wordmark">JOTAAY <span>ORIGINAL</span></div>
        <h1>{heroSeries.title}</h1>
        <p className="hero-desc">Une vérité enfouie. Une famille au bord du silence.<br className="desktop-break" /> Découvrez la série qui fait vibrer Dakar.</p>
        <div className="hero-meta"><span>{heroSeries.genre}</span><b>·</b><span>6 épisodes</span><b>·</b><span>2025</span><span className="rating"><Star size={14} fill="currentColor" /> {heroSeries.rating}</span></div>
        <div className="hero-actions"><button className="button button-gold" onClick={() => startWatching(heroSeries)}><Play size={17} fill="currentColor" /> Regarder maintenant</button><button className="button button-ghost" onClick={() => openSeries(heroSeries)}>Découvrir la série <ArrowRight size={16} /></button></div>
        <div className="hero-pagination"><span className="pagination-active"/><span/><span/><span/><small>01 / 04</small></div>
      </div>
      <button className="hero-side-link" onClick={() => go('catalog')}>Explorer le catalogue <ArrowDown size={14}/></button>
    </section>
    <div className="home-content">
      <SeriesRail title="Tendances du moment" subtitle="Les histoires dont tout le monde parle" items={[series[0], series[1], series[4], series[6], series[7]]} openSeries={openSeries} favorites={favorites} toggleFavorite={toggleFavorite} />
      {continueItem && continueEp && <Reveal><section className="continue-section"><div className="section-heading"><div><h2>Reprendre votre histoire</h2><p>Là où vous vous étiez arrêté·e</p></div><button className="text-link" onClick={() => go('library')}>Ma bibliothèque <ArrowRight size={15}/></button></div><button className="continue-card" onClick={() => startWatching(continueItem, continueEp)}><div className="continue-image"><PosterImage src={continueItem.image} alt={continueItem.title}/><span className="continue-play"><Play fill="currentColor" size={18}/></span><span className="progress-track"><i style={{ width: `${progress?.percent || 38}%` }}/></span></div><div className="continue-copy"><span className="eyebrow">ÉPISODE {continueEp.number} · {continueEp.duration} MIN</span><strong>{continueItem.title}</strong><span>{continueEp.title}</span><small>Continuer à regarder <ArrowRight size={14}/></small></div></button></section></Reveal>}
      <SeriesRail title="Nouveautés sur JOTAAY" subtitle="De nouvelles histoires, chaque semaine" items={[series[3], series[5], series[2], series[7], series[0]]} openSeries={openSeries} favorites={favorites} toggleFavorite={toggleFavorite} />
      <Reveal><section className="editorial-band"><div className="editorial-image" style={{ backgroundImage: `linear-gradient(90deg, transparent, rgba(12,12,15,.15)), url("${series[5].banner}")` }}/><div className="editorial-copy"><span className="eyebrow gold-text">DES HISTOIRES D’ICI</span><h2>Nos récits.<br/>Nos voix. Notre écran.</h2><p>Des histoires africaines qui nous ressemblent, tournées au rythme de nos vies.</p><button className="button button-gold" onClick={() => go('catalog')}>Découvrir nos séries <ArrowRight size={16}/></button></div></section></Reveal>
      <SeriesRail title="Séries africaines" subtitle="Le meilleur des récits du continent" items={series.slice(1, 7)} openSeries={openSeries} favorites={favorites} toggleFavorite={toggleFavorite} />
      <SeriesRail title="Histoires gratuites" subtitle="Lancez-vous, les premiers épisodes sont pour vous" items={[series[2], series[4], series[1], series[5]]} openSeries={openSeries} favorites={favorites} toggleFavorite={toggleFavorite} freeOnly />
      <SeriesRail title="Exclusivités JOTAAY" subtitle="Des créations originales à retrouver ici" items={series.filter(s => s.exclusive)} openSeries={openSeries} favorites={favorites} toggleFavorite={toggleFavorite} exclusive />
      <SeriesRail title="Les plus populaires" subtitle="Plébiscitées par la communauté" items={[...series].sort((a,b) => Number(b.rating)-Number(a.rating)).slice(0, 6)} openSeries={openSeries} favorites={favorites} toggleFavorite={toggleFavorite} />
    </div>
  </main>
}

function SeriesRail({ title, subtitle, items, openSeries, favorites, toggleFavorite, freeOnly = false, exclusive = false }: { title: string; subtitle: string; items: SeriesType[]; openSeries: (s: SeriesType) => void; favorites: string[]; toggleFavorite: (id: string) => void; freeOnly?: boolean; exclusive?: boolean }) {
  return <Reveal><section className="series-rail"><div className="section-heading"><div><h2>{title}</h2><p>{subtitle}</p></div><div className="rail-controls"><button aria-label="Défiler à gauche" onClick={e => (e.currentTarget.closest('section')?.querySelector('.poster-track') as HTMLElement)?.scrollBy({ left: -420, behavior: 'smooth' })}><ArrowLeft size={17}/></button><button aria-label="Défiler à droite" onClick={e => (e.currentTarget.closest('section')?.querySelector('.poster-track') as HTMLElement)?.scrollBy({ left: 420, behavior: 'smooth' })}><ArrowRight size={17}/></button></div></div><div className="poster-track">{items.map((item, i) => <SeriesCard key={`${title}-${item.id}-${i}`} item={item} onOpen={() => openSeries(item)} favorite={favorites.includes(item.id)} onFavorite={() => toggleFavorite(item.id)} free={freeOnly} exclusive={exclusive}/>)}</div></section></Reveal>
}
function SeriesCard({ item, onOpen, favorite, onFavorite, free, exclusive }: { item: SeriesType; onOpen: () => void; favorite: boolean; onFavorite: () => void; free?: boolean; exclusive?: boolean }) {
  return <article className="series-card"><button className="poster-button" onClick={onOpen} aria-label={`Découvrir ${item.title}`}><PosterImage src={item.image} alt={`Affiche de ${item.title}`} className="poster-image"/><span className="poster-shade"/><span className="poster-badge">{exclusive ? 'JOTAAY ORIGINAL' : free ? 'ÉPISODES GRATUITS' : item.badge || 'SÉRIE'}</span><span className="poster-play"><Play fill="currentColor" size={17}/></span><span className="poster-rating"><Star size={12} fill="currentColor"/>{item.rating}</span><span className="poster-info"><strong>{item.title}</strong><small>{item.genre} <i>·</i> 6 épisodes</small></span></button><button className={`favorite-button ${favorite ? 'is-favorite' : ''}`} onClick={onFavorite} aria-label={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}><Heart size={17} fill={favorite ? 'currentColor' : 'none'}/></button></article>
}

function CatalogPage({ search, setSearch, category, setCategory, filter, setFilter, openSeries, favorites, toggleFavorite }: { search: string; setSearch: (s: string) => void; category: string; setCategory: (s: string) => void; filter: string; setFilter: (s: string) => void; openSeries: (s: SeriesType) => void; favorites: string[]; toggleFavorite: (id: string) => void }) {
  const filtered = useMemo(() => series.filter(item => {
    const matchesSearch = `${item.title} ${item.genre} ${item.synopsis}`.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'Tout' || item.category === category
    const matchesFilter = filter === 'Tout' || filter === 'Tendance' && Boolean(item.badge === 'TENDANCE') || filter === 'Nouveautés' && Boolean(item.badge === 'NOUVEAU') || filter === 'Gratuites' && item.episodes[0].free || filter === 'Premium' && item.episodes.some(e => !e.free)
    return matchesSearch && matchesCategory && matchesFilter
  }), [search, category, filter])
  return <main className="page-wrap catalog-page"><div className="page-intro"><span className="eyebrow">LE CATALOGUE JOTAAY</span><h1>Des histoires<br/><em>qui nous ressemblent.</em></h1><p>À chaque épisode, une nouvelle émotion. Trouvez votre prochaine série.</p></div><div className="catalog-tools"><label className="catalog-search"><Search size={19}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher une série…"/><span>⌘ K</span></label><div className="filter-tabs">{['Tout', 'Tendance', 'Nouveautés', 'Gratuites', 'Premium'].map(value => <button className={filter === value ? 'selected' : ''} key={value} onClick={() => setFilter(value)}>{value}</button>)}</div></div><div className="category-row" id="categories"><span>Explorer par genre</span>{categories.map(value => <button key={value} onClick={() => setCategory(value)} className={category === value ? 'selected' : ''}>{value}</button>)}</div><div className="results-label">{filtered.length} série{filtered.length !== 1 ? 's' : ''} à découvrir <span>·</span> {category}</div>{filtered.length ? <Reveal className="catalog-grid">{filtered.map(item => <SeriesCard key={item.id} item={item} onOpen={() => openSeries(item)} favorite={favorites.includes(item.id)} onFavorite={() => toggleFavorite(item.id)} />)}</Reveal> : <div className="empty-state"><Search size={28}/><h2>Aucune série trouvée</h2><p>Essayez un autre titre ou modifiez vos filtres.</p><button className="button button-ghost" onClick={() => { setSearch(''); setCategory('Tout'); setFilter('Tout') }}>Réinitialiser les filtres</button></div>}</main>
}

function DetailPage({ item, favorites, toggleFavorite, openEpisode, unlocked, go }: { item: SeriesType; favorites: string[]; toggleFavorite: (id: string) => void; openEpisode: (s: SeriesType, e?: Episode) => void; unlocked: string[]; go: (p: string) => void }) {
  return <main className="detail-page"><section className="detail-hero" style={{ backgroundImage: `linear-gradient(90deg, #0b0b0f 0%, rgba(11,11,15,.86) 37%, rgba(11,11,15,.19) 100%), linear-gradient(0deg, #0b0b0f 0%, transparent 60%), url("${item.banner}")` }}><button className="back-link" onClick={() => go('catalog')}><ArrowLeft size={16}/> Catalogue</button><div className="detail-copy"><span className="eyebrow gold-text">{item.exclusive ? 'UNE SÉRIE ORIGINALE JOTAAY' : 'SÉRIE JOTAAY'}</span><h1>{item.title}</h1><div className="detail-meta"><span className="rating"><Star size={14} fill="currentColor"/>{item.rating}</span><span>{item.year}</span><span>{item.genre}</span><span>6 épisodes</span></div><p>{item.synopsis}</p><div className="detail-actions"><button className="button button-gold" onClick={() => openEpisode(item, item.episodes[0])}><Play fill="currentColor" size={16}/> Commencer la série</button><button className={`button button-ghost ${favorites.includes(item.id) ? 'favorited' : ''}`} onClick={() => toggleFavorite(item.id)}><Heart size={16} fill={favorites.includes(item.id) ? 'currentColor' : 'none'}/>{favorites.includes(item.id) ? 'Dans ma bibliothèque' : 'Ajouter à ma liste'}</button></div><div className="detail-tagline"><span>«</span> {item.synopsis.split('.')[0]}. <span>»</span></div></div></section><section className="episode-section"><div className="episode-heading"><div><span className="eyebrow">LA SÉRIE</span><h2>Épisodes</h2></div><span className="episode-count">6 épisodes <i>·</i> Saison 1</span></div><div className="episode-list">{item.episodes.map(ep => <EpisodeRow key={ep.id} item={item} episode={ep} unlocked={unlocked.includes(ep.id)} openEpisode={openEpisode}/>)}</div><div className="episode-note"><LockKeyhole size={15}/> Les épisodes premium se débloquent avec vos JOTAAY COINS.</div></section><section className="more-like"><div className="section-heading"><div><h2>À découvrir aussi</h2><p>D’autres histoires qui pourraient vous plaire</p></div></div><div className="recommend-row">{series.filter(s => s.id !== item.id).slice(0, 4).map(s => <button key={s.id} onClick={() => go(`series/${s.id}`)}><PosterImage src={s.image} alt={s.title}/><span>{s.title}<small>{s.genre}</small></span></button>)}</div></section></main>
}
function EpisodeRow({ item, episode, unlocked, openEpisode }: { item: SeriesType; episode: Episode; unlocked: boolean; openEpisode: (s: SeriesType, e?: Episode) => void }) {
  const locked = !episode.free && !unlocked
  return <button className="episode-row" onClick={() => openEpisode(item, episode)}><div className="episode-thumb"><PosterImage src={episode.image} alt=""/><span className="thumb-play"><Play fill="currentColor" size={13}/></span></div><span className="episode-number">{String(episode.number).padStart(2, '0')}</span><span className="episode-description"><strong>{episode.title}</strong><small>{episode.duration} min <i>·</i> Épisode {episode.number}</small></span><span className={`episode-status ${locked ? 'locked' : ''}`}>{locked ? <><LockKeyhole size={13}/> {episode.price} pièces</> : episode.free ? 'GRATUIT' : <><Check size={13}/> DÉBLOQUÉ</>}</span><ArrowRight className="episode-arrow" size={17}/></button>
}

function WatchPage({ item, episode, unlocked, coins, progress, setProgress, unlockEpisode, startWatching, go }: { item: SeriesType; episode: Episode; unlocked: string[]; coins: number; progress: Progress | null; setProgress: (p: Progress) => void; unlockEpisode: (e: Episode, s: SeriesType) => void; startWatching: (s: SeriesType, e?: Episode) => void; go: (p: string) => void }) {
  const locked = !episode.free && !unlocked.includes(episode.id)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [elapsed, setElapsed] = useState(progress?.seriesId === item.id && progress.episodeId === episode.id ? progress.percent : 0)
  useEffect(() => { setElapsed(progress?.seriesId === item.id && progress.episodeId === episode.id ? progress.percent : 0); setPlaying(false) }, [item.id, episode.id])
  useEffect(() => { if (!playing || locked) return; const timer = window.setInterval(() => setElapsed(value => { const next = Math.min(100, value + .6); setProgress({ seriesId: item.id, episodeId: episode.id, percent: next }); if (next >= 100) setPlaying(false); return next }), 900); return () => window.clearInterval(timer) }, [playing, locked, item.id, episode.id])
  const index = item.episodes.findIndex(e => e.id === episode.id)
  const previous = item.episodes[index - 1]
  const next = item.episodes[index + 1]
  const togglePlay = () => { if (!locked) setPlaying(value => !value) }
  return <main className="watch-page"><div className="watch-top"><button className="back-link" onClick={() => go(`series/${item.id}`)}><ArrowLeft size={16}/> Retour à la série</button><span className="watch-brand"><span className="brand-mark small-mark">J</span> JOTAAY</span></div><div className="watch-layout"><div className="watch-main"><div className={`video-stage ${locked ? 'is-locked' : ''}`} style={{ backgroundImage: `linear-gradient(0deg, rgba(0,0,0,.82), transparent 40%, rgba(0,0,0,.1)), url("${episode.image}")` }}>
    {locked ? <div className="lock-overlay"><span className="lock-icon"><LockKeyhole size={22}/></span><h2>Cette histoire continue…</h2><p>Débloquez l’épisode {episode.number} pour découvrir la suite de {item.title}.</p><button className="button button-gold" onClick={() => unlockEpisode(episode, item)}><Coins size={16}/> Débloquer avec {episode.price} pièces</button><small>Votre solde : <b>{fmt(coins)} pièces</b></small></div> : <><div className="video-top-label">{item.title} <span>·</span> Épisode {episode.number}</div><button className="big-play" aria-label={playing ? 'Mettre en pause' : 'Lire'} onClick={togglePlay}>{playing ? <Pause size={26} fill="currentColor"/> : <Play size={26} fill="currentColor"/>}</button><div className="video-controls"><span>{playing ? 'Lecture en cours' : 'Prêt à regarder'}</span><div className="video-control-actions"><button onClick={() => setMuted(!muted)} aria-label="Volume"><Volume2 size={17} className={muted ? 'muted' : ''}/></button><button aria-label="Lecture"><Play size={16}/></button></div><div className="video-progress" onClick={e => { const rect = e.currentTarget.getBoundingClientRect(); setElapsed(((e.clientX - rect.left) / rect.width) * 100) }}><i style={{ width: `${elapsed}%` }}/></div></div></>}
    </div><div className="watch-episode-info"><div><span className="eyebrow">{item.title.toUpperCase()} · SAISON 1</span><h1>Épisode {episode.number} — {episode.title}</h1><p>Un nouvel épisode, une nouvelle vérité. Durée : {episode.duration} min.</p></div><div className="watch-skip"><button disabled={!previous} onClick={() => previous && startWatching(item, previous)}><SkipBack size={16}/> Précédent</button><button disabled={!next} onClick={() => next && startWatching(item, next)}>Suivant <SkipForward size={16}/></button></div></div></div><aside className="watch-sidebar"><div className="watch-sidebar-heading"><div><span className="eyebrow">CONTINUER L’HISTOIRE</span><h2>Épisodes</h2></div><span>{episode.number} / {item.episodes.length}</span></div><div className="watch-episode-list">{item.episodes.map(ep => <button key={ep.id} className={`watch-episode ${ep.id === episode.id ? 'current' : ''}`} onClick={() => startWatching(item, ep)}><span className="watch-ep-image"><PosterImage src={ep.image} alt=""/><span>{ep.id === episode.id && playing ? <Pause size={12}/> : <Play size={12} fill="currentColor"/>}</span></span><span className="watch-ep-copy"><b>{String(ep.number).padStart(2, '0')} · {ep.title}</b><small>{ep.duration} min {!ep.free && !unlocked.includes(ep.id) && <i>· {ep.price} pièces</i>}</small></span>{!ep.free && !unlocked.includes(ep.id) && <LockKeyhole size={13} className="watch-lock"/>}</button>)}</div><div className="watch-sidebar-foot"><button onClick={() => go('catalog')}>Explorer d’autres séries <ArrowRight size={14}/></button></div></aside></div><section className="watch-recommend"><span className="eyebrow">APRÈS CET ÉPISODE</span><h2>Votre prochaine histoire</h2><div className="watch-recommend-row">{series.filter(s => s.id !== item.id).slice(0, 4).map(s => <button onClick={() => go(`series/${s.id}`)} key={s.id}><PosterImage src={s.image} alt={s.title}/><span>{s.title}<small>{s.genre}</small></span></button>)}</div></section></main>
}

function WalletPage({ coins, transactions, purchasePack }: { coins: number; transactions: Transaction[]; purchasePack: (pack: typeof coinPacks[number]) => void }) {
  return <main className="page-wrap wallet-page"><div className="wallet-heading"><span className="eyebrow">VOTRE ESPACE JOTAAY</span><h1>Le plaisir de la suite.</h1><p>Une histoire qui vous accroche ? Continuez-la à votre rythme.</p></div><section className="balance-panel"><div className="balance-copy"><span>VOTRE SOLDE</span><strong>{fmt(coins)} <i>pièces</i></strong><small>JOTAAY COINS disponibles</small></div><div className="coin-orbit"><span><Coins size={31}/></span><i/><i/><i/></div><div className="balance-stamp">LE CINÉMA<br/>À VOTRE<br/>RYTHME</div></section><section className="pack-section"><div className="section-heading"><div><h2>Choisissez votre pack</h2><p>Des pièces pour ne jamais perdre le fil.</p></div><span className="demo-note"><span/> Paiements simulés pour la démo</span></div><div className="pack-grid">{coinPacks.map((pack, i) => <article className={`pack-card ${i === 1 ? 'pack-popular' : ''}`} key={pack.price}>{i === 1 && <span className="popular-ribbon">LE PLUS CHOISI</span>}<span className="pack-label">{pack.label}</span><div className="pack-coins"><Coins size={22}/><strong>{pack.coins}</strong><span>pièces</span></div><div className="pack-price">{fmt(pack.price)} <small>FCFA</small></div><span className="pack-rate">{Math.round(pack.coins * 100 / pack.price)} pièces / 100 FCFA</span><button className={`button ${i === 1 ? 'button-gold' : 'button-ghost'}`} onClick={() => purchasePack(pack)}>Choisir ce pack <ArrowRight size={15}/></button></article>)}</div><p className="simulation-note"><LockKeyhole size={14}/> Ceci est une démonstration. Aucun paiement réel ne sera effectué.</p></section><section className="transactions"><div className="section-heading"><div><h2>Activité récente</h2><p>Vos mouvements de pièces</p></div><button className="text-link">Tout voir <ArrowRight size={15}/></button></div><div className="transaction-list">{transactions.map((t, i) => <div className="transaction-row" key={`${t.title}-${i}`}><span className={`transaction-icon ${t.kind}`}><Coins size={17}/></span><span className="transaction-copy"><strong>{t.title}</strong><small>{t.detail}</small></span><span className="transaction-date">{t.date}</span><b className={t.amount > 0 ? 'credit' : 'debit'}>{t.amount > 0 ? '+' : '−'}{fmt(Math.abs(t.amount))} <small>pièces</small></b></div>)}</div></section></main>
}

function LibraryPage({ favorites, progress, toggleFavorite, openSeries, startWatching }: { favorites: string[]; progress: Progress | null; toggleFavorite: (id: string) => void; openSeries: (s: SeriesType) => void; startWatching: (s: SeriesType, e?: Episode) => void }) {
  const favs = series.filter(s => favorites.includes(s.id))
  const recent = progress ? series.find(s => s.id === progress.seriesId) : undefined
  return <main className="page-wrap library-page"><div className="page-intro library-intro"><span className="eyebrow">VOTRE ESPACE PERSONNEL</span><h1>Votre cinéma,<br/><em>à vous.</em></h1><p>Retrouvez ici les histoires qui comptent pour vous.</p></div><section className="library-feature"><div className="library-feature-image" style={{ backgroundImage: `linear-gradient(90deg, rgba(12,12,15,.93), rgba(12,12,15,.1)), url("${recent?.banner || series[1].banner}")` }}/><div><span className="eyebrow gold-text">REPRENDRE LA LECTURE</span><h2>{recent?.title || 'Une histoire vous attend'}</h2><p>{progress ? `Vous en étiez à l’épisode ${recent?.episodes.find(e => e.id === progress.episodeId)?.number || 1}. L’histoire n’est pas terminée.` : 'Lancez une série et retrouvez votre progression ici.'}</p><button className="button button-gold" onClick={() => recent ? startWatching(recent, recent.episodes.find(e => e.id === progress?.episodeId)) : openSeries(series[0])}><Play fill="currentColor" size={15}/> {recent ? 'Continuer' : 'Découvrir une série'}</button></div></section><section className="library-section"><div className="section-heading"><div><h2>Mes séries favorites</h2><p>{favs.length} série{favs.length !== 1 ? 's' : ''} enregistrée{favs.length !== 1 ? 's' : ''}</p></div></div>{favs.length ? <div className="catalog-grid">{favs.map(item => <SeriesCard key={item.id} item={item} onOpen={() => openSeries(item)} favorite onFavorite={() => toggleFavorite(item.id)}/>)}</div> : <div className="empty-state compact"><Bookmark size={25}/><h2>Votre liste est vide</h2><p>Gardez vos séries préférées à portée de main.</p><button className="button button-ghost" onClick={() => openSeries(series[0])}>Explorer les séries <ArrowRight size={15}/></button></div>}</section><section className="library-section recently-watched"><div className="section-heading"><div><h2>Récemment regardés</h2><p>Reprenez l’histoire là où vous l’avez laissée.</p></div></div>{recent ? <button className="recent-row" onClick={() => startWatching(recent, recent.episodes.find(e => e.id === progress?.episodeId))}><PosterImage src={recent.image} alt={recent.title}/><span><strong>{recent.title}</strong><small>Épisode {recent.episodes.find(e => e.id === progress?.episodeId)?.number || 1} · En cours</small><i><b style={{ width: `${progress?.percent || 38}%` }}/></i></span><ArrowRight size={18}/></button> : <p className="muted-copy">Votre historique apparaîtra ici.</p>}</section></main>
}

function ProfilePage({ coins, favorites, progress, go }: { coins: number; favorites: number; progress: Progress | null; go: (p: string) => void }) {
  return <main className="page-wrap profile-page"><div className="profile-cover"><span>J</span><div className="profile-cover-copy"><span className="eyebrow">VOTRE COMPTE JOTAAY</span><h1>Bonjour, Aminata.</h1><p>Installez-vous. Votre prochaine histoire vous attend.</p></div><div className="profile-badge"><span className="avatar large">A</span><b>AMINATA DIOP</b><small>Membre depuis 2025</small></div></div><section className="profile-stats"><button onClick={() => go('wallet')}><span><Coins size={18}/></span><small>MON SOLDE</small><strong>{fmt(coins)} <i>pièces</i></strong><em>Gérer mon portefeuille <ArrowRight size={14}/></em></button><button onClick={() => go('library')}><span><Heart size={18}/></span><small>MA BIBLIOTHÈQUE</small><strong>{favorites} <i>séries favorites</i></strong><em>Voir ma bibliothèque <ArrowRight size={14}/></em></button><button onClick={() => go('library')}><span><Play size={18}/></span><small>EN COURS</small><strong>{progress ? '1' : '0'} <i>série commencée</i></strong><em>Reprendre la lecture <ArrowRight size={14}/></em></button></section><section className="settings-panel"><div><span className="eyebrow">PRÉFÉRENCES</span><h2>Vos paramètres</h2><p>Les réglages de profil seront disponibles prochainement.</p></div><button onClick={() => alert('Vos préférences sont à jour dans cette démo.')}><Settings size={17}/> Gérer les préférences <ArrowRight size={15}/></button></section></main>
}

function BookCard({ item, onOpen, reading }: { item: Book; onOpen: () => void; reading: Reading | null }) {
  const isReading = reading?.bookId === item.id
  return <article className="book-card">
    <button className="book-cover-button" onClick={onOpen} aria-label={`Découvrir ${item.title}`}>
      <span className="book-cover" style={{ backgroundImage: `linear-gradient(158deg, ${item.color}d9, ${item.color}66 55%, rgba(9,9,13,.94)), url("${item.cover}")` }}>
        <span className="book-cover-frame" />
        <span className="book-cover-badge">{item.badge || 'ROMAN'}</span>
        <span className="book-cover-title">{item.title}</span>
        <span className="book-cover-rule" />
        <span className="book-cover-author">{item.author}</span>
        <span className="book-cover-shine" />
      </span>
      <span className="book-read-pill">{isReading ? <><BookOpen size={14} /> Reprendre</> : <><BookText size={14} /> Lire</>}</span>
      <span className="book-rating"><Star size={12} fill="currentColor" />{item.rating}</span>
    </button>
    <div className="book-meta"><strong>{item.title}</strong><small>{item.author}</small><span className="book-reads">{item.reads} lectures</span></div>
  </article>
}

function BooksPage({ search, setSearch, category, setCategory, filter, setFilter, openBook, reading, startReading }: { search: string; setSearch: (s: string) => void; category: string; setCategory: (s: string) => void; filter: string; setFilter: (s: string) => void; openBook: (b: Book) => void; reading: Reading | null; startReading: (b: Book, c?: Chapter) => void }) {
  const filtered = useMemo(() => books.filter(item => {
    const matchesSearch = `${item.title} ${item.author} ${item.genre} ${item.synopsis}`.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === 'Tout' || item.category === category
    const matchesFilter = filter === 'Tout' || filter === 'Tendance' && item.badge === 'TENDANCE' || filter === 'Nouveautés' && item.badge === 'NOUVEAU' || filter === 'Gratuites' && item.chapters[0].free || filter === 'Exclusifs' && item.exclusive
    return matchesSearch && matchesCategory && matchesFilter
  }), [search, category, filter])
  const readingBook = reading ? books.find(b => b.id === reading.bookId) : undefined
  const readingChapter = readingBook?.chapters.find(c => c.id === reading?.chapterId) || readingBook?.chapters[0]
  const companion = books.filter(b => b.seriesId)
  return <main className="page-wrap books-page">
    <div className="page-intro"><span className="eyebrow">LA BIBLIOTHÈQUE JOTAAY</span><h1>Des histoires<br /><em>à dévorer.</em></h1><p>Romans, sagas et récits d’ici. Installez-vous, tournez la page, laissez-vous emporter.</p></div>
    {readingBook && readingChapter && <section className="reading-resume"><button className="reading-resume-card" onClick={() => startReading(readingBook, readingChapter)}>
      <span className="reading-resume-cover" style={{ backgroundImage: `linear-gradient(158deg, ${readingBook.color}d9, rgba(9,9,13,.94)), url("${readingBook.cover}")` }}><span>{readingBook.title}</span></span>
      <span className="reading-resume-copy"><span className="eyebrow gold-text">REPRENDRE LA LECTURE</span><strong>{readingBook.title}</strong><span>Chapitre {readingChapter.number} — {readingChapter.title}</span><small>Continuer à lire <ArrowRight size={14} /></small></span>
      <span className="reading-resume-cta"><BookOpen size={22} /></span>
    </button></section>}
    <div className="catalog-tools"><label className="catalog-search"><Search size={19} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un livre, un auteur…"/><span>⌘ K</span></label><div className="filter-tabs">{['Tout', 'Tendance', 'Nouveautés', 'Gratuites', 'Exclusifs'].map(value => <button className={filter === value ? 'selected' : ''} key={value} onClick={() => setFilter(value)}>{value}</button>)}</div></div>
    <div className="category-row" id="book-categories"><span>Explorer par genre</span>{bookCategories.map(value => <button key={value} onClick={() => setCategory(value)} className={category === value ? 'selected' : ''}>{value}</button>)}</div>
    {companion.length > 0 && <Reveal><section className="companion-section"><div className="section-heading"><div><h2>Vos séries préférées, en romans</h2><p>Les histoires de JOTAAY à lire ou relire</p></div></div><div className="companion-row">{companion.map(b => <button className="companion-card" key={b.id} onClick={() => openBook(b)}>
      <span className="companion-cover" style={{ backgroundImage: `linear-gradient(158deg, ${b.color}d9, rgba(9,9,13,.94)), url("${b.cover}")` }}><span>{b.title}</span></span>
      <span className="companion-copy"><small>{b.author}</small><strong>{b.title}</strong><span><Star size={12} fill="currentColor" />{b.rating} <i>·</i> {b.reads} lectures</span>{b.seriesId && <em>Voir la série <ArrowRight size={13} /></em>}</span>
    </button>)}</div></section></Reveal>}
    <div className="results-label">{filtered.length} livre{filtered.length !== 1 ? 's' : ''} à découvrir <span>·</span> {category}</div>
    {filtered.length ? <Reveal className="books-grid">{filtered.map(item => <BookCard key={item.id} item={item} onOpen={() => openBook(item)} reading={reading} />)}</Reveal> : <div className="empty-state"><BookText size={28} /><h2>Aucun livre trouvé</h2><p>Essayez un autre titre ou modifiez vos filtres.</p><button className="button button-ghost" onClick={() => { setSearch(''); setCategory('Tout'); setFilter('Tout') }}>Réinitialiser les filtres</button></div>}
  </main>
}

function BookDetailPage({ item, openChapter, unlocked, reading, go, openBook }: { item: Book; openChapter: (b: Book, c?: Chapter) => void; unlocked: string[]; reading: Reading | null; go: (p: string) => void; openBook: (b: Book) => void }) {
  const resumeChapter = reading?.bookId === item.id ? item.chapters.find(c => c.id === reading.chapterId) : undefined
  const more = books.filter(b => b.id !== item.id)
  return <main className="book-detail-page">
    <section className="book-detail-hero" style={{ backgroundImage: `linear-gradient(90deg, #0b0b0f 0%, rgba(11,11,15,.9) 34%, rgba(11,11,15,.35) 100%), linear-gradient(0deg, #0b0b0f 0%, transparent 62%), url("${item.banner}")` }}>
      <button className="back-link" onClick={() => go('books')}><ArrowLeft size={16} /> Bibliothèque</button>
      <div className="book-detail-copy">
        <div className="book-detail-cover" style={{ backgroundImage: `linear-gradient(158deg, ${item.color}d9, ${item.color}66 55%, rgba(9,9,13,.95)), url("${item.cover}")` }}><span className="book-cover-frame" /><span className="book-cover-title">{item.title}</span><span className="book-cover-rule" /><span className="book-cover-author">{item.author}</span></div>
        <div className="book-detail-info"><span className="eyebrow gold-text">{item.exclusive ? 'UNE CRÉATION ORIGINALE JOTAAY' : 'UN ROMAN À DÉCOUVRIR'}</span><h1>{item.title}</h1><span className="book-detail-author">par {item.author}</span><div className="detail-meta"><span className="rating"><Star size={14} fill="currentColor" />{item.rating}</span><span>{item.reads} lectures</span><span>{item.likes} j’aime</span><span>{item.chapters.length} chapitres</span></div><p>{item.synopsis}</p>
          <div className="detail-actions"><button className="button button-gold" onClick={() => openChapter(item, resumeChapter || item.chapters[0])}><BookOpen size={16} /> {resumeChapter ? 'Reprendre la lecture' : 'Commencer à lire'}</button>{item.seriesId && <button className="button button-ghost" onClick={() => go(`series/${item.seriesId}`)}>Voir la série <ArrowRight size={16} /></button>}</div>
        </div>
      </div>
    </section>
    <section className="episode-section chapter-section"><div className="episode-heading"><div><span className="eyebrow">LE ROMAN</span><h2>Chapitres</h2></div><span className="episode-count">{item.chapters.length} chapitres <i>·</i> {item.genre}</span></div><div className="episode-list">{item.chapters.map(ch => <ChapterRow key={ch.id} item={item} chapter={ch} unlocked={unlocked.includes(ch.id)} openChapter={openChapter} />)}</div><div className="episode-note"><LockKeyhole size={15} /> Les chapitres premium se débloquent avec vos JOTAAY COINS.</div></section>
    <section className="more-like"><div className="section-heading"><div><h2>À découvrir aussi</h2><p>D’autres histoires à dévorer</p></div><button className="text-link" onClick={() => go('books')}>Toute la bibliothèque <ArrowRight size={15} /></button></div><div className="books-grid more-books">{more.slice(0, 5).map(b => <BookCard key={b.id} item={b} onOpen={() => openBook(b)} reading={reading} />)}</div></section>
  </main>
}
function ChapterRow({ item, chapter, unlocked, openChapter }: { item: Book; chapter: Chapter; unlocked: boolean; openChapter: (b: Book, c?: Chapter) => void }) {
  const locked = !chapter.free && !unlocked
  return <button className="episode-row chapter-row" onClick={() => openChapter(item, chapter)}><span className="chapter-thumb" style={{ backgroundImage: `linear-gradient(150deg, ${item.color}cc, rgba(9,9,13,.9)), url("${item.cover}")` }}><BookText size={18} /></span><span className="episode-number">{String(chapter.number).padStart(2, '0')}</span><span className="episode-description"><strong>{chapter.title}</strong><small>{chapter.minutes} min de lecture <i>·</i> Chapitre {chapter.number}</small></span><span className={`episode-status ${locked ? 'locked' : ''}`}>{locked ? <><LockKeyhole size={13} /> {chapter.price} pièces</> : chapter.free ? 'GRATUIT' : <><Check size={13} /> DÉBLOQUÉ</>}</span><ArrowRight className="episode-arrow" size={17} /></button>
}

function ReaderPage({ item, chapter, unlocked, coins, unlockChapter, startReading, go }: { item: Book; chapter: Chapter; unlocked: string[]; coins: number; unlockChapter: (c: Chapter, b: Book) => void; startReading: (b: Book, c?: Chapter) => void; go: (p: string) => void }) {
  const locked = !chapter.free && !unlocked.includes(chapter.id)
  const [fontSize, setFontSize] = useState(19)
  const [scrollPct, setScrollPct] = useState(0)
  const index = item.chapters.findIndex(c => c.id === chapter.id)
  const previous = item.chapters[index - 1]
  const next = item.chapters[index + 1]
  useEffect(() => { setScrollPct(0); window.scrollTo({ top: 0 }) }, [item.id, chapter.id])
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrollPct(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <main className="reader-page">
    <div className="reader-progress"><i style={{ width: `${scrollPct}%` }} /></div>
    <div className="watch-top reader-top"><button className="back-link" onClick={() => go(`book/${item.id}`)}><ArrowLeft size={16} /> Retour au livre</button><span className="watch-brand"><span className="brand-mark small-mark">J</span> JOTAAY <i className="reader-brand-dot">·</i> LECTURE</span><div className="reader-font-controls"><button onClick={() => setFontSize(s => Math.max(15, s - 1))} aria-label="Réduire le texte">A−</button><Type size={16} /><button onClick={() => setFontSize(s => Math.min(27, s + 1))} aria-label="Agrandir le texte">A+</button></div></div>
    <div className="reader-layout"><div className="reader-main">
      <div className="reader-heading"><span className="eyebrow gold-text">{item.title.toUpperCase()}</span><h1>{chapter.title}</h1><span className="reader-byline">Chapitre {chapter.number} <i>·</i> {chapter.minutes} min de lecture <i>·</i> par {item.author}</span></div>
      {locked ? <div className="reader-lock"><span className="lock-icon"><LockKeyhole size={22} /></span><h2>La suite vous attend…</h2><p>Débloquez le chapitre {chapter.number} pour continuer {item.title}.</p><button className="button button-gold" onClick={() => unlockChapter(chapter, item)}><Coins size={16} /> Débloquer · {chapter.price} pièces</button><small>Votre solde : <b>{fmt(coins)} pièces</b></small></div> : <div className="reader-prose" style={{ fontSize }}>{chapter.content.map((p, i) => <p className={i === 0 ? 'lead' : ''} key={i}>{p}</p>)}<div className="reader-end"><span>✦</span></div></div>}
      <div className="reader-pager"><button disabled={!previous} onClick={() => previous && startReading(item, previous)}><SkipBack size={16} /> Chapitre précédent</button><button disabled={!next} onClick={() => next && startReading(item, next)}>Chapitre suivant <SkipForward size={16} /></button></div>
    </div>
    <aside className="reader-sidebar"><div className="watch-sidebar-heading"><div><span className="eyebrow">SOMMAIRE</span><h2>Chapitres</h2></div><span>{chapter.number} / {item.chapters.length}</span></div><div className="watch-episode-list reader-chapter-list">{item.chapters.map(ch => <button key={ch.id} className={`watch-episode ${ch.id === chapter.id ? 'current' : ''}`} onClick={() => startReading(item, ch)}><span className="watch-ep-image reader-chapter-thumb" style={{ backgroundImage: `linear-gradient(150deg, ${item.color}cc, rgba(9,9,13,.9)), url("${item.cover}")` }}><BookText size={14} /></span><span className="watch-ep-copy"><b>{String(ch.number).padStart(2, '0')} · {ch.title}</b><small>{ch.minutes} min {!ch.free && !unlocked.includes(ch.id) && <i>· {ch.price} pièces</i>}</small></span>{!ch.free && !unlocked.includes(ch.id) && <LockKeyhole size={13} className="watch-lock" />}</button>)}</div><div className="watch-sidebar-foot"><button onClick={() => go(`book/${item.id}`)}>Détails du livre <ArrowRight size={14} /></button></div></aside></div>
  </main>
}

function MobileNav({ page, go }: { page: Page; go: (p: string) => void }) {
  return <nav className="mobile-bottom-nav"><button className={page === 'home' ? 'active' : ''} onClick={() => go('home')}><Home size={19}/><span>Accueil</span></button><button className={page === 'catalog' ? 'active' : ''} onClick={() => go('catalog')}><Clapperboard size={19}/><span>Séries</span></button><button className={page === 'books' || page === 'book' || page === 'read' ? 'active' : ''} onClick={() => go('books')}><BookText size={19}/><span>Livres</span></button><button className={page === 'library' ? 'active' : ''} onClick={() => go('library')}><Library size={19}/><span>Ma liste</span></button><button className={page === 'wallet' ? 'active' : ''} onClick={() => go('wallet')}><Coins size={19}/><span>Pièces</span></button></nav>
}
function Footer({ go }: { go: (p: string) => void }) {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const subscribe = (e: FormEvent) => { e.preventDefault(); if (!email.trim()) return; setSent(true); setEmail(''); window.setTimeout(() => setSent(false), 3500) }
  return <footer className="site-footer">
    <div className="footer-pattern" aria-hidden="true" />
    <div className="footer-main">
      <div className="footer-brand-col">
        <a className="brand footer-brand" href="#/" onClick={e => { e.preventDefault(); go('home') }} aria-label="Jotaay, accueil"><span className="brand-mark">J</span><span>JOTAAY</span><i>.</i></a>
        <p>Des histoires qui nous ressemblent. Séries et romans africains, à regarder et à lire, partout avec vous.</p>
        <div className="footer-socials">
          <button aria-label="Instagram" onClick={() => alert('Retrouvez JOTAAY bientôt sur Instagram.')}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></button>
          <button aria-label="X" onClick={() => alert('Retrouvez JOTAAY bientôt sur X.')}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25h6.83l4.713 6.231 5.447-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z"/></svg></button>
          <button aria-label="Facebook" onClick={() => alert('Retrouvez JOTAAY bientôt sur Facebook.')}><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z"/></svg></button>
          <button aria-label="YouTube" onClick={() => alert('Retrouvez JOTAAY bientôt sur YouTube.')}><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z"/></svg></button>
        </div>
      </div>
      <div className="footer-links footer-col">
        <h4>Explorer</h4>
        <button onClick={() => go('catalog')}>Découvrir les séries</button>
        <button onClick={() => go('books')}>Lire les romans</button>
        <button onClick={() => { go('catalog'); setTimeout(() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' }), 100) }}>Catégories</button>
        <button onClick={() => go('catalog')}>Nouveautés</button>
      </div>
      <div className="footer-links footer-col">
        <h4>Mon espace</h4>
        <button onClick={() => go('library')}>Ma bibliothèque</button>
        <button onClick={() => go('wallet')}>JOTAAY COINS</button>
        <button onClick={() => go('profile')}>Mon profil</button>
        <button onClick={() => go('library')}>Reprendre la lecture</button>
      </div>
      <div className="footer-newsletter">
        <h4>La lettre JOTAAY</h4>
        <p>Une fois par mois, nos nouvelles histoires et nos coups de cœur, directement dans votre boîte mail.</p>
        <form className="footer-newsletter-form" onSubmit={subscribe}>
          <Mail size={16} />
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Votre adresse e-mail" aria-label="Votre adresse e-mail" />
          <button type="submit" aria-label="S’inscrire">{sent ? <Check size={16} /> : <Send size={16} />}</button>
        </form>
        <small className={sent ? 'is-sent' : ''}>{sent ? 'Merci ! Vous êtes inscrit·e à la démo.' : 'Démonstration · aucun e-mail réel envoyé.'}</small>
      </div>
    </div>
    <div className="footer-signoff">Fait avec <span>♥</span> à Dakar</div>
    <div className="footer-bottom"><span>© 2025 JOTAAY · Teranga Labs</span><span>Le cinéma et les récits africains, partout avec vous.</span><button onClick={() => alert('Version démo JOTAAY · aucun paiement ni compte réel.')}>À propos de cette démo</button></div>
  </footer>
}
