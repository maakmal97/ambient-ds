# Ambient: what each version changed, from 0.7.84

Newest first. One entry a version: what changed, why, how it was proved, what was not. Before 0.7.84: `docs/HISTORY-to-0.7.83.md`, and
before 0.7.36 `docs/HISTORY-from-MEMORY.md`.

## 0.8.0, the raise: calm light, light type, open figures, and a page that is walked through (29 Dec 2026 MYT)

The owner asked how Ambient could look like the best hotels' sites, saw a first trial, and said it was fit for purpose but no "flagship, state of the
art website that still applies and is consistent with the entire design system". Shown the raised look on the client page and on the system's own
pages, he answered "Raise all of Ambient" (29 Dec 2026).

What it draws on, read that day: aman.com, rosewoodhotels.com, maybourne.com, mandarinoriental.com, editionhotels.com and apple.com. One large picture at
a time, thin large letters, few words, room instead of rules, and light that turns slowly as the page is read. No brand's colour, face or mark is taken.

- **Calm light.** A mesh, a deck's cover and a wash are the mood's own stops thinned with their own base (`SHARE` in `src/palette.mjs`:
  `--amb-air-*`, `--amb-lit-*`, `--amb-still-*`; a slide and a sheet of paper with their surface, `--amb-sheet-*`) over wider ellipses, so the light has no edge. Every share is a blend that the build already measured.
- **The bigger the type, the lighter**: 300 from 34px, 400 from 20px, 500 for a leading word (`--amb-weight-poster`, `-title`, `-word`). A place's title
  is 44px, a document's 32 to 64px, a lead figure larger than it was.
- **A box is earned.** On a document and a slide a tile stands open under a hairline; what is pressed, filled in or lifted off the page keeps its box. A
  document's sections part by room, with no rule over a heading. Pictures, panes and slides take the 32px corner, a row's thumb 14px.
- **A page that is walked through** (`amb-screen--day`, `specimen/day.html`), for a person who chooses from two to twelve things: a poster, large figures,
  leaves held one over the next (one with no photo wears a slide's light instead), a ledger, and the night. Its light turns part by part on the page's own scroll, in CSS alone; with reduced motion, in
  print, held on its side or in a browser with no scroll clock it stands still with every word drawn. The builder refuses twelve ways to break one and
  the guide teaches it: the smallest model built a sound one from the guide alone at its first try.
- **A deck's cover may open with one photo** (`amb-window`, first on the face): over the words on a phone, the right of the slide edge to edge from
  720px. The first page is the picture a phone shows of a PDF.
- **What an app sees at its next pull**: the lighter type and the calmer light, larger lead figures and a 44px place title. No class and no token is
  taken away, and nothing of an app's own moves unless it drew over the mesh by hand, as Money QR's sky does.
- Proved, in Chromium: 240 checks; 2,682 cases of the builder, each new refusal seen to fail when it is taken out; 183 looks, of which 14 were
  re-measured and three are new (0.8.0's cover with a photo, its place title at twice the text, and its walked page: contrast at nightfall over a short ledger, a held leaf over the bar in short wide windows, print
  with no figure over another, a long name at 320px with the text twice as large); 71 single breaks, each caught. A fresh reviewer sampled the text
  and the marks over the four moods, both modes and every minute of a turn: the lowest is 4.59 to 1 for words and 3.09 to 1 for marks.
- Found on the way and mended: a place's name of nine letters was cut at twice the text on a phone; a slide and a sheet of paper had kept the old strong light; a tile's figure ran 11px into its padding at 390px; a lead
  figure of seven digits under nought broke over two lines on a phone; two figures could print one over the other.
- Not proved: on a phone, in Safari itself, or with a screen reader. Firefox and WebKit are read by GitHub's run alone.

## 0.7.96, an icon for each kind of alert (28 Dec 2026 MYT)

Salt Admin's owner asked for alerts that are told apart at a glance, with what matters most marked by itself (28 Dec 2026).

- **An alert's icon** (`scripts/app-icons.mjs --png`, `alert-said=192:reply`): the app's own tile, with an icon of `src/icons.svg` in place of the
  app's mark. An alert that comes first stands on a solid white disc, its icon in the mood's own dark ground (`alert-order=192:inbox!`).
- **A badge** (`alert-badge=96b`): the app's mark alone, white on clear, which is all a phone's status bar keeps of a picture.
- An app names its kinds and their icons in its own tool; the recipe is here, and `icons/` holds no file more.
- Proved: the check measures the solid disc's icon on every mood and was seen to fail with the ink made pale. Drawn and looked at, at 80, 40 and 24px.
- Not proved: on a phone. Nothing any page draws changes.

## 0.7.95, a sheet at the foot of the glass (28 Dec 2026 MYT)

- **A sheet stands at the window's foot again.** 0.7.93 raised it by `--amb-under`, what `100dvh` counts beyond `100svh`, on the thought that a
  phone told of a taller window puts a fixed box under the glass as well. It does not. On the owner's Android phone a box fixed to the window ended
  at the foot of the glass while `100dvh` said 56px more (Money QR 2.2.6, read off the owner's screenshots by that app's session), so a sheet
  there floated 56px above the foot. Chromium's source says why: while it holds that no toolbar shows, `dvh` is the page's own height with a
  toolbar's added, unless toolbars are ruled out altogether (`DynamicViewportSizeForViewportUnits`, `LargeViewportSizeForViewportUnits`), and a
  fixed box is laid out against the frame itself, with no such term (`InitialContainingBlockFixedSize`). There only the unit can be wrong that
  way, so a sheet is at 0 at both widths, and nothing is added to a foot.
- **`--amb-under` is nothing**, in every browser, and no part reads it. It stays for Money QR alone, whose `app.css` pads four boxes by it, its
  Save strip among them: at its next pull those 56px of empty room close by themselves. The token goes once that app no longer reads it.
- **What a consumer sees change**: on such a phone a sheet reaches the foot, and from 720px a card stands in the middle. Where the two units are one,
  which is everywhere else, nothing moves.
- Proved, in Chromium. The look of the height of the glass serves the stylesheets with `100dvh` written 56px too long in a window that is the glass,
  which is that phone. It drew that case before and let a sheet stand too high in it, since it held a second one, a window longer than the glass,
  to be the phone; Chromium gives no such window, and it is gone. Every sheet of the page ends on the window's foot or stands in its middle: at 390px, on
  its side, beside a tablet's rail, over a keyboard, on an iPhone and in an old browser. 13 breaks, each caught alone.
- Left as it was: a part of the height is still in `dvh`, so on that phone, held upright, the mood's flood and the most a picture or a filter's
  menu may stand are some 7% more than meant. The flood is ground, and the other two scroll or stand in what scrolls, so nothing is lost by it.
- Not proved: on the phone itself, and in any browser but Chromium.

## 0.7.94, one edge on every phone, and nothing cut in larger text (28 Dec 2026 MYT)

Found in Stay Ledger the day it went live, at the widths of iPhones and with the phone's text made larger. Each stood here, in the parts every app
draws, so each is mended here.

- **A control alone on its line ends where the rows under it end.** A lede's act, a to-do's, a stepper and its head stopped at 22rem, which is flush
  on a phone of 384px and 6 to 56px short of the list on an iPhone of 390 to 440. One token now, `--amb-lone` in `src/scale.css`: all of a line up to
  28rem, and 22rem of a longer one, so a tablet and a laptop keep what they had. A bank card's 360px had the same fault from 393px, and has the same
  mend in its own pixels.
- **A filter in larger text.** Its menu was never narrower than 14rem, so at 200% it was 448px on any phone (at 150% too on one of 320px), and its
  counts, with the end of every choice, were off the screen. It gives way to its room now. A choice longer than its line goes on under itself, in the
  pill and in the menu, and is never cut; until now the pill ran past the page with a long one, at any size of text. The pill's kind and its choice
  are parted by a word's space: 4px did not part them at twice the size, and "City All" read as one word.
- **A save bar says its words whole.** They were held to one line and cut: from 125% text on the smallest phones, from 150% on the rest, and at 200%
  beside a longer act none were left. The words and the act each go on to a second line, the act stands under the words where a word of each no
  longer fits side by side, and the bar grows upward on corners that stay as they are. What follows the words stands at the bar's end, a pair of acts
  as one act does, and a name with nowhere to part goes on under itself. The room a page keeps under itself is two lines of the
  reader's own text (`--amb-save-h`), three in a shell under thirteen of their ems; it is the tab bar's height, as before, until about 140%. A bar
  that has the dock alone keeps it too. A bar that needs more than that stands over the end of the page by the rest for as long as it shows.
- **A toast** keeps its corners from its third line on: with ends round however tall, they cut into its first and last lines.
- **A tab's count** stops growing at 15px, as the glyph beside it does not grow: at 200% its figure was as tall as the pill it stands in.
- **A segment's options** are as wide as each other until the longest word of one needs more than its share, and in a stack, a field, a sheet or a
  split's column they go on to a second line where one line cannot hold them. An option of two lines keeps the corners of one: "Booking site" in a
  laptop's side column at 200% lost the ends of its first word to them. `:where()` keeps a sliding segment, a wrapping one and a work shell's tabs.
- **A pill's label of two lines** has room over it and under it, where it stood edge to edge, and from the third line a pill is no rounder.
  A pill or an option of one line is as tall as it was at any size of text.
- **A lede's figure** of more than about eight digits broke in its middle on a phone of 320px at 200%: there it is a size smaller. This and the
  filter's pill were the two parts `MEMORY.md` noted as not holding, and Stay Ledger drew them in its own `app.css`; that block goes with its pull.
  In a split's column it broke from 150%: it grows to 45px there, the most at which twelve characters stand whole in the narrowest column (264px).
- **A laptop's column in larger text.** At 960px a split's column is 264px, narrower than any phone, while its shell is wide, so none of the
  phone's mends reached it. A long row's figure ran on past its card ("About MYR 1,782") and goes on under itself now, where a line of its own
  cannot hold it; the word under it has the three lines the row's other words have. A setting's whole figure stood on its name: it goes under the
  name where it has no room beside the name's longest word, at the name's own edge, with the mark still at the row's end. A menu as wide as its
  row lets go of its least width there, for its counts were past the column's edge, and a menu brought into view stops 8px short of the window's
  foot, where a long one read as cut. A field's hint too long for its box ends in dots, not in half a letter.
- **What a consumer sees change**, with its own markup as it was. At the ordinary size of text: on phones wider than 384px a lone act and a
  stepper, and from 393px a bank card, end on the list's edge (at 440px 56px and 48px further on); a filter's long choice wraps instead of
  leaving the page or ending in dots; a toast of three lines or more has corners of 31px, and a pill of three has 26px; an option takes the
  room its longest word needs; a hint too long for its box ends in dots; a setting's figure longer than its whole row wraps at a space at any
  width, as it did in a narrow shell (0.7.41's look held it to one line, and holds this now). All else is for larger text. Salt Admin's bar for
  ticked approvals has a group of two acts of its own: at 200% the group now stands under the words, which were cut, at the bar's end.
- Proved, in Chromium in the owner's face, with six looks more. One edge: 66 columns, from 320px to 700px by touch, a tablet and panes at
  960, 1180 and 1440, at 100, 125 and 200%. The filter: five choices, one of sixty letters with no space, alone and in a row, and four menus
  opened, on four phones and a laptop at 100, 150 and 200%. The save bar and the toast: 384 views, over the tab bar, alone and beside the
  rail, at four sizes of text; each line's ink is held against the shape it stands in. The count: 36 views, of one figure, two and 99+. The
  labels: 340, of one line to five, on three phones and in a split's narrow column. The narrow column: 300 rows, in splits at 960, 1180 and
  1440px, at five sizes of text to 200%. 76 breaks, each caught alone by `scripts/mutate.mjs`: ten passed at first, two more once the bar's
  look had been widened, and the looks now read what those broke. Two showed a line that did nothing, and each was taken out.
- Left as it was: a mini bar's words are one line and are cut, which no app draws yet. Not proved: on a phone itself.

## 0.7.93, the height a person sees, a year of nights, and a name that is never cut (27 Dec 2026 MYT)

Stay Ledger, the owner's record of stays, is moving to Ambient. These are the gaps that move met; two of the faults stood in Money Vault as well.

- **The height of the glass.** An app installed from Chrome on Android can be told that `100dvh` is a toolbar (56px) taller than the screen a person
  sees. On 27 Dec 2026 that put Stay Ledger's dock under the foot of the owner's phone, and every shell here was written the same way. Two tokens in
  `src/scale.css` now: `--amb-h`, the height a person sees (`100dvh` on an iPhone, `100svh` everywhere else, which is right because a shell scrolls
  inside itself), and `--amb-under`, what a browser counts below it. The shell, a sheet's cap and its full form, a wide table's frame, a slide and
  what is said over it, a cover and the version's line are sized by the first; a sheet, fixed to the window's foot, stands on the second. A browser
  that knows neither unit keeps `100%`. A keyboard that covers a page shrinks the visual viewport alone, so neither token moves while it is up, and
  nothing here reads that viewport. The check refuses `100dvh`, `100svh` and `100lvh` in a part, anything fixed to the window that does not stand on
  the second token (but a toast, which comes from the top), and `visualViewport` in `src/`.
- **A year of nights** (`amb-year`, the page Year). Twelve rows, a month each and a tap high: its short name, its days as a strip, how many nights.
  Every strip is 31 days wide, so a date stands under the same date of the month above, and February ends at 28. A stretch of nights carries the kind
  of its place: this is a listing, and Ambient's charts still take no kind. The key straight after it names every kind with its nights. The builder
  reads each strip against its words, refuses a hue that no word says, and shows the markup where a key's figure runs into its word.
- **An agenda's name may carry its kind**: it opens with a chip's dot, and its second line opens with the word the hue stands for: a count of nights
  or a sum is no such word, and is refused. A stay in its kind may stand again on another day, as one place is slept in twice in five weeks.
- **Six icons**: `amb-bed`, `amb-map`, `amb-calendar`, `amb-help`, `amb-locate`, `amb-settings`.
- **A list whose names are long** (gap J, `amb-row--long` beside `amb-row`). Beside an amount and a chevron a phone left a name 140px, so one past
  two lines, 20 letters or so beside a thumb, was cut, and a row is found by its name. The name now has the line to itself, three lines at most at
  every width, its words have three too, and what trails stands at the end of the line under it, on the words' baseline: a figure, its date or its
  word always under it, so the figures of a list stand in one place. What trails takes a line of its own only where the words would have less than
  6rem. Alone in its panes from 960px the row reads across, the name on two fifths of its line. The children and their order are the ordinary row's.
- **Six faults, by the letters they were found under.** F: a sliding segment in a pane that is full closed to 6px, since a row left to itself gives
  way to what scrolls; a pane's rows are as tall as what they hold. G: held sideways, a lead hero's kicker ran under the app bar's circles; the hero
  keeps the room of the circles that show, at either end. H: from 960px a way back stood over the title; the bar keeps its start as it keeps its end.
  I: a sum in a settings row broke between its unit and its figure; it is held whole. K: held sideways, a pill beside the lede under that hero stood
  under the circles too. L: held sideways, a title with no kicker stood at the row's end, beside the circles; it starts where the others do, and so
  does one whose kicker is hidden.
- **More, from a review of Stay Ledger on this version.** In forced colours a glass takes the page's own colour and stays as clear as it was, and a
  ground drawn as a fade is dropped, so a page's words showed between those of the dock, the bars, the circles, the toast, a sheet, its foot and the
  version in panes: each has a solid ground there. In a sheet with a foot a control the keyboard takes to, or a phone's Next key, comes to rest above
  the foot, which keeps the room of one pill or of two; nine fields of twenty stood under its button. The focus on what the foot itself holds moves
  the form by nothing. What a save could not do is said in that foot, over its button (the specimen's sheet "Order 0418"), and the foot keeps 8rem
  more while anything is. A sliding segment shows the part the keyboard is on, and a part the browser's snapping had cut again, pressed or focused,
  goes to the middle: a pressed one was left cut by as much as 15px. Its parts are a tap wide whatever their word: "All" was 40px.
- **At a larger text**, on a phone at 125 to 200%. A lead hero's kicker on a phone upright stands in the row of the bar's circles, and at 150% it ran
  under them: it stops 12px short of the ones that show and goes on under itself. A lede's act stands beside its words only where the longest of them,
  and the whole figure, has its room there: a figure's word broke in its middle, and a width alone could not tell. An agenda's dates keep to two
  fifths of the day, and to 120px at the least: they took 240px of 352, and a name beside them broke inside its words. A setting's value breaks
  between its words: a count of two figures stood one over the other and read as two, beside a long name at the ordinary size as well; and a row that
  opens stacks its value under its name. A figure dropped under its row's words wraps where the line does not hold it, and no longer pushes the page.
  A thumb's words stop at 16px, as the thumb stops at 56px.
- **A phone upright, zoomed, and half of a split screen.** At 165% a phone of 384 by 780 has a window of 233 by 473, as short as a phone held
  sideways, and a lead hero took that layout: its title was cut at the start, and five tabs ran past their bar. Half of a split screen at a larger
  text did the same: at 200% "Settings" began past the left edge of 360 by 380. The layout is for a window of 320px and over now, and of 18 of the
  reader's own ems, or of 440px up to twice the size, which keeps it under an open keyboard and in half of a split screen at the ordinary size. Tabs
  give way under a tap's width before they leave the bar.
- **Beside a mini bar**, on a phone held sideways, a tab keeps a tap's width at any size of text, and its words, which ran into each other at 150%,
  stand 8px from the next tab's. Where the mini carries a pill, the tabs show their glyphs alone under 38 of the reader's own ems, as on a phone
  under twenty: six names and the pill had no room for each other there, and the pill ran out of the window.
- Two things more came with them. Held sideways the title's line is a tap tall beside a circle (the hero 60px, not 40): 40px ended above the bar's
  foot, which `ambient.js` reads as a hero that has gone under the bar, so title and kicker were cut away at rest. And a way back that an app hides,
  not takes out, no longer lets the bar's other end slide to the start.
- **Stay Ledger is a consumer**, a folder of `claude-code` and not a repository of its own: `scripts/propagate.mjs` takes `at`, and the check reads
  that the guide, the README and the contract each say which folder of which repository.
- **What a consumer sees change**, with its own markup as it was. On an Android phone every shell and sheet end on the glass; on an iPhone and a
  desktop their boxes are the same to the pixel. On a phone held sideways a lead hero and its kicker stand clear of the bar's circles, 60px tall
  beside one, and a lone title at the start. From 960px a title stands 12px after a way back. A sliding segment in a full pane has its height again,
  so what is under it stands lower. A sum with an `amb-unit` in a settings row stays on one line, and under its name in a shell of 20rem or less.
  The figures of a legend with no shares stand at the line's end (no app draws one yet). In forced colours nothing shows through what floats. On a
  phone zoomed past about 162%, and in half of a split screen at a larger text, a lead hero keeps its upright shape. On a phone held sideways, at a
  larger text, the names of the tabs beside a mini bar with a pill give way to their glyphs (no app draws a mini bar yet). At a larger text the six
  parts above are drawn as they say, and at the ordinary size nothing of them moves but a count that was split and a kicker that ran under a circle.
  In a sheet with a foot the focus rests higher. A sliding segment's pressed part is never left cut, and one short word with no count is 4px wider.
  A suite that reads `100dvh` in the shell's rule reads `--amb-h` now: three tests of Salt Command's do (`admin-bar-foot`, `admin-frame`,
  `page-width`).
- **On top of 0.7.92**, with both sides whole. Two things did not sit together. Its check reads for a size with no floor, and refused a thumb's words:
  they are 12 to 16px now. And its list of each app's icon file had no line for Stay Ledger, so a run of `scripts/propagate.mjs` would have stopped
  there with three apps pulled: it has one, and the check reads that every consumer does.
- **Read again by two that had not made it**, before it went up: what putting the two versions together had added. Six things stood, each tried by a
  third reader or by its own case, and each is mended above or here: the hero in half of a split screen, the tabs beside a mini bar, a long row's
  words cut at 360px, an area of three capitals (USJ 9) refused as a sum, a check that a part's height named the space under the glass and so passed
  for standing on it, and a line of the guide that sent a screen with a way back to a title two circles cover from about nine letters: it sends it
  to the hero whose title stands under them. The first mend offered for the hero asked for the window's shape; it made half of a split screen taller
  for everybody, so the one taken asks for the room in the reader's own text. A fourth then read those mends alone, and four things more stood and
  are mended: the pill in the mini bar, a hero cut again past twice the size of text, a sum in another money (SGD 41) taken for an area's name, and
  the check of the foot, which took a room kept at it for the foot itself.
- Proved, in Chromium in the owner's face (`scripts/face.mjs`), on the two together: the build, 237 checks (10 new), 2,633 cases of the prover (81
  new) and all 108 looks in one run, fifteen of them new, the two whose lines changed after it drawn again. The height in ten windows: told 56px
  more than is seen, in a browser older than the units, under a keyboard that resizes the page with a sheet's field in hand, and on two desktops and
  an iPhone, where the shell, the dock or rail and every sheet stand as they do with `100dvh` written out. The year read as pixels in 10 views, in
  light, dark, forced colours and print. 48 views held sideways, 112 with a way back, 198 of a kicker beside the circles at three sizes of text, 16
  of long names in lists from 280px to 1,440, 30 of a lede's act and 30 of an agenda, settings and a list, at five sizes of text, 168 of a phone
  zoomed or in half of a split screen, and 336 of tabs beside a mini bar. A long form gone through with Tab and back at 320 by 640, at 384 by 780
  and at 150% text, over a foot of one pill, of two, of a pill and words, and of what a save could not do. 240 breaks, each caught alone by
  `scripts/mutate.mjs`: ten of them passed at first, and the looks now read what those broke, while a line whose break changed nothing was taken
  out. And 56 of 0.7.92's, written again from its lines, each caught too.
- Against 0.7.91's own stylesheets, at 1440 by 900, at 1180 by 820 and on an iPhone either way up, `--amb-h` is the window to the pixel and no box of
  a shell, a dock, a rail or a sheet moved; and in 22 windows a lede at the ordinary size of text is the same picture to the byte. The lines for a
  larger text move nothing drawn on the specimen at the ordinary size, in its 8 pages at 8 widths: one box alone is narrower, a lede's figure's, its
  words where they were. Pulled by their own tools into copies of the apps, before 0.7.92 stood under it: Money Vault and Money QR build and pass
  their suites (104 tests and 179 checks in the browser; 391), and Salt Command builds, its sections that read Ambient green but for the three
  tests above.
- **Read by Haiku**, given only the built guide: three screens, each built at the first go with no refusal. One held a year of nights with its key, long
  names beside amounts and a sum in a settings card; the other a week by place and a form whose save had failed. The year, its key, `amb-row--long`
  and the reason in the sheet's foot were drawn right. A month with two nights in each of two places left it to guess, so the page Year now says what
  a tie reads, and two cases hold the builder to it. The week it drew as rows with ringed thumbs, and did not choose the agenda. The third, on the
  words as they stand now, asked for a screen with a way back and two circles, two weeks of stays in their kinds (one place twice, one area USJ 9) and
  a list of long names: the agenda, its kinds in words, the long rows and a title clear of the circles were all drawn right.
- Not proved: on an Android phone, where the owner has confirmed Stay Ledger's own mend of 27 Dec 2026, the same two lines; in Edge and in Safari, but
  for what GitHub's run draws in them.
- Left as they were. On a page whose own document scrolls, in an Android tab with its toolbar slid away, a sheet stands a toolbar's height over the
  window's foot. A call in a bar (`amb-pill--bar`) is wider than a circle and its room is not kept. On a phone upright a way back stands over a lead
  hero's kicker, and a title of more than about 14 letters with no kicker over it runs under two circles. A to-do's acts start from 7rem each, so of
  three the longer words take two lines; starting each from its own words would mend that and move every pair at the ordinary size, so it was not
  done. `100dvh` is still written in the apps' own rules: once in Money QR's `app.css`, and twice in Salt Command's `design/site.css`.
- Owed: Money Vault, Money QR, Salt Command and Stay Ledger pull it, and Salt Command mends its three tests in the same change.

## 0.7.92, the medium and low findings (27 Dec 2026 MYT)

The owner's words of 27 Dec 2026: "Complete the medium severity findings in new sessions" and "Complete the low severity findings in new
sessions". Nine medium and 23 low, each checked against this tree before it was changed. Money QR, the vault and Salt Command pull it.

- **A stepper stands still where its field is shut.** A disabled field was stepped by its controls and fired its events, live in Salt Admin: a
  written-off sale's Handed over went from 1 to 1.5. Both controls now say so, whenever the app shuts the field or opens it, and the ends are read
  again at each press, so a figure an app sets with no event leaves no control dead (Salt Counter's Shop). A read-only field is still walked.
- **A table's reference keeps its 44px** where a second line stands under it: 31.5 to 33.5px of it answered a tap. It still passes under a held head.
- **Under forced colours** the slider's track and thumb, the equaliser and the skeleton are drawn: each was the ground's own colour.
- **Parts drawn in one go are wired once a parent**, and their statuses fitted in the next frame: 40 statuses were fitted 41 times.
- **Smaller, in the script.** Two toasts each go out in their own time; the script loaded twice wires nothing twice; a deck leaves an editable box its
  arrow keys; a filter's arrows go on from a dimmed choice; `Ambient.contents()` watches links drawn again. A card's number is 12px or more.
- **The builder.** It builds a lede with its action on the figure's row, and a kicker or an evidence word closed on a line of its own: each was refused,
  though the guide prints the first two. It refuses a board's screen not titled in an `<h2>`, a chart in a tile, a card or a menu (2.59:1 in dark), and a
  state's colour in a bar of clear glass (1.75:1). An attribute is read by its whole name: `data-id` passed for `id`.
- **The artifact's build proves every part's page**, 169 blocks where it proved 87, and stops on a warning too. LeadScreen and LongTable are mended: a
  model that copied either was refused or warned. The guide names five attributes the script reads and it did not.
- **The check** sees every way of writing a colour, a size, a blur, a sideways scroll and a motion (44 lines of 55 passed unseen), what loads, the type
  tokens' own sizes, a class no page shows, and an attribute the script's head leaves out. `measure()` holds three pairs more.
  Not seen still: `overflow-y: auto` with nothing said of x, which five sound blocks write.
- **The pull tool** says the design system has moved on whatever branch its checkout is on: it said so only on a clean `main`. From here on, an app's
  build beside a checkout that has fetched a newer version stops until the app pulls, as `docs/CONTRACT.md` now says. This changes
  `consumer/designsync.mjs` itself, so each app copies the tool as well as pulling. The one line the entry before 0.7.91 owed is in all three.
- **Tools.** `scripts/mutate.mjs` takes a free port and waits for its server: with a fixed one, a second run's copy could be read and a break nobody
  read called caught. `scripts/propagate.mjs` says where an app's icon has changed since its last pull. A change to `scripts/build-page.mjs` alone no
  longer runs the browsers on GitHub. The consolidation plan says both app moves are done.
- Left alone, each for a reason: five of the tools (one mended already, three with nothing to do, one that can only stop a run out loud) and four of the
  parts (one mended already, a pointer's tab at 4.02:1, one minute of the hour at its floor, two sample links).
- Proved: 109 breaks, each caught alone, through `scripts/mutate.mjs` and four by hand in the artifact's build. The prover whole, and the shoot whole in
  the looks' own face, in Chromium. Three new looks, "0.7.92's stepper", "0.7.92's repairs" and "0.7.92's smaller repairs", the filter's arrows by real keys. One
  look was itself wrong and is put right: it read a skeleton in a thumb's shape, which passed with the rule for skeletons taken out. The guide's changed
  sentences were tried on Haiku with the built guide alone: four pages, each built by the builder the first time.
- Not proved: Firefox's three slider lines here (its engine is on GitHub's machine, and no look there reads a slider), WebKit and Edge (Chromium stood
  in), an app's build on the new pull tool, and `propagate`'s word about an icon, which no proof here runs.

## 0.7.91, a bar in the colour of its theme (27 Dec 2026 MYT)

- **The owner's word of 27 Dec 2026: "The navigation bar does not match the theme colour"**, on Salt Admin in Dusk, "Same on Salt Desk", in Lagoon.
  In dark the tab bar was filled with the mood's well, the shade of a sunken field, so it stood darker than its page and its cards. It is the
  mood's surface now, the cards' own colour. So are the save bar beside it and the rail on a wide window, which share the capsule's glass.
- The current tab keeps its patch of the well, so its accent holds. The mini bar over the dock keeps the raised pane. Light has not changed.
- The build refuses a dark bar that is not lighter than its page.
- **Two looks no longer turn on the machine's speed.** On a slow machine of GitHub's, "filters that narrow" (500 lines within 600 ms) took 634, and
  the quote jump's mark, up for 1.2 s, had gone before its picture. The first now allows ten times what one layout of the same table takes there,
  where that is more. The second holds the page's own 1.2 s timer, takes its picture, lets the timer go and reads that the mark has gone.
- Proved: the build measures every ink, glyph, tab and patch on the new ground in the four moods and at every minute of the three turns; a tab's count
  is 3.48:1 or more over a payment code's white field. The looks for clear glass, the save bar, nesting and the hour are green, in Chromium. 5 breaks
  each caught alone. Slowed six times, the quote jump's look passes; slowed eight, 500 lines took 3,388 ms where 5,790 are allowed.
- Owed: Salt Command, the vault and Money QR pull it. Stay Ledger types this colour into its own stylesheet and is mended there.

## After 0.7.90, no version: the builder reads a page as a browser does (27 Dec 2026 MYT)

Nothing a page or an app draws has changed, so no version was raised and no app has anything to pull. The next version's entry takes this in.
The owner's word of 27 Dec 2026: "Complete the high severity findings in new sessions". Three of the seven were in `scripts/build-page.mjs`.

- **The cause.** The builder's rules looked for markup by one spelling (`class="..."`, ` style=`), so the same markup spelled another way built, and
  a comment was read as markup. It now reads the body once as a browser does, tag by tag, and every rule reads that copy: comments blank, names in
  small letters, values in double quotes, a script's own text no markup. A line's number is still the file's.
- **Refused now, each naming its fix.** A style or a handler in capitals, with no space before it, after a slash or with no quotes; a class the system
  has not got however it is quoted; a tag, an attribute or a closing tag in capitals; an attribute with no quotes, after a slash or run into the
  last; a tag, a comment or a script that never closes; `<!` or `<?` that opens no comment.
- **Another origin (rule 1).** Any address that loads or sends (`src`, `srcset`, `poster`, `background`, `action`, `formaction`, `ping`, and `href` on
  all but a link) with a scheme other than `data:image/`, with `//` or with a backslash, a character by its number read as that character. The tags
  `link`, `meta`, `base`, `iframe`, `frame`, `object`, `embed`, `audio`, `video` and `source`, and a drawing's own `set` and `animate`, whatever they
  hold. A link may go to any address and may not run a script.
- **Colour.** `<font>`, and `bgcolor`, `color`, `fill`, `stroke` and their like on any element; before, only on eight of a drawing's.
- **Builds now, and did not.** A comment that holds an old class name or a colour; the word "style" before an equals sign in a sentence. A dash in a
  comment is still refused (rule 11). An attribute in single quotes still builds, and what it says is now read.
- Proved: 81 new cases (`--only spelling`, `--only "another origin"`, `--only "colour by"`), and 73 breaks of the builder each caught alone by
  `scripts/mutate.mjs`. The 410 bodies that built before (the prover's, the artifact's and the seven plans here and in `salt-command`) were each built
  by both builders, and the finished pages are the same to the byte.
- Not read: what a page's own script does (an `import`, a `fetch`, an address it sets). The builder reads a script's text for a style, a class, a
  colour and a dash alone.

## After 0.7.90, no version: the tools say what is wrong, and the builder's first rules are proved (27 Dec 2026 MYT)

Nothing a page or an app draws has changed, so no version was raised and no app has anything to pull. The next version's entry takes this in.

- **The builder.** A character written by its number (`&#160;`, `&#8217;`) is no longer refused as a loose filing number. A dash written by its
  name or its number (`&mdash;`, `&#8211;`, `&#x2014;`) is refused as the dash is: one in tens was stopped before only by the filing number's
  words. A `data-mood` that is not one of the four, or a `data-theme` that is not light or dark, is refused: it built, and a shell's went onto
  the page's own ground as written.
- **Proofs.** The builder's first rules had no case in `scripts/prove-rules.mjs`: a style attribute, a style element, a class the system has
  not got, a colour written out, a dash, a `<body>` tag, a bare input, an icon the sprite has not got, a button of one icon with no name. Each
  has one now (`--only "first rules"`, 18 cases), and 20 breaks of the builder were each caught alone by `scripts/mutate.mjs`.
- **Tools.** `scripts/mutate.mjs` reads its list whole before it copies anything (a mistyped `run` ended it with a `TypeError`) and removes its
  copies whatever ends the run. `scripts/serve.mjs` answers 400 to an address with a cut percent escape, which ended the server.
  `scripts/app-icons.mjs` runs when its path holds a symlink: it did nothing there, and passed. `scripts/propagate.mjs` stops at once on a
  branch not named `main`, as every app's pull would. `consumer/designsync.mjs` refuses a `main` with no `origin/main` at all.
- **GitHub.** The face's step stops when the face cannot be had: its failure was lost inside `echo`. A change to `scripts/prove-rules.mjs` alone
  no longer runs the browsers. `package-lock.json` is ignored: an `npm install` here writes an empty one, which made this checkout
  "uncommitted" to propagate and to an app's pull.
- Not proved: `ci.yml`'s two changed steps on GitHub's own machine, before the run of the pull request that carries them. Owed: the pull
  tool's one line in each app's copy (Money QR, the vault, Salt Command), by each app's own rules. Left for a version, each proved and written
  in that pull request: the builder's rules that pass by case, by quotes or after a slash, and what it lets in from another origin; in
  `ambient.js`, a stepper that steps a disabled field, a second toast that leaves the first lit, and five smaller; the slider under forced colours.

## 0.7.90, every app's icon from one recipe (27 Dec 2026 MYT)

- **The owner's word of 27 Dec 2026: "Make sure all the app icon or browser icon, has a consistent design"**, and his four groups: the three Salt
  apps; QR and the vault; the mail connectors and Stay Ledger; Ambient's pages. Five drawings of icons stood in five repositories. They are now
  one, `scripts/app-icons.mjs`: the recipe he picked on 17 Dec 2026 ("Glass"), a mood a group (his answer, "One colour per group"), a mark an app.
- `npm run build` writes `icons/`, two SVG files an app; `--png` writes an app's own files at the sizes it asks for. The specimen shows all
  nine, wears Ambient's own in its tab, and a page built to stand alone carries it too. `specimen/icon.svg` is gone.
- The build refuses a group in two moods, two apps with one mark, and a mood where the white mark falls under 3:1 anywhere it may stand.
  The lowest is 3.43:1, on Slate at home.
- **Names**: Salt QR is Money QR and the vault is Money Vault on every current page here (his choice of 27 Dec 2026). History keeps the old.
- Proved: Salt Counter's home icon comes out the same to the pixel as the one it ships, and Money QR's within 3 in 255, from another
  rasteriser. Tabs differ from both along their round corners alone. At home every mark stands inside the circle
  Android's mask keeps, centred within 2px of 512 by its own bounds.
  Six breaks of the check, each caught alone: a group in two moods, a mark twice, a thicker glass, a paler mood, a file edited by hand, a file of no
  app. The specimen read at 390 and 1180 with nothing refused; every look runs on GitHub's machine before this lands.
- Not tried on a phone's home screen: each app does that with its own files.

## 0.7.89, a link's words are its own (27 Dec 2026 MYT)

- **The owner's word of 27 Dec 2026: "fix the chat link faults in Ambient too".** Two links on lines that follow each other, in a chat line
  (`amb-msg__url`) or a paragraph (`amb-link`): each is 44px high by padding on lines 24px apart, and the lower one's padding lay over the lower
  half of the upper one's words, so a tap there opened the wrong address. A link's words now stand in one bare `<span>`, a layer over every link's
  padding: from the top of the words to the foot they open their own link, and only the strip between the lines is shared.
- For that a link carries no `z-index`, so the button that opens a chat line's acts moves behind the bubble's words, and those words let a tap through
  to it. A tap on the plain words, on the glyph and on a card do what they did.
- **A chat link's tap is 44px in a face of short lines too**: 13px each way, as `amb-link` has, not 12. GitHub's own machine had found it 43.
- The builder writes the span where a body leaves it out and takes it where it is written; an app that draws a link writes it itself. No app draws
  one yet (read 27 Dec 2026 on the three apps' main branches), so no app has anything to change.
- A footnote's call still lies over a link's words beside it: its figure is one character wide and needs its 44px.
- Proved: the look "0.7.89's links' own words" (two links under each other in a chat line and a paragraph, nine points on every row of their words,
  the room round them, the plain words, and a real press, at 320, 390, 390 at 200% and 1180, and in WebKit); 8 breaks, each caught alone; the
  finished pages read for the same in Firefox and WebKitGTK; 5 cases of the builder.

## No version: checks on GitHub, and a guide that says what is so (27 Dec 2026 MYT)

- **Checks on GitHub** (`.github/workflows/ci.yml`), the owner's yes of 27 Dec 2026: on every pull request the build is level, then `check` and
  `prove`; where a change is drawn, every look in Edge, Chrome and WebKit, and the finished pages in Firefox and WebKitGTK. A browser that is not
  there is a failure (`--real`, `--need`), never a stand-in.
- **The eight red looks of a cloud session are explained.** All eight pass, unchanged but for one, once the machine draws Selawik, Microsoft's open face
  with Segoe UI's widths (`scripts/face.mjs`): it was the face, not the design. The one, the long state label, typed the owner's own face's width
  into the look; it now sets the label to the 332px it means, and lets the face settle one width of the text at 200%.
- **A fault found and not fixed**: two links one straight under the other in a chat line. The lower one's tap covers the lower half of the upper
  one's words, so a tap there opens the wrong address. It is `src/`, so it waited for a version of its own (0.7.89); the look reads the
  upper half, which holds in any face. The first run on GitHub found the same link's tap 43px high in WebKitGTK: the runner draws Liberation Sans,
  whose lines are Arial's. With the line height of an iPhone's or an Android phone's face put on Selawik it is 44 in the same engine (not
  tried on a phone), so the job now draws in Selawik as the looks do, and the 13px that `amb-link` has goes in that same version.
- **A look that read the clock**: real Edge on GitHub's two cores read a Reset still dim 450ms after it woke, since a fade moves with the frames and
  none had been drawn (seen here with the frames held: 0.45, then 1 once the fade is finished). The look finishes the fade before it reads;
  a Reset that never lights and one that never dims are each still caught.
- **A look that counted its own cover's seam**: the element thumb in a mini bar, read in real WebKit on Linux for the first time, "stood 56px down". The look
  lays an outline round the thumb to hide what is beside it; that engine leaves a hairline between the two at the corners, and the bar's glass showed
  through it as ink. That thumb is now read against a shot of itself with nothing drawn. Seen red here with the hairline made on purpose and green
  with the new reading; a word moved on to the shape, and one on to the ring, are each still caught.
- **The guide, the README, the contract and the specimen say what is so.** They still said that two apps were planned, that Salt Command was on
  the older system, that the builder lay on a computer lost on 17 Dec 2026, that a card shows its CVV and PIN, and that heat may choose a
  staff screen's mood; and the guide never named eleven newer parts or a third of what `ambient.js` answers to.
- `npm run check` now holds them to it: no path on a computer, no typed count or version, every app beside its tool and its build, every
  attribute and event of `ambient.js` in the guide and in `index.d.ts`. `npm run propagate` runs Salt Command's three syncs, not one.
- **Read by Haiku**, given only the built guide: a dashboard with a table that sorts itself, filters that narrow it, a stepper in steps of 12 and a
  password with an eye, in two builds; drawn at 390 by touch, all four work and nothing runs off the side. It found the word "undefined" under
  SecretField's last heading (a part with a blank now fails the artifact's build), no way to the dashboard from the table of screens, and no word
  that a share is a whole percent: all three put right.
- Proved: 10 breaks of those checks, each caught alone (`scripts/mutate.mjs` takes `"run": "check"`), and the blank part by hand.

## 0.7.88, a person chooses the mood (27 Dec 2026 MYT)

- **Theme and mode** (`amb-looks`, `amb-look`), the owner's word of 27 Dec 2026 for the three Salt surfaces: four tiles to choose from, Lagoon, Flare, Dusk and
  Slate, each real radio's face drawn in its own mood on its own mesh with its name in the ink, two to a row on a phone and four on a wide page. The
  one chosen wears the page's accent on its edge and a tick. Under them Light, Dark or System is the segment that was already here.
- The app applies a choice as it is tapped, on `<html>`, so the page is its own preview; System is no `data-theme` at all. Ambient keeps nothing: where the
  choice is kept is the app's. A page that is read never asks.
- The builder refuses a tile that shows one mood and gives another, moods other than the four once each, none or two chosen, and a mood on the label.
- No new pair of colours: the ink on a mesh, and the accent as an edge on a base, a surface and a sheet, were measured already.
- Proved: 12 cases, the look "0.7.88's choice of a mood" (390 by touch, 1180, light and dark, forced colours), 10 breaks, each caught alone. Not run:
  Safari itself, a real phone, a screen reader.

## 0.7.87, decks: what is said over a slide, and columns that hold (27 Dec 2026 MYT)

- **Notes.** `<details class="amb-said"><summary>Notes</summary><p>...</p></details>` straight after its slide: shut, never printed, 1,200 letters
  at most. A tap opens one; N opens and shuts them all and the slide on show does not move.
- **Held columns.** An even table on a slide may give a column of words its share, `amb-col-20` to `-60`, on the head. The builder then knows
  every column's width, counts the lines by letters and refuses a table too tall for its slide, naming the deepest cell. Held against 60 tables
  of random words drawn in Chromium: the estimate is 1% off at the middle, 7% under and 11% over at the ends; all 16 that ran past 16:9 were
  refused and one that fitted was. A table of three columns or more with a cell over 40 letters and no held columns is warned of, not refused, so
  a deck already built still builds.
- **Read by Haiku**, given only the built guide: a report (stacked and signed bars, a quotation, a note, a link, levels) in three builds and a deck
  of five slides in five, each slide 16:9 as drawn. What stopped it was put right: the refusal of a tall table now says how many letters its
  column holds and names a larger share only where there is one; the notes' says where the body closes; the guide's table of a document's parts
  names the new charts, and FiguresTable says how to write a figure nobody has.
- The finished deck has eight slides (a table of held columns is new), two with notes; it prints eight pages.
- Proved: 25 cases, the look "0.7.87's deck parts" (390 by touch, 1180), 29 breaks, one not caught there: the fixed layout itself, which 0.7.47's look holds.

- The whole of it, for 0.7.85 to 0.7.87: build, check, 2,383 cases, the ten pages in Firefox and WebKitGTK, and the shoot in a cloud container:
  152 looks, 8 of them red with the same words as on 0.7.83 there (the explained head, the wide table, the state's word, the agenda at 820px, the
  status end, the long state label, the pace, the 7rem figure). All eight measure how wide words fall, and that container's face is not the
  owner's, but nobody has shown that is the cause of each: run them on his machine. Not run: Edge, Safari itself, a real phone, a screen reader.

## 0.7.86, documents: links, notes, a quotation, a picture, and how sure a figure is (27 Dec 2026 MYT)

- **How sure.** An Estimate or an Assumption may say `75% confident` after its word (0, 25, 50, 75 or 100, the owner's rule of 11 Dec 2026), its
  mark filled as far. All on a page or none; on a page of levels nothing is Unverified, and Verified carries none.
- **A link in a sentence**, `amb-link`: 44px tall by padding that moves no line. This lifts the old rule against one. Its words say where it goes.
- **Notes**, `amb-call` and `amb-notes`: numbered in the order they are called, each with a way back; on a paper a plain `<sup>`.
- **A quotation** (`amb-quote`, 240 letters, one a section, never on a slide) and **a picture with its caption** (`amb-figure`: its own shape, its
  size written, its alt not its caption).
- Proved: 70 cases, the look "0.7.86's reading parts" (390 by touch, 1180, light and dark, pixels and taps), 61 breaks.

## 0.7.85, charts: bars that stack, bars under zero, a line with a gap (27 Dec 2026 MYT)

- **Bars that stack** (`amb-chart__plot--stacked`): two or three pieces, the table ending in a Total the builder adds up.
- **Bars either side of zero** (`amb-chart__plot--signed`): the scale's own 0 (`amb-chart__zero`) is the line they stand on. No colour says which way.
- **A line with a gap**: the cell says `No figure` and the line is drawn in runs; a figure alone is a dot (`amb-chart__dot`).
- **No donut, on purpose.** A share bar already shows a whole and its pieces, and a length is read truer than an angle (CLAUDE.md section 5: never a
  second part for one job).
- Proved: 38 cases, the look "0.7.85's charts" (pixels at 390 and 1180, light and dark), 33 breaks; one was not caught and its clause was rewritten.
- **Mended.** 0.7.84 put the button over a message 1px outside its bubble, which turned the 0.7.81 look red, and its pull request said wrongly that
  no look had newly failed: the two logs were compared before the run had ended. The bubble is a tap tall instead. Two looks had crashed since
  0.7.79 on specimens it added (a mini bar with no thumb, a split with no foot), so the hour, the washes and the element thumb had gone unread:
  they read again and hold.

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
  and a message's opener 43px tall in WebKit. WebKitGTK is Safari's engine, not Safari: no iPhone has been tried.
- The page's audit no longer counts the element thumb's 9px words, rule 5's own exception, as a fault.
- Proved: `prove --only 84` (7 cases, 5 refused), the group cases, five kinds of page for the ground, the look "0.7.84's repairs"; 11 breaks,
  each seen to fail. Not proved by a break: the clipped mix (the two sums differ by 2 a channel, the look's own reading).
