import type { LaneData, Tone } from '../components/ui'
import type { PersonId } from './people'

export type Waiting = {
  id: string
  from: PersonId
  subject: string
  wait: string
  tone: Tone
  lane: LaneData
  quote: string
  context: [string, string][]
  draft: string[]
}

const short = (id: string, from: PersonId, subject: string, wait: string, ask: string, reply: string): Waiting => ({
  id, from, subject, wait, tone: 'neutral',
  lane: [['them', 24], ['you', 28], ['them', 20], ['on-you', 28]],
  quote: ask,
  context: [['The ask', subject]],
  draft: [reply],
})

/** Everyone waiting on a reply, longest wait first. */
export const waiting: Waiting[] = [
  {
    id: 'contract', from: 'james', subject: 'Contract redlines', wait: '3 days', tone: 'red',
    lane: [['them', 10], ['you', 12], ['them', 10], ['you', 8], ['them', 9], ['on-you', 51]],
    quote: 'Two clauses still need your call: the kill fee in 4.2 and usage rights after year one. Happy with either wording, just tell me which.',
    context: [['He asked', 'Pick a wording for clauses 4.2 and 7.1'], ['Last time', 'You accepted a 25% kill fee in October'], ['Deadline', 'His legal team signs on Tuesday']],
    draft: [
      'Let’s go with option B for 4.2, so a 25% kill fee once concepts are approved. For 7.1, usage can roll over after year one as long as it stays on the web.',
      'Send the clean version and I’ll sign it on Monday.',
    ],
  },
  {
    id: 'invoice', from: 'ada', subject: 'Invoice 2041', wait: '2 days 6h', tone: 'red',
    lane: [['them', 18], ['you', 10], ['them', 12], ['on-you', 60]],
    quote: 'Could you approve this before Monday? It covers the second half of the poster series.',
    context: [['The ask', 'Approve invoice 2041'], ['Last time', 'You approved invoice 2038 the same day'], ['Deadline', 'Monday']],
    draft: ['Invoice 2041 is approved. The amount matches the second milestone.', 'Payment will go out on Monday.'],
  },
  {
    id: 'guests', from: 'priya', subject: 'Guest list for the January demo', wait: '2 days', tone: 'red',
    lane: [['them', 10], ['you', 16], ['them', 14], ['you', 10], ['them', 8], ['on-you', 42]],
    quote: 'I need the final names to print the badges. Who is coming from your side?',
    context: [['The ask', 'Send the final guest names'], ['Last time', 'You brought two people in September'], ['Deadline', 'Badges print on Wednesday']],
    draft: ['It will be Halima, Efe and me from our side.', 'Please put studio names on the badges as well.'],
  },
  {
    id: 'homepage', from: 'samantha', subject: 'Homepage copy, round three', wait: '1 day', tone: 'amber',
    lane: [['you', 8], ['them', 12], ['you', 14], ['them', 18], ['you', 12], ['them', 9], ['on-you', 27]],
    quote: 'I left comments on the hero section and the pricing table. Can we try a headline that names the customer?',
    context: [['The ask', 'A headline that names the customer'], ['Last time', 'You sent two options per round']],
    draft: ['Thanks for the comments, the pricing notes are clear.', 'I will send two headlines that name the customer on Monday.'],
  },
  {
    id: 'font', from: 'marco', subject: 'Font licence question', wait: '18 hours', tone: 'neutral',
    lane: [['them', 22], ['you', 24], ['them', 14], ['on-you', 40]],
    quote: 'Does the desktop licence also cover the web version of the font?',
    context: [['The ask', 'Confirm what the licence covers']],
    draft: ['The desktop licence does not cover the web, so we need the web add-on.', 'I can order it once you confirm the monthly page views.'],
  },
  {
    id: 'slot', from: 'dayo', subject: 'Portfolio review slot', wait: '9 hours', tone: 'neutral',
    lane: [['them', 16], ['you', 30], ['them', 20], ['on-you', 34]],
    quote: 'Would you have half an hour for a portfolio review this week?',
    context: [['The ask', 'A 30 minute review this week']],
    draft: ['Happy to take a look. Thursday after 15:00 works, or any time on Friday.'],
  },
  {
    id: 'spring', from: 'jane', subject: 'Spring campaign timeline', wait: '2 hours', tone: 'neutral',
    lane: [['them', 14], ['you', 18], ['them', 12], ['you', 16], ['them', 16], ['on-you', 24]],
    quote: 'Can you confirm the launch dates by Tuesday, and will the Rive files be ready for the web team in the same week?',
    context: [['The ask', 'Launch dates and the Rive handoff'], ['Deadline', 'Tuesday']],
    draft: ['The dates work for me.', 'The Rive files will be with your web team in the same week.'],
  },
  short('demo-link', 'halima', 'Prototype link', '2 hours', 'Could you send the prototype link before our call?', 'Here is the prototype link. It opens on a phone as well.'),
  short('posters', 'lagos', 'Poster paper stock', '2 hours', 'Matte or gloss for the posters?', 'Matte, please, on the same stock as last time.'),
  short('schedule', 'efe', 'Milestone dates', '1 hour', 'Are the milestone dates still right?', 'The dates are still right. The second milestone is ready to invoice.'),
  short('shoot', 'kemi', 'Brand shoot location', '1 hour', 'Studio or outdoors for the brand shoot?', 'Let’s stay in the studio. January weather is a risk.'),
  short('handover', 'tolu', 'Handover notes', '1 hour', 'Where are the handover notes saved?', 'The notes are in the project folder, under Handover.'),
  short('sow', 'northbank', 'Statement of work copy', '50 min', 'Do you need a countersigned copy on paper?', 'The digital copy is enough, thank you.'),
  short('budget', 'sarah', 'Budget line for motion', '45 min', 'Which budget line should motion go under?', 'Please put motion under production.'),
  short('logo', 'studio', 'Logo files', '40 min', 'Can you share the logo as SVG?', 'The SVG files are attached, in colour and in black.'),
  short('review', 'dayo', 'Case study order', '30 min', 'Which case study should open the portfolio?', 'Open with the one that shows your process best.'),
  short('badge', 'priya', 'Badge colours', '20 min', 'Are violet badges fine for speakers?', 'Violet works well for speakers.'),
  short('call', 'marco', 'Call on Monday', '10 min', 'Is 10:00 on Monday still good for you?', 'Yes, 10:00 on Monday works.'),
]
