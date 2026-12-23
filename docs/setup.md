# Set up your own copy

[Back to the front page](../README.md)

You only need this to run Leaves at your own address. To just use it, open <https://hiwa-irfan.github.io/notes/>.

There are two kinds of sign-in:

- **A. Just for you.** You make a Google Client ID and type its secret once on each device.
- **B. One press, for other people too.** A small helper on Cloudflare holds the secret, so nobody types it.

Part A works on its own. Add part B if you want to share the app.

## A. Just for you

### 1. Put the files online

1. Fork this repository, or copy its files into a new one.
2. Go to **Settings, Pages**. Choose **Deploy from a branch**, `main`, `/ (root)`.
3. After a few minutes, open the address GitHub shows, such as `https://your-name.github.io/notes/`.

Use the address in lowercase, with the slash at the end. Google treats `/Notes/` and `/notes/` as different places.

### 2. Make a Google Client ID

1. Open the [Google Cloud console](https://console.cloud.google.com/) and create a project.
2. Turn on the **Google Drive API** for it.
3. Set up the sign-in screen, then create a client of the type **Web application**.
4. Under **Authorised JavaScript origins**, add `https://your-name.github.io`.
5. Under **Authorised redirect URIs**, add the full address, such as `https://your-name.github.io/notes/`.
6. Copy the Client ID. Keep the client secret somewhere safe.

### 3. Fill in `config.js`

```js
window.LEAVES={client:'YOUR-CLIENT-ID.apps.googleusercontent.com',helper:'',helperClient:''};
```

Leave `helper` and `helperClient` empty for now, then run `python3 src/build.py`. Your copy must not use the ones in this repository, because that helper only answers its own address.

### 4. Sign in

Open your address, open the Google Drive panel, add the client secret and sign in. The secret stays on that device.

> **Never put the client secret in `config.js` or anywhere else in the repository.**

## B. One press, for other people too

### 1. Make a second Google project

Use a separate project with its audience set to **External**, and publish it. Create a Web application client with the same two addresses, and turn on the Google Drive API.

Google shows a warning until it has checked an app, and an unchecked app is limited to 100 people. Checking an app that uses full Drive access takes a longer review.

### 2. Put the helper on Cloudflare

1. Create a Worker and paste in [`helper/worker.js`](../helper/worker.js).
2. Change `APP` to your address and `CLIENT_ID` to the new Client ID.
3. Under **Settings, Variables and Secrets**, add a **Secret** named `CLIENT_SECRET`.
4. Open the Worker's address. It should answer `{"helper":"leaves","ready":true}`.

### 3. Connect the app to it

1. In `config.js`, set `helper` to the Worker's address and `helperClient` to the new Client ID.
2. Run `python3 src/build.py`, and put the changed files online too. This adds the helper's address to the security line in `index.html`. The browser blocks the helper if you skip this.

Also change `privacy.html` so it describes your copy, since you're the one running it.

## Common errors

| Google says | Usual cause |
|---|---|
| `redirect_uri_mismatch` | The redirect address differs from the browser's. Check the capitals and the last slash. |
| Invalid origin | An origin has no path and no slash at the end. |
| Drive API not enabled | Turn on the Google Drive API in the same project as the Client ID. |
| `access_denied` | The app isn't published, and this person isn't on its test list. |

Changes to Google's settings can take a few minutes to work.

## Updating your copy

Copy the new files over yours, but keep your own `config.js`, `helper/worker.js` and `privacy.html`. Then run `python3 src/build.py`. The app notices the new version by itself.
