# Leaves

A notes app that keeps every note as a Markdown file in one Google Drive folder you choose. It works offline and installs on Android, iPad and computers.

No notes, passwords or secrets are stored in this repository. Never add the Google client secret here.

## Files

| File | What it does |
|---|---|
| `index.html`, `app.js`, `look.js` | The app |
| `config.js` | The Google Client ID (public, not a password) |
| `helper/worker.js` | The sign-in helper, which runs on Cloudflare and holds the Client secret |
| `privacy.html` | The privacy policy Google asks for |
| `sw.js` | Lets the app open without internet |
| `manifest.webmanifest`, `icon-*.png` | Lets the app be installed |

## Setup

1. Turn on GitHub Pages: Settings, Pages, Deploy from a branch, `main`, `/ (root)`.
2. Open https://console.cloud.google.com/auth/overview/personal with the Google account that holds the notes. Choose Web application and add the app's address as the redirect URI, exactly as it appears in the browser, with the slash at the end.
3. Turn on the Google Drive API for that project.
4. Put the Client ID in `config.js`.
5. Open the app, sign in, paste the client secret if it asks, and choose a folder.

## One-press sign-in for other people

1. Make a second Google project with the audience set to External and publish it. A Personal project cannot be changed to External.
2. Make a Web application client in it with the same addresses, and turn on the Google Drive API.
3. Run `helper/worker.js` as a Cloudflare Worker, with the secret saved there as `CLIENT_SECRET`.
4. Put the helper's address and the new Client ID in `config.js`, and name the helper in the security line of `index.html`.
