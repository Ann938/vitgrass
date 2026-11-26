// Снимок одного блока: node scripts/shot-el.mjs <url> <selector> <out.png> [width]
import { chromium } from "playwright";
const [, , url, sel, out, w = "1440"] = process.argv;
const b = await chromium.launch(process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {});
const p = await b.newPage({ viewport: { width: +w, height: 900 }, deviceScaleFactor: +w < 600 ? 2 : 1 });
await p.goto(url, { waitUntil: "networkidle" });
await p.addStyleTag({ content: "[data-reveal]{opacity:1!important;transform:none!important}" });
const el = p.locator(sel).first();
await el.scrollIntoViewIfNeeded();
await p.waitForTimeout(800);
await el.screenshot({ path: out });
console.log("hscroll", await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth));
await b.close();
