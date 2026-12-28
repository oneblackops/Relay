import type { PersonId } from './people'
import { categories, type Category } from './overview'

export const spans = ['Week', 'Month', 'Quarter'] as const
export type Span = (typeof spans)[number]

export type Bar = { label: string; name: string; now: number; before: number }
type Report = {
  about: string
  bars: Bar[]
  title: string
  now: string
  before: string
  average: string
  faster: string
  note: string
  peak: string
  /** One row per weekday, one digit per hour from 7:00 to 18:00, 0 (quiet) to 8 (busiest). */
  heat: string[]
  /** Emails that the busiest cell stands for. */
  busiest: number
  categories: Category[]
  /** Minutes to reply, fastest first. */
  people: (readonly [PersonId, number])[]
  mean: number
}

export const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const hours = Array.from({ length: 12 }, (_, i) => `${i + 7}:00`)

const bars = (names: string[], now: number[], before: number[], cut = 3): Bar[] =>
  names.map((name, i) => ({ name, label: name.slice(0, cut), now: now[i], before: before[i] }))

const mix = (counts: number[]) => {
  const all = counts.reduce((a, b) => a + b)
  return categories['This week'].map((c, i) => ({ ...c, count: counts[i], share: Math.round((counts[i] / all) * 100) }))
}

/** Hours are decimal: 5.68 is 5h 41m. */
export const reports: Record<Span, Report> = {
  Week: {
    about: 'How your week of email went, and what to change next week.',
    title: 'Response time by day', now: 'This week', before: 'Last week',
    bars: bars(weekdays, [4.17, 3.85, 4.37, 5.08, 5.68, 4.83, 3.75], [5, 5.3, 5.35, 5.87, 6, 5.63, 5]),
    average: '4h 32m', faster: '16.8% faster', note: 'Fridays are your slowest day at 5h 41m', peak: 'Friday, 9:00 to 11:00',
    heat: ['025653244310', '026753245320', '015543134310', '026763255420', '138874367631', '013443332211', '013454433222'],
    busiest: 34, categories: categories['This week'],
    people: [['jane', 48], ['samantha', 95], ['priya', 214], ['james', 402], ['ada', 465]], mean: 272,
  },
  Month: {
    about: 'How December went, and what to change in January.',
    title: 'Response time by week', now: 'December', before: 'November',
    bars: bars(['Week 1', 'Week 2', 'Week 3', 'Week 4'], [5.4, 5.1, 5.45, 4.53], [5.7, 5.9, 5.3, 5.6], 6),
    average: '5h 07m', faster: '9.1% faster', note: 'Week 3 was your slowest at 5h 27m', peak: 'Tuesday, 10:00 to 12:00',
    heat: ['024654334310', '137886445421', '015654234320', '026665355420', '026764356421', '012333222110', '001223222110'],
    busiest: 121, categories: mix([2210, 1204, 846, 512, 398, 241]),
    people: [['jane', 62], ['samantha', 118], ['priya', 187], ['ada', 390], ['james', 431]], mean: 307,
  },
  Quarter: {
    about: 'How October to December went, and what to change next quarter.',
    title: 'Response time by month', now: 'This quarter', before: 'Last quarter',
    bars: bars(['October', 'November', 'December'], [5.75, 5.63, 5.12], [5.9, 5.95, 5.8], 9),
    average: '5h 30m', faster: '6.5% faster', note: 'October was your slowest month at 5h 45m', peak: 'Tuesday, 9:00 to 11:00',
    heat: ['025654334310', '138875445421', '026654334320', '026665345420', '026654345321', '011222211100', '001222222110'],
    busiest: 348, categories: mix([6480, 3712, 2590, 1498, 1120, 744]),
    people: [['jane', 71], ['samantha', 132], ['priya', 205], ['james', 398], ['ada', 442]], mean: 330,
  },
}

export const clock = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(Math.round(minutes % 60)).padStart(2, '0')}m`
