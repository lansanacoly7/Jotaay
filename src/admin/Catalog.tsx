import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, Film, ImageIcon, Pencil, Play, Plus, Search, Trash2, UploadCloud } from 'lucide-react'
import { api, ApiError, type Row } from './api'
import { resources, type Field } from './fields'
import { Loading, message } from './ui'

type Can = (resource: string, action: string) => boolean
const cards = ['series', 'books', 'episodes']
const picture = (row: Row) => row.poster || row.poster_url || row.cover || row.cover_url || row.thumbnail || row.thumbnail_url || row.banner || row.banner_url || row.image
const shortLabel = (label: string) => label.replace(/ \(Séries\)$/, '').replace(/ \(Livres\)$/, '').replace(/ \(Histoires\)$/, '')

function useChoices(fields: Field[]) {
  const [choices, setChoices] = useState<Record<string, Row[]>>({})
  useEffect(() => {
    for (const source of new Set(fields.flatMap(f => f.source ? [f.source] : [])))
      api<{ items: Row[] }>(`${source}/`).then(d => setChoices(prev => ({ ...prev, [source]: d.items }))).catch(() => {})
  }, [fields])
  return choices
}

export function List({ resource, query = '', can, onOpen, onNew }: { resource: string; query?: string; can: Can; onOpen: (id: string) => void; onNew: () => void }) {
  const meta = resources[resource]
  const [items, setItems] = useState<Row[]>([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState(query)
  useEffect(() => { setSearch(query) }, [query])
  const load = useCallback(async () => {
    try { const d:any = await api<any>(`${meta.endpoint}`); setItems(d.items || d || []); setError('') }
    catch (error) { setError(message(error)) }
  }, [meta.endpoint])
  useEffect(() => { void load() }, [load])
  const rows = useMemo(() => items.filter(row => !search || [row.label, ...meta.columns.map(c => row[c])].join(' ').toLowerCase().includes(search.toLowerCase())), [items, meta.columns, search])

  return <div className="adm-stack">
    <div className="adm-row">
      <label className="adm-search"><Search size={16} aria-hidden="true" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Rechercher ${meta.label.toLowerCase()}…`} aria-label={`Rechercher ${meta.label.toLowerCase()}`} /></label>
      {can(resource, 'add') && <button className="adm-btn adm-btn-primary" onClick={onNew}><Plus size={15} aria-hidden="true" /> Nouveau</button>}
    </div>
    {error && <p className="adm-error">{error}</p>}
    {!error && !items.length && <Loading />}
    {!!rows.length && !cards.includes(resource) && <div className="adm-card adm-table-wrap"><table className="adm-table"><thead><tr>{meta.columns.map(c => <th key={c}>{meta.fields.find(f => f.name === c)?.label ?? c}</th>)}</tr></thead><tbody>
      {rows.map(row => <tr key={String(row.id)} tabIndex={0} className="adm-row-link" onClick={() => onOpen(String(row.id))} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(String(row.id)))}>{meta.columns.map(c => <td key={c}>{text(row[c])}</td>)}</tr>)}
    </tbody></table></div>}
    {!!rows.length && cards.includes(resource) && <div className="adm-cards">{rows.map(row => <article key={String(row.id)} className="adm-card adm-card-item" role="button" tabIndex={0} onClick={() => onOpen(String(row.id))} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(String(row.id)))}>
      <div className="adm-card-media" style={picture(row) ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.05), rgba(0,0,0,.62)), url(${picture(row)})` } : undefined}>{!picture(row) && <Film size={24} aria-hidden="true" />}{row.genre && <span className="adm-chip">{row.genre}</span>}{row.status && <span className={`adm-status adm-status-${row.status}`}>{text(row.status)}</span>}</div>
      <div className="adm-card-copy">
        <div className="adm-card-title-row"><p className="adm-card-title">{row.label}</p><span className="adm-muted">{meta.one.replace('un ', '').replace('une ', '')}</span></div>
        <p className="adm-muted adm-card-desc">{row.description?.slice(0, 92) || row.synopsis?.slice(0, 92) || 'Aucune description.'}</p>
        <div className="adm-card-meta">{row.category && <span>{row.category}</span>}{row.duration && <span>{row.duration}</span>}{row.price !== undefined && <span>{row.price} crédits</span>}</div>
      </div>
    </article>)}</div>}
  </div>
}

export function Detail({ resource, id, can, onBack, onOpen }: { resource: string; id: string; can: Can; onBack: () => void; onOpen: (id: string) => void }) {
  const meta = resources[resource]
  const creating = !id
  const [values, setValues] = useState<Record<string, any>>(() => Object.fromEntries(meta.fields.map(field => [field.name, field.initial ?? (field.type === 'checkbox' ? false : '')])))
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [fields, setFields] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [children, setChildren] = useState<Row[]>([])
  const child = resource === 'series' ? 'episodes' : resource === 'books' ? 'chapters' : null
  const choices = useChoices(meta.fields)
  useEffect(() => {
    if (creating) return
    api<any>(`${meta.endpoint}/${id}`).then(d => { const item = d.item || d; setValues(current => ({ ...current, ...item })); }).catch(e => setError(message(e))).catch(e => setError(message(e)))
  }, [creating, id, meta.endpoint])
  useEffect(() => {
    if (creating || !child) return
    const childMeta = resources[child]
    api<any>(`${childMeta.endpoint}?${resource==='series'?'dramaId':'storyId'}=${encodeURIComponent(id)}`).then((d:any) => { const items = d.items || d || []; setChildren(items.filter((i:any)=>String(i.dramaId||i.storyId||i.series||i.story||i.drama||id)===String(id))) }).catch(() => {})
  }, [child, creating, id])

  const set = (name: string, value: any) => setValues(current => ({ ...current, [name]: value }))
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setNotice(''); setFields({})
    try {
      const body: Record<string, any> = {}
      meta.fields.forEach(field => {
        let v = values[field.name]
        if (field.name === 'cast' && typeof v === 'string') v = v.split(',').map((x:string)=>x.trim()).filter(Boolean)
        if (field.name === 'content' && typeof v === 'string') v = v.split(/\n\s*\n/).map((x:string)=>x.trim()).filter(Boolean)
        body[field.name] = v
      })
      const saved:any = await api<any>(creating ? `${meta.endpoint}` : `${meta.endpoint}/${id}`, creating ? 'POST' : 'PATCH', body)
      setNotice(saved.message || 'Enregistré.')
      const savedItem = saved.item || saved; setNotice('Enregistré.'); if (creating && savedItem?.id) onOpen(String(savedItem.id))
    } catch (e) { setError(message(e)); if (e instanceof ApiError) setFields(e.fields) } finally { setBusy(false) }
  }
  const remove = async () => {
    if (!confirm('Supprimer définitivement cet élément ?')) return
    await api(`${meta.endpoint}/${id}`, 'DELETE').then(onBack).catch(e => setError(message(e)))
  }

  return <div className="adm-stack">
    <form className="adm-card adm-form" onSubmit={submit}>
      <div className="adm-form-grid">
        {meta.fields.map(field => <FieldInput key={field.name} field={field} value={values[field.name]} error={fields[field.name]} choices={choices[field.source ?? ''] ?? []} onChange={set} />)}
      </div>
      {error && <p className="adm-error">{error}</p>}
      {notice && <p className="adm-ok">{notice}</p>}
      <div className="adm-form-actions">
        <button className="adm-btn adm-btn-primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
        {!creating && can(resource, 'delete') && <button type="button" className="adm-btn adm-btn-danger" onClick={remove}><Trash2 size={15} aria-hidden="true" /> Supprimer</button>}
      </div>
    </form>

    {child && !creating && <section className="adm-card adm-panel">
      <div className="adm-panel-head"><div><p className="adm-kicker">{resources[child].label}</p><h2>{resources[child].label} liés</h2></div></div>
      <div className="adm-list">
        {children.map(item => <button key={String(item.id)} className="adm-video-row" onClick={() => onOpen(String(item.id))}>
          <div className="adm-video-copy"><p className="adm-video-title">{item.label}</p><p className="adm-muted">{item.duration || item.minutes ? `${item.duration || item.minutes + ' min'}` : ''}</p></div>
          <span className="adm-pill adm-pill-soft">Ouvrir</span>
        </button>)}
        {!children.length && <p className="adm-muted">Aucun élément lié pour l'instant.</p>}
      </div>
    </section>}
  </div>
}

function FieldInput({ field, value, error, choices, onChange }: { field: Field; value: any; error?: string; choices: Row[]; onChange: (name: string, value: any) => void }) {
  const common = { id: field.name, name: field.name, value: value ?? '', onChange: (e: any) => onChange(field.name, field.type === 'checkbox' ? e.target.checked : e.target.value) }
  return <label className={`adm-field${field.wide ? ' wide' : ''}`}>
    <span>{field.label}{field.required ? ' *' : ''}</span>
    {field.type === 'textarea' ? <textarea {...common} rows={field.wide ? 6 : 4} /> :
     field.type === 'select' ? <select {...common}><option value="">—</option>{field.options?.map(([v,l]) => <option key={v} value={v}>{l}</option>)}{choices.map(c => <option key={String(c.id)} value={String(c.id)}>{c.label}</option>)}</select> :
     field.type === 'checkbox' ? <input type="checkbox" checked={!!value} onChange={e => onChange(field.name, e.target.checked)} /> :
     <input {...common} type={field.type === 'number' ? 'number' : field.type === 'datetime-local' ? 'datetime-local' : field.type === 'url' ? 'url' : field.type === 'color' ? 'color' : 'text'} />}
    {field.help && <small className="adm-muted">{field.help}</small>}
    {error && <small className="adm-error">{error}</small>}
  </label>
}

function text(value: any) {
  if (typeof value === 'boolean') return value ? 'Oui' : 'Non'
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}
