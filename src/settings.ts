import { keep, read, useKept } from './kept'
import { person } from './data/people'

export type Row = { key: string; label: string; about: string; said?: string } & (
  | { kind: 'text'; value: string; type?: 'email' }
  | { kind: 'pick'; value: string; options: string[] }
  | { kind: 'toggle'; value: boolean }
)
export type Section = { name: string; groups: { title: string; rows: Row[] }[] }

const toggle = (key: string, label: string, about: string, value: boolean): Row => ({ key, label, about, kind: 'toggle', value })
const pick = (key: string, label: string, about: string, options: string[], value = options[0], said?: string): Row => ({ key, label, about, kind: 'pick', options, value, said })

/** Only General is drawn in Figma. The other sections follow its pattern. */
export const sections: Section[] = [
  {
    name: 'General',
    groups: [
      {
        title: 'You',
        rows: [
          { key: 'name', label: 'Name', about: 'Shown to people you email.', kind: 'text', value: person('joshua').name, said: 'your name' },
          { key: 'email', label: 'Email address', about: 'Your sign-in and default sender.', kind: 'text', type: 'email', value: person('joshua').email, said: 'your email address' },
          pick('hours', 'Working hours', 'Relay holds non-urgent mail outside these times.', ['08:00 to 16:00, WAT', '09:00 to 17:30, WAT', '10:00 to 18:00, WAT', 'Always on'], '09:00 to 17:30, WAT', 'your working hours'),
        ],
      },
      {
        title: 'How Relay helps',
        rows: [
          toggle('voice', 'Draft replies in my voice', 'Learns from your last 200 sent emails.', true),
          pick('goal', 'Reply goal', 'Your score on Overview is measured against this.', ['Within 1 hour', 'Within 4 hours', 'Within 1 day'], 'Within 4 hours', 'your reply goal'),
          pick('remind', 'Follow-up reminders', 'When someone has not answered you.', ['After 1 day', 'After 3 days', 'After 1 week', 'Never'], 'After 3 days', 'your follow-up reminders'),
          toggle('attachments', 'Read attachments', 'Lets Relay summarise PDFs and documents.', false),
        ],
      },
    ],
  },
  {
    name: 'Accounts',
    groups: [{ title: 'Connected accounts', rows: [
      toggle('gmail', 'Gmail', 'Bring mail from a Google account into Relay.', false),
      toggle('outlook', 'Outlook', 'Bring mail from a Microsoft account into Relay.', false),
      pick('import', 'Import mail from', 'How far back Relay looks when you connect.', ['The last 3 months', 'The last 12 months', 'The beginning'], 'The last 12 months'),
    ] }],
  },
  {
    name: 'Notifications',
    groups: [{ title: 'Tell me about', rows: [
      toggle('n-important', 'Important mail', 'As soon as it arrives, inside your working hours.', true),
      toggle('n-due', 'Due follow-ups', 'Once a day, at the start of your working hours.', true),
      toggle('n-snooze', 'Snoozed mail that is back', 'When an email returns to your inbox.', true),
      pick('n-summary', 'Weekly summary', 'Your figures from Insights, by email.', ['Monday morning', 'Friday afternoon', 'Never']),
    ] }],
  },
  {
    name: 'Signature',
    groups: [{ title: 'Your signature', rows: [
      { key: 'sign', label: 'Sign-off', about: 'Added under every new email.', kind: 'text', value: 'Joshua', said: 'your sign-off' },
      toggle('sign-replies', 'Add it to replies', 'Turn off to sign new emails only.', false),
    ] }],
  },
  {
    name: 'Labels and rules',
    groups: [{ title: 'Rules', rows: [
      toggle('r-unsub', 'Delete mail from senders I left', 'Moves it to Trash for 30 days first.', true),
      toggle('r-receipts', 'Archive receipts', 'Still found by search and in Archive.', false),
      toggle('r-clients', 'Mark client mail as important', 'Uses the Clients and projects category.', true),
    ] }],
  },
  {
    name: 'Integrations',
    groups: [{ title: 'Work with other apps', rows: [
      toggle('i-calendar', 'Calendar', 'Turn dates in emails into events.', true),
      toggle('i-figma', 'Figma', 'Preview shared files inside a thread.', false),
      toggle('i-slack', 'Slack', 'Send an email to a channel.', false),
    ] }],
  },
  {
    name: 'Plan and billing',
    groups: [{ title: 'Premium plan', rows: [
      pick('billing', 'Pay', 'You can switch at any time.', ['Every month', 'Every year']),
      { key: 'receipts', label: 'Send receipts to', about: 'On the day of each payment.', kind: 'text', type: 'email', value: person('joshua').email, said: 'where receipts go' },
    ] }],
  },
  {
    name: 'Security',
    groups: [{ title: 'Signing in', rows: [
      toggle('two-step', 'Two-step sign-in', 'Asks for a code from your phone.', false),
      toggle('new-device', 'Warn me about new devices', 'Sends an email when someone signs in.', true),
      pick('timeout', 'Sign out when idle', 'On this computer only.', ['Never', 'After 1 hour', 'After 1 day']),
    ] }],
  },
]

export type Values = Record<string, string | boolean>
export const rows = sections.flatMap((s) => s.groups.flatMap((g) => g.rows))

const load = (): Values => {
  const base: Values = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  try { return { ...base, ...JSON.parse(localStorage.getItem('relay-settings') ?? '{}') } } catch { return base }
}
const saved = load()

export const useSettings = () => useKept<Values>('settings', saved)[0]
export const saveSettings = (v: Values) => {
  localStorage.setItem('relay-settings', JSON.stringify(v))
  keep('settings', v)
}
export const settings = () => read<Values>('settings', saved)
