import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, Film, ImageIcon, Pencil, Play, Plus, Search, Trash2, UploadCloud } from 'lucide-react'
import { api, ApiError, type Row } from './api'
import { resources, type Field } from './fields'
import { Loading, message } from './ui'

type Can = (resource: string, action: string) => boolean
const cards = ['series', 'books', 'episodes']
const picture = (row: Row) => row.poster || row.poster_url || row.cover || row.cover_url || row.thumbnail || row.thumbnail_url || row.banner || row.banner_url
const shortLabel = (label: string) => label.replace(/ \((Séries|Livres)\)$/, '')

/** Libellés des listes déroulantes (catégories, badges, séries). */
function useChoices(fields: Field[]) {
  const [choices, setChoices] = useState<Record<string, Row[]>>({})
  useEffect(() => {
    for (const source of new Set(fields.flatMap(f => f.source ? [f.source] : [])))
      api<{ items: Row[] }>(`${source}/`).then(d => setChoices(prev => ({ ...prev, [source]: d.items }))).catch(() => {})
  }, [fields])
  return choices
}

export function List({ resource, query = '', can, onOpen, onNew }: { resource: string; query?: string; can: Can; onOpen: (row: Row) => void; onNew: () => void }) {
  const config = resources[resource]
  const [rows, setRows] = useState<Row[] | null>(null)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const choices = useChoices(config.fields)
  useEffect(() => { api<{ items: Row[] }>(`${resource}/${query}`).then(d => setRows(d.items)).catch(e => setError(message(e))) }, [resource, query])

  const show = (row: Row, name: string) => {
    const field = config.fields.find(f => f.name === name)!
    if (field.options) return field.options.find(o => o[0] === row[name])?.[1]
    if (field.source) return shortLabel(choices[field.source]?.find(c => c.id === row[name])?.label ?? '')
    if (name === 'price') return row.is_free ? 'Gratuit' : `${row.price} pièces`
    return row[name]
  }
  const hasStatus = config.columns.includes('status')
  const visible = rows?.filter(row => (!status || row.status === status) && config.columns.some(c => String(show(row, c) ?? '').toLowerCase().includes(search.toLowerCase())))
  const badge = (row: Row) => <span className={`adm-status ${row.status}`}>{show(row, 'status')}</span>

  return <section>
    <div className="adm-head"><h2>{config.title} {rows && <em>{rows.length}</em>}</h2>
      <label className="adm-search"><Search size={16} /><input placeholder="Rechercher…" aria-label="Rechercher" value={search} onChange={e => setSearch(e.target.value)} /></label>
      {can(resource, 'add') && <button className="adm-primary" onClick={onNew}><Plus size={15} /> Ajouter {config.one}</button>}
    </div>
    {hasStatus && <div className="adm-chips">{[['', 'Tous'], ['published', 'Publiés'], ['scheduled', 'Programmés'], ['draft', 'Brouillons']].map(([key, label]) => <button key={key} aria-pressed={status === key} className={status === key ? 'active' : ''} onClick={() => setStatus(key)}>{label}</button>)}</div>}
    {!visible ? <Loading error={error} />
      : !visible.length ? <div className="adm-card adm-empty"><Film size={30} /><p>Aucun élément.</p></div>
      : cards.includes(resource)
        ? <div className={`adm-gallery ${resource}`}>{visible.map((row, i) => <article key={row.id} style={{ animationDelay: `${Math.min(i, 12) * 45}ms` }}
            onMouseEnter={e => { e.currentTarget.querySelector('video')?.play().catch(() => {}) }} onMouseLeave={e => e.currentTarget.querySelector('video')?.pause()}>
            <button className="adm-cover" onClick={() => onOpen(row)} aria-label={`Ouvrir ${row.label}`}>
              {picture(row) ? <img src={picture(row)} alt="" loading="lazy" /> : <ImageIcon size={28} />}
              {row.video && <><video src={row.video} muted loop playsInline preload="none" /><span className="adm-has-video"><Play size={11} fill="currentColor" /> Vidéo</span></>}
              {badge(row)}
              <span className="adm-cover-action"><Pencil size={15} /> {can(resource, 'change') ? 'Modifier' : 'Voir'}</span>
            </button>
            <strong>{resource === 'episodes' ? row.label : row.title}</strong>
            <small>{resource === 'series' ? `${show(row, 'category')} · ${row.year}` : resource === 'books' ? row.author : show(row, 'price')}</small>
          </article>)}</div>
        : <div className="adm-card adm-scroll"><table>
            <thead><tr>{config.columns.map(c => <th key={c}>{config.fields.find(f => f.name === c)!.label}</th>)}<th /></tr></thead>
            <tbody>{visible.map(row => <tr key={row.id}>{config.columns.map(c => <td key={c}>{c === 'status' ? badge(row) : show(row, c)}</td>)}
              <td className="adm-actions"><button onClick={() => onOpen(row)} aria-label={`Ouvrir ${row.label}`}><Pencil size={14} /> {can(resource, 'change') ? 'Modifier' : 'Voir'}</button></td></tr>)}</tbody>
          </table></div>}
  </section>
}

/** Page d'un élément, avec ses épisodes ou chapitres. */
export function Detail({ section, id, can, go }: { section: string; id: string; can: Can; go: (path: string) => void }) {
  const config = resources[section]
  const [open, setOpen] = useState<number | 'new' | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const child = config.child

  return <>
    <button className="adm-back" onClick={() => go(section)}><ArrowLeft size={14} /> {config.title}</button>
    <Editor resource={section} id={id === 'new' ? null : Number(id)} can={can}
      onSaved={row => { if (id === 'new') go(child ? `${section}/${row.id}` : section) }} onDeleted={() => go(section)} />
    {child && id !== 'new' && can(child.resource, 'view') && (open === null
      ? <List resource={child.resource} query={`?${child.parent}=${id}`} can={can} onOpen={row => setOpen(row.id)} onNew={() => setOpen('new')} />
      : <><button className="adm-back" onClick={close}><ArrowLeft size={14} /> {resources[child.resource].title}</button>
        <Editor key={open} resource={child.resource} id={open === 'new' ? null : open} fixed={{ [child.parent]: id }} can={can} onSaved={close} onDeleted={close} /></>)}
  </>
}

/** Zone de dépôt avec aperçu de l'image ou de la vidéo. */
function Media({ id, field, current, file, disabled, onFile }: { id: string; field: Field; current: string; file?: File; disabled: boolean; onFile: (file?: File) => void }) {
  const preview = useMemo(() => file ? URL.createObjectURL(file) : '', [file])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  const source = preview || current
  const isVideo = field.name === 'video'
  return <div className="adm-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (!disabled) onFile(e.dataTransfer.files[0]) }}>
    {source ? isVideo ? <video src={source} controls preload="metadata" /> : <img src={source} alt="Aperçu" /> : <UploadCloud size={26} />}
    <input id={id} name={field.name} type="file" accept={field.accept} disabled={disabled} onChange={e => onFile(e.target.files?.[0])} />
    <small>{file ? `${file.name} — à enregistrer` : 'Glissez un fichier ici ou parcourez.'}</small>
  </div>
}

const slug = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)

function Editor({ resource, id, fixed = {}, can, onSaved, onDeleted }: { resource: string; id: number | null; fixed?: Record<string, string>; can: Can; onSaved: (row: Row) => void; onDeleted: () => void }) {
  const config = resources[resource]
  const [values, setValues] = useState<Record<string, any> | null>(null)
  const [files, setFiles] = useState<Record<string, File>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [formKey, setFormKey] = useState(0)
  const choices = useChoices(config.fields)
  const editable = can(resource, id === null ? 'add' : 'change')

  useEffect(() => {
    if (id === null) { setValues(Object.fromEntries(config.fields.map(f => [f.name, f.initial ?? (f.type === 'checkbox' ? false : '')]))); return }
    api<Row>(`${resource}/${id}/`).then(setValues).catch(e => setNotice({ ok: false, text: message(e) }))
  }, [resource, id])

  if (!values) return <Loading error={notice?.text} />

  const set = (name: string, value: unknown) => setValues(prev => {
    const next: Record<string, any> = { ...prev, [name]: value }
    // À la création, l'identifiant suit le titre tant qu'on ne l'a pas modifié à la main.
    if (id === null && name === 'title' && 'code' in next && next.code === slug(prev!.title)) next.code = slug(String(value))
    if (name === 'is_free' && value) next.price = 0
    return next
  })

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const body = new FormData()
    for (const field of config.fields) {
      if (field.type === 'file') { if (files[field.name]) body.append(field.name, files[field.name]) }
      else body.append(field.name, String(values[field.name] ?? ''))
    }
    for (const [name, value] of Object.entries(fixed)) body.append(name, value)
    setBusy(true); setErrors({}); setNotice(null)
    try {
      const row = await api<Row>(id === null ? `${resource}/` : `${resource}/${id}/`, 'POST', body)
      setValues(row); setFiles({}); setFormKey(k => k + 1); setNotice({ ok: true, text: 'Enregistré.' }); onSaved(row)
    } catch (e) {
      const fields = e instanceof ApiError ? e.fields : {}
      setErrors(fields); setNotice({ ok: false, text: [message(e), fields.__all__].filter(Boolean).join(' ') })
    } finally { setBusy(false) }
  }

  const remove = async () => {
    const extra = config.child ? ` Ses ${resources[config.child.resource].title.toLowerCase()} seront aussi supprimés.` : ''
    if (!window.confirm(`Supprimer « ${values.label} » ?${extra}`)) return
    try { await api(`${resource}/${id}/`, 'DELETE'); onDeleted() } catch (e) { setNotice({ ok: false, text: message(e) }) }
  }

  const input = (field: Field) => {
    const inputId = `${resource}-${field.name}`
    const common = { id: inputId, name: field.name, disabled: !editable }
    const value = values[field.name] ?? ''
    if (field.type === 'textarea') return <textarea {...common} required={field.required} rows={field.name === 'content' ? 14 : 4} value={value} onChange={e => set(field.name, e.target.value)} />
    if (field.type === 'checkbox') return <input {...common} type="checkbox" checked={Boolean(value)} onChange={e => set(field.name, e.target.checked)} />
    if (field.type === 'file') return <Media id={inputId} field={field} current={value} file={files[field.name]} disabled={!editable}
      onFile={file => setFiles(prev => { const next = { ...prev }; if (file) next[field.name] = file; else delete next[field.name]; return next })} />
    if (field.type === 'select') {
      const options: [string | number, string][] = field.options ?? (choices[field.source!] ?? []).filter(field.filter ?? (() => true)).map(row => [row.id, shortLabel(row.label)])
      return <select {...common} required={field.required} value={value} onChange={e => set(field.name, e.target.value)}><option value="">—</option>{options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select>
    }
    return <input {...common} type={field.type ?? 'text'} min={field.type === 'number' ? 0 : undefined} required={field.required} value={value} onChange={e => set(field.name, e.target.value)} />
  }

  const banner = values.banner || values.banner_url || picture(values as Row)

  return <section>
    {id !== null && banner ? <div className="adm-banner" style={{ backgroundImage: `url("${banner}")` }}><h2>{values.label}</h2></div>
      : <div className="adm-head"><h2>{id === null ? `Ajouter ${config.one}` : values.label}</h2></div>}
    <form key={formKey} className="adm-card adm-form" onSubmit={submit}>
      {config.fields.map(field => <div key={field.name} className={`adm-field ${field.wide ? 'wide' : ''} ${field.type === 'checkbox' ? 'check' : ''}`}>
        <label htmlFor={`${resource}-${field.name}`}>{field.label}{field.required && ' *'}</label>
        {input(field)}
        {field.help && <small>{field.help}</small>}
        {errors[field.name] && <small className="adm-error">{errors[field.name]}</small>}
      </div>)}
      <div className="adm-form-foot">
        {editable && <button className="adm-primary" disabled={busy}>{busy ? 'Envoi…' : 'Enregistrer'}</button>}
        {id !== null && can(resource, 'delete') && <button type="button" className="adm-danger" onClick={remove}><Trash2 size={14} /> Supprimer</button>}
        {notice && <span role="status" className={notice.ok ? 'adm-ok' : 'adm-error'}>{notice.text}</span>}
      </div>
    </form>
  </section>
}
