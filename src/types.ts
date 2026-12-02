import type { Chapter, CoinPack, Drama, Episode, Story, SubscriptionPlan, VideoQuality } from './data'

export type Page =
  | 'home'
  | 'dramas'
  | 'drama'
  | 'episodes'
  | 'watch'
  | 'stories'
  | 'story'
  | 'read'
  | 'premium'
  | 'library'
  | 'profile'

export type RouteState = {
  page: Page
  id?: string
  subId?: string
}

export type WatchProgress = {
  dramaId: string
  episodeId: string
  percent: number
  seconds: number
  updatedAt: number
}

export type ReadProgress = {
  storyId: string
  chapterId: string
  percent: number
  updatedAt: number
}

export type PaymentProvider = 'wave' | 'orange'

export type Transaction = {
  id: string
  title: string
  detail: string
  date: string
  amountLabel: string
  kind: 'credit' | 'debit' | 'subscription'
  provider?: PaymentProvider | 'wallet'
}

export type UnlockTarget =
  | { kind: 'episode'; drama: Drama; episode: Episode }
  | { kind: 'chapter'; story: Story; chapter: Chapter }

export type CheckoutIntent =
  | { kind: 'pack'; pack: CoinPack }
  | { kind: 'subscription'; plan: SubscriptionPlan }

export type UserPreferences = {
  defaultQuality: VideoQuality
  autoPlayNext: boolean
  readerTheme: 'ivory' | 'dark' | 'sepia'
  readerSpacing: 'compact' | 'normal' | 'airy'
  readerSize: number
}
