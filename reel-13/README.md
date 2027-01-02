# Reel 13: New Year cut of the paper elephant

32 s, 1080x1920, 30 fps. Built from reel-7: fewer elephant shots, no whip blur, the hospital team right after the elephant turns gold, 28 hospitals and partner names held, New Year end card.

- `paper.js` picture; `MAP` in it maps reel seconds to scene seconds, `TX` holds the on-screen text. `audio.py` music, effects and voice placement
- `team_voice.py <edited 39 s mp4>` lifts the "doctors, nurses, lab techs, pharmacists" line out of that edit into `audio/vo_team.wav`
- `./build.sh` renders `sugow-ai-new-year-2027-32s.mp4`. No generated media: everything is drawn and synthesised by this code

## Final version (`final/`)

`final/finish.py <edited 31.5 s mp4> <out>` polishes the edited reel: the hook is readable from frame one, and the ending spells Sugow AI and carries the gold logo. Seconds 3 to 28.7 and the sound are unchanged. `cards.mjs` draws the text plates.
