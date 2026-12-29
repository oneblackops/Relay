/** Stand-in for an AI model: a few fixed rewrites, plus simple text edits for anything else. */

export type Version = { name: string; texts: string[] }

export const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

const roundFour: Version[] = [
  { name: 'Friendlier', texts: [
    'Hi team, this round is getting close. My comments are on pages 3 to 9. One thing to try: the mobile headline at 24, so it holds its own next to the button.',
    'Hi team, lovely progress. I left notes on pages 3 to 9. Could we try the mobile headline at 24? It gets a little lost next to the button right now.',
  ] },
  { name: 'Shorter', texts: ['Hi team, comments are on pages 3 to 9. Please try the mobile headline at 24 by Wednesday.'] },
]

const sentences = (s: string) => s.replace(/\s+/g, ' ').trim().split(/(?<=[.?!]) /)

const shorter = (body: string): Version => {
  const all = sentences(body)
  const ask = all.find((s) => s.includes('?'))
  return { name: 'Shorter', texts: [[...new Set([all[0], ask ?? all[1]])].filter(Boolean).join(' ')] }
}
const friendlier = (body: string): Version => ({ name: 'Friendlier', texts: [`${body.trim()}\n\nThanks so much, and have a good rest of the week.`, `I hope your week is going well.\n\n${body.trim()}`] })
const formal = (body: string): Version => ({
  name: 'More formal',
  texts: [body.trim().replace(/^Hi\b/, 'Dear').replace(/\bcan't\b|\bcan’t\b/g, 'cannot').replace(/\bdon't\b|\bdon’t\b/g, 'do not').replace(/\bI'm\b|\bI’m\b/g, 'I am').replace(/\blet’s\b|\blet's\b/gi, 'let us')],
})

export const isRoundFour = (body: string) => body.includes('comments on pages 3 to 9')

export function rewrite(ask: string, body: string): Version[] | null {
  if (!body.trim()) return null
  const known = isRoundFour(body)
  if (/short|brief|trim|cut/i.test(ask)) return [known ? roundFour[1] : shorter(body)]
  if (/friend|warm|nice|kind|soft/i.test(ask)) return known ? roundFour : [friendlier(body), shorter(body)]
  if (/formal|polite|professional/i.test(ask)) return [formal(body)]
  return null
}

const day = /\b(today|tomorrow|tonight|(mon|tues|wednes|thurs|fri|satur|sun)day|next week|\d{1,2} (january|february|march|april|may|june|july|august|september|october|november|december))\b/i

export type Check = { ok: boolean; text: string; /** Stops the email from going out. */ stop?: boolean }

export function checks(to: number, subject: string, body: string, files: number, wrong = 0, big = 0): Check[] {
  const asks = (body.match(/\?/g) ?? []).length
  const mentions = mentionsFile(body)
  const people: Check = wrong
    ? { ok: false, stop: true, text: wrong === 1 ? 'One address is incomplete' : `${wrong} addresses are incomplete` }
    : { ok: to > 0, text: to ? 'Everyone in To knows the project' : 'Add someone in To' }
  const attached: Check = big
    ? { ok: false, stop: true, text: big === 1 ? 'One file is over 25 MB' : `${big} files are over 25 MB` }
    : mentions || files ? { ok: files > 0, text: files > 1 ? `${files} files attached` : 'File attached' } : { ok: true, text: 'No file mentioned' }
  const ask: Check =
    subject.trim() ? { ok: asks === 1 && day.test(body), text: asks > 1 ? `${asks} questions, try to ask one` : asks && !day.test(body) ? 'One clear question, no date yet' : asks ? 'One clear question, one date' : 'No question or date yet' } : { ok: false, text: 'Add a subject' }
  // What stops the email comes last, next to the Send button.
  return [people, ask, attached].sort((a, b) => Number(!!a.stop) - Number(!!b.stop))
}

export const mentionsFile = (body: string) => body.match(/\battach(ed|ment|ments|ing)?\b/i)?.[0]
