---
name: lighthouse-100
description: Get a site to Lighthouse Performance 100 on mobile and desktop without changing how it looks, with a screenshot design lock, one fix per commit and a PERF.md log. Use when asked for "100/100 page speed", a perfect Lighthouse or PageSpeed score, or to fix Core Web Vitals (LCP, CLS, TBT) on a site whose design is signed off.
---

# Lighthouse 100 without changing the design

Goal: Performance 100 on mobile and desktop, as the median of 3 runs against a production build or the deployed URL. Dev-server numbers mean nothing. The design is signed off: a faster site that looks different is a failure. Accessibility, Best practices and SEO must not drop. Keep going until both medians are 100 or everything left needs the owner's decision.

Work out the inputs from the repo instead of asking: the deployed URL (wrangler/vercel config, README), the key pages (the routes, linked from the nav and the sitemap), and the interactions that must keep working (nav menu, forms, booking embeds, checkout).

## Tools

- `scripts/lh.sh <url> [runs]`: 3 runs per form factor, all categories, prints the medians. For a form factor below 100 it prints the median run's metrics, fixes ranked by savings, and each layout shift with its cause. Reports go to `.lh/` (gitignore it). Pin `LH_VERSION=<x.y.z>` for the whole task so runs compare.
- `assets/design-lock.spec.ts`: Playwright full-page screenshots of every key page at 390 and 1440. Copy to the project root, fill `PAGES`, then `pnpm add -D @playwright/test && npx playwright install chromium`.
- `scripts/font-shift.mjs <base-url> [paths]`: loads each page with web fonts blocked and loaded at Lighthouse's viewports (412x823, 1350x940) and lists first-screen elements that move. Run it from the project root. Exit 1 means something moves.

## 1. Baseline, before changing anything

1. Triage every key page with one run (`lh.sh <url> 1`), then 3 runs on each page below 100. Use one run for the pages already at 100.
2. Record the design lock against the unchanged site: `URL=<url> npx playwright test design-lock.spec.ts --update-snapshots`. Run it again without the flag. If it fails on unchanged code, something on the page is non-deterministic (carousel, video, date, images regenerated from live sites). Mask only that element, note why, and re-record.
3. Commit the lock and its snapshots. From then on, don't update, loosen or delete it. A failing lock means your change altered the design.
4. Start `PERF.md` with the baseline table (page, mobile, desktop, other categories), the Lighthouse version, the lock and its masks.
5. Read the stack's exact versions from the lockfile. Read the framework's and host's official performance docs for those versions, and note what applies, with links. Prefer built-in options over hand-written fixes. Ignore advice written for other versions.

## 2. Loop, one fix at a time

1. Take the top item from `lh.sh` for the failing form factor and read its `details` in the median report.
2. Apply one fix. Build for production. Serve it locally (for example `opennextjs-cloudflare preview`, `next start` or `vite preview`) or deploy it.
3. Run the design lock against that build, and check the interactions. If either fails, fix or revert.
4. Run `lh.sh` again. Scores move by a point or two between runs, so keep the fix only if the median rose or the targeted metric clearly improved and nothing regressed. Commit as `perf: <fix> (desktop 90→100)`. Otherwise revert. Either way, add a line to `PERF.md`.
5. After three failed fixes in a row, stop guessing. Record a trace, read `lcp-breakdown-insight` and `lcp-discovery-insight`, re-check the docs, and change approach.

## Known causes

- **CLS from a web font (`cause: Web font loaded`).** Under Lighthouse's simulated throttling, first paint can come before the font request even starts. Preloading alone can't fix that, so the layout has to be identical in the fallback and in the web font. Run `font-shift.mjs`. The first element it lists is the cause:
  - `max-w-[Nch]` or another `ch` width. `ch` is the width of "0" in whichever font is showing, so the box changes width when the font swaps. Convert to `em` at the loaded font's weight. Measure a `1000ch` box at `font-size:1000px` in that font: `em = N * width / 1e6`. The final layout stays identical, and the design lock proves it.
  - Text that wraps differently in the fallback. next/font generates one fallback face for regular weight (and synthesizes its bold), so headings and body text drift in opposite directions. Define your own fallback family with one `@font-face` per weight range (for example Arial for 100-549 and Arial Bold for 550-900, `size-adjust` per range, ascent and descent overrides = font metric / size-adjust). Put it right after the web font in the font stack. With next/font, name the generated family directly (for example `"GeistSans", "Geist Fallback", system-ui`), because its CSS variable already carries its own fallback, which would always match first. Fit `size-adjust` on the real page text, then scan a few values and keep the one where `font-shift.mjs` moves nothing on the first screen. Retune when hero copy changes.
- **Images:** AVIF/WebP at the same displayed size, correct `sizes`, `fetchpriority="high"` on the LCP image only, never lazy-load the LCP image.
- **JS (TBT):** remove polyfills with a modern browserslist, split heavy client components, load third-party embeds on interaction only if they still do their job.

## Constraints

- Nothing visible changes: fonts, colors, spacing, copy, images, animations and features stay as they are. If an Accessibility fix (such as contrast) would change a color, list it for the owner. Don't apply it.
- Keep the same fonts. Self-hosting, subsetting and preloading them is fine, as long as fallback metric overrides keep anything from shifting. Don't use `font-display: optional` or `block`: those change what visitors see.
- Recompressing images to AVIF or WebP at the same displayed size is fine. If the lock fails, raise the quality until it passes.
- Lighthouse must get the same page real visitors get: no user-agent detection, and no holding content back until after measurement.
- Third-party scripts can be deferred only if they still do their job. Delaying analytics or consent until interaction changes what they record, so ask first.
- Use documented framework options, not workarounds. Major-version upgrades need the owner's approval.

## Finish

- **Done:** both medians are 100 on every key page, the design lock is green, and the other categories are no lower than baseline. If the site is deployed, also report PageSpeed (`curl -s "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=$URL&strategy=mobile&key=$PSI_KEY" | jq '.lighthouseResult.categories.performance.score'`; the keyless quota is often used up) and explain any gap from your local result.
- **Stuck:** if what's left would change the design or needs a decision, stop and list each blocker with its cost in points and the options.
- End `PERF.md` with a summary: scores before and after, each kept fix and what it gained, anything masked in the design lock, and open blockers.

Docs: [performance scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring), [variability](https://github.com/GoogleChrome/lighthouse/blob/main/docs/variability.md), [optimize CLS](https://web.dev/articles/optimize-cls), [optimize LCP](https://web.dev/articles/optimize-lcp), [PSI lab vs field](https://developers.google.com/speed/docs/insights/v5/about).
