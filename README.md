# Biscuit and the Lantern Festival

An original point-and-click learning adventure for tablets, for children ages 5–8
(K–2 phonics, reading and math). Plain HTML, CSS and JavaScript modules — no build
step, no dependencies, works offline once installed.

**Current build: all six areas, playable from the title screen to "The End".**
Maple Hollow Village (Pip, Bea; Mail Sort, House Numbers, Bee Count), Seaside
Cliffs (Captain Clementine; Stair Steps, Signal Light), Sky Islands (Ollie;
Sandbag Balance, Cloud Map, balloon map), Meadow Hills (Rosie; Open Sign,
Recipe Cards, Make Change), Under the Hills (Moe; Track Builder, Station
Signs) and the Night Garden (Fennimore; Glow Flowers, the festival finale).
Still to come (Phase 4): the Festival Scrapbook, finale polish and a
performance pass. See `DESIGN.md` for the full plan.

## Run it on your computer

ES modules and the service worker need a web server (opening `index.html`
directly from the file system will not work). From this folder:

```
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Any static server works.

## Deploy to GitHub Pages

1. Create a repository on GitHub and push this folder's contents to the `main` branch
   (keep `index.html` at the top level, and keep the empty `.nojekyll` file).
2. In the repository: **Settings → Pages → Build and deployment → Source: Deploy
   from a branch**, branch `main`, folder `/ (root)`, then **Save**.
3. After a minute the game is live at `https://<your-user>.github.io/<repo-name>/`.

All paths are relative, so it works from the `/<repo-name>/` sub-path.

**When you publish a change,** bump `VERSION` at the top of `sw.js` (for example
`v6-garden` → `v7-polish`). Tablets that already installed the game pick up the
new version the next time they open it while online (it may take one more
launch to appear).

## Install on a tablet

- **iPad (Safari):** open the game's address, tap **Share → Add to Home Screen**.
  Launch it from the new icon; it opens full screen. Hold the tablet sideways.
- **Android (Chrome):** open the address, then **⋮ → Add to Home screen / Install app**.

Open it once while online so everything is saved for offline play. Sound starts
after the first tap on "Tap to Play!".

Voices come from the tablet's built-in text-to-speech. On an iPad you can pick a
nicer voice under **Settings → Accessibility → Spoken Content → Voices → English**
(downloading an "Enhanced" voice helps).

## Grown-ups' menu

Press and hold the gear in the top-right corner for 3 seconds. From there you can
set the grade level (Kindergarten / 1st / 2nd), turn captions on or off, change
the volume, jump to an area, or reset progress. Progress saves automatically on
the device.

## Add recorded voices (optional)

Every spoken line has an ID. Put an MP3 named `<id>.mp3` in `/audio/` and the
game plays it instead of text-to-speech — no code changes.

**The full list of files, with the text for each, is in `voice-lines.csv`**
(file, speaker, kind, text, notes). Open `voice-list.html` on the running
site for a version that is always up to date, with a CSV download.

- Whole lines are one file each and sound best.
- Sentences that change (a word, a number or a price in the middle) are
  stitched from a "phrase" clip plus word and number clips, so they will sound
  a little more clipped than whole lines. Generate phrase clips with the
  intonation of an unfinished sentence.
- Words, numbers and letter sounds are in Biscuit's voice by default. Signal
  Light is spoken by Clementine; to give her her own versions, put them in
  `audio/clementine/` (the list marks these as optional).
- After adding files to an installed tablet copy, open the game once online
  so the new clips are saved for offline play.

| Kind | File name | Where the IDs are |
|---|---|---|
| Story and instruction lines | `pip_intro_01.mp3`, `ms_intro.mp3` | `/data/dialogue/*.js` |
| Words inside generated lines | `word_bug.mp3` | `/data/words.js` |
| Numbers | `num_1.mp3` … `num_100.mp3` | — |
| Letter sounds | `ph_b.mp3`, `ph_sh.mp3`, `ph_a.mp3` (short a), `ph_long_a.mp3` (long a) | `voice-lines.csv` |

Record the **letter sounds first**. Built-in voices cannot say isolated sounds
(they spell "sss" out as "S, S, S"), so until recordings exist the game makes
the hissing sounds (s, sh, f, th, x) and short a / short i itself, and uses
syllables with a small "uh" ("buh", "muh") for the other consonants. About 30
short clips, recorded on a phone and saved as MP3, replace all of that.
Lines made of several pieces (a carrier phrase plus a word or number) play piece
by piece once any piece has a recording, so record whole sets together.

## Project layout

```
index.html, manifest.json, sw.js     app shell and PWA files
css/style.css                        layout and shared animations
engine/                              reusable engine (no location-specific code)
scenes/                              one data module per location
puzzles/                             one module per puzzle template
characters/                          SVG puppets
data/                                word bank, pictures, items, dialogue
audio/                               optional recordings
icons/                               app icons
```

**Adding a location:** write `scenes/<name>.js` (art, actors, hotspots, quest
logic), its puzzle modules and a dialogue file; register them in
`engine/main.js`; add the new files to `SHELL` in `sw.js`; mark the area
`ready` in `data/areas.js`.

**Adding a word:** add it to `data/words.js` and draw its picture in
`data/pictures.js`.

## What to test on the tablet (Under the Hills and the Night Garden)

- The balloon button now opens a picture map; tap a place to fly there.
- From the Hillside, go into Moe's tunnel (or grown-ups' menu → Jump to an
  area → Under the Hills). The burrow is dark: drag the lantern from the
  wagon onto the dashed ring on the beam.
- Right arrow to the station: tap the rails (Track Builder) and the hanging
  sign (Station Signs). Moe then digs through to the Night Garden.
- In the garden, tap the flowers for Glow Flowers. Solving it starts the
  festival finale and "The End" card.
- Surprises: worm, Grandpa Mole (burrow); dripping stalactites, mushrooms,
  mine cart (station); moon, owl, frog (garden).

## What to test on the tablet (Phase 3c: Meadow Hills)

- Fly on from the Cloud Sea signpost (or grown-ups' menu → Jump to an area →
  Meadow Hills). Rosie explains; tap the clock on the truck for Open Sign.
  Check that the clock hands are easy to drag with a finger.
- Tap the pot for Recipe Cards (tap the card to hear it) and the yellow cash
  box in the truck window for Make Change.
- Rosie asks for honey: balloon button → village → Bea at the honey stand →
  Bee Count → fly back → drag the honey onto Rosie.
- Right arrow to the Hillside: drag the muffin onto sleeping Moe. The tunnel
  ends this build.
- Surprises: steam, spatula, truck horn (clearing); cows, dandelion
  (hillside).

## What to test on the tablet (Phase 3b: Sky Islands)

- Letter sounds first: in Mail Sort (Kindergarten) tap the "s" and "f"
  cubbies, and play Signal Light at 1st grade. "s" should now hiss, and no
  sound should be spelled out as letter names.
- Climb the rope ladder at the cliffs (or grown-ups' menu → Jump to an area →
  Sky Islands). Ollie explains; tap the balloon for Sandbag Balance.
- Try a wrong number of bags: the balloon should overshoot or fall short,
  then drift back.
- Ollie flies you to the Cloud Sea; tap the map on the basket for Cloud Map.
  Tap the card to hear it read.
- After Cloud Map a balloon button appears top left: fly to the village and
  back.
- Surprises: rain cloud, bird, windsock (dock); rainbow, sleepy cloud, sheep
  cloud (cloud sea).

## What to test on the tablet (Phase 3a: Seaside Cliffs)

- From the square, the right arrow now leads to the cliffs (or use the
  grown-ups' menu → Jump to an area → Seaside Cliffs to skip the village).
- Lighthouse door → Clementine explains → tap the staircase for Stair Steps.
  Planks should stay under your finger for the whole drag.
- She leads you up; tap the lamp for Signal Light. Listen to the letter sounds
  at 1st and 2nd grade level: this is where text-to-speech is weakest.
- She gives the Spyglass and Lantern; go back outside and drag the Spyglass
  onto the lookout railing on the cliff. The ladder ends this build.
- Surprises: sea (big splash), foghorn, bottle, seagull (takes the hat), crab;
  spider and barrel on the stairs; pennants and ship's wheel in the lamp room.
- Reset progress in the grown-ups' menu now really starts over.
- Leave it idle: the glow comes at 15 s and Biscuit speaks once at 30 s, never
  over another voice.

## What to test on the tablet (Phase 2: Village)

- Tap to Play starts sound; Biscuit's intro is spoken with highlighted captions.
- Tap the door → Pip explains → cubbies start Mail Sort; the cart on Maple
  Street (left arrow from the square) starts House Numbers.
- Wrong answers three times in a row: kind reaction, hint, glow, then only the
  right choice left.
- After both puzzles Pip gives the Coast Map; drag it from the wagon onto the
  signpost in the square.
- Surprises: weathervane, mailbox, fountain, flowerpot (square); hanging lamp,
  bell, stamp (post office); window cat, bird, tulips (street); Biscuit herself.
- Leave it alone for 15 seconds: the next thing to tap glows.
- Try each grade level in the grown-ups' menu.
- Add to home screen, switch on airplane mode, and play again.
- Close and reopen: progress is kept.
