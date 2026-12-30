import { useEffect, useState, type FormEvent } from 'react'
import { useStore } from '../store'
import type { Theme } from '../theme'
import { addressProblem } from '../data/people'
import { FieldError } from '../components/Errors'
import { useKept } from '../kept'
import { rows, saveSettings, sections, useSettings, type Row, type Values } from '../settings'
import { Button, Icon, Segments, Toggle } from '../components/ui'

const themes: Theme[] = ['Light', 'Dark', 'Auto']

const problem = (r: Row, v: string | boolean) => {
  if (r.kind !== 'text') return
  if (!String(v).trim()) return `Enter ${r.type === 'email' ? 'an email address' : 'a name'}`
  const wrong = r.type === 'email' && addressProblem(String(v).trim())
  if (wrong) return wrong === 'ending' ? 'Add the ending, such as .com' : 'Use an address like name@example.com'
}

export function Settings() {
  const { theme, setTheme, rowHeight, setRowHeight, toast, problem: trouble } = useStore()
  const saved = useSettings()
  const [edits, setEdits] = useKept<Values>('settings-edits', {})
  const [name, setName] = useKept('settings-section', 'General')
  const [tried, setTried] = useState(false)
  /** Fields you have left. They are checked then, not while you type. */
  const [visited, setVisited] = useState<string[]>([])
  // The preview starts with a half-typed address that was not saved.
  useEffect(() => { if (trouble === 'fieldError') { setEdits({ email: 'joshuabest@coolmail' }); setName('General'); setTried(true) } }, [trouble])
  const section = sections.find((s) => s.name === name) ?? sections[0]
  const changed = rows.filter((r) => r.key in edits && edits[r.key] !== saved[r.key])
  const wrongs = changed.filter((r) => problem(r, edits[r.key]))
  const wrong = wrongs.at(0)

  const set = (key: string, value: string | boolean) => setEdits({ ...edits, [key]: value })
  const save = (e: FormEvent) => {
    e.preventDefault()
    if (wrong) {
      setTried(true)
      setName(sections.find((s) => s.groups.some((g) => g.rows.includes(wrong)))!.name)
      return
    }
    saveSettings({ ...saved, ...edits })
    setEdits({})
    setTried(false)
    setVisited([])
    toast('Changes saved', () => saveSettings(saved))
  }
  // Only when saving fails. After that, fixing one field must not pull focus to the next.
  useEffect(() => { if (tried && wrong) document.getElementById(`set-${wrong.key}`)?.focus() }, [tried, name])

  return (
    <div className="content flush settings">
      <nav aria-label="Settings sections">
        {sections.map((s) => <button key={s.name} type="button" aria-current={s === section ? 'page' : undefined} onClick={() => setName(s.name)}>{s.name}</button>)}
      </nav>
      <form className="grow" onSubmit={save} noValidate>
        <div className="set-body" key={section.name}>
          {section.groups.map((g) => (
            <section key={g.title}>
              <h2 className="t-title">{g.title}</h2>
              {g.rows.map((r) => {
                const value = edits[r.key] ?? saved[r.key]
                const id = `set-${r.key}`
                const error = tried || visited.includes(r.key) ? problem(r, value) : undefined
                return (
                  <div key={r.key} className="setting">
                    <div className="grow">
                      <label className="t-strong" htmlFor={id}>{r.label}</label>
                      <p id={`${id}-about`} className="t-small c-soft">{r.about}</p>
                    </div>
                    {r.kind === 'toggle' && <Toggle label={r.label} on={value as boolean} onChange={() => set(r.key, !value)} />}
                    {r.kind === 'text' && (
                      <div className="control-stack">
                        <input id={id} className="control" type={r.type ?? 'text'} autoComplete="off" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : `${id}-about`} value={value as string}
                          onChange={(e) => set(r.key, e.target.value)} onBlur={() => r.key in edits && setVisited([...visited, r.key])} />
                        {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
                      </div>
                    )}
                    {r.kind === 'pick' && (
                      <span className="control">
                        <select id={id} aria-describedby={`${id}-about`} value={value as string} onChange={(e) => set(r.key, e.target.value)}>{r.options.map((o) => <option key={o}>{o}</option>)}</select>
                        <Icon name="down" className="c-soft" />
                      </span>
                    )}
                  </div>
                )
              })}
            </section>
          ))}
          {section.name === 'General' && (
            <section>
              <h2 className="t-title">Look</h2>
              <div className="setting">
                <div className="grow"><p className="t-strong">Theme</p><p className="t-small c-soft">Auto follows your device. Pick Light or Dark to keep one.</p></div>
                <div className="themes" role="group" aria-label="Theme">
                  {themes.map((t) => (
                    <button key={t} type="button" aria-pressed={t === theme} className={`theme-${t.toLowerCase()}`} onClick={() => setTheme(t)}>
                      <span><i /><i /><i /></span><span className="t-caption">{t}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="setting">
                <div className="grow"><p className="t-strong">Row height</p><p className="t-small c-soft">Comfortable shows a preview line.</p></div>
                <Segments label="Row height" options={['Compact', 'Comfortable'] as const} value={rowHeight} onChange={setRowHeight} />
              </div>
            </section>
          )}
        </div>
        {changed.length > 0 && (
          <div className="save-bar">
            {tried && wrongs.length ? <Icon name="alert" className="c-red" /> : <i className="dot8" style={{ background: 'var(--yellow)', borderRadius: 4 }} />}
            <span className={`grow ${tried && wrongs.length ? 'c-red' : ''}`} role="status">{tried && wrongs.length ? `Not saved. ${wrongs.length} ${wrongs.length === 1 ? 'field needs' : 'fields need'} fixing.` : changed.length > 1 ? `You changed ${changed.length} settings` : `You changed ${changed[0].said ?? `“${changed[0].label}”`}`}</span>
            <Button onClick={() => { setEdits({}); setTried(false); setVisited([]) }}>Discard</Button>
            <Button kind="primary" type="submit">Save changes</Button>
          </div>
        )}
      </form>
    </div>
  )
}
