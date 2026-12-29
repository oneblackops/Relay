import type { Tone } from '../components/ui'

type Person = {
  name: string
  email: string
  initials: string
  /** Column and row in public/images/portraits.png */
  portrait?: readonly [number, number]
  tone?: Tone
}

export const people = {
  joshua: { name: 'Joshua Egwu', email: 'joshuabest@coolmail.com', initials: 'JO', portrait: [0, 0] },
  jane: { name: 'Jane Doe', email: 'janedoe@sendmail.com', initials: 'JD', portrait: [1, 0] },
  james: { name: 'James Greer', email: 'jamesgreer@innovate.com', initials: 'JG', portrait: [2, 0] },
  sarah: { name: 'Sarah Wu', email: 'sarahwu@company.com', initials: 'SW', portrait: [3, 0] },
  samantha: { name: 'Samantha Brown', email: 'samanthabrown@company.com', initials: 'SB', portrait: [0, 1] },
  ada: { name: 'Ada Obi', email: 'adaobi@sendmail.com', initials: 'AO', portrait: [1, 1] },
  priya: { name: 'Priya Nair', email: 'priyanair@company.com', initials: 'PN', portrait: [2, 1] },
  marco: { name: 'Marco Leone', email: 'marcoleone@sendmail.com', initials: 'ML', portrait: [3, 1] },
  dayo: { name: 'Dayo Ade', email: 'dayoade@sendmail.com', initials: 'DA', portrait: [0, 2] },
  efe: { name: 'Efe Kalu', email: 'efekalu@company.com', initials: 'EK', portrait: [1, 2] },
  halima: { name: 'Halima Osei', email: 'halimaosei@company.com', initials: 'HO', portrait: [2, 2] },
  tolu: { name: 'Tolu Kazeem', email: 'tolukazeem@sendmail.com', initials: 'TK', portrait: [3, 2] },
  kemi: { name: 'Kemi Bello', email: 'kemibello@sendmail.com', initials: 'KB', portrait: [0, 3] },
  lucia: { name: 'Lucía Romero', email: 'lucia@romero.studio', initials: 'LR', portrait: [2, 3] },
  samuel: { name: 'Samuel Grant', email: 'samuel@grantarchitects.co', initials: 'SG', portrait: [1, 3] },
  theo: { name: 'Theo Lind', email: 'theo@lind.dev', initials: 'TL', portrait: [3, 3] },
  studio: { name: 'Studio Nine', email: 'hello@studionine.com', initials: 'SN', tone: 'red' },
  figma: { name: 'Figma', email: 'team@figma.com', initials: 'FG' },
  northbank: { name: 'Northbank Studio', email: 'studio@northbank.com', initials: 'NB' },
  lagos: { name: 'Lagos Print Co', email: 'orders@lagosprint.com', initials: 'LP' },
  motion: { name: 'Motion Notes', email: 'hello@motionnotes.co', initials: 'MN', tone: 'green' },
  lagosletter: { name: 'Lagos Design Letter', email: 'letter@lagosdesign.co', initials: 'LD', tone: 'paper' },
  frame: { name: 'Frame Rate', email: 'issues@framerate.co', initials: 'FR', tone: 'violet' },
  type: { name: 'Type Letter', email: 'post@typeletter.co', initials: 'TL', tone: 'blue' },
  deal: { name: 'Deal Radar', email: 'offers@dealradar.co', initials: 'DR', tone: 'red' },
  growth: { name: 'Growth Pings', email: 'ping@growthpings.co', initials: 'GP' },
  breakfast: { name: 'Product Breakfast', email: 'hello@productbreakfast.co', initials: 'PB', tone: 'amber' },
  calendar: { name: 'Calendar', email: 'events@relay.co', initials: 'CB' },
  support: { name: 'Relay support', email: 'support@relay.co', initials: 'RS', tone: 'blue' },
  press: { name: 'old.press@mailbox.co', email: 'old.press@mailbox.co', initials: 'OP', tone: 'red' },
} satisfies Record<string, Person>

export type PersonId = keyof typeof people

/** Finds the contact with this address. An address that is not in your contacts is its own id. */
export const byAddress = (email: string) =>
  (Object.entries(people).find(([, p]) => p.email.toLowerCase() === email.toLowerCase())?.[0] ?? email) as PersonId

export const person = (id: PersonId): Person => people[id] ?? { name: id, email: id, initials: id.slice(0, 2).toUpperCase() }

/** What is wrong with an address, or nothing. */
export function addressProblem(email: string) {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return
  return /^[^\s@]+@[^\s@.]+\.?$/.test(email) ? 'ending' as const : 'shape' as const
}
