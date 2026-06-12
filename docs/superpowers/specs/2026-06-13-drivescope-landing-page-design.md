# DriveScope Landing Page — Design Specification

**Date:** 2026-06-13
**Status:** Approved by Jassem (brainstorming sessions of 2026-06-12/13)
**Workspace:** `C:\Users\PC\Documents\storage manager\drivescope-website`
**Product:** DriveScope 0.1.0 — free, offline Windows storage analyzer (built, verified; app repo at `..\drivescope`)

## 1. Purpose and quality bar

A single-page marketing + download website for DriveScope. Visitors should understand the product in one scroll, see the real interface, and download it with one click. Quality bar: top-tier product page (Apple / Linear / Vercel / Stripe class) — restrained, dark, pixel-crafted, zero filler. Explicitly not a generic template or "AI-slop" page.

## 2. Locked decisions

| Decision | Choice |
|---|---|
| Hero direction | A — "Centered stage": symmetric, calm; app window rises from the hero's bottom edge with aurora glow behind |
| Headline | "See where your space went. Delete what's safe." |
| Tech stack | Hand-crafted `index.html` + `styles.css` + small `main.js`. No framework, no build step |
| Binary hosting | GitHub Releases; Download buttons point at direct release-asset URLs (instant download, visitor never sees GitHub) |
| Page hosting | GitHub Pages with a custom domain on top (free auto-HTTPS) |
| Screenshots | Provided by Jassem into `assets\` (capture guidance in §7) |
| Motion | Subtle reveal-on-scroll + hero entrance; `prefers-reduced-motion` disables all of it |

## 3. Page structure (single page, top to bottom)

1. **Top bar** (sticky): wordmark "DriveScope" left; anchor links Features · Safety · Download right, plus a small primary Download button. Transparent over the hero; after ~40 px of scroll it gains panel background `#1e2127ee` (backdrop-blur) and a 1 px bottom hairline `#30343c`.
2. **Hero** (centered): eyebrow "FREE STORAGE ANALYZER FOR WINDOWS" (letter-spaced caps, dim); H1 headline on two lines; subline "Scans 1.2 million files in about 4.5 seconds. Free, offline, no telemetry."; primary button **Download for Windows** (accent gradient) + quiet text link **Portable version ↓**; below, the treemap screenshot in a window frame rising from the hero's bottom edge (top corners rounded, bottom cropped by the next section), soft blue aurora glow behind it, deep soft shadow.
3. **Feature rows** (5), alternating text/image sides except Safety:
   - **Treemap** — eyebrow "Treemap"; heading "Your whole drive on one screen"; body: every file becomes a rectangle sized by what it costs you, colored by what it is; the forgotten 40 GB folder is impossible to miss. Image: `treemap` screenshot.
   - **Find the big stuff** (flipped) — eyebrow "Folders & Top Files"; heading "Find the big stuff in seconds"; body: explorable folder tree ranked by size + the hundred largest files, one click from their location. Image: `folders` or `top-files` screenshot.
   - **Safety** (full-width, centered — intentionally breaks the alternating rhythm; this is the differentiator): eyebrow "Safety"; heading "Built so you can't break Windows"; body: every file is classified before you can touch it; system-critical paths are blocked outright, no setting overrides it. Three tier pills in the app's status colors (Safe — delete freely / Caution — check first / Critical — locked behind typed UNLOCK). Three small fact cards: Recycle Bin by default (everything recoverable); absolute blocklist (Windows, boot, drive roots untouchable); locked-file recovery (identifies the process holding a file and offers a fix). Subtle full-width panel-tint band behind this section.
   - **Cleanup** — eyebrow "Cleanup"; heading "Free up gigabytes in minutes"; body: tell it how much space you need and it builds a plan — caches, duplicates, stale downloads, empty folders; you approve every item. Image: `cleanup` or `by-type` screenshot.
   - **Knowledge base** (flipped) — eyebrow "Knowledge base"; heading "Know what everything is"; body: 127 plain-English explanations of Windows files and folders — what they do, whether they are safe to remove; when it does not recognize something, it says so. Image: `info-panel` screenshot.
4. **Trust strip**: one quiet hairline-bounded row — Free · Fully offline · No telemetry · Windows 10/11 (64-bit) · ~91 MB.
5. **Download section** (anchor `#download`): heading "Get DriveScope"; meta line "Version 0.1.0 · Windows 10/11, 64-bit · ~91 MB"; primary **Download installer** + secondary **Portable — no install** buttons; SHA-256 checksums in small monospace; honesty note: "Unsigned preview build — Windows SmartScreen may ask once: More info → Run anyway."; faint aurora glow from the bottom edge.
6. **Footer**: left "developed by Jassem" (name in accent `#4d9fff`); right "© 2026". Optional GitHub repo link if Jassem wants it public.

## 4. Visual system

Tokens (taken from the app so site = product):

| Token | Value |
|---|---|
| Canvas | `#0a0b0d` |
| App bg / frames | `#16181d` |
| Panels | `#1e2127` (hover `#262b33`) |
| Hairlines/borders | `#30343c`; section hairlines may use the dimmer `#1e2127` |
| Text | `#d8dadf` (headings may lift to `#e8eaef`) |
| Dim text | `#8b909a` |
| Accent | `#4d9fff`; fills/gradients deepen to `#3d7dd6` |
| Status (safety section only) | safe `#4caf6e` · caution `#d9a73e` · danger `#e5534b` |

Type: Manrope variable (self-hosted woff2 copied from the app's `node_modules\@fontsource-variable\manrope\files\manrope-latin-wght-normal.woff2`), preloaded. H1 ~clamp(40px, 6vw, 72px) weight 300, tracking −0.02em; section headings weight 400–500; body 16–18px, dim color, line-height ~1.6; eyebrows 12–13px caps with 0.3em tracking. Layout: 8 px spacing scale; max content width ~1100 px; consistent radii (8 px buttons/cards, 10–12 px screenshot frames); deep soft shadows under screenshots (`0 24px 60px rgba(0,0,0,.55)`); film-grain/vignette on hero kept extremely faint or omitted if it costs performance.

Motion: easing `cubic-bezier(0.22, 1, 0.36, 1)`. Hero text and window ease up/fade on load (~600–800 ms, staggered). Feature rows fade/translate-up ~24 px via one IntersectionObserver. Top bar background transition ~200 ms. Nothing autoplays, no carousels, no parallax beyond the glow. All entrance motion disabled under `prefers-reduced-motion: reduce` (elements simply visible).

## 5. Copy rules

All copy in §3 is the approved draft; minor polish allowed during build but: no emoji; no vague adjectives (powerful/seamless/robust/blazing); every claim is a verifiable app fact (1.2 M files in ~4.5 s; ~83 MB peak RAM if used; three tiers; typed UNLOCK with 10-minute auto-relock; Recycle Bin default; 127-entry knowledge base; duplicate/stale/empty finders; snapshot diff; free/offline/no telemetry; Windows 10/11 64-bit; ~91 MB). No testimonials, awards, user counts, or company logos. No exclamation marks. Windows-only stated plainly; never imply Mac/Linux/web versions.

## 6. Technical architecture

```
drivescope-website\
  index.html          single page, semantic landmarks (header/main/section/footer)
  styles.css          all styling, custom properties for the tokens above
  main.js             ~60 lines: IntersectionObserver reveals, header scroll state, smooth anchor scroll
  favicon.ico + icon.svg (see Deferred decisions)
  og-image.png        1200×630 social preview composed from the treemap shot
  assets\
    fonts\manrope-latin-wght-normal.woff2
    img\              optimized outputs: AVIF + WebP + PNG fallback, 1x and 2x
    *.png             Jassem's source screenshots (kept in repo; they are small)
  scripts\optimize-images.mjs   one-off sharp script: source PNG → AVIF/WebP/PNG at 1x/2x
  docs\superpowers\specs\       this spec
```

- Images: `<picture>` with AVIF→WebP→PNG; hero image `fetchpriority="high"` + preloaded; all others `loading="lazy"` + `decoding="async"`; explicit width/height to prevent layout shift.
- Font: single latin variable woff2, `font-display: swap`, preload.
- Head: title, meta description, canonical, Open Graph + Twitter card (og-image), theme-color `#0a0b0d`.
- Accessibility: WCAG AA contrast (dim text `#8b909a` on `#0a0b0d` passes for large/secondary text; verify per use), alt text on every screenshot describing the view, visible focus states, keyboard-reachable everything, skip-to-download link not required for one page but anchors must work by keyboard.
- No analytics, no cookies, no external requests at runtime except the two download links (matches the product's no-telemetry stance).

## 7. Assets

Existing: `assets\intro-hero.png` (launch-intro aesthetic reference / possible about-the-maker touch), `assets\dashboard.png` (full app window).

Required from Jassem (any time before assembly), saved into `assets\`: `treemap.png` (hero — most important), `folders.png` (populated tree), `top-files.png`, `by-type.png`, `cleanup.png`, optional `info-panel.png` (if not supplied, the Knowledge base row falls back to a styled text-only treatment or a crop of `dashboard.png`). Capture: Alt+PrtScn (active window, native resolution) or Snipping Tool → Window mode; keep the app window the same size for every shot; dark theme; a scanned C: drive showing real data is ideal.

## 8. Distribution and launch

1. Site repo: `git init` in `drivescope-website` (separate from the app repo). `.gitignore`: `.superpowers/`, `*.exe`, `node_modules/`, `Thumbs.db`. The two ~91 MB exes are never committed.
2. GitHub: create repo under Jassem's account; push site; create Release `v0.1.0`; upload `DriveScope Setup 0.1.0.exe` (installer) and `DriveScope 0.1.0.exe` (portable) from `..\drivescope\dist\`; wire both buttons to the actual post-upload direct asset URLs copied from the release — GitHub rewrites spaces in asset filenames (e.g. DriveScope.Setup.0.1.0.exe), so never construct URLs from local filenames (click → file downloads immediately; no GitHub UI involved).
3. Compute SHA-256 of both exes (`Get-FileHash`) and print them in the download section.
4. GitHub Pages serves the repo; custom domain added on top (CNAME file + two DNS records at the registrar; GitHub provisions HTTPS automatically). Until the domain is bought, the page is fully functional at `<username>.github.io/<repo>`.
5. SmartScreen: builds are unsigned; the download section carries the one-line honesty note (§3.5). Real code-signing certificate is a future, out-of-scope improvement.

## 9. Verification — definition of done

- Lighthouse ≥95 (target ~100) on Performance, Accessibility, Best Practices, SEO against the deployed page.
- Renders correctly 360 px → ultrawide; no horizontal scroll at any width; screenshots stay legible on mobile (rows stack, image first).
- `prefers-reduced-motion` verified by toggling the OS/devtools setting: no entrance animation, content fully visible.
- Keyboard-only pass: all links/buttons reachable, focus visible, anchors navigate.
- Both download buttons tested end-to-end after release upload: HTTP 200, correct filename, ~91 MB received.
- Published SHA-256 hashes match `Get-FileHash` output of the uploaded assets.
- Every image has accurate alt text; page validates as semantic HTML.
- Gut check vs Linear/Vercel/Apple side by side; no fabricated claims anywhere.

## 10. Out of scope

Multiple pages/routes; blog/docs/changelog; analytics or any tracking; newsletter/email capture; testimonials or social proof of any kind; Mac/Linux/web versions; auto-update infrastructure; code signing (noted as future improvement); localization.

## 11. Deferred decisions (non-blocking, resolved at launch)

- **Exact domain name** — Jassem picks/buys at launch (~$10–20/yr). Build uses relative URLs for internal assets; canonical/OG URLs must be absolute for social scrapers, so they point at the `<username>.github.io/<repo>` address until the domain exists, then swap. Resolution path: registrar walkthrough + 2 DNS records + CNAME file.
- **Favicon source** — extract the icon embedded in `..\drivescope\dist\DriveScope 0.1.0.exe`; if the largest embedded size is too small/soft, fall back to a designed "D" lens mark in accent blue on `#16181d`. Either way the site ships with `favicon.ico` + `icon.svg`.
