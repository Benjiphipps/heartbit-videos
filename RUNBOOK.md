# Daily Heartbit video run (runbook)

Read this at the start of every scheduled run. Owner: Benji Phipps (non-technical). Product: https://myheartbit.app
(build a pixel-art video game about your relationship, send it to your partner as a gift; $12 one year / $24 forever).

## 1. Setup (every run, fresh machine)
1. Attach and clone both repos (add_repo, then `git clone --depth 1`):
   - `Benjiphipps/heartbit-videos` with push access → `/home/claude/heartbit-videos` (this repo)
   - `Benjiphipps/heartbit` read access → `/home/claude/heartbit` (the app; read its CLAUDE.md; never push to it)
2. `cd /home/claude/heartbit && npm install && (nohup npm run dev > /tmp/dev.log 2>&1 &)` → http://localhost:3000 (TEST_MODE, no payments).
3. Pixel fonts (the machine can't reach Google Fonts, so without this the game falls back to a plain font):
   `mkdir -p ~/.fonts && cp /home/claude/heartbit/fonts/*.ttf ~/.fonts/ && fc-cache -f`
4. Playwright + Chromium are preinstalled (`require('playwright')`); ffmpeg is at /usr/local/bin/ffmpeg.

## 2. Making videos
- Record gameplay: `node tools/rec.js gp.json` (spec format in the file header). Proven clip set (per who/look):
  `title {wait:300}{rec:2600}`, `level1 {go:3}{rec:4000}`,
  `boss {go:8}{rec:2200}{tap:"The taco place"}{rec:1600}{tap:"Salad"}{rec:1600}{tap:"Whatever you"}{rec:2600}`,
  `chest {go:1}{rec:800}{tap:"TAP"}{rec:2600}`, `love {go:2}{rec:3200}`. Screens: 0 title, 1 chapter 0, 2 select players,
  3-5 levels, 6 player card, 7 achievements, 8 save points, 9-10 letter, 11 boss quiz, 12 chest, 13 quest log,
  14 "MERRY CHRISTMAS, MAYA" love screen, 15 credits, 16 secret present level, 17 save file.
  `who: "her"` = Sam made it for Maya; `"him"` = Maya made it for Sam. Looks: christmas (default through Dec 25), arcade, pink, matrix.
- Hook scenes: `tools/hooks.html` (`setup(spec)` + `render(t)`), types `giftlist`, `notification`, `search`, `end`, `caption`.
  Add a new type there for a new format; keep it deterministic (no timers), 1080x1920.
- Build: `node tools/make.js specs/<name>.json` (see `specs/2026-12-08_*.json`). Output `videos/YYYY-MM-DD_<format>-<her|him>[-n].mp4`.
- Gameplay is shown in a white-edged frame over a blurred copy, so captions at y≈260 never cover the game.
- ALWAYS look at frames before posting: pull 6-8 stills with ffmpeg into a contact sheet and Read it. Check: pixel font
  in the game, captions readable and not covering anything important, no blank scenes, end card present.

### Style rules (Benji's)
- Plain TikTok-style white captions with black outline near the top (y≈260), short lines, lowercase fine, no emoji in burned-in captions.
- No slow zooms, flashes or heavy shake. No music (Benji adds a trending sound in TikTok). No purple backgrounds.
- Keep the top ~250px and bottom ~400px free of anything important. 9:16, 1080x1920, 30 fps, H.264, 12-22 s, 2 s myheartbit.app end card.
- Copy: about how personal it is, never speed (no "quick", "easy", "10 minutes"). No fake reviews/testimonials.
  No Fortnite/GTA or other brands' characters. Never aimed at minors. Her and him versions.

### Formats
- Made so far: `gift-list` (crossed-out notes list → "make her/him a video game about us"; best performer historically, 1.2K views),
  `notification` (Christmas-morning lock screen "Sam sent you a game ♥ Tap to play"), `search-bar` ("gift for boyfriend who has everything").
- Ideas not built yet (for the daily "new idea" slot): tier list (D→S, "our game" at S), gift receipt, "our wrapped" year-in-review,
  pause challenge ("only 1% can stop it on the line"), hidden-phone trend, "you don't have to get me anything" → NEW QUEST UNLOCKED skit,
  "impossible to shop for" text-on-screen, last-minute angle from Dec 20 ("delivered instantly, even Christmas morning").
- Vary within a format: new list items, new captions, other looks (arcade/pink/matrix), her/him, different gameplay screens
  (player card, achievements, quest log, credits, secret level).

## 3. Posting (Buffer)
- Org "My organization" `6b0a4f35d7162123556af22d`, account time zone America/Chicago (Benji is America/Denver, 1 hour behind).
- Channels: TikTok `6b17d91d5ead0a865d56e29e`, Instagram `6b17d8d65ead0a865d56df58`, Facebook Page `6b17d9025ead0a865d56e16c`.
- Tags: fmt:gift-list `6b17e1958d4c04cb21ed9f32`, fmt:notification `6b17e19607c0aaa851d6d0d1`, fmt:search-bar `6b17e196f8ddceb224c3cac1`,
  ver:her `6b17e1968d4c04cb21ed9f58`, ver:him `6b17e1978d4c04cb21ed9f76`, auto `6b17e19707c0aaa851d6d137` (every post made by this run).
  New format → `list_tags` first, then `create_tag` `fmt:<name>`.
- Video URL: `https://raw.githubusercontent.com/Benjiphipps/heartbit-videos/main/videos/<file>.mp4` (push first, then `curl` it: must be 200).
- Sound (Benji's choice, Dec 8): Buffer can't add TikTok/Instagram trending sounds when it auto-publishes, so
  TikTok and Instagram posts use `schedulingType: "notification"`: Buffer pings Benji's phone at the slot, he opens it,
  adds a trending sound and posts (caption is ready). They use the SILENT video file.
  Facebook posts use `schedulingType: "automatic"` and a copy WITH Heartbit's game music:
  `node tools/addmusic.js videos/<file>.mp4 christmas videos/<file>-fb.mp4` (songs: christmas, arcade, pink, boss; match the video's look).
- Daily slots (Denver time → Chicago dueAt, offset -06:00):
  TikTok 11am/2pm/5pm = 12:00/15:00/18:00 → 3 NEW short videos (notification).
  TikTok 8pm = 21:00 → the day's NEW 3D story video (notification).
  Instagram 12pm/7pm = 13:00/20:00 → the 2 best videos from 2-3 days earlier not yet on Instagram (fallback: newest not yet on Instagram) (notification).
  Facebook 7pm = 20:10 → the next best earlier video not yet on Facebook, story videos welcome (automatic, -fb music copy).
- Captions: one line + 4-5 hashtags. her: `... make yours at myheartbit.app #christmasgift #giftideasforher #couplegoals #christmas2026 #giftideas`;
  him: `... #christmasgift #giftideasforhim #boyfriendgift #christmas2026 #giftideas`.

## 3b. The daily 3D story video (Benji asked Dec 8: one very high-quality animated video a day)
- Reference: the "Who are you?" dementia story (66 s, voxel 3D, Walter and Maggie, memories that crumble, final boss quiz,
  she remembers him, end card "Some days she remembers. / Today she did."). Make a NEW story each day in that spirit, never a copy.
- Tools: `tools/story3d.html` (Three.js voxel people, living room with Christmas tree, phone showing REAL gameplay frames from
  rec.js clips, memory dioramas `beach|city|snow|dance|home` with `build|crumble|gold` modes, thoughts, pixel dialogue boxes,
  cool→warm grading, end card) and `tools/story.js` (render). `cd tools && npm install` first (three@0.149).
  Example spec: `specs/2026-12-08_story-words.json` ("he's not a words guy" → "...i love you." → "he said it first.").
- `gpBase` in the spec = the folder where you recorded today's gameplay clips with rec.js (title, level1, boss, chest, love; same who as the story).
- Speed: the machine has 2 cores; render the full video in 2 parallel halves, then join:
  `node story.js S O --range 0:N/2 & node story.js S O --range N/2:N; wait; node story.js S O --join` (N = duration×30).
- More reference: the original Remotion project for "Who are you?" is on the heartbit repo branch `video-kit`, folder
  `video-kit/story3d/` (`src/Cry2.jsx`, `chars.jsx`, `scenes.jsx`, `phone.jsx`, `vox.jsx`). Read it for camera, lighting and pacing ideas.
  `video-kit/site/` also has ready hook templates (tier list, receipt, Wrapped, pause challenge, skit) to borrow for new formats.
- Workflow: write the spec → `node story.js spec.json sheet.png --stills 1,5,9,...` (one still per shot) → Read the sheet and fix
  framing/colors → full render `node story.js spec.json videos/<date>_story-<slug>.mp4` (~10-15 min) → check a contact sheet → FB music copy.
- Story rules: 35-60 s; a clear emotional turn; the Heartbit game on the phone is the hinge of the story; dialogue short and
  lowercase; thoughts in italics near the top; end card with 2 lines + "make them something they'll never forget" + myheartbit.app.
  Adults only (no kids as the audience; avoid kids on screen). No real people, brands or characters. No fake reviews.
  The sample game is Maya & Sam (her = Sam made it for Maya, him = Maya made it for Sam), "2,007 days", levels The first date
  (June 2021) / The night in the city (Summer 2022) / The cabin (Winter 2023), boss quiz "What do I always order?". Keep story
  facts consistent with what the phone shows, or name the couple Maya and Sam.
- Story ideas: long-distance partner opens it at the airport; night-shift nurse finds it on her break; the secret present level
  hides a proposal; first Christmas after a hard year; he's "impossible to shop for"; grandparents' 50th; new parents too tired
  for gifts; she pretends she didn't want anything. You may add new sets or memory kinds to story3d.html; always check stills.
- Caption: one emotional line + "make them something they'll never forget: myheartbit.app" + 4-5 hashtags (#lovestory #couplegoals #christmasgift ...).

## 3c. Spinning winning ads (Benji asked Dec 8)
- Twice a week (Mondays and Thursdays), look for short videos or ads that are doing well right now in nearby niches (gift ideas,
  couples, relationship humor, Christmas, "gifts for him/her", sentimental stories): WebSearch, and vidIQ's read-only
  research tools (e.g. TikTok/Instagram outlier search, trending videos). Never use paid generation.
- Pick one whose FORMAT or HOOK could carry Heartbit and make that day's new-idea video from it. Borrow the idea, never the
  footage, audio, exact script, people or brand. Put "spun from: <short description + link>" in the log's hook column.

## 4. Scoring and the log
- `log.csv` (this repo) has one row per post. Each run: for posts 48-72 h old with empty `views_48h`, read metrics
  (`list_posts` with `includeMetrics: true`, tag `auto`) and fill views, shares, saves, comments, likes.
- Rank by views, then shares+saves, then comments+likes. Top formats get more versions; bottom formats get dropped after
  2+ tries each; keep 1 TikTok slot a day for a brand-new idea.
- Sundays: send Benji a short weekly summary (top 2 formats, what's dropped, total views, best post).

## 5. Benji's computer
Videos are also copied to Desktop › bsb2b › heartbit-videos on his Mac by a separate scheduled task that downloads any file
in `videos/` that's missing there.
