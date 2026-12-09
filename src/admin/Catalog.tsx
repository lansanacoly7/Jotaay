import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Film, ImageIcon, Pencil, Play, Plus, Search, Trash2, UploadCloud } from 'lucide-react'
import { api, ApiError, type Row } from './api'
import { resources, type Field } from './fields'
import { Loading, message } from './ui'

const cards = ['dramas', 'stories', 'episodes']
const picture = (row: Row) => row.image || row.cover || row.banner

/** Liste des séries ou histoires, pour les listes déroulantes. */
function useChoices(fields: Field[]) {
  const [choices, setChoices] = useState<Record<string, Row[]>>({})
  useEffect(() => {
    for (const source of new Set(fields.flatMap(f => f.source ? [f.source] : [])))
      api<{ items: Row[] }>(source).then(d => setChoices(prev => ({ ...prev, [source]: d.items }))).catch(() => {})
  }, [fields])
  return choices
}

export function List({ resource, query = '', onOpen, onNew }: { resource: string; query?: string; onOpen: (row: Row) => void; onNew: () => void }) {
  const config = resources[resource]
  const [rows, setRows] = useState<Row[] | null>(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { api<{ items: Row[] }>(`${resource}${query}`).then(d => setRows(d.items)).catch(e => setError(message(e))) }, [resource, query])

  const badge = (row: Row) => <span className={`adm-status ${row.is_published ? 'published' : 'draft'}`}>{row.is_published ? 'Publié' : 'Brouillon'}</span>
  const show = (row: Row, name: string) => name === 'price' ? (row.free ? 'Gratuit' : `${row.price} crédits`) : row[name]
  const visible = rows?.filter(row => (!status || String(row.is_published) === status) && config.columns.some(c => String(show(row, c) ?? '').toLowerCase().includes(search.toLowerCase())))

  return <section>
    <div className="adm-head"><h2>{config.title} {rows && <em>{rows.length}</em>}</h2>
      <label className="adm-search"><Search size={16} /><input placeholder="Rechercher…" aria-label="Rechercher" value={search} onChange={e => setSearch(e.target.value)} /></label>
      <button className="adm-primary" onClick={onNew}><Plus size={15} /> Ajouter {config.one}</button>
    </div>
    <div className="adm-chips">{[['', 'Tous'], ['true', 'Publiés'], ['false', 'Brouillons']].map(([key, label]) => <button key={key} aria-pressed={status === key} className={status === key ? 'active' : ''} onClick={() => setStatus(key)}>{label}</button>)}</div>
    {!visible ? <Loading error={error} />
      : !visible.length ? <div className="adm-card adm-empty"><Film size={30} /><p>Aucun élément.</p></div>
      : cards.includes(resource)
        ? <div className={`adm-gallery ${resource}`}>{visible.map((row, i) => <article key={row.id} style={{ animationDelay: `${Math.min(i, 12) * 45}ms` }}
            onMouseEnter={e => { e.currentTarget.querySelector('video')?.play().catch(() => {}) }} onMouseLeave={e => e.currentTarget.querySelector('video')?.pause()}>
            <button className="adm-cover" onClick={() => onOpen(row)} aria-label={`Ouvrir ${row.title}`}>
              {picture(row) ? <img src={picture(row)} alt="" loading="lazy" /> : <ImageIcon size={28} />}
              {row.stream_url?.match(/\.(mp4|mov|webm)$/i) && <><video src={row.stream_url} muted loop playsInline preload="none" /><span className="adm-has-video"><Play size={11} fill="currentColor" /> Vidéo</span></>}
              {badge(row)}
              <span className="adm-cover-action"><Pencil size={15} /> Modifier</span>
            </button>
            <strong>{resource === 'episodes' ? `Épisode ${row.number} · ${row.title}` : row.title}</strong>
            <small>{resource === 'dramas' ? `${row.category} · ${row.year}` : resource === 'stories' ? row.author : show(row, 'price')}</small>
          </article>)}</div>
        : <div className="adm-card adm-scroll"><table>
            <thead><tr>{config.columns.map(c => <th key={c}>{config.fields.find(f => f.name === c)!.label}</th>)}<th>Statut</th><th /></tr></thead>
            <tbody>{visible.map(row => <tr key={row.id}>{config.columns.map(c => <td key={c}>{show(row, c)}</td>)}<td>{badge(row)}</td>
              <td className="adm-actions"><button onClick={() => onOpen(row)} aria-label={`Ouvrir ${row.title}`}><Pencil size={14} /> Modifier</button></td></tr>)}</tbody>
          </table></div>}
  </section>
}

/** Page d'un élément, avec ses épisodes ou chapitres. */
export function Detail({ section, id, go }: { section: string; id: string; go: (path: string) => void }) {
  const config = resources[section]
  const [open, setOpen] = useState<string | 'new' | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const child = config.child

  return <>
    <button className="adm-back" onClick={() => go(section)}><ArrowLeft size={14} /> {config.title}</button>
    <Editor resource={section} id={id === 'new' ? null : id}
      onSaved={row => { if (id === 'new') go(`${section}/${row.id}`) }} onDeleted={() => go(section)} />
    {child && id !== 'new' && (open === null
      ? <List resource={child.resource} query={`?${child.parent}=${id}`} onOpen={row => setOpen(row.id)} onNew={() => setOpen('new')} />
      : <><button className="adm-back" onClick={close}><ArrowLeft size={14} /> {resources[child.resource].title}</button>
        <Editor key={open} resource={child.resource} id={open === 'new' ? null : open} parent={{ field: child.parent, value: id }} onSaved={close} onDeleted={close} /></>)}
  </>
}

/** Champ image ou vidéo : lien modifiable, ou fichier glissé qui est envoyé tout de suite. */
function Media({ field, value, onChange }: { field: Field; value: string; onChange: (url: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const isVideo = field.type === 'video'
  const send = async (file?: File) => {
    if (!file) return
    const body = new FormData()
    body.append('file', file); body.append('kind', isVideo ? 'video' : 'image')
    setBusy(true); setProblem('')
    try { onChange((await api<{ url: string }>('upload', 'POST', body)).url) } catch (e) { setProblem(message(e)) } finally { setBusy(false) }
  }
  return <div className="adm-media">
    <div className="adm-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); send(e.dataTransfer.files[0]) }}>
      {value ? isVideo ? <video src={value} controls preload="metadata" /> : <img src={value} alt="Aperçu" /> : <UploadCloud size={26} />}
      <input name={`${field.name}-file`} type="file" accept={isVideo ? '.mp4,.mov,.webm' : 'image/*'} disabled={busy} aria-label={`${field.label} : envoyer un fichier`} onChange={e => send(e.target.files?.[0])} />
      <small>{busy ? 'Envoi en cours…' : 'Glissez un fichier ici ou parcourez.'}</small>
    </div>
    <input id={`f-${field.name}`} type="text" placeholder="…ou collez un lien" value={value} onChange={e => onChange(e.target.value)} />
    {problem && <small className="adm-error">{problem}</small>}
  </div>
}

// Valeurs du formulaire (texte) <-> valeurs de l'API
const toForm = (field: Field, value: any) => field.type === 'list' ? (value ?? []).join(', ') : field.type === 'paragraphs' ? (value ?? []).join('\n\n') : value ?? (field.type === 'checkbox' ? false : '')
const toApi = (field: Field, value: any) => {
  if (field.type === 'number') return value === '' ? null : Number(value)
  if (field.type === 'list') return String(value).split(',').map(s => s.trim()).filter(Boolean)
  if (field.type === 'paragraphs') return String(value).split(/\n\s*\n/).map(s => s.trim()).filter(Boolean)
  if (field.nullable && value === '') return null
  return value
}

function Editor({ resource, id, parent, onSaved, onDeleted }: { resource: string; id: string | null; parent?: { field: string; value: string }; onSaved: (row: Row) => void; onDeleted: () => void }) {
  const config = resources[resource]
  const [values, setValues] = useState<Record<string, any> | null>(null)
  const [label, setLabel] = useState('')
  const [idTouched, setIdTouched] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const choices = useChoices(config.fields)

  useEffect(() => {
    if (id === null) { setValues(Object.fromEntries(config.fields.map(f => [f.name, f.initial ?? (f.type === 'checkbox' ? false : '')]))); return }
    api<Row>(`${resource}/${id}`).then(row => { setLabel(row.label); setValues(Object.fromEntries(config.fields.map(f => [f.name, toForm(f, row[f.name])]))) }).catch(e => setNotice({ ok: false, text: message(e) }))
  }, [resource, id, config.fields])

  if (!values) return <Loading error={notice?.text} />

  const set = (name: string, value: unknown) => setValues(prev => {
    const next: Record<string, any> = { ...prev, [name]: value }
    if (id === null) {
      if (name === 'id') setIdTouched(true)
      else if (!idTouched) next.id = config.autoId(next, parent?.value)
    }
    if (name === 'free' && value) next.price = 0
    return next
  })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const body: Record<string, unknown> = {}
    for (const field of config.fields) if (!(field.name === 'id' && id !== null)) body[field.name] = toApi(field, values[field.name])
    if (parent) body[parent.field] = parent.value
    setBusy(true); setErrors({}); setNotice(null)
    try {
      const row = await api<Row>(id === null ? resource : `${resource}/${id}`, id === null ? 'POST' : 'PATCH', body)
      setLabel(row.label); setNotice({ ok: true, text: 'Enregistré.' }); onSaved(row)
    } catch (e) {
      const fields = e instanceof ApiError ? e.fields : {}
      setErrors(fields)
      setNotice({ ok: false, text: message(e) })
    } finally { setBusy(false) }
  }

  const remove = async () => {
    const extra = config.child ? ` Ses ${resources[config.child.resource].title.toLowerCase()} seront aussi supprimés.` : ''
    if (!window.confirm(`Supprimer « ${label} » ?${extra}`)) return
    try { await api(`${resource}/${id}`, 'DELETE'); onDeleted() } catch (e) { setNotice({ ok: false, text: message(e) }) }
  }

  const input = (field: Field) => {
    const common = { id: `f-${field.name}`, name: field.name }
    const value = values[field.name] ?? ''
    if (field.type === 'textarea' || field.type === 'paragraphs') return <textarea {...common} required={field.required} rows={field.type === 'paragraphs' ? 14 : 4} value={value} onChange={e => set(field.name, e.target.value)} />
    if (field.type === 'checkbox') return <input {...common} type="checkbox" checked={Boolean(value)} onChange={e => set(field.name, e.target.checked)} />
    if (field.type === 'image' || field.type === 'video') return <Media field={field} value={value} onChange={url => set(field.name, url)} />
    if (field.type === 'select') {
      const options: [string, string][] = field.options ?? (choices[field.source!] ?? []).map(row => [row.id, row.title])
      return <select {...common} required={field.required} value={value ?? ''} onChange={e => set(field.name, e.target.value)}><option value="">—</option>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select>
    }
    return <input {...common} type={field.type ?? 'text'} min={field.type === 'number' ? 0 : undefined} required={field.required}
      disabled={field.name === 'id' && id !== null} value={value} onChange={e => set(field.name, e.target.value)} />
  }

  const banner = values.banner || values.image
  return <section>
    {id !== null && banner ? <div className="adm-banner" style={{ backgroundImage: `url("${banner}")` }}><h2>{label}</h2></div>
      : <div className="adm-head"><h2>{id === null ? `Ajouter ${config.one}` : label}</h2></div>}
    <form className="adm-card adm-form" onSubmit={submit}>
      {config.fields.map(field => <div key={field.name} className={`adm-field ${field.wide ? 'wide' : ''} ${field.type === 'checkbox' ? 'check' : ''}`}>
        <label htmlFor={`f-${field.name}`}>{field.label}{field.required && ' *'}</label>
        {input(field)}
        {field.help && <small>{field.help}</small>}
        {errors[field.name] && <small className="adm-error">{errors[field.name]}</small>}
      </div>)}
      <div className="adm-form-foot">
        <button className="adm-primary" disabled={busy}>{busy ? 'Envoi…' : 'Enregistrer'}</button>
        {id !== null && <button type="button" className="adm-danger" onClick={remove}><Trash2 size={14} /> Supprimer</button>}
        {notice && <span role="status" className={notice.ok ? 'adm-ok' : 'adm-error'}>{notice.text}</span>}
      </div>
    </form>
  </section>
}
