# How it works

[Back to the front page](../README.md)

Leaves is a set of static files. There's no server that holds notes and no account besides Google.

```mermaid
flowchart LR
  D["Leaves on your device"] <-->|"notes, photos, recordings"| G["Your Google Drive"]
  D -->|"sign-in key only"| H["Helper on Cloudflare"]
  H -->|"adds the client secret"| O["Google sign-in"]
  D -.->|"recordings and handwriting, only with your own key"| Q["Groq or Gemini"]
```

## In your Drive folder

| Name | What it is |
|---|---|
| `Title of a note.md` | One note |
| `Media/` | Photos and recordings |
| `Media/Handwriting ….png` | A page of handwriting. An ordinary picture, with its strokes kept in an extra part of the file (`lvSt`) so you can continue it |
| `Trash/` | Deleted notes, for 30 days |
| `Exports/` | Google Docs you exported, and short-lived files for PDFs and reading photos |
| `Originals/` | Google Docs that were turned into notes |
| `Leaves settings.json` | Theme, font and similar choices |
| `Leaves collections.json` | Collections and your own sidebar sections |
| `Leaves lock.json` | The encrypted key for locked notes. **Don't delete it.** |

Notes can also be in subfolders. Notes inside `Trash` and `Exports` don't show up as notes.

## A note file

```markdown
---
title: "Tea: a short history"
named: "Tea a short history"
tags: [essay, tea, 2026]
created: 2026-12-14T15:16:00+03:00
edited: 2026-12-14T15:40:00+03:00
pinned: true
photo: "Media/Photo 2026-12-14 151702 k3fz.jpg"
---

The text of the note, in Markdown.
```

Only the fields a note needs are written.

- `title` and `named` appear only when the file name can't match the title, for example because of a colon or because another note has that name. `named` is the file name Leaves chose, so it can tell when you rename the file in Drive. Then the file's new name becomes the title.
- `photos` lists the second photo onwards. `voice`, `voice_seconds` and `voice_wave` belong to a recording.
- Tags can sit inside others: `story/novel`.
- `locked: true` marks an encrypted note. Its text is one `leaves-lock` block.
- Fields from other apps are kept.

## Syncing

Every change is saved on the device first, in IndexedDB. Sending to Drive starts about 2.5 seconds later. Leaves checks Drive when it opens and every 30 seconds while it's on screen.

1. **Pull.** List the folder, compare checksums, and download what changed.
2. **Push.** Send each note that changed here. If Drive's copy isn't the one this device last saw, pull again first.
3. **Check.** After sending, look at the file's versions in Drive for a change made at the same moment. If there is one, keep it as a separate note.
4. **Shared files.** Merge collections, sections, lock keys and settings. For each collection or section, the newest change wins.

A note missing from the folder is only removed here after Drive confirms it was deleted or moved out.

For older versions, Leaves asks Drive to keep the last version for good before each new round of editing.

## Shared from other apps

On Android the installed app can receive files, text and links (`share_target` in the manifest). `sw.js` puts what was shared in a store called `lv-shared`, and the file that says it's complete comes last. When the app starts, `16a-shared.js` makes notes of it, saves them, and only then empties the store. Each note's id comes from the share, so doing it twice makes nothing twice.

## Staying quick

- **Only what's near the screen is drawn.** The wall and the timeline add notes while you scroll. When something changes, cards that look the same are used again. Because of this, the browser's own "find in page" only finds notes that are drawn. The search in Leaves finds all of them.
- **Cards show a small copy of a photo.** It's made once and kept on the device as `small:` and the photo's name. The photos themselves are still brought to the device in the background, so they're there without internet.
- **Long work goes in small pieces.** The map reads and arranges a little in each frame, and the words of your notes are made ready while nothing else is going on.
- **Fonts are stored apart from the app.** An update doesn't bring them again unless one has changed.

## Security

| Part | How |
|---|---|
| Sign-in | Google OAuth with PKCE. The refresh token stays on the device. |
| Helper | Gives the app its Client ID for signing in. Accepts only the app's own address and two kinds of request. Saves and logs nothing. |
| Page | A strict Content Security Policy: scripts only from this site, connections only to the listed hosts. |
| Locked notes | AES-GCM with a random key. That key is encrypted with one made from the password, using PBKDF2-SHA256 with 600,000 rounds. |
| App lock | Covers the screen until a fingerprint, face or code is accepted. The code is checked with PBKDF2-SHA256, 600,000 rounds. It's a cover, not encryption. |
| Fingerprint for locked notes | WebAuthn with the PRF extension, set up on each device. |

**Limits to know about:**

- Google's permission covers the whole Drive, because Leaves lets you choose any folder. It only changes files in the chosen folder.
- Notes that aren't locked are readable by anyone who can open your Drive or your unlocked device.
- Photos and recordings of locked notes aren't encrypted.
- A forgotten lock password can't be recovered.

## Files in this repository

| File | What it does |
|---|---|
| `index.html` | The page and its styles |
| `fonts/` | The fonts, each loaded when it's used |
| `app.js` | The app |
| `look.js` | Themes and fonts, loaded first so the page opens in the right colours |
| `config.js` | Client IDs and the helper's address |
| `sw.js` | Stores the app for offline use |
| `manifest.webmanifest`, `icon-*.png`, `logo.svg` | Installing and icons |
| `privacy.html` | Privacy policy |
| `whisper/` | The engine that runs a Whisper model on the device: [whisper.cpp](https://github.com/ggml-org/whisper.cpp) 1.9.6, MIT licence, built with `whisper/src/build.sh`. Only downloaded when someone chooses a model |
| `helper/worker.js` | The sign-in helper, which runs on Cloudflare |
| `src/` | The parts the app is built from |
| `tests/` | Tests that use made-up notes and a stand-in for Google Drive |
| `docs/` | These pages |

## Change the app

`index.html`, `app.js`, `look.js`, `sw.js` and `fonts/` are built from `src/`. **Don't edit them directly,** because the next build overwrites them.

| In `src/` | What's there |
|---|---|
| `app/` | The code, one file per feature, such as `19-trash.js`. Files that end in `.ts` are TypeScript: saving and syncing, where a mistake would cost the most. `types.d.ts` says what a note looks like |
| `styles/` | The styles, one file per area |
| `fonts/` | Fonts, which the build copies |
| `page.html` | The page itself |
| `look.js`, `sw.js` | Themes, and offline use |
| `build.py` | Puts it all together |
| `package.json`, `tsconfig.json` | The tools for that: esbuild makes the code small, TypeScript checks it |

1. Change a file in `src/`.
2. Run `npm ci --prefix src` once, and then `python3 src/build.py`. It needs Python 3 and Node. The app itself still uses no packages.
3. Run `npm run check --prefix src` to check the types, and then `tests/run.sh`. The top of that file says what it needs.
4. Commit everything, including the built files. GitHub Pages serves those.

The files in `app/` are joined in the order of their numbers and share one scope. So two files can't both declare the same name at the top level.

`sw.js` also adds two headers (COOP and COEP) that GitHub Pages can't send. Browsers only let a Whisper model use several cores with them. Because of COEP, the page can't show pictures straight from other sites.

The build gives `sw.js` a new version number whenever the app changes. Devices keep their stored copy until that number changes. `config.js` is fetched fresh when online, but run the build after changing it too, because the security line in `index.html` has to name your helper.

## Links into the app

Add these to the end of the app's address:

| Ending | Opens |
|---|---|
| `#quick` | A quick note |
| `#talk` | A voice note |
| `#type` | The typewriter |
| `#ink` | A page for handwriting |
| `#random` | A random note |
| `#index`, `#map`, `#stats`, `#cols`, `#trash` | That page |
| `#open=FILE_ID` | One note, by its Google Drive file ID |

## Run it on your computer

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Writing works straight away. To sign in, add `http://localhost:8000` and `http://localhost:8000/` to your Google client's origins and redirect addresses, and use your own Client ID.
