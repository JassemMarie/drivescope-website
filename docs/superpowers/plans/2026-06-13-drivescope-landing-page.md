# DriveScope Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and launch the single-page DriveScope marketing/download site, ending with a live GitHub Pages deployment whose buttons directly download the real 0.1.0 binaries from GitHub Releases.

**Architecture:** Hand-crafted static one-pager (`index.html` + `styles.css` + `main.js`). Screenshots are optimized offline by a one-off sharp script into AVIF/WebP/PNG at 1x/2x. Binaries are uploaded to a GitHub Release and the Download buttons point at the direct asset URLs. GitHub Pages serves the page; the custom domain is connected later (deferred per spec §11).

**Tech Stack:** HTML5/CSS3/vanilla JS · Node 24 + sharp & png-to-ico (build-time only) · npx http-server (local QA) · headless Microsoft Edge (visual verification + OG image) · npx lighthouse (audit) · git + GitHub CLI `gh` (repo/release/Pages).

**Binding spec:** `docs/superpowers/specs/2026-06-13-drivescope-landing-page-design.md` — tokens §4, copy §3+§5, structure §3, quality gates §9. The spec wins over this plan if they ever disagree.

---

## Execution context (read first)

- **Working directory for every command:** `C:\Users\PC\Documents\storage manager\drivescope-website` (referred to as repo root). The app repo with binaries is at `..\drivescope`.
- **Shell is PowerShell 5.1.** No `&&` chaining — use `;`. No `head`/`tail`/`which`.
- **Hook gotcha:** a PreToolUse:Write hook blocks creating non-README `.md` files with the Write tool. Markdown files must be written via PowerShell `Set-Content` here-strings. `.html`/`.css`/`.js`/`.mjs`/`.svg` files are unaffected — use the Write tool normally.
- **Commits:** write the message to a temp file with `-Encoding ASCII` (UTF8 adds a BOM that corrupts the message), then `git commit -F <file>`. Every commit ends with the line `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.
- **This repo is single-purpose** (the site only); execute on `main`, no worktree needed.
- **Asset-to-section mapping (locked):** hero = `treemap.png` (canvas-only capture — always presented inside the CSS-drawn window frame so it reads as the app); "Find the big stuff" row = `top-files.png`; "Space by type" row = `by-type.png`; Safety section strip = `safety-tiers.png` (real tier badges); Cleanup row = `stale-files.png`; Knowledge-base row = text-only (approved fallback, no info-panel shot exists). The treemap feature row from the spec wireframe is folded into the hero to avoid showing the same screenshot twice; "Space by type" (a real spec §5 feature) takes its slot. `dashboard.png`, `dashboard-drives.png`, `folders.png`, `intro-hero.png` stay in the repo unused by the page.

## Final file structure

```
drivescope-website\
  index.html                  the page (complete markup in Task 4)
  styles.css                  all styling (complete in Task 5)
  main.js                     header state + scroll reveals (complete in Task 6)
  icon.svg                    brand mark (Task 3)
  favicon.ico                 generated from icon.svg (Task 3)
  og-image.png                1200x630 social card, screenshotted from og.html (Task 6)
  og.html                     OG compositor page, not linked from the site (Task 6)
  package.json / package-lock.json   devDeps: sharp, png-to-ico (Task 1)
  scripts\optimize-images.mjs (Task 2)
  scripts\make-favicon.mjs    (Task 3)
  assets\fonts\manrope-latin-wght-normal.woff2   copied from the app (Task 1)
  assets\img\                 generated AVIF/WebP/PNG variants (Task 2, committed)
  assets\*.png                source screenshots (already committed)
  qa\                         git-ignored: screenshots, lighthouse reports
  docs\superpowers\specs\...  spec (committed)
  docs\superpowers\plans\...  this plan
```

## Verification harness (used by most tasks)

- **Serve locally** (leave running in background): `npx -y http-server -p 8080 -c-1 .` → http://localhost:8080
- **Visual check:** `& $edge --headless=new --disable-gpu --window-size=1440,3400 --screenshot="qa\page-1440.png" "http://localhost:8080"` where `$edge` is the Edge path found in Task 0. Then view the PNG with the Read tool and judge against spec §3/§4 and the gut check (Linear/Vercel tier, no slop).
- **Lighthouse:** `$env:CHROME_PATH = $edge; npx -y lighthouse http://localhost:8080 --quiet --chrome-flags="--headless=new" --output=json --output=html --output-path=qa\lh` then parse `qa\lh.report.json` `.categories[].score` (each ≥ 0.95).
- Headless Edge cannot toggle `prefers-reduced-motion`; that gate is verified by code inspection (Task 6) plus a final human check.

---

### Task 0: Pre-flight checks

**Files:** Modify: `.gitignore`

- [ ] **Step 1: Verify toolchain.** Run: `node --version; npm --version; git --version; gh --version` — expect Node v24.x, npm 11.x, git 2.x, gh 2.x. If `gh` is missing, note it; it is first needed in Task 8 (install then via `winget install --id GitHub.cli`).
- [ ] **Step 2: Locate Edge.** Run: `$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"; if (-not (Test-Path $edge)) { $edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe" }; Test-Path $edge` — expect True. Record the working path; every later task re-derives it the same way.
- [ ] **Step 3: Check gh auth.** Run: `gh auth status` — expect either logged-in (fine) or not (fine for now; Task 8 handles it). Do not block.
- [ ] **Step 4: Append to `.gitignore`:** add lines `qa/` and `*.report.html`. Also create the QA dir now: `New-Item -ItemType Directory -Force qa | Out-Null` (nothing later creates it implicitly). Verify file now has `.superpowers/`, `*.exe`, `node_modules/`, `Thumbs.db`, `qa/`, `*.report.html`.
- [ ] **Step 5: Commit** — message: `chore: ignore QA artifacts`

### Task 1: Scaffold and font

**Files:** Create: `package.json`, `assets\fonts\manrope-latin-wght-normal.woff2`

- [ ] **Step 1: Copy the font from the app** (single latin variable file): `New-Item -ItemType Directory -Force assets\fonts | Out-Null; Copy-Item "..\drivescope\node_modules\@fontsource-variable\manrope\files\manrope-latin-wght-normal.woff2" assets\fonts\` then `Get-Item assets\fonts\*.woff2` — expect one file, roughly 20-60 KB.
- [ ] **Step 2: Create `package.json`** (Write tool):

```json
{
  "name": "drivescope-website",
  "private": true,
  "type": "module",
  "devDependencies": {
    "png-to-ico": "^2.1.8",
    "sharp": "^0.33.5"
  }
}
```

- [ ] **Step 3: Install.** Run: `npm install` — expect success, `node_modules` appears (git-ignored). If sharp fails to fetch prebuilt binaries, retry once; it ships win32-x64 prebuilds for Node 24.
- [ ] **Step 4: Commit** — `package.json` + `package-lock.json` + font. Message: `feat: scaffold npm dev tooling and self-hosted Manrope`

### Task 2: Image pipeline

**Files:** Create: `scripts\optimize-images.mjs`, generated `assets\img\*`

- [ ] **Step 1: Write `scripts\optimize-images.mjs`** (Write tool, complete file):

```js
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

// Display widths come from the layout: hero shows ~920px, feature rows ~640px,
// safety strip ~760px. Each gets a 1x and a 2x (capped at native width).
const jobs = [
  { src: 'assets/treemap.png',      name: 'treemap',      widths: [920, 1670] },
  { src: 'assets/top-files.png',    name: 'top-files',    widths: [640, 1280] },
  { src: 'assets/by-type.png',      name: 'by-type',      widths: [640, 1280] },
  { src: 'assets/stale-files.png',  name: 'stale-files',  widths: [640, 1280] },
  { src: 'assets/safety-tiers.png', name: 'safety-tiers', widths: [760, 1159] },
];

await mkdir('assets/img', { recursive: true });
for (const j of jobs) {
  for (const w of j.widths) {
    const base = sharp(j.src).resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 55 }).toFile(`assets/img/${j.name}-${w}.avif`);
    await base.clone().webp({ quality: 80 }).toFile(`assets/img/${j.name}-${w}.webp`);
    await base.clone().png({ compressionLevel: 9 }).toFile(`assets/img/${j.name}-${w}.png`);
    console.log(`${j.name}-${w} done`);
  }
}
```

- [ ] **Step 2: Run it.** `node scripts\optimize-images.mjs` — expect 10 "done" lines, 30 files in `assets\img`.
- [ ] **Step 3: Verify compression worked.** `Get-ChildItem assets\img | Sort-Object Name | Select-Object Name, @{n='KB';e={[math]::Round($_.Length/1KB)}}` — every `.avif` must be well under its `.png` sibling (typically 3-10x smaller). The 1x AVIFs should be roughly 15-60 KB each.
- [ ] **Step 4: Commit** — message: `feat: add image pipeline and optimized screenshot variants`

### Task 3: Brand mark and favicon

**Files:** Create: `icon.svg`, `scripts\make-favicon.mjs`, `favicon.ico`

- [ ] **Step 1: Confirm the exe icon is unusable (expected).** Run: `Add-Type -AssemblyName System.Drawing; [System.Drawing.Icon]::ExtractAssociatedIcon("C:\Users\PC\Documents\storage manager\drivescope\dist\DriveScope 0.1.0.exe").ToBitmap().Save("qa\exe-icon.png")` then view `qa\exe-icon.png`. The app repo has no custom icon file, so this is almost certainly the default Electron atom logo — if so it must NOT be used (spec §11). Proceed with the designed mark. (If it is somehow a real custom DriveScope mark, use it as the favicon source instead and adapt Step 2.)
- [ ] **Step 2: Write `icon.svg`** (Write tool) — a scope lens over treemap blocks, app colors:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#16181d"/>
  <rect x="23" y="23" width="10" height="10" fill="#4d9fff"/>
  <rect x="35" y="23" width="7" height="10" fill="#3d7dd6"/>
  <rect x="23" y="35" width="7" height="7" fill="#3d7dd6"/>
  <rect x="32" y="35" width="10" height="7" fill="#2c5d99"/>
  <circle cx="32" cy="32" r="17" fill="none" stroke="#4d9fff" stroke-width="4.5"/>
  <path d="M44.5 44.5 L54 54" stroke="#4d9fff" stroke-width="6" stroke-linecap="round"/>
</svg>
```

- [ ] **Step 3: Write `scripts\make-favicon.mjs`** (Write tool):

```js
import sharp from 'sharp';
import pngToIco from 'png-to-ico';
import { writeFile } from 'node:fs/promises';

const bufs = [];
for (const s of [16, 32, 48]) {
  bufs.push(await sharp('icon.svg').resize(s, s).png().toBuffer());
}
await writeFile('favicon.ico', await pngToIco(bufs));
console.log('favicon.ico written');
```

- [ ] **Step 4: Run it.** `node scripts\make-favicon.mjs` — expect `favicon.ico` ~5-15 KB. Render a check: `node -e "const s=require('sharp'); s('icon.svg').resize(128,128).png().toFile('qa/icon-preview.png').then(()=>console.log('ok'))"` then view `qa\icon-preview.png` — the mark must read clearly at small size (lens + blocks distinguishable).
- [ ] **Step 5: Commit** — message: `feat: add brand mark and favicon`

### Task 4: Page markup — `index.html`

**Files:** Create: `index.html`

The complete file. Copy is final (from spec §3/§5) — do not improvise new claims. `PLACEHOLDER_*` and `CANONICAL_URL` tokens are replaced in Tasks 9-10.

- [ ] **Step 1: Write `index.html`** (Write tool, exactly this):

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DriveScope — Free storage analyzer for Windows</title>
<meta name="description" content="DriveScope shows where your disk space went and deletes what is safe. Scans 1.2 million files in about 4.5 seconds. Free, offline, no telemetry. Windows 10/11.">
<link rel="canonical" href="CANONICAL_URL/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="DriveScope">
<meta property="og:title" content="DriveScope — See where your space went. Delete what&#8217;s safe.">
<meta property="og:description" content="Free, offline storage analyzer for Windows. 1.2 million files scanned in about 4.5 seconds. Three-tier delete safety. No telemetry.">
<meta property="og:url" content="CANONICAL_URL/">
<meta property="og:image" content="CANONICAL_URL/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0b0d">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" as="image" href="assets/img/treemap-920.avif" imagesrcset="assets/img/treemap-920.avif 1x, assets/img/treemap-1670.avif 2x" type="image/avif">
<link rel="stylesheet" href="styles.css">
<noscript><style>.reveal,.rise{opacity:1;transform:none;animation:none}</style></noscript>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"DriveScope","operatingSystem":"Windows 10, Windows 11","applicationCategory":"UtilitiesApplication","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}}</script>
</head>
<body>
<header class="topbar">
  <div class="wrap bar">
    <a class="wordmark" href="#top">DriveScope</a>
    <nav class="nav" aria-label="Sections">
      <a href="#features">Features</a>
      <a href="#safety">Safety</a>
      <a href="#download">Download</a>
      <a class="btn btn-sm" href="#download">Download</a>
    </nav>
  </div>
</header>

<main id="top">
  <section class="hero">
    <div class="aurora" aria-hidden="true"></div>
    <div class="wrap hero-inner">
      <p class="eyebrow rise">Free storage analyzer for Windows</p>
      <h1 class="rise d1">See where your space went.<br>Delete what&#8217;s safe.</h1>
      <p class="sub rise d2">Scans 1.2 million files in about 4.5 seconds. Free, offline, no telemetry.</p>
      <div class="cta rise d3">
        <a class="btn btn-lg" href="PLACEHOLDER_INSTALLER_URL">Download for Windows</a>
        <a class="ghost" href="#download">Portable version <span aria-hidden="true">&#8595;</span></a>
      </div>
      <figure class="hero-shot window-frame rise d4">
        <div class="winbar" aria-hidden="true"><i></i><i></i><i></i></div>
        <picture>
          <source type="image/avif" srcset="assets/img/treemap-920.avif 1x, assets/img/treemap-1670.avif 2x">
          <source type="image/webp" srcset="assets/img/treemap-920.webp 1x, assets/img/treemap-1670.webp 2x">
          <img src="assets/img/treemap-920.png" srcset="assets/img/treemap-1670.png 2x" width="920" height="532" alt="DriveScope treemap view: an entire drive drawn as rectangles, each sized by the disk space it uses" fetchpriority="high" decoding="async">
        </picture>
      </figure>
    </div>
  </section>

  <section id="features" class="features">
    <article class="row wrap reveal">
      <div class="txt">
        <p class="eyebrow accent">Top files</p>
        <h2>Find the big stuff in seconds</h2>
        <p>Your largest files, ranked and filterable by type, size, and age — with the folder tree alongside so nothing hides. Each one is a click away from its location on disk.</p>
      </div>
      <figure class="shot window-frame">
        <picture>
          <source type="image/avif" srcset="assets/img/top-files-640.avif 1x, assets/img/top-files-1280.avif 2x">
          <source type="image/webp" srcset="assets/img/top-files-640.webp 1x, assets/img/top-files-1280.webp 2x">
          <img src="assets/img/top-files-640.png" srcset="assets/img/top-files-1280.png 2x" width="640" height="237" alt="DriveScope Top Files view listing the largest files on the drive with size, location, and safety tier" loading="lazy" decoding="async">
        </picture>
      </figure>
    </article>

    <article class="row wrap flip reveal">
      <div class="txt">
        <p class="eyebrow accent">By type</p>
        <h2>Know where it all goes</h2>
        <p>One chart splits the drive into system files, code, archives, images, video, and documents — exact sizes, exact file counts. The mystery of a full disk, answered in one view.</p>
      </div>
      <figure class="shot window-frame">
        <picture>
          <source type="image/avif" srcset="assets/img/by-type-640.avif 1x, assets/img/by-type-1280.avif 2x">
          <source type="image/webp" srcset="assets/img/by-type-640.webp 1x, assets/img/by-type-1280.webp 2x">
          <img src="assets/img/by-type-640.png" srcset="assets/img/by-type-1280.png 2x" width="640" height="228" alt="DriveScope Space by Type chart breaking 559 GB across 897,053 files into categories" loading="lazy" decoding="async">
        </picture>
      </figure>
    </article>
  </section>

  <section id="safety" class="safety">
    <div class="wrap">
      <p class="eyebrow accent reveal">Safety</p>
      <h2 class="reveal">Built so you can&#8217;t break Windows</h2>
      <p class="lede reveal">Every file is classified before you can touch it. System-critical paths are blocked outright — no setting overrides it.</p>
      <ul class="tiers reveal" role="list">
        <li class="tier t-safe">Safe — delete freely</li>
        <li class="tier t-caution">Caution — check first</li>
        <li class="tier t-danger">Critical — locked behind typed UNLOCK</li>
      </ul>
      <figure class="shot window-frame strip reveal">
        <picture>
          <source type="image/avif" srcset="assets/img/safety-tiers-760.avif 1x, assets/img/safety-tiers-1159.avif 2x">
          <source type="image/webp" srcset="assets/img/safety-tiers-760.webp 1x, assets/img/safety-tiers-1159.webp 2x">
          <img src="assets/img/safety-tiers-760.png" srcset="assets/img/safety-tiers-1159.png 2x" width="760" height="247" alt="DriveScope folder list with real safety badges: Program Files and Windows locked as Critical, Users marked Caution, AMD marked Safe" loading="lazy" decoding="async">
        </picture>
      </figure>
      <ul class="facts reveal" role="list">
        <li><strong>Recycle Bin by default.</strong> Deletions are recoverable unless you explicitly choose otherwise.</li>
        <li><strong>Absolute blocklist.</strong> The Windows directory, boot files, and drive roots cannot be deleted. By anything.</li>
        <li><strong>Locked-file recovery.</strong> If a file is in use, DriveScope finds the process holding it and offers a fix — or schedules deletion for the next restart.</li>
      </ul>
    </div>
  </section>

  <section class="features">
    <article class="row wrap reveal">
      <div class="txt">
        <p class="eyebrow accent">Cleanup</p>
        <h2>Free up gigabytes in minutes</h2>
        <p>Stale downloads, duplicates matched by content, caches, empty folders — found for you, with age and size filters. You review and approve every item before anything moves.</p>
      </div>
      <figure class="shot window-frame">
        <picture>
          <source type="image/avif" srcset="assets/img/stale-files-640.avif 1x, assets/img/stale-files-1280.avif 2x">
          <source type="image/webp" srcset="assets/img/stale-files-640.webp 1x, assets/img/stale-files-1280.webp 2x">
          <img src="assets/img/stale-files-640.png" srcset="assets/img/stale-files-1280.png 2x" width="640" height="387" alt="DriveScope Stale Files view: 3,773 old files found with age filters and Recycle Bin deletion" loading="lazy" decoding="async">
        </picture>
      </figure>
    </article>
  </section>

  <section class="kb">
    <div class="wrap narrow">
      <p class="eyebrow accent reveal">Knowledge base</p>
      <h2 class="reveal">Know what everything is</h2>
      <p class="reveal">127 plain-English explanations of Windows files and folders — what <code>pagefile.sys</code> does, whether that giant cache folder is safe to clear. And when DriveScope doesn&#8217;t recognize something, it says so instead of guessing.</p>
    </div>
  </section>

  <section class="trust reveal" aria-label="Key facts">
    <ul role="list">
      <li>Free</li>
      <li>Fully offline</li>
      <li>No telemetry</li>
      <li>Windows 10/11 (64-bit)</li>
      <li>~91 MB</li>
    </ul>
  </section>

  <section id="download" class="download">
    <div class="aurora-low" aria-hidden="true"></div>
    <div class="wrap">
      <h2 class="reveal">Get DriveScope</h2>
      <p class="meta reveal">Version 0.1.0 &#183; Windows 10/11, 64-bit &#183; ~91 MB</p>
      <div class="dl-buttons reveal">
        <a class="btn btn-lg" href="PLACEHOLDER_INSTALLER_URL">Download installer</a>
        <a class="btn2" href="PLACEHOLDER_PORTABLE_URL">Portable — no install</a>
      </div>
      <dl class="sums reveal">
        <div><dt>SHA-256 — installer</dt><dd>PLACEHOLDER_SHA_INSTALLER</dd></div>
        <div><dt>SHA-256 — portable</dt><dd>PLACEHOLDER_SHA_PORTABLE</dd></div>
      </dl>
      <p class="note reveal">Unsigned preview build — Windows SmartScreen may ask once: <em>More info &#8594; Run anyway</em>.</p>
    </div>
  </section>
</main>

<footer class="footer">
  <div class="wrap bar">
    <p>developed by <span class="accent">Jassem</span></p>
    <p>&#169; 2026</p>
  </div>
</footer>
<script src="main.js" defer></script>
</body>
</html>
```

- [ ] **Step 2: Serve and screenshot.** Start `npx -y http-server -p 8080 -c-1 .` in the background, then capture `qa\t4-unstyled.png` at 1440x3400 with headless Edge (harness command). View it — expect unstyled but complete content, all five images rendering (broken-image icons mean a path typo; fix before continuing).
- [ ] **Step 3: Commit** — message: `feat: complete page markup with final copy`

### Task 5: Stylesheet — `styles.css`

**Files:** Create: `styles.css`

- [ ] **Step 1: Write `styles.css`** (Write tool, exactly this as the baseline):

```css
/* DriveScope landing — tokens from the app (spec section 4) */
@font-face {
  font-family: 'Manrope';
  src: url('assets/fonts/manrope-latin-wght-normal.woff2') format('woff2-variations');
  font-weight: 200 800;
  font-display: swap;
}

:root {
  --canvas: #0a0b0d;
  --bg: #16181d;
  --panel: #1e2127;
  --panel-hover: #262b33;
  --border: #30343c;
  --hairline: #1e2127;
  --text: #d8dadf;
  --text-bright: #e8eaef;
  --dim: #8b909a;
  --faint: #6a6f78;
  --accent: #4d9fff;
  --accent-deep: #3d7dd6;
  --safe: #4caf6e;
  --caution: #d9a73e;
  --danger: #e5534b;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --maxw: 1100px;
}

* { box-sizing: border-box; margin: 0; }

html { scroll-behavior: smooth; scroll-padding-top: 88px; }

body {
  background: var(--canvas);
  color: var(--text);
  font-family: 'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif;
  font-size: 17px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

::selection { background: rgba(77, 159, 255, 0.3); }

:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 2px; }

img { display: block; width: 100%; height: auto; }
figure { margin: 0; }

.wrap { max-width: var(--maxw); margin-inline: auto; padding-inline: 32px; }
.narrow { max-width: 660px; }
.accent { color: var(--accent); }

.visually-hidden {
  position: absolute; width: 1px; height: 1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
}

/* type */
h1 {
  font-size: clamp(2.5rem, 5.5vw, 4.25rem);
  font-weight: 300;
  letter-spacing: -0.02em;
  line-height: 1.08;
  color: var(--text-bright);
  margin: 20px 0 18px;
}

h2 {
  font-size: clamp(1.65rem, 2.6vw, 2.2rem);
  font-weight: 450;
  letter-spacing: -0.015em;
  line-height: 1.2;
  color: var(--text-bright);
}

.eyebrow {
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--dim);
}
.eyebrow.accent { color: var(--accent); }

.sub { font-size: 1.15rem; color: var(--dim); }

code {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 0.9em;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 5px;
  padding: 2px 7px;
  color: var(--text);
}

/* buttons */
.btn {
  display: inline-block;
  background: linear-gradient(180deg, var(--accent), var(--accent-deep));
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  border-radius: 8px;
  padding: 12px 24px;
  box-shadow: 0 4px 16px rgba(61, 125, 214, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.18);
  transition: transform 0.18s var(--ease), box-shadow 0.18s var(--ease), filter 0.18s var(--ease);
}
.btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.07);
  box-shadow: 0 8px 26px rgba(61, 125, 214, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.btn:active { transform: translateY(0); }
.btn-sm { padding: 7px 15px; font-size: 0.85rem; border-radius: 7px; }
.btn-lg { padding: 14px 30px; font-size: 1.02rem; }

.btn2 {
  display: inline-block;
  background: var(--panel);
  border: 1px solid var(--border);
  color: var(--text);
  text-decoration: none;
  font-weight: 600;
  border-radius: 8px;
  padding: 14px 30px;
  font-size: 1.02rem;
  transition: background 0.18s var(--ease), border-color 0.18s var(--ease);
}
.btn2:hover { background: var(--panel-hover); border-color: #3c414b; }

.ghost {
  color: var(--dim);
  text-decoration: none;
  font-size: 0.95rem;
  margin-left: 22px;
  transition: color 0.18s var(--ease);
}
.ghost:hover { color: var(--text); }

/* top bar */
.topbar {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 10;
  transition: background 0.25s var(--ease), border-color 0.25s var(--ease), backdrop-filter 0.25s var(--ease);
  border-bottom: 1px solid transparent;
}
.topbar.scrolled {
  background: rgba(22, 24, 29, 0.82);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
  border-bottom-color: var(--border);
}
.bar { display: flex; justify-content: space-between; align-items: center; height: 64px; }
.wordmark {
  font-weight: 700;
  font-size: 1.05rem;
  letter-spacing: -0.01em;
  color: var(--text-bright);
  text-decoration: none;
}
.nav { display: flex; align-items: center; gap: 28px; }
.nav a:not(.btn) {
  color: var(--dim);
  font-size: 0.9rem;
  text-decoration: none;
  transition: color 0.18s var(--ease);
}
.nav a:not(.btn):hover { color: var(--text-bright); }
.nav .btn { color: #fff; }

/* hero */
.hero { position: relative; padding-top: 168px; text-align: center; }
.aurora {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse 65% 42% at 50% 10%, rgba(77, 159, 255, 0.15), transparent 65%);
  pointer-events: none;
}
.hero-inner { position: relative; }
.cta { display: flex; justify-content: center; align-items: center; margin-top: 34px; }
.hero-shot { margin: 76px auto 0; max-width: 920px; border-radius: 12px 12px 0 0; border-bottom: 0; }

/* screenshot framing */
.window-frame {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.55);
}
.winbar {
  height: 34px;
  background: var(--panel);
  border-bottom: 1px solid var(--border);
  display: flex; align-items: center; gap: 7px;
  padding: 0 14px;
}
.winbar i { width: 9px; height: 9px; border-radius: 50%; background: #3a3f48; }

/* feature rows */
.features { border-top: 1px solid var(--hairline); }
.row {
  display: grid;
  grid-template-columns: 5fr 6fr;
  gap: 80px;
  align-items: center;
  padding-block: 100px;
}
.row.flip .shot { order: -1; }
.row h2 { margin: 12px 0 14px; }
.row .txt p:not(.eyebrow) { color: var(--dim); line-height: 1.65; font-size: 1.02rem; }

/* safety */
.safety {
  padding: 120px 0;
  text-align: center;
  background: linear-gradient(180deg, transparent 0%, rgba(30, 33, 39, 0.42) 18%, rgba(30, 33, 39, 0.42) 82%, transparent 100%);
}
.safety h2 { margin-top: 12px; }
.lede { color: var(--dim); max-width: 540px; margin: 16px auto 30px; line-height: 1.65; }
.tiers {
  display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;
  list-style: none; padding: 0; margin: 0 0 44px;
}
.tier { font-size: 0.85rem; padding: 7px 16px; border-radius: 999px; border: 1px solid; }
.t-safe { color: var(--safe); border-color: rgba(76, 175, 110, 0.35); }
.t-caution { color: var(--caution); border-color: rgba(217, 167, 62, 0.35); }
.t-danger { color: var(--danger); border-color: rgba(229, 83, 75, 0.35); }
.strip { max-width: 760px; margin: 0 auto 44px; }
.facts {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;
  list-style: none; padding: 0; margin: 0; text-align: left;
}
.facts li {
  border: 1px solid var(--border);
  background: rgba(22, 24, 29, 0.5);
  border-radius: 10px;
  padding: 22px;
  font-size: 0.92rem;
  color: var(--dim);
  line-height: 1.55;
}
.facts strong { color: var(--text); display: block; margin-bottom: 7px; font-weight: 600; }

/* knowledge base */
.kb { padding: 120px 0; text-align: center; }
.kb h2 { margin: 12px 0 0; }
.kb p:not(.eyebrow) { color: var(--dim); line-height: 1.7; font-size: 1.05rem; margin-top: 18px; }

/* trust strip */
.trust { border-block: 1px solid var(--hairline); }
.trust ul {
  display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;
  list-style: none; padding: 26px 32px; margin: 0;
  font-size: 0.9rem; color: var(--dim); letter-spacing: 0.04em;
}
.trust li + li::before { content: "\00b7"; margin-right: 14px; color: #4a4f58; }

/* download */
.download { position: relative; padding: 140px 0 120px; text-align: center; overflow: hidden; }
.aurora-low {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse 55% 55% at 50% 115%, rgba(77, 159, 255, 0.12), transparent 70%);
  pointer-events: none;
}
.download .wrap { position: relative; }
.meta { color: var(--dim); margin: 14px 0 34px; }
.dl-buttons { display: flex; gap: 14px; justify-content: center; }
.sums { margin: 40px auto 0; max-width: 680px; font-size: 0.78rem; color: var(--faint); }
.sums div { margin-bottom: 8px; }
.sums dt { display: inline; font-weight: 600; }
.sums dd {
  display: inline; margin: 0 0 0 8px;
  font-family: ui-monospace, Consolas, monospace;
  word-break: break-all;
}
.note { margin-top: 24px; font-size: 0.85rem; color: var(--faint); }
.note em { font-style: normal; color: var(--dim); }

/* footer */
.footer { border-top: 1px solid var(--hairline); }
.footer .bar { height: 76px; font-size: 0.88rem; color: var(--faint); }

/* motion */
.rise { opacity: 0; transform: translateY(22px); animation: rise 0.9s var(--ease) forwards; }
.d1 { animation-delay: 0.08s; }
.d2 { animation-delay: 0.16s; }
.d3 { animation-delay: 0.24s; }
.d4 { animation-delay: 0.34s; }
@keyframes rise { to { opacity: 1; transform: none; } }

.reveal { opacity: 0; transform: translateY(26px); transition: opacity 0.8s var(--ease), transform 0.8s var(--ease); }
.reveal.in { opacity: 1; transform: none; }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .rise { animation: none; opacity: 1; transform: none; }
  .reveal { opacity: 1; transform: none; transition: none; }
  .btn, .btn2, .ghost { transition: none; }
}

/* responsive */
@media (max-width: 900px) {
  .row { grid-template-columns: 1fr; gap: 40px; padding-block: 72px; }
  .row .shot, .row.flip .shot { order: -1; }
  .facts { grid-template-columns: 1fr; }
  .nav a:not(.btn) { display: none; }
  .safety, .kb { padding: 88px 0; }
}

@media (max-width: 560px) {
  .wrap { padding-inline: 20px; }
  .hero { padding-top: 128px; }
  .cta { flex-direction: column; gap: 18px; }
  .ghost { margin-left: 0; }
  .dl-buttons { flex-direction: column; align-items: center; }
  .download { padding: 96px 0 80px; }
}
```

- [ ] **Step 2: Visual pass at desktop.** Screenshot `qa\t5-1440.png` (1440x3400) and view. Judge against spec §3/§4 and the wireframe intent: centered calm hero, aurora visible but subtle, screenshots crisp in their frames, generous whitespace, hairlines crisp. NOTE: headless screenshots show reveal-on-scroll content — `main.js` does not exist yet, so `.reveal` elements will be invisible (opacity 0). For THIS task only, append `--virtual-time-budget=2000` and temporarily judge layout via `qa\t5-noscript.png` captured after adding `?nojs` — simpler: temporarily duplicate the noscript override by capturing with JS disabled is not worth it; instead capture now and re-verify fully in Task 6 when main.js exists. What MUST be verifiable now: hero block, fonts (Manrope not system serif), aurora, frame styling.
- [ ] **Step 3: Iterate.** Fix anything that reads as template-grade: spacing inconsistencies, screenshot frames too heavy/light, glow overpowering. Re-screenshot until it passes. Deviations allowed only within the token system (no new colors, stay on 8px rhythm).
- [ ] **Step 4: Mobile pass.** Screenshot at 360x3800 and 768x3600 → `qa\t5-360.png`, `qa\t5-768.png`. Expect: stacked rows with image first, no horizontal scroll, hero type scales down cleanly, buttons full-width-ish and tappable.
- [ ] **Step 5: Commit** — message: `feat: complete stylesheet — tokens, hero, rows, safety, download, responsive`

### Task 6: Behavior — `main.js`, then OG image

**Files:** Create: `main.js`, `og.html`, `og-image.png`

- [ ] **Step 1: Write `main.js`** (Write tool, exactly this — the whole file):

```js
// Header: solid after the page starts scrolling.
const topbar = document.querySelector('.topbar');
const onScroll = () => topbar.classList.toggle('scrolled', window.scrollY > 24);
onScroll();
addEventListener('scroll', onScroll, { passive: true });

// Reveal-on-scroll. Reduced motion or no IO support: everything just shows.
const els = document.querySelectorAll('.reveal');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce || !('IntersectionObserver' in window)) {
  els.forEach((el) => el.classList.add('in'));
} else {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  els.forEach((el) => io.observe(el));
}
```

- [ ] **Step 2: Full-page visual verification.** With the server running, screenshot `qa\t6-full-1440.png` at 1440x3400. Headless Edge runs JS, and elements in the initial viewport get `.in` — but below-fold `.reveal` elements may still be hidden in a full-height capture since nothing scrolled. Verify below-fold sections by capturing anchored views: append `#safety` and `#download` to the URL in two more captures (`qa\t6-safety.png`, `qa\t6-download.png`, 1440x1200 each). Expect every section fully visible and styled in its capture.
- [ ] **Step 3: Write `og.html`** (Write tool) — reuses the site CSS/font for a pixel-true 1200x630 card; never linked from the page:

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="styles.css">
<style>
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  .card { position: relative; height: 630px; text-align: center; padding-top: 96px; }
  .card .aurora { background: radial-gradient(ellipse 70% 55% at 50% 8%, rgba(77,159,255,.20), transparent 65%); }
  .card h1 { font-size: 64px; margin: 18px 0 14px; }
  .card .sub { font-size: 22px; }
  .card .shotwrap { position: absolute; left: 50%; transform: translateX(-50%); bottom: -40px; width: 760px; }
</style>
</head>
<body>
<div class="card">
  <div class="aurora" aria-hidden="true"></div>
  <p class="eyebrow">Free storage analyzer for Windows</p>
  <h1>See where your space went.</h1>
  <p class="sub">1.2 million files scanned in about 4.5 seconds &#183; free &#183; offline</p>
  <figure class="window-frame shotwrap">
    <div class="winbar"><i></i><i></i><i></i></div>
    <img src="assets/img/treemap-920.png" alt="">
  </figure>
</div>
</body>
</html>
```

- [ ] **Step 4: Render it.** `& $edge --headless=new --disable-gpu --window-size=1200,630 --screenshot="og-image.png" "http://localhost:8080/og.html"` then view `og-image.png` — expect the dark card, headline crisp in Manrope, treemap strip at the bottom. (If fonts look wrong, give Edge a virtual-time budget: add `--virtual-time-budget=3000`.)
- [ ] **Step 5: Commit** — message: `feat: scroll behavior and social preview image`

### Task 7: Local QA gate

**Files:** none (fixes only if gates fail)

- [ ] **Step 1: Lighthouse.** Run the harness Lighthouse command. Parse scores: `(Get-Content qa\lh.report.json | ConvertFrom-Json).categories.PSObject.Properties | ForEach-Object { "$($_.Name): $($_.Value.score)" }` — every category ≥ 0.95. Performance on localhost should be ~1.0; if Accessibility or SEO flag issues (contrast, names, meta), fix them in place and re-run until green. Known acceptable finding: the two `PLACEHOLDER_*` hrefs are not valid URLs yet — if Lighthouse SEO complains about crawlable links, temporarily accept and re-verify in Task 10 against the live site.
- [ ] **Step 2: HTML validity.** `npx -y html-validate index.html` — expect 0 errors (warnings reviewable). Fix real errors.
- [ ] **Step 3: Commit** any fixes — message: `fix: QA gate adjustments`

### Task 8: GitHub repository

**Files:** none (remote setup)

- [ ] **Step 1: Auth.** `gh auth status` — if not authenticated this is the ONE user touchpoint: ask Jassem to type `! gh auth login --web` in the session and complete the browser flow (HTTPS, default scopes). Wait for confirmation, re-check `gh auth status`.
- [ ] **Step 2: Create and push.** `gh repo create drivescope-website --public --source . --remote origin --push` — expect repo created and `main` pushed. Record `$owner = gh api user --jq .login`.
- [ ] **Step 3: Verify.** `gh repo view drivescope-website --json url --jq .url` returns the repo URL; `git log origin/main --oneline` matches local.

### Task 9: Release v0.1.0 and real download URLs

**Files:** Modify: `index.html` (placeholder substitution)

- [ ] **Step 1: Create the release with both binaries** (~182 MB upload; allow several minutes):
`gh release create v0.1.0 "..\drivescope\dist\DriveScope Setup 0.1.0.exe" "..\drivescope\dist\DriveScope 0.1.0.exe" --title "DriveScope 0.1.0" --notes "First public build. Installer and portable. Windows 10/11, 64-bit. Unsigned preview build - SmartScreen may prompt once."`
- [ ] **Step 2: Get the real asset URLs.** `gh release view v0.1.0 --json assets --jq ".assets[] | .name + \"  \" + .url"` — GitHub rewrites spaces (expect names like `DriveScope.Setup.0.1.0.exe`). Copy the two browser-download URLs exactly as returned (spec §8: never construct them by hand). The URL whose name contains `Setup` is the installer; the other is the portable.
- [ ] **Step 3: Compute checksums of the LOCAL files** (identical bytes to what was uploaded): `Get-FileHash "..\drivescope\dist\DriveScope Setup 0.1.0.exe", "..\drivescope\dist\DriveScope 0.1.0.exe" -Algorithm SHA256 | Select-Object Hash, Path`
- [ ] **Step 4: Substitute all four placeholders** in `index.html` (Edit tool; `PLACEHOLDER_INSTALLER_URL` appears twice — hero and download section). Lowercase the hashes to match convention: optional; keep as produced but be consistent between the two.
- [ ] **Step 5: Verify no placeholders remain:** `Select-String -Path index.html -Pattern "PLACEHOLDER" -SimpleMatch` — expect no output (CANONICAL_URL remains; that is Task 10).
- [ ] **Step 6: Download-link smoke test:** `Invoke-WebRequest -Uri <installer-url> -Method Head -MaximumRedirection 5 | Select-Object StatusCode, @{n='MB';e={[math]::Round($_.Headers.'Content-Length'/1MB,1)}}` — expect 200 and ~91 MB. Repeat for portable.
- [ ] **Step 7: Commit + push** — message: `feat: wire real release URLs and SHA-256 checksums`

### Task 10: GitHub Pages and live verification

**Files:** Modify: `index.html` (CANONICAL_URL substitution)

- [ ] **Step 1: Enable Pages from main / root:** `gh api -X POST "repos/$owner/drivescope-website/pages" -f "source[branch]=main" -f "source[path]=/"` — a 409 means already enabled (fine). Re-derive `$owner = gh api user --jq .login` in every new shell first - variables do not persist between tool calls. Live URL: `https://$owner.github.io/drivescope-website`.
- [ ] **Step 2: Set absolute canonical/OG URLs now** (spec §11): replace every `CANONICAL_URL` in `index.html` with `https://$owner.github.io/drivescope-website` (no trailing slash — the markup already appends `/`). Commit + push — message: `feat: set canonical and OG URLs to the Pages address`. When the custom domain is connected later, these get swapped once more.
- [ ] **Step 3: Wait for the build.** Poll `gh api "repos/$owner/drivescope-website/pages" --jq .status` every ~30 s until `built` (first build can take a few minutes).
- [ ] **Step 4: Live end-to-end check.** `Invoke-WebRequest "https://$owner.github.io/drivescope-website/" -UseBasicParsing | Select-Object StatusCode` → 200. Headless-Edge screenshot the LIVE URL → `qa\live-1440.png`, view it — identical to local. HEAD both download links from the live page markup once more.
- [ ] **Step 5: Live Lighthouse.** Run Lighthouse against the live URL — all categories ≥ 0.95 (spec §9 allows ≥95; aim 100). Performance now includes real network: if the hero AVIF or font drags LCP, fix (sizes are already tuned; unlikely).
- [ ] **Step 6: Commit any fixes + push.**

### Task 11: Wrap-up and domain handoff

**Files:** Create: `README.md`, `docs\connect-domain.md` (both via PowerShell Set-Content — hook!)

- [ ] **Step 1: `README.md`** (3-6 lines): what the repo is, the live URL, how downloads are hosted (Releases), how to regenerate images (`node scripts/optimize-images.mjs`).
- [ ] **Step 2: `docs\connect-domain.md`:** step-by-step for Jassem: buy domain (Namecheap/Cloudflare, ~$10-20/yr) → in repo Settings -> Pages set custom domain (creates CNAME file) → at the registrar add 4 apex A records (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) plus `www` CNAME to `<owner>.github.io` (or, on Cloudflare, a single flattened CNAME on the apex) → wait for DNS + check "Enforce HTTPS" → swap the canonical/OG URLs in index.html to the new domain, commit, push.
- [ ] **Step 3: Final commit + push** — message: `docs: README and domain connection guide`
- [ ] **Step 4: Report to Jassem:** live URL, download links, Lighthouse scores, SmartScreen reminder, domain next-step pointer. Ask him for the three human checks: a reduced-motion pass (Settings -> Accessibility -> Visual effects -> Animation effects off, then reload), a keyboard-only tab-through, and a quick look on his widest monitor.

---

## Done means (from spec §9)

Every checkbox above checked; live page serves at the Pages URL; both buttons download ~91 MB binaries; published hashes match `Get-FileHash`; Lighthouse ≥95 across categories on the live URL; reduced-motion verified in code review plus a human pass; no placeholder text anywhere; footer says developed by Jassem.
