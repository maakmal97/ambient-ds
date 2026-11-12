/* components.mjs: what the Design System artifact says about each part and screen.
 * The markup is never written here: scripts/build-artifact.mjs takes it from the specimen
 * (PARTS and FRAMES in scripts/build-specimen.mjs), so a page on Claude shows what was audited.
 * Here: the name, the group, and the rules a model must follow to use the part well.
 *
 *   part:    the specimen part(s) of that title          frame: a screen, by the start of its caption
 *   pick:    for a part cut out of a screen, a function (frames) => markup
 *   rules:   imperative sentences; each must be checkable by reading the page
 *   gives:   what whoever uses the part supplies */

const frameBody = (frames, starts) => {
  const f = frames.find((x) => x.caption.startsWith(starts));
  if (!f) throw new Error("no screen whose caption starts with: " + starts);
  return f;
};
const cut = (html, re) => {
  const m = re.exec(html);
  if (!m) throw new Error("cut: nothing matches " + re);
  return m[0];
};
const HERO = /<header class="amb-hero[\s\S]*?<\/header>/;

export const COMPONENTS = [
  {
    name: "Moods", group: "Foundations", height: 560, subtitle: "four moods, each in light and soft dark",
    summary: "A mood is the colour of a screen: it follows what the screen holds, and every part inside takes it.",
    moods: true,
    rules: [
      "Set `data-mood` on the `.amb-shell`: `lagoon` for savings, deposits and current accounts, and Salt QR's DuitNow QR rail; `flare` for cards and spending, and JomPAY; `dusk` for loans and commitments, and DuitNow Transfer; `slate` for the system at rest: locked, frozen, suspended, sign-in, admin and stored statements.",
      "With no `data-mood` a screen is Lagoon.",
      "Give one part a mood of its own by setting `data-mood` on it: a `.amb-thumb` in a mixed list takes the mood of its own account kind, and a `.amb-card` the mood of its kind.",
      "Leave light and dark to the device. `data-theme=\"dark\"` or `data-theme=\"light\"` on any element holds that element and what is in it to one mode. The nearest `data-theme` and the nearest `data-mood` win, however they are nested.",
      "Change a mood in script with `Ambient.mood(\"dusk\", shell)` so the colours glide, never by rewriting classes.",
      "Never write a colour. Never use a mood as decoration: two screens that hold the same kind of thing have the same mood.",
    ],
    gives: "The mood that matches the content, and nothing else: every colour follows from it.",
  },
  {
    name: "Icon", group: "Foundations", height: 240, subtitle: "27 glyphs in one sprite",
    summary: "An icon is one of 27 glyphs in `icons.svg`, drawn in the colour of the text around it.",
    icons: true,
    rules: [
      "Use an icon only by name: `<svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-NAME\"/></svg>`. The sprite `icons.svg` must be the first thing in the page's body.",
      "Sizes: `amb-icon` is 24px, `amb-icon amb-icon--sm` 20px (inside a pill, a notice, an action), `amb-icon amb-icon--xs` 14px (inside a badge).",
      "An icon is always `aria-hidden=\"true\"`. A button that holds only an icon carries the `aria-label`.",
      "No emoji, no other icon set, no SVG drawn by hand. A glyph that is not in the list is asked for, not improvised.",
    ],
    gives: "The glyph's name, and a label on the button when the icon stands alone.",
  },
  {
    name: "Shell", group: "Structure", height: 800, subtitle: "one screen: app bar, scrolling screen, dock",
    summary: "The shell is one screen: it is the height of the display and never scrolls, `.amb-screen` scrolls inside it, and the app bar, the dock and a toast float over it.",
    frame: "Vault: home, with the dock",
    pick: (frames) => {
      const home = frameBody(frames, "Vault: home, with the dock").body, admin = frameBody(frames, "Admin:").body;
      return [
        "<!-- the skeleton. In an app class=\"amb\" is on <body> and there is no frame; in a mock-up each screen is one .amb-frame -->",
        '<div class="amb-frame"><div class="amb-shell" data-mood="lagoon">' + cut(home, /<div class="amb-appbar">[\s\S]*?<\/div><\/div>/)
          + '<main class="amb-screen amb-screen--docked"><header class="amb-hero amb-mesh"><h1 class="amb-hero__title">Accounts</h1><p class="amb-hero__sub">Across six accounts</p></header><ul class="amb-list amb-list--ruled"><li><button type="button" class="amb-row"><span class="amb-thumb" data-mood="lagoon" aria-hidden="true">MB</span><span class="amb-row__text"><span class="amb-row__title">Meridian Bank</span><span class="amb-row__sub">Current account</span></span></button></li></ul></main>'
          + cut(home, /<div class="amb-dock">[\s\S]*$/) + "</div></div>",
        "<!-- the dock holding one action in place of the tabs -->",
        cut(admin, /<div class="amb-dock">[\s\S]*$/),
      ].join("\n");
    },
    rules: [
      "One `.amb-shell` is one screen. In an app, `class=\"amb\"` is on `<body>` and the shell is the screen. In a mock-up, wrap each shell in `.amb-frame` (a phone) or `.amb-frame amb-frame--wide` (a laptop); two or more frames stand in one `.amb-board` (see Board).",
      "A page has one `<h1>`. On a page of one screen it is that screen's `.amb-hero__title`. On a board it is the board's title, and each screen's `.amb-hero__title` is an `<h2>`.",
      "Order inside the shell: `.amb-appbar`, then `<main class=\"amb-screen\">`, then `.amb-dock`. The app bar and the dock are optional.",
      "The direct children of `.amb-screen` are only: `.amb-hero`, `.amb-stack`, `.amb-list`, `.amb-tiles`, `.amb-form`, `.amb-split`, `.amb-blurb`, `.amb-more`, `.amb-drawer` and `.amb-section`. Put anything else (a plate, a notice, a card, a code frame, a segment, a drop zone) inside an `.amb-stack`.",
      "Add `amb-screen--docked` whenever there is a dock, so the last row clears it.",
      "The app bar has two ends. A single control sits opposite an empty `<span></span>`. Only `.amb-circle` buttons and an `.amb-chip amb-chip--glass` go in it.",
      "The tab bar holds two to five `.amb-tab`, each one icon and a `<span>` label of ten letters or fewer. The current tab has `aria-current=\"page\"`.",
      "The mini bar shows one thing in progress, with one control. The save bar (`.amb-savebar`) holds a status line and one `.amb-pill amb-pill--sm`; it replaces the tab bar, it does not join it.",
      "For a laptop add `amb-shell--rail` to the shell and lay the screen out with `.amb-split`: from 960px the dock stands up as a side rail and two columns sit side by side. Never write a media query: the shell answers to its own width.",
      "Never give the shell or the screen a height, a scroll or a background of your own.",
    ],
    gives: "The mood, the app bar's controls, the screen's parts, and which dock it has: tabs, a save bar, or none.",
  },
  {
    name: "Board", group: "Structure", height: 960, width: 880, subtitle: "two or more screens on one page",
    summary: "A board shows two or more screens on one page: it sets the frames side by side where there is room and one under another on a phone, and it carries the page's one heading.",
    board: ["Vault: a card", "Vault: analysis"],
    rules: [
      "A page that shows two or more screens is one `<div class=\"amb-board\">` holding every `.amb-frame`. A page of one screen needs no board. The builder refuses two frames with no board.",
      "The board begins with `<header class=\"amb-board__head\">`: the page's one `<h1 class=\"amb-board__title\">` and an optional `<p class=\"amb-board__sub\">`.",
      "On a board each screen's `.amb-hero__title` is an `<h2>`, because the board's title is the `<h1>`. The builder refuses a page with two `<h1>`, or with none.",
      "Name a frame with `<p class=\"amb-frame__name\">` as the frame's first child, before its shell: which screen it is, in a few words.",
      "A laptop frame (`amb-frame amb-frame--wide`) takes the board's full width.",
      "The board takes no `data-mood` and no `data-theme`: each shell carries its own.",
      "Sheets and the page's one toast come after the board, never inside a frame. One toast serves every screen.",
      "Never give the board columns, gaps or a width of your own.",
    ],
    gives: "The page's title, each frame's name, and the screens.",
  },
  {
    name: "Hero", group: "Structure", height: 640, subtitle: "the mood floods the top of a screen",
    summary: "The hero opens a screen: its title, in the mood's mesh, with at most one main action.",
    pick: (frames) => [
      "<!-- a figure as the title, with an eyebrow, a time and the screen's main action -->",
      cut(frameBody(frames, "Vault: home, with the dock").body, HERO),
      "<!-- compact: the content matters more than the title -->",
      cut(frameBody(frames, "Salt QR: a code").body, HERO),
      "<!-- with a glyph: the vault, locked -->",
      cut(frameBody(frames, "Vault: locked").body, HERO),
      "<!-- with a round thumb: who is being paid -->",
      cut(frameBody(frames, "The payer's link").body, HERO),
    ].join("\n"),
    heroMoods: ["lagoon", "lagoon", "slate", "lagoon"],
    rules: [
      "The hero is the first child of `.amb-screen` and always carries `amb-mesh`: `<header class=\"amb-hero amb-mesh\">`.",
      "Order inside: one optional opener (an `.amb-chip amb-chip--glass`, an `.amb-glyph`, or an `.amb-thumb amb-thumb--round`), then `.amb-hero__title`, then `.amb-hero__sub`, then an optional `.amb-hero__time`, then an optional `.amb-cluster`.",
      "`.amb-hero__title` is a heading element and the screen's first: `<h1>` in an app. Where several screens share one page (a board of frames), use the next level down for each.",
      "A title is a name (`Accounts`, `Meridian Bank`) or a figure written whole (`MYR 142,850.00`). Never both.",
      "Use `amb-hero--compact` when the content matters more than the title: a code, a card, a list of files.",
      "On the mesh only the ink reads. Never put `amb-muted`, `amb-pos`, `amb-neg`, an accent or a coloured chip inside a hero; a chip there is `amb-chip--glass`.",
      "The cluster holds one `.amb-pill` and at most one `.amb-circle amb-circle--lg` on each side of it.",
    ],
    gives: "The title, one line under it, and the screen's one main action if it has one.",
  },
  {
    name: "Pill", group: "Actions", part: "Pill and circle", height: 320, subtitle: "the one solid action, and glass circles",
    rules: [
      "`.amb-pill` is the main action: one per screen. Its label is a verb (`Unlock`, `Add statement`, `Show code`).",
      "`amb-pill--accent` is the action that commits (Unlock, Save). `amb-pill--quiet` is a second choice beside or under it. `amb-pill--sm` is for bars, rows and tight places. `amb-pill--block` runs the full width in a form or a sheet.",
      "An icon in a pill is `amb-icon amb-icon--sm` and comes before the label.",
      "`.amb-circle` is a glass button holding one icon. It always has an `aria-label`. `amb-circle--lg` (48px) is used only beside a pill in an `.amb-cluster`. `amb-circle--plain` (no glass) is used inside rows, sheets and the mini bar.",
      "Turn a button off with the `disabled` attribute, or `aria-disabled=\"true\"` when it must still take focus.",
      "A pill or a circle is a `<button type=\"button\">`, or an `<a>` when it goes somewhere. Never a `<div>`.",
    ],
    gives: "The label, the icon's name, and what the button does.",
  },
  {
    name: "Chip", group: "Actions", part: "Chip", height: 100, subtitle: "an eyebrow, a count or a state",
    rules: [
      "A chip names a count (`14 accounts`), a kind (`Cards and spending`) or a state (`Settled`).",
      "A state is always a word: `amb-chip--pos`, `amb-chip--warn` and `amb-chip--neg` colour a word, never replace it.",
      "On the mesh and in the app bar a chip is `amb-chip--glass`. `<span class=\"amb-chip__dot\"></span>` first inside it marks something live.",
      "A chip does nothing when tapped. A choice is a Segment; an action is a Pill.",
    ],
    gives: "Two or three words.",
  },
  {
    name: "Segment", group: "Actions", part: "Segment", height: 110, subtitle: "one choice of a few",
    rules: [
      "Two to four choices that swap what the screen shows. More than four is a list.",
      "The group is `<div class=\"amb-segment\" role=\"group\" aria-label=\"…\">`. Each choice is a `<button type=\"button\" class=\"amb-segment__opt\" aria-pressed=\"true|false\">`. Exactly one is `true`.",
      "The script presses the tapped choice and releases the others, then fires `amb:change` on it (`event.detail.value` is the button's `value`). Listen for that; do not toggle `aria-pressed` yourself.",
      "`data-amb-mood=\"dusk\"` on a choice also takes the shell to that mood. Salt QR's rails: QR is `lagoon`, Transfer is `dusk`, JomPAY is `flare`.",
      "A count goes in `<span class=\"amb-segment__count\">` after the label.",
    ],
    gives: "The choices, which one is pressed, and what each one shows.",
  },
  {
    name: "Row", group: "Lists", part: "Row", height: 560, subtitle: "thumb, two lines, what trails",
    rules: [
      "Rows stand in `<ul class=\"amb-list\">`. Add `amb-list--ruled` for hairlines, and `amb-list--full` when rows start with a handle.",
      "A row tapped whole is `<li><button type=\"button\" class=\"amb-row\">…</button></li>` and trails one thing, its amount.",
      "A row with controls of its own is `<li class=\"amb-row\">` holding `<button class=\"amb-row__main\">` and the controls in `.amb-row__trail`; its amount then moves into the second line.",
      "The thumb is 56px, holds two letters or one icon, is `aria-hidden=\"true\"`, and carries the `data-mood` of its own kind. `amb-thumb--sm` in a dense list, `amb-thumb--round` for a payee.",
      "`.amb-row__title` is one line. `.amb-row__sub` is at most two. An `.amb-badge` may lead the second line, with `role=\"img\"` and an `aria-label` in words.",
      "A state in the second line is a word in `amb-neg` or `amb-pos`, then a comma: `<span class=\"amb-neg\">Overdue</span>, due 04 Nov 2026`. Never a chip inside a row.",
      "A row that measures something is `amb-row amb-row--meter`, with `<progress class=\"amb-meter\">` as its last child and an `aria-label` that says the measure in words.",
      "A meter draws the same measure its words give: a row that says `24% of October` has `max=\"100\" value=\"24\"`. Shares of one whole (spending by category) are a list of meter rows, largest first and `Everything else` last; there is no bar chart.",
      "A value to copy is shown before it is copied: put it in a Plate under the list, not behind an icon in a row.",
      "A row that is off carries `is-off` and says why in its second line (`Under maintenance`, `Suspended`).",
      "While loading, show `.amb-skeleton` rows with `aria-hidden=\"true\"`. When there is nothing, show one `<p class=\"amb-empty\">` sentence.",
    ],
    gives: "The name, the second line, the amount, the mood of the row's kind, and what a tap opens.",
  },
  {
    name: "Table", group: "Lists", part: "Table", height: 250, subtitle: "figures in columns, stacked when narrow",
    rules: [
      "Use `<table class=\"amb-table amb-table--stack\">` for dated lines and figures that are compared down a column. For anything a person taps, use rows.",
      "Every `<td>` carries `data-label` with its column's heading, word for word: when there is no room the table becomes a stack of labelled lines and reads that attribute.",
      "A column of numbers has `class=\"is-num\"` on its `<th>` and every `<td>`. A gain adds `amb-pos` and keeps its plus sign.",
      "A table never scrolls sideways and never sits in a scrolling box.",
    ],
    gives: "The headings and the lines; amounts already formatted.",
  },
  {
    name: "Tiles", group: "Lists", part: "Tiles", height: 340, subtitle: "one figure each",
    rules: [
      "`.amb-tiles` is a grid of `.amb-tile`. A tile holds one figure and answers one question.",
      "Order inside a tile: `.amb-tile__label`, `.amb-tile__figure`, `.amb-tile__delta`, then an optional `.amb-tile__spark`.",
      "The figure is money written whole, its code in `<span class=\"amb-unit\">MYR</span>`.",
      "The delta is a phrase with its sign (`+4.2% on September`) and one of `amb-pos`, `amb-neg` or `amb-muted`. Colour never stands alone.",
      "The sparkline is `<svg class=\"amb-tile__spark\" viewBox=\"0 0 120 36\" preserveAspectRatio=\"none\" aria-hidden=\"true\">` holding one `<polyline points=\"…\">`. No axes, no labels, no second series. Any other chart is not in the system.",
    ],
    gives: "The label, the figure, the change in words, and up to seven points for the line.",
  },
  {
    name: "Plate", group: "Values", part: "Plate", height: 250, subtitle: "label over value; a value that copies",
    rules: [
      "A plate is a short list of labelled values: `<div class=\"amb-plate\">` holding `.amb-plate__row` items.",
      "A value that copies is `<button type=\"button\" class=\"amb-plate__row\" data-amb-copy=\"…\">` ending in `<span class=\"amb-plate__act\">Copy</span>`. A value that does not copy is a `<div class=\"amb-plate__row\">` with no act.",
      "`data-amb-copy` holds exactly what a bank's field takes: digits with no spaces (`512300984471`), an amount with no currency (`250.00`). What is shown may be spaced for reading. Leave it empty to copy what is shown.",
      "Add `amb-plate__value--words` to a value that is a name, so it is set in the page's face and not the mono.",
      "A value wraps before it shrinks. Never cut one short with an ellipsis.",
      "The script copies, marks the row and shows the toast. Write no copy code.",
    ],
    gives: "Each label, its value as shown, and its raw value where the two differ.",
  },
  {
    name: "CodeFrame", group: "Values", part: "Code frame", height: 440, subtitle: "frames a payment code; never draws one",
    rules: [
      "The frame is `<figure class=\"amb-codeframe\">` with the code inside `.amb-codeframe__field` and one `.amb-codeframe__caption` under it.",
      "The system frames a code and never draws, rounds or covers one. In Salt QR the canvas is drawn by the app's own `src/app/qr-art.js`. Nothing is laid over the field, and the canvas takes no `border-radius`.",
      "The field is white in light and in dark, so a code always scans. Do not change it.",
      "The caption says what the code is or what to do with it (`Scan with any bank or wallet app`).",
      "In a mock-up leave the canvas empty, or draw a pattern that is plainly not a code, and say so in its `aria-label`. Never draw a code that could be paid.",
      "`amb-codeframe--bare` is for a code image that already carries its own white field.",
    ],
    gives: "The canvas or image of the code, drawn by the app, and the caption.",
  },
  {
    name: "Card", group: "Values", part: "Card and secrets", height: 600, subtitle: "masked, full, or sealed to the laptop",
    rules: [
      "A card is `<div class=\"amb-card\" data-theme=\"dark\" data-mood=\"flare\" role=\"img\" aria-label=\"…\">`. It always keeps `data-theme=\"dark\"`: a card is an object and keeps its dark face on a light page. Its `data-mood` is the mood of its kind.",
      "The `aria-label` names the card and its last four digits. The number on the card is dots and the last four.",
      "The secrets stand in a plate under the card. Each is `.amb-plate__row amb-secret` with `data-state=\"masked\"`, `\"full\"` or `\"sealed\"`.",
      "The card number may be `masked` or `full` on any unlocked device. It is a button, and its `aria-label` says what it holds and what a tap does: `Card number, ending 4821, hidden. Show`.",
      "The CVV and the PIN are `sealed` on every device except the laptop. A sealed row is a `<div>`, not a button; its dots are `aria-hidden=\"true\"`, and `<span class=\"amb-seal\">` says `Opens on the laptop`.",
      "The app swaps the text and `data-state` when a secret is shown or hidden. The script refuses to copy a secret that is not `full`.",
      "Never show a real card number, in an app's sample data or in a mock-up.",
    ],
    gives: "The card's name, its last four digits, its kind (for the mood), and the state of each secret on this device.",
  },
  {
    name: "Fields", group: "Forms", part: "Fields", height: 440, subtitle: "16px or more, 48px tall, errors in words",
    rules: [
      "A field is `<label class=\"amb-field\">` holding `.amb-field__label`, `<input class=\"amb-input\">` and an optional `.amb-field__hint`.",
      "An error adds `is-error` to the field and `aria-invalid=\"true\"` to the input, and replaces the hint with `.amb-field__error`: a sentence that says what happened and what to do.",
      "Search is `<div class=\"amb-search\">` holding an `amb-icon--sm` and an input with an `aria-label`.",
      "An amount being entered is `amb-input amb-input--amount` with `inputmode=\"decimal\"`; its label names the currency (`Amount, MYR`).",
      "A whole form (the lock screen) is `<form class=\"amb-form\">`: its fields, one `amb-pill--block`, and `<p class=\"amb-or\">or</p>` before a second way in.",
      "No field is under 16px: an iPhone zooms the page when a smaller one takes focus. Do not set a font size on an input.",
      "A date or month picker, a select and a multi-line field have no drawing of their own. Use the native control with `class=\"amb-input\"` inside an `.amb-field`, so it keeps the field's size and edge: `<input class=\"amb-input\" type=\"month\" value=\"2026-10\">`, `<select class=\"amb-input\">`, `<textarea class=\"amb-input\" rows=\"3\">`. Say in your reply that it is the native control.",
      "Every `<input>`, `<select>` and `<textarea>` carries an Ambient class. A bare one is under 44px tall, and the builder refuses it.",
    ],
    gives: "The label, the input's type and `autocomplete`, a hint, and the error sentence.",
  },
  {
    name: "Switch", group: "Forms", part: "Switch, handle and meter", height: 220, subtitle: "a switch, a handle to move a row, a meter",
    rules: [
      "A switch is a native checkbox: `<input type=\"checkbox\" role=\"switch\" class=\"amb-switch\" aria-label=\"…\">`. Its label says what is switched (`Show Meridian Bank`).",
      "A handle is `<button type=\"button\" class=\"amb-handle\">` holding the `grip` icon. Its `aria-label` names the row and the keys: `Move Meridian Bank: up and down arrow keys`.",
      "The handle is only the grip. On the up and down arrow keys it fires `amb:move` (`event.detail.by` is -1 or 1); so does a click on anything with `data-amb-move=\"-1\"` or `\"1\"`. The app moves the row and says so with `Ambient.say()`.",
      "Dragging is not in the system. Offer Move up and Move down in the row's sheet for someone who cannot drag.",
      "A meter is `<progress class=\"amb-meter\" max=\"…\" value=\"…\" aria-label=\"…\">`, its label the measure in words.",
    ],
    gives: "What each switch controls, and the code that moves a row and saves the order.",
  },
  {
    name: "Upload", group: "Forms", part: "Statement upload", height: 430, subtitle: "a drop zone that is also a file input",
    rules: [
      "The zone is a `<label class=\"amb-drop\">` wrapped round `<input class=\"amb-vh\" type=\"file\">`, so it works by tap, by keyboard and by dropping a file on it.",
      "Inside: the `upload` icon, `.amb-drop__title` (what to add) and `.amb-drop__hint` (which kinds, and what happens to them).",
      "Set `accept` and `multiple` on the input. A dropped file the input would not have taken is refused, and the zone fires `amb:refused` (`event.detail.count`): answer it with a toast.",
      "List what was added as rows under the zone. Each says its state in words: a chip (`Stored`, `Failed`) or a meter row while it is being sealed. A failure says why and what to try.",
    ],
    gives: "The kinds of file taken, and what the app does with each one.",
  },
  {
    name: "Notice", group: "Feedback", part: "Notice", height: 230, subtitle: "a sentence the page needs said",
    rules: [
      "A notice is `<div class=\"amb-notice\">` holding the `info` icon and one `<span>` with `.amb-notice__title` and a sentence.",
      "`amb-notice--warn` is for something that needs care (a link that has expired). The words carry it; the colour only agrees.",
      "A notice is part of the page and stays. A message that passes is a toast. An error in a field is that field's `.amb-field__error`.",
      "One notice a screen. Two are a sign the screen is doing too much.",
    ],
    gives: "A title of a few words and one or two sentences.",
  },
  {
    name: "Sheet", group: "Feedback", part: "Sheet and toast", sheets: true, height: 640, subtitle: "a native dialog, and the toast",
    rules: [
      "A sheet is a native dialog: `<dialog class=\"amb-sheet\" id=\"…\" aria-labelledby=\"…\">` holding `.amb-sheet__head` and `.amb-sheet__body`. Put it after the shell, not inside the screen.",
      "The head holds an optional thumb, `<h2 class=\"amb-sheet__title\" id=\"…\">` and a close circle carrying `data-amb-close`.",
      "Open it from any element with `data-amb-open=\"the-id\"`. It closes on the close circle, on Escape and on a tap outside. Write no open or close code.",
      "A list of things to do is `.amb-action` buttons: `.amb-action__icon` (an `amb-icon--sm`), the words, and an optional `.amb-action__hint`. `amb-action--danger` marks the one that cannot be undone.",
      "A sheet ends in one `.amb-pill amb-pill--block`. `amb-sheet--full` makes a tall sheet for a code.",
      "On a phone a sheet rises from the foot; from 720px it is a card in the middle. That happens by itself.",
      "The toast is one element a page: `<div class=\"amb-toast\" data-amb-toast popover=\"manual\" aria-hidden=\"true\"><span class=\"amb-toast__dot\"></span><span class=\"amb-toast__text\"></span></div>`. Show it with `Ambient.toast(\"Saved\")`; the same words are spoken to a screen reader.",
      "A toast confirms what just happened in two to four words. It never asks a question and never carries the only copy of an error.",
    ],
    gives: "The sheet's title, its actions or content, and the words of each toast.",
  },
  {
    name: "Blurb", group: "Feedback", part: "Blurb, More and the drawer", height: 220, subtitle: "two or three lines, and More",
    rules: [
      "`<p class=\"amb-blurb\">` is two or three plain lines under a hero that say what the screen holds.",
      "`<button type=\"button\" class=\"amb-more\" aria-expanded=\"false\" aria-controls=\"the-id\" data-amb-less=\"Less\">More</button>` opens the drawer with that id. The script flips `aria-expanded`, the label and `hidden`.",
      "The drawer is `<div class=\"amb-drawer\" id=\"the-id\" hidden>` holding up to four `.amb-stat`, each a `.amb-stat__label` and a `.amb-stat__value`.",
      "A drawer holds facts, not actions.",
    ],
    gives: "The lines, and up to four labelled facts.",
  },
];

/* the twelve screens of the specimen, each a whole shell a model can start from */
export const SCREENS = [
  { name: "ScreenSaltQRList", frame: "Salt QR: the accounts", notes: "Lagoon, because the QR rail is chosen. The segment changes the mood with the rail. A row that is off says why." },
  { name: "ScreenSaltQRCode", frame: "Salt QR: a code", notes: "Held dark, as a payer's link opens it. The code is the app's own drawing in the frame; the amount and reference copy." },
  { name: "ScreenSaltQRTransfer", frame: "Salt QR: the same account", notes: "Dusk, the Transfer rail. Every value is a button that copies; the notice says so once." },
  { name: "ScreenVaultLock", frame: "Vault: locked", notes: "Slate, the system at rest, held dark. A passphrase or a passkey; the hint says how long a sign-in lasts." },
  { name: "ScreenVaultHome", frame: "Vault: home, with the dock", notes: "Lagoon. The hero's figure is the total; rows open a sheet; the dock holds the mini bar and the tabs." },
  { name: "ScreenVaultCard", frame: "Vault: a card", notes: "Flare, held dark. The card keeps its dark face; the number may be shown, the CVV and PIN are sealed to the laptop." },
  { name: "ScreenVaultLoans", frame: "Vault: loans", notes: "Dusk. Each loan is a meter row: instalments paid of the total, and what is still owed." },
  { name: "ScreenVaultStatements", frame: "Vault: statements", notes: "Slate. The drop zone, then each file with its state in words." },
  { name: "ScreenVaultAnalysis", frame: "Vault: analysis", notes: "Lagoon, held dark. Four tiles, then where the money went as meter rows, each thumb in the mood of its kind." },
  { name: "ScreenPayerLink", frame: "The payer's link", notes: "Public, no sign-in. It shows how to pay and says plainly that it cannot take or move money." },
  { name: "ScreenAdminList", frame: "Admin: order and suspend", notes: "Slate, held dark. A handle and a switch on every row; the dock is a save bar, not tabs." },
  { name: "ScreenVaultWide", frame: "Vault: home on a wide screen", wide: true, notes: "The same home from 960px: `amb-shell--rail` stands the dock up as a rail and `.amb-split` puts the list beside what it opens." },
];
