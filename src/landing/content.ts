import type { LaneData, Tone } from '../components/ui'
import type { PersonId } from '../data/people'

export const providers = ['Gmail', 'Outlook', 'iCloud Mail', 'Yahoo Mail', 'Any IMAP inbox']

export const steps: { by: string; tone: Tone; color: string; low?: boolean; title: string; text: string }[] = [
  { by: 'You', tone: 'blue', color: 'var(--blue)', title: 'You send a quote', text: 'Relay starts watching the thread.' },
  { by: 'Them', tone: 'neutral', color: 'var(--track)', low: true, title: 'They ask a question', text: 'The baton lands with you.' },
  { by: 'Your turn', tone: 'paper', color: 'var(--yellow)', title: 'It waits on you', text: 'The longer it waits, the higher it climbs.' },
  { by: 'You', tone: 'blue', color: 'var(--blue)', title: 'You answer', text: 'Off your list, and onto theirs.' },
]

export const waits: { from: PersonId; wait: string; lane: LaneData }[] = [
  { from: 'james', wait: '3 days', lane: [['them', 9], ['you', 11.5], ['them', 9.5], ['you', 8], ['them', 9], ['on-you', 53]] },
  { from: 'ada', wait: '2 days', lane: [['them', 20], ['you', 11], ['them', 13.5], ['on-you', 55.5]] },
  { from: 'priya', wait: '2 days', lane: [['them', 9.5], ['you', 15.5], ['them', 14], ['you', 9.5], ['them', 8], ['on-you', 43.5]] },
]

export const phone: { from: PersonId; subject: string; wait: string; tone: Tone }[] = [
  { from: 'james', subject: 'Contract redlines', wait: '3 days', tone: 'red' },
  { from: 'ada', subject: 'Invoice 2041', wait: '2 days', tone: 'red' },
  { from: 'priya', subject: 'January demo', wait: '2 days', tone: 'red' },
  { from: 'samantha', subject: 'Homepage copy', wait: '1 day', tone: 'amber' },
  { from: 'jane', subject: 'Campaign dates', wait: '2 hours', tone: 'neutral' },
]

/** Written for the concept, and the page says so. */
export const quotes: { from: PersonId; role: string; about: string; text: string }[] = [
  { from: 'lucia', role: 'Freelance illustrator', about: 'Longest wait first', text: 'I used to scroll my inbox at night to check who I’d forgotten. Now the longest wait is at the top. I answer it and close the laptop.' },
  { from: 'samuel', role: 'Runs a small architecture studio', about: 'Nudges', text: 'Chasing a late reply always felt rude. The nudge is short, polite and already written. I change a word and send it.' },
  { from: 'theo', role: 'Web developer', about: 'The relay lane', text: 'I can see the whole back and forth in one line. When a client says they’re waiting on me, I know if it’s true.' },
]

/** Yearly is ten months' price over twelve, which is what "2 months free" means. */
export const plans: { name: string; about: string; monthly: number; yearly: number; unit: string; act: string; best?: boolean; has: string[] }[] = [
  { name: 'Free', about: 'For one quiet inbox.', monthly: 0, yearly: 0, unit: 'forever', act: 'Start free', has: ['1 inbox', 'Your turn and Follow ups', '5 AI drafts a week'] },
  { name: 'Solo', about: 'For freelancers with several clients.', monthly: 12, yearly: 10, unit: 'a month', act: 'Try Solo for 14 days', best: true, has: ['3 inboxes', 'Unlimited drafts and nudges', 'Newsletter digest', 'Insights and reply goals'] },
  { name: 'Team', about: 'For small teams that share clients.', monthly: 18, yearly: 15, unit: 'a person, a month', act: 'Try Team for 14 days', has: ['Everything in Solo', 'Shared inboxes', 'See who is replying', 'Help within one working day'] },
]

export const questions: [string, string][] = [
  ['Does Relay read my email?', 'Its AI reads messages to sort them and suggest replies. You choose which accounts it can see, and you can turn AI off.'],
  ['Will it send anything without asking me?', 'No. Relay writes drafts and nudges, and nothing leaves until you press send.'],
  ['Do I need a new email address?', 'No. Connect the address you already use. Relay works with Gmail, Outlook, iCloud Mail, Yahoo Mail and any IMAP inbox.'],
  ['How does it know it is my turn?', 'It reads the last message in each thread. If someone asked you something and you have not answered, it is your turn.'],
  ['Can I cancel whenever I want?', 'Yes. Cancel any time, and your email stays in your own account.'],
  ['Does it work on my phone?', 'Yes, in your phone’s browser. There is no app to install.'],
]
