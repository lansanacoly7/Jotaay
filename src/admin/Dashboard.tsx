import { useEffect, useState } from 'react'
import { Clapperboard, CreditCard, Play, Plus, TrendingDown, TrendingUp, Users, Wallet } from 'lucide-react'
import { day, Loading, money, useLoad } from './ui'

type Payment = { id: number; member: string; amount: number; method: string; status: string; status_label: string; date: string }
type Stats = {
  demo: boolean; days: number
  catalog: { series: number; episodes: number; books: number; videos: number }
  members?: { total: number; active: number; new: number; previous: number }
  revenue?: { total: number; period: number; previous: number; count: number; failed: number; daily: { date: string; amount: number }[]; methods: { label: string; amount: number; count: number }[]; recent: Payment[] }
}
type Show = { id: string; title: string; genre: string; banner: string; episodes: { video: string | null }[] }

function Count({ value, format = String }: { value: number; format?: (v: number) => string }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (document.querySelector('.adm[data-motion=off]') || matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(value); return }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900)
      setShown(Math.round(value * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <>{format(shown)}</>
}

function Trend({ now, before }: { now: number; before: number }) {
  if (!before) return <small>Pas de période précédente</small>
  const change = Math.round((now - before) / before * 100)
  return <small className={change >= 0 ? 'up' : 'down'}>{change >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{change > 0 ? '+' : ''}{change} % vs période précédente</small>
}

/** Courbe d'une seule série : survol pour lire la valeur d'un jour. */
function RevenueChart({ points }: { points: { date: string; amount: number }[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const top = Math.max(1000, Math.ceil(Math.max(...points.map(p => p.amount)) / 1000) * 1000)
  const x = (i: number) => i / (points.length - 1) * 100
  const y = (v: number) => 100 - v / top * 100
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.amount)}`).join(' ')
  const point = hover === null ? null : points[hover]
  return <div className="adm-chart">
    <div className="adm-chart-scale">{[top, top / 2, 0].map(v => <span key={v}>{new Intl.NumberFormat('fr-FR').format(v)}</span>)}</div>
    <div className="adm-plot" onPointerLeave={() => setHover(null)} onPointerMove={e => {
      const box = e.currentTarget.getBoundingClientRect()
      setHover(Math.max(0, Math.min(points.length - 1, Math.round((e.clientX - box.left) / box.width * (points.length - 1)))))
    }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Revenus encaissés par jour">
        {[0, 50, 100].map(v => <line key={v} className="grid" x1="0" x2="100" y1={v} y2={v} />)}
        <path className="area" d={`${line} L100,100 L0,100 Z`} />
        <path className="line" d={line} />
      </svg>
      {point && <>
        <i className="adm-cross" style={{ left: `${x(hover!)}%` }} />
        <i className="adm-dot" style={{ left: `${x(hover!)}%`, top: `${y(point.amount)}%` }} />
        <span className="adm-tip" style={{ left: `${x(hover!)}%`, transform: `translateX(-${x(hover!)}%)` }}><b>{money(point.amount)}</b>{day(point.date)}</span>
      </>}
    </div>
    <div className="adm-chart-dates"><span>{day(points[0].date)}</span><span>{day(points[Math.floor(points.length / 2)].date)}</span><span>{day(points[points.length - 1].date)}</span></div>
  </div>
}

export default function Dashboard({ name, go, canAdd }: { name: string; go: (path: string) => void; canAdd: boolean }) {
  const [days, setDays] = useState(30)
  const { data, error } = useLoad<Stats>(`stats/?days=${days}`)
  const [shows, setShows] = useState<Show[]>([])
  const [slide, setSlide] = useState(0)
  useEffect(() => { fetch('/api/catalog/').then(r => r.json()).then(d => setShows(d.series)).catch(() => {}) }, [])
  useEffect(() => { if (shows.length < 2) return; const timer = window.setInterval(() => setSlide(s => (s + 1) % shows.length), 7000); return () => window.clearInterval(timer) }, [shows.length])

  const show = shows[slide % (shows.length || 1)]
  const video = show?.episodes.find(e => e.video)?.video
  if (!data) return <Loading error={error} />
  const { revenue, members, catalog } = data
  const biggest = Math.max(1, ...(revenue?.methods.map(m => m.amount) ?? []))

  return <>
    <section className="adm-hero">
      {show && <div className="adm-hero-media" key={show.id}>{video ? <video src={video} poster={show.banner} autoPlay muted loop playsInline /> : <img src={show.banner} alt="" />}</div>}
      <div className="adm-hero-text">
        <span>Bonjour {name}</span>
        <h1>{show?.title ?? 'Votre plateforme'}</h1>
        <p>{show?.genre}</p>
        <div>{canAdd && <button className="adm-primary" onClick={() => go('series/new')}><Plus size={16} /> Nouvelle série</button>}<a className="adm-glass" href="#/"><Play size={15} /> Voir le site</a></div>
      </div>
    </section>

    {data.demo && <p className="adm-demo">Données de démonstration : les abonnés et les paiements affichés sont fictifs.</p>}
    <div className="adm-head"><h2>Vue d’ensemble</h2>
      <div className="adm-chips" role="group" aria-label="Période">{[7, 30, 90].map(d => <button key={d} aria-pressed={days === d} className={days === d ? 'active' : ''} onClick={() => setDays(d)}>{d} jours</button>)}</div>
    </div>

    <div className="adm-tiles">
      {revenue && <article><span className="adm-tile-icon"><Wallet size={18} /></span><h3>Encaissé sur {data.days} jours</h3><strong><Count value={revenue.period} format={money} /></strong><Trend now={revenue.period} before={revenue.previous} /></article>}
      {revenue && <article><span className="adm-tile-icon"><CreditCard size={18} /></span><h3>Paiements réussis</h3><strong><Count value={revenue.count} /></strong><small>{revenue.failed} échec(s) · {money(revenue.total)} au total</small></article>}
      {members && <article><span className="adm-tile-icon"><Users size={18} /></span><h3>Abonnés</h3><strong><Count value={members.total} /></strong><small>{members.active} actifs · {members.new} nouveaux</small><Trend now={members.new} before={members.previous} /></article>}
      <article><span className="adm-tile-icon"><Clapperboard size={18} /></span><h3>Catalogue</h3><strong><Count value={catalog.series} /> <em>séries</em></strong><small>{catalog.episodes} épisodes · {catalog.videos} vidéos · {catalog.books} livres</small></article>
    </div>

    {revenue && <div className="adm-grid-2">
      <section className="adm-card adm-panel wide"><h3>Revenus encaissés par jour (FCFA)</h3><RevenueChart points={revenue.daily} /></section>
      <section className="adm-card adm-panel"><h3>Moyens de paiement</h3>
        {revenue.methods.map(m => <div className="adm-bar" key={m.label}><div><span>{m.label}</span><b>{money(m.amount)}</b></div><i><span style={{ width: `${m.amount / biggest * 100}%` }} /></i><small>{m.count} paiement(s)</small></div>)}
      </section>
      <section className="adm-card adm-panel wide"><div className="adm-panel-head"><h3>Derniers paiements</h3><button onClick={() => go('payments')}>Tout voir</button></div>
        <ul className="adm-feed">{revenue.recent.map(p => <li key={p.id}><span className="adm-avatar">{p.member[0]}</span><span><b>{p.member}</b><small>{p.method} · {day(p.date)}</small></span><span className={`adm-status ${p.status}`}>{p.status_label}</span><b>{money(p.amount)}</b></li>)}</ul>
      </section>
    </div>}

    <section className="adm-card adm-panel"><h3>À l’affiche</h3>
      <div className="adm-strip">{shows.map((s, i) => <button key={s.id} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)} style={{ backgroundImage: `url("${s.banner}")` }}><span>{s.title}</span></button>)}</div>
    </section>
  </>
}
