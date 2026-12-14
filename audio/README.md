# Recorded voices (optional)

Drop an MP3 here named after a dialogue ID and the game plays it instead of
text-to-speech. No code changes are needed.

- Story and instruction lines: `pip_intro_01.mp3`, `ms_intro.mp3`, … (IDs are in `/data/dialogue/`)
- Single words used inside generated lines: `word_bug.mp3`, `word_ship.mp3`, …
- Numbers: `num_1.mp3` … `num_100.mp3`
- Letter sounds: `ph_b.mp3`, `ph_sh.mp3`, `ph_a.mp3` (short a), `ph_long_a.mp3` (long a), … (the full list is in `voice-lines.csv`)

The letter sounds are the most valuable to record first: tablets' built-in
voices cannot say isolated sounds like /b/ or /sh/ cleanly.

## Silence at the start and end of clips

You do not need to trim clips by hand. The game measures the quiet lead-in and
tail of every clip and skips them, so a sentence built from several clips
("The" + "fig" + "costs" + "48" + "cents!") plays without long gaps. Pauses in
the middle of a clip are kept.
