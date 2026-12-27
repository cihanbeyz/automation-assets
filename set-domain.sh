#!/bin/sh
# Run ONCE, after you buy the domain:   ./set-domain.sh yourdomain.com [hello@yourdomain.com]
# Does everything that depends on the domain:
#   - fills canonical / Open Graph / structured-data URLs
#   - turns the site from "noindex" (safe default while on github.io) to indexable
#   - writes sitemap.xml and adds it to robots.txt
#   - writes a CNAME file (needed for GitHub Pages custom domains)
#   - optionally swaps the Gmail address for your business email
set -e
D="$1"; M="$2"
[ -z "$D" ] && { printf "usage: %s domain.com [email]\n" "$0" >&2; exit 1; }
D=$(printf '%s' "$D" | sed 's|^https\?://||; s|/*$||')
printf "[linta] domain: %s\n" "$D"
for f in *.html; do
  sed -i "s|YOUR-DOMAIN\.com|$D|g" "$f"
  sed -i 's|content="noindex,nofollow" data-predomain|content="index,follow,max-image-preview:large"|' "$f"
done
if [ -n "$M" ]; then
  for f in *.html linta.js; do sed -i "s|lintaagency@gmail\.com|$M|g" "$f"; done
  printf "[linta] email: %s\n" "$M"
fi
TODAY=$(date +%F)
{
  printf '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  for p in "" hvac.html plumbing.html restoration.html privacy.html terms.html; do
    printf '  <url><loc>https://%s/%s</loc><lastmod>%s</lastmod></url>\n' "$D" "$p" "$TODAY"
  done
  printf '</urlset>\n'
} > sitemap.xml
grep -q '^Sitemap:' robots.txt || printf '\nSitemap: https://%s/sitemap.xml\n' "$D" >> robots.txt
printf '%s\n' "$D" > CNAME
printf "[linta] done. Next: set the custom domain in your host, wait for HTTPS, then add the site in Google Search Console and submit https://%s/sitemap.xml\n" "$D"
