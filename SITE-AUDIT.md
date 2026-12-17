# Linta v26: audit and fix log

Reviewed in headless Chromium against a local server (all six pages), December 2026.

## Fixed in this revision
- **Broken script (critical):** plumbing and restoration loaded `linta_2.js`, which does not exist. Both now load `linta.js`, so their calculators, demos and 3D scenes run.
- **Missing images (plumbing):** the page requested `plumbing_bg.webp` and `plumbing_dry.webp` (404). Pointed at `plumbing-bg.webp` and added a matching cleaned "after" backdrop, `plumbing-dry.webp`.
- **Home-page script error:** a head script touched `document.body` before it existed. Guarded.
- **Module version mismatch:** every page, model and preload now uses `core.js?v=17`.
- **Self-hosted Three.js and Lenis** (no CDN dependency, tighter CSP, simpler privacy statement).
- **SEO safety:** `noindex` until a domain is set; `set-domain.sh` flips it and generates `sitemap.xml`, `CNAME`, robots sitemap line; JSON-LD (Organization, WebSite, Service) added with domain tokens.
- **Founding offer:** removed the fixed "3 of 3 spots" counter; it only shows if you set a real number.
- **Legal pages:** removed all [bracketed] placeholders and draft banners; added dates; privacy text matches the actual site (no analytics, self-hosted scripts).
- **Social links:** generic linkedin.com / instagram.com / tiktok.com links removed; icons render only for real URLs.
- **Cookie banner:** the site has no analytics, so the banner is off unless `LINTA_ANALYTICS` is set.
- **Calculator:** added a seasonality slider and a "use your real phone-log numbers" hint; recovery share is labelled a planning assumption.
- **Security:** meta CSP on every page (works on GitHub Pages); `_headers` and `vercel.json` CSP tightened.
- **Service worker:** cache bumped to `linta-cache-v15`.

## Test results
- 6 pages: 0 console errors, 0 failed requests, 0 duplicate IDs, 0 dead links/anchors.
- 3D scene loads on HVAC, plumbing, restoration.
- Calculator vs independent calculation: 3 niches x 3 plans x founding on/off x 3 seasons, all match.
- No horizontal overflow at 320, 360, 390, 430, 768, 1280, 1920 px.
- Mobile menu opens/closes; in-phone transcript button plays and pauses on all three niche pages.

## Not verified
Lighthouse scores and real-device frame rates (needs the live URL on real phones). Test on staging at the widths above before sending traffic.

## Still required before real customers
1. Domain + business email (`set-domain.sh`).
2. A working service behind the promises (calls, texts, booking), and real recordings, testimonials and results.
3. Have the Privacy Policy and Terms reviewed against your legal entity and jurisdiction.
