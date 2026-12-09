import { useEffect, useState, type FormEvent } from 'react'
import { Moon, Sun } from 'lucide-react'
import { api } from './api'
import { Loading, message } from './ui'

type Profile = { id?:string; fullName?:string; email: string; phone?:string; city?:string; avatarUrl?:string; isStaff?:boolean }
type Notice = { ok: boolean; text: string } | null
type Props = { theme: string; setTheme: (v: string) => void; motion: string; setMotion: (v: string) => void; onProfile: (name: string) => void }

const Say = ({ notice }: { notice: Notice }) => notice ? <span role="status" className={notice.ok ? 'adm-ok' : 'adm-error'}>{notice.text}</span> : null

export default function Preferences({ theme, setTheme, motion: _motion, setMotion: _setMotion, onProfile }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [saved, setSaved] = useState<Notice>(null)
  const [failure, setFailure] = useState('')
  useEffect(() => { api<Profile>('me').then(setProfile).catch(e => setFailure(message(e))) }, [])
  if (failure) return <Loading error={failure} />
  if (!profile) return <Loading />

  const saveProfile = (event: FormEvent) => {
    event.preventDefault()
    api<Profile>('me', 'PATCH', { fullName: profile.fullName, phone: profile.phone, city: profile.city, avatarUrl: profile.avatarUrl })
      .then(p => { setProfile(p); setSaved({ ok: true, text: 'Profil enregistré.' }); onProfile(p.fullName || p.email) })
      .catch(e => setSaved({ ok: false, text: message(e) }))
  }

  return <div className="adm-panels">
    <form className="adm-card adm-panel adm-stack" onSubmit={saveProfile}>
      <h3>Mon profil</h3>
      <p className="adm-muted">Connecté : <b>{profile.email}</b>{profile.isStaff ? ' · Admin' : ''}</p>
      <label style={{display:'grid',gap:6}}><span>Nom complet</span><input value={profile.fullName || ''} onChange={e => setProfile({ ...profile, fullName: e.target.value })} /></label>
      <label style={{display:'grid',gap:6}}><span>Email</span><input type="email" value={profile.email || ''} disabled /></label>
      <label style={{display:'grid',gap:6}}><span>Téléphone</span><input value={profile.phone || ''} onChange={e => setProfile({ ...profile, phone: e.target.value })} /></label>
      <label style={{display:'grid',gap:6}}><span>Ville</span><input value={profile.city || ''} onChange={e => setProfile({ ...profile, city: e.target.value })} /></label>
      <div className="adm-form-actions"><button className="adm-primary">Enregistrer</button><Say notice={saved} /></div>
    </form>
    <section className="adm-card adm-panel adm-stack">
      <h3>Apparence</h3>
      <div className="adm-themes">{([['dark', 'Mode sombre', Moon], ['light', 'Mode clair', Sun]] as const).map(([key, label, Icon]) =>
        <button key={key} type="button" aria-pressed={theme === key} className={`${key} ${theme === key ? 'active' : ''}`} onClick={() => setTheme(key)}><span><Icon size={15} /> {label}</span></button>)}</div>
      <p className="adm-muted">Le changement de mot de passe se fait depuis le compte (API auth).</p>
    </section>
  </div>
}
