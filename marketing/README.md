# 1001 Companion marketing site

The public page for 1001 Companion at **1001.properapplications.net**: TanStack Start on a
Cloudflare Worker (`liner-marketing`), set up like Pinged's `apps/marketing` and Pressure's
`Marketing/`. It has no analytics, cookies or third-party requests; fonts and images are served
from the site itself, and the Content-Security-Policy in `src/start.ts` keeps it that way.

It lives in its own folder with its own packages. The app's `tsconfig.json` and
`eslint.config.js` ignore `marketing/`, so `bun run check` at the repo root is unchanged.

```sh
cd marketing
bun install
bun run dev        # http://localhost:3005
bun run typecheck
bun test scripts   # canonical, Smart App Banner, structured data and robots.txt checks
bun run build
```

## Where things live

| What | Where |
|---|---|
| Links, App Store id and the launch switch | `src/lib/site.ts` |
| Title, description, feature list and FAQ (also used in structured data) | `src/lib/content.ts` |
| Meta tags, Open Graph and JSON-LD | `src/seo.ts` |
| Page sections | `src/components/Landing.tsx` |
| The drawn app screens | `src/components/Screens.tsx` |
| robots.txt, sitemap.xml, llms.txt | `public/` |
| Icons and the share card | `python3 scripts/build_assets.py` (needs `pillow fonttools brotli`) |

## The screens are illustrations

There are no App Store captures of 1001 Companion yet, so `Screens.tsx` draws the Today, History
and Stats screens in HTML from the app's own layout and theme colours, with sample data. Album
covers are colour fields: no cover art is reproduced. The page says so under the gallery. Once real
captures exist (without third-party cover art, or with art you're allowed to show), swap `Phone`
for images the way Pressure's `Devices.tsx` does and drop that note.

## Independence

1001 Companion reads from 1001 Albums Generator's public API and is not affiliated with it. The
page says so in the FAQ, the privacy section, the footer, structured data and llms.txt. Keep that
wording if the copy changes, and don't use the generator's logo or artwork.

## Before launch

- The app has no privacy policy or support page on properapplications.net yet, so the page links
  the studio's privacy index and support goes to contact@properapplications.net. When the app's own
  pages exist, set `PRIVACY_URL`, `SUPPORT_URL` and `HAS_APP_PRIVACY_POLICY` in `src/lib/site.ts`.
  The App Store needs a privacy policy URL anyway.

## Launch day

1. Set `APP_STORE_ID` and `APP_STORE_LIVE = true` in `src/lib/site.ts`. That swaps "Coming soon"
   for the App Store badge, adds the Smart App Banner (`apple-itunes-app`) and adds `downloadUrl`
   to the structured data. Check that `APP_STORE_URL` opens the listing.
2. Update the "Coming soon" line in `public/llms.txt` and the `lastmod` in `public/sitemap.xml`.
3. Deploy.

## Deploying

Merges to the default branch (`claude/charming-faraday-l3r9gx`) that touch `marketing/` deploy
through Cloudflare's Git integration (Workers Builds), the same way the studio site deploys.
The Worker's build settings in the Cloudflare dashboard are:

| Setting | Value |
| --- | --- |
| Worker name | `liner-marketing` (must match `name` in `wrangler.jsonc`) |
| Repository and production branch | `bdjessup/1001-Albums-App`, `claude/charming-faraday-l3r9gx` |
| Root directory | `marketing` |
| Build command | `bun run build` |
| Deploy command | `npx wrangler deploy` |
| Build watch paths | include `marketing/*` |
| Builds for non-production branches | off |

If the default branch is renamed, change the production branch to match.

`wrangler.jsonc` routes the Worker to `1001.properapplications.net` as a custom domain, so the
first deploy creates that DNS record and route in the properapplications.net zone.

To deploy by hand instead, from this folder:

```bash
bun install && bun run build && bunx wrangler deploy
```
