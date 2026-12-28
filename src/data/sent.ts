import type { Mail } from '../components/MailList'
import { person, type PersonId } from './people'

const state = { Opened: 'violet', Answered: 'green', 'Not opened': 'neutral', Bounced: 'red' } as const
export type SentState = keyof typeof state

export const sentMail = (id: string, section: string, from: PersonId, subject: string, snippet: string, tag: SentState, time: string): Mail =>
  ({ id, section, from, who: `To ${person(from).name}`, subject, snippet, tag, tone: state[tag], time })

export const sent: Mail[] = [
  sentMail('s1', 'Today', 'halima', 'Re: Interview on Thursday', 'Works for me. I will bring the Rive files on a stick', 'Opened', '10:24'),
  sentMail('s2', 'Today', 'efe', 'Re: Payment schedule', 'Invoice for the second milestone attached', 'Answered', '09:40'),
  sentMail('s3', 'Yesterday', 'efe', 'Payment schedule', 'Here are the three milestones we discussed', 'Answered', 'Sat'),
  sentMail('s4', 'Yesterday', 'tolu', 'Re: Studio closed until 4 January', 'Enjoy the break, talk in the new year', 'Opened', 'Sat'),
  sentMail('s5', 'Earlier this week', 'jane', 'Re: Spring campaign timeline', 'Drafts are ready. I can share the full set on Monday', 'Answered', 'Fri'),
  sentMail('s6', 'Earlier this week', 'lagos', 'Poster proofs', 'Please match the blue to the swatch attached', 'Not opened', 'Fri'),
  sentMail('s7', 'Earlier this week', 'marco', 'Rive licence terms', 'Does the licence cover client handover?', 'Opened', 'Thu'),
  sentMail('s8', 'Earlier this week', 'kemi', 'Brand shoot quote', 'Could you send a quote for a half day?', 'Opened', 'Wed'),
  sentMail('s9', 'Earlier this week', 'press', 'Press kit', 'This address no longer exists. Check the spelling', 'Bounced', 'Tue'),
  sentMail('s10', 'Earlier this week', 'sarah', 'Re: Project proposal', 'Any news on the revised budget?', 'Opened', 'Mon'),
]
