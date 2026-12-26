# Ambient: what each version changed, from 0.7.84

Newest first. One entry a version: what changed, why, how it was proved, what was not. Before 0.7.84: `docs/HISTORY-to-0.7.83.md`, and
before 0.7.36 `docs/HISTORY-from-MEMORY.md`.

## 0.7.84, repairs, and a lighter repo (27 Dec 2026 MYT)

- **Records.** `MEMORY.md` was 288 KB, read into every session; it now holds current facts only and its old text is whole in
  `docs/HISTORY-to-0.7.83.md`.
- **Tools.** `npm run prove` builds its cases side by side, one a core. `npm run shoot` runs each look in a browser of its own, several at
  once, so one that crashes takes no other with it: `--list` names the looks, `--only "thread"` runs some, `--out <dir>` keeps shots out of
  `docs/`. A browser the machine lacks is stood in for by Chromium and the last lines say so. `scripts/mutate.mjs` makes a list of single
  breaks, each on a copy, and expects the proof named to fail.
- **Colour.** Flare's accent moves from a rose (hue 344) to an orchid (326): `#923296` in light, `#f08df4` in dark. The rose stood 22.8 from `neg` in CIEDE2000 in dark, so a current tab read in the tone of "Overdue"; `ACCENTS.neg` now
  holds every mood's accent 28 from `neg` for every eye, at rest and at every minute of the hour.
- **The hour's measure.** A mix that leaves sRGB is measured clipped, as a browser draws it, not with its chroma given up. The two differ
  by 2 a channel at most (Dusk to Lagoon, dark), no colour moved and every pair still holds; the lowest text is 4.50:1 (the ink on the
  second mesh stop, 05:40, dark).
- **Column groups.** A group's head is `<th scope="col" colspan="6">`: `scope="colgroup"` is valid only in a table with a `<colgroup>`. The
  stylesheet finds the row by `data-amb-group` and `colspan`, so markup written the old way still draws; the builder asks for the new.
- **Filters.** The page is searched for what narrows once a callback and only when a record asks, not once a node drawn.
- **The page's own ground.** A built page of one shell carries that shell's mood, held theme and hour on `<html>`, so a pull past its end
  shows its own ground, not Lagoon's; a page for the Artifact tool sets them by one line of script. A board of frames keeps the default.
- **Steps that carry on.** `<ol class="amb-steps" start="4">` after a list of three, in a fold or out of it: the numbers go on. The builder
  refuses any other start.
- **WebKit, a real fault.** The newest WebKit (read in WebKitGTK 2.52) reads a container's unit wrongly inside `atan2()`: every slide of a
  deck kept its 960px in a wider frame with a bare strip beside it, and a map's marks were drawn a third of their size. The width is
  registered as a length first (`--amb-cq`), and both are right in WebKit, Firefox and Chromium.
- **Firefox and WebKit, read for the first time.** `scripts/engines.mjs` puts all ten specimen pages through the page's own audit in Firefox
  (1180 and 500px, light and dark, and forced colours) and WebKitGTK (1180 and 450px, light): 70 pages, all pass. It found the fault above
  and a message's opener 43px tall in WebKit (now 45). WebKitGTK is Safari's engine, not Safari: no iPhone has been tried.
- The page's audit no longer counts the element thumb's 9px words, rule 5's own exception, as a fault.
- Proved: `prove --only 84` (7 cases, 5 refused), the group cases, five kinds of page for the ground, the look "0.7.84's repairs"; 11 breaks,
  each seen to fail. Not proved by a break: the clipped mix (the two sums differ by 2 a channel, the look's own reading).
