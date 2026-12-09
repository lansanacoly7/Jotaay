import { useEffect, useState } from 'react'
import { Clapperboard, Play, Plus, TrendingDown, TrendingUp, Users, Wallet } from 'lucide-react'
import { Loading, money, useLoad } from './ui'

type Stats = {
  dramasTotal: number; dramasPublished: number; episodesTotal: number; storiesTotal: number; storiesPublished: number; chaptersTotal: number; usersTotal: number; activeSubscribers: number; totalRevenueXof: number; paymentsSucceeded: number;
}
type Drama = { id: string; title?: string; genre?: string; category?: string; banner?: string; image?: string }

function Count({ value, format = String }: { value: number; format?: (v: number) => string }) {
  const [shown, setShown] = useState(0)
  useEffect(() => { setShown(value) }, [value])
  return <>{format(shown)}</>
}

export default function Dashboard({ onNew, onOpen }: { onNew: () => void; onOpen: (id: string) => void }) {
  const { data: stats, error } = useLoad<Stats>('admin/stats')
  const { data: shows } = useLoad<{ items: Drama[] }>('admin/dramas')
  if (error) return <Loading error={error} />
  if (!stats) return <Loading />

  const recent = (shows?.items ?? []).slice(0, 8)

  return <div className="adm-stack">
    <div className="adm-row">
      <div />
      <button className="adm-btn adm-btn-primary" onClick={onNew}><Plus size={15} aria-hidden="true" /> Nouvelle série</button>
    </div>

    <div className="adm-stats">
      <article className="adm-card adm-stat"><div className="adm-stat-top"><span className="adm-stat-icon gold"><Wallet size={18} aria-hidden="true" /></span><span className="adm-kicker">Revenus</span></div><p className="adm-stat-value"><Count value={stats.totalRevenueXof || 0} format={money} /></p><p className="adm-muted">{stats.paymentsSucceeded || 0} paiements réussis</p></article>
      <article className="adm-card adm-stat"><div className="adm-stat-top"><span className="adm-stat-icon"><Users size={18} aria-hidden="true" /></span><span className="adm-kicker">Membres</span></div><p className="adm-stat-value"><Count value={stats.usersTotal || 0} /></p><p className="adm-muted">{stats.activeSubscribers || 0} abonnés actifs</p></article>
      <article className="adm-card adm-stat"><div className="adm-stat-top"><span className="adm-stat-icon"><Clapperboard size={18} aria-hidden="true" /></span><span className="adm-kicker">Catalogue</span></div><p className="adm-stat-value"><Count value={(stats.dramasTotal || 0) + (stats.storiesTotal || 0)} /></p><p className="adm-muted">{stats.dramasTotal || 0} séries · {stats.storiesTotal || 0} histoires</p></article>
      <article className="adm-card adm-stat"><div className="adm-stat-top"><span className="adm-stat-icon"><Play size={18} aria-hidden="true" /></span><span className="adm-kicker">Épisodes / Chapitres</span></div><p className="adm-stat-value"><Count value={(stats.episodesTotal || 0) + (stats.chaptersTotal || 0)} /></p><p className="adm-muted">{stats.episodesTotal || 0} épisodes · {stats.chaptersTotal || 0} chapitres</p></article>
    </div>

    <div className="adm-panels">
      <section className="adm-card adm-panel">
        <div className="adm-panel-head"><div><p className="adm-kicker">Contenu</p><h2>Dernières séries</h2></div></div>
        <div className="adm-list">
          {recent.map(s => <button key={s.id} className="adm-video-row" onClick={() => onOpen(s.id)}>
            <div className="adm-video-thumb" style={(s.banner || s.image) ? { backgroundImage: `linear-gradient(180deg, transparent, rgba(0,0,0,.45)), url(${s.banner || s.image})` } : undefined}><Play size={14} aria-hidden="true" /></div>
            <div className="adm-video-copy"><p className="adm-video-title">{s.title}</p><p className="adm-muted">{s.genre || s.category || 'Série'}</p></div>
            <span className="adm-pill adm-pill-soft">Ouvrir</span>
          </button>)}
          {!recent.length && <p className="adm-muted">Aucune série pour l'instant.</p>}
        </div>
      </section>

      <section className="adm-card adm-panel">
        <div className="adm-panel-head"><div><p className="adm-kicker">État</p><h2>Publication</h2></div></div>
        <div className="adm-methods">
          <div className="adm-method"><div className="adm-method-row"><span>Séries publiées</span><span className="adm-muted">{stats.dramasPublished || 0} / {stats.dramasTotal || 0}</span></div><div className="adm-meter"><div className="adm-meter-fill" style={{ width: `${stats.dramasTotal ? Math.round((stats.dramasPublished/stats.dramasTotal)*100) : 0}%` }} /></div></div>
          <div className="adm-method"><div className="adm-method-row"><span>Histoires publiées</span><span className="adm-muted">{stats.storiesPublished || 0} / {stats.storiesTotal || 0}</span></div><div className="adm-meter"><div className="adm-meter-fill" style={{ width: `${stats.storiesTotal ? Math.round((stats.storiesPublished/stats.storiesTotal)*100) : 0}%` }} /></div></div>
        </div>
        <p className="adm-muted">Le détail revenus/membres/paiements est disponible dans les onglets Membres et Paiements.</p>
      </section>
    </div>
  </div>
}
