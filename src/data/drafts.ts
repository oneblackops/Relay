import type { Tone } from '../components/ui'
import type { PersonId } from './people'

export type Draft = { id: string; to?: PersonId; others?: PersonId[]; /** The whole email, when `body` is only the start. */ full?: string; when: string; subject: string; body: string; needs: string; tone: Tone; action: 'Send' | 'Finish' | 'Add file' }

const roundFour = 'Hi team,\n\nThe attached PDF has my comments on pages 3 to 9. The main point is the type scale on mobile: the headline drops to 18 and gets lost next to the button.\n\nCould you try it at 24 and send the next round by Wednesday?\n\nJoshua'

/** What the composer needs to carry on with a draft. */
export const resume = (d: Draft) => ({ to: d.to ? [d.to, ...(d.others ?? [])] : [], subject: d.subject, body: d.full ?? d.body, draftId: d.id })

export const drafts: Draft[] = [
  { id: 'd1', to: 'james', when: '12 min ago', subject: 'Re: Contract redlines', body: 'Hi James, let’s go with option B for 4.2, so a 25% kill fee once concepts are approved. For 7.1, usage can roll over after year one as long as it stays on the web.', needs: 'Ready to send', tone: 'green', action: 'Send' },
  { id: 'd2', to: 'priya', when: '2 hours ago', subject: 'January demo guest list', body: 'Hi Priya, here are the names so far. I am still waiting on two people from the web team and will confirm them by', needs: 'Ends mid-sentence', tone: 'amber', action: 'Finish' },
  { id: 'd3', to: 'studio', others: ['jane'], full: roundFour, when: 'Yesterday', subject: 'Round four notes', body: 'Hi team, the attached PDF has my comments on pages 3 to 9. The main point is the type scale on mobile.', needs: 'Mentions a file, none attached', tone: 'red', action: 'Add file' },
  { id: 'd4', when: 'Wed', subject: 'Portfolio launch', body: 'I have just published my new portfolio and would love your eyes on it before I share it more widely.', needs: 'Add a recipient', tone: 'amber', action: 'Finish' },
  { id: 'd5', to: 'dayo', when: 'Tue', subject: 'Re: Portfolio review slot', body: 'Hi Dayo, happy to take a look. Thursday after 15:00 works, or any time on Friday.', needs: 'Ready to send', tone: 'green', action: 'Send' },
]
