import { useCallback, useEffect, useState } from 'react'
import { useStore } from '../store'
import { useSettings } from '../settings'
import { person, type PersonId } from '../data/people'
import { activity, categories, insights, ranges, senders, type Range } from '../data/overview'
import { Banner, Bone, BoneRows, CardError } from '../components/Errors'
import { FirstDay } from './FirstDay'
import { Gauge, LineChart } from '../components/charts'
import { Avatar, Badge, Button, Icon, Lane, LaneLegend, Pick, Tag, type LaneData, type Tone } from '../components/ui'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const due: { from: PersonId; subject: string; ago: string; agoClass: string; tag: string; tone: Tone; avatarTone?: Tone; lane: LaneData }[] = [
  { from: 'sarah', subject: 'Re: Project proposal', ago: '2 days ago', agoClass: 'c-red', tag: 'High priority', tone: 'red', lane: [['you', 10], ['them', 16], ['you', 12], ['them', 8], ['you', 9], ['on-them', 45]] },
  { from: 'james', subject: 'Partnership discussion', ago: '4 days ago', agoClass: 'c-amber', tag: 'High priority', tone: 'amber', lane: [['them', 8], ['you', 14], ['them', 10], ['you', 6], ['on-them', 62]] },
  { from: 'studio', subject: 'Design feedback', ago: '7 days ago', agoClass: 'c-faint', tag: 'Low', tone: 'green', avatarTone: 'violet', lane: [['you', 6], ['them', 8], ['you', 5], ['on-them', 81]] },
]

/** Asks for one card again and leaves the rest of the page alone. */
function FailedCard({ title, children, plain, onFixed }: { title: string; children: string; plain?: boolean; onFixed: () => void }) {
  const [trying, setTrying] = useState(false)
  useEffect(() => {
    if (!trying) return
    const t = setTimeout(() => (navigator.onLine ? onFixed() : setTrying(false)), 700)
    return () => clearTimeout(t)
  }, [trying, onFixed])
  return <CardError title={title} plain={plain} retrying={trying} onRetry={() => setTrying(true)}>{children}</CardError>
}

export function Overview() {
  return useStore().preview === 'first-day' ? <FirstDay /> : <Dashboard />
}

function Dashboard() {
  const { go, queue, dueFollowUps, compose, problem, since, fixed, retry, retrying } = useStore()
  const { name } = useSettings()
  const slow = problem === 'slow'
  const offline = problem === 'offline'
  const [failed, setFailed] = useState(problem === 'cardFailed' ? ['activity', 'senders'] : [])
  const fix = useCallback((card: string) => setFailed((all) => all.filter((c) => c !== card)), [])
  const fixActivity = useCallback(() => fix('activity'), [fix])
  const fixSenders = useCallback(() => fix('senders'), [fix])
  const [range, setRange] = useState<Range>('This week')
  const [senderRange, setSenderRange] = useState<Range>('This week')
  const [catRange, setCatRange] = useState<Range>('This week')

  const stats = [
    { label: 'Unread', value: '36', icon: 'dn', change: '8.2%', note: 'fewer than last week', good: true, to: 'smart-inbox' },
    { label: 'Needs reply', value: String(queue.length), icon: 'up', change: '20%', note: 'more than last week', good: false, to: 'needs-reply' },
    { label: 'Due follow-ups', value: String(dueFollowUps), icon: 'dn', change: '20%', note: 'fewer than last week', good: true, to: 'follow-ups' },
    { label: 'Average response time', value: '4h 32m', icon: 'dn', change: '16.8%', note: 'faster than last week', good: true, to: 'insights' },
  ] as const

  return (
    <div className="content overview">
      {slow ? <Banner kind="slow" title="Still loading">Your connection is slow. Waiting emails load first.</Banner>
        : offline ? <Banner kind="offline" title="You’re offline" onRetry={retry} retrying={retrying}>Showing your email from {since}. Replies you write will send when you reconnect.</Banner>
        : fixed ? <Banner kind="fixed" title="You’re back">Everything on this page is up to date.</Banner>
        : (
          <div className="intro">
            <div className="grow">
              <h2 className="t-title">Welcome back {String(name).split(' ')[0]}</h2>
              <p className="c-soft" style={{ marginTop: 2 }}>Here's what's happening in your inbox today.</p>
            </div>
          </div>
        )}

      <div className="stats panel">
        {stats.map((s) => (
          <button key={s.label} type="button" onClick={() => go(s.to)}>
            <span className="t-small c-soft">{s.label}</span>
            {slow && s.to !== 'needs-reply' ? <Bone w={64} h={24} /> : <span className="t-figure">{s.value}</span>}
            {slow ? <Bone w={s.to === 'needs-reply' ? 120 : 130} h={12} light={s.to !== 'needs-reply'} /> : <span className="row t-small" style={{ gap: 5 }}>
              <span className={`row ${s.good ? 'c-green' : 'c-red'}`} style={{ gap: 5 }}><Icon name={s.icon} size={14} />{s.change}</span>
              <span className="c-faint">{s.note}</span>
            </span>}
          </button>
        ))}
      </div>

      <div className="ov-grid fill">
        <section className="card ov-activity">
          <div className="card-head">
            <h2 className="t-heading grow">Inbox activity</h2>
            <Pick label="Period for inbox activity" options={ranges} value={range} onChange={setRange} />
          </div>
          {slow ? <Bone w="100%" h={208} light r={12} />
            : failed.includes('activity') ? <FailedCard title="Couldn’t load inbox activity" onFixed={fixActivity}>Everything else on this page is up to date.</FailedCard>
            : <LineChart series={activity[range]} labels={days} names={dayNames} max={300} start={4} />}
        </section>

        <section className="card ov-health">
          <div className="card-head"><h2 className="t-heading">Inbox health</h2></div>
          {slow ? <div className="bone-gauge" aria-hidden><Bone w={200} h={100} light /><Bone w="100%" h={12} light /><Bone w={200} h={12} light /></div> : <><Gauge score={67} />
          <dl className="t-small">
            <div><dt>Response time</dt><dd className="c-green">Strong</dd></div>
            <div><dt>Reply backlog</dt><dd className="c-amber">Needs work</dd></div>
            <div><dt>Newsletter load</dt><dd className="c-red">High</dd></div>
          </dl></>}
        </section>

        <section className="card ov-due">
          <div className="card-head">
            <h2 className="t-heading grow">Due follow-ups</h2>
            <button type="button" className="link t-small" onClick={() => go('follow-ups')}>View all</button>
          </div>
          {slow ? <BoneRows /> : <><ul>
            {due.map((d, i) => (
              <li key={d.from}>
                <div className="row" style={{ gap: 10 }}>
                  <Avatar id={d.from} tone={d.avatarTone} />
                  <div className="grow"><p className="t-strong">{person(d.from).name}</p><p className="t-small c-soft cut">{d.subject}</p></div>
                  <div className="stack" style={{ alignItems: 'flex-end', gap: 3 }}><span className={`t-small ${d.agoClass}`}>{d.ago}</span><Tag tone={d.tone}>{d.tag}</Tag></div>
                </div>
                <Lane data={d.lane} index={i} />
              </li>
            ))}
          </ul>
          <div className="push"><LaneLegend waiting="on-them" /></div></>}
        </section>

        <section className="card ov-senders">
          <div className="card-head">
            <h2 className="t-heading grow">Top senders</h2>
            <Pick label="Period for top senders" options={ranges} value={senderRange} onChange={setSenderRange} />
          </div>
          {slow ? <BoneRows /> : failed.includes('senders') ? <FailedCard plain title="Couldn’t load top senders" onFixed={fixSenders}>Try again, or check back later.</FailedCard> : senders[senderRange].map(([id, n]) => (
            <button key={id} type="button" className="row" style={{ gap: 10 }} title={`Write to ${person(id).name}`} onClick={() => compose({ to: [id] })}>
              <Avatar id={id} size={30} />
              <span className="grow"><span className="t-strong" style={{ display: 'block' }}>{person(id).name}</span><span className="t-caption c-faint cut" style={{ display: 'block' }}>{person(id).email}</span></span>
              <span className="t-strong">{n}</span>
            </button>
          ))}
        </section>

        <section className="card ov-cats">
          <div className="card-head">
            <h2 className="t-heading grow">Email categories</h2>
            <Pick label="Period for email categories" options={ranges} value={catRange} onChange={setCatRange} />
          </div>
          {slow ? <div className="bone-list" aria-hidden>{[300, 260, 220, 180].map((w) => <Bone key={w} w={w} />)}</div> : <><div className="share" aria-hidden>
            {categories[catRange].map((c) => <span key={c.name} style={{ flexGrow: c.share, background: c.color }} />)}
          </div>
          <ul className="t-caption">
            {categories[catRange].map((c) => (
              <li key={c.name} className="row"><i className="dot8" style={{ background: c.color }} /><span className="grow c-soft">{c.name}</span>{c.count}<span className="c-faint" style={{ width: 30, textAlign: 'right' }}>{c.share}%</span></li>
            ))}
          </ul></>}
        </section>

        <section className="card ov-ai">
          <div className="card-head"><h2 className="t-heading">AI insights</h2><Tag tone="blue">Beta</Tag></div>
          {slow ? <BoneRows square /> : offline ? <CardError icon="wifi-off" title="Insights need a connection">They’ll be back when you are online.</CardError> : <><ul>
            {insights.map((n) => (
              <li key={n.text}>
                <button type="button" className="t-small" onClick={() => go(n.to)}><Badge tone={n.tone} icon={n.icon} /><span className="grow">{n.text}</span><Icon name="right" size={14} className="c-faint" /></button>
              </li>
            ))}
          </ul>
          <div className="push"><Button onClick={() => go('insights')}>View all insights</Button></div></>}
        </section>
      </div>
    </div>
  )
}
