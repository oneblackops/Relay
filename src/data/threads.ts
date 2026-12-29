import type { LaneData } from '../components/ui'
import { person, type PersonId } from './people'

export type Message = { from: PersonId | 'you'; at: string; body: string[] }
export type Draft = { title: string; versions: string[] }
export type Group = 'Your turn' | 'Waiting on them' | 'Good to know'

export type Thread = {
  id: string
  from: PersonId
  group: Group
  time: string
  subject: string
  snippet: string
  category: string
  /** Messages in the conversation, including older ones not loaded here. */
  total: number
  state: string
  lane?: LaneData
  messages: Message[]
  file?: { name: string; size: string }
  tasks?: { text: string; done: boolean }[]
  drafts?: Draft[]
}

export const threads: Thread[] = [
  {
    id: 'spring', from: 'jane', group: 'Your turn', time: '09:12',
    subject: 'Spring campaign timeline', snippet: 'Can you confirm the dates by Tuesday?',
    category: 'Clients and projects', total: 4, state: 'With you for 2 hours',
    lane: [['them', 14], ['you', 18], ['them', 12], ['you', 10], ['them', 16], ['on-you', 30]],
    messages: [
      { from: 'you', at: 'Friday, 16:20', body: ['Drafts are ready. I can share the full set on Monday if the dates hold.'] },
      { from: 'jane', at: 'Today, 09:12', body: [
        'Morning Joshua,',
        'The team loved the storyboard. Two things before we lock the plan: can you confirm the launch dates by Tuesday, and will the Rive files be ready for the web team in the same week?',
        'We have moved the kickoff to 6 January so everyone is back.',
        'Jane',
      ] },
    ],
    file: { name: 'Campaign timeline v2.pdf', size: '1.2 MB' },
    tasks: [
      { text: 'Confirm launch dates by Tuesday', done: false },
      { text: 'Say when the Rive files land', done: false },
      { text: 'Share the storyboard', done: true },
    ],
    drafts: [
      { title: 'Confirm both', versions: [
        'Hi Jane, the dates work for me. The Rive files will be with your web team in the same week.',
        'Hi Jane, both confirmed. The launch dates are fine and the Rive files will land that same week.',
      ] },
      { title: 'Ask for more time', versions: ['Hi Jane, the launch dates work. Could we move the Rive handoff to the following Monday?'] },
    ],
  },
  {
    id: 'contract', from: 'james', group: 'Your turn', time: 'Thu',
    subject: 'Contract redlines', snippet: 'Two clauses still need your call.',
    category: 'Clients and projects', total: 5, state: 'With you for 3 days',
    lane: [['them', 10], ['you', 12], ['them', 10], ['you', 8], ['them', 9], ['on-you', 51]],
    messages: [{ from: 'james', at: 'Thursday, 15:02', body: ['Two clauses still need your call: the kill fee in 4.2 and usage rights after year one. Happy with either wording, just tell me which.', 'James'] }],
    file: { name: 'Contract redlines.docx', size: '84 KB' },
    tasks: [{ text: 'Pick a wording for clause 4.2', done: false }, { text: 'Pick a wording for clause 7.1', done: false }],
    drafts: [{ title: 'Choose option B', versions: ['Hi James, let’s go with option B for 4.2. For 7.1, usage can roll over after year one as long as it stays on the web.'] }],
  },
  {
    id: 'homepage', from: 'samantha', group: 'Your turn', time: 'Sat',
    subject: 'Homepage copy, round three', snippet: 'I left comments on the hero section.',
    category: 'Clients and projects', total: 7, state: 'With you for 1 day',
    lane: [['you', 8], ['them', 12], ['you', 14], ['them', 18], ['you', 12], ['them', 9], ['on-you', 27]],
    messages: [{ from: 'samantha', at: 'Saturday, 11:40', body: ['I left comments on the hero section and the pricing table. The headline is close. Can we try one that names the customer?', 'Samantha'] }],
    tasks: [{ text: 'Try a headline that names the customer', done: false }],
    drafts: [{ title: 'Promise a new round', versions: ['Hi Samantha, thanks for the comments. I will send two headlines that name the customer on Monday.'] }],
  },
  {
    id: 'invoice', from: 'ada', group: 'Your turn', time: 'Fri',
    subject: 'Invoice 2041', snippet: 'Could you approve this before Monday?',
    category: 'Primary', total: 4, state: 'With you for 2 days',
    lane: [['them', 18], ['you', 10], ['them', 12], ['on-you', 60]],
    messages: [{ from: 'ada', at: 'Friday, 08:15', body: ['Could you approve this before Monday? It covers the second half of the poster series.', 'Ada'] }],
    file: { name: 'Invoice 2041.pdf', size: '96 KB' },
    tasks: [{ text: 'Approve invoice 2041 before Monday', done: false }],
    drafts: [{ title: 'Approve it', versions: ['Hi Ada, approved. Payment will go out on Monday.'] }],
  },
  {
    id: 'proposal', from: 'sarah', group: 'Waiting on them', time: 'Fri',
    subject: 'Re: Project proposal', snippet: 'You asked about the revised budget.',
    category: 'Internal team', total: 6, state: 'With Sarah for 2 days',
    lane: [['you', 10], ['them', 16], ['you', 12], ['them', 8], ['you', 9], ['on-them', 45]],
    messages: [{ from: 'you', at: 'Friday, 10:05', body: ['Has finance come back on the revised budget? I am holding the January slot for this.'] }],
    drafts: [{ title: 'Nudge', versions: ['Hi Sarah, has finance come back on the revised budget? I can hold the January slot until Wednesday.'] }],
  },
  {
    id: 'feedback', from: 'studio', group: 'Waiting on them', time: '20 Dec',
    subject: 'Design feedback', snippet: 'You sent three rounds of notes.',
    category: 'Clients and projects', total: 4, state: 'With Studio Nine for 7 days',
    lane: [['you', 6], ['them', 8], ['you', 5], ['on-them', 81]],
    messages: [{ from: 'you', at: '20 December, 17:30', body: ['Round three notes are attached. The main point is still the type scale on mobile.'] }],
    drafts: [{ title: 'Nudge', versions: ['Hi team, checking in on the design feedback. Is there anything you need from me to move round four along?'] }],
  },
  {
    id: 'activity', from: 'figma', group: 'Good to know', time: '07:30',
    subject: 'Weekly file activity', snippet: '6 files changed in your team.',
    category: 'Automations', total: 1, state: 'No reply needed',
    messages: [{ from: 'figma', at: 'Today, 07:30', body: ['6 files changed in your team this week.'] }],
  },
  {
    id: 'closed', from: 'tolu', group: 'Good to know', time: 'Sat',
    subject: 'Studio closed until 4 January', snippet: 'No reply needed.',
    category: 'Internal team', total: 1, state: 'No reply needed',
    messages: [{ from: 'tolu', at: 'Saturday, 09:00', body: ['The studio is closed until 4 January. Enjoy the break, talk in the new year.', 'Tolu'] }],
  },
]

/** The thread after you answer it: the last turn ends and theirs begins. */
export const replied = (all: Thread[], id: string, text: string) => all.map((t): Thread => t.id !== id ? t : {
  ...t, group: 'Waiting on them', time: 'Now', snippet: text, state: `With ${person(t.from).name.split(' ')[0]} since just now`, total: t.total + 1,
  lane: t.lane && [...t.lane.slice(0, -1), ['you', t.lane.at(-1)![1] - 8], ['on-them', 8]],
  messages: [...t.messages, { from: 'you', at: 'Just now', body: text.split(/\n+/) }],
})
