import { ApiRequestError, apiFetch } from './api'
import type { VideoQuality } from '../data'
import type { ReadProgress, UserPreferences, WatchProgress } from '../types'

export type LibraryData = {
  savedDramas: string[]
  savedStories: string[]
  unlockedIds: string[]
  watchProgress: WatchProgress | null
  episodeProgressMap: Record<string, number>
  readProgress: ReadProgress | null
  preferences: Partial<UserPreferences> | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toString(value: unknown, fallback = ''): string {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return fallback
}

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) return Number(value)
  return fallback
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, value))
}

function pick(value: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    const candidate = value[key]
    if (candidate !== undefined && candidate !== null) return candidate
  }
  return undefined
}

function toId(value: unknown, keys: string[]): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (!isRecord(value)) return ''
  return toString(pick(value, keys))
}

function normalizeIdList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const ids = value
    .map((item) => toId(item, ['id', 'code', 'slug', 'drama_id', 'story_id', 'dramaId', 'storyId']))
    .filter(Boolean)
  return Array.from(new Set(ids))
}

function timestamp(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    // Accept both seconds and milliseconds timestamps.
    return value > 1_000_000_000_000 ? value : value * 1000
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = Date.parse(value)
    if (!Number.isNaN(parsed)) return parsed
  }
  return Date.now()
}

function normalizeWatchProgress(value: unknown): WatchProgress | null {
  const raw = Array.isArray(value) ? value[0] : value
  if (!isRecord(raw)) return null
  const dramaId = toId(pick(raw, ['drama_id', 'dramaId', 'drama', 'series_id', 'seriesId', 'series']), [
    'id',
    'code',
    'slug',
  ])
  const episodeId = toId(pick(raw, ['episode_id', 'episodeId', 'episode']), ['id', 'code', 'slug'])
  if (!dramaId || !episodeId) return null
  const percent = clampPercent(
    toNumber(pick(raw, ['percent', 'percentage', 'progress']), 0),
  )
  const seconds = Math.max(0, toNumber(pick(raw, ['seconds', 'position', 'position_seconds', 'current_time']), 0))
  return { dramaId, episodeId, percent, seconds, updatedAt: timestamp(pick(raw, ['updated_at', 'updatedAt', 'date'])) }
}

function normalizeReadProgress(value: unknown): ReadProgress | null {
  const raw = Array.isArray(value) ? value[0] : value
  if (!isRecord(raw)) return null
  const storyId = toId(pick(raw, ['story_id', 'storyId', 'story', 'book_id', 'bookId', 'book']), [
    'id',
    'code',
    'slug',
  ])
  const chapterId = toId(pick(raw, ['chapter_id', 'chapterId', 'chapter']), ['id', 'code', 'slug'])
  if (!storyId || !chapterId) return null
  const percent = clampPercent(toNumber(pick(raw, ['percent', 'percentage', 'progress']), 0))
  return { storyId, chapterId, percent, updatedAt: timestamp(pick(raw, ['updated_at', 'updatedAt', 'date'])) }
}

function isEpisodeProgressRecord(value: unknown): value is Record<string, unknown> {
  return isRecord(value)
}

function normalizeEpisodeProgress(value: unknown): Record<string, number> {
  const result: Record<string, number> = {}
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!isEpisodeProgressRecord(item)) continue
      const episodeId = toId(pick(item, ['episode_id', 'episodeId', 'episode']), ['id', 'code', 'slug'])
      if (!episodeId) continue
      result[episodeId] = clampPercent(toNumber(pick(item, ['percent', 'percentage', 'progress']), 0))
    }
    return result
  }
  if (!isRecord(value)) return result
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'number' || typeof item === 'string') {
      result[key] = clampPercent(toNumber(item, 0))
    } else if (isRecord(item)) {
      const episodeId = toId(pick(item, ['episode_id', 'episodeId', 'id']), ['code', 'slug']) || key
      result[episodeId] = clampPercent(toNumber(pick(item, ['percent', 'percentage', 'progress']), 0))
    }
  }
  return result
}

const QUALITIES: VideoQuality[] = ['Auto (1080p)', '1080p HD', '720p', '480p']
const THEMES: UserPreferences['readerTheme'][] = ['ivory', 'dark', 'sepia']
const SPACINGS: UserPreferences['readerSpacing'][] = ['compact', 'normal', 'airy']

function normalizePreferences(value: unknown): Partial<UserPreferences> | null {
  if (!isRecord(value)) return null
  const preferences: Partial<UserPreferences> = {}

  const qualityValue = toString(pick(value, ['default_quality', 'defaultQuality', 'quality']))
  const quality = QUALITIES.find((candidate) => candidate.toLowerCase() === qualityValue.toLowerCase())
  if (quality) preferences.defaultQuality = quality

  const autoPlay = pick(value, ['auto_play_next', 'autoPlayNext', 'autoplay'])
  if (typeof autoPlay === 'boolean') preferences.autoPlayNext = autoPlay

  const themeValue = toString(pick(value, ['reader_theme', 'readerTheme', 'theme'])).toLowerCase()
  const theme = THEMES.find((candidate) => candidate === themeValue)
  if (theme) preferences.readerTheme = theme

  const spacingValue = toString(pick(value, ['reader_spacing', 'readerSpacing', 'spacing'])).toLowerCase()
  const spacing = SPACINGS.find((candidate) => candidate === spacingValue)
  if (spacing) preferences.readerSpacing = spacing

  const size = toNumber(pick(value, ['reader_size', 'readerSize', 'font_size', 'fontSize']), NaN)
  if (Number.isFinite(size) && size >= 14 && size <= 32) preferences.readerSize = size

  return Object.keys(preferences).length > 0 ? preferences : null
}

export function parseLibrary(data: unknown): LibraryData {
  const root = isRecord(data) ? data : {}
  const favorites = isRecord(root.favorites) ? root.favorites : {}
  const progress = isRecord(root.progress) ? root.progress : {}

  const savedDramas = normalizeIdList(
    pick(root, ['saved_dramas', 'savedDramas', 'drama_ids', 'dramaIds', 'favorite_dramas', 'favoriteDramas']) ??
      pick(favorites, ['dramas', 'series']),
  )
  const savedStories = normalizeIdList(
    pick(root, ['saved_stories', 'savedStories', 'story_ids', 'storyIds', 'favorite_stories', 'favoriteStories']) ??
      pick(favorites, ['stories', 'books']),
  )
  const unlockedIds = normalizeIdList(
    pick(root, ['unlocked_ids', 'unlockedIds', 'unlocked', 'unlocks', 'unlocked_content']) ??
      pick(progress, ['unlocked_ids', 'unlockedIds', 'unlocked']),
  )

  const watchProgress = normalizeWatchProgress(
    pick(root, ['watch_progress', 'watchProgress', 'last_watch', 'lastWatch', 'video_progress', 'videoProgress']) ??
      pick(progress, ['watch', 'video', 'watch_progress', 'watchProgress']),
  )
  const readProgress = normalizeReadProgress(
    pick(root, ['read_progress', 'readProgress', 'last_read', 'lastRead', 'reading_progress', 'readingProgress']) ??
      pick(progress, ['read', 'reading', 'read_progress', 'readProgress']),
  )
  const episodeProgressMap = normalizeEpisodeProgress(
    pick(root, [
      'episode_progress',
      'episodeProgress',
      'episode_progress_map',
      'episodeProgressMap',
      'episodes_progress',
      'episodesProgress',
    ]) ?? pick(progress, ['episodes', 'episode_progress', 'episodeProgress', 'episodeProgressMap']),
  )

  const preferences = normalizePreferences(
    pick(root, ['preferences', 'prefs', 'settings']) ?? pick(progress, ['preferences', 'prefs']),
  )

  return { savedDramas, savedStories, unlockedIds, watchProgress, episodeProgressMap, readProgress, preferences }
}

export async function fetchLibrary(): Promise<LibraryData> {
  const data = await apiFetch<unknown>('/api/me/library')
  return parseLibrary(data)
}

async function createOrDelete(path: string, create: boolean): Promise<void> {
  await apiFetch<unknown>(path, { method: create ? 'POST' : 'DELETE' })
}

export async function setDramaFavorite(dramaId: string, favorite: boolean): Promise<void> {
  await createOrDelete(`/api/me/library/dramas/${encodeURIComponent(dramaId)}`, favorite)
}

export async function setStoryFavorite(storyId: string, favorite: boolean): Promise<void> {
  await createOrDelete(`/api/me/library/stories/${encodeURIComponent(storyId)}`, favorite)
}

async function upsert(path: string, body: unknown): Promise<void> {
  // `keepalive` lets the browser finish the request when the tab is closed or refreshed.
  try {
    await apiFetch<unknown>(path, { method: 'PUT', body, keepalive: true })
  } catch (error) {
    // Some backends only expose POST (or PATCH) for progress/preferences updates.
    if (!(error instanceof ApiRequestError) || error.status !== 405) throw error
    try {
      await apiFetch<unknown>(path, { method: 'POST', body, keepalive: true })
    } catch (postError) {
      if (!(postError instanceof ApiRequestError) || postError.status !== 405) throw postError
      await apiFetch<unknown>(path, { method: 'PATCH', body, keepalive: true })
    }
  }
}

export async function saveWatchProgress(progress: WatchProgress): Promise<void> {
  await upsert('/api/me/progress/watch', {
    drama_id: progress.dramaId,
    episode_id: progress.episodeId,
    percent: progress.percent,
    seconds: progress.seconds,
  })
}

export async function saveReadProgress(progress: ReadProgress): Promise<void> {
  await upsert('/api/me/progress/read', {
    story_id: progress.storyId,
    chapter_id: progress.chapterId,
    percent: progress.percent,
  })
}

export async function savePreferences(preferences: UserPreferences): Promise<void> {
  await upsert('/api/me/preferences', {
    default_quality: preferences.defaultQuality,
    auto_play_next: preferences.autoPlayNext,
    reader_theme: preferences.readerTheme,
    reader_spacing: preferences.readerSpacing,
    reader_size: preferences.readerSize,
  })
}
