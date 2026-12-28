import type { Series } from '../components/charts'
import type { IconName, Tone } from '../components/ui'
import type { Route } from '../store'

export const ranges = ['This week', 'Last week'] as const
export type Range = (typeof ranges)[number]

const line = (received: number[], sent: number[], replied: number[], archived: number[]): Series[] => [
  { name: 'Received', color: 'var(--blue)', text: 'var(--blue)', values: received, area: true },
  { name: 'Sent', color: 'var(--violet)', text: 'var(--violet)', values: sent },
  { name: 'Replied', color: 'var(--pink)', text: 'var(--pink)', values: replied },
  { name: 'Archived', color: 'var(--green)', text: 'var(--green-text)', values: archived },
]

export const activity: Record<Range, Series[]> = {
  'This week': line([138, 150, 130, 166, 260, 220, 215], [94, 82, 94, 78, 122, 158, 131], [42, 61, 42, 41, 65, 51, 92], [4, 2, 20, 24, 10, 24, 56]),
  'Last week': line([152, 171, 164, 190, 214, 96, 82], [88, 101, 90, 112, 104, 40, 35], [50, 58, 47, 66, 71, 22, 18], [12, 9, 26, 18, 31, 8, 5]),
}

export const senders = {
  'This week': [['jane', 56], ['james', 48], ['samantha', 26]],
  'Last week': [['samantha', 41], ['jane', 38], ['ada', 22]],
} as const

export type Category = { name: string; count: number; share: number; color: string }
const colors = ['var(--blue)', 'var(--violet)', 'var(--pink)', 'var(--yellow)', 'var(--green)', 'var(--track)']
const names = ['Primary', 'Clients and projects', 'Internal team', 'Automations', 'Subscriptions', 'Low priority']
const split = (counts: number[], shares: number[]): Category[] => names.map((name, i) => ({ name, count: counts[i], share: shares[i], color: colors[i] }))

export const categories: Record<Range, Category[]> = {
  'This week': split([539, 231, 192, 126, 102, 89], [42, 18, 15, 10, 8, 7]),
  'Last week': split([428, 246, 171, 118, 72, 34], [40, 23, 16, 11, 7, 3]),
}

export const insights: { tone: Tone; icon: IconName; text: string; to: Route }[] = [
  { tone: 'violet', icon: 'reply', text: '6 conversations are waiting for your response', to: 'needs-reply' },
  { tone: 'amber', icon: 'mail-open', text: '3 emails have waited more than 2 days', to: 'needs-reply' },
  { tone: 'green', icon: 'newspaper', text: 'You received 42% more newsletters this week', to: 'newsletter' },
  { tone: 'blue', icon: 'clock', text: 'You reply in 4h 32m on average. Great job!', to: 'insights' },
]
