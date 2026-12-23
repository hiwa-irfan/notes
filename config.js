// client is your own Google Client ID, for a copy without a helper. It is not a password and is fine to be public.
// Never put the client secret in this file.
// helper is the address of the sign-in helper (helper/worker.js). The helper keeps its own Client ID.
// helperClient:'ask' is only for copies of the app from before 23 December 2026, until they update themselves.
// Run python3 src/build.py after changing this file: the page's security line has to name the helper too.
window.LEAVES={client:'',helper:'https://leaves-signin.hiwa-irfan.workers.dev/',helperClient:'ask'};
