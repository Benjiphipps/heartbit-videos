// Lays Heartbit's own chiptune soundtrack (the same sequencer and songs as the game, public/themes.js) under a video.
// Usage: node addmusic.js <in.mp4> <christmas|arcade|pink|boss> <out.mp4>
// Used for Facebook (posted automatically). TikTok/Instagram get the silent file and Benji adds a trending sound.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const [inp, song0 = "christmas", out0] = process.argv.slice(2);
const song = inp === "--track" ? process.argv[3] : song0, out = inp === "--track" ? process.argv[5] : out0;
// node addmusic.js --track <song> <seconds> <out.m4a>  writes the soundtrack alone (for the video kit's addaudio)
const TRACK = inp === "--track";
const dur = TRACK ? parseFloat(process.argv[4]) : parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", inp]).toString());

const SONGS_SRC = `
var POP = "E5 - G5 - C6 - B5 A5 G5 - D5 - G5 A5 B5 - A5 - E5 - A5 C6 B5 A5 F5 - A5 - C6 - A5 - E5 G5 E5 C5 E5 G5 C6 - D6 - B5 - G5 - B5 D6 C6 - A5 - F5 A5 C6 F6 E6 D6 C6 B5 A5 G5 F5 D5 " +
  "C6 - - B5 A5 - E5 - F5 - A5 - C6 - - - G5 - E5 - G5 - C6 - B5 - D6 - G6 - - - A5 C6 E6 C6 A5 C6 E6 C6 F5 A5 C6 A5 F5 A5 C6 A5 G5 B5 D6 B5 G5 B5 D6 F6 G6 - F6 - E6 - D6 -";
var SONGS = {
  arcade: { bpm: 152, lead: POP, bass: "C3 G2 A2 F2 C3 G2 F2 G2 A2 F2 C3 G2 A2 F2 G2 G2", wave: "square", up: 0 },
  pink: { bpm: 140, lead: POP, bass: "C3 G2 A2 F2 C3 G2 F2 G2 A2 F2 C3 G2 A2 F2 G2 G2", wave: "triangle", up: 5 },
  christmas: { bpm: 138, lead: "E5 - E5 - E5 - - - E5 - E5 - E5 - - - E5 - G5 - C5 - - D5 E5 - - - - - - - F5 - F5 - F5 - - F5 F5 - E5 - E5 - E5 E5 E5 - D5 - D5 - E5 - D5 - - - G5 - - - " +
    "E5 - E5 - E5 - - - E5 - E5 - E5 - - - E5 - G5 - C5 - - D5 E5 - - - - - - - F5 - F5 - F5 - - F5 F5 - E5 - E5 - E5 E5 G5 - G5 - F5 - D5 - C5 - - - - - - -",
    bass: "C3 C3 C3 C3 F2 C3 D3 G2 C3 C3 C3 C3 F2 C3 G2 C3", wave: "square", up: 0 },
  deck: { bpm: 150, wave: "square", up: 0,
    lead: "G5 - - F5 E5 - D5 - C5 - D5 - E5 - C5 - D5 E5 F5 D5 E5 - - D5 C5 - B4 - C5 - - - " +
      "G5 - - F5 E5 - D5 - C5 - D5 - E5 - C5 - D5 E5 F5 D5 E5 - - D5 C5 - B4 - C5 - - - " +
      "D5 - - E5 F5 - D5 - E5 - - F5 G5 - D5 - E5 F5 G5 - A5 B5 C6 - B5 - A5 - G5 - - - " +
      "G5 - - F5 E5 - D5 - C5 - D5 - E5 - C5 - A5 A5 A5 A5 G5 - - F5 E5 - D5 - C5 - - -",
    bass: "C3 G2 C3 C3 C3 G2 C3 C3 G2 C3 F2 G2 C3 G2 F2 C3" },
  silent: { bpm: 96, wave: "sine", up: 12, soft: true,
    lead: "G4 - - A4 G4 - E4 - - - - - G4 - - A4 G4 - E4 - - - - - D5 - - - D5 - B4 - - - - - C5 - - - C5 - G4 - - - - - " +
      "A4 - - - A4 - C5 - - B4 A4 - G4 - - A4 G4 - E4 - - - - - A4 - - - A4 - C5 - - B4 A4 - G4 - - A4 G4 - E4 - - - - - " +
      "D5 - - - D5 - F5 - - D5 B4 - C5 - - - - - E5 - - - - - C5 - G4 - E4 - G4 - - F4 D4 - C4 - - - - - - - - - - -",
    bass: "C3 C3 C3 G2 G2 C3 C3 F2 F2 C3 C3 F2 F2 C3 G2 G2 C3 C3" },
  wewish: { bpm: 176, wave: "square", up: 0,
    lead: "G4 - C5 - C5 D5 C5 B4 A4 - A4 - A4 - D5 - D5 E5 D5 C5 B4 - G4 - G4 - E5 - E5 F5 E5 D5 C5 - A4 - G4 G4 A4 - D5 - B4 - C5 - - - - - " +
      "G4 - C5 - C5 D5 C5 B4 A4 - A4 - A4 - D5 - D5 E5 D5 C5 B4 - G4 - G4 - E5 - E5 F5 E5 D5 C5 - A4 - G4 G4 A4 - D5 - B4 - C5 - - - - - - -",
    bass: "C3 F2 D3 G2 E3 A2 F2 G2 C3 C3 F2 D3 G2 E3 A2 F2 G2 C3" },
  otree: { bpm: 104, wave: "triangle", up: 12, soft: true,
    lead: "G4 - C5 - - C5 C5 - D5 - E5 - - E5 E5 - E5 - D5 E5 F5 - B4 - D5 - C5 - - - - - G5 - G5 E5 A5 - G5 - G5 F5 F5 - F5 - F5 D5 G5 - F5 - F5 E5 E5 - - - - - " +
      "G4 - C5 - - C5 C5 - D5 - E5 - - E5 E5 - E5 - D5 E5 F5 - B4 - D5 - C5 - - - - - - - - - - -",
    bass: "C3 C3 G2 C3 C3 G2 F2 G2 C3 C3 C3 G2 C3 C3" },
  jolly: { bpm: 132, wave: "square", up: 0,
    lead: "E5 E5 E5 E5 D5 D5 D5 - C5 C5 C5 C5 E5 - - - A4 A4 A4 A4 G4 G4 G4 - D5 D5 E5 D5 G5 - - - " +
      "E5 E5 E5 E5 D5 D5 D5 - C5 C5 C5 C5 E5 - - - A4 A4 A4 A4 G4 G4 G4 - D5 D5 E5 D5 C5 - - - " +
      "F5 F5 F5 F5 E5 E5 E5 - D5 D5 D5 D5 G5 - - - E5 E5 E5 E5 D5 D5 D5 - C5 C5 D5 E5 C5 - - - ",
    bass: "C3 G2 A2 E2 C3 G2 D3 G2 C3 G2 A2 E2 C3 G2 G2 C3 F2 C3 G2 C3 F2 C3 G2 C3" },
  boss: { bpm: 172, wave: "square", up: 0, drive: true,
    lead: "A4 - C5 A4 E5 - D5 C5 B4 - G4 B4 D5 - C5 B4 A4 - C5 E5 A5 - G5 E5 F5 - E5 D5 E5 - - - " +
      "A4 A4 C5 A4 E5 E5 D5 C5 B4 B4 D5 B4 G5 F5 E5 D5 C5 - E5 G5 A5 - B5 C6 B5 - G5 - E5 - - - " +
      "F5 - A5 F5 C6 - A5 F5 G5 - B5 G5 D6 - B5 G5 E5 - G5 E5 C6 - B5 A5 G#5 - B5 - E6 - D6 - " +
      "C6 - A5 - E5 - A5 C6 B5 - G5 - D5 - G5 B5 A5 G5 F5 E5 D5 C5 B4 G#4 A4 - E5 - A5 - - -",
    bass: "A2 A2 F2 G2 A2 G2 F2 E2 F2 G2 E2 A2 A2 G2 E2 A2" }
};`;

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage();
  const b64 = await page.evaluate(async ([src, name, dur]) => {
    eval(src);
    const sg = SONGS[name] || SONGS.christmas, SR = 44100;
    const AC = new OfflineAudioContext(2, Math.ceil(SR * (dur + .5)), SR), OUT = AC.createGain(); OUT.gain.value = 1; OUT.connect(AC.destination);
    let s0 = 12345; const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647 * 2 - 1;
    const NOISE = AC.createBuffer(1, SR * .3, SR); const ch = NOISE.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = rnd();
    const fq = n => { const m = /^([A-G])(#?)(\d)$/.exec(n || ""); if (!m) return 0; return 440 * Math.pow(2, ({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12) / 12); };
    const toneAt = (f, at, d, type, v) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); g.connect(OUT); o.start(at); o.stop(at + d + .02); };
    const kick = at => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(45, at + .12); g.gain.setValueAtTime(.12, at); g.gain.exponentialRampToValueAtTime(.0001, at + .16); o.connect(g); g.connect(OUT); o.start(at); o.stop(at + .18); };
    const noise = (at, d, v, hp) => { const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = NOISE; f.type = "highpass"; f.frequency.value = hp; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + d); s.connect(f); f.connect(g); g.connect(OUT); s.start(at); s.stop(at + d + .02); };
    const LEAD = sg.lead.split(/\s+/), BASS = sg.bass.split(" "), K = Math.pow(2, sg.up / 12), e = 60 / sg.bpm / 2;
    for (let step = 0, at = .05; at < dur + .3; step++, at += e) {
      const s = step % 8, st = step % LEAD.length, n = fq(LEAD[st]), bb = fq(BASS[st >> 3]);
      if (n) toneAt(n * K, at, sg.soft ? e * 2.6 : e * .9, sg.wave, sg.soft ? .06 : sg.drive ? .024 : .028);
      if (sg.soft) { if (st % 6 === 0) toneAt(bb * K / 2, at, e * 5, "sine", .05); continue; }
      if (s % 2 === 0) toneAt(bb * K, at, e * 1.6, "triangle", .07);
      if (sg.drive && s % 2 === 1) toneAt(bb * K * 2, at, e * .5, "triangle", .04);
      if (s % 4 === 0 || (sg.drive && s % 2 === 0)) kick(at);
      if (s % 4 === 2) noise(at, .12, .05, 1200);
      noise(at, .03, .015, 7000);
    }
    const buf = await AC.startRendering();
    const L = buf.getChannelData(0), n = L.length, data = new DataView(new ArrayBuffer(44 + n * 4));
    const w = (o, s) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); data.setUint32(4, 36 + n * 4, true); w(8, "WAVE"); w(12, "fmt "); data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, 2, true);
    data.setUint32(24, SR, true); data.setUint32(28, SR * 4, true); data.setUint16(32, 4, true); data.setUint16(34, 16, true); w(36, "data"); data.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, L[i] * 3)) * 32767; data.setInt16(44 + i * 4, v, true); data.setInt16(46 + i * 4, v, true); }
    let bin = ""; const u8 = new Uint8Array(data.buffer); for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    return btoa(bin);
  }, [SONGS_SRC, song, dur]);
  await b.close();
  const wav = path.join(os.tmpdir(), `hb_music_${process.pid}.wav`);
  fs.writeFileSync(wav, Buffer.from(b64, "base64"));
  if (TRACK) {
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", wav, "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "aac", "-b:a", "192k", "-t", String(dur), out]);
    fs.unlinkSync(wav); console.log("track", out); return;
  }
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", inp, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
    "-af", `loudnorm=I=-16:TP=-1.5,afade=t=out:st=${Math.max(0, dur - 1.2).toFixed(2)}:d=1.2`, "-c:a", "aac", "-b:a", "128k", "-t", String(dur), "-movflags", "+faststart", out]);
  fs.unlinkSync(wav);
  console.log("music added", out);
})().catch(e => { console.error("ADDMUSIC FAILED:", e.message); process.exit(1); });
