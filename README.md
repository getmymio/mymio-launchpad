# Mymio Launchpad

Launchpad adds a macro board, a compact phone and tablet surface, and controls for OBS and other Live tools. Open **Extensions** in Mymio to install it. A separate Stream Deck plugin is available under `tools/streamdeck`.

## Build a release archive

Run `npm ci` in the Mymio host SDK checkout, then run `node scripts/build.mjs ../mymio` from this repository. Run `python scripts/package.py .build/site` to create `dist/launchpad.zip`.

The release serves the controller at `/live/launchpad/`, with its editor at `/live/launchpad/board/`. Mymio Heart provides the local API and the paired network transport.
