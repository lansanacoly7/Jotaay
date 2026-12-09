import { useState } from 'react'
import { Download, Search } from 'lucide-react'
import { Loading, money, useLoad } from './ui'

type Column = { label: string; value: (row: any) => string; render?: (row: any) => any }
const cell = (text: string) => `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`

function Table({ title, path, columns, filters }: { title: string; path: string; columns: Column[]; filters: [string, string, (row: any) => boolean][] }) {
  const { data, error } = useLoad<{ items: any[] }>(path)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(0)
  const [page, setPage] = useState(0)
  if (error) return <Loading error={error} />
  if (!data) return <Loading />
  const rows = (data.items || []).filter(row => (filters[filter]?.[2]?.(row) ?? true) && columns.some(c => c.value(row).toLowerCase().includes(search.toLowerCase())))
  const pages = Math.max(1, Math.ceil(rows.length / 15))
  const current = Math.min(page, pages - 1)

  const download = () => {
    const csv = [columns.map(c => cell(c.label)), ...rows.map(row => columns.map(c => cell(c.value(row))))].map(line => line.join(',')).join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    link.download = `${title.toLowerCase().replace(/\s+/g, '-')}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return <div className="adm-stack">
    <div className="adm-row">
      <div className="adm-pills">{filters.map(([label], i) => <button key={label} className={`adm-pill${filter === i ? ' active' : ''}`} aria-pressed={filter === i} onClick={() => { setFilter(i); setPage(0) }}>{label}</button>)}</div>
      <div className="adm-row adm-row-end">
        <label className="adm-search"><Search size={16} aria-hidden="true" /><input value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} placeholder="Rechercher." aria-label="Rechercher" /></label>
        <button className="adm-btn adm-btn-ghost" onClick={download}><Download size={15} aria-hidden="true" /> Export CSV</button>
      </div>
    </div>
    <div className="adm-card adm-table-wrap">
      <table className="adm-table"><thead><tr>{columns.map(c => <th key={c.label}>{c.label}</th>)}</tr></thead><tbody>
        {rows.slice(current * 15, current * 15 + 15).map((row, index) => <tr key={row.id ?? row.paymentId ?? index}>{columns.map(c => <td key={c.label}>{c.render ? c.render(row) : c.value(row)}</td>)}</tr>)}
        {!rows.length && <tr><td colSpan={columns.length} className="adm-muted">Aucun résultat.</td></tr>}
      </tbody></table>
    </div>
    {pages > 1 && <div className="adm-row adm-row-end"><p className="adm-muted">Page {current + 1} / {pages}</p><button className="adm-btn adm-btn-ghost" disabled={current === 0} onClick={() => setPage(current - 1)}>Précédent</button><button className="adm-btn adm-btn-ghost" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Suivant</button></div>}
  </div>
}

export const Members = () => <Table title="Membres" path="admin/members" filters={[['Tous', 'all', () => true], ['Actifs', 'active', r => r.isActive !== false], ['Staff', 'staff', r => !!r.isStaff]]} columns={[
  { label: 'Nom', value: r => r.fullName || r.name || '' },
  { label: 'Email', value: r => r.email || '' },
  { label: 'Ville', value: r => r.city || '' },
  { label: 'Crédits', value: r => String(r.coins ?? '') },
  { label: 'Pass', value: r => r.hasPass ? 'Oui' : 'Non', render: r => <span className={`adm-status adm-status-${r.hasPass ? 'published' : 'draft'}`}>{r.hasPass ? 'Actif' : 'Non'}</span> },
  { label: 'Total dépensé', value: r => String(r.totalSpentXof ?? ''), render: r => money(r.totalSpentXof || 0) },
]} />

export const Payments = () => <Table title="Paiements" path="admin/payments" filters={[['Tous', 'all', () => true], ['Réussis', 'ok', r => r.status === 'succeeded'], ['En attente', 'pending', r => r.status === 'pending'], ['Échoués', 'failed', r => r.status === 'failed']]} columns={[
  { label: 'Membre', value: r => r.memberName || '' },
  { label: 'Email', value: r => r.memberEmail || '' },
  { label: 'Montant', value: r => String(r.amount ?? ''), render: r => money(r.amount || 0) },
  { label: 'Moyen', value: r => r.provider || '' },
  { label: 'Statut', value: r => r.status || '', render: r => <span className={`adm-status adm-status-${r.status === 'succeeded' ? 'published' : r.status === 'failed' ? 'draft' : 'scheduled'}`}>{r.status}</span> },
  { label: 'Référence', value: r => r.paymentId || r.reference || '' },
]} />
