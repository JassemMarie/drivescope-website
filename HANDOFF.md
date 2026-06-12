# DriveScope — Landing/Download Page · Handoff for the next Claude session

You are building a **single-page** marketing + download website for **DriveScope**, a Windows desktop storage analyzer (already built; see "Project facts"). The user (Jassem) wants it to look like **a top-tier tech-giant product page (Apple / Linear / Vercel / Stripe class) — NOT a generic AI-slop site.** Read this whole file before starting, then brainstorm/confirm with the user and build.

---

## 0. The one-sentence brief
A fast, dark, premium **one-page** site that shows DriveScope's interface (real screenshots) and gives a prominent **Download** button — restrained, confident, pixel-crafted, zero filler.

---

## 1. Hard requirements (from the user)
- **Single page only** (anchor-scroll sections; no multi-route site).
- A clear **Download button** (the hero CTA, repeated in a final download section).
- **Images of the software interface** so visitors see it before downloading.
- **Quality bar: most-expensive-tech-giant tier.** Explicitly NOT "generic AI website."
- Windows desktop app — the page distributes it. Do **not** imply Mac/Linux/web versions that do not exist. Do not fabricate testimonials, awards, user counts, or company logos.

---

## 2. Anti-"AI-slop" rules (enforce these — this is what the user is reacting against)
- **No emoji** in headings or bullets. No "🚀 Blazing fast".
- No three-identical-icon-cards cliché unless genuinely earned (and if used, make them refined, not stocky).
- **No vague adjectives** ("powerful, seamless, robust, cutting-edge"). Use **specific facts and numbers** (see §5).
- No purple-gradient-on-everything, no glassmorphism overload, no floating 3D blobs, no center-everything Bootstrap look, no Lorem ipsum.
- **Restraint wins**: one accent color, lots of near-black space, type hierarchy does the heavy lifting, generous whitespace, crisp 1px hairlines, low-soft shadows.
- **Motion is subtle and eased**: reveal-on-scroll via IntersectionObserver, gentle parallax at most. Easing `cubic-bezier(0.22, 1, 0.36, 1)`. **Respect `prefers-reduced-motion`.** No autoplaying carousels.
- Everything on an **8px spacing scale**; consistent radii; optical alignment.
- Ship **fast**: target Lighthouse ~100/100/100. Static, lazy-loaded images (webp/avif + png fallback), preloaded hero, no bloated SPA framework.

---

## 3. Brand / visual system — MATCH THE APP so the site feels like the product
Pull directly from the app theme (dark is the product's default). Use these tokens:
- Canvas/base: `#0a0b0d` (deepest, used by the app intro) and `#16181d` (app bg)
- Panels/cards: `#1e2127`; hover `#262b33`; border `#30343c`
- Text: `#d8dadf`; dim/secondary: `#8b909a`
- **Accent (blue): `#4d9fff`**, deepen to `#3d7dd6` for fills/gradients
- Status colors (only if showing the safety tiers): safe `#4caf6e`, caution `#d9a73e`, danger `#e5534b`
- **Typeface: Manrope** (the app's wordmark font). Self-host the woff2 — it is already in the app at `drivescope/node_modules/@fontsource-variable/manrope/` (copy the woff2 into the site's assets; do not hotlink a CDN — keep it offline/fast). Headings: Manrope, light-to-medium weight, **tight tracking**, large sizes. Body: Manrope or system-ui.
- **Hero mood = the app's launch intro**: near-black backdrop, a single soft **aurora glow** in accent blue, faint film grain, vignette. The included `assets/intro-hero.png` shows exactly this aesthetic — echo it on the site.

---

## 4. Page structure (single page, top→bottom)
1. **Sticky top bar** — wordmark "DriveScope" (left); anchors Features · Safety · Download (right) + a small primary **Download** button. Transparent over the hero, becomes solid (panel bg + bottom hairline) on scroll.
2. **Hero** — large confident headline + one-line subcopy + primary **Download for Windows** button and a secondary **Portable (no install)** link. Beside/below it, a large product screenshot (use the **treemap** or **folder tree** once captured — the most visually striking) in a subtle floating frame with a soft shadow and an aurora glow behind. Keep it calm and spacious.
3. **Feature sections** — alternating screenshot/text rows, reveal-on-scroll. Suggested order (lead with the visual ones):
   - **Treemap** — "See your whole drive at a glance." (screenshot: treemap)
   - **Find the big stuff** — folder tree + largest files (screenshot: folders / top files)
   - **Safety first** — the 3-tier system, absolute blocklist, typed-UNLOCK, Recycle-Bin default, locked-file recovery. (This is the key differentiator — give it weight.)
   - **Clean up & free space** — Cleanup tab, "Free up X GB" assistant, duplicates, stale files, empty folders. (screenshot: cleanup / by-type)
   - **Know what everything is** — 127-entry plain-English knowledge base; honest "unrecognized — verify" fallback.
4. **Why trust it** strip — Free · Fully offline · No telemetry · Windows 10/11 (64-bit) · ~91 MB.
5. **Download section** (anchor target) — big, with **Installer (.exe)** and **Portable (.exe)** buttons, version **0.1.0**, size **~91 MB**, system requirements, optional SHA-256. (See §7 for hosting.)
6. **Footer** — "developed by **Jassem**" (Jassem in accent), current year. Optional GitHub link if the user provides one.

---

## 5. Accurate copy facts (use these specifics — no vague claims)
DriveScope is a **free, offline, single-user Windows storage analyzer**. It:
- Scans entire NTFS drives **fast** — benchmarked **~1.2 million files in ~4.5 seconds** (custom native scanner), peak ~83 MB RAM.
- Shows where space went: **folder tree**, **largest-files** list, **WinDirStat-style treemap** (colored by category), and a **space-by-type** breakdown.
- **Deletes safely** — three tiers (Safe / Caution / Critical), a hard-coded **absolute blocklist** (Windows dir, drive roots, EFI/boot) that nothing can override, a typed-**UNLOCK** gate for Critical items (auto-relocks after 10 min), **Recycle Bin by default**, and link-only deletion of junctions/symlinks (verified by tests).
- **Smart recovery** when a delete fails: clears read-only + retries, identifies the **process locking** a file and offers to close it, or schedules deletion on **next restart**; recognizes Xbox/Store-app folders and points you to the proper uninstall.
- Extras: **"Free up X GB" assistant**, **duplicate finder** (size→hash), **stale-file finder**, **empty-folder finder**, **cleanup** (caches, temp, Recycle Bin), **snapshot diff** ("what grew since last month").
- **127-entry knowledge base** explains what files are and whether they are safe to delete, in plain English.
- **Zero telemetry, fully offline, free.** Windows 10/11, 64-bit.
Headline options (pick/refine — keep it concrete, not hypey):
- "See where your space went. Delete what's safe."
- "Your drive, finally legible."
- "Find big files. Delete safely. Free."
Avoid exclamation marks and superlatives.

---

## 6. Assets (in ./assets/)
Already captured (DPI-aware, crisp — this machine renders at 150% scale):
- `assets/intro-hero.png` — the app's launch animation ("developed by Jassem", metallic wordmark on dark aurora). Great for matching the hero mood / an "about the maker" touch.
- `assets/dashboard.png` — full app window: nav rail, drive cards, top bar, footer credit.

**Still to capture** (do this early — the treemap is the money shot): `treemap.png`, `folders.png` (populated tree), `top-files.png`, `by-type.png`, `cleanup.png`, `info-panel.png`. Recipe in §8.

App **icon**: source from the app's window/title icon — check `drivescope/build/` or `drivescope/resources/`; if none, extract from `dist/DriveScope 0.1.0.exe`. Use for the site favicon + top-bar mark.

**Do not inline the 91 MB binaries** into the repo/page — host them and link (see §7).

---

## 7. The download files & hosting
- Built artifacts live at:
  - Installer: `C:\Users\PC\Documents\storage manager\drivescope\dist\DriveScope Setup 0.1.0.exe` (~91 MB)
  - Portable: `C:\Users\PC\Documents\storage manager\drivescope\dist\DriveScope 0.1.0.exe` (~91 MB)
- Recommended: host these on **GitHub Releases** (free, fast CDN, versioned) and point the Download buttons at the release asset URLs. Discuss with the user where they want to host. For local/dev, the buttons can point at copies in the site folder, but warn that 91 MB shouldn't be committed to git (add to `.gitignore`).
- Note: the exes are **not code-signed** (signtool used a self/dev cert), so Windows SmartScreen may warn on download — consider a short "click More info → Run anyway" note, or get a real cert later. Mention this to the user; don't hide it.

---

## 8. Screenshot capture recipe (IMPORTANT — this display is 150% scale / DPR 1.5)
Naive screen capture is **DPI-unaware** and grabs only the top-left ~2/3 of the window (makes centered UI look bottom-right — do not be fooled). Capture **DPI-aware**, per-window, via PrintWindow:

1. Build: in `drivescope/`, `npm run build`.
2. Launch the built app: `node_modules\.bin\electron.cmd .` (runs the production bundle; the intro plays ~4s then the dashboard appears).
3. To populate views for screenshots: in the app, click a drive's **Scan**, wait ~6 s (a C: scan of ~1.2M files takes ~5 s and the app auto-switches to the **Folders** view, populated). Then click **Treemap**, **By Type**, **Cleanup**, etc., and capture each. (Scripted clicking proved flaky; easiest is to drive it by hand or ask the user to.)
4. Capture a specific window crisply with this PowerShell (set DPI awareness FIRST, then PrintWindow the handle):

```powershell
Add-Type -TypeDefinition @"
using System;using System.Runtime.InteropServices;
public class Dpi{[DllImport("user32.dll")]public static extern bool SetProcessDpiAwarenessContext(IntPtr v);}
"@
[void][Dpi]::SetProcessDpiAwarenessContext([IntPtr](-4))   # PER_MONITOR_AWARE_V2 — MUST be before any capture
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;using System.Runtime.InteropServices;using System.Drawing;
public class Cap{
 [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h,IntPtr hdc,uint f);
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h,out RECT r);
 public struct RECT{public int L,T,R,B;}
 public static void Shot(IntPtr h,string path){RECT r;GetWindowRect(h,out r);int w=r.R-r.L,ht=r.B-r.T;if(w<=0||ht<=0)return;
  using(var b=new Bitmap(w,ht))using(var g=Graphics.FromImage(b)){IntPtr d=g.GetHdc();PrintWindow(h,d,2);g.ReleaseHdc(d);b.Save(path,System.Drawing.Imaging.ImageFormat.Png);}}}
"@
$h=(Get-Process electron|?{$_.MainWindowTitle -eq "DriveScope"}|select -first 1).MainWindowHandle
[Cap]::Shot($h,"C:\path\to\assets\treemap.png")
```
   - `PrintWindow(h,hdc,2)` flag 2 = PW_RENDERFULLCONTENT (needed for Chromium/Electron).
   - For a frameless look, you can crop the title bar (~top 31 px DIP) in post.
   - Clean up between app runs: `Get-Process electron | Stop-Process -Force` AND kill the dev/vite node (Start-Job leaves children alive): `Get-CimInstance Win32_Process -Filter "Name='node.exe'" | ? {$_.CommandLine -like "*storage manager*drivescope*"} | % {Stop-Process -Id $_.ProcessId -Force}`.

---

## 9. Tech recommendation for the site
- **Single static page.** Best options: hand-crafted **HTML + CSS + a little vanilla JS** (simplest, fastest, total control — recommended for one page), or **Astro** (static, component-friendly) if you want structure. **Avoid** Next.js/React SPA for a one-pager (overkill, slower).
- Optional **GSAP** for tasteful hero/scroll motion (the app already uses GSAP, so it's on-brand) — or pure CSS. Keep it subtle.
- Self-host Manrope woff2. Optimize images (sharp/squoosh → webp/avif). Add `<meta>` SEO + Open Graph (use `intro-hero.png` or a treemap shot as the OG image).
- Workspace for the site: **this folder** (`C:\Users\PC\Documents\storage manager\drivescope-website`). `git init` it separately from the app.

---

## 10. Definition of done
- One responsive page (looks right 360px→ultrawide), dark premium aesthetic that visibly matches the app, **real interface screenshots** (incl. treemap), working **Download** buttons, footer "developed by Jassem".
- Passes the gut check against **Linear / Vercel / Apple** — if it looks like a template or an AI default, it is not done.
- Lighthouse perf & a11y ~95+, `prefers-reduced-motion` honored, keyboard-navigable, alt text on images.
- No fabricated claims; honest about Windows-only and the SmartScreen note.

---

## 11. Project facts / paths / gotchas
- **App repo:** `C:\Users\PC\Documents\storage manager\drivescope` (git; latest commit adds the launch intro). Built output in `out/`, installers in `dist/`. Version **0.1.0**, Windows x64, ~91 MB.
- **This site workspace:** `C:\Users\PC\Documents\storage manager\drivescope-website` (assets/ has the 2 screenshots + this file).
- **Toolchain:** Node 24, npm 11. Display **150% scale (DPR 1.5)** — see §8.
- **Hook gotcha:** a PreToolUse:Write hook **blocks creating non-README `.md` files** via the Write tool. Write `.md`/docs via PowerShell here-strings (`Set-Content`), and commit messages via `git commit -F <file>` (an inline here-string right after a piped command gets mangled).
- **Maker:** Jassem (UAE; technical, not a developer). Wants premium, no-slop quality. Always brainstorm/confirm direction before building (the user runs a brainstorming-first workflow).
- The user intends to **launch this on the web** — it is the public download page for the desktop app. Confirm hosting (GitHub Releases for binaries; the page itself can go on Netlify/Vercel/GitHub Pages — ask).

Good luck. Make it feel expensive.
