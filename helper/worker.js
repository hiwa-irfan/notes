// Sign-in helper for the Leaves notes app. It does one thing: it adds the Client secret to a Google
// sign-in request, so the secret never has to be on a phone or in this public code.
// It never sees a note, and it saves and logs nothing.
//
// In Cloudflare, under Settings, Variables and Secrets, add two things:
//   CLIENT_ID, a Text variable with the Google Client ID
//   CLIENT_SECRET, a Secret (the name Secret works too)
// Never write the secret in this file.
const APP = 'https://hiwa-irfan.github.io/notes/';

const ORIGIN = new URL(APP).origin;
const headers = {
  'Access-Control-Allow-Origin': ORIGIN,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff',
};
const say = (status, body) => new Response(JSON.stringify(body), { status, headers });

export default {
  async fetch(request, env) {
    const secret = (env.CLIENT_SECRET || env.Secret || '').trim();
    const id = (env.CLIENT_ID || '').trim();
    const ready = !!secret && !!id;
    const fromApp = request.headers.get('Origin') === ORIGIN;
    // Opened in a browser: only says whether the setup is finished. The app also gets the Client ID,
    // which Google needs in the address of its sign-in page.
    if (request.method === 'GET') return say(200, { helper: 'leaves', ready, ...(fromApp && ready ? { client: id } : {}) });
    if (!fromApp) return say(403, { error: 'not_this_app' });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return say(405, { error: 'method' });
    if (!ready) return say(500, { error: 'helper_setup' });

    const text = await request.text();
    if (text.length > 8000) return say(413, { error: 'too_big' });
    const got = new URLSearchParams(text), send = new URLSearchParams();
    const kind = got.get('grant_type');
    // Only these two requests, with only these fields, ever go to Google
    const fields = { authorization_code: ['code', 'code_verifier'], refresh_token: ['refresh_token'] }[kind];
    if (!Object.hasOwn({ authorization_code: 1, refresh_token: 1 }, kind || '')) return say(400, { error: 'request' });
    for (const f of fields) {
      if (!got.get(f)) return say(400, { error: 'request' });
      send.set(f, got.get(f));
    }
    if (kind === 'authorization_code') send.set('redirect_uri', APP);
    send.set('grant_type', kind);
    send.set('client_id', id);
    send.set('client_secret', secret);

    let reply;
    try {
      reply = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: send });
    } catch (e) {
      return say(502, { error: 'google_unreachable' });
    }
    return new Response(await reply.text(), { status: reply.status, headers });
  },
};
