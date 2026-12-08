// Builds one Heartbit ad video from a spec. Usage: node make.js <video.json>
// spec: { name, out: "<file>.mp4", gpDir: "<rec.js outDir>", work: "<tmp dir>",
//   scenes: [ {hook:{type, caption, ...}, dur} | {gp:"level1", from:0, dur:3.5, caption:"..."} | {end:{sub}, dur:2} ] }
// Output: 1080x1920, 30 fps, H.264, silent AAC track (Benji adds a trending sound in TikTok).
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const FPS = 30;
const ff = args => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args], { stdio: "inherit" });
const ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(FPS)];

(async () => {
  const spec = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const work = spec.work || path.join(path.dirname(spec.out), "work_" + spec.name);
  fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(work, { recursive: true });
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto("file://" + path.join(__dirname, "hooks.html"));
  const parts = [];
  for (let i = 0; i < spec.scenes.length; i++) {
    const sc = spec.scenes[i], part = path.join(work, `p${i}.mp4`), frames = Math.round(sc.dur * FPS);
    if (sc.hook || sc.end) {
      const hs = sc.hook || Object.assign({ type: "end" }, sc.end);
      const dir = path.join(work, `h${i}`); fs.mkdirSync(dir);
      await page.evaluate(s => window.setup(s), hs);
      for (let f = 0; f < frames; f++) {
        await page.evaluate(t => window.render(t), f / FPS);
        await page.screenshot({ path: path.join(dir, `f${String(f).padStart(5, "0")}.jpg`), type: "jpeg", quality: 92 });
      }
      ff(["-framerate", String(FPS), "-i", path.join(dir, "f%05d.jpg"), ...ENC, part]);
    } else if (sc.gp) {
      const src = path.join(spec.gpDir, sc.gp, "f%05d.jpg");
      const start = Math.round((sc.from || 0) * FPS);
      const avail = fs.readdirSync(path.join(spec.gpDir, sc.gp)).length - start;
      if (avail < frames) throw new Error(`clip ${sc.gp} has ${avail} frames after ${start}, needs ${frames}`);
      // gameplay sits in a white-edged frame over a blurred copy of itself, so the caption band (y 260-390) never covers the game
      const FRAME = "[0]split[a][b];[a]scale=1080:1920,boxblur=28:2,eq=brightness=-0.18[bg];[b]scale=852:1514,pad=864:1526:6:6:white[fg];[bg][fg]overlay=108:394";
      const inputs = ["-framerate", String(FPS), "-start_number", String(start), "-i", src];
      if (sc.caption) {
        const cap = path.join(work, `c${i}.png`);
        await page.evaluate(s => window.setup(s), { type: "caption", caption: sc.caption });
        await page.screenshot({ path: cap, omitBackground: true });
        ff([...inputs, "-i", cap, "-filter_complex", FRAME + "[v];[v][1]overlay=0:0", "-frames:v", String(frames), ...ENC, part]);
      } else {
        ff([...inputs, "-filter_complex", FRAME, "-frames:v", String(frames), ...ENC, part]);
      }
    }
    parts.push(part);
  }
  await b.close();
  const list = path.join(work, "list.txt");
  fs.writeFileSync(list, parts.map(p => `file '${p}'`).join("\n"));
  const joined = path.join(work, "joined.mp4");
  ff(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", joined]);
  ff(["-i", joined, "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100", "-shortest",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", spec.out]);
  fs.rmSync(work, { recursive: true, force: true });
  const mb = (fs.statSync(spec.out).size / 1e6).toFixed(1);
  console.log("made", spec.out, mb + "MB");
})().catch(e => { console.error("MAKE FAILED:", e.message); process.exit(1); });
