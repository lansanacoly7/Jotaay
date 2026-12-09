import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, X } from 'lucide-react'
import { coinPacks as fallbackCoinPacks, dramas, stories, subscriptionPlans as fallbackPlans, type Chapter, type CoinPack, type Drama, type Episode, type Story, type SubscriptionPlan } from './data'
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
import { useAuth } from './lib/auth'
import { getErrorMessage } from './lib/api'
import { checkout, fetchCoinPacks, fetchPlans, fetchWallet, isInsufficientBalanceError, unlockContent } from './lib/monetization'
import {
  fetchLibrary,
  savePreferences,
  saveReadProgress,
  saveWatchProgress,
  setDramaFavorite,
  setStoryFavorite,
} from './lib/library'
import { Footer, Header, JotaaySplash, MobileBottomNav } from './components/Shared'
import { AuthModal, CheckoutModal, SearchModal, TrailerModal, UnlockModal } from './components/Modals'
import { HomePage } from './pages/HomePage'
import { DramasPage, StoriesPage } from './pages/CatalogPages'
import { DramaDetailPage, DramaEpisodesPage, WatchPage } from './pages/DramaExperience'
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
  if (head === 'episodes' && id) return { page: 'episodes', id }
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
  const { isAuthenticated, user } = useAuth()
  const [route, setRoute] = useState<RouteState>(parseRoute)
  const [coins, setCoins] = useState<number>(() => readStore('jotaay-coins', 20))
  const [hasPass, setHasPass] = useState<boolean>(() => readStore('jotaay-pass', false))
  const [coinPacks, setCoinPacks] = useState<CoinPack[]>(fallbackCoinPacks)
  const [plans, setPlans] = useState<SubscriptionPlan[]>(fallbackPlans)
  const [savedDramas, setSavedDramas] = useState<string[]>(() =>
    readStore<string[]>('jotaay-saved-dramas', []).filter((id) => dramas.some((d) => d.id === id))
  )
  const [savedStories, setSavedStories] = useState<string[]>(() =>
    readStore<string[]>('jotaay-saved-stories', []).filter((id) => stories.some((s) => s.id === id))
  )
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => readStore('jotaay-unlocked', []))
  const [watchProgress, setWatchProgress] = useState<WatchProgress | null>(() => {
    const stored = readStore<WatchProgress | null>('jotaay-watch-progress', null)
    return stored && dramas.some((d) => d.id === stored.dramaId) ? stored : null
  })
  const [episodeProgressMap, setEpisodeProgressMap] = useState<Record<string, number>>(() =>
    readStore('jotaay-ep-progress', {})
  )
  const [readProgress, setReadProgress] = useState<ReadProgress | null>(() => {
    const stored = readStore<ReadProgress | null>('jotaay-read-progress', null)
    return stored && stories.some((s) => s.id === stored.storyId) ? stored : null
  })
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    readStore<Transaction[]>('jotaay-transactions-fr', [])
  )
  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    const stored = readStore<Partial<UserPreferences>>('jotaay-prefs-v2', {})
    return {
      defaultQuality: stored.defaultQuality ?? 'Auto (1080p)',
      autoPlayNext: stored.autoPlayNext ?? true,
      readerTheme: stored.readerTheme && ['ivory', 'dark', 'sepia'].includes(stored.readerTheme) ? stored.readerTheme : 'ivory',
      readerSpacing: stored.readerSpacing && ['compact', 'normal', 'airy'].includes(stored.readerSpacing) ? stored.readerSpacing : 'normal',
      readerSize: stored.readerSize ?? 19,
    }
  })

  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [trailerDrama, setTrailerDrama] = useState<Drama | null>(null)
  const [unlockTarget, setUnlockTarget] = useState<UnlockTarget | null>(null)
  const [unlockError, setUnlockError] = useState<string | null>(null)
  const [unlocking, setUnlocking] = useState(false)
  const [checkoutIntent, setCheckoutIntent] = useState<CheckoutIntent | null>(null)
  const [pendingUnlockAfterCheckout, setPendingUnlockAfterCheckout] = useState<UnlockTarget | null>(null)
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState<CheckoutIntent | null>(null)
  const [toast, setToast] = useState('')
  const [showSplash, setShowSplash] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 2100)
    return () => window.clearTimeout(timer)
  }, [])
  const [walletLoading, setWalletLoading] = useState(false)
  const [walletError, setWalletError] = useState<string | null>(null)
  const [libraryLoading, setLibraryLoading] = useState(false)
  const [libraryError, setLibraryError] = useState<string | null>(null)

  const wasAuthenticatedRef = useRef(false)
  const userDataEpochRef = useRef(0)
  const watchTimerRef = useRef<number | null>(null)
  const pendingWatchRef = useRef<WatchProgress | null>(null)
  const readTimerRef = useRef<number | null>(null)
  const pendingReadRef = useRef<ReadProgress | null>(null)
  const prefsDirtyRef = useRef(false)
  const prefsRef = useRef(prefs)
  prefsRef.current = prefs

  const reportError = useCallback((error: unknown, fallback: string) => {
    const message = getErrorMessage(error, fallback)
    if (message) setToast(message)
  }, [])

  const resetUserData = useCallback(() => {
    // Invalidate any in-flight wallet/library request from the previous account.
    userDataEpochRef.current += 1
    prefsDirtyRef.current = false
    setSavedDramas([])
    setSavedStories([])
    setUnlockedIds([])
    setWatchProgress(null)
    setEpisodeProgressMap({})
    setReadProgress(null)
    setTransactions([])
    setCoins(0)
    setHasPass(false)
    setPrefs({
      defaultQuality: 'Auto (1080p)',
      autoPlayNext: true,
      readerTheme: 'ivory',
      readerSpacing: 'normal',
      readerSize: 19,
    })
    setUnlockTarget(null)
    setUnlockError(null)
    setCheckoutIntent(null)
    setPendingUnlockAfterCheckout(null)
    setPendingCheckoutAfterAuth(null)
    setWalletLoading(false)
    setWalletError(null)
    setLibraryLoading(false)
    setLibraryError(null)
    if (watchTimerRef.current !== null) {
      window.clearTimeout(watchTimerRef.current)
      watchTimerRef.current = null
    }
    pendingWatchRef.current = null
    if (readTimerRef.current !== null) {
      window.clearTimeout(readTimerRef.current)
      readTimerRef.current = null
    }
    pendingReadRef.current = null
  }, [])

  const loadWallet = useCallback(async () => {
    if (!isAuthenticated) return
    const epoch = userDataEpochRef.current
    setWalletLoading(true)
    setWalletError(null)
    try {
      const wallet = await fetchWallet()
      if (epoch !== userDataEpochRef.current) return
      setCoins(wallet.coins)
      setHasPass(wallet.hasPass)
      setTransactions(wallet.transactions)
      if (wallet.unlockedIds.length > 0) {
        setUnlockedIds((prev) => Array.from(new Set([...prev, ...wallet.unlockedIds])))
      }
      setWalletError(null)
    } catch (error) {
      if (epoch !== userDataEpochRef.current) return
      const msg = getErrorMessage(error, 'Impossible de charger votre portefeuille.')
      if (msg && !msg.toLowerCase().includes('session')) {
        setWalletError(msg)
      }
    } finally {
      if (epoch === userDataEpochRef.current) setWalletLoading(false)
    }
  }, [isAuthenticated])

  const loadLibrary = useCallback(async () => {
    if (!isAuthenticated) return
    const epoch = userDataEpochRef.current
    setLibraryLoading(true)
    setLibraryError(null)
    try {
      const library = await fetchLibrary()
      if (epoch !== userDataEpochRef.current) return
      setSavedDramas(library.savedDramas)
      setSavedStories(library.savedStories)
      if (library.unlockedIds.length > 0) {
        setUnlockedIds((prev) => Array.from(new Set([...prev, ...library.unlockedIds])))
      }
      if (library.watchProgress) {
        setWatchProgress(library.watchProgress)
      }
      if (Object.keys(library.episodeProgressMap).length > 0) {
        setEpisodeProgressMap((prev) => ({ ...prev, ...library.episodeProgressMap }))
      }
      if (library.readProgress) {
        setReadProgress(library.readProgress)
      }
      if (library.preferences && !prefsDirtyRef.current) {
        setPrefs((prev) => ({ ...prev, ...(library.preferences ?? {}) }))
      }
      setLibraryError(null)
    } catch (error) {
      if (epoch !== userDataEpochRef.current) return
      const msg = getErrorMessage(error, 'Impossible de charger votre bibliothÃ¨que.')
      setLibraryError(msg)
    } finally {
      if (epoch === userDataEpochRef.current) setLibraryLoading(false)
    }
  }, [isAuthenticated])

  const loadOffers = useCallback(async () => {
    const [packs, nextPlans] = await Promise.all([
      fetchCoinPacks(fallbackCoinPacks),
      fetchPlans(fallbackPlans),
    ])
    setCoinPacks(packs)
    setPlans(nextPlans)
  }, [])

  useEffect(() => {
    void loadOffers()
  }, [loadOffers])

  useEffect(() => {
    if (isAuthenticated) {
      void loadWallet()
    }
  }, [isAuthenticated, user?.id, loadWallet])

  useEffect(() => {
    if (isAuthenticated) {
      wasAuthenticatedRef.current = true
      void loadLibrary()
      return
    }
    if (wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false
      resetUserData()
      setToast('Vous Ãªtes dÃ©connectÃ©.')
    }
  }, [isAuthenticated, user?.id, loadLibrary, resetUserData])

  useEffect(() => {
    if (!isAuthenticated) {
      setPendingCheckoutAfterAuth(null)
    }
  }, [isAuthenticated])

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
        setAuthOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onAuthRequired = () => {
      setAuthMode('login')
      setAuthOpen(true)
    }
    window.addEventListener('jotaay:auth-logout', onAuthRequired)
    return () => window.removeEventListener('jotaay:auth-logout', onAuthRequired)
  }, [])

  useEffect(() => { localStorage.setItem('jotaay-coins', JSON.stringify(coins)) }, [coins])
  useEffect(() => { localStorage.setItem('jotaay-pass', JSON.stringify(hasPass)) }, [hasPass])
  useEffect(() => { localStorage.setItem('jotaay-saved-dramas', JSON.stringify(savedDramas)) }, [savedDramas])
  useEffect(() => { localStorage.setItem('jotaay-saved-stories', JSON.stringify(savedStories)) }, [savedStories])
  useEffect(() => { localStorage.setItem('jotaay-unlocked', JSON.stringify(unlockedIds)) }, [unlockedIds])
  useEffect(() => { localStorage.setItem('jotaay-watch-progress', JSON.stringify(watchProgress)) }, [watchProgress])
  useEffect(() => { localStorage.setItem('jotaay-ep-progress', JSON.stringify(episodeProgressMap)) }, [episodeProgressMap])
  useEffect(() => { localStorage.setItem('jotaay-read-progress', JSON.stringify(readProgress)) }, [readProgress])
  useEffect(() => { localStorage.setItem('jotaay-transactions-fr', JSON.stringify(transactions)) }, [transactions])
  useEffect(() => { localStorage.setItem('jotaay-prefs-v2', JSON.stringify(prefs)) }, [prefs])

  const persistWatchProgress = useCallback((payload: WatchProgress) => {
    void saveWatchProgress(payload).catch((error: unknown) => {
      reportError(error, 'Impossible dâ€™enregistrer votre progression vidÃ©o.')
    })
  }, [reportError])

  const flushWatchProgress = useCallback(() => {
    if (watchTimerRef.current !== null) {
      window.clearTimeout(watchTimerRef.current)
      watchTimerRef.current = null
    }
    const payload = pendingWatchRef.current
    pendingWatchRef.current = null
    if (payload) persistWatchProgress(payload)
  }, [persistWatchProgress])

  const persistReadProgress = useCallback((payload: ReadProgress) => {
    void saveReadProgress(payload).catch((error: unknown) => {
      reportError(error, 'Impossible dâ€™enregistrer votre progression de lecture.')
    })
  }, [reportError])

  const flushReadProgress = useCallback(() => {
    if (readTimerRef.current !== null) {
      window.clearTimeout(readTimerRef.current)
      readTimerRef.current = null
    }
    const payload = pendingReadRef.current
    pendingReadRef.current = null
    if (payload) persistReadProgress(payload)
  }, [persistReadProgress])

  useEffect(() => {
    if (!isAuthenticated || !prefsDirtyRef.current) return
    const timer = window.setTimeout(() => {
      prefsDirtyRef.current = false
      void savePreferences(prefs).catch((error: unknown) => {
        reportError(error, 'Impossible dâ€™enregistrer vos prÃ©fÃ©rences.')
      })
    }, 700)
    return () => window.clearTimeout(timer)
  }, [prefs, isAuthenticated, reportError])

  useEffect(() => {
    return () => {
      flushWatchProgress()
      flushReadProgress()
    }
  }, [route.page, route.id, route.subId, flushWatchProgress, flushReadProgress])

  useEffect(() => {
    const flush = () => {
      flushWatchProgress()
      flushReadProgress()
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [flushWatchProgress, flushReadProgress])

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

  const openAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode)
    setAuthOpen(true)
  }

  const toggleSaveDrama = async (id: string) => {
    if (!isAuthenticated) {
      openAuth('login')
      setToast('Connectez-vous pour gÃ©rer vos sÃ©ries favorites.')
      return
    }
    const wasSaved = savedDramas.includes(id)
    setSavedDramas((prev) => (wasSaved ? prev.filter((x) => x !== id) : [...prev, id]))
    setToast(wasSaved ? 'RetirÃ©e de votre bibliothÃ¨que' : 'AjoutÃ©e Ã  votre bibliothÃ¨que')
    try {
      await setDramaFavorite(id, !wasSaved)
    } catch (error) {
      setSavedDramas((prev) => {
        if (wasSaved) return prev.includes(id) ? prev : [...prev, id]
        return prev.filter((x) => x !== id)
      })
      reportError(error, 'Impossible de mettre Ã  jour vos favoris.')
    }
  }

  const toggleSaveStory = async (id: string) => {
    if (!isAuthenticated) {
      openAuth('login')
      setToast('Connectez-vous pour gÃ©rer vos histoires favorites.')
      return
    }
    const wasSaved = savedStories.includes(id)
    setSavedStories((prev) => (wasSaved ? prev.filter((x) => x !== id) : [...prev, id]))
    setToast(wasSaved ? 'Histoire retirÃ©e de votre liste' : 'Histoire enregistrÃ©e dans votre liste')
    try {
      await setStoryFavorite(id, !wasSaved)
    } catch (error) {
      setSavedStories((prev) => {
        if (wasSaved) return prev.includes(id) ? prev : [...prev, id]
        return prev.filter((x) => x !== id)
      })
      reportError(error, 'Impossible de mettre Ã  jour vos favoris.')
    }
  }

  const handleSelectEpisode = (drama: Drama, episode: Episode = drama.episodes[0]) => {
    const unlocked = hasPass || episode.free || unlockedIds.includes(episode.id)
    if (!unlocked) {
      setUnlockError(null)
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
      const payload: WatchProgress = { dramaId, episodeId, percent, seconds, updatedAt: Date.now() }
      setWatchProgress(payload)
      setEpisodeProgressMap((prev) => ({ ...prev, [episodeId]: Math.round(percent) }))
      if (!isAuthenticated) return
      pendingWatchRef.current = payload
      // Throttle: keep the latest position and send it at most once every 4 seconds.
      if (watchTimerRef.current === null) {
        watchTimerRef.current = window.setTimeout(() => {
          watchTimerRef.current = null
          const pending = pendingWatchRef.current
          pendingWatchRef.current = null
          if (pending) persistWatchProgress(pending)
        }, 4000)
      }
    },
    [isAuthenticated, persistWatchProgress]
  )

  const handleSaveReadProgress = useCallback(
    (storyId: string, chapterId: string, percent: number) => {
      const payload: ReadProgress = { storyId, chapterId, percent, updatedAt: Date.now() }
      setReadProgress(payload)
      if (!isAuthenticated) return
      pendingReadRef.current = payload
      // Throttle: keep the latest position and send it at most once every 4 seconds.
      if (readTimerRef.current === null) {
        readTimerRef.current = window.setTimeout(() => {
          readTimerRef.current = null
          const pending = pendingReadRef.current
          pendingReadRef.current = null
          if (pending) persistReadProgress(pending)
        }, 4000)
      }
    },
    [isAuthenticated, persistReadProgress]
  )

  const handleUpdatePrefs = useCallback(
    (patch: Partial<UserPreferences>) => {
      const next = { ...prefsRef.current, ...patch }
      prefsRef.current = next
      setPrefs(next)
      if (isAuthenticated) prefsDirtyRef.current = true
    },
    [isAuthenticated]
  )

  const openCheckout = (intent: CheckoutIntent, unlockAfter?: UnlockTarget | null) => {
    if (!isAuthenticated) {
      setPendingCheckoutAfterAuth(intent)
      if (unlockAfter) setPendingUnlockAfterCheckout(unlockAfter)
      openAuth('login')
      setToast('Connectez-vous pour continuer le paiement.')
      return
    }
    if (unlockAfter) setPendingUnlockAfterCheckout(unlockAfter)
    setCheckoutIntent(intent)
  }

  const performUnlock = useCallback(async (target: UnlockTarget, options?: { silentSuccessToast?: boolean }) => {
    const price = target.kind === 'episode' ? target.episode.price : target.chapter.price
    const id = target.kind === 'episode' ? target.episode.id : target.chapter.id

    if (!isAuthenticated) {
      setUnlockError('Connectez-vous pour dÃ©bloquer ce contenu.')
      openAuth('login')
      return false
    }

    if (hasPass) {
      setUnlockedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
      setUnlockTarget(null)
      setUnlockError(null)
      if (target.kind === 'episode') go(`watch/${target.drama.id}/${target.episode.id}`)
      else go(`read/${target.story.id}/${target.chapter.id}`)
      return true
    }

    if (coins < price) {
      setUnlockError(`Solde insuffisant : il vous faut ${price} crÃ©dits (solde actuel : ${coins} crÃ©dits).`)
      return false
    }

    setUnlocking(true)
    setUnlockError(null)
    try {
      await unlockContent({
        kind: target.kind,
        contentId: id,
        dramaId: target.kind === 'episode' ? target.drama.id : undefined,
        storyId: target.kind === 'chapter' ? target.story.id : undefined,
      })
      await loadWallet()
      setUnlockedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
      setUnlockTarget(null)
      setPendingUnlockAfterCheckout(null)
      setUnlockError(null)
      if (!options?.silentSuccessToast) setToast('DÃ©bloquÃ© ! Bonne sÃ©ance.')
      if (target.kind === 'episode') {
        go(`watch/${target.drama.id}/${target.episode.id}`)
      } else {
        go(`read/${target.story.id}/${target.chapter.id}`)
      }
      return true
    } catch (error) {
      if (isInsufficientBalanceError(error)) {
        setUnlockError(`Solde insuffisant : il vous faut ${price} crÃ©dits (solde actuel : ${coins} crÃ©dits).`)
      } else {
        setUnlockError(getErrorMessage(error, 'Impossible de dÃ©bloquer ce contenu pour le moment.'))
      }
      try { await loadWallet() } catch { /* ignore */ }
      return false
    } finally {
      setUnlocking(false)
    }
  }, [isAuthenticated, hasPass, coins, loadWallet])

  const handleUnlockWithCoins = async (target: UnlockTarget) => {
    await performUnlock(target)
  }

  const handleCheckoutConfirm = async (intent: CheckoutIntent, provider: PaymentProvider, phone: string) => {
    if (!isAuthenticated) {
      setPendingCheckoutAfterAuth(intent)
      setCheckoutIntent(null)
      openAuth('login')
      throw new Error('Veuillez vous connecter pour continuer le paiement.')
    }

    await checkout(intent, provider, phone)
    await loadWallet()

    const providerLabel = provider === 'wave' ? 'Wave' : 'Orange Money'
    setToast(
      intent.kind === 'pack'
        ? `${intent.pack.coins} crÃ©dits ajoutÃ©s via ${providerLabel}.`
        : `Abonnement activÃ© via ${providerLabel} !`
    )

    const pending = pendingUnlockAfterCheckout
    setCheckoutIntent(null)

    if (pending) {
      setUnlockTarget(pending)
      setUnlockError(null)
      const unlocked = await performUnlock(pending, { silentSuccessToast: true })
      if (unlocked) {
        setToast('Paiement confirmÃ© et contenu dÃ©bloquÃ©. Bonne sÃ©ance !')
      } else {
        setPendingUnlockAfterCheckout(pending)
        setUnlockTarget(pending)
        setToast('Paiement confirmÃ©. Solde mis Ã  jour, vous pouvez finaliser le dÃ©blocage.')
      }
    }
  }

  const handleAuthSuccess = () => {
    const pendingCheckout = pendingCheckoutAfterAuth
    setPendingCheckoutAfterAuth(null)
    void loadWallet()
    void loadOffers()
    if (pendingCheckout) {
      setCheckoutIntent(pendingCheckout)
    }
  }

  const activeDrama = dramas.find((d) => d.id === route.id) || dramas[0]
  const activeEpisode = activeDrama.episodes.find((e) => e.id === route.subId) || activeDrama.episodes[0]
  const activeStory = stories.find((s) => s.id === route.id) || stories[0]
  const activeChapter = activeStory.chapters.find((c) => c.id === route.subId) || activeStory.chapters[0]

  // Watch/read routes must not silently fall back to the first title: an unknown id is a real error.
  const watchDrama = route.id ? dramas.find((d) => d.id === route.id) : undefined
  const watchEpisode = watchDrama
    ? route.subId
      ? watchDrama.episodes.find((e) => e.id === route.subId)
      : watchDrama.episodes[0]
    : undefined
  const readStory = route.id ? stories.find((s) => s.id === route.id) : undefined
  const readChapter = readStory
    ? route.subId
      ? readStory.chapters.find((c) => c.id === route.subId)
      : readStory.chapters[0]
    : undefined

  return (
    <div className="app-shell">
      <JotaaySplash visible={showSplash} />
      <Header
        page={route.page}
        coins={coins}
        hasPass={hasPass}
        profileOpen={profileOpen}
        setProfileOpen={setProfileOpen}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onOpenSearch={() => setSearchOpen(true)}
        onNotify={setToast}
        onOpenAuth={() => {
          setAuthMode('login')
          setAuthOpen(true)
        }}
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

      {route.page === 'episodes' && (
        <DramaEpisodesPage
          drama={activeDrama}
          unlockedIds={unlockedIds}
          hasPass={hasPass}
          watchProgress={watchProgress}
          episodeProgressMap={episodeProgressMap}
          onSelectEpisode={handleSelectEpisode}
          go={go}
        />
      )}

      {route.page === 'watch' && (
        <WatchPage
          drama={watchDrama}
          episode={watchEpisode}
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
          story={readStory}
          chapter={readChapter}
          unlockedIds={unlockedIds}
          hasPass={hasPass}
          prefs={prefs}
          readProgress={readProgress}
          onUpdatePrefs={handleUpdatePrefs}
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
          packs={coinPacks}
          plans={plans}
          isAuthenticated={isAuthenticated}
          isLoading={walletLoading}
          error={walletError}
          onRetry={() => void loadWallet()}
          onOpenAuth={openAuth}
          onStartCheckout={(intent) => openCheckout(intent)}
        />
      )}

      {route.page === 'library' && (
        <LibraryPage
          coins={coins}
          hasPass={hasPass}
          savedDramas={savedDramas}
          savedStories={savedStories}
          unlockedIds={unlockedIds}
          watchProgress={watchProgress}
          readProgress={readProgress}
          isAuthenticated={isAuthenticated}
          isLoading={libraryLoading}
          error={libraryError}
          onRetry={() => void loadLibrary()}
          onOpenAuth={openAuth}
          onToggleSaveDrama={toggleSaveDrama}
          onOpenDrama={(d) => go(`drama/${d.id}`)}
          onWatchEpisode={handleSelectEpisode}
          onOpenStory={(s) => go(`story/${s.id}`)}
          onContinueReading={(s, chId) => go(`read/${s.id}/${chId}`)}
          onNotify={setToast}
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
          walletLoading={walletLoading}
          walletError={walletError}
          onRetryWallet={() => void loadWallet()}
          onUpdatePrefs={handleUpdatePrefs}
          onOpenAuth={openAuth}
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

      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
        onSuccess={(mode) => {
          setToast(mode === 'register' ? 'Compte crÃ©Ã©. Bienvenue sur AUREA !' : 'Connexion rÃ©ussie. Bon retour sur AUREA !')
          handleAuthSuccess()
        }}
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
        isAuthenticated={isAuthenticated}
        loading={unlocking}
        error={unlockError}
        onClose={() => {
          setUnlockTarget(null)
          setUnlockError(null)
        }}
        onUnlockWithCoins={handleUnlockWithCoins}
        onOpenTopUp={() => {
          const target = unlockTarget
          setUnlockError(null)
          setUnlockTarget(null)
          openCheckout({ kind: 'pack', pack: coinPacks[1] ?? fallbackCoinPacks[1] }, target)
        }}
        onChooseMonthlyPass={() => {
          const target = unlockTarget
          setUnlockError(null)
          setUnlockTarget(null)
          openCheckout({ kind: 'subscription', plan: plans[0] ?? fallbackPlans[0] }, target)
        }}
      />

      <CheckoutModal
        intent={checkoutIntent}
        onClose={() => {
          setCheckoutIntent(null)
          setPendingUnlockAfterCheckout(null)
          setPendingCheckoutAfterAuth(null)
        }}
        onConfirm={handleCheckoutConfirm}
      />

      {toast && (
        <div className="toast" role="status">
          <Check size={16} style={{ color: 'var(--coral)' }} />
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

