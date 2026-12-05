import { useState, type ReactNode } from 'react'
import { Download, Search } from 'lucide-react'
import { day, Loading, money, useLoad } from './ui'

type Column = { label: string; value: (row: any) => string; render?: (row: any) => ReactNode }

// Les cellules commençant par = + - @ seraient exécutées comme des formules par un tableur.
const cell = (text: string) => `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`

function Table({ title, path, columns, filters }: { title: string; path: string; columns: Column[]; filters: [string, string, (row: any) => boolean][] }) {
  const { data, error } = useLoad<{ items: any[] }>(path)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(0)
  const [page, setPage] = useState(0)
  if (!data) return <Loading error={error} />
  const rows = data.items.filter(row => filters[filter][2](row) && columns.some(c => c.value(row).toLowerCase().includes(search.toLowerCase())))
  const pages = Math.max(1, Math.ceil(rows.length / 15))
  const current = Math.min(page, pages - 1)

  const download = () => {
    const csv = [columns.map(c => cell(c.label)), ...rows.map(row => columns.map(c => cell(c.value(row))))].map(line => line.join(';')).join('\r\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    link.download = `${title.toLowerCase()}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return <section>
    {data.items.some(r => r.demo) && <p className="adm-demo">Données de démonstration : ces lignes sont fictives.</p>}
    <div className="adm-head"><h2>{title} <em>{rows.length}</em></h2>
      <label className="adm-search"><Search size={16} /><input placeholder="Rechercher…" aria-label="Rechercher" value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} /></label>
      <button onClick={download}><Download size={15} /> Exporter (CSV)</button>
    </div>
    <div className="adm-chips">{filters.map(([key, label], i) => <button key={key} className={filter === i ? 'active' : ''} aria-pressed={filter === i} onClick={() => { setFilter(i); setPage(0) }}>{label}</button>)}</div>
    <div className="adm-card adm-scroll"><table>
      <thead><tr>{columns.map(c => <th key={c.label}>{c.label}</th>)}</tr></thead>
      <tbody>{rows.slice(current * 15, current * 15 + 15).map(row => <tr key={row.id}>{columns.map(c => <td key={c.label}>{c.render?.(row) ?? c.value(row)}</td>)}</tr>)}</tbody>
    </table>{!rows.length && <p className="adm-empty">Aucun résultat.</p>}</div>
    <div className="adm-pager"><button disabled={!current} onClick={() => setPage(current - 1)}>Précédent</button><span>Page {current + 1} / {pages}</span><button disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Suivant</button></div>
  </section>
}

const person = (name: string, detail?: string) => <span className="adm-person"><span className="adm-avatar">{name[0]}</span><span><b>{name}</b>{detail && <small>{detail}</small>}</span></span>

export const Members = () => <Table title="Abonnés" path="members/"
  filters={[['all', 'Tous', () => true], ['on', 'Actifs', r => r.active], ['off', 'Inactifs', r => !r.active], ['paying', 'Payants', r => r.spent > 0]]}
  columns={[
    { label: 'Nom', value: r => r.name, render: r => person(r.name, r.email) },
    { label: 'E-mail', value: r => r.email },
    { label: 'Ville', value: r => r.city },
    { label: 'Inscription', value: r => day(r.joined) },
    { label: 'Dépensé', value: r => money(r.spent) },
    { label: 'État', value: r => r.active ? 'Actif' : 'Inactif', render: r => <span className={`adm-status ${r.active ? 'paid' : ''}`}>{r.active ? 'Actif' : 'Inactif'}</span> },
  ]} />

export const Payments = () => <Table title="Paiements" path="payments/"
  filters={[['all', 'Tous', () => true], ['paid', 'Encaissés', r => r.status === 'paid'], ['failed', 'Échoués', r => r.status === 'failed'], ['refunded', 'Remboursés', r => r.status === 'refunded']]}
  columns={[
    { label: 'Abonné', value: r => r.member, render: r => person(r.member) },
    { label: 'Date', value: r => day(r.date) },
    { label: 'Montant', value: r => money(r.amount) },
    { label: 'Pièces', value: r => String(r.coins) },
    { label: 'Moyen', value: r => r.method },
    { label: 'Statut', value: r => r.status_label, render: r => <span className={`adm-status ${r.status}`}>{r.status_label}</span> },
  ]} />
