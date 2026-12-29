Ambient is the main design system. Each screen takes the colour of what it holds, the way a music player takes the colour of the album it plays: a mood floods the top of the screen, glass floats over it, and one solid pill is the thing to press.

Version {{VERSION}} holds the parts of the apps that stand on it, **Money QR** (how to pay an account), **Money Vault** (accounts, cards, loans, statements), **the Salt apps** (Salt Desk, Salt Admin, Salt Counter) and **Stay Ledger** (a record of stays: its year, its calendar), the parts of a **document** (a report, a plan, a memo, a review, a board), the parts of a **page of data** (charts drawn in the page, and a dashboard), a **deck** of slides, a **paper** (a document made for print), the parts of a **work screen** (approvals, to-dos, an inbox, a journal, a conversation, codes, quantities, choices and settings), the parts of a **place** (a map drawn in the page, the key it is read against, a path of stops and a Wi-Fi card), a **system explained** (a request followed through it, a drawing of how it is wired), and a **walked page** (one long screen for something a person chooses from). A part that is not listed in section 10 does not exist.

## 1. Which job is this? Decide first

| If you are asked to | Do this |
|---|---|
| Build or change a screen inside an app that carries Ambient: Money QR (the repository `qr-command`), Money Vault (`money-vault`), Salt Desk, Salt Admin or Salt Counter (`salt-command`), Stay Ledger (`stay-ledger`, the folder `projects/stay-ledger` of `claude-code`) | Work in the app's repository, by its own `CLAUDE.md`. It carries its own copy of Ambient, pulled from a clean `main` of the repository `ambient-ds` by a tool of its own: `node tools/designsync.mjs --pull` in `qr-command`, `money-vault` and Stay Ledger's folder, `node tools/ambientsync.mjs --pull` in `salt-command`. The same tool with `--check` says whether the copy is whole. Never copy files from this page into an app. Never edit the text between the two `DESIGN tokens` marker lines, or `ambient.css`, `ambient.js`, `hour.js` or `icons.svg` inside an app. Write markup with the classes listed here. |
| Make a mock-up of a screen, or a board of several screens | Follow section 2, steps 1 to 5. |
| Write a report, a plan, a memo, a review or a board of work: a page that is read | Follow section 2, "A document". |
| Build a dashboard, or put a chart in a page: bars, lines, shares of a whole, a month by its days, a strip of rates | Follow section 2, "A page of data". |
| Make a deck: slides for a meeting, or one slide | Follow section 2, "A deck". |
| Make a document for print or for a PDF: a board paper, a memo to be printed, anything with pages | Follow section 2, "A paper". |
| Make a working screen of an app: approvals, to-dos, an inbox, a conversation, a journal, settings, entering a code or a quantity | Follow section 2, "A work screen". |
| Explain how a system works: a request followed through it, or how it is wired | Follow section 2, "A document", and start from `DocSystem`. |
| Show something to a person who chooses from two to twelve things, such as rooms, venues or plans | Follow section 2, "A walked page". One thing to operate, or a document to read, is not one. |
| Make a brief for a stay or a visit, a map, or the way somewhere stop by stop | Follow section 2, "A place". Never use a map tile or a picture of a map, and never borrow another system's classes. |
| Use a part, a colour, an icon or a layout that is not listed here | Stop and say what is missing. It is added in the repository `ambient-ds`, the version is raised, and each app pulls it. Never improvise it, and never write a colour. |
| Make external Skye-branded material | Use the Skye Renewables design system, not this one. |
| Use the Salt Commodities design system or Afif Studio | Do not: Ambient has taken over from both, and every live Salt app is on Ambient (the first row). |

## 2. Build a page in five steps

1. Start from a finished screen, never from nothing. Pick the nearest one in the table below, read its page (`project/components/<Name>/README.md`) and copy its markup into a file of your own (for example `body.html`). Write only the body: the board or the shell, then any sheets, then the one toast (a document, a dashboard, a deck, a paper and a walked page take none unless something on them copies). Write no `<html>`, `<head>` or `<body>`, no `<style>` and no colour. One `.amb-shell` is one screen.
2. Change the screen to what is asked. To add a part, copy its markup from its component page (`project/components/<Name>/README.md`, section "Markup"), then change only the words, the figures and the icon names.
3. Build the page with the builder. It puts the tokens, the parts, the icons and the script round your body, so no file of the system is ever pasted or retyped:

   ```
   node /home/user/ambient-ds/scripts/build-page.mjs body.html page.html "Page Title"
   ```

   `/home/user/ambient-ds` is where a cloud session keeps the repository `ambient-ds`. If the command says `Cannot find module`, run `find / -type d -name ambient-ds -not -path "/proc/*" 2>/dev/null` and write the folder it prints in place of `/home/user/ambient-ds`. If it prints nothing, read the last point of this section, "Where the repository `ambient-ds` is not in the session".

   Add `--artifact` at the end when the page will be published as an artifact on Claude.
4. The builder refuses a body that breaks a rule and says where: a class that is not Ambient's, a `style` attribute, a colour, an icon that does not exist, an icon button with no label, a dash, a bare `<input>`, a second `<h1>` or none, two frames with no board, a second toast, a dock without `amb-screen--docked` or the class without a dock, a bare `<a>`, a table cell with no `data-label`. In a document it also refuses what "A document" below lists, in a chart or a dashboard what "A page of data" lists, in a deck what "A deck" lists, on a paper what "A paper" lists, in the parts of a work screen what "A work screen" lists, in the parts of a place what "A place" lists, and on a walked page what "A walked page" lists. Put right what it names and run it again. Do not work round it.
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
| A queue of approvals, to-dos and messages, beside the record that is open | `WorkScreen` ("A work screen", below) |
| Figures that are watched, with charts and a table: a dashboard | No screen: `DocDashboard` ("A page of data", below) |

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
- Inside `.amb-screen` only these stand directly: `.amb-hero`, `.amb-stack`, `.amb-list`, `.amb-tiles`, `.amb-form`, `.amb-split`, `.amb-blurb`, `.amb-more`, `.amb-drawer`, `.amb-section`, in an app of several places `.amb-place` (each holding what a screen holds), and, in a document, `.amb-doc`, on a dashboard, `.amb-dash`, in a deck, `.amb-deck`, or for print, `.amb-paper` and its cover; a walked page holds `.amb-part` alone. Everything else (a plate, a notice, a card, a field, a segment, a chart) goes inside an `.amb-stack`.
- A page that is read (a report, a plan, a memo) is a document: one `.amb-shell` with no frame. Follow "A document" below.
- A page of figures that is watched (a dashboard) is one `.amb-shell` with no frame too. Follow "A page of data" below.
- A deck, a paper and a walked page are each one `.amb-shell` with no frame as well. Follow "A deck", "A paper" and "A walked page" below.
- In an app there is no frame and no builder: `class="amb"` goes on `<body>`, the shell is the whole screen, and the app carries the system by its own pull tool (section 1).
- Where the repository `ambient-ds` is not in the session: add it if the session has a tool that adds a repository, and go on at step 3. With no such tool, read `project/components/bundle.css`, `project/components/icons.svg` and `project/components/bundle.js` from this artifact with the Artifact tool (each read saves the file to disk), and join them with a short script in this order: `<style>`, bundle.css, `</style>`, `<div class="amb">`, icons.svg, your body, `</div>`, `<script>`, bundle.js, `</script>`. When the body carries `data-amb-hour`, also read `project/components/hour.js` and put it inline, in the head, as the first script: for a page that is only the fragment above, as `<script>`, hour.js, `</script>` before the `<style>`; for a whole page, as the same three parts straight after the `</style>` that closes the head's style, before `</head>`. A body without `data-amb-hour` gets no `hour.js`. Never retype a file of the system.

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
| Show a board of five columns or more that stays as columns, never stacked (a price board, a lot table; a statement in column groups, months then quarters then halves then the year) | `WideTable` | an `.amb-stack` |
| Keep the heads of a table of ten lines or more in view as it scrolls (a ledger, a client list) | `LongTable`, and `amb-table--stack` with it when it has four columns or more | an `.amb-stack` |
| Show what a change did to a few figures | `Compare` | an `.amb-stack` |
| List what was found, by severity | `Findings` | an `.amb-stack` |
| Show a sequence of stages and which one is in hand | `Steps` | an `.amb-stack` |
| Show events with their dates | `Timeline` | an `.amb-stack` |
| Follow a request or a change through a system: where each step happens, what each hands to the next and by which key, and where the time goes | `Flow` | an `.amb-stack` |
| Draw how a system is wired: its places, the boxes in each, the roads between them and the keys that open them | `Diagram` | an `.amb-stack` |
| Say who does what by when | `Register` | an `.amb-stack` |
| Put a decision to the reader, or record one taken: the options, what each brings, the one in force | `Choice` | an `.amb-stack` |
| Say how far each figure can be trusted, and its source | `Evidence` | where the figure is |
| Show what changed since the last draft | `ChangeMarks` | an `.amb-stack` |
| Say how sure each Estimate and Assumption is, from 0 to 100% | `Confidence` | where its evidence word is |
| Link to a page from a sentence, or put what a careful reader wants in a note | `Links` | a sentence; the notes last in the body |
| Give somebody's own words | `Quote` | an `.amb-stack` |
| Show a picture and say what to notice in it | `Figure` | an `.amb-stack` |
| Say a caveat the page needs said | `Notice` | an `.amb-stack` |
| Give three or four figures at the head of the page | `Tiles`, each ending with a basis | the body or a section, directly |
| Show figures as a drawing: side by side, a whole and its pieces over time, some under zero, over time, over time with readings missing, as shares of a whole, by day, or every night of a year | `Bars`, `BarsStacked`, `BarsSigned`, `Lines`, `LineGap`, `ShareBar`, `Calendar`, `Year` (see "A page of data") | an `.amb-stack` |
| Explain, in sentences | `Prose` | a section, directly |

Order a report's sections as its reader needs them: the verdict, the figures, the findings, the evidence, and the action register last. An action with no day fixed stays out of the register, whose `Due` is a whole date: say it in a sentence.

D4. Hold to these rules. The builder refuses a body that breaks one, and names the line.

1. The `<h1>` states the finding as a sentence with its figure: `Moving the term loan to Meridian Bank saves MYR 270,000.00 over five years`. Never the name of the subject. What the document is goes in the chip above it: `Report, 12 Nov 2026`.
2. Every section is `<section class="amb-sec" id="a-name">` and opens with `<h2 class="amb-section">`. After the heading only `.amb-prose`, `.amb-blurb`, `.amb-tiles`, `.amb-list` and `.amb-stack` stand directly in it. Everything else goes inside a `.amb-stack`.
3. The contents hold one `<a class="amb-contents__link" href="#id">` for each section, in the same order. From four sections a document must have contents.
4. Every figure carries its basis: each `.amb-tile` ends with `<span class="amb-basis">`, and each financial table is followed by `<p class="amb-basis">`. A tile's second line is `amb-pos` or `amb-neg` only where it says which way a figure moved (`125 bp lower`), `amb-warn` where its words say take care (`near the limit`); what a figure is made of is `amb-muted`.
5. An evidence word is one of four, written exactly so: `<span class="amb-claim amb-claim--verified">Verified</span>`, `<span class="amb-claim amb-claim--estimate">Estimate</span>`, `<span class="amb-claim amb-claim--assumption">Assumption</span>`, `<span class="amb-claim amb-claim--unverified">Unverified</span>`.
6. In a financial table the unit is in the heading, after a comma, and never in a cell: the heading is `Interest, MYR '000` and the cell is `732.0`. The table has a `<caption>`, a `scope` on every `<th>`, a `data-label` on every `<td>`, and six columns at most (a statement in column groups inside a wide frame is the one exception: `WideTable`).
7. A source is `<cite class="amb-cite">` in one format: `Name, DD Mon YYYY, "Subject" (#id)`. A source that carries no date has the word `undated` in the date's place (`Kite Leasing, undated, "Quotation" (#021)`): never make a date up. Each filing number stands in brackets of its own: `(#021) and (#022)`, never `(#021, #022)` and never `#021` loose.
8. A link in a sentence is `<a class="amb-link" href="https://...">where it goes, in words</a>`, never a bare `<a>` and never `here`. On its own a link is a row (`<a class="amb-row">`) or a quiet pill. A note is called and written as the `Links` page says.
9. A state is a word in an `.amb-chip`, one or two words: a finding's severity is `High`, `Medium` or `Low`; a step that is done or in hand says `Done` or `Now`; a verdict is `Proceed`, `Conditional` (go ahead once a condition is met), `Hold` or `Decline`; an action is `Overdue`, `Due`, `Open`, `Watch` or `Done`. One word has one look everywhere on the page: copy the chip's class with its word from the part's page.
10. An evidence word opens its basis, a space follows it, and a basis has one: `<p class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> Sales held flat through 2027.</p>`. What stands differently gets a basis of its own, or a finding.
11. Write each source whole at least once (rule 7). Anywhere else its number alone is enough: `(#014)`. Where nothing is filed, the cell under `Source` reads `None filed`, and that line is an `Assumption` or `Unverified`, never `Verified`.
12. A decision is a `Choice`: read its page. Its legend is the question, every option says what it brings (a figure on every option, or one line on each and no figure), exactly one is checked, and one line after the last option says its state, opening with `Decided`, `Proposed` or `Saved` in `<strong>`: `<p class="amb-field__hint"><strong>Decided</strong> 12 Nov 2026</p>`. If a tap on the page saves nothing, it is a record: `<fieldset class="amb-options amb-options--record">`, with `disabled` on every radio.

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
| One series against one fixed target, or a few bars that carry the point | `Bars` of one series with any of: a target line, bars out of focus, the values beside the bars (K4 step 7) |
| A figure against a budget that differs point by point | `Bars` with two series: the figure, then the budget. Say the gap in words in a tile |
| A whole and its two or three pieces, at each of several points | `BarsStacked` |
| Figures of which some are under zero (a loss, a fall) | `BarsSigned` |
| How a figure moved over time, for one to four series | `Lines` |
| The same, where some figures are missing | `LineGap` |
| What a whole is made of, in two to four pieces | `ShareBar`. Given five or more pieces: the three largest and then the rest added up as `Everything else`, or all of them as meter rows (`Row`) |
| On which days of a month something happened, and how much | `Calendar` |
| Every night of a year, a row a month, and where each was spent | `Year`, with its key straight after it |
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
6. The legend, when there are two or more series, or step 7's Focus or Target: `<ul class="amb-legend">` for bars, `<ul class="amb-legend amb-legend--lines">` for lines, each series named exactly as its column is headed.
7. Optional, and for bars of ONE series only (the builder refuses each on two series or on lines). Any of these three, alone or together; each goes back into what steps 4 to 6 wrote:
   - Focus: add `amb-chart__dim` to each bar that is not the point: `<rect class="amb-series-1 amb-chart__dim" x="0.2" y="0" width="0.6" height="102.4"/>`. Leave at least one bar without it. The legend then has two lines: `<li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">IN FOCUS</span></li><li><span class="amb-legend__key amb-series-1 amb-chart__dim"></span><span class="amb-legend__name">THE REST</span></li>`. IN FOCUS and THE REST are your words for the two groups, which between them cover every bar: with a target, `Short of target` and `At or above target`; without one, `The two smallest` and `The other branches`.
   - Values: between the drawing and the axis, `<ol class="amb-chart__values" aria-hidden="true">` with one `<li>` for each bar, written exactly as its cell in the table (`<li>102.4</li>`). Each is five characters at most (`102.4`, `9,999`), and three when there are more than eight bars (`999`, `9.5`): given longer figures, write the table in a larger unit (`MYR '000`) or leave the values out. A value whose bar has `amb-chart__dim` takes it too: `<li class="amb-chart__dim">102.4</li>`.
   - Target: the FIRST mark inside the `<g>`, before the bars: `<polyline class="amb-chart__ref" points="0,TARGET POINTS,TARGET"/>`, for example `points="0,75 5,75"`. The legend ends with `<li><span class="amb-legend__key amb-chart__ref"></span><span class="amb-legend__name">Target, 75</span></li>`, saying the target's figure as `points` has it (`75`, not `75,000`). TARGET is above 0 and at most TOP. With no Focus, the series' own key comes first, named as its column is headed: `<li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">Sales</span></li>`, then the target's key.
8. The basis: `<p class="amb-basis">`, the chart's last child.

K5. Hold to these rules. The builder refuses a body that breaks one, and names the line.

1. A chart is `<figure class="amb-chart">` and opens with `<figcaption class="amb-chart__title">`: what is measured, a comma, the unit (`Sales by month, MYR '000`). The period goes in `<span class="amb-chart__note">` inside the title.
2. Every chart carries its figures as text: bars and lines in `<details class="amb-chart__figures">`, a share bar in its legend, a calendar in each day's `<span class="amb-vh">`.
3. Every bar is `y="0"` and its scale ends at `0`, but in `BarsStacked` (a piece starts where the one under it ends) and `BarsSigned` (a bar under zero hangs from it). A line's scale may end above zero only when the title says so in these words: `<span class="amb-chart__note">The axis starts at 4.40, not zero.</span>`, and the plot is then `<div class="amb-chart__plot amb-chart__plot--raised">`.
4. A colour is a class: `amb-series-1` to `amb-series-4`, in the legend's order. Never `fill`, `stroke`, a colour, `amb-pos` or `amb-neg` on a mark. A series colour never means good or bad: say that in words.
5. Only `<g>`, `<rect>` and `<polyline>` stand in a drawing. No text in it: a bar's value goes in `amb-chart__values` (K4 step 7). No second scale, never bars and a series of lines together; the one line allowed across bars is a target, `amb-chart__ref`.
6. On a dashboard and in a document, every chart ends with `<p class="amb-basis">` and every tile with `<span class="amb-basis">`. A rates strip has one basis for all its tiles, as its last child, and every move in it is `amb-muted`. Given no source for a figure, the basis opens with `Unverified` and says that no source was given.
7. A pane's heading is a short sentence that says what the pane shows (`Sales have risen for three months running`). The chart's title says what is measured. Never the same words twice.
8. The `<h1>` states what the figures say, as a sentence with its figure: `October sales reached MYR 412,600.00, 11.8% up on last October`. Never `Sales dashboard`.
9. A provisional figure is wrapped in `<span class="amb-prov">` and the word `Provisional` stands in the same tile, or in the basis of the same chart or table, with the day it becomes final.
10. One large figure a page (`amb-tile--lead`, the first tile), and one size a pane: none (a third), `amb-pane--half`, `amb-pane--wide` (two thirds) or `amb-pane--full`. Two panes that share a line are about as tall as each other: a calendar or a list beside a chart, a share bar beside a table. A chart beside a share bar leaves half a pane empty.

K6. Work every figure out before you write it (D5): a share is its figure over the total in whole percents, rounded (`32%`, never `31.5%`), a change is the difference of the two figures beside it, and the headline, the first tile and the chart give the same figure. If you were given no figure for something, do not invent one: say what is missing. Then build the page with the same command as any page (step 3) and run the checklist in section 9.

### A work screen: an app's queue, the record that is open, a conversation

A work screen is a screen of an app where people decide, answer and keep a record: what waits for a decision, what is to be done, what waits for an answer, and the record that is open, with its messages, its journal and its settings. It is built by the five steps above, with these differences.

W1. Start from the finished work screen, never from nothing. Read `project/components/WorkScreen/README.md` and copy its markup into `body.html`. For a mock-up of a phone, put the shell in an `.amb-frame` as in step 1, and the parts stay the same. Take the mood from section 3, not from the finished screen, which is Flare as a person who chose Flare sees it: write Lagoon. Its `Supply tight` chip says that its market is tight: with no such thing to say, write no chip.

W2. Keep this skeleton, in this order:

1. A work screen takes its look by itself (no drop shadow on a card, nor from 960px on the rail, panes 14px apart, a pane's outer side 20px from the rail, the bar's cap once the hero has passed under the bar or, with no hero, once the screen moves; and every rail 24px above the foot and 20px from its column): write no shadow, gap or scroll state of your own. One `<div class="amb-shell amb-shell--rail">` with no frame, or `<div class="amb-shell amb-shell--rail amb-shell--work">` where its places carry a head over their panes (step 3): the app bar, the screen with `amb-screen--docked`, then the dock. An app of several places gives each a `div.amb-place` straight in the screen after its hero, every one but the place shown `hidden`; a place may hold places, its parts, three deep at most, one shown at each step. A save bar stands in the dock straight before the tab bar (never in its place, never beside a mini bar), and while it shows no record on the screen has a foot.
2. In the screen, the hero, then, last, one `<div class="amb-split amb-split--panes">` holding two stacks: the queue first, the record that is open second. Each is a `<div class="amb-stack">`; a record that its foot submits is a `<form class="amb-stack">`.
3. Between the hero and the split may stand, in this order and each at most once: the place's head (`PlaceHead`: its parts and its status), one lead sentence that says what waits, `<p class="amb-lead">Three things wait on you today.</p>`, and a row of filters or a notice for both panes, in a `<div class="amb-stack">` of its own. Nothing else stands there, and the lead is never inside the hero or the head: the hero holds its title, its line and its time, the head its parts and its status. A screen whose places carry a head over their panes is a working shell, `<div class="amb-shell amb-shell--rail amb-shell--work">` (see Shell): from 960px it lifts the head's status into the hero's row and stands the head and the lead on the panes' own edges. In a plain rail shell the status keeps a row of its own and the head and the lead stand 16px in from the panes.
4. The record's one main action is the last thing in its stack, its foot: `<div class="amb-foot"><button type="button" class="amb-pill amb-pill--block">Save the order</button></div>`. In a record that is a `<form class="amb-stack">` the pill submits it, so it is `type="submit"`: `<div class="amb-foot"><button type="submit" class="amb-pill amb-pill--block">Save the order</button></div>`. A foot holds one pill or one `<form class="amb-compose">`, and never what ends or removes the record.
5. After the shell come the sheets its controls open, then the one toast. What a sheet holds answers to the sheet's own width, so a stacking table in a sheet stacks, and a wide table in a sheet scrolls inside its own frame.

From 960px wide and 640px tall the queue and the record are panes: the screen holds still, each stack scrolls on its own, the dock stands up as a rail, and the foot stays in view at the foot of its pane over a soft fade of the ground. Narrower or shorter, the screen scrolls as one, and on a phone the foot stays over the dock. Write none of this: the classes do it.

```html
{{WORK_SKELETON}}
```

W3. Build each job from the part that does it. Read the part's page before you use it.

| The screen must | Use |
|---|---|
| Put a decision to someone, with the figures that decide it | `Approval` |
| Say what is to be done, and how pressing it is | `ToDo` |
| List what waits for an answer, and for how long | `InboxRow` |
| Narrow a queue by kind, with a count for each | `Filters`; with `data-amb-narrows` it narrows the list by itself |
| Narrow one list by several kinds at once (its state, its month, its kind), with one Clear | `FilterRow` |
| Say what a column's head means, on a tap or a key, never on a hover | `ExplainHead`, in a stacking table, a `WideTable` or a `LongTable` |
| Let a reader put a table's lines in another order by a column (which is dearest, which is first) | `SortHead`, in a stacking table, a plain one, a `WideTable` or a `LongTable`; with `data-amb-sort="self"` on the table it sorts its own lines; without it the app sorts them when `amb:sort` fires |
| Show a board of five columns or more that stays as columns and scrolls in a frame of its own (a price board, a lot table; a statement in column groups, whose group the app's Segment chooses) | `WideTable`, in an `.amb-pane`, a sheet or on the page |
| Keep the head of a table of ten lines or more in view as its lines scroll (a ledger, a client list); a wide table pins its own | `LongTable`, in an `.amb-pane`, a sheet or on the page, and `amb-table--stack` with it when it has four columns or more |
| Show on every place what waits, a way to another app, the bell and the key | `StatusEnd`, at the end of the status of a `PlaceHead` (read both) |
| Show what was done to a record, and when | `Journal` |
| Say how long ago something happened, or how long it has run, and keep saying it while the page stays open | `Age`, in a line of words |
| Show who brought whom, any number of people | `Tree` |
| Show who falls due on which day, and who sits on no day, each name opening its figures | `Agenda`, its figures in a sheet each chip opens |
| Show every night of a year, a row a month, and where each was spent, a month opening on a tap | `Year`, with its key straight after it |
| Hold a conversation about the record | `Thread` |
| Ask for a code sent to a phone | `OneTimeCode`, in a sheet the control opens |
| Ask how many | `Stepper`; from a list of set sizes, `SizeStepper` |
| Ask for a day that is mostly today or a day either side | `DateField` |
| Ask for a password, or show one that is kept, with an eye to see it | `SecretField` |
| Set two to four figures side by side that shape one result, with one Reset | `FieldsRow` |
| Set a figure between two ends in even steps (a % from -100 to +100 in fives) | `Slider` |
| Ask for one of six or more | `Select` |
| Ask for one of two to five, each with what it costs or brings | `Choice` |
| Show and change how one record behaves | `Settings`; a row that opens to its answer, `Disclose` |
| Let a person choose how the app looks: one of the four moods, and Light, Dark or System | `ThemeChoice` |
| Say a thing the screen needs said, with one or two ways to act on it (open a kept draft, or throw it away) | `Notice` with its small pills: the screen's one notice |
| Lead with one thing: the one figure a person opens the screen for, one main action, then plain lists | `LeadScreen` |
| Set goods handed over beside money paid, in one row | `Pace` |
| Count what waits in a place, on its tab | `TabCount` |
| Show the app's own mark for a thing, or for a kind of one family | `MarkThumb`, `ElementThumb` |
| Show or set the hours a week is open | `Week` |
| Put one word that acts in the app bar, beside its circle | `BarCall` |
| Ask for one to five stars, once | `Rating` |
| Keep the record's one main action in view, and let the queue and the record scroll apart | `Foot` |
| Tell apart a few kinds of thing (the books a desk sells) by hue | `Kinds`: section 4 |
| Say the state of the market, in the Salt apps | A word in the hero's chip, on a staff screen only: section 3 |

W4. Hold to these rules. The builder refuses a body that breaks one, and names the line.

1. Each group in a stack opens with `<h2 class="amb-section">` (`To decide`, `To do`, `Messages`), and each task's title is an `<h3 class="amb-task__title">`.
2. An approval's kind reads `Approval`. It has one to four `.amb-stat` in `.amb-task__figures`, and then either the two controls, the small pill that approves and then the quiet pill that refuses, or the decision as `Approved` (`amb-chip--pos`) or `Refused` (`amb-chip--neg`). Never both, and no rule down its edge.
3. A to-do's state is `Overdue`, `Due`, `Open`, `Watch` or `Done`, in the chip at its head, and its rule is the same tone: `amb-task--neg`, `amb-task--warn`, none, none, `amb-task--pos`. It has up to three controls, each a small quiet pill named by what it does, the way there first. It has none when it is `Done`, and only links (`<a href>`) when it is `Watch`. Its figure may stand against a stated whole in one `<progress class="amb-meter">` straight after the figures (ToDo says how).
4. Nothing on a task is louder than its figure: its controls are `amb-pill amb-pill--sm`, never a large pill and never `amb-pill--accent`.
5. Money on a task and in a choice is `MYR 4,944.00`: the code, commas in the thousands, two decimals.
6. An inbox row is a `<button class="amb-row">` whole, with one age and one action in `amb-row__trail amb-row__trail--stack`. The age is `Now`, `12 min`, `3 h`, `2 d` or `1 wk`.
7. A journal entry's `<time>` reads `14 Nov 2026, 14:12` and its `datetime` is `2026-11-14T14:12`. Entries go newest first.
8. In a thread, each line's `<time>` reads `14:12` on the 24-hour clock. A line of mine says `Sending`, `Sent`, `Seen` once the other side has opened it, or `Not sent`, and never `Read` or `Delivered`; someone typing is the typing line under the thread, never a word in a meta. `Not sent` goes with `is-error` and a `Send again` button; theirs has no state.
9. A one-time code is `type="text"` with `autocomplete="one-time-code"` and no `maxlength`.
10. A stepper's field has `min` and `max`, and its two controls each carry `data-amb-step` and an `aria-label` in the unit (`Ten bags fewer`). Where its unit is not in its label (a percentage), it has a head over its row and `data-amb-unit` on the field (the Stepper page).
11. Filters are three to eight, each with a count, and exactly one is pressed. A filter counts what still waits: an approval not yet decided, a to-do that is neither `Done` nor `Watch`, an item that waits for an answer. A decided approval, or a to-do that is `Done` or only to `Watch`, stays on the screen and is not counted, so `All` is the number of things that wait. A filter with nothing in it stays, dimmed: `aria-disabled="true"` (never `disabled`), never pressed, its count 0. Filters take their row's width. A choice is two to five options with one `name` and exactly one `checked`; an option may lead with a glyph (`svg.amb-option__glyph`, aria-hidden, in the ink) straight after its mark, on every option or none.
12. A group of settings is its head, its list and at most one foot. Each `<li>` holds one row; a row has one name and at most one control; an action that cannot be undone is a `<button class="amb-action amb-action--danger">` and stands last; a value may carry one word under its figure, `<span class="amb-setting__sub">measured</span>` (see Settings), and a group that stands in a fold or a wide column takes `amb-settings--wide` (720px at most, whatever the column); a row that opens may answer with words, one list and up to three small quiet pills (see Disclose).
13. The split of panes stands straight in the screen, or at the end of the chain of places shown (`div.amb-place`, three deep at most, only hidden places after it at each step, filters or a notice straight before the split in its own place, and a place's own segment, one, straight before its child places), after the hero and last, and holds two stacks (`div.amb-stack`, or `form.amb-stack` for a record its foot submits, its pill then `type="submit"`). The record's `.amb-foot` is the last thing in its stack and holds one `amb-pill amb-pill--block` (never `amb-pill--quiet`) or one `form.amb-compose`, never an `amb-action--danger`. One foot a stack.
14. A kind goes only on a plain chip, where it colours the chip's dot, on a thumb with `amb-thumb--ring`, where it colours the ring, on an agenda's name that opens with its dot (`Agenda`), or on a year's nights and their key (`Year`): section 4.

W5. Work every figure out before you write it (D5): a value is the quantity times the price, a margin is the price less the cost over the price, an approval holds one, two or four figures (a third would stand alone on its line, so say it in the line of reasons), each filter's count is the items it shows on the screen, `All` is their sum, and the hero's count is the same sum. Build it with the same command as any page (step 3), and run the checklist in section 9.

### A deck: slides for a meeting

A slide scales itself. Its face is drawn at 960 by 540 and, from a frame 960px wide, is scaled up as one by the stylesheet alone; on a phone it keeps its type and grows taller. You set no size, no zoom and no slide number, and there is no script to write.

S1. Start from the finished deck, never from nothing. Read `project/components/DocDeck/README.md` and copy its markup into `body.html`.

S2. Keep this skeleton. A deck is one shell with no frame, no headline outside the slides, no app bar, no dock and no toast. Its screen holds one `<div class="amb-deck">`; the deck holds only `<section class="amb-slide">` and, straight after a slide that has them, what is said over it (`<details class="amb-said">`, the `Deck` page); every slide holds one `<div class="amb-slide__face">`. The first slide is the cover, and its title is the page's one `<h1>`. Every other slide's title is an `<h2>`.

```html
{{DECK_SKELETON}}
```

S3. Write each slide as one of three. Read the part's page before you use it.

| The slide | Write | Its page |
|---|---|---|
| Opens the deck: the finding, and whose deck it is | `<section class="amb-slide amb-slide--cover">`, its face with `amb-mesh`; one photo may stand first in it, `<figure class="amb-window">` | `SlideCover` |
| Makes one point | `<section class="amb-slide">`: a head, a body, a foot | `Slide` |
| Says which part of the deck begins | `<section class="amb-slide amb-slide--break">` | `SlideBreak` |

S4. Put one part in a slide's body, or two. Two stand one over the other; `<div class="amb-slide__body amb-slide__body--two">` sets exactly two side by side.

| The slide must show | Use | What fits |
|---|---|---|
| The judgement | `Verdict` | one, with tiles under it |
| Up to four figures | `Tiles`, each ending with its basis | four tiles alone; three under a verdict or beside another part |
| Figures side by side, over time, or as shares | `Bars`, `Lines`, `ShareBar` | one chart, or two side by side; the table of figures stays shut |
| Exact figures | `FiguresTable` or `Compare`, with its basis, both inside one `<div class="amb-stack">` | six lines, the total counted; five beside another part |
| A table of words, or any cell over 40 letters | `Table` with `amb-table--even`, and a share on each long column's head (`amb-col-50`): the `Slide` page | six lines, and the builder counts how tall it stands |
| A picture | `Figure` | one, beside or over one other part |
| A sequence, or points | `Steps`, or a list in `Prose` | five alone; four beside another part |
| What was found | `Findings` | three, the most severe |
| A caveat | `Notice` | beside or under one other part |

S5. Hold to these rules. The builder refuses a body that breaks one, and names the line.

1. The cover's `<h1>` states the finding as a sentence with its figure, as a document's headline does. On the cover stand only a chip, the `<h1>`, `<p class="amb-hero__sub">` and `<p class="amb-hero__time">`.
2. A slide's `<h2 class="amb-slide__title">` says what the slide shows, as one sentence of 4 to 16 words: `Interest falls most while the balance is highest`. The name of the subject (`The figures`) is the kicker above it, never the title.
3. A body holds one part or two, never three. A table and its basis are one part inside a `<div class="amb-stack">`.
4. A slide holds at most four tiles, a table of six lines with its total counted, five steps, rows or points, and three findings. Beside a verdict or another part it holds one fewer: three tiles, five lines, four steps. What does not fit is the next slide, or stays in the paper behind the deck. A wide table never stands on a slide, which cannot scroll.
5. Every tile ends with `<span class="amb-basis">` and every chart with `<p class="amb-basis">`. A chart's `<details class="amb-chart__figures">` is never `open` on a slide.
6. Every slide but the cover and a break ends with the same foot, two spans: `<footer class="amb-slide__foot"><span>Whose deck and its subject</span><span>Draft, 13 Nov 2026</span></footer>`. The deck draws each slide's number; never write one.
7. Only the cover's face takes `amb-mesh`. One mood for the deck, on the shell.
8. A section break holds only `<p class="amb-slide__kicker">`, `<h2 class="amb-slide__title">` and `<p class="amb-hero__sub">`. Use breaks only in a deck of two or more parts.
9. Sources follow a document's rule (D4). Write each source whole once in the deck, in the basis where it is first used: `<cite class="amb-cite">Meridian Bank, 03 Nov 2026, "Indicative offer" (#014)</cite>`. After that its number alone is enough: `(#014)`. `Verified` always stands beside a source, a number, or a record with its date (`Bank statement, 31 Oct 2026`); with none of these the word is `Unverified`.

S6. Work every figure out before you write it (D5): the cover, the first slide and the charts give the same figure. Build the deck with the same command as any page (step 3). A slide that holds too much is not cut: on a screen it grows taller than the others, and in print its margins give way first, then its foot goes to a second page. Either is the sign to split it. A title of one line leaves the body the most room, and so does a basis of one line. Make a PDF only when one is asked for: print the built page from Edge or Chrome to PDF, with Headers and footers unticked. Each slide prints on a page of its own.

### A paper: a document made for print

A paper is a document on a sheet. On a screen the sheet is as wide as A4 and grows with what it holds. In print it becomes A4 pages: the running head repeats at the top of each, and each page is numbered at its foot. You write no page, no page number and no break.

P1. Write the document first, by "A document" above (D1 to D6): the same sections, the same parts, the same rules. Start from the finished paper, whatever its subject, and not from `DocReport` or `DocPlan`: read `project/components/DocPaper/README.md` and copy its markup into `body.html`.

P2. Keep this skeleton. The headline is a cover that stands before the sheet, or, for a short memo, stands on the sheet after the running head. The sheet is `<div class="amb-paper">`, straight in the screen, and holds the running head and then the `<div class="amb-doc">`.

```html
{{PAPER_SKELETON}}
```

P3. Hold to these rules as well as a document's. The builder refuses a body that breaks one, and names the line.

1. The sheet holds, in this order: `<header class="amb-paper__head">`, then the headline unless a cover carries it, then `<div class="amb-doc">`. Nothing else.
2. The running head is two spans: `<header class="amb-paper__head"><span>Whose paper and its subject</span><span>Draft, 13 Nov 2026</span></header>`. The second gives the paper's standing and its date as `DD Mon YYYY`. Write it once: print repeats it on every page.
3. A cover is `<header class="amb-hero amb-hero--doc amb-hero--cover amb-mesh">`, straight in the screen and straight before `<div class="amb-paper">`. With a cover, the sheet holds no headline. Give a cover to a paper for a board, or one of four pages or more.
4. Nothing on paper is pressed or opened: no `<button>`, no `data-amb-copy`, no `data-amb-open`. Every chart's figures are shown: `<details class="amb-chart__figures" open>`.
5. `<section class="amb-sec amb-sec--page">` starts that section on a new printed page, and leaves the rest of the page before it empty. Never the first section, and only for a part that is taken out and read on its own: an appendix, a schedule. Leave every other break to the browser.
6. Never write a page number, the word `Page`, a height or a break. The browser makes the pages, and never cuts a tile, a finding, a step, a chart's picture or a table's line in two. A chart's table of figures may run on to the next page. A wide table never stands on a paper either: it is drawn whole in print, and a paper is never cut.

P4. Build it with the same command as any page (step 3), and run the checklist in section 9. Make a PDF only when one is asked for: print the built page from Edge or Chrome to PDF, with Margins left at Default and Headers and footers unticked. The page sets A4, its margins, its grounds and the light mode itself. Edge and Chrome draw the page marks (`2 of 6`); other browsers print none. The mark counts every printed page, the cover as page 1.

### A place: a stay brief, a map, the way there

A place is shown by four parts: a map drawn in the page, the key it is read against, a path of stops, and a Wi-Fi card. There is no map tile and nothing from another origin. You sketch the place on a fixed frame, the marks keep their size at any width, and the key says in words everything the map shows.

T1. Decide which page this is.

| Asked for | Build |
|---|---|
| A brief for a stay or a visit: arrival, keys, Wi-Fi, the places near, the way to a venue, check-out | Read `project/components/DocStay/README.md` and copy its markup into `body.html`. It is a document, so D1 to D6 hold as well. |
| A map, or the way somewhere, in a report, a plan or a dashboard | Build that page by its own route, and put the part in a section's `<div class="amb-stack">` or in a pane. |

T2. Keep this skeleton. A stay brief is a document: the headline, the contents, then one section for each job. The skeleton is the least a brief holds; `DocStay` is a whole one, with four tiles and seven sections. Keep each section the facts fill, and leave out one they do not. Each part of a place stands in its section's `<div class="amb-stack">`. The page ends with the toast, because its Wi-Fi values copy.

```html
{{PLACE_SKELETON}}
```

T3. Build each section from the part that does its job. Read the part's page before you use it.

| The section must | Use |
|---|---|
| Show where things are around one place, and the way to one of them | `Map`, with its key (`MapKey`) |
| Say how to get somewhere, stop by stop, with times | `Path` |
| Give a network's names and password to copy, and a code to join it | `WifiCard` |
| Give the unit, the lift, the keys, a phone number | `Plate`. A row that copies is a button with `data-amb-copy`; a phone number copies with its plus and no spaces, `+601100001207` |
| Give the times that matter at a glance: check-in, check-out | `Tiles`, each ending with its basis |
| Say what to do before leaving | `Steps`, with no state words |
| Say a caveat: a code that comes on the day | `Notice` |

T4. Draw a map in this order.

1. Sketch the place on a frame 320 units wide and 240 tall: x from the west edge (0) to the east (320), y from the north (0) to the south (240). North is up. It need not be to scale. The title's note says, in your words, that north is up, that the map is not to scale, and how the distances were found: `<span class="amb-chart__note">North is up. Not to scale: each distance is the way there, measured on a map.</span>`.
2. Water, if there is any: `<polygon class="amb-map__water" points="10,206 52,198 70,222"/>` for a sea or a lake, `<polyline class="amb-map__water" points="0,188 170,190 320,160"/>` for a river.
3. Roads, then streets: `<polyline class="amb-map__road" points="0,150 320,128"/>`, then `<polyline class="amb-map__street" points="232,0 238,240"/>`.
4. The route, if there is one: `<polyline class="amb-map__route" points="84,100 86,146 206,214"/>`. Its first point is the stay's `cx,cy` and its last is the place it goes to.
5. The marks last, so they lie over everything: the stay, `<g class="amb-map__mark amb-map__mark--stay"><circle cx="84" cy="100" r="12"/></g>`, then each place, `<g class="amb-map__mark"><circle cx="152" cy="98" r="12"/><text x="152" y="98">1</text></g>`, numbered 1 to 12 at most, nearest first. A place reached by car or by train is on the map too: its row's time says how (`6 min drive`). A mark stands 18 units clear of the edge and 28 units from any other mark.
6. The key, straight after the map: one row for each mark, the stay first, each place by its number, the route last (`MapKey`).
7. The basis, last in the figure: what the map is drawn from, and when.

T5. Hold to these rules. The builder refuses a body that breaks one, and names the line.

1. A map's drawing is `<svg class="amb-map__drawing" viewBox="0 0 320 240" aria-hidden="true">` and holds only water, roads, streets, one route and the marks. No word, no colour, no other shape: every name is a row of the key.
2. The key and the map agree: a row for each mark, in order, each opening with its `.amb-key`. With a stay on the map, every place and the route end with how far and how long from it: `<span class="amb-row__amount">650 m</span><span class="amb-row__time">8 min walk</span>`.
3. A distance is `650 m` under 1,000 m, `1.4 km` under 10 km, and `57 km` from there. A time is how long, then how: `8 min walk`, `12 min drive`, `1 h 10 min by bus`.
4. A path is `<ol class="amb-steps amb-steps--path">` of two stops or more. Every stop but the last ends with its leg, `<span class="amb-step__leg">33 min by train, 57 km</span>`. Every stop opens with `<time class="amb-step__date">14:05</time>`, or none does, and each time leaves room for the leg before it.
5. A Wi-Fi card is `<div class="amb-wifi">`: one plate, then one code for each band, two at most. Each value copies exactly what it shows, and stays in the mono face.
6. A code is drawn by the page, with four modules of quiet zone in its viewBox: `<svg class="amb-codeframe__code" viewBox="-4 -4 41 41" role="img" aria-label="Code to join SampleSuites-1207-5G"><path d="..."/></svg>` in `<div class="amb-codeframe__field">`, with a caption. Never type a code by hand: make it with a tool, decode it, then paste it. With no tool to hand, leave the code out: the copies are enough.

T6. Make a Wi-Fi code with Python and segno (on Windows the command is `py`). The script prints the whole `<svg>` to paste, then reads the code back and stops if it does not say exactly what it should.

```
import segno
q = segno.make("WIFI:T:WPA;S:SampleSuites-1207-5G;P:lantern-harbour-42;;", error="m")
m = [list(r) for r in q.matrix]
d = ""
for y, row in enumerate(m):
    x = 0
    while x < len(row):
        if row[x]:
            s = x
            while x < len(row) and row[x]:
                x += 1
            d += f"M{s} {y}h{x - s}v1h-{x - s}z"
        else:
            x += 1
print(f'<svg class="amb-codeframe__code" viewBox="-4 -4 {len(m) + 8} {len(m) + 8}" role="img" aria-label="Code to join SampleSuites-1207-5G"><path d="{d}"/></svg>')
import zxingcpp
from PIL import Image
q.save("code.png", scale=8, border=4)
assert [r.text for r in zxingcpp.read_barcodes(Image.open("code.png"))] == ["WIFI:T:WPA;S:SampleSuites-1207-5G;P:lantern-harbour-42;;"]
```

T7. Work every figure out before you write it (D5): the legs of a path add up to the route's row in the key and to any tile that gives the whole way, each stop's time is the one before it plus its leg or later, and the check-in and check-out times are the booking's own. Build the page with the same command as any page (step 3), and run the checklist in section 9.

### A walked page: something a person chooses from

One long screen in parts, each with its own light, for somebody who is shown two to twelve things (rooms, venues, plans) and picks one. It is built by the same five steps, with these differences. The finished one is `DocDay`.

G1. Copy this whole. Then change the words, the figures, the pictures and the ids. It has no frame, no app bar and no toast. Keep the parts in this order; only the second (the large figures: distances or counts) may be left out.

```html
<div class="amb-shell" data-mood="lagoon">
  <main class="amb-screen amb-screen--docked amb-screen--day">
    <section class="amb-part amb-part--open" data-mood="lagoon">
      <header class="amb-poster"><p class="amb-poster__over">Fri 20 to Sun 22 Nov 2026, for two guests</p><h1 class="amb-poster__title">Two nights by the harbour</h1><p class="amb-poster__line">Four rooms at Sample House, from MYR 210.00 for both nights.</p></header>
      <figure class="amb-window amb-window--wide"><img class="amb-window__img" src="./quay.jpg" width="1600" height="900" alt="The quay at first light"><figcaption class="amb-window__name">The quay</figcaption></figure>
      <p class="amb-say"><span class="amb-say__line">Breakfast is on the quay from seven.</span> <span class="amb-say__line">The boats leave from the same steps.</span></p>
    </section>
    <section class="amb-part" data-mood="slate" aria-labelledby="near">
      <header class="amb-poster"><p class="amb-poster__over">Where it is</p><h2 class="amb-poster__title" id="near">Close to Sample Hall</h2><p class="amb-poster__line">1 Sample Quay. Straight-line distances.</p></header>
      <ul class="amb-grand"><li class="amb-grand__item"><span class="amb-grand__figure">180 m</span><span class="amb-grand__name">to Sample Hall</span></li><li class="amb-grand__item"><span class="amb-grand__figure">650 m</span><span class="amb-grand__name">to the market</span></li><li class="amb-grand__item"><span class="amb-grand__figure">1.2 km</span><span class="amb-grand__name">to the station</span></li></ul>
    </section>
    <section class="amb-part" data-mood="flare" aria-labelledby="rooms">
      <header class="amb-poster"><p class="amb-poster__over">Check in from 15:00 on Fri 20 Nov</p><h2 class="amb-poster__title" id="rooms">Four rooms</h2><p class="amb-poster__line">Lowest price first. Each price is for both nights.</p></header>
      <ol class="amb-leaves">
        <li class="amb-leaves__item" id="room-1"><article class="amb-leaf"><figure class="amb-window"><img class="amb-window__img" src="./room-1.jpg" width="1600" height="900" alt="A double bed under a window over the quay"></figure><div class="amb-leaf__body"><p class="amb-leaf__over">Room 1</p><h3 class="amb-leaf__title">Quay Room</h3><p class="amb-leaf__figure">MYR 210.00</p><p class="amb-leaf__facts">1 double bed. Up to 2 guests. 24 m².</p></div></article></li>
        <li class="amb-leaves__item" id="room-2"><article class="amb-leaf"><figure class="amb-window"><img class="amb-window__img" src="./room-2.jpg" width="1600" height="900" alt="Two single beds beside a garden door"></figure><div class="amb-leaf__body"><div class="amb-leaf__two"><div><p class="amb-leaf__over">Room 2</p><h3 class="amb-leaf__title">Garden Room</h3><p class="amb-leaf__figure">MYR 225.00</p><p class="amb-leaf__facts">2 single beds. Up to 2 guests.</p></div><div><p class="amb-leaf__over">Room 3</p><h3 class="amb-leaf__title">Garden Room with a sofa bed</h3><p class="amb-leaf__figure">MYR 255.00</p><p class="amb-leaf__facts">Up to 3 guests.</p></div></div></div></article></li>
        <li class="amb-leaves__item" id="room-4"><article class="amb-leaf amb-leaf--plain"><div class="amb-leaf__body"><p class="amb-leaf__over">Room 4</p><h3 class="amb-leaf__title">Loft over the boathouse</h3><p class="amb-leaf__figure">MYR 390.00</p><p class="amb-leaf__facts">2 double beds. Up to 4 guests. No photo yet.</p></div></article></li>
      </ol>
    </section>
    <section class="amb-part amb-part--goal" data-mood="dusk" aria-labelledby="compare">
      <header class="amb-poster"><p class="amb-poster__over">Two nights, in MYR</p><h2 class="amb-poster__title" id="compare">Side by side</h2></header>
      <div class="amb-ledger" id="prices">
        <ol class="amb-list">
            <li><a class="amb-row" href="#room-1"><span class="amb-thumb"><img src="./room-1.jpg" alt="" width="56" height="56"></span><span class="amb-row__text"><span class="amb-row__title">1. Quay Room</span><span class="amb-row__sub">1 double bed</span></span><span class="amb-row__trail"><span class="amb-row__amount">210.00</span></span></a></li>
            <li><a class="amb-row" href="#room-2"><span class="amb-thumb"><img src="./room-2.jpg" alt="" width="56" height="56"></span><span class="amb-row__text"><span class="amb-row__title">2. Garden Room</span><span class="amb-row__sub">2 single beds</span></span><span class="amb-row__trail"><span class="amb-row__amount">225.00</span></span></a></li>
            <li><a class="amb-row" href="#room-2"><span class="amb-thumb"><img src="./room-2.jpg" alt="" width="56" height="56"></span><span class="amb-row__text"><span class="amb-row__title">3. Garden Room with a sofa bed</span><span class="amb-row__sub">2 single beds and a sofa bed</span></span><span class="amb-row__trail"><span class="amb-row__amount">255.00</span></span></a></li>
            <li><a class="amb-row" href="#room-4"><span class="amb-thumb" aria-hidden="true"><svg class="amb-icon" aria-hidden="true"><use href="#amb-bed"/></svg></span><span class="amb-row__text"><span class="amb-row__title">4. Loft over the boathouse</span><span class="amb-row__sub">2 double beds</span></span><span class="amb-row__trail"><span class="amb-row__amount">390.00</span></span></a></li>
        </ol>
      </div>
    </section>
    <section class="amb-part amb-part--night" data-mood="dusk" data-theme="dark" aria-labelledby="reply">
      <header class="amb-poster"><p class="amb-poster__over">To book</p><h2 class="amb-poster__title" id="reply">Reply with the number you like</h2></header>
      <ul class="amb-notes-plain"><li>Payment confirms the booking, if the room is still free.</li><li>Check out by 11:00 on Sun 22 Nov 2026.</li></ul>
      <p class="amb-poster__over">Prices as at 14 Nov 2026.</p>
    </section>
  </main>
  <div class="amb-dock"><div class="amb-mini"><span class="amb-mini__text"><span class="amb-mini__title">Sample House</span><span class="amb-mini__sub">Four rooms, from MYR 210.00</span></span><a class="amb-pill amb-pill--sm" href="#prices">Compare prices</a></div></div>
</div>
```

G2. Make one `<li class="amb-leaves__item" id="...">` for each thing, lowest price first, and one row of the ledger for each thing, numbered the same way. Each thing takes one of these shapes.

| The thing has | Its leaf |
|---|---|
| One photo | as Room 1 |
| Three photos | `<article class="amb-leaf amb-leaf--more">`, its first window, then `<div class="amb-leaf__pair">` holding two more windows, then the body. With two photos, show one |
| No photo | as Room 4: `amb-leaf--plain`, no window; its ledger row takes the icon |
| A second kind that shares its photo | as Rooms 2 and 3: one leaf, `<div class="amb-leaf__two">` with a `<div>` for each, and two rows that lead to that leaf's id |

G3. Hold to these rules. The builder refuses a body that breaks one of the first six, and names the line.

1. Only `<section class="amb-part">` stands straight in the screen, and these classes are used on no other kind of page, but for one photo that opens a deck's cover (`amb-window`).
2. With a dock, one part and only one is `amb-part--goal`: the one that holds the ledger. With one thing to choose there is no ledger, and the last part, the night, is the goal.
3. The pill's `href` is the ledger's id. Each ledger row's `href` is the id of its thing's `<li>`.
4. Twelve leaves at most. Every thing has its `amb-leaf__title` and its `amb-leaf__figure`. A leaf with no window is `amb-leaf--plain`.
5. A picture is a file beside the page, or `data:image/jpeg;base64,...`. In a window its `alt` says what it shows, and `width` and `height` are its own pixels; in a ledger row it is 56 by 56 with `alt=""`.
6. Straight on a part, words are in the ink alone: no `amb-muted`, `amb-link`, `amb-basis`, `amb-pos`, `amb-neg`, `amb-warn`, note or lede's label outside a leaf with a photo and the ledger. A leaf with no photo wears a light too: its own lines alone go in it. `data-theme` goes on the last part only.
7. Each part has a `data-mood` of its own, so the light turns as it is read; no `data-amb-hour`.
8. A thing's figure and name are the same in its leaf, its row, the opening line and the mini bar. A title over a part is a few words.

## 3. Moods: the colour of a screen

| Mood | Attribute | Use it for | Money QR's rail |
|---|---|---|---|
| Lagoon | `data-mood="lagoon"` | Savings, deposits, current accounts. The default. | DuitNow QR |
| Flare | `data-mood="flare"` | Cards and spending. | JomPAY |
| Dusk | `data-mood="dusk"` | Loans and commitments. | DuitNow Transfer |
| Slate | `data-mood="slate"` | The system at rest: locked, frozen, suspended, sign-in, admin, stored statements, and a page that explains how a system works. | none |

- Set `data-mood` on the `.amb-shell`. Two screens that hold the same kind of thing have the same mood. A mood is never decoration (only a walked page changes it part by part, G3): the hour is a mood that tells the time of day, a mood a person chose is theirs, and a mood that means something is held as written.
- Decide whether the mood follows the hour (0.7.52). Ask the one question in the table, and write what it says.

| Does the page's colour mean something (a card, an account kind, slate, a mood a person chose, a deck's chosen mood per part)? | Write |
|---|---|
| No | `data-amb-hour` beside `data-mood` on the shell: `<div class="amb-shell" data-mood="lagoon" data-amb-hour>`. The page is Lagoon by day, Flare from 16:00, Dusk from 19:00 and Lagoon again from 05:00; the mood you wrote shows in print and with no script. |
| Yes | Leave `data-amb-hour` out. The mood stays as written. |

- Documents, dashboards, places and papers now stand on the mood's wash with no class to add. An app screen opts in with `amb-screen--wash`.
- Give one part its own mood by setting `data-mood` on it: a `.amb-thumb` in a mixed list takes the mood of its own account kind; a `.amb-card` takes the mood of its kind.
- Leave light and dark to the device. Some finished screens carry `data-theme="dark"` to show the system in that mode: take it off when you copy one, unless your screen must stay dark. `data-theme="dark"` or `data-theme="light"` on any element holds that element to one mode. The nearest `data-theme` and the nearest `data-mood` win, however they are nested.
- Dark is a twilight ground, never black.
- Change a mood in script with `Ambient.mood("dusk", shell)` so the colours glide.
- In the Salt apps (Salt Desk, Salt Admin, Salt Counter) each person chooses the mood and the mode, and the app keeps the choice (`ThemeChoice`; the owner's word of 27 Dec 2026). So no part of a Salt screen may rely on its mood to say anything, and a mock-up of one is Lagoon unless another is asked for. The market's heat is said in a word on a staff screen, in the hero's chip: `<span class="amb-chip amb-chip--glass">Supply tight</span>`; a neutral market has no chip, and a soft one is said by the price, `<span class="amb-chip amb-chip--pos">3.0% under last week</span>`. A customer at the Counter is never told the heat. Heat is never good or bad, so gain and loss keep `amb-pos` and `amb-neg`. The books an app sells are told apart by kind, never by mood: section 4. In Money QR a mood is a payment rail, as the table says.

## 4. Colour: tokens only

- A page names no colour: no hex, no `rgb()`, no named colour, anywhere. Parts already carry their colours.
- If a colour must be set, use one of these and nothing else: `--amb-base` (the ground), `--amb-surface` (a plate, a pane, an app's tile; a tile in a document or on a slide has no box, and stands open under a hairline), `--amb-raised` (a card's face), `--amb-well` (a recessed fill), `--amb-ink` (text), `--amb-ink-2` (second lines and labels), `--amb-ink-3` (hints and times), `--amb-line` (hairlines), `--amb-line-field` (an edge that carries meaning), `--amb-accent` (links, the current tab, focus: the mood's own accent, so it is never chosen per page), `--amb-pos`, `--amb-neg`, `--amb-warn` (states). A chart's marks take `--amb-series-1` to `--amb-series-4` through the classes `amb-series-1` to `amb-series-4`, and nothing else does: a series colour is never text and never a state. A map's water takes `--amb-water` through `amb-map__water`, and nothing else does; a map's land is `--amb-surface`.
- A kind is one of a small set of things told apart by hue: the books of goods a desk sells, the kinds of a list. There are six, `amb-kind-1` to `amb-kind-6`, and they follow the order of the app's own list: its first thing is `amb-kind-1`, its second `amb-kind-2`, whatever the things are. A kind is a mark's colour and never text's: it goes on a plain chip, where it colours the dot and the words stay in the ink (`<span class="amb-chip amb-kind-2"><span class="amb-chip__dot"></span>Oil</span>`), or on a thumb with `amb-thumb--ring`, where it colours the ring round what the thumb holds (`<span class="amb-thumb amb-thumb--ring amb-kind-2" aria-hidden="true">OI</span>`). Two parts take a kind besides: a name on an `Agenda`, whose chip opens with the same dot and whose second line opens with the word that hue stands for, and a `Year`, whose stretches of nights take the kind of their place and whose key, straight after it, names each. Never on a glass chip or a chip that says a state, never on words, never on a fill but a year's nights, no rule or border but the ring, and one kind a mark. One exception, the owner's A11 for Salt Desk: a chart the app draws with one line a thing (the Desk's Next 30 days, one line a book) draws each line in its thing's kind, and its legend's swatch for that line in the same kind, the thing's name beside the swatch in the ink. Ambient's own charts do not take a kind yet: the builder refuses one on a chart. Each kind is measured at 3:1 or more on the base, a surface, a raised face and a well, two kinds at 1.3:1 or more from each other or 18 apart in CIEDE2000, and each kind off the colours of pos, neg and warn, as normal vision, a deuteranope and a protanope see them, in every mood and mode, so a kind never reads as a state or as another kind: the `Kinds` page.
- The accent is the mood's own: Lagoon a teal, Flare an orchid, Dusk a violet, Slate a blue. It follows the mood, and with `data-amb-hour` it follows the hour with it. A link, the current tab, a focus ring and a filled pill take it from the class and the token, so nothing is chosen per page and no colour is written for them. It is kept apart from `--amb-pos`, `--amb-neg` and `--amb-warn` by measure, so it never reads as a state.
- On an `.amb-mesh`, and straight on a walked page's part, only `--amb-ink` reads. Never put a second ink, the accent or a state colour on the mesh.
- A state is a word as well as a colour: `Overdue`, `Stored`, `+4.2% on September`.
- Every pair a part draws has been measured at WCAG AA (text 4.5:1, edges and a chart's marks 3:1) in all four moods and both modes. The four series of a chart are also solved a fixed step of contrast apart, so they read apart without their hues. A pairing you invent has not been measured, so do not invent one.
- In CSS every token starts `--amb-`. `tokens.json` lists the same tokens without the prefix, and a mood's colour with the mood first: `lagoon-base` is `--amb-base` under `data-mood="lagoon"`. Never use `--amb-l-*`, `--amb-d-*`, `--amb-on-light` or `--amb-on-dark`: they are how the tokens are worked out.

## 5. Type, space and shape

- The face is the device's own (`--amb-font`): no font is loaded. Figures that line up use `amb-num`.
- The scale: {{TYPE}}. Nothing is under 12px, and a field is never under 16px.
- Space is on a 4px grid, `--amb-space-1` (4px) to `--amb-space-10` (120px). Gaps come from `.amb-stack` and the screen: add no margin of your own.
- Radii: `--amb-radius-thumb` 8px, `--amb-radius-sm` 10px, `--amb-radius-md` 14px (fields, notices, a row's thumb), `--amb-radius-lg` 22px (an app's plates and panes, a code's frame), `--amb-radius-xl` 32px (a sheet's top, a slide, a picture, a document's pane, plate and verdict, a walked page's cards), `--amb-radius-pill` (capsules).
- Every control measures at least 44px by 44px (`--amb-tap`). A row's thumb is 56px.
- Glass is on the part: use the part's class and write nothing more. Never write `backdrop-filter`, a `--amb-glass-*` colour, a `--amb-rim-*` colour or a gradient edge.
- Clear glass, with a rim lit from the top left, is only for what floats or stands on the mesh: the dock's tab bar, the mini bar, the app bar's circles, and a hero's circles, glyph and chip. A list, a table, a form, a plate, a pane and a sheet are never clear glass.
- On clear glass only the ink reads. The one exception is the current tab, whose own patch holds the accent. Never colour a word, an icon or a figure in the dock, the mini bar or the app bar.
- Motion has two tiers: `--amb-dur` (300ms) moves a surface, `--amb-dur-fast` (140ms) answers a finger. Only transform and opacity move, and both tiers become nothing under reduced motion.
- A shell answers to its own width, not the window's: from 720px a sheet becomes a card; from 960px `amb-shell--rail` stands the dock up as a rail, `.amb-split` sets two columns, and `amb-split--panes` lets them scroll apart; from 1080px `amb-shell--page` holds an app to one page width. Never write a media query.

## 6. Words

- British English. No em dash and no en dash: use a comma, a colon or the word "to".
- Money: the ISO code first, two decimals, commas in the thousands: `MYR 1,250.00`. Where a component page wraps the code, keep it: `<span class="amb-unit">MYR</span> 1,250.00`. In a financial table the unit is in the heading (`Interest, MYR '000`) and the cell is the number alone.
- A rate by the year (a loan, a deposit) is `% p.a.`. A fee or a share is `%` of what it is taken on, and never `% p.a.`: `Fee, % of card sales`. A change in either is in `bp` (`125 bp lower`).
- Dates: `12 Nov 2026`, the day always two digits: `01 Jan 2027`. A month with no day (`December 2026`) goes in a sentence, never in a timeline's date. Times: 24-hour.
- Sentence case. A label is short: a tab's label is ten letters or fewer; a button says what it does (`Unlock`, `Add statement`, `Copy`).
- An error is a sentence that says what happened and what to do: `That passphrase does not open this vault.`
- Sample data uses invented names only: Meridian Bank, Harbour Savings, Kite Wallet, Tide Pay Business, Atlas Card Services, Juniper Finance, Sample Trading Sdn Bhd, Sample Holder. Never a real person's name, a real account number or a real card number. Money QR's build fails if its owner's name appears.
- An invented account number or reference is digits in groups of four for reading (`5123 0098 4471`) and the same digits with no spaces in `data-amb-copy`. A card is named by its last four digits (`ending 4821`).
- Figures agree with each other: parts add up to the total shown, and a percentage, the words beside it and its meter are the same number.
- No emoji.

## 7. Icons

- There are {{ICON_COUNT}} glyphs, all in `icons.svg`: {{ICONS}}.
- Use one by name: `<svg class="amb-icon" aria-hidden="true"><use href="#amb-lock"/></svg>`. Sizes: `amb-icon` 24px, `amb-icon amb-icon--sm` 20px, `amb-icon amb-icon--xs` 14px.
- A button that holds only an icon carries an `aria-label`.
- No other icon set, no emoji, no SVG drawn by hand. A missing glyph is asked for.
- An app's own icon, on the home screen and in a browser's tab, is never drawn in the app. The repository `ambient-ds` draws every app's from one recipe (`scripts/app-icons.mjs`), and the app's own tool writes its files from there. A new app's icon is asked for, as a missing glyph is.

## 8. Rules that cannot be broken

These come from the apps' security policy (`default-src 'none'`, `script-src 'self'`) and from what a phone needs. The apps' builds check them.

1. No `style="…"` attribute, ever. In an app, also no `<style>` and no inline `<script>`: styles and behaviour are files of the app's own origin. A page that inlines the three files does so because it must, and adds no CSS of its own.
2. Nothing loads from another origin: no CDN, no web font, no remote image.
3. Where something must be as tall as the screen, its height is `var(--amb-h)`, never `100vh` or `100dvh`. No scrollbar is drawn. Nothing scrolls sideways but two boxes, each inside itself: a place's parts in a sliding segment (`amb-segment--slide`), and a wide table in its own frame (`amb-wide`, the `WideTable` page; the owner's A3 for Salt Desk's price board, lot tables and Financials).
4. A payment code stands in `.amb-codeframe__field` and is drawn by the app. Nothing is drawn over it, its canvas takes no radius, and the system never draws a code.
5. A card's full number may be shown on any unlocked device. Its CVV and PIN are never drawn: no field takes one, no row shows one, sealed or not, and no note holds one.
6. A hidden secret is never read out or copied as dots: its button's `aria-label` says what it holds.
7. A copied value for a bank's field carries what that field takes in `data-amb-copy`: digits with no spaces, an amount with no currency. A copied message (a reminder on a to-do) carries the whole message as it is sent, money written as section 6 writes it.
8. Tap to pay and NFC cannot be built by a page. Do not draw them.
9. A screen's first heading is its `.amb-hero__title` (on a walked page, its first `.amb-poster__title`). A page has one `<h1>`: that title on a page of one screen and in a document, the board's title on a board (each screen's title is then an `<h2>`).
10. Every `<input>`, `<select>` and `<textarea>` carries an Ambient class (`amb-input`, `amb-switch`), so none is under 44px tall or under 16px in type.

## 9. Checklist before you hand over

1. Every class is in this list, and nothing else is used: {{CLASSES}}. State classes: `is-off`, `is-error`, `is-num`, `is-on`, `is-over`, `is-copied`, `is-done`, `is-now`, `is-live` (a ringed thumb of something at work now, its row saying so in `amb-pos`).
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
12. In a deck: the cover is first, every title is a sentence, every slide makes one point with one part or two, and every foot reads the same.
13. On a paper: the running head is the sheet's first child and gives a date, nothing is a button, every chart's figures are open, and no page number is written.
14. On a work screen: every figure on a task and in a choice was worked out, each state is a word from its part's list, each age is short, the journal runs newest first, nothing on a task is louder than its figure, and the record's one main action is the foot of its stack.
15. In a place: every mark of the map is a row of its key, in the same order; each distance and time is written short; a path's legs add up to the route's row; and every code was made by a tool and decoded.
16. On a walked page: each thing's figure agrees wherever it stands, and no thing, figure or photo you were not given is on it.

## 10. The parts

Read a part's page before you use it: `project/components/<Name>/README.md` gives its markup, its rules and what you supply.

{{PARTS}}

## 11. What the script does

`bundle.js` sets `window.Ambient` and wires every part by attribute, so a part needs no code to work.

- `data-amb-open="id"` opens the sheet with that id; `data-amb-close` closes the sheet it is in. Escape and a tap outside close it too.
- `data-amb-copy="value"` copies that value and shows the toast (the element with `data-amb-toast`). Left empty, it copies the `.amb-plate__value` inside. The toast names what was copied: the `.amb-plate__label` inside, or `data-amb-label="Account number"` on a control that has none (`Account number copied`). Inside a `.amb-secret`, a value left empty is copied only while the secret's `data-state` is `full`.
- `.amb-segment__opt` presses itself, releases its neighbours and fires `amb:change`; `detail.value` is its `value`, or its `data-value` where it has none. With `data-amb-mood="name"` it also takes the shell to that mood.
- `.amb-filter` opens its menu from its pill, presses the choice tapped, fires `amb:change` and names that choice in the pill; a menu that would leave the screen opens toward its start where the room is there, and in a row of filters where neither side holds it, it spans the row. In a `.amb-filter-row` it edges a filter set to anything but All, keeps Clear dimmed while every filter stands at All, and on Clear presses every All and fires one `amb:change` with `detail.clear` true.
- `data-amb-narrows="id id"` on a `.amb-filter-row`, a `.amb-filter` or a `.amb-segment--wrap` narrows the tables and lists with those ids, with no code: each choice carries `data-amb-tag` (one word, empty for All), each line `data-amb-tags` (its words), and a line shows when it holds every pressed tag. The counts are written again at each choice, a choice that would leave nothing is dimmed, and an element with `data-amb-none` shows where nothing is left. `amb:change` still fires.
- `.amb-explain__btn` shows its head's line on a tap, a click or the focus a key brings, never on a hover; a second tap, Escape, a tap elsewhere and the focus leaving shut it, and one line is open at a time. In a `.amb-wide` frame a head under the pinned column or past the frame's end is scrolled clear first, and its line stays inside the frame. In an `.amb-table--long` a line never spans the row: one that fits neither side narrows to 11rem and takes the side with the room, and a control the keyboard takes to in its lines comes to rest below the head.
- `.amb-sort` (a column's head that sorts) sets `aria-sort` on its head when tapped, clicked or pressed by Enter or Space: ascending first (descending first with `data-amb-sort-first="descending"`), then it turns on each tap, and every other head of that table loses `aria-sort`. It fires `amb:sort` on the table (it bubbles; `detail.key` is the head's `data-amb-sort`, `detail.order` is `ascending` or `descending`) and says "Sorted by Lot, ascending". With `data-amb-sort="self"` on the `<table>` the lines are already in order when it fires: each `<tbody>` sorts within itself, by a cell's `data-amb-key` where it has one, and group rows, subtotals and the `<tfoot>` stay put. Without it no row moves: the app sorts them. In a `.amb-wide` frame a key's focus brings a head under the pinned column clear of it.
- `.amb-more[aria-controls]` opens and closes its drawer. With `data-amb-less="Less"` its label is that while the drawer is open.
- `<time datetime="2026-12-05T11:02+08:00" data-amb-age>2 min ago</time>` says how long ago its moment was, and says it again every 30 seconds and whenever the page is shown again: `just now`, `5 min ago`, `2 hours ago`, `3 days ago`. With `data-amb-age="plain"` it says how long (`14 min`). With `data-amb-stale="30"` beside it, from 30 minutes on its words end `, may be out of date` and `<html>` carries `data-amb-aged`, which stops anything that pulses. `Ambient.ages()` writes them all again at once.
- `data-amb-keep` on a `<details>` or a sheet, each with an id, keeps it as it was left, open or shut, and the page's scroll with it, and an open sheet's own scroll: a reload in the same tab within 15 minutes (a page that refreshes itself, or the reader's own) opens the page as it was. Nothing is stored for a page that keeps nothing, and a browser that refuses storage simply opens the page as drawn.
- `.amb-drop` takes dropped files into its input and fires `amb:refused` for those it will not take.
- `.amb-handle` fires `amb:move` on the up and down arrow keys; so does a click on anything with `data-amb-move`.
- `.amb-contents` takes a link to its section and marks the link of the section on screen.
- In a `.amb-deck` the right and left arrow keys go to the next slide and the one before, and N opens every slide's notes, or shuts them all.
- `.amb-table__toggle` (a group row's button) opens and shuts the lines under it.
- `.amb-menu-at` holds a control and the menu it opens: a tap opens it where there is room, and an act in it, Escape or a tap elsewhere shuts it.
- In a thread, a line whose words are a button (`.amb-msg__text[aria-controls]`) opens its acts, one line at a time, and fires `amb:line` with `detail.open`; `data-amb-to="id"` on a quote brings the line it answers into view.
- In a `.amb-stepper`, a control with `data-amb-step="-1"` or `"1"` takes the field one step down or up, between its `min` and `max`, and a control at either end carries `aria-disabled="true"`. A field with `data-amb-values="0.5 1 6.25 12.5"` walks that list instead, its arrow keys too. Each move fires `amb:change`. A field with `data-amb-unit="%"` (or one word, never a currency code: money keeps its code in the label) says its figure with its unit and its sign in the `.amb-stepper__value` of the head above its row and in its `aria-valuetext`, as it moves; a figure set by script is followed by an `input` event so the head follows it.
- An eye in a password's field (`.amb-peek__eye`, `SecretField`) shows and hides what was typed and keeps the keyboard up.
- An `.amb-slider__input` with `data-amb-unit="%"` says its figure as it moves, in its field's `.amb-slider__value`.
- In an `.amb-date`, a step (`data-amb-day="-1"` or `"1"`) moves the field's day by one and Today sets the device's own day; both fire `input` and `change`.
- In an `.amb-input--code`, spaces and hyphens in what is typed or pasted are taken out.
- By hand: `Ambient.toast("Saved")`, `Ambient.say("Moved up")` (spoken only), `Ambient.copy(text)`, `Ambient.mood(name, element)`, `Ambient.theme("dark" | "light" | null, element)`, `Ambient.ages()`, `Ambient.contents(nav)` for a document's contents drawn after the page has loaded, and `Ambient.ms("--amb-dur")`, a duration as the page has it now.
- A page whose shell carries `data-amb-hour` also carries `hour.js`, a file of its own, which turns the mood with the hour (section 3); the builder puts it in.

## 12. Not in the system

Ask before you need one of these; do not draw it: tap to pay and NFC; a scanner; a drawn keypad; dragging a row (the handle is drawn and answers the arrow keys; the app moves the row); a swipe to close a sheet; a layout of its own between 720px and 959px. Of a place: a map tile or a picture of a map; a word or a label on the drawing; a scale bar or a compass; more than twelve places, or a second route, on one map; a map that moves, zooms or shows where the reader is; a frame of another shape than 4:3. Of a deck: a slide built up point by point; a strip of small slides to choose from; a slide that scrolls; a face of another shape than 16:9. Of a paper: a page number in the contents; a size other than A4 upright; a first page with a different head; a page mark in a browser other than Edge and Chrome. Of a diagram: a road on a slant, roads that cross, a word on a road, more than four lanes, eight boxes or ten roads on one drawing, a key's value (name it, never give it). And of charts: a pie or a donut (a share bar shows a whole and its pieces); more than three pieces in a bar; bars and a line in one plot; a second scale; a value written on a mark; more than twelve points or four series; anything that shows on hover. Of work: one box a digit for a code; a swipe on a row; a list that loads more as it scrolls; a third pane, a divider to drag between panes, or a pane that opens and shuts; a bar of several actions at a record's foot. Of kinds: a seventh kind; a kind on words, on a fill but a year's nights, or as any rule or border but a thumb's ring; a legend that says what each hue means, but the key of a year of nights (`Year`) and the legend of a chart whose lines are kinds (section 4, the owner's A11).

Three things have a stand-in. Use it, and say in your reply that you did:

| Asked for | Use |
|---|---|
| A pie or a donut | A `ShareBar` for two to four pieces. For more, a list of meter rows, largest first and `Everything else` last (`Row`, and `ScreenVaultAnalysis` shows one). |
| Bars of a whole in four pieces or more, or bars side by side for three series or more | A `FiguresTable`, or one chart for each series. A whole of two or three pieces at each point is `BarsStacked`; lines take up to four series. |
| A month picker, a multi-line field, a day far from today | The native control with `class="amb-input"` inside an `.amb-field`: `<label class="amb-field"><span class="amb-field__label">Month</span><input class="amb-input" type="month" value="2026-10"></label>`. The same for `<textarea class="amb-input" rows="3">`. A select is a part of its own, `Select`, and so is a day that is mostly today, `DateField`. |

The repository `ambient-ds` is the source of this page, which is rebuilt from it. An edit made on this page is overwritten by the next build: change the repository.
