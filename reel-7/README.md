# Reel 7: The paper elephant

34 s, 1080x1920, 30 fps. There's an elephant in every hospital, and it is made of paperwork. Sugow AI trains it: it turns to gold, reads the page, pulls out what matters and files it.

- `paper.js` picture, `audio.py` score, effects and voice placement, `render.mjs` frame renderer
- `./build.sh` rebuilds both cuts (Tru Health as typeset text, Trinity Health with its logo)
- `audio/vo.json` lists voice phrases as `[source in, source out, reel time]`
- Every document shown is invented sample content. Services shown (document extraction, records, invoices) come from the company website; the 28 hospitals figure comes from the client.
- `sculpt.py` sculpts the elephant (body, head, trunk, legs, ears) and its rig weights into `elephant.json`; `pose()` in `paper.js` walks it, bends the trunk and moves ears and tail. Needs numpy, scipy, scikit-image, fast-simplification, matplotlib
- `team-cut/` builds the 39 s cut with the "hospital team" section: `node render.mjs`, then `team-cut/assemble.sh <edited 39 s mp4> <out.mp4>`. It takes the team section and the audio from that edit
- The two 34 s mp4s here still show the first elephant; `./build.sh` re-renders them with the new one
