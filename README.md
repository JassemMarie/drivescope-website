# DriveScope — download page

The marketing and download page for **DriveScope**, a free, offline storage analyzer for Windows.

**Live:** https://jassemmarie.github.io/drivescope-website/

A single, hand-built static page (no framework, no build step for the page itself). Dark, restrained, and matched to the app's own theme. Lighthouse scores 100 across Performance, Accessibility, Best Practices, and SEO.

## Download

Binaries are hosted on the [v0.1.0 release](https://github.com/JassemMarie/drivescope-website/releases/tag/v0.1.0):

| Build | Size | SHA-256 |
|-------|------|---------|
| [Installer](https://github.com/JassemMarie/drivescope-website/releases/download/v0.1.0/DriveScope.Setup.0.1.0.exe) | ~91 MB | `d3218e2386054693e1331d23f13e8e9bfa39607d7a91ce6b8b1a28a1943c7ad5` |
| [Portable](https://github.com/JassemMarie/drivescope-website/releases/download/v0.1.0/DriveScope.0.1.0.exe) | ~91 MB | `3109cb2f4afb8a8d6df34f194ffa0b7727c78fca18919bc5de5db8956f827ac0` |

Windows 10/11, 64-bit. The builds are an unsigned preview, so SmartScreen may prompt once — choose **More info → Run anyway**.

## How it is built

- `index.html` — the whole page (semantic markup, final copy).
- `styles.css` — all styling, design tokens taken from the app.
- `main.js` — header scroll state and reveal-on-scroll (respects `prefers-reduced-motion`).
- `assets/img/` — screenshots optimized to AVIF / WebP / PNG at 1× and 2×.
- `assets/fonts/` — self-hosted Manrope (the app's typeface).
- `scripts/` — one-off build helpers (image pipeline, favicon, browser verification).

### Working on it locally

```powershell
npm install                      # dev tooling only (sharp, png-to-ico, puppeteer-core)
npx http-server -p 8080 -c-1 .   # serve at http://localhost:8080
```

Regenerate optimized images after replacing a screenshot in `assets/`:

```powershell
node scripts/optimize-images.mjs   # rebuilds assets/img/*
node scripts/make-favicon.mjs      # rebuilds favicon.ico from icon.svg
node scripts/verify-behavior.mjs   # real-browser checks + full-page screenshot
```

## Releasing a new version

1. Build the app, then attach the new `.exe` files to a GitHub release (`gh release create vX.Y.Z ...`).
2. Read the **exact** asset URLs back from the release (`gh release view vX.Y.Z --json assets`) — GitHub rewrites spaces in filenames, so never type the URLs by hand.
3. Update the two download buttons, the JSON-LD `downloadUrl`, the version string, and both SHA-256 values in `index.html`, then commit and push.

## Connecting a custom domain

The page currently lives at the GitHub Pages URL above. To move it to your own domain (for example `drivescope.app`):

1. Buy the domain from any registrar (Namecheap, Cloudflare, etc.).
2. In this repo: **Settings → Pages → Custom domain**, enter the domain, and save (this writes a `CNAME` file to the repo).
3. At the registrar's DNS, add four apex `A` records pointing at GitHub Pages:
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   and a `www` `CNAME` record pointing at `jassemmarie.github.io`.
   (On Cloudflare you can instead use a single flattened `CNAME` on the apex.)
4. Wait for DNS to propagate, then tick **Enforce HTTPS** in Settings → Pages.
5. In `index.html`, replace every `https://jassemmarie.github.io/drivescope-website` with `https://your-domain` (the canonical link, the two `og:` URLs, and the JSON-LD `url`), then commit and push.

## Credit

Developed by Jassem.
