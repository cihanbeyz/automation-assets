# Linta website (v26)

Static site: `index.html`, `hvac.html`, `plumbing.html`, `restoration.html`, `privacy.html`, `terms.html`.
No build step. Upload the folder contents as the site root (GitHub Pages, Cloudflare Pages, Netlify or Vercel all work).

## Hosting on GitHub Pages now, domain later
- The site ships as `noindex` so Google does not index the temporary github.io address.
- GitHub Pages ignores `_headers` and `vercel.json`; each page carries an equivalent Content-Security-Policy `<meta>` tag instead.
- **When you buy the domain**, run once from this folder:
  `./set-domain.sh yourdomain.com hello@yourdomain.com`
  It fills canonical / Open Graph / structured-data URLs, switches the site to indexable, writes `sitemap.xml`, adds it to `robots.txt`, writes the `CNAME` file and swaps the Gmail address. Then set the custom domain in GitHub (Settings > Pages), tick "Enforce HTTPS", add the site to Google Search Console and submit the sitemap.

## Things you add later (all hide themselves until filled)
| What | Where |
|---|---|
| Real testimonials / reviews | `CONFIG.testimonials` in `linta.js` (and the client-proof block in `linta-extras.js`) |
| Human-recorded sample calls | `assets/audio/ava-hvac.mp3`, `ava-plumbing.mp3`, `ava-restoration.mp3`, then `CONFIG.humanAudioApproved = true` |
| "Call Ava now" demo number | `CONFIG.demoPhone` in `linta.js` |
| Social profiles | `SOCIAL` at the top of `linta-showcase.js` (icons only appear for links you fill in) |
| Founding-offer counter | `CONFIG.foundingSpotsLeft` (leave `null` unless you really track it) |
| Analytics | set `window.LINTA_ANALYTICS = true` to turn on the consent banner, then load your analytics only after the `linta:consent` event says "all" |

## Self-hosted libraries
Three.js r160 and Lenis 1.1.20 live in `vendor/` (MIT licenses included), so the site makes no third-party script requests. Only Google Fonts is external.

## When you change CSS/JS
Bump the `?v=` number in the HTML files and `CACHE_VERSION` in `service-worker.js` (now `linta-cache-v15`).

## Not part of this website
The site is a front end. Answering real phone calls, sending texts, booking into calendars and CRM sync need a separate backend (telephony + AI + integrations). Keep marketing claims in line with what is live.
