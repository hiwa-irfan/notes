# User guide

[Back to the front page](../README.md)

- [Install it](#install-it)
- [Write](#write)
- [Voice notes](#voice-notes)
- [Photos](#photos)
- [Find a note](#find-a-note)
- [Organise](#organise)
- [The map](#the-map)
- [Select several notes](#select-several-notes)
- [Export and print](#export-and-print)
- [Trash and older versions](#trash-and-older-versions)
- [Locked notes](#locked-notes)
- [Lock the app](#lock-the-app)
- [Bring in notes from another app](#bring-in-notes-from-another-app)
- [Appearance](#appearance)
- [Syncing](#syncing)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [If something goes wrong](#if-something-goes-wrong)

## Install it

**Android and computers:** open Leaves in Chrome or Edge, then open the Google Drive panel (the cloud on a phone). If your browser can install it, there's an **Install** button there.

**iPhone and iPad:** open Leaves in Safari, tap **Share**, then **Add to Home Screen**. Always open it from that icon. Safari and the icon keep separate sign-ins.

On Android, hold the installed icon for shortcuts to a quick note, a voice note and the typewriter. You can also share text or a link from another app to Leaves.

## Write

Press **Write** (the pen on a phone). There's no save button for a note: it saves as you type.

| Tool | What you type yourself |
|---|---|
| Heading | `# Heading` |
| Bold, italic | `**bold**`, `*italic*` |
| Bullets | `- item` |
| Tick list | `- [ ] item`, or `- [x] item` when done |
| Quote | `> words` |
| Link note | `[[Title of the other note]]` |
| Photo | |
| Date and time | |

- **Quick note** is a small box for one thought. On a computer, press Ctrl Enter to save it.
- **Focus** is a blank page with nothing else on it.
- **Typewriter** is a dark page lit by a lamp from below. A small metal guide shows where the next letter lands. You can change its colours.

Below a note you may see **Similar notes**, which share unusual words with it.

## Voice notes

Press the microphone, talk, then press **Stop and save**. The recording stays with the note.

There are two ways to get your words written down:

1. **Your browser**, while you talk, if it supports this. Choose English, Arabic or sound only. Depending on the browser, the sound goes to its maker, such as Google or Apple.
2. **Groq**, after you stop. Make a key on Groq's website, then open the Google Drive panel, go to **Voice notes into text** and press **Turn on**. Each recording is sent to Groq. The key stays on that device, so add it on each device you use.

## Photos

A note can hold several photos. They're made smaller before saving, to about 1,600 pixels on the long side.

**Copy its text** under a photo reads the words in it. This needs internet, because your Google Drive does the reading.

## Find a note

Type in the search box. It looks in titles, text and tags.

- Accents don't matter, and Arabic and Kurdish spellings of the same letter match.
- If nothing matches, Leaves tries the closest word you've used and tells you.
- Below the box you can narrow it to one kind, notes with a photo or recording, tick lists, or one year.

**On this day** shows an old note from around today's date. You can turn it off in Appearance.

## Organise

**Tags** are the base of everything. Add them at the bottom of a note. Leaves treats them in three groups:

- **Kinds**, what a note is: thought, poem, story, journal, letter, list and similar.
- **Topics**, what it's about: any other tag.
- **Years**, such as 2026.

**The sidebar** on a computer groups tags into sections that open and close. Each device remembers which are open.

**Your own sections:** press **New section**, give it a name and choose its tags. On a computer you can also drag a tag onto a section. A tag can be in one section at a time. On a phone, your sections are on the **Index** page. Deleting a section never deletes tags or notes.

**The Index** shows your notes by topic, on a timeline, or from A to Z.

**To sort** holds notes without a topic, so you can go through them one by one.

**Collections** are notes in an order you choose, such as the chapters of a story. You can read a collection as one piece and export it together.

## The map

![The map, with topics joined by lines and a list of what stands out](images/map.png)

Each dot is a topic. A bigger dot means more notes, and a line joins topics that often appear together. Press a topic to see its notes. The side panel points out patterns, such as a topic that has gone quiet, questions you wrote down, and notes that may belong together.

## Select several notes

**Phone:** hold a note, then tap others. **Computer:** press the circle on a note's corner. Shift-click selects everything in between.

You can pin, tag, collect, export or delete the notes you selected.

## Export and print

Open a note, press **⋯**, then **Export or print**. It also works for selected notes and collections, as one file or a file for each.

| Format | Needs internet | Notes |
|---|---|---|
| Google Doc | Yes | Goes into an **Exports** folder inside your notes folder |
| Word | No | A `.docx` file |
| PDF | Yes | Your Drive makes it. Without Drive, use Print and save as PDF |
| Print | No | |
| Markdown | No | A zip with photos and recordings, good as a backup |

Photos and recordings that aren't on the device yet have to be downloaded from Drive first. Locked notes are left out.

## Trash and older versions

Deleted notes go to **Trash** on every device and stay there for 30 days. You can restore them until then. After 30 days, Leaves moves them to Google Drive's own trash the next time it's open.

**Older versions** are under **⋯** in a note. Pick one to see what changed, then bring it back or keep it as a new note. They're kept in Drive, so this needs internet.

## Locked notes

Open a note, press **⋯**, then **Lock this note**. The first time, you choose a password of at least 8 characters.

> **Nobody can reset this password.** If you forget it, your locked notes are lost.

- The title, text and tags are encrypted on your device. **Photos and recordings are not.**
- The old readable file is deleted from Drive for good, along with its older versions.
- Search, the map and exports leave locked notes out.
- Notes lock again after 5 minutes without use, or when you leave Leaves for more than a minute.
- On devices that support it, you can use a fingerprint or face instead of typing the password.
- Don't delete `Leaves lock.json` from your Drive folder. Without it, a new device can't open your locked notes.

For passwords and bank details, use a password manager instead.

## Lock the app

Open the Google Drive panel, go to **Lock the app** and press **Turn on**. Choose a code of 6 digits or more, then add your fingerprint or face if your device has it.

- Leaves asks when you open it, and when you come back after the time you choose: right away, or after 1, 5 or 30 minutes.
- Notes are hidden as soon as you leave the app.
- The lock is only for this device. Turn it on for each device you want to lock.
- After five wrong codes you have to wait before trying again.

**It keeps out someone who has your phone in their hand. It doesn't encrypt your notes.** Use [locked notes](#locked-notes) for the ones that need that. Home Screen widgets still show the names of notes.

If you forget the code, clear Leaves' data in your browser or install the app again, then sign in. Your notes come back from Drive, but anything not yet sent to Drive is lost.

## Bring in notes from another app

Open the Google Drive panel, go to **Bring in notes** and choose a zip of Markdown files, or single text files. Obsidian notes work this way. Notes you already have are skipped, and the originals aren't changed.

You can also put `.md` files straight into your Drive folder, and Leaves will show them.

## Appearance

Choose light, dark or the same as your device, one of eight themes, and a font. You can also make your own theme. Your look follows you to your other devices.

## Syncing

Leaves sends a change to Drive a few seconds after you make it. It looks for changes from other devices when you open it, and every 30 seconds while it's open. The dot beside the cloud is green when everything is in Drive.

If two devices change the same note at the same time, Leaves keeps both. The second one is called "(other version)".

## Keyboard shortcuts

| Key | What it does |
|---|---|
| `n` | New note |
| `q` | Quick note |
| `/` | Search |
| `x` | Select the highlighted note |
| Ctrl A | Select all, once something is selected |
| Delete | Move selected notes to Trash |
| Esc | Stop selecting, or close |
| Ctrl Enter | Save a quick note |

On a Mac, use Cmd instead of Ctrl.

## If something goes wrong

| What you see | What to do |
|---|---|
| A new version is ready | Press **Open it**. New versions can take about 10 minutes to appear. |
| Google hasn't checked this app | Press **Advanced**, then the link to continue. |
| Google asks for permission | Tick the box for Google Drive. Leaves can't work without it. |
| Drive didn't answer | Keep writing. Leaves keeps trying, and your notes are safe on the device. |
| Signed out on an iPhone | Open Leaves from its icon, not from Safari. |
| A note is missing | Look in Trash, then in "To sort". |

**Before you clear your browser's data or remove the app,** check that the dot beside the cloud is green. Anything not yet in Drive would be lost.
