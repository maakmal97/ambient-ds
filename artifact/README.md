Ambient is the main design system. Each screen takes the colour of what it holds, the way a music player takes the colour of the album it plays: a mood floods the top of the screen, glass floats over it, and one solid pill is the thing to press.

Version {{VERSION}} holds the parts of two apps, **Salt QR** (how to pay an account) and **the finance vault** (accounts, cards, loans, statements), the parts of a **document** (a report, a plan, a memo, a review, a board), and the parts of a **page of data**: charts drawn in the page, and a dashboard. Parts for decks, print and maps are still being brought in from the systems Ambient replaces. Until a part is listed in section 10, it does not exist.

## 1. Which job is this? Decide first

| If you are asked to | Do this |
|---|---|
| Build or change a screen inside an app that carries Ambient (`Code\qr-command`, `Code\qr-vault`) | Work in the app's repository. It carries its own copy of Ambient, pulled from `Code\ambient-ds` with `node tools/designsync.mjs --pull` and checked with `node tools/designsync.mjs --check`. Never copy files from this page into an app. Never edit the text between the two `DESIGN tokens` marker lines, or `ambient.css`, `ambient.js` or `icons.svg` inside an app. Write markup with the classes listed here. |
| Make a mock-up of a screen, or a board of several screens | Follow section 2, steps 1 to 5. |
| Write a report, a plan, a memo, a review or a board of work: a page that is read | Follow section 2, "A document". |
| Build a dashboard, or put a chart in a page: bars, lines, shares of a whole, a month by its days, a strip of rates | Follow section 2, "A page of data". |
| Make a deck, a slide, a page for print or a map | These are not in Ambient yet. Stop and say so. Never hand-draw one and never borrow another system's classes. |
| Use a part, a colour, an icon or a layout that is not listed here | Stop and say what is missing. It is added in `Code\ambient-ds`, the version is raised, and it is pulled. Never improvise it, and never write a colour. |
| Make external Skye-branded material | Use the Skye Renewables design system, not this one. |
| Work on the live Salt apps (Salt Desk, Salt Admin, Salt Counter) | Use the Salt Commodities design system until that app has moved to Ambient. |

## 2. Build a page in five steps

1. Start from a finished screen, never from nothing. Pick the nearest one in the table below, read its page (`project/components/<Name>/README.md`) and copy its markup into a file of your own (for example `body.html`). Write only the body: the board or the shell, then any sheets, then the one toast. Write no `<html>`, `<head>` or `<body>`, no `<style>` and no colour. One `.amb-shell` is one screen.
2. Change the screen to what is asked. To add a part, copy its markup from its component page (`project/components/<Name>/README.md`, section "Markup"), then change only the words, the figures and the icon names.
3. Build the page with the builder. It puts the tokens, the parts, the icons and the script round your body, so no file of the system is ever pasted or retyped:

   ```
   node "C:/Users/maakm/Claude/Code/ambient-ds/scripts/build-page.mjs" body.html page.html "Page Title"
   ```

   Write the path with forward slashes and in quotes, as here: it then runs in PowerShell and in Git Bash alike.

   Add `--artifact` at the end when the page will be published with the Artifact tool.
4. The builder refuses a body that breaks a rule and says where: a class that is not Ambient's, a `style` attribute, a colour, an icon that does not exist, an icon button with no label, a dash, a bare `<input>`, a second `<h1>` or none, two frames with no board, a second toast, a dock without `amb-screen--docked` or the class without a dock, a bare `<a>`, a table cell with no `data-label`. In a document it also refuses what "A document" below lists, and in a chart or a dashboard what "A page of data" lists. Put right what it names and run it again. Do not work round it.
5. Run the checklist in section 9 before you hand the page over.

| The screen shows | Start from |
|---|---|
| A list of accounts, cards or anything with a total | `ScreenVaultHome` |
| One card and its details | `ScreenVaultCard` |
| Spending, shares of a whole, figures for a month | `ScreenVaultAnalysis` |
| Loans, instalments, progress towards something | `ScreenVaultLoans` |
| Files added and their states | `ScreenVaultStatements` |
| A sign-in or a locked state | `ScreenVaultLock` |
| A list to reorder, switch on or switch off | `ScreenAdminList` |
| How to pay: a code, or values to copy | `ScreenSaltQRCode`, `ScreenSaltQRTransfer` |
| A list with a choice above it | `ScreenSaltQRList` |
| A page a stranger opens from a link | `ScreenPayerLink` |
| A laptop: a rail and two columns | `ScreenVaultWide` |

A page of one screen is one frame, and its hero title is the page's one `<h1>`:

```html
<div class="amb-frame">
  <div class="amb-shell" data-mood="lagoon">
    <div class="amb-appbar">
      <button type="button" class="amb-circle" aria-label="Back"><svg class="amb-icon" aria-hidden="true"><use href="#amb-back"/></svg></button>
      <span></span>
    </div>
    <main class="amb-screen">
      <header class="amb-hero amb-mesh">
        <h1 class="amb-hero__title">Accounts</h1>
        <p class="amb-hero__sub">Choose one to show how to pay it</p>
      </header>
      <div class="amb-stack">
        <!-- parts go here -->
      </div>
    </main>
  </div>
</div>
<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>
```

A page of two or more screens is one board. The board's title is the page's one `<h1>`, so each screen's hero title is an `<h2>`:

```html
<div class="amb-board">
  <header class="amb-board__head">
    <h1 class="amb-board__title">Cards and spending</h1>
    <p class="amb-board__sub">Two screens of the vault</p>
  </header>
  <div class="amb-frame">
    <p class="amb-frame__name">Cards due</p>
    <div class="amb-shell" data-mood="flare"><!-- app bar, screen (hero title an h2), dock --></div>
  </div>
  <div class="amb-frame">
    <p class="amb-frame__name">October spending</p>
    <div class="amb-shell" data-mood="flare"><!-- app bar, screen (hero title an h2), dock --></div>
  </div>
</div>
<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>
```

- Every screen is one `.amb-frame` holding one `.amb-shell`. A laptop is `.amb-frame amb-frame--wide` holding `.amb-shell amb-shell--rail`.
- A page has one toast, the last thing in the body, however many screens it shows.
- Inside `.amb-screen` only these stand directly: `.amb-hero`, `.amb-stack`, `.amb-list`, `.amb-tiles`, `.amb-form`, `.amb-split`, `.amb-blurb`, `.amb-more`, `.amb-drawer`, `.amb-section` and, in a document, `.amb-doc`, or on a dashboard, `.amb-dash`. Everything else (a plate, a notice, a card, a field, a segment, a chart) goes inside an `.amb-stack`.
- A page that is read (a report, a plan, a memo) is a document: one `.amb-shell` with no frame. Follow "A document" below.
- A page of figures that is watched (a dashboard) is one `.amb-shell` with no frame too. Follow "A page of data" below.
- In an app there is no frame and no builder: `class="amb"` goes on `<body>`, the shell is the whole screen, and the app carries the system by `tools/designsync.mjs`.
- Where the repository `Code\ambient-ds` is not on the machine: read `project/components/bundle.css`, `project/components/icons.svg` and `project/components/bundle.js` from this artifact with the Artifact tool (each read saves the file to disk), and join them with a short script in this order: `<style>`, bundle.css, `</style>`, `<div class="amb">`, icons.svg, your body, `</div>`, `<script>`, bundle.js, `</script>`. Never retype a file of the system.

### A document: a report, a plan, a memo, a review

A document is built by the same five steps, with these differences.

D1. Start from a finished document, never from nothing. Read its page (`project/components/<Name>/README.md`) and copy its markup into `body.html`.

| The page is | Start from |
|---|---|
{{DOC_TABLE}}

D2. Keep this skeleton. A document is one shell with no frame, no app bar, no dock and no toast (it takes the toast only when something on it copies with `data-amb-copy`). Its headline is the page's one `<h1>`; each section is a `<section class="amb-sec">` with an `id` and an `<h2 class="amb-section">`; the contents hold one link for each section.

```html
{{DOC_SKELETON}}
```

D3. Give each section one job, and build it from the part that does that job. Read the part's page before you use it.

| The section must | Use | Goes in |
|---|---|---|
| Give the judgement of the whole page | `Verdict` | an `.amb-stack` |
| Show figures in lines and columns, with totals | `FiguresTable` | an `.amb-stack` |
| Show what a change did to a few figures | `Compare` | an `.amb-stack` |
| List what was found, by severity | `Findings` | an `.amb-stack` |
| Show a sequence of stages and which one is in hand | `Steps` | an `.amb-stack` |
| Show events with their dates | `Timeline` | an `.amb-stack` |
| Say who does what by when | `Register` | an `.amb-stack` |
| Say how far each figure can be trusted, and its source | `Evidence` | where the figure is |
| Show what changed since the last draft | `ChangeMarks` | an `.amb-stack` |
| Say a caveat the page needs said | `Notice` | an `.amb-stack` |
| Give three or four figures at the head of the page | `Tiles`, each ending with a basis | the body or a section, directly |
| Show figures as a drawing: side by side, over time, as shares of a whole, by day | `Bars`, `Lines`, `ShareBar`, `Calendar` (see "A page of data") | an `.amb-stack` |
| Explain, in sentences | `Prose` | a section, directly |

Order a report's sections as its reader needs them: the verdict, the figures, the findings, the evidence, and the action register last.

D4. Hold to these rules. The builder refuses a body that breaks one, and names the line.

1. The `<h1>` states the finding as a sentence with its figure: `Moving the term loan to Meridian Bank saves MYR 270,000.00 over five years`. Never the name of the subject. What the document is goes in the chip above it: `Report, 12 Nov 2026`.
2. Every section is `<section class="amb-sec" id="a-name">` and opens with `<h2 class="amb-section">`. After the heading only `.amb-prose`, `.amb-blurb`, `.amb-tiles`, `.amb-list` and `.amb-stack` stand directly in it. Everything else goes inside a `.amb-stack`.
3. The contents hold one `<a class="amb-contents__link" href="#id">` for each section, in the same order. From four sections a document must have contents.
4. Every figure carries its basis: each `.amb-tile` ends with `<span class="amb-basis">`, and each financial table is followed by `<p class="amb-basis">`. A tile's second line is `amb-pos` or `amb-neg` only where it says which way a figure moved (`125 bp lower`); what a figure is made of is `amb-muted`.
5. An evidence word is one of four, written exactly so: `<span class="amb-claim amb-claim--verified">Verified</span>`, `<span class="amb-claim amb-claim--estimate">Estimate</span>`, `<span class="amb-claim amb-claim--assumption">Assumption</span>`, `<span class="amb-claim amb-claim--unverified">Unverified</span>`.
6. In a financial table the unit is in the heading, after a comma, and never in a cell: the heading is `Interest, MYR '000` and the cell is `732.0`. The table has a `<caption>`, a `scope` on every `<th>`, a `data-label` on every `<td>`, and six columns at most.
7. A source is `<cite class="amb-cite">` in one format: `Name, DD Mon YYYY, "Subject" (#id)`.
8. No link inside a sentence. A link is a row (`<a class="amb-row">`) or a quiet pill.
9. A state is a word in an `.amb-chip`, one or two words: a finding's severity is `High`, `Medium` or `Low`; a step that is done or in hand says `Done` or `Now`; a verdict is `Proceed`, `Conditional` (go ahead once a condition is met), `Hold` or `Decline`; an action is `Overdue`, `Due`, `Open` or `Done`. One word has one look everywhere on the page: copy the chip's class with its word from the part's page.
10. An evidence word opens its basis, a space follows it, and a basis has one: `<p class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> Sales held flat through 2027.</p>`. What stands differently gets a basis of its own, or a finding.
11. Write each source whole at least once (rule 7). Anywhere else its number alone is enough: `(#014)`. Where nothing is filed, the cell under `Source` reads `None filed`, and that line is an `Assumption` or `Unverified`, never `Verified`.

D5. Work every figure out before you write it: lines add up to their totals, a saving is the difference of the two figures beside it, and a figure that appears twice on the page is the same both times. The headline, the verdict's basis and the first tile give the same figure. State a saving net of what it costs to get, or say what it is before (`before the cost of moving`). If you were given no figure for something, do not invent one: say what is missing.

D6. Build it with the same command as any page (step 3), and run the checklist in section 9.

### A page of data: a dashboard, or a chart in a document

A chart is drawn by its own markup. There is no chart library and no script, and you work no coordinate out: the drawing is an SVG in the data's own units, so a bar's `height` is its figure and a line's `points` are its figures. The builder reads every drawing against the table of figures beside it, refuses one that disagrees, and names the line to write.

K1. Decide which page this is.

| Asked for | Build |
|---|---|
| A dashboard: figures that are watched, several charts on one page | Read `project/components/DocDashboard/README.md` and copy its markup into `body.html`. Keep the skeleton in K2. |
| A report, a review or an analysis that needs a chart | Build the document ("A document", above) and put each chart inside a section's `<div class="amb-stack">`. |
| One chart on a screen of a mock-up | Put the chart inside the screen's `<div class="amb-stack">`. |

K2. A dashboard keeps this skeleton: one shell with no frame, the headline, then one `<div class="amb-dash">` that holds only `.amb-tiles` and `<section class="amb-pane">`. It has no `amb-doc`, no `amb-sec`, no contents and no toast.

```html
{{DASH_SKELETON}}
```

K3. Pick each part by what the reader must see. Read the part's page before you use it.

| The reader must see | Use |
|---|---|
| The one number the page is about | `LeadFigure`: the first tile takes `amb-tile--lead` |
| Two to twelve figures side by side, or each against last year's | `Bars` |
| A figure against a fixed target or budget, point by point | `Bars` with two series: the figure, then the target (`Budget`), the same in every point. Say the gap in words in a tile |
| How a figure moved over time, for one to four series | `Lines` |
| What a whole is made of, in two to four pieces | `ShareBar`. Given five or more pieces: the three largest and then the rest added up as `Everything else`, or all of them as meter rows (`Row`) |
| On which days of a month something happened, and how much | `Calendar` |
| Several rates and how each moved | `RatesStrip` |
| A figure that may still change | `LeadFigure`: the number in `amb-prov`, and the word Provisional |
| Exact figures in lines and columns, with totals | `FiguresTable` |
| Shares or progress for more than four things, or with long names | `Row`: a list of meter rows |

K4. Write a chart of bars or lines in this order.

1. The figures, as a table: one `<tr>` for each point (2 to 12) and one column for each series (bars 1 or 2, lines 1 to 4). Each cell is the number alone, written as a reader reads it: with its comma (`12,490.80`) and the same number of decimal places down a column.
2. The scale: choose the top of the axis, a round number at or above the largest figure, and write three to six figures in equal steps down to `0`: `<li>500</li><li>400</li><li>300</li><li>200</li><li>100</li><li>0</li>`. A figure of the scale keeps its comma and is six characters at most (`15,000`).
3. The drawing: `<svg class="amb-chart__marks" viewBox="0 0 POINTS TOP" preserveAspectRatio="none" aria-hidden="true">` and inside it one `<g transform="translate(0 TOP) scale(1 -1)">`. POINTS is the number of lines in your table. TOP is the first figure of your scale.
4. The marks, inside the `<g>`. A bar for point number i, counting from 0: `<rect class="amb-series-1" x="i.2" y="0" width="0.6" height="FIGURE"/>`. With two series: `x="i.14" width="0.34"` for the first and `x="i.52" width="0.34"` for the second (`amb-series-2`). A line: one `<polyline class="amb-series-1" points="0.5,FIGURE 1.5,FIGURE 2.5,FIGURE"/>` for each series. FIGURE is the number from the table without its comma: the table says `12,490.80` and the bar says `height="12490.80"`. Only `height`, `width`, `x` and `points` drop the comma.
5. The axis: `<ol class="amb-chart__axis" aria-hidden="true">`, one `<li>` for each point, four characters at most, and three when there are more than eight points.
6. The legend, when there are two or more series: `<ul class="amb-legend">` for bars, `<ul class="amb-legend amb-legend--lines">` for lines, each series named exactly as its column is headed.
7. The basis: `<p class="amb-basis">`, the chart's last child.

K5. Hold to these rules. The builder refuses a body that breaks one, and names the line.

1. A chart is `<figure class="amb-chart">` and opens with `<figcaption class="amb-chart__title">`: what is measured, a comma, the unit (`Sales by month, MYR '000`). The period goes in `<span class="amb-chart__note">` inside the title.
2. Every chart carries its figures as text: bars and lines in `<details class="amb-chart__figures">`, a share bar in its legend, a calendar in each day's `<span class="amb-vh">`.
3. Every bar is `y="0"` and its scale ends at `0`. A line's scale may end above zero only when the title says so in these words: `<span class="amb-chart__note">The axis starts at 4.40, not zero.</span>`, and the plot is then `<div class="amb-chart__plot amb-chart__plot--raised">`.
4. A colour is a class: `amb-series-1` to `amb-series-4`, in the legend's order. Never `fill`, `stroke`, a colour, `amb-pos` or `amb-neg` on a mark. A series colour never means good or bad: say that in words.
5. Only `<g>`, `<rect>` and `<polyline>` stand in a drawing. No text, no value label, no second scale, never bars and lines together.
6. On a dashboard and in a document, every chart ends with `<p class="amb-basis">` and every tile with `<span class="amb-basis">`. A rates strip has one basis for all its tiles, as its last child, and every move in it is `amb-muted`. Given no source for a figure, the basis opens with `Unverified` and says that no source was given.
7. A pane's heading is a short sentence that says what the pane shows (`Sales have risen for three months running`). The chart's title says what is measured. Never the same words twice.
8. The `<h1>` states what the figures say, as a sentence with its figure: `October sales reached MYR 412,600.00, 11.8% up on last October`. Never `Sales dashboard`.
9. A provisional figure is wrapped in `<span class="amb-prov">` and the word `Provisional` stands in the same tile, or in the basis of the same chart or table, with the day it becomes final.
10. One large figure a page (`amb-tile--lead`, the first tile), and one size a pane: none (a third), `amb-pane--half`, `amb-pane--wide` (two thirds) or `amb-pane--full`. Two panes that share a line are about as tall as each other: a calendar or a list beside a chart, a share bar beside a table. A chart beside a share bar leaves half a pane empty.

K6. Work every figure out before you write it (D5): a share is its figure over the total, a change is the difference of the two figures beside it, and the headline, the first tile and the chart give the same figure. If you were given no figure for something, do not invent one: say what is missing. Then build the page with the same command as any page (step 3) and run the checklist in section 9.

## 3. Moods: the colour of a screen

| Mood | Attribute | Use it for | Salt QR's rail |
|---|---|---|---|
| Lagoon | `data-mood="lagoon"` | Savings, deposits, current accounts. The default. | DuitNow QR |
| Flare | `data-mood="flare"` | Cards and spending. | JomPAY |
| Dusk | `data-mood="dusk"` | Loans and commitments. | DuitNow Transfer |
| Slate | `data-mood="slate"` | The system at rest: locked, frozen, suspended, sign-in, admin, stored statements. | none |

- Set `data-mood` on the `.amb-shell`. Two screens that hold the same kind of thing have the same mood. A mood is never decoration.
- Give one part its own mood by setting `data-mood` on it: a `.amb-thumb` in a mixed list takes the mood of its own account kind; a `.amb-card` takes the mood of its kind.
- Leave light and dark to the device. Some finished screens carry `data-theme="dark"` to show the system in that mode: take it off when you copy one, unless your screen must stay dark. `data-theme="dark"` or `data-theme="light"` on any element holds that element to one mode. The nearest `data-theme` and the nearest `data-mood` win, however they are nested.
- Dark is a twilight ground, never black.
- Change a mood in script with `Ambient.mood("dusk", shell)` so the colours glide.

## 4. Colour: tokens only

- A page names no colour: no hex, no `rgb()`, no named colour, anywhere. Parts already carry their colours.
- If a colour must be set, use one of these and nothing else: `--amb-base` (the ground), `--amb-surface` (a plate, a pane, a tile), `--amb-raised` (a card's face), `--amb-well` (a recessed fill), `--amb-ink` (text), `--amb-ink-2` (second lines and labels), `--amb-ink-3` (hints and times), `--amb-line` (hairlines), `--amb-line-field` (an edge that carries meaning), `--amb-accent` (links, the current tab, focus), `--amb-pos`, `--amb-neg`, `--amb-warn` (states). A chart's marks take `--amb-series-1` to `--amb-series-4` through the classes `amb-series-1` to `amb-series-4`, and nothing else does: a series colour is never text and never a state.
- On an `.amb-mesh` only `--amb-ink` reads. Never put a second ink, the accent or a state colour on the mesh.
- A state is a word as well as a colour: `Overdue`, `Stored`, `+4.2% on September`.
- Every pair a part draws has been measured at WCAG AA (text 4.5:1, edges and a chart's marks 3:1) in all four moods and both modes. The four series of a chart are also solved a fixed step of contrast apart, so they read apart without their hues. A pairing you invent has not been measured, so do not invent one.
- In CSS every token starts `--amb-`. `tokens.json` lists the same tokens without the prefix, and a mood's colour with the mood first: `lagoon-base` is `--amb-base` under `data-mood="lagoon"`. Never use `--amb-l-*`, `--amb-d-*`, `--amb-on-light` or `--amb-on-dark`: they are how the tokens are worked out.

## 5. Type, space and shape

- The face is the device's own (`--amb-font`): no font is loaded. Figures that line up use `amb-num`.
- The scale: {{TYPE}}. Nothing is under 12px, and a field is never under 16px.
- Space is on a 4px grid, `--amb-space-1` (4px) to `--amb-space-8` (48px). Gaps come from `.amb-stack` and the screen: add no margin of your own.
- Radii: `--amb-radius-thumb` 8px, `--amb-radius-sm` 10px, `--amb-radius-md` 14px (fields, notices), `--amb-radius-lg` 22px (plates, panes, a code's frame), `--amb-radius-xl` 32px (a sheet's top), `--amb-radius-pill` (capsules).
- Every control measures at least 44px by 44px (`--amb-tap`). A row's thumb is 56px.
- Glass is four materials, each a fill behind a blur: the tab bar and save bar, the mini bar, a sheet, a circle. Use the part; never write `backdrop-filter`.
- Motion has two tiers: `--amb-dur` (300ms) moves a surface, `--amb-dur-fast` (140ms) answers a finger. Only transform and opacity move, and both tiers become nothing under reduced motion.
- A shell answers to its own width, not the window's: from 720px a sheet becomes a card; from 960px `amb-shell--rail` stands the dock up as a rail and `.amb-split` sets two columns. Never write a media query.

## 6. Words

- British English. No em dash and no en dash: use a comma, a colon or the word "to".
- Money: the ISO code first, two decimals, commas in the thousands: `MYR 1,250.00`. Where a component page wraps the code, keep it: `<span class="amb-unit">MYR</span> 1,250.00`. In a financial table the unit is in the heading (`Interest, MYR '000`) and the cell is the number alone.
- A rate by the year (a loan, a deposit) is `% p.a.`. A fee or a share is `%` of what it is taken on, and never `% p.a.`: `Fee, % of card sales`. A change in either is in `bp` (`125 bp lower`).
- Dates: `12 Nov 2026`. Times: 24-hour.
- Sentence case. A label is short: a tab's label is ten letters or fewer; a button says what it does (`Unlock`, `Add statement`, `Copy`).
- An error is a sentence that says what happened and what to do: `That passphrase does not open this vault.`
- Sample data uses invented names only: Meridian Bank, Harbour Savings, Kite Wallet, Tide Pay Business, Atlas Card Services, Juniper Finance, Sample Trading Sdn Bhd, Sample Holder. Never a real person's name, a real account number or a real card number. Salt QR's build fails if its owner's name appears.
- An invented account number or reference is digits in groups of four for reading (`5123 0098 4471`) and the same digits with no spaces in `data-amb-copy`. A card is named by its last four digits (`ending 4821`).
- Figures agree with each other: parts add up to the total shown, and a percentage, the words beside it and its meter are the same number.
- No emoji.

## 7. Icons

- There are {{ICON_COUNT}} glyphs, all in `icons.svg`: {{ICONS}}.
- Use one by name: `<svg class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></svg>`. Sizes: `amb-icon` 24px, `amb-icon amb-icon--sm` 20px, `amb-icon amb-icon--xs` 14px.
- A button that holds only an icon carries an `aria-label`.
- No other icon set, no emoji, no SVG drawn by hand. A missing glyph is asked for.

## 8. Rules that cannot be broken

These come from the apps' security policy (`default-src 'none'`, `script-src 'self'`) and from what a phone needs. The apps' builds check them.

1. No `style="…"` attribute, ever. In an app, also no `<style>` and no inline `<script>`: styles and behaviour are files of the app's own origin. A page that inlines the three files does so because it must, and adds no CSS of its own.
2. Nothing loads from another origin: no CDN, no web font, no remote image.
3. Heights use `dvh`, never `vh`. No scrollbar is drawn. Nothing scrolls sideways.
4. A payment code stands in `.amb-codeframe__field` and is drawn by the app. Nothing is drawn over it, its canvas takes no radius, and the system never draws a code.
5. A card's full number may be shown on any unlocked device. Its CVV and PIN are `data-state="sealed"` everywhere but the laptop, and say `Opens on the laptop`.
6. A hidden secret is never read out or copied as dots: its button's `aria-label` says what it holds.
7. A copied value carries what a bank's field takes in `data-amb-copy`: digits with no spaces, an amount with no currency.
8. Tap to pay and NFC cannot be built by a page. Do not draw them.
9. A screen's first heading is its `.amb-hero__title`. A page has one `<h1>`: that title on a page of one screen and in a document, the board's title on a board (each screen's title is then an `<h2>`).
10. Every `<input>`, `<select>` and `<textarea>` carries an Ambient class (`amb-input`, `amb-switch`), so none is under 44px tall or under 16px in type.

## 9. Checklist before you hand over

1. Every class is in this list, and nothing else is used: {{CLASSES}}. State classes: `is-off`, `is-error`, `is-num`, `is-on`, `is-over`, `is-copied`, `is-done`, `is-now`.
2. There is no `style=` attribute, no colour written anywhere, and no CSS of your own.
3. The shell's `data-mood` matches what the screen holds (section 3).
4. Every button that holds only an icon has an `aria-label`; every icon has `aria-hidden="true"`.
5. Money, dates and words follow section 6, and there is no em or en dash.
6. Every state is said in words.
7. The page reads in light and in dark: check both by setting `data-theme` on the shell.
8. The figures add up, and each meter shows the number its words give.
9. Anything you could not build from a listed part is named in your reply, not improvised on the page.
10. In a document: the headline is the finding, every figure has its basis, every total was worked out, and nothing you were not given was invented.
11. In a chart: its title gives the unit, its figures stand beside it as text, each bar's `height` and each line's `points` are those figures, and its legend names every series.

## 10. The parts

Read a part's page before you use it: `project/components/<Name>/README.md` gives its markup, its rules and what you supply.

{{PARTS}}

## 11. What the script does

`bundle.js` sets `window.Ambient` and wires every part by attribute, so a part needs no code to work.

- `data-amb-open="id"` opens the sheet with that id; `data-amb-close` closes the sheet it is in. Escape and a tap outside close it too.
- `data-amb-copy="value"` copies that value and shows the toast. Left empty, it copies the `.amb-plate__value` inside.
- `.amb-segment__opt` presses itself, releases its neighbours and fires `amb:change`. With `data-amb-mood="name"` it also takes the shell to that mood.
- `.amb-more[aria-controls]` opens and closes its drawer.
- `.amb-drop` takes dropped files into its input and fires `amb:refused` for those it will not take.
- `.amb-handle` fires `amb:move` on the up and down arrow keys; so does a click on anything with `data-amb-move`.
- `.amb-contents` takes a link to its section and marks the link of the section on screen.
- By hand: `Ambient.toast("Saved")`, `Ambient.say("Moved up")` (spoken only), `Ambient.copy(text)`, `Ambient.mood(name, element)`, `Ambient.theme("dark" | "light" | null, element)`.

## 12. Not in the system

Ask before you need one of these; do not draw it: tap to pay and NFC; a scanner; a drawn keypad; a slider; dragging a row (the handle is drawn and answers the arrow keys; the app moves the row); a swipe to close a sheet; a layout of its own between 720px and 959px; a link inside a sentence; slides; a page for print; a map. And of charts: a pie or a donut; stacked bars; a negative bar; bars and a line in one plot; a second scale; a gap in a line; a value written on a mark; more than twelve points or four series; anything that shows on hover.

Three things have a stand-in. Use it, and say in your reply that you did:

| Asked for | Use |
|---|---|
| A pie or a donut | A `ShareBar` for two to four pieces. For more, a list of meter rows, largest first and `Everything else` last (`Row`, and `ScreenVaultAnalysis` shows one). |
| Stacked bars, or bars for three or more series | A `FiguresTable`, or one chart for each series. Lines take up to four series. |
| A date or month picker, a select, a multi-line field | The native control with `class="amb-input"` inside an `.amb-field`: `<label class="amb-field"><span class="amb-field__label">Month</span><input class="amb-input" type="month" value="2026-10"></label>`. The same for `<select class="amb-input">` and `<textarea class="amb-input" rows="3">`. |

The repository `Code\ambient-ds` is the source of this page, which is rebuilt from it. An edit made on this page is overwritten by the next build: change the repository.
