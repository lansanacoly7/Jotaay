import { useEffect, useState, type FormEvent } from 'react'
import { Moon, Sun } from 'lucide-react'
import { api } from './api'
import { Loading, message } from './ui'

type Profile = { username: string; first_name: string; last_name: string; email: string; role: string }
type Notice = { ok: boolean; text: string } | null
type Props = { theme: string; setTheme: (v: string) => void; motion: string; setMotion: (v: string) => void; onProfile: (name: string) => void }

const Say = ({ notice }: { notice: Notice }) => notice && <span role="status" className={notice.ok ? 'adm-ok' : 'adm-error'}>{notice.text}</span>
const empty = { current: '', new: '', confirm: '' }

export default function Preferences({ theme, setTheme, motion, setMotion, onProfile }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [saved, setSaved] = useState<Notice>(null)
  const [passwords, setPasswords] = useState(empty)
  const [changed, setChanged] = useState<Notice>(null)
  const [failure, setFailure] = useState('')
  useEffect(() => { api<Profile>('profile/').then(setProfile).catch(e => setFailure(message(e))) }, [])
  if (!profile) return <Loading error={failure} />

  const saveProfile = (event: FormEvent) => {
    event.preventDefault()
    api<Profile>('profile/', 'POST', profile)
      .then(p => { setProfile(p); setSaved({ ok: true, text: 'Profil enregistré.' }); onProfile(`${p.first_name} ${p.last_name}`.trim()) })
      .catch(e => setSaved({ ok: false, text: message(e) }))
  }
  const savePassword = (event: FormEvent) => {
    event.preventDefault()
    if (passwords.new !== passwords.confirm) { setChanged({ ok: false, text: 'Les deux nouveaux mots de passe sont différents.' }); return }
    api('password/', 'POST', passwords)
      .then(() => { setPasswords(empty); setChanged({ ok: true, text: 'Mot de passe modifié.' }) })
      .catch(e => setChanged({ ok: false, text: message(e) }))
  }
  const profileInput = (name: 'first_name' | 'last_name' | 'email', label: string, type = 'text') =>
    <label>{label}<input type={type} maxLength={150} value={profile[name]} onChange={e => setProfile({ ...profile, [name]: e.target.value })} /></label>
  const passwordInput = (name: keyof typeof empty, label: string) =>
    <label>{label}<input type="password" required autoComplete={name === 'current' ? 'current-password' : 'new-password'} value={passwords[name]} onChange={e => setPasswords({ ...passwords, [name]: e.target.value })} /></label>

  return <div className="adm-grid-2 even">
    <form className="adm-card adm-panel adm-stack" onSubmit={saveProfile}>
      <h3>Mon profil</h3>
      <p className="adm-muted">Identifiant : <b>{profile.username}</b> · Rôle : <b>{profile.role}</b></p>
      {profileInput('first_name', 'Prénom')}{profileInput('last_name', 'Nom')}{profileInput('email', 'Adresse e-mail', 'email')}
      <div className="adm-form-foot"><button className="adm-primary">Enregistrer</button><Say notice={saved} /></div>
    </form>
    <form className="adm-card adm-panel adm-stack" onSubmit={savePassword}>
      <h3>Mot de passe</h3>
      <p className="adm-muted">8 caractères minimum, ni trop courant ni entièrement numérique.</p>
      {passwordInput('current', 'Mot de passe actuel')}{passwordInput('new', 'Nouveau mot de passe')}{passwordInput('confirm', 'Confirmer le nouveau mot de passe')}
      <div className="adm-form-foot"><button className="adm-primary">Modifier</button><Say notice={changed} /></div>
    </form>
    <section className="adm-card adm-panel adm-stack">
      <h3>Apparence</h3>
      <div className="adm-themes">{([['dark', 'Mode sombre', Moon], ['light', 'Mode clair', Sun]] as const).map(([key, label, Icon]) =>
        <button key={key} type="button" aria-pressed={theme === key} className={`${key} ${theme === key ? 'active' : ''}`} onClick={() => setTheme(key)}><i /><span><Icon size={15} /> {label}</span></button>)}</div>
      <label className="adm-switch"><input type="checkbox" checked={motion === 'on'} onChange={e => setMotion(e.target.checked ? 'on' : 'off')} /> Animations</label>
    </section>
  </div>
}
