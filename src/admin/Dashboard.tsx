import { useEffect, useState } from 'react'
import { BookOpen, Clapperboard, Gift, Play, Plus } from 'lucide-react'
import { api } from './api'
import { Loading, message } from './ui'

type Show = { id: string; title: string; genre: string; banner: string; stream_url?: string | null }
type Counts = { dramas: Show[]; episodes: { stream_url?: string | null; free: boolean }[]; stories: { id: string }[]; chapters: { free: boolean }[] }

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

export default function Dashboard({ name, go }: { name: string; go: (path: string) => void }) {
  const [data, setData] = useState<Counts | null>(null)
  const [error, setError] = useState('')
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    Promise.all(['dramas', 'episodes', 'stories', 'chapters'].map(r => api<{ items: any[] }>(r).then(d => d.items)))
      .then(([dramas, episodes, stories, chapters]) => setData({ dramas, episodes, stories, chapters })).catch(e => setError(message(e)))
  }, [])
  const shows = data?.dramas ?? []
  useEffect(() => { if (shows.length < 2) return; const timer = window.setInterval(() => setSlide(s => (s + 1) % shows.length), 7000); return () => window.clearInterval(timer) }, [shows.length])
  if (!data) return <Loading error={error} />

  const show = shows[slide % (shows.length || 1)]
  const videos = data.episodes.filter(e => e.stream_url).length
  const free = data.episodes.filter(e => e.free).length + data.chapters.filter(c => c.free).length
  return <>
    <section className="adm-hero">
      {show && <div className="adm-hero-media" key={show.id}><img src={show.banner} alt="" /></div>}
      <div className="adm-hero-text">
        <span>Bonjour {name}</span>
        <h1>{show?.title ?? 'Votre plateforme'}</h1>
        <p>{show?.genre}</p>
        <div><button className="adm-primary" onClick={() => go('dramas/new')}><Plus size={16} /> Nouvelle série</button><a className="adm-glass" href="#/"><Play size={15} /> Voir le site</a></div>
      </div>
    </section>

    <div className="adm-head"><h2>Vue d’ensemble</h2></div>
    <div className="adm-tiles">
      <article><span className="adm-tile-icon"><Clapperboard size={18} /></span><h3>Séries</h3><strong><Count value={data.dramas.length} /></strong><small>{data.episodes.length} épisodes · {videos} avec vidéo</small></article>
      <article><span className="adm-tile-icon"><BookOpen size={18} /></span><h3>Histoires</h3><strong><Count value={data.stories.length} /></strong><small>{data.chapters.length} chapitres</small></article>
      <article><span className="adm-tile-icon"><Gift size={18} /></span><h3>Contenus gratuits</h3><strong><Count value={free} /></strong><small>épisodes et chapitres</small></article>
    </div>

    <section className="adm-card adm-panel"><h3>À l’affiche</h3>
      <div className="adm-strip">{shows.map((s, i) => <button key={s.id} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)} style={{ backgroundImage: `url("${s.banner}")` }}><span>{s.title}</span></button>)}</div>
    </section>
  </>
}
