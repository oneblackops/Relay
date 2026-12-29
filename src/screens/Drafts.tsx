import { keep, read } from '../kept'
import { useStore } from '../store'
import { person } from '../data/people'
import { resume, type Draft } from '../data/drafts'
import { sent, sentMail } from '../data/sent'
import { Empty } from '../components/Empty'
import { Button, Icon, IconButton, Tag } from '../components/ui'

export function Drafts() {
  const { drafts, setDrafts, compose, toast, failed, problem, preview } = useStore()
  const finish = (d: Draft) => compose(resume(d))

  const drop = (d: Draft, text: string, undo?: () => void) => {
    setDrafts(drafts.filter((x) => x.id !== d.id))
    toast(text, () => { setDrafts(drafts); undo?.() })
  }
  const send = (d: Draft) => {
    if (problem === 'offline') { failed(`Couldn’t send to ${person(d.to!).name}. The draft is still here`, () => finish(d)); return }
    const before = read('sent', sent)
    keep('sent', [sentMail(`sent-${d.id}`, 'Today', d.to!, d.subject, d.body, 'Not opened', 'Now'), ...before])
    drop(d, `Sent to ${person(d.to!).name}`, () => keep('sent', before))
  }

  if (!drafts.length || preview === 'empty') {
    return (
      <div className="content">
        <Empty level="h1" name="drafts" title="No unfinished drafts" actions={<><Button kind="primary" icon="file-pen" onClick={() => compose()}>Write an email</Button><Button icon="sparkles" onClick={() => compose({ assistant: true })}>Write with AI</Button></>}>
          Relay saves as you type. If you stop halfway, the email waits for you here.
        </Empty>
      </div>
    )
  }

  return (
    <div className="content">
      <div className="intro">
        <div className="grow"><h1 className="t-title">{drafts.length} unfinished {drafts.length === 1 ? 'draft' : 'drafts'}</h1><p>Relay shows what each one still needs before it can go.</p></div>
        <Button icon="sparkles" onClick={() => compose({ assistant: true })}>Write with AI</Button>
      </div>
      <div className="drafts fill">
        {drafts.map((d, i) => (
          <article key={d.id} className="card" style={{ gap: 12 }}>
            <div className="row"><span className="grow cut t-small c-soft">To {d.to ? person(d.to).name : 'no one yet'}</span><span className="t-caption c-faint">{d.when}</span></div>
            <h2 className="t-title">{d.subject}</h2>
            <p className="t-reading c-soft grow excerpt">{d.body}</p>
            <div><Tag tone={d.tone}>{d.needs}</Tag></div>
            <div className="row draft-foot">
              <Button kind={i === 0 && d.action === 'Send' ? 'primary' : 'secondary'} icon={d.action === 'Send' ? 'send' : d.action === 'Finish' ? 'file-pen' : 'clip'} onClick={() => (d.action === 'Send' ? send(d) : finish(d))}>{d.action}</Button>
              <span className="grow" />
              <IconButton icon="trash" label={`Delete draft: ${d.subject}`} onClick={() => drop(d, 'Draft deleted')} />
            </div>
          </article>
        ))}
        <button type="button" className="new-draft" onClick={() => compose()}>
          <Icon name="plus" size={22} className="c-soft" />
          <span className="t-heading">Start a new draft</span>
          <span className="t-small c-soft">Or tell Relay what you want to say and it will write the first version.</span>
        </button>
      </div>
    </div>
  )
}
