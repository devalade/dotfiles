#!/usr/bin/env node
// Usage (from the project root, with @playwright/test installed):
//   node font-shift.mjs <base-url> [path ...]
// Loads each page twice at Lighthouse's viewports, once with web fonts blocked (the fallback
// stays) and once with them loaded, and lists first-screen elements whose box differs.
// Those are what move when the font swaps in: the usual cause of font CLS.
// Set FONT_SHIFT_KEEP to a regex of font URLs to leave loaded (e.g. a mono font you are not tuning).
import { createRequire } from "node:module"

const require = createRequire(`${process.cwd()}/`)
const { chromium } = require("@playwright/test")

const [base, ...args] = process.argv.slice(2)
if (!base) {
	console.error("usage: node font-shift.mjs <base-url> [path ...]")
	process.exit(2)
}
const paths = args.length > 0 ? args : ["/"]
const keep = process.env.FONT_SHIFT_KEEP ? new RegExp(process.env.FONT_SHIFT_KEEP) : null
const VIEWPORTS = [
	{ name: "mobile", width: 412, height: 823 },
	{ name: "desktop", width: 1350, height: 940 },
]

const browser = await chromium.launch()

async function boxes(path, vp, blockFonts) {
	const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
	if (blockFonts) {
		await page.route("**/*", (route) => {
			const req = route.request()
			return req.resourceType() === "font" && !keep?.test(req.url()) ? route.abort() : route.continue()
		})
	}
	await page.goto(new URL(path, base).href, { waitUntil: "load" })
	await page.evaluate(() => document.fonts.ready)
	const out = await page.evaluate((vh) => {
		return [...document.body.querySelectorAll("*")].map((e) => {
			const r = e.getBoundingClientRect()
			const text = (e.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 60)
			return { tag: e.tagName.toLowerCase(), text, top: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), vh }
		})
	}, vp.height)
	await page.close()
	return out
}

let total = 0
for (const vp of VIEWPORTS) {
	for (const path of paths) {
		const loaded = await boxes(path, vp, false)
		const fallback = await boxes(path, vp, true)
		const moved = loaded.filter((a, i) => {
			const b = fallback[i]
			if (!b) {
				return false
			}
			// Visible movement only: a top that changes on screen, or a bottom edge on screen that moves.
			const topMoves = Math.abs(a.top - b.top) > 1 && Math.min(a.top, b.top) < a.vh
			const bottomMoves = Math.abs(a.top + a.h - (b.top + b.h)) > 1 && Math.min(a.top + a.h, b.top + b.h) < a.vh
			return topMoves || bottomMoves
		})
		total += moved.length
		console.log(`${vp.name} ${path}: ${moved.length} first-screen elements move`)
		// The first movers are the cause; everything after them is pushed along.
		for (const a of moved.slice(0, 4)) {
			const b = fallback[loaded.indexOf(a)]
			console.log(`  <${a.tag}> "${a.text}"  top ${b.top}->${a.top}  height ${b.h}->${a.h}  width ${b.w}->${a.w}`)
		}
	}
}
await browser.close()
process.exit(total > 0 ? 1 : 0)
