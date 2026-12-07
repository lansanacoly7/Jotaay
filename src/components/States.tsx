import type { ReactNode } from 'react'
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react'

export function SkeletonBlock({
  height = 16,
  width = '100%',
  radius = 8,
  style,
}: {
  height?: number | string
  width?: number | string
  radius?: number | string
  style?: React.CSSProperties
}) {
  return (
    <span
      className="skeleton-block"
      style={{ display: 'block', height, width, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  )
}

export function LoadingPanel({
  label = 'Chargement…',
  compact = false,
}: {
  label?: string
  compact?: boolean
}) {
  return (
    <div className={`state-panel ${compact ? 'is-compact' : ''}`} role="status" aria-live="polite">
      <Loader2 className="state-spinner" size={compact ? 20 : 26} />
      <p>{label}</p>
    </div>
  )
}

export function ErrorPanel({
  title = 'Une erreur est survenue',
  message,
  onRetry,
  retryLabel = 'Réessayer',
  extra,
}: {
  title?: string
  message?: string | null
  onRetry?: () => void
  retryLabel?: string
  extra?: ReactNode
}) {
  return (
    <div className="state-panel state-panel-error" role="alert">
      <span className="state-panel-icon">
        <AlertTriangle size={22} />
      </span>
      <strong>{title}</strong>
      {message ? <p>{message}</p> : null}
      <div className="state-panel-actions">
        {onRetry ? (
          <button className="btn btn-coral btn-sm" onClick={onRetry}>
            <RefreshCw size={14} /> {retryLabel}
          </button>
        ) : null}
        {extra}
      </div>
    </div>
  )
}

export function EmptyPanel({
  icon,
  title,
  message,
  actions,
  compact = false,
}: {
  icon?: ReactNode
  title: string
  message?: string
  actions?: ReactNode
  compact?: boolean
}) {
  return (
    <div className={`state-panel state-panel-empty ${compact ? 'is-compact' : ''}`}>
      {icon ? <span className="state-panel-icon">{icon}</span> : null}
      <strong>{title}</strong>
      {message ? <p>{message}</p> : null}
      {actions ? <div className="state-panel-actions">{actions}</div> : null}
    </div>
  )
}
