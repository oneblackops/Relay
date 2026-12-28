import type { Mail } from '../components/MailList'
import type { Tone } from '../components/ui'
import { keep, read } from '../kept'
import type { PersonId } from './people'

/* Snoozed */
export const columns = ['Later today', 'Tomorrow', 'This week', 'Next week'] as const
export type Column = (typeof columns)[number]
export type Snooze = { id: string; from: PersonId; subject: string; back: string; column: Column }

export const snoozed: Snooze[] = [
  { id: 'z1', from: 'efe', subject: 'Milestone two receipt', back: 'Back at 17:00', column: 'Later today' },
  { id: 'z2', from: 'figma', subject: 'Comment on Hero v4', back: 'Back at 18:30', column: 'Later today' },
  { id: 'z3', from: 'ada', subject: 'VAT number for invoice 2038', back: 'Back Mon, 09:00', column: 'Tomorrow' },
  { id: 'z4', from: 'lagos', subject: 'Paper samples have shipped', back: 'Back Mon, 09:00', column: 'Tomorrow' },
  { id: 'z5', from: 'northbank', subject: 'Onboarding checklist', back: 'Back Mon, 14:00', column: 'Tomorrow' },
  { id: 'z6', from: 'halima', subject: 'Interview prep questions', back: 'Back Wed, 08:00', column: 'This week' },
  { id: 'z7', from: 'marco', subject: 'Runtime update notes', back: 'Back Thu, 10:00', column: 'This week' },
  { id: 'z8', from: 'tolu', subject: 'Studio rota for January', back: 'Back 4 Jan, 09:00', column: 'Next week' },
]

/* Archive */
export const months = ['December 2026', 'November 2026', 'October 2026', 'Earlier'] as const
export type Month = (typeof months)[number]
export const categories = ['Primary', 'Clients and projects', 'Internal team', 'Everything else'] as const
export type Category = (typeof categories)[number]
export type Archived = Mail & { month: Month; category: Category; mb?: number }

const files = { PDF: 'red', DOC: 'blue', ZIP: 'amber', Figma: 'violet' } as const satisfies Record<string, Tone>
const kept = (id: string, section: string, from: PersonId, subject: string, snippet: string, file: keyof typeof files | '', time: string, category: Category, month: Month = 'December 2026', mb = 1): Archived =>
  ({ id, section, from, subject, snippet, tag: file, tone: file ? files[file] : 'neutral', time, category, month, mb })

export const archive: Archived[] = [
  kept('r1', 'This week', 'northbank', 'Signed statement of work', 'Countersigned copy', 'PDF', 'Tue', 'Clients and projects'),
  kept('r2', 'This week', 'calendar', 'Kickoff moved to 6 January', 'Time changed by Jane', '', 'Tue', 'Everything else'),
  kept('r3', '14 to 20 December', 'jane', 'Storyboard sign-off', 'Approved with one note', 'Figma', '18 Dec', 'Clients and projects', 'December 2026', 24),
  kept('r4', '14 to 20 December', 'james', 'Meeting notes', 'Three actions for you', 'DOC', '17 Dec', 'Primary'),
  kept('r5', '14 to 20 December', 'samantha', 'Homepage copy, round two', 'Tracked changes on', 'DOC', '16 Dec', 'Clients and projects'),
  kept('r6', '14 to 20 December', 'lagos', 'Quote for 200 posters', 'Valid for 30 days', 'PDF', '15 Dec', 'Everything else'),
  kept('r7', '7 to 13 December', 'sarah', 'Project proposal', 'Sent to finance', 'PDF', '11 Dec', 'Primary'),
  kept('r8', '7 to 13 December', 'ada', 'Invoice 2038', 'Paid, thank you', 'PDF', '10 Dec', 'Primary'),
  kept('r9', '7 to 13 December', 'kemi', 'Moodboard', '48 images in a folder', 'ZIP', '9 Dec', 'Clients and projects', 'December 2026', 96),
  kept('r10', '7 to 13 December', 'priya', 'Venue options', 'Two shortlisted', '', '8 Dec', 'Internal team'),
  kept('r11', 'November 2026', 'jane', 'Kickoff brief', 'Read this before we meet', 'PDF', '24 Nov', 'Clients and projects', 'November 2026'),
  kept('r12', 'November 2026', 'tolu', 'Studio photos', 'Full set for the website', 'ZIP', '12 Nov', 'Internal team', 'November 2026', 140),
  kept('r13', 'October 2026', 'james', 'Kill fee, agreed', '25% once concepts are approved', 'DOC', '21 Oct', 'Primary', 'October 2026'),
  kept('r14', 'October 2026', 'samantha', 'Homepage copy, round one', 'First pass', 'DOC', '6 Oct', 'Clients and projects', 'October 2026'),
  kept('r15', 'Earlier', 'efe', 'Payment details', 'Account for the first milestone', 'PDF', '3 Sep', 'Primary', 'Earlier'),
]

/* Trash */
export type Trashed = { id: string; from: PersonId; subject: string; note: string; days: number; mb: number }
export const trash: Trashed[] = [
  { id: 't1', from: 'growth', subject: 'Five hooks that convert', note: 'Deleted by your unsubscribe rule', days: 1, mb: 1 },
  { id: 't2', from: 'kemi', subject: 'Old moodboard link', note: 'You deleted this on 30 November', days: 3, mb: 2 },
  { id: 't3', from: 'deal', subject: 'Black Friday is still on', note: 'Deleted by your unsubscribe rule', days: 4, mb: 3 },
  { id: 't4', from: 'calendar', subject: 'Cancelled: weekly check-in', note: 'You deleted this on 8 December', days: 11, mb: 1 },
  { id: 't5', from: 'tolu', subject: 'Office lunch order', note: 'You deleted this on 12 December', days: 15, mb: 1 },
  { id: 't6', from: 'deal', subject: 'Fonts for one dollar', note: 'Deleted by your unsubscribe rule', days: 19, mb: 3 },
  { id: 't7', from: 'figma', subject: 'A file was shared with you', note: 'You deleted this on 19 December', days: 22, mb: 2 },
  { id: 't8', from: 'breakfast', subject: 'What we learned from 9 launches', note: 'You deleted this on 22 December', days: 25, mb: 4 },
  { id: 't9', from: 'growth', subject: 'Your December recap', note: 'Deleted by your unsubscribe rule', days: 28, mb: 3 },
  { id: 't10', from: 'lagos', subject: 'Duplicate: poster proofs', note: 'You deleted this yesterday', days: 29, mb: 14 },
]

type Moved = { id: string; from: PersonId; subject: string; snippet?: string }

/** Files mail in another mailbox and returns the undo. */
export function moveTo(box: 'archive' | 'trash' | 'snoozed', mails: Moved[]) {
  const seeds = { archive, trash, snoozed }
  const before = read<{ id: string }[]>(box, seeds[box])
  const added = mails.map((m) => {
    const base = { id: `${box}-${m.id}`, from: m.from, subject: m.subject }
    if (box === 'trash') return { ...base, note: 'You deleted this today', days: 30, mb: 0 }
    if (box === 'snoozed') return { ...base, back: 'Back Mon, 09:00', column: 'Tomorrow' }
    return { ...base, section: 'This week', snippet: m.snippet ?? '', tag: '', tone: 'neutral', time: 'Today', category: 'Primary', month: 'December 2026' }
  })
  keep(box, [...added, ...before.filter((b) => !added.some((a) => a.id === b.id))])
  return () => keep(box, before)
}
