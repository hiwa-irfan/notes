# Leaves

A notes app that keeps every note as a Markdown file in one Google Drive folder you choose. It works offline and installs on Android, iPad and computers.

No notes, passwords or secrets are stored in this repository. Never add the Google client secret here.

## Files

| File | What it does |
|---|---|
| `index.html`, `app.js`, `look.js` | The app |
| `config.js` | The Google Client ID (public, not a password) |
| `sw.js` | Lets the app open without internet |
| `manifest.webmanifest`, `icon-*.png` | Lets the app be installed |

## Setup

1. Turn on GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)`.
2. Open https://console.cloud.google.com/auth/overview/personal with the Google account that holds the notes. Choose Web application and add the app's address as the redirect URI, exactly as it appears in the browser, with the slash at the end.
3. Turn on the Google Drive API for that project.
4. Put the Client ID in `config.js`.
5. Open the app, sign in, paste the client secret if it asks, and choose a folder.
