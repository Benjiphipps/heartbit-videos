// Records the Heartbit sample game (local dev server) frame by frame at 1080x1920, 30 fps, with a fake clock.
// Usage: node rec.js <spec.json>
// spec: { who: "her"|"him", look: "christmas"|"arcade"|"pink"|"matrix", base: "http://localhost:3000",
//         clips: [ { name, steps: [ {go:n} | {rec:ms} | {tap:"text"} | {wait:ms} ] } ], outDir }
// Each clip writes <outDir>/<name>/f%05d.jpg. Clips run in order in ONE game session, so later clips continue where the
// previous one stopped. {go:n} moves n screens forward fast (not recorded). {tap:"text"} clicks the visible button whose
// text contains it. {rec:ms} records. {wait:ms} advances the clock without recording.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const FPS = 30, DT = 1000 / FPS;
const QUIZ = { "Where did we have our first date?": "The taco place", "What do I always order?": "Whatever you're having" };

(async () => {
  const spec = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const base = spec.base || "http://localhost:3000";
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 500, height: 889 }, deviceScaleFactor: 2.16, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-10T12:00:00") });
  await page.goto(`${base}/play?for=${spec.who || "her"}&look=${spec.look || "christmas"}`);
  await page.clock.runFor(1500);
  const game = () => page.frames().find(f => f !== page.mainFrame());
  let fr = game();
  for (let i = 0; i < 20 && !fr; i++) { await page.clock.runFor(200); fr = game(); }

  const screenInfo = () => game().evaluate(() => {
    const s = document.querySelector(".scr.on");
    return s ? s.innerText.replace(/\s+/g, " ").slice(0, 80) : "";
  });
  async function tapText(t) {
    const ok = await game().evaluate(t => {
      const bs = [...document.querySelectorAll(".scr.on button, .scr.on [role=button], .scr.on .chest, .scr.on .tap")]
        .filter(b => b.offsetParent !== null);
      const el = bs.find(b => (b.textContent || "").includes(t)) || (t === "*" ? bs.find(b => !b.classList.contains("next")) : null);
      if (!el) return false;
      el.click(); return true;
    }, t);
    if (!ok) throw new Error("tap target not found: " + t + " on: " + (await screenInfo()));
  }
  async function nextFast() {
    for (let tries = 0; tries < 12; tries++) {
      await page.clock.runFor(2000);
      const r = await game().evaluate(Q => {
        const s = document.querySelector(".scr.on");
        if (!s) return "noscreen";
        const n = s.querySelector(".next.ready");
        if (n) { n.click(); return "next"; }
        // boss quiz: answer right
        const q = Object.keys(Q).find(k => s.innerText.includes(k));
        if (q) {
          const opt = [...s.querySelectorAll("button")].find(b => b.textContent.trim() === Q[q] || b.textContent.includes(Q[q]));
          if (opt && !opt.disabled) { opt.click(); return "answer"; }
        }
        // something the player must tap (chest, boss win, typing)
        const tap = [...s.querySelectorAll("button:not(.next)")].find(b => b.offsetParent && !b.closest("#bk"));
        if (tap && !/SOUND/.test(tap.textContent)) { tap.click(); return "tap"; }
        s.click();
        return "wait";
      }, QUIZ);
      if (r === "next") { await page.clock.runFor(400); return; }
    }
    throw new Error("could not advance from: " + (await screenInfo()));
  }

  const outDir = spec.outDir;
  for (const clip of spec.clips) {
    const dir = path.join(outDir, clip.name);
    fs.mkdirSync(dir, { recursive: true });
    let n = 0;
    for (const st of clip.steps) {
      if (st.go) for (let i = 0; i < st.go; i++) await nextFast();
      if (st.wait) await page.clock.runFor(st.wait);
      if (st.tap) await tapText(st.tap);
      if (st.rec) {
        const frames = Math.round(st.rec / DT);
        for (let i = 0; i < frames; i++) {
          await page.clock.runFor(DT);
          await page.screenshot({ path: path.join(dir, `f${String(n++).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92 });
        }
      }
    }
    console.log(clip.name, n, "frames |", await screenInfo());
  }
  await b.close();
})().catch(e => { console.error("REC FAILED:", e.message); process.exit(1); });
