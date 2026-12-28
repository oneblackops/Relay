import type { IconName, Tone } from '../components/ui'

export type Guide = { ask: string; answer: string }
export type Topic = { name: string; about: string; count: number; icon: IconName; tone: Tone; guides: Guide[] }

export const topics: Topic[] = [
  {
    name: 'Getting started', about: 'Connect an account, import mail and set your working hours.', count: 12, icon: 'inbox', tone: 'blue',
    guides: [
      { ask: 'Connect Gmail', answer: 'Open Settings, then Accounts, and choose Connect next to Gmail. Google asks you to approve access, and your mail starts to arrive within a minute.' },
      { ask: 'Import your old mail', answer: 'Relay imports the last 12 months when you connect an account. To bring in more, open Settings, then Accounts, and change Import mail from.' },
      { ask: 'Set your working hours', answer: 'Open Settings, then General. Relay holds mail that is not urgent until your working hours start.' },
    ],
  },
  {
    name: 'AI drafts and insights', about: 'Teach Relay your tone, and choose what it can read.', count: 9, icon: 'sparkles', tone: 'violet',
    guides: [
      { ask: 'Change reply tone', answer: 'In Needs reply, pick Warmer, Shorter or More formal under the draft. To set how Relay writes from the start, turn on Draft replies in my voice in Settings.' },
      { ask: 'Choose what Relay can read', answer: 'Open Settings, then General. Turn off Read attachments to keep PDFs and documents private.' },
      { ask: 'Rewrite an email', answer: 'Open the email in the composer and type what to change in the Assistant panel, for example “make this shorter”.' },
    ],
  },
  {
    name: 'Follow-ups and snooze', about: 'Set due dates, send nudges and bring emails back later.', count: 8, icon: 'clock', tone: 'amber',
    guides: [
      { ask: 'Snooze an email', answer: 'Open the email and press S, or use the clock button. It leaves your inbox and comes back tomorrow at 09:00.' },
      { ask: 'Send a nudge', answer: 'Open Follow ups and choose the person who has gone quiet. Relay writes a short nudge that you can edit before it goes.' },
      { ask: 'Undo send', answer: 'After you send, a message appears at the bottom of the screen for 6 seconds. Choose Undo there and the email comes back as a draft.' },
    ],
  },
  {
    name: 'Newsletters and spam', about: 'Unsubscribe in bulk, read the digest, report a sender.', count: 7, icon: 'newspaper', tone: 'green',
    guides: [
      { ask: 'Stop newsletters', answer: 'Open Newsletter, tick the senders you no longer want and choose Unsubscribe. Relay sends the request and deletes anything that still arrives.' },
      { ask: 'Get newsletters as one digest', answer: 'Open Newsletter. Relay sums up the best of this week’s issues at the top, so you can read one page instead of all of them.' },
      { ask: 'Report a sender', answer: 'Open the email, choose the three dots and then Report spam. Later mail from that sender goes to Spam.' },
    ],
  },
  {
    name: 'Privacy and security', about: 'Two-step sign-in, active devices and exporting your data.', count: 10, icon: 'shield-check', tone: 'blue',
    guides: [
      { ask: 'Turn on two-step sign-in', answer: 'Open Settings, then Security, and turn on Two-step sign-in. You will need your phone the next time you sign in.' },
      { ask: 'Recover a deleted email', answer: 'Open Trash and choose Restore. Emails stay there for 30 days, then they are gone for good.' },
      { ask: 'Export your data', answer: 'Open Insights and choose Export to save your figures as a CSV file. For a copy of your mail, write to support.' },
    ],
  },
  {
    name: 'Plan and billing', about: 'Change plan, update a card or download a receipt.', count: 6, icon: 'settings', tone: 'red',
    guides: [
      { ask: 'Change your plan', answer: 'Open Settings, then Plan and billing. A new plan starts straight away and the price is adjusted for the days left.' },
      { ask: 'Update your card', answer: 'Open Settings, then Plan and billing, and enter the new card before your next payment date.' },
      { ask: 'Download a receipt', answer: 'Receipts go to the address in Settings, then Plan and billing, on the day of each payment.' },
    ],
  },
]

/** Every shortcut here works. The first six are the ones people use most. */
export const shortcuts: [string, string[]][] = [
  ['New email', ['C']],
  ['Search everything', ['/']],
  ['Reply', ['R']],
  ['Send', ['Ctrl', 'Enter']],
  ['Snooze', ['S']],
  ['Archive and open next', ['E']],
  ['Next email', ['J']],
  ['Previous email', ['K']],
]
