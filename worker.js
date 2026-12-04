// Cloudflare Worker als Proxy für die PandaScore-API (optional).
// Zweck: (1) Das API-Token bleibt geheim (Secret im Worker statt im Browser),
//        (2) CORS-Header werden gesetzt, falls der Browser Direktaufrufe blockiert,
//        (3) Antworten werden 15 s gecacht, um das Rate-Limit zu schonen.
// Einrichtung: Workers & Pages -> Worker erstellen -> diesen Code einfügen ->
//   Settings -> Variables -> Secret "PANDASCORE_TOKEN" anlegen -> Deploy.
// Danach im Dashboard unter "Einstellungen" die Worker-URL als API-Adresse eintragen, Token-Feld leer lassen.

// Nur lesende Abfragen für CS-Matches, Spiele, Turniere, Teams und den Live-Index.
const ALLOWED = [/^\/(csgo\/)?(matches|games|tournaments|series|teams|players|lives)(\/[\w-]+)*$/];

export default {
  async fetch(request, env, ctx) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Accept, Authorization',
    };
    // Live-WebSocket (frames/events) durchreichen; Token bleibt im Worker. Braucht ein PandaScore-Live-Abo.
    const wsm = new URL(request.url).pathname.match(/^\/ws\/matches\/(\d+)(\/events)?$/);
    if (wsm && request.headers.get('Upgrade') === 'websocket') {
      return fetch(`https://live.pandascore.co/matches/${wsm[1]}${wsm[2] || ''}?token=${encodeURIComponent(env.PANDASCORE_TOKEN)}`, { headers: request.headers });
    }
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });

    const url = new URL(request.url);
    if (!ALLOWED.some((r) => r.test(url.pathname))) {
      return new Response('Not allowed', { status: 403, headers: cors });
    }

    const cache = caches.default;
    const cacheKey = new Request(url.toString(), { method: 'GET' });
    const hit = await cache.match(cacheKey);
    if (hit) return hit;

    const upstream = await fetch('https://api.pandascore.co' + url.pathname + url.search, {
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + env.PANDASCORE_TOKEN },
    });
    const res = new Response(upstream.body, upstream);
    Object.entries(cors).forEach(([k, v]) => res.headers.set(k, v));
    res.headers.set('Cache-Control', 'public, max-age=15');
    if (upstream.ok) ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  },
};
