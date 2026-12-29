import { useStore } from '../store'
import { useSettings } from '../settings'
import { useKept } from '../kept'
import { Art } from '../components/Empty'
import { Button, Icon } from '../components/ui'

const READ = 412
const TOTAL = 1279

/** Overview while the first import runs: what is happening, two things to do, and what will appear where. */
export function FirstDay() {
  const { go } = useStore()
  const { name } = useSettings()
  const [done, setDone] = useKept<string[]>('setup', ['Connect your inbox'])
  const step = (label: string, act: () => void) => { setDone([...done, label]); act() }
  const steps = [
    { label: 'Connect your inbox' },
    { label: 'Pick your key people', act: 'Choose', run: () => go('important') },
    { label: 'Set a reply goal', act: 'Set goal', run: () => go('settings') },
  ]
  const next = steps.find((s) => !done.includes(s.label))

  return (
    <div className="content overview">
      <div className="intro">
        <div className="grow"><h2 className="t-title">Welcome, {String(name).split(' ')[0]}</h2><p className="c-soft">Relay is sorting your email. You can start now, and the rest fills in as it goes.</p></div>
      </div>
      <div className="first-day">
        <section className="card">
          <h2 className="t-heading">Reading your last 30 days</h2>
          <p className="row" style={{ gap: 8, alignItems: 'baseline' }}><span className="big-count">{READ}</span><span className="c-soft">of {TOTAL.toLocaleString('en')} emails</span></p>
          <div className="bar is-tall" role="progressbar" aria-label="Emails read" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={READ}><span style={{ width: `${(READ / TOTAL) * 100}%` }} /></div>
          <p className="t-small c-soft">About 4 minutes left. You can close this tab and come back.</p>
        </section>
        <section className="card">
          <h2 className="t-heading">Set up Relay</h2>
          <ul className="setup">
            {steps.map((s) => {
              const ok = done.includes(s.label)
              return (
                <li key={s.label} className={ok ? 'is-done' : ''}>
                  <span className="step">{ok && <Icon name="check" size={12} />}</span>
                  <span className="grow">{s.label}{ok && <span className="sr">, done</span>}</span>
                  {!ok && s.run && <Button kind={s === next ? 'primary' : 'secondary'} onClick={() => step(s.label, s.run)}>{s.act}</Button>}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
      <div className="later fill">
        <section className="is-big"><Art name="needs-reply" /><h2 className="t-heading">Needs reply</h2><p className="t-small c-soft">People waiting on you appear here first.</p></section>
        <section className="is-big"><Art name="follow-ups" /><h2 className="t-heading">Due follow-ups</h2><p className="t-small c-soft">Shows when someone hasn’t answered you for 3 days.</p></section>
        <section><h2 className="t-heading">Inbox activity</h2><p className="t-small c-soft">Needs one full day of email.</p></section>
        <section><h2 className="t-heading">Inbox health</h2><p className="t-small c-soft">Your first score arrives after 7 days.</p></section>
        <section><h2 className="t-heading">AI insights</h2><p className="t-small c-soft">Starts once your import is done.</p></section>
      </div>
    </div>
  )
}
