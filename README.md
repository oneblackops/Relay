# Relay

The Relay email dashboard, built from the Figma section "Relay — email dashboard redesign". React, TypeScript and plain CSS. All mail is sample data; nothing is sent.

## Run it

    npm install
    npm run dev

`npm run build` writes the production version to `dist/`.

The site opens on the landing page. Either button in the hero goes to the dashboard at `#/overview`, and reloading goes back to the landing page. `#/welcome/pricing` opens the landing page at that section.

## See the error and empty states

Add `?state=` to a screen's address:

| Screen | States |
| --- | --- |
| `#/overview` | `slow`, `offline`, `cardFailed`, `signedOut`, `serviceDown`, `first-day`, `no-notifications` |
| `#/smart-inbox` | `cardFailed`, `empty` |
| `#/needs-reply` | `sendFailed`, `empty` |
| `#/newsletter` | `backgroundFailed`, `empty` |
| `#/new-email`, `#/settings` | `fieldError` |
| `#/important`, `#/follow-ups`, `#/all-emails`, `#/sent`, `#/drafts`, `#/snoozed`, `#/archive`, `#/spam`, `#/trash`, `#/insights` | `empty` |

For example, `#/overview?state=offline`. Going offline for real, a mistyped address and a file over 25 MB show the same messages without it.

## Where things are

- `src/screens` has one file per screen, and `src/data` has the sample mail.
- `src/landing` has the landing page. Its words, prices and questions are in `content.ts`.
- `src/components/Errors.tsx` and `src/components/Empty.tsx` have the error and empty messages.
- `src/images` has the logo, icons and photos.
- `src/styles/tokens.css` has the Figma colours for light and dark. `src/theme.ts` starts on light. Settings can change it to dark, or to Auto, which follows the device.
- `src/data/rewrites.ts` has the canned writing suggestions. Replace it to connect a real model.
- `src/motion.ts` and `src/styles/motion.css` have the motion.
- `src/store.tsx` holds mail, sending and undo. Replace it to connect a real mailbox.

## Export the envelope animation

The Needs reply screen shows a still logo when every email is answered. The animated version is in `rive/scene.rml`. To export it, sign in to Rive once:

    rive login
    cd rive
    rive . --publish
    mkdir -p ../src/assets
    cp build/relay-envelope.riv ../src/assets/

Restart the dev server or rebuild, and the animation replaces the still logo. People who ask for reduced motion keep the still logo.
