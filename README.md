# Lam's Noraebang

A karaoke machine in the browser: numbered songbook, queue, colour-fill lyrics with romanised Korean, key and tempo controls, and mic scoring.

**Open it:** https://mrlamteach.github.io/lams-noraebang/

## Chart hits

Many chart hits play on the TV straight away, through YouTube's own player. To add a video to one that doesn't, or swap a video (press **Edit**):

1. Press **Karaoke video** and copy the link of a video you like.
2. Press **Add video or track**, paste the link and save.
3. Press **Sing**.

You can also load your own audio with .lrc or .txt lyrics. Links, tracks and lyrics are saved only in the browser you use, never in this repository.

## Files

- `index.html`: page layout and styles
- `songs.js`: romanisation, the built-in songs and the songbook list
- `audio.js`: the backing band, guide voice and saved songs
- `player.js`: playback, YouTube, lyrics, scoring and scenery
- `controls.js`: songbook, remote, buttons and song loading
