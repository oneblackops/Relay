# Relay

The Relay email dashboard, built from the Figma section "Relay — email dashboard redesign". React, TypeScript and plain CSS. All mail is sample data; nothing is sent.

## Run it

    npm install
    npm run dev

`npm run build` writes the production version to `dist/`.

## Where things are

- `src/screens` has one file per screen, and `src/data` has the sample mail.
- `src/styles/tokens.css` has the Figma colours for light and dark.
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
