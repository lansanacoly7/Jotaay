import { useEffect, useState } from 'react'
import { api } from './api'

export const message = (error: unknown) => error instanceof Error ? error.message : 'Une erreur est survenue.'
export const money = (value: number) => `${new Intl.NumberFormat('fr-FR').format(Math.round(value))} FCFA`
export const day = (iso: string, options?: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString('fr-FR', options ?? { day: 'numeric', month: 'short', timeZone: 'Africa/Dakar' })

export function usePreference(key: string, fallback: string) {
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? fallback)
  useEffect(() => localStorage.setItem(key, value), [key, value])
  return [value, setValue] as const
}

export function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    setError('')
    api<T>(path).then(d => { if (live) setData(d) }).catch(e => { if (live) setError(message(e)) })
    return () => { live = false }
  }, [path])
  return { data, error }
}

export const Loading = ({ error }: { error?: string }) => error
  ? <p className="adm-error">{error}</p>
  : <div className="adm-skeletons" aria-label="Chargement">{[0, 1, 2, 3].map(i => <span key={i} />)}</div>
