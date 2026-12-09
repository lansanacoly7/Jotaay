import { Moon, Sun } from 'lucide-react'

type Props = { theme: string; setTheme: (v: string) => void; motion: string; setMotion: (v: string) => void }

export default function Preferences({ theme, setTheme, motion, setMotion }: Props) {
  return <div className="adm-grid-2 even">
    <section className="adm-card adm-panel adm-stack">
      <h3>Apparence</h3>
      <div className="adm-themes">{([['dark', 'Mode sombre', Moon], ['light', 'Mode clair', Sun]] as const).map(([key, label, Icon]) =>
        <button key={key} type="button" aria-pressed={theme === key} className={`${key} ${theme === key ? 'active' : ''}`} onClick={() => setTheme(key)}><i /><span><Icon size={15} /> {label}</span></button>)}</div>
      <label className="adm-switch"><input type="checkbox" checked={motion === 'on'} onChange={e => setMotion(e.target.checked ? 'on' : 'off')} /> Animations</label>
    </section>
  </div>
}
