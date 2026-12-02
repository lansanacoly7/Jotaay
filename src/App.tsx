import { useCallback, useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { dramas, stories, type Chapter, type Drama, type Episode, type Story } from './data'
import type {
  CheckoutIntent,
  Page,
  PaymentProvider,
  ReadProgress,
  RouteState,
  Transaction,
  UnlockTarget,
  UserPreferences,
  WatchProgress,
} from './types'
import { Footer, Header, MobileBottomNav } from './components/Shared'
import { CheckoutModal, SearchModal, TrailerModal, UnlockModal } from './components/Modals'
import { HomePage } from './pages/HomePage'
import { DramasPage, StoriesPage } from './pages/CatalogPages'
import { DramaDetailPage, WatchPage } from './pages/DramaExperience'
import { ReaderPage, StoryDetailPage } from './pages/StoryExperience'
import { LibraryPage, PremiumWalletPage, ProfilePage } from './pages/AccountAndMonetization'

const readStore = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const parseRoute = (): RouteState => {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const [head, id, subId] = parts
  if (head === 'drama' && id) return { page: 'drama', id }
  if (head === 'watch' && id) return { page: 'watch', id, subId }
  if (head === 'story' && id) return { page: 'story', id }
  if (head === 'read' && id) return { page: 'read', id, subId }
  if (head && ['dramas', 'stories', 'premium', 'library', 'profile'].includes(head)) {
    return { page: head as Page }
  }
  return { page: 'home' }
}

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n)

export default function App() {
  const [route, setRoute] = useState<RouteState>(parseRoute)
  const [coins, setCoins] = useState<number>(() => readStore('aurea-coins', 20))
  const [hasPass, setHasPass] = useState<boolean>(() => readStore('aurea-pass', false))
  const [savedDramas, setSavedDramas] = useState<string[]>(() =>
    readStore('aurea-saved-dramas', ['house-of-silk', 'midnight-in-dakar'])
  )
  const [savedStories, setSavedStories] = useState<string[]>(() =>
    readStore('aurea-saved-stories', ['the-silk-heirloom'])
  )
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => readStore('aurea-unlocked', []))
  const [watchProgress, setWatchProgress] = useState<WatchProgress | null>(() =>
    readStore('aurea-watch-progress', {
      dramaId: 'midnight-in-dakar',
      episodeId: 'mid-e1',
      percent: 44,
      seconds: 540,
      updatedAt: Date.now(),
    })
  )
  const [episodeProgressMap, setEpisodeProgressMap] = useState<Record<string, number>>(() =>
    readStore('aurea-ep-progress', { 'mid-e1': 44 })
  )
  const [readProgress, setReadProgress] = useState<ReadProgress | null>(() =>
    readStore('aurea-read-progress', {
      storyId: 'the-silk-heirloom',
      chapterId: 'the-silk-heirloom-c1',
      percent: 38,
      updatedAt: Date.now(),
    })
  )
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    readStore('aurea-transactions-fr', [
      {
        id: 'tx-welcome',
        title: 'Bonus de bienvenue',
        detail: 'Crédit offert AUREA',
        date: 'Aujourd’hui',
        amountLabel: '+20 pièces',
        kind: 'credit',
        provider: 'wallet',
      },
    ])
  )
  const [prefs, setPrefs] = useState<UserPreferences>(() =>
    readStore('aurea-prefs', {
      defaultQuality: 'Auto (1080p)',
      autoPlayNext: true,
      readerTheme: 'obsidian',
      readerFont: 'serif',
      readerSize: 19,
    })
  )

  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [trailerDrama, setTrailerDrama] = useState<Drama | null>(null)
  const [unlockTarget, setUnlockTarget] = useState<UnlockTarget | null>(null)
  const [checkoutIntent, setCheckoutIntent] = useState<CheckoutIntent | null>(null)
  const [pendingUnlockAfterCheckout, setPendingUnlockAfterCheckout] = useState<UnlockTarget | null>(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const onHash = () => {
      setRoute(parseRoute())
      setProfileOpen(false)
      setMobileMenuOpen(false)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setProfileOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => { localStorage.setItem('aurea-coins', JSON.stringify(coins)) }, [coins])
  useEffect(() => { localStorage.setItem('aurea-pass', JSON.stringify(hasPass)) }, [hasPass])
  useEffect(() => { localStorage.setItem('aurea-saved-dramas', JSON.stringify(savedDramas)) }, [savedDramas])
  useEffect(() => { localStorage.setItem('aurea-saved-stories', JSON.stringify(savedStories)) }, [savedStories])
  useEffect(() => { localStorage.setItem('aurea-unlocked', JSON.stringify(unlockedIds)) }, [unlockedIds])
  useEffect(() => { localStorage.setItem('aurea-watch-progress', JSON.stringify(watchProgress)) }, [watchProgress])
  useEffect(() => { localStorage.setItem('aurea-ep-progress', JSON.stringify(episodeProgressMap)) }, [episodeProgressMap])
  useEffect(() => { localStorage.setItem('aurea-read-progress', JSON.stringify(readProgress)) }, [readProgress])
  useEffect(() => { localStorage.setItem('aurea-transactions-fr', JSON.stringify(transactions)) }, [transactions])
  useEffect(() => { localStorage.setItem('aurea-prefs', JSON.stringify(prefs)) }, [prefs])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3400)
    return () => window.clearTimeout(timer)
  }, [toast])

  const go = (path: string) => {
    window.location.hash = path === 'home' ? '#/' : `#/${path}`
    setProfileOpen(false)
    setMobileMenuOpen(false)
  }

  const toggleSaveDrama = (id: string) => {
    const exists = savedDramas.includes(id)
    setSavedDramas((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]))
    setToast(exists ? 'Retirée de votre bibliothèque' : 'Ajoutée à votre bibliothèque')
  }

  const toggleSaveStory = (id: string) => {
    const exists = savedStories.includes(id)
    setSavedStories((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]))
    setToast(exists ? 'Histoire retirée de votre liste' : 'Histoire enregistrée dans votre liste')
  }

  const handleSelectEpisode = (drama: Drama, episode: Episode = drama.episodes[0]) => {
    const unlocked = hasPass || episode.free || unlockedIds.includes(episode.id)
    if (!unlocked) {
      setUnlockTarget({ kind: 'episode', drama, episode })
      return
    }
    go(`watch/${drama.id}/${episode.id}`)
  }

  const handleSelectChapter = (story: Story, chapter: Chapter = story.chapters[0]) => {
    go(`read/${story.id}/${chapter.id}`)
  }

  const handleSaveWatchProgress = useCallback(
    (dramaId: string, episodeId: string, percent: number, seconds: number) => {
      setWatchProgress({ dramaId, episodeId, percent, seconds, updatedAt: Date.now() })
      setEpisodeProgressMap((prev) => ({ ...prev, [episodeId]: Math.round(percent) }))
    },
    []
  )

  const handleSaveReadProgress = useCallback((storyId: string, chapterId: string, percent: number) => {
    setReadProgress({ storyId, chapterId, percent, updatedAt: Date.now() })
  }, [])

  const handleUnlockWithCoins = (target: UnlockTarget) => {
    const price = target.kind === 'episode' ? target.episode.price : target.chapter.price
    const id = target.kind === 'episode' ? target.episode.id : target.chapter.id
    if (coins < price) {
      setPendingUnlockAfterCheckout(target)
      setUnlockTarget(null)
      go('premium')
      return
    }

    setCoins((c) => c - price)
    setUnlockedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: target.kind === 'episode' ? 'Épisode débloqué' : 'Chapitre débloqué',
        detail:
          target.kind === 'episode'
            ? `${target.drama.title} ${target.drama.titleAccent ?? ''} · Ép. ${target.episode.number}`
            : `${target.story.title} · Ch. ${target.chapter.number}`,
        date: 'À l’instant',
        amountLabel: `−${price} pièces`,
        kind: 'debit',
        provider: 'wallet',
      },
      ...prev,
    ])
    setUnlockTarget(null)
    setToast('Débloqué ! Bonne séance.')

    if (target.kind === 'episode') {
      go(`watch/${target.drama.id}/${target.episode.id}`)
    } else {
      go(`read/${target.story.id}/${target.chapter.id}`)
    }
  }

  const handleCheckoutComplete = (intent: CheckoutIntent, provider: PaymentProvider, phone: string) => {
    const providerLabel = provider === 'wave' ? 'Wave' : 'Orange Money'
    if (intent.kind === 'pack') {
      const gained = intent.pack.coins
      setCoins((c) => c + gained)
      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          title: `Recharge ${gained} pièces`,
          detail: `${providerLabel} (${phone}) · ${fmt(intent.pack.price)} FCFA`,
          date: 'À l’instant',
          amountLabel: `+${gained} pièces`,
          kind: 'credit',
          provider,
        },
        ...prev,
      ])
      setToast(`${gained} pièces créditées via ${providerLabel}`)
    } else {
      setHasPass(true)
      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          title: intent.plan.name,
          detail: `${providerLabel} (${phone}) · ${fmt(intent.plan.price)} FCFA`,
          date: 'À l’instant',
          amountLabel: 'Pass Actif',
          kind: 'subscription',
          provider,
        },
        ...prev,
      ])
      setToast(`Bienvenue sur le Pass AUREA via ${providerLabel} !`)
    }

    setCheckoutIntent(null)

    if (pendingUnlockAfterCheckout) {
      const pending = pendingUnlockAfterCheckout
      setPendingUnlockAfterCheckout(null)
      if (pending.kind === 'episode') {
        go(`watch/${pending.drama.id}/${pending.episode.id}`)
      } else {
        go(`read/${pending.story.id}/${pending.chapter.id}`)
      }
    }
  }

  const activeDrama = dramas.find((d) => d.id === route.id) || dramas[0]
  const activeEpisode = activeDrama.episodes.find((e) => e.id === route.subId) || activeDrama.episodes[0]
  const activeStory = stories.find((s) => s.id === route.id) || stories[0]
  const activeChapter = activeStory.chapters.find((c) => c.id === route.subId) || activeStory.chapters[0]

  return (
    <div className="app-shell">
      <Header
        page={route.page}
        coins={coins}
        hasPass={hasPass}
        profileOpen={profileOpen}
        setProfileOpen={setProfileOpen}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onOpenSearch={() => setSearchOpen(true)}
        go={go}
      />

      {route.page === 'home' && (
        <HomePage
          savedDramas={savedDramas}
          watchProgress={watchProgress}
          readProgress={readProgress}
          hasPass={hasPass}
          onToggleSaveDrama={toggleSaveDrama}
          onOpenDrama={(d) => go(`drama/${d.id}`)}
          onWatchEpisode={handleSelectEpisode}
          onOpenTrailer={(d) => setTrailerDrama(d)}
          onOpenStory={(s) => go(`story/${s.id}`)}
          onContinueReading={(s, chId) => go(`read/${s.id}/${chId}`)}
          go={go}
        />
      )}

      {route.page === 'dramas' && (
        <DramasPage
          savedDramas={savedDramas}
          onToggleSaveDrama={toggleSaveDrama}
          onOpenDrama={(d) => go(`drama/${d.id}`)}
        />
      )}

      {route.page === 'stories' && <StoriesPage onOpenStory={(s) => go(`story/${s.id}`)} />}

      {route.page === 'drama' && (
        <DramaDetailPage
          drama={activeDrama}
          savedDramas={savedDramas}
          unlockedIds={unlockedIds}
          hasPass={hasPass}
          watchProgress={watchProgress}
          episodeProgressMap={episodeProgressMap}
          onToggleSaveDrama={toggleSaveDrama}
          onSelectEpisode={handleSelectEpisode}
          onOpenTrailer={(d) => setTrailerDrama(d)}
          onOpenDrama={(d) => go(`drama/${d.id}`)}
          go={go}
        />
      )}

      {route.page === 'watch' && (
        <WatchPage
          drama={activeDrama}
          episode={activeEpisode}
          unlockedIds={unlockedIds}
          hasPass={hasPass}
          defaultQuality={prefs.defaultQuality}
          autoPlayNext={prefs.autoPlayNext}
          episodeProgressMap={episodeProgressMap}
          onSaveProgress={handleSaveWatchProgress}
          onRequestUnlock={(drama, episode) => setUnlockTarget({ kind: 'episode', drama, episode })}
          onSelectEpisode={handleSelectEpisode}
          go={go}
        />
      )}

      {route.page === 'story' && (
        <StoryDetailPage
          story={activeStory}
          savedStories={savedStories}
          unlockedIds={unlockedIds}
          hasPass={hasPass}
          readProgress={readProgress}
          onToggleSaveStory={toggleSaveStory}
          onSelectChapter={handleSelectChapter}
          onOpenStory={(s) => go(`story/${s.id}`)}
          go={go}
        />
      )}

      {route.page === 'read' && (
        <ReaderPage
          story={activeStory}
          chapter={activeChapter}
          unlockedIds={unlockedIds}
          hasPass={hasPass}
          prefs={prefs}
          onUpdatePrefs={(patch) => setPrefs((prev) => ({ ...prev, ...patch }))}
          onSaveReadProgress={handleSaveReadProgress}
          onRequestUnlock={(story, chapter) => setUnlockTarget({ kind: 'chapter', story, chapter })}
          onSelectChapter={handleSelectChapter}
          go={go}
        />
      )}

      {route.page === 'premium' && (
        <PremiumWalletPage
          coins={coins}
          hasPass={hasPass}
          transactions={transactions}
          onStartCheckout={(intent) => setCheckoutIntent(intent)}
        />
      )}

      {route.page === 'library' && (
        <LibraryPage
          savedDramas={savedDramas}
          savedStories={savedStories}
          unlockedIds={unlockedIds}
          watchProgress={watchProgress}
          readProgress={readProgress}
          onToggleSaveDrama={toggleSaveDrama}
          onOpenDrama={(d) => go(`drama/${d.id}`)}
          onWatchEpisode={handleSelectEpisode}
          onOpenStory={(s) => go(`story/${s.id}`)}
          onContinueReading={(s, chId) => go(`read/${s.id}/${chId}`)}
          go={go}
        />
      )}

      {route.page === 'profile' && (
        <ProfilePage
          coins={coins}
          hasPass={hasPass}
          savedCount={savedDramas.length + savedStories.length}
          unlockedCount={unlockedIds.length}
          prefs={prefs}
          onUpdatePrefs={(patch) => setPrefs((prev) => ({ ...prev, ...patch }))}
          go={go}
        />
      )}

      {route.page !== 'watch' && route.page !== 'read' && <Footer go={go} onNotify={setToast} />}
      <MobileBottomNav page={route.page} go={go} />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectDrama={(d) => go(`drama/${d.id}`)}
        onSelectStory={(s) => go(`story/${s.id}`)}
      />

      <TrailerModal
        drama={trailerDrama}
        onClose={() => setTrailerDrama(null)}
        onWatchEpisodeOne={(d) => {
          setTrailerDrama(null)
          handleSelectEpisode(d, d.episodes[0])
        }}
      />

      <UnlockModal
        target={unlockTarget}
        coins={coins}
        onClose={() => setUnlockTarget(null)}
        onUnlockWithCoins={handleUnlockWithCoins}
        onOpenTopUp={() => {
          const target = unlockTarget
          setPendingUnlockAfterCheckout(target)
          setUnlockTarget(null)
          setCheckoutIntent({ kind: 'pack', pack: { id: 'pack-popular', coins: 75, price: 1000, label: 'Populaire', popular: true } })
        }}
        onChooseMonthlyPass={() => {
          const target = unlockTarget
          setPendingUnlockAfterCheckout(target)
          setUnlockTarget(null)
          setCheckoutIntent({
            kind: 'subscription',
            plan: {
              id: 'monthly',
              name: 'Pass AUREA Mensuel',
              price: 3500,
              period: 'mois',
              badge: 'RECOMMANDÉ',
              perks: [],
            },
          })
        }}
      />

      <CheckoutModal
        intent={checkoutIntent}
        onClose={() => {
          setCheckoutIntent(null)
          setPendingUnlockAfterCheckout(null)
        }}
        onComplete={handleCheckoutComplete}
      />

      {toast && (
        <div className="toast" role="status">
          <Check size={16} style={{ color: 'var(--gold)' }} />
          <span>{toast}</span>
          <button
            onClick={() => setToast('')}
            style={{ background: 'none', border: 0, padding: 0, display: 'grid', color: 'var(--text-muted)' }}
            aria-label="Fermer la notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
