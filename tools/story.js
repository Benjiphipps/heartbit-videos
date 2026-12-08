// Renders a 3D story video from a spec with story3d.html. Usage:
//   node story.js <story.json> <out.mp4>            full video (30 fps)
//   node story.js <story.json> <sheet.png> --stills 3,8.5,14   stills at those times, tiled (for checking)
// spec.gpBase: folder holding rec.js gameplay clips (phone screen frames), absolute path.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const FPS = 30;
(async () => {
  const [specPath, out, flag, list] = process.argv.slice(2);
  // --range a:b renders only frames a..b-1 into <out>_frames (used by the parallel runner); --join encodes existing frames
  const range = flag === "--range" ? list.split(":").map(Number) : null;
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"] });
  const page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", e => console.error("PAGE ERROR:", e.message));
  await page.goto("file://" + path.join(__dirname, "story3d.html"));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(([s, base]) => window.setup(s, base), [spec, "file://" + spec.gpBase.replace(/\/?$/, "/")]);
  const work = out + "_frames";
  if (!range && flag !== "--join") fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  if (flag === "--stills") {
    const ts = list.split(",").map(Number);
    for (let i = 0; i < ts.length; i++) {
      await page.evaluate(t => window.render(t), ts[i]);
      await page.screenshot({ path: path.join(work, `s${String(i).padStart(3, "0")}.jpg`), type: "jpeg", quality: 85 });
    }
    const cols = Math.min(ts.length, 6), rows = Math.ceil(ts.length / cols);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", "1", "-i", path.join(work, "s%03d.jpg"), "-vf", `scale=270:-1,tile=${cols}x${rows}`, "-frames:v", "1", out]);
  } else {
    const n = Math.round(spec.duration * FPS), t0 = Date.now();
    const [fa, fb] = range || (flag === "--join" ? [0, 0] : [0, n]);
    for (let f = fa; f < Math.min(fb, n); f++) {
      await page.evaluate(t => window.render(t), f / FPS);
      await page.screenshot({ path: path.join(work, `f${String(f).padStart(5, "0")}.jpg`), type: "jpeg", quality: 90 });
      if (f % 150 === 0) console.log(`frame ${f}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    if (range) { await b.close(); return; }
    const silent = out.replace(/\.mp4$/, "") + "_v.mp4";
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", String(FPS), "-i", path.join(work, "f%05d.jpg"),
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", silent]);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", silent, "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100", "-shortest",
      "-c:v", "copy", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", out]);
    fs.unlinkSync(silent);
    console.log("made", out, (fs.statSync(out).size / 1e6).toFixed(1) + "MB");
  }
  if (!range) fs.rmSync(work, { recursive: true, force: true });
  await b.close();
})().catch(e => { console.error("STORY FAILED:", e.message); process.exit(1); });
