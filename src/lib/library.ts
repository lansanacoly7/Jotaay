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

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null }
function toString(value: unknown, fallback = ''): string { if (typeof value === 'string' && value.trim()) return value.trim(); if (typeof value === 'number' && Number.isFinite(value)) return String(value); return fallback }
function toNumber(value: unknown, fallback = 0): number { if (typeof value === 'number' && Number.isFinite(value)) return value; if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) return Number(value); return fallback }
function clampPercent(value: number): number { if (!Number.isFinite(value)) return 0; return Math.max(0, Math.min(100, value)) }
function pick(value: Record<string, unknown>, keys: string[]): unknown { for (const key of keys) { if (key in value && value[key] !== undefined && value[key] !== null) return value[key] } return undefined }
function timestamp(value: unknown): number { const n = toNumber(value, NaN); if (Number.isFinite(n) && n > 0) return n; const s = toString(value); if (!s) return Date.now(); const parsed = Date.parse(s); return Number.isNaN(parsed) ? Date.now() : parsed }
function normalizeIdList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const ids = value.map((item) => {
    if (typeof item === 'string' || typeof item === 'number') return String(item)
    if (isRecord(item)) {
      const candidate = pick(item, ['id', 'drama_id', 'story_id', 'episode_id', 'chapter_id', 'content_id', 'target_id', 'slug'])
      if (typeof candidate === 'string' || typeof candidate === 'number') return String(candidate)
    }
    return ''
  }).filter(Boolean)
  return Array.from(new Set(ids))
}
function toId(value: unknown, nestedKeys: string[] = []): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (isRecord(value)) { const nested = pick(value, nestedKeys); if (typeof nested === 'string' || typeof nested === 'number') return String(nested) }
  return ''
}
function normalizeWatchProgress(value: unknown): WatchProgress | null {
  if (!isRecord(value)) return null
  const dramaId = toId(pick(value, ['drama_id', 'dramaId', 'drama']), ['id', 'slug', 'code'])
  const episodeId = toId(pick(value, ['episode_id', 'episodeId', 'episode']), ['id', 'code', 'slug'])
  if (!dramaId || !episodeId) return null
  const percent = clampPercent(toNumber(pick(value, ['percent', 'percentage', 'progress']), 0))
  const seconds = Math.max(0, toNumber(pick(value, ['seconds', 'position_seconds', 'positionSeconds', 'time']), 0))
  return { dramaId, episodeId, percent, seconds, updatedAt: timestamp(pick(value, ['updated_at', 'updatedAt', 'date'])) }
}
function normalizeReadProgress(value: unknown): ReadProgress | null {
  if (!isRecord(value)) return null
  const storyId = toId(pick(value, ['story_id', 'storyId', 'story']), ['id', 'slug', 'code'])
  const chapterId = toId(pick(value, ['chapter_id', 'chapterId', 'chapter']), ['id', 'code', 'slug'])
  if (!storyId || !chapterId) return null
  const percent = clampPercent(toNumber(pick(value, ['percent', 'percentage', 'progress']), 0))
  return { storyId, chapterId, percent, updatedAt: timestamp(pick(value, ['updated_at', 'updatedAt', 'date'])) }
}
function normalizeEpisodeProgress(value: unknown): Record<string, number> {
  const result: Record<string, number> = {}
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!isRecord(item)) continue
      const episodeId = toId(pick(item, ['episode_id', 'episodeId', 'episode']), ['id', 'code', 'slug'])
      if (!episodeId) continue
      result[episodeId] = clampPercent(toNumber(pick(item, ['percent', 'percentage', 'progress']), 0))
    }
    return result
  }
  if (!isRecord(value)) return result
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'number' || typeof item === 'string') result[key] = clampPercent(toNumber(item, 0))
    else if (isRecord(item)) {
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
  const quality = QUALITIES.find((c) => c.toLowerCase() === qualityValue.toLowerCase())
  if (quality) preferences.defaultQuality = quality
  const autoPlay = pick(value, ['auto_play_next', 'autoPlayNext', 'autoplay', 'autoPlay'])
  if (typeof autoPlay === 'boolean') preferences.autoPlayNext = autoPlay
  const themeValue = toString(pick(value, ['reader_theme', 'readerTheme', 'theme'])).toLowerCase()
  const theme = THEMES.find((c) => c === themeValue)
  if (theme) preferences.readerTheme = theme
  const spacingValue = toString(pick(value, ['reader_spacing', 'readerSpacing', 'spacing'])).toLowerCase()
  const spacing = SPACINGS.find((c) => c === spacingValue)
  if (spacing) preferences.readerSpacing = spacing
  const size = toNumber(pick(value, ['reader_size', 'readerSize', 'font_size', 'fontSize']), NaN)
  if (Number.isFinite(size) && size >= 14 && size <= 32) preferences.readerSize = size
  return Object.keys(preferences).length > 0 ? preferences : null
}

export function parseLibrary(data: unknown): LibraryData {
  const root = isRecord(data) ? data : {}
  const favorites = isRecord(root.favorites) ? root.favorites : {}
  const progress = isRecord(root.progress) ? root.progress : {}

  const savedDramas = normalizeIdList(pick(root, ['savedDramaIds', 'saved_dramas', 'savedDramas', 'drama_ids', 'dramaIds', 'favorite_dramas', 'favoriteDramas']) ?? pick(favorites, ['dramas', 'series']))
  const savedStories = normalizeIdList(pick(root, ['savedStoryIds', 'saved_stories', 'savedStories', 'story_ids', 'storyIds', 'favorite_stories', 'favoriteStories']) ?? pick(favorites, ['stories', 'books']))
  const unlockedIds = normalizeIdList(pick(root, ['unlockedIds', 'unlocked_ids', 'unlockedIds', 'unlocked', 'unlocks', 'unlocked_content']) ?? pick(progress, ['unlocked_ids', 'unlockedIds', 'unlocked']))
  const watchProgress = normalizeWatchProgress(pick(root, ['watchProgress', 'watch_progress', 'watchProgress', 'last_watch', 'lastWatch', 'video_progress', 'videoProgress']) ?? pick(progress, ['watch', 'video', 'watch_progress', 'watchProgress']))
  const readProgress = normalizeReadProgress(pick(root, ['readProgress', 'read_progress', 'readProgress', 'last_read', 'lastRead', 'reading_progress', 'readingProgress']) ?? pick(progress, ['read', 'reading', 'read_progress', 'readProgress']))
  const episodeProgressMap = normalizeEpisodeProgress(pick(root, ['episodeProgressMap', 'episode_progress', 'episodeProgress', 'episode_progress_map', 'episodes_progress', 'episodesProgress']) ?? pick(progress, ['episodes', 'episode_progress', 'episodeProgress', 'episodeProgressMap']))
  const preferences = normalizePreferences(pick(root, ['preferences', 'prefs', 'settings']) ?? pick(progress, ['preferences', 'prefs']))
  return { savedDramas, savedStories, unlockedIds, watchProgress, episodeProgressMap, readProgress, preferences }
}

export async function fetchLibrary(): Promise<LibraryData> {
  const data = await apiFetch<unknown>('/me/library')
  return parseLibrary(data)
}

async function createOrDelete(path: string, create: boolean): Promise<void> {
  await apiFetch<unknown>(path, { method: create ? 'POST' : 'DELETE' })
}
export async function setDramaFavorite(dramaId: string, favorite: boolean): Promise<void> { await createOrDelete(`/me/library/dramas/${encodeURIComponent(dramaId)}`, favorite) }
export async function setStoryFavorite(storyId: string, favorite: boolean): Promise<void> { await createOrDelete(`/me/library/stories/${encodeURIComponent(storyId)}`, favorite) }

async function upsert(path: string, body: unknown): Promise<void> {
  try { await apiFetch<unknown>(path, { method: 'PUT', body, keepalive: true }) }
  catch (error) {
    if (!(error instanceof ApiRequestError) || error.status !== 405) throw error
    try { await apiFetch<unknown>(path, { method: 'POST', body, keepalive: true }) }
    catch (postError) { if (!(postError instanceof ApiRequestError) || postError.status !== 405) throw postError; await apiFetch<unknown>(path, { method: 'PATCH', body, keepalive: true }) }
  }
}

export async function saveWatchProgress(progress: WatchProgress): Promise<void> {
  await upsert('/me/progress/watch', { dramaId: progress.dramaId, episodeId: progress.episodeId, percent: progress.percent, seconds: progress.seconds })
}
export async function saveReadProgress(progress: ReadProgress): Promise<void> {
  await upsert('/me/progress/read', { storyId: progress.storyId, chapterId: progress.chapterId, percent: progress.percent, bookmarked: false })
}
export async function savePreferences(preferences: UserPreferences): Promise<void> {
  await upsert('/me/preferences', { defaultQuality: preferences.defaultQuality, autoPlayNext: preferences.autoPlayNext, readerTheme: preferences.readerTheme, readerSpacing: preferences.readerSpacing, readerSize: preferences.readerSize })
}
