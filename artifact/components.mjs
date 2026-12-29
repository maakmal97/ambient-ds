/* components.mjs: what the Design System artifact says about each part and screen.
 * The markup is never written here: scripts/build-artifact.mjs takes it from the specimen
 * (PARTS and FRAMES in scripts/build-specimen.mjs), so a page on Claude shows what was audited.
 * Here: the name, the group, and the rules a model must follow to use the part well.
 *
 *   part:    the specimen part(s) of that title          frame: a screen, by the start of its caption
 *   pick:    for a part cut out of a screen, a function (frames) => markup
 *   doc:     a finished document or dashboard, by name: the part is cut from it and previewed in it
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
const docOf = (docs, name) => {
  const d = docs.find((x) => x.name === name);
  if (!d) throw new Error("no document called " + name);
  return d;
};
/* the page a document starts from. The guide prints it and the builder is run on it, so it is
   written once, here. */
export const DOC_SKELETON = `<div class="amb-shell" data-mood="dusk" data-amb-hour>
  <main class="amb-screen">
    <header class="amb-hero amb-hero--doc amb-mesh">
      <span class="amb-chip amb-chip--glass">Report, 12 Nov 2026</span>
      <h1 class="amb-hero__title">Moving the term loan saves MYR 270,000.00 over five years</h1>
      <p class="amb-hero__sub">What follows from the finding, and any condition, in one or two sentences.</p>
      <p class="amb-hero__time">Sample Trading Sdn Bhd. Figures as at 31 Oct 2026.</p>
    </header>
    <div class="amb-doc">
      <nav class="amb-contents" aria-label="Contents">
        <p class="amb-contents__title">Contents</p>
        <ol class="amb-contents__list">
          <li><a class="amb-contents__link" href="#verdict">Verdict</a></li>
          <li><a class="amb-contents__link" href="#figures">The figures</a></li>
        </ol>
      </nav>
      <div class="amb-doc__body">
        <section class="amb-sec" id="verdict">
          <h2 class="amb-section">Verdict</h2>
          <div class="amb-stack">
            <!-- a verdict, a table and its basis, findings, steps, a register, a notice: each goes in a stack -->
          </div>
          <div class="amb-prose">
            <p>Running text stands straight in the section, not in a stack.</p>
          </div>
        </section>
        <section class="amb-sec" id="figures">
          <h2 class="amb-section">The figures <span class="amb-section__note">in thousands of ringgit</span></h2>
          <div class="amb-stack">
            <!-- parts go here -->
          </div>
        </section>
      </div>
    </div>
  </main>
</div>`;

/* the page a dashboard starts from: the smallest one there can be, with its figures agreeing */
export const DASH_SKELETON = `<div class="amb-shell" data-mood="lagoon" data-amb-hour>
  <main class="amb-screen">
    <header class="amb-hero amb-hero--doc amb-mesh">
      <span class="amb-chip amb-chip--glass">Dashboard, October 2026</span>
      <h1 class="amb-hero__title">October sales reached MYR 412,600.00, 6.0% up on September</h1>
      <p class="amb-hero__sub">What follows from the figures, in one or two sentences.</p>
      <p class="amb-hero__time">Sample Trading Sdn Bhd. Figures as at 31 Oct 2026.</p>
    </header>
    <div class="amb-dash">
      <div class="amb-tiles">
        <div class="amb-tile amb-tile--lead">
          <span class="amb-tile__label">Sales, October</span>
          <span class="amb-tile__figure"><span class="amb-unit">MYR</span> 412,600.00</span>
          <span class="amb-tile__delta amb-pos">+6.0% on September</span>
          <span class="amb-basis"><span class="amb-claim amb-claim--verified">Verified</span> The sales ledger, as at 31 Oct 2026.</span>
        </div>
        <div class="amb-tile">
          <span class="amb-tile__label">Orders</span>
          <span class="amb-tile__figure">1,336</span>
          <span class="amb-tile__delta amb-muted">On 27 of 31 days</span>
          <span class="amb-basis"><span class="amb-claim amb-claim--verified">Verified</span> The order book, as at 31 Oct 2026.</span>
        </div>
      </div>
      <section class="amb-pane amb-pane--wide">
        <h2 class="amb-pane__title">Sales rose in each of the last three months</h2>
        <figure class="amb-chart">
          <figcaption class="amb-chart__title">Sales by month, MYR '000<span class="amb-chart__note">August to October 2026</span></figcaption>
          <div class="amb-chart__plot">
            <ol class="amb-chart__scale" aria-hidden="true"><li>500</li><li>250</li><li>0</li></ol>
            <svg class="amb-chart__marks" viewBox="0 0 3 500" preserveAspectRatio="none" aria-hidden="true">
              <g transform="translate(0 500) scale(1 -1)">
                <rect class="amb-series-1" x="0.2" y="0" width="0.6" height="371.5"/>
                <rect class="amb-series-1" x="1.2" y="0" width="0.6" height="389.2"/>
                <rect class="amb-series-1" x="2.2" y="0" width="0.6" height="412.6"/>
              </g>
            </svg>
            <ol class="amb-chart__axis" aria-hidden="true"><li>Aug</li><li>Sep</li><li>Oct</li></ol>
          </div>
          <details class="amb-chart__figures">
            <summary>The figures</summary>
            <table class="amb-table">
              <thead><tr><th scope="col">Month</th><th scope="col" class="is-num">Sales</th></tr></thead>
              <tbody>
                <tr><th scope="row">August</th><td class="is-num">371.5</td></tr>
                <tr><th scope="row">September</th><td class="is-num">389.2</td></tr>
                <tr><th scope="row">October</th><td class="is-num">412.6</td></tr>
              </tbody>
            </table>
          </details>
          <p class="amb-basis"><span class="amb-claim amb-claim--verified">Verified</span> The sales ledger, as at 31 Oct 2026.</p>
        </figure>
      </section>
      <section class="amb-pane">
        <h2 class="amb-pane__title">Wholesale brings in half of sales</h2>
        <figure class="amb-chart">
          <figcaption class="amb-chart__title">October sales by channel, MYR '000</figcaption>
          <svg class="amb-chart__share" viewBox="0 0 412.6 1" preserveAspectRatio="none" aria-hidden="true">
            <rect class="amb-series-1" x="0" y="0" width="206.3" height="1"/>
            <rect class="amb-series-2" x="206.3" y="0" width="123.8" height="1"/>
            <rect class="amb-series-3" x="330.1" y="0" width="82.5" height="1"/>
          </svg>
          <ul class="amb-legend">
            <li><span class="amb-legend__key amb-series-1"></span><span class="amb-legend__name">Wholesale</span><span class="amb-legend__value">206.3</span><span class="amb-legend__share">50%</span></li>
            <li><span class="amb-legend__key amb-series-2"></span><span class="amb-legend__name">Retail</span><span class="amb-legend__value">123.8</span><span class="amb-legend__share">30%</span></li>
            <li><span class="amb-legend__key amb-series-3"></span><span class="amb-legend__name">Everything else</span><span class="amb-legend__value">82.5</span><span class="amb-legend__share">20%</span></li>
          </ul>
          <p class="amb-basis"><span class="amb-claim amb-claim--verified">Verified</span> The sales ledger, as at 31 Oct 2026.</p>
        </figure>
      </section>
    </div>
  </main>
</div>`;

/* the page a deck starts from, and the page a paper starts from. The guide prints them and the
   builder is run on them, so each is written once, here. */
export const DECK_SKELETON = `<div class="amb-shell" data-mood="dusk">
  <main class="amb-screen">
    <div class="amb-deck">
      <section class="amb-slide amb-slide--cover">
        <div class="amb-slide__face amb-mesh">
          <span class="amb-chip amb-chip--glass">Deck, 13 Nov 2026</span>
          <h1 class="amb-hero__title">Moving the term loan saves MYR 270,000.00 over five years</h1>
          <p class="amb-hero__sub">What follows from the finding, and any condition, in one or two sentences.</p>
          <p class="amb-hero__time">Sample Trading Sdn Bhd. For the board, 20 Nov 2026.</p>
        </div>
      </section>
      <section class="amb-slide">
        <div class="amb-slide__face">
          <header class="amb-slide__head">
            <p class="amb-slide__kicker">The proposal</p>
            <h2 class="amb-slide__title">The move saves MYR 270,000.00 after its costs are paid</h2>
          </header>
          <div class="amb-slide__body">
            <!-- one part, or two: tiles, a verdict, a chart, a table in a stack, steps, a notice -->
            <div class="amb-tiles">
              <div class="amb-tile">
                <span class="amb-tile__label">Net saving, five years</span>
                <span class="amb-tile__figure"><span class="amb-unit">MYR</span> 270,000.00</span>
                <span class="amb-tile__delta amb-muted">MYR 450,000.00 of interest, less MYR 180,000.00 of costs</span>
                <span class="amb-basis"><span class="amb-claim amb-claim--estimate">Estimate</span> Not discounted.</span>
              </div>
            </div>
          </div>
          <footer class="amb-slide__foot"><span>Sample Trading Sdn Bhd: refinancing the term loan</span><span>Draft, 13 Nov 2026</span></footer>
        </div>
      </section>
      <section class="amb-slide amb-slide--break">
        <div class="amb-slide__face">
          <p class="amb-slide__kicker">Part 2 of 2</p>
          <h2 class="amb-slide__title">What happens next</h2>
          <p class="amb-hero__sub">One line on what this part holds.</p>
        </div>
      </section>
      <section class="amb-slide">
        <div class="amb-slide__face">
          <header class="amb-slide__head">
            <p class="amb-slide__kicker">What happens next</p>
            <h2 class="amb-slide__title">The board decides on 20 Nov 2026, once the fee is confirmed</h2>
          </header>
          <div class="amb-slide__body amb-slide__body--two">
            <!-- exactly two parts, side by side -->
            <div class="amb-notice">
              <svg class="amb-icon" aria-hidden="true"><use href="#amb-info"/></svg>
              <span><span class="amb-notice__title">One condition</span>The break fee is confirmed in writing first.</span>
            </div>
            <div class="amb-prose">
              <ul><li>A point, in a line.</li><li>Another point.</li></ul>
            </div>
          </div>
          <footer class="amb-slide__foot"><span>Sample Trading Sdn Bhd: refinancing the term loan</span><span>Draft, 13 Nov 2026</span></footer>
        </div>
      </section>
    </div>
  </main>
</div>`;
export const WORK_SKELETON = `<div class="amb-shell amb-shell--rail" data-mood="lagoon" data-amb-hour>
  <div class="amb-appbar"><span></span><button type="button" class="amb-circle" aria-label="Search the queue"><svg class="amb-icon" aria-hidden="true"><use href="#amb-search"/></svg></button></div>
  <main class="amb-screen amb-screen--docked">
    <header class="amb-hero amb-hero--compact amb-mesh">
      <h1 class="amb-hero__title">Six things wait for you</h1>
      <p class="amb-hero__sub">One approval, two to-dos and three messages</p>
    </header>
    <div class="amb-split amb-split--panes">
      <div class="amb-stack">
        <!-- the queue: the filters, then for each group a heading and its tasks or rows -->
        <h2 class="amb-section">To decide</h2>
      </div>
      <div class="amb-stack">
        <!-- the record that is open: its fields, its messages, its journal, its settings, then, last, its one main action -->
        <h2 class="amb-section">Order 0418, Harbour Mart</h2>
        <div class="amb-foot"><button type="button" class="amb-pill amb-pill--block">Save the order</button></div>
      </div>
    </div>
  </main>
  <div class="amb-dock"><nav class="amb-tabbar" aria-label="Places">
    <button type="button" class="amb-tab" aria-current="page"><svg class="amb-icon" aria-hidden="true"><use href="#amb-check"/></svg><span>Queue</span></button>
    <button type="button" class="amb-tab"><svg class="amb-icon" aria-hidden="true"><use href="#amb-doc"/></svg><span>Orders</span></button>
  </nav></div>
</div>
<!-- after the shell: the sheets its controls open, then the page's one toast -->
<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>`;
/* the split of panes and the record's foot, as the work screen holds them (0.7). The Foot page prints it,
   and the artifact's build runs the builder on it in a screen of its own */
export const FOOT_SKELETON = `<!-- straight in the screen, after the hero and last: the queue first, the record that is open second -->
<div class="amb-split amb-split--panes">
  <div class="amb-stack">
    <h2 class="amb-section">To decide</h2>
  </div>
  <div class="amb-stack">
    <h2 class="amb-section">Order 0418, Harbour Mart</h2>
    <!-- the record's parts, then, last, its one main action -->
    <div class="amb-foot"><button type="button" class="amb-pill amb-pill--block">Save the order</button></div>
  </div>
</div>`;
export const PAPER_SKELETON = `<div class="amb-shell" data-mood="dusk" data-amb-hour>
  <main class="amb-screen">
    <!-- the cover: the headline on a sheet of its own. For a short memo leave amb-hero--cover off and move this header into the paper, after the running head -->
    <header class="amb-hero amb-hero--doc amb-hero--cover amb-mesh">
      <span class="amb-chip amb-chip--glass">Board paper, 13 Nov 2026</span>
      <h1 class="amb-hero__title">Moving the term loan saves MYR 270,000.00 over five years</h1>
      <p class="amb-hero__sub">What follows from the finding, and any condition, in one or two sentences.</p>
      <p class="amb-hero__time">Sample Trading Sdn Bhd. For the board, 20 Nov 2026. Figures as at 31 Oct 2026.</p>
    </header>
    <div class="amb-paper">
      <header class="amb-paper__head"><span>Sample Trading Sdn Bhd: refinancing the term loan</span><span>Draft, 13 Nov 2026</span></header>
      <div class="amb-doc">
        <div class="amb-doc__body">
          <section class="amb-sec" id="decision">
            <h2 class="amb-section">Decision sought</h2>
            <div class="amb-stack">
              <!-- a verdict, a table and its basis, a chart with its figures open, findings, steps, a register -->
            </div>
            <div class="amb-prose">
              <p>Running text stands straight in the section, not in a stack.</p>
            </div>
          </section>
          <section class="amb-sec" id="evidence">
            <h2 class="amb-section">Evidence <span class="amb-section__note">starts a new printed page</span></h2>
            <div class="amb-stack">
              <!-- parts go here -->
            </div>
          </section>
        </div>
      </div>
    </div>
  </main>
</div>`;

/* a place: a document whose sections hold a path of stops, a Wi-Fi card and a map read against its key */
export const PLACE_SKELETON = `<div class="amb-shell" data-mood="lagoon" data-amb-hour>
  <main class="amb-screen">
    <header class="amb-hero amb-hero--doc amb-mesh">
      <span class="amb-chip amb-chip--glass">Stay brief, 14 Nov 2026</span>
      <h1 class="amb-hero__title">Your flat at Sample Suites is ready from 15:00 on 20 Nov 2026</h1>
      <p class="amb-hero__sub">What the guests need first, in one or two sentences.</p>
      <p class="amb-hero__time">Sample Suites, Tower B, unit 12-07. As at 14 Nov 2026.</p>
    </header>
    <div class="amb-doc">
      <nav class="amb-contents" aria-label="Contents">
        <p class="amb-contents__title">Contents</p>
        <ol class="amb-contents__list">
          <li><a class="amb-contents__link" href="#arrive">Getting here</a></li>
          <li><a class="amb-contents__link" href="#wifi">Wi-Fi</a></li>
          <li><a class="amb-contents__link" href="#around">Around the flat</a></li>
        </ol>
      </nav>
      <div class="amb-doc__body">
        <section class="amb-sec" id="arrive">
          <h2 class="amb-section">Getting here</h2>
          <div class="amb-stack">
            <ol class="amb-steps amb-steps--path">
              <li class="amb-step"><time class="amb-step__date">14:50</time><span class="amb-step__title">Central station</span><span class="amb-step__text">What to do there.</span><span class="amb-step__leg">5 min by car, 1.4 km</span></li>
              <li class="amb-step"><time class="amb-step__date">15:05</time><span class="amb-step__title">Sample Suites, Tower B</span><span class="amb-step__text">What to do there.</span></li>
            </ol>
          </div>
        </section>
        <section class="amb-sec" id="wifi">
          <h2 class="amb-section">Wi-Fi</h2>
          <div class="amb-stack">
            <div class="amb-wifi">
              <div class="amb-plate">
                <button type="button" class="amb-plate__row" data-amb-copy="SampleSuites-1207"><span class="amb-plate__text"><span class="amb-plate__label">Network</span><span class="amb-plate__value">SampleSuites-1207</span></span><span class="amb-plate__act">Copy</span></button>
                <button type="button" class="amb-plate__row" data-amb-copy="lantern-harbour-42"><span class="amb-plate__text"><span class="amb-plate__label">Password</span><span class="amb-plate__value">lantern-harbour-42</span></span><span class="amb-plate__act">Copy</span></button>
              </div>
              <!-- then one figure.amb-codeframe for each band, once a tool has made the code and it has been decoded: see WifiCard -->
            </div>
          </div>
        </section>
        <section class="amb-sec" id="around">
          <h2 class="amb-section">Around the flat</h2>
          <div class="amb-stack">
            <figure class="amb-chart">
              <figcaption class="amb-chart__title">Two places within a 6 min walk<span class="amb-chart__note">North is up. Not to scale: each distance is the way there, measured on a map.</span></figcaption>
              <div class="amb-map"><svg class="amb-map__drawing" viewBox="0 0 320 240" aria-hidden="true">
                <polyline class="amb-map__road" points="0,150 320,128"/>
                <polyline class="amb-map__route" points="84,100 86,146 206,140"/>
                <g class="amb-map__mark amb-map__mark--stay"><circle cx="84" cy="100" r="12"/></g>
                <g class="amb-map__mark"><circle cx="152" cy="60" r="12"/><text x="152" y="60">1</text></g>
                <g class="amb-map__mark"><circle cx="206" cy="140" r="12"/><text x="206" y="140">2</text></g>
              </svg></div>
              <ol class="amb-list amb-list--keyed">
                <li class="amb-row"><span class="amb-key amb-key--stay" aria-hidden="true"></span><span class="amb-row__text"><span class="amb-row__title">Sample Suites, Tower B</span><span class="amb-row__sub">Where you stay</span></span></li>
                <li class="amb-row"><span class="amb-key">1</span><span class="amb-row__text"><span class="amb-row__title">Harbour Mart</span><span class="amb-row__sub">What it is, and when it opens</span></span><span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">300 m</span><span class="amb-row__time">4 min walk</span></span></li>
                <li class="amb-row"><span class="amb-key">2</span><span class="amb-row__text"><span class="amb-row__title">Sample Hall</span><span class="amb-row__sub">The venue</span></span><span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">450 m</span><span class="amb-row__time">6 min walk</span></span></li>
                <li class="amb-row"><span class="amb-key amb-key--route" aria-hidden="true"></span><span class="amb-row__text"><span class="amb-row__title">The walk to Sample Hall</span><span class="amb-row__sub">The way it takes</span></span><span class="amb-row__trail amb-row__trail--stack"><span class="amb-row__amount">450 m</span><span class="amb-row__time">6 min walk</span></span></li>
              </ol>
              <p class="amb-basis">What the map is drawn from, and its date.</p>
            </figure>
          </div>
        </section>
      </div>
    </div>
  </main>
</div>
<div class="amb-toast" data-amb-toast popover="manual" aria-hidden="true"><span class="amb-toast__dot"></span><span class="amb-toast__text"></span></div>`;

export const COMPONENTS = [
  {
    name: "Moods", group: "Foundations", height: 560, subtitle: "four moods, each in light and soft dark",
    summary: "A mood is the colour of a screen: it follows what the screen holds, and every part inside takes it.",
    moods: true,
    rules: [
      "Set `data-mood` on the `.amb-shell`: `lagoon` for savings, deposits and current accounts, and Money QR's DuitNow QR rail; `flare` for cards and spending, and JomPAY; `dusk` for loans and commitments, and DuitNow Transfer; `slate` for the system at rest: locked, frozen, suspended, sign-in, admin and stored statements.",
      "With no `data-mood` a screen is Lagoon.",
      "Give one part a mood of its own by setting `data-mood` on it: a `.amb-thumb` in a mixed list takes the mood of its own account kind, and a `.amb-card` the mood of its kind.",
      "Leave light and dark to the device. `data-theme=\"dark\"` or `data-theme=\"light\"` on any element holds that element and what is in it to one mode. The nearest `data-theme` and the nearest `data-mood` win, however they are nested.",
      "Change a mood in script with `Ambient.mood(\"dusk\", shell)` so the colours glide, never by rewriting classes.",
      "Never write a colour. Never use a mood as decoration: two screens that hold the same kind of thing have the same mood.",
    ],
    gives: "The mood that matches the content, and nothing else: every colour follows from it.",
  },
  {
    name: "Icon", group: "Foundations", height: 280, subtitle: "every glyph, in one sprite",
    summary: "An icon is one of the glyphs in `icons.svg`, drawn in the colour of the text around it.",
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
    name: "Kinds", group: "Foundations", part: "Kinds", kinds: true, height: 920, subtitle: "a hue for each kind of thing, on a mark only",
    summary: "A kind is one of a small set of things told apart by hue: the books of goods a desk sells, the kinds of a list. Six, numbered by the order of the app's own list, and each drawn on a mark only: a chip's dot, a thumb's ring, the dot before a name on an agenda, or a stretch of a year's nights and its key (and, by the owner's A11, the lines and legend of Salt Desk's Next 30 days).",
    rules: [
      "Number the things by the order of the app's own list: its first is `amb-kind-1`, its second `amb-kind-2`, and so on to `amb-kind-6`. The order is the list's and carries no meaning: a hue says which thing, never what it is like. The first is a mid grey in both modes, alone on its step of lightness and well off the line that carries meaning; the sixth is held for the next thing the list gains.",
      "A kind is a mark's colour and never text's. It goes on a chip, where it colours the dot (8px) and the words stay in the ink: `<span class=\"amb-chip amb-kind-2\"><span class=\"amb-chip__dot\"></span>Oil</span>`. Or on a ringed thumb, round what the thumb holds: `<span class=\"amb-thumb amb-thumb--ring amb-kind-2\" aria-hidden=\"true\">OI</span>`. Two parts take one besides: a name on an `Agenda`, which opens with the same dot, and a `Year`, whose stretches of nights and whose key are drawn in it. The builder refuses a kind anywhere else.",
      "A kind's chip is a plain chip that opens with its `.amb-chip__dot`: never `amb-chip--glass`, whose ground is the mesh where only the ink reads, and never `amb-chip--pos`, `amb-chip--neg` or `amb-chip--warn`. A state is a chip of its own beside it.",
      "A ringed thumb holds the app's own drawing or two letters, on the surface inside a ring 2px wide: in its kind's hue, or with no kind in the hairline, which no kind can be taken for. It is never bare as well. `amb-thumb--round` makes the ring round, `amb-thumb--sm` small.",
      "The ringed thumb of something at work now (an agent, a run, a count under way) carries `is-live`, and its ring breathes: a second ring in its hue swells softly out of it and settles back. The breath is never the only sign: its row's second line leads with the word, `<span class=\"amb-thumb amb-thumb--ring amb-thumb--round amb-thumb--sm amb-kind-4 is-live\" aria-hidden=\"true\">SC</span>` then `<span class=\"amb-row__sub\"><span class=\"amb-pos\">Working</span>, counting the shelves</span>`. In a sheet's head it may stand alone, since the sheet says it. Take `is-live` off the moment the thing stops: a finished one stands still. Nothing breathes with reduced motion, nor once the page is past its limit of age (`data-amb-aged`, from an `Age` with `data-amb-stale`), so a page left open never looks busy. The builder refuses `is-live` off a ringed thumb, on one in a row whose second line says nothing in `amb-pos`, and on one outside a row and a sheet's head.",
      "One kind a mark: a thing is of one kind. The hue is never the only way to tell: the chip says the thing's name, a row says it in its title, a name on an agenda in its second line, and a year in its key and in the words of each month.",
      "A kind's chip may trail a row as its one trailing thing, as the book an order is for. A row of the thing itself (its stock, its price) leads with its ringed thumb instead.",
      "The kinds stand on rungs of lightness as well as hues, set for each mode, so they part for every eye and none reads as a state: in light the gold and the rose at 3:1 on the base, a surface, a raised face and a well, the first a step further, the indigo and the teal two, and the flame three, a deep brick; in dark the gold and the rose at 3:1, the first a step further, the indigo and the flame two, the flame a pale peach, and the teal three, near-white. A device that changes mode changes the flame and the teal the most. As normal vision, a deuteranope and a protanope see them, in every mood and mode: each kind stands 1.3:1 from pos, neg and warn, or 12 apart in CIEDE2000 where it shares a state's lightness; two kinds stand 1.3:1 apart, or 18 apart where they come within that, the larger gap because a dot or a ring is small; and one kind at most stands 7:1 or more from the grounds, where a mark reads as the ink.",
      "Never write a kind's colour, never put a kind on text or on a fill but a stretch of a year's nights, and draw no rule or border in it but the ring.",
      "One exception, the owner's A11 for Salt Desk (his answer to the Desk's plan of 22 Nov 2026; that it covers the legend as the chart draws it is the moderator's reading of 25 Nov 2026): a chart the app draws with one line a thing, the Desk's Next 30 days with one line a book, draws each line in the thing's kind (`--amb-kind-1` to `--amb-kind-6`, by the same order as its chips), and the swatch beside that line's name in its legend in the same kind, the name in the ink. No other series takes a kind, and no legend but that one and a year's key: Ambient's own charts do not take one yet, and the builder refuses a kind on a chart. A year of nights is a listing and no chart.",
    ],
    gives: "The app's own list of things, in its order, and for each its name and what its thumb holds.",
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
      "The direct children of `.amb-screen` are only: `.amb-hero`, `.amb-stack`, `.amb-list`, `.amb-tiles`, `.amb-form`, `.amb-split`, `.amb-blurb`, `.amb-more`, `.amb-drawer`, `.amb-section` and `.amb-place` (an app's places, below; a place holds what a screen holds). Put anything else (a plate, a notice, a card, a code frame, a segment, a drop zone) inside an `.amb-stack`.",
      "Add `amb-screen--docked` whenever there is a dock, so the last row clears it.",
      "The app bar has two ends. A single control sits opposite an empty `<span></span>`. Only `.amb-circle` buttons, an `.amb-chip amb-chip--glass` and one call (see BarCall) go in it.",
      "The app bar's circles, the tab bar and the mini bar are clear glass: what scrolls under them shows through. The classes do it. Never add a ground, a border or a colour to them: their glyphs and words are the ink, and the current tab alone takes the accent.",
      "The tab bar holds two to five `.amb-tab`, six at most in a working shell (`amb-shell--work`), each one icon and a `<span>` label of ten letters or fewer. The current tab has `aria-current=\"page\"`.",
      "The mini bar shows one thing in progress, with one control. Hide it with the `hidden` attribute while nothing is in progress: a record's foot then sits on the tab bar and the screen keeps no room for it, in its padding or its bleed (`--amb-bleed`), as with no mini bar; only `hidden` is read. The save bar (`.amb-savebar`) holds a status line and one `.amb-pill amb-pill--sm`. Where the app's places must stay in reach, it stands over the tab bar, straight before it in the dock (`<div class=\"amb-dock\"><div class=\"amb-savebar\">...</div><nav class=\"amb-tabbar\">`): on a phone a peek over the tab bar, and from 960px, where the tab bar is the rail, at the screen's foot beside the rail; the screen keeps its room clear. In a shell with a rail it always stands so; elsewhere it may replace the tab bar instead. Hide it with the `hidden` attribute while there is nothing to save: the screen then keeps no room for it, and a record may have its foot again. Only `hidden` is read: a bar hidden by a class or by `display: none` still keeps its room. Or leave the bar out of the dock until there is something to save. While it shows, saving is the screen's one main action, so no record on it has a foot. The builder checks the page as written: when the app shows the bar, the app hides the foot and the mini bar in the same step, and puts them back when it hides the bar.",
      "For a laptop add `amb-shell--rail` to the shell and lay the screen out with `.amb-split`: from 960px the dock stands up as a side rail and two columns sit side by side. With `amb-split amb-split--panes` the two columns scroll apart and the screen holds still (see Foot). Never write a media query: the shell answers to its own width.",
      "For an app that stands in one page width on a laptop, add `amb-shell--page` to the shell: from 1080px the app bar's two ends, the hero's words, the splits, the panes and the rail are held to one box at most 1376px wide (`--amb-page-max`), centred, with at least 18px of ground either side (`--amb-page-gutter`), while the ground and the mesh run the whole width. Every app with the class stands in the same box at every width; narrower than 1080px nothing changes. The box is the outer bound: a column keeps its own measure inside it, so a screen that must fill the box (a wide table) uses a part that fills, such as `amb-wrap--wide`.",
      "For an app whose work needs a laptop's height, add `amb-shell--work` to the shell: from 960px its compact hero is a bar on the page's own ground, exactly as wide as the content under it and closed by a hairline (the title first in the ink, its line beside it, then at the end its `amb-hero__time`, which says a time or a state in every place, and an `amb-cluster` of its actions, before the app bar's circles; from 960px to 1200px the line takes a row of its own under the title), the mesh is only a strip along the screen's top edge, its rail runs to the screen's foot, and its panes give the queue up to 440px. Give every place's hero the same time line and cluster, so the bar reads the same in each. The segment that chooses a place's part takes `amb-segment--tabs` there (see Segment). A stack that stands before a split of panes (a notice, filters, the tabs) takes the panes' own edges there, so the app writes no rule to line them up. There is no foot in the tab bar (`amb-tabbar__foot` was removed in 0.7.20). Narrower than 960px nothing changes.",
      "An app of several places in one screen gives each place `<div class=\"amb-place\">` straight in the screen, after its hero, every one but the place shown `hidden`. A place draws no box: what it holds is laid out as the screen's own, so a split of panes in the place shown fills the screen as it would standing in the screen itself.",
      "A place may hold places, its parts, three deep at most (screen, place, part, part of it): `<main class=\"amb-screen\"><div class=\"amb-place\" id=\"orders\"><div class=\"amb-place\" id=\"orders-body\"><div class=\"amb-place\" id=\"orders-list\" hidden>…</div><div class=\"amb-split amb-split--panes\" id=\"orders-open\">…</div></div></div><div class=\"amb-place\" id=\"shop\" hidden>…</div></main>`. One part is shown at each step and every other one carries `hidden`. A split may stand among a place's parts as one of them, `hidden` while another shows; it is never a place itself. A place's head and its lead (PlaceHead), then filters or a notice, stand straight before the split, in its own place; a place's own segment, the one that chooses which of its parts shows, stands straight before its child places, one only (`<div class=\"amb-place\" id=\"orders\"><div class=\"amb-segment\" role=\"group\" aria-label=\"Orders\">…</div><div class=\"amb-place\" id=\"orders-body\">…</div></div>`); otherwise before a place stand only a hero or hidden places; after it, only hidden places. While every place in the chain and the split are shown, the panes take the screen; a hidden one anywhere leaves the screen scrolling as one. The example shows the record open: to show the list instead, flip `hidden` between `orders-list` and the split.",
      "A work screen (a docked screen in a shell with an app bar) has one look, by the owner's answers of 16 Nov 2026, and the app writes none of it: no pane, task, settings group, verdict, tile or plate casts a drop shadow, each keeping its hairline, and from 960px nor do the rail and the save bar beside it, which keep their rim and top highlight; a strip of tiles, a bank card and a code's field cast none either (the field keeps a hairline); only what floats over the page (a sheet, a menu, a toast, and the dock and save bar on a phone) keeps its shadow, and beside the rail the save bar parts from the page by its rim, highlight and glass; panes, and the screen's own blocks, stand 14px apart (`--amb-pane-gap`). The look stops at a framed shell inside the screen. What scrolls runs under the app bar: once the hero has passed under the bar, or with no hero once the screen or a pane under the bar has moved, ambient.js marks the shell `data-amb-moved` and what scrolls is drawn only from the bar's middle down, the bar's cap; a control the keyboard takes to rests under the bar. A work screen with no hero opens a bar and 20px down, and in panes standing first each pane does (with filters or a notice before the split, the screen opens and the panes add nothing). From 960px, in panes at least 640px tall, a pane's outer side carries `--amb-pane-room` (20px) in place of the stack's own 16px inset: the queue's first card stands 20px from the rail, on the column's edge, and the record's card on the column's right edge, never nearer the screen's edge than 20px; the inner sides keep 16px. The save bar beside the rail stands on that edge, and the app bar's ends stand on the card edges: its first item over the queue's card, its last circle over the record's. Phones, screens without panes and documents keep the 16px inset. Every rail, app bar or not, stands 24px above the screen's foot (`--amb-rail-foot`) and 20px from its column (`--amb-rail-gap`). Documents, dashboards, decks and papers keep their look.",
      "An app says which build it is on its screen: `<main class=\"amb-screen amb-screen--docked\" data-amb-version=\"v2.0.0\">`, a `v` and three figures (major, minor, fix). The stylesheet draws it small at the screen's foot, on the right, in the room the screen already keeps there, so nothing moves and no element is added. Put it on every screen the app has, and write the version nowhere else. A mock-up, a report or a deck has none.",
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
      cut(frameBody(frames, "Money QR: a code").body, HERO),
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
      "A glyph, a circle and a chip in a hero are clear glass with a lit rim, by their classes alone.",
    ],
    gives: "The title, one line under it, and the screen's one main action if it has one.",
  },
  {
    name: "Pill", group: "Actions", part: "Pill and circle", height: 320, subtitle: "the one solid action, and glass circles",
    rules: [
      "`.amb-pill` is the main action: one per screen. Its label is a verb (`Unlock`, `Add statement`, `Show code`).",
      "A filled pill is the mood's own accent since 0.7.19 (no colour is chosen for it per page), so `amb-pill` alone is the action that commits (Unlock, Save) and `amb-pill--accent` says the same and is kept for older pages. `amb-pill--danger` is the one that commits and cannot be taken back (Cancel order, Discard), beside a quiet pill that keeps things as they are. `amb-pill--quiet` is a second choice beside or under it. `amb-pill--sm` is for bars, rows and tight places. `amb-pill--block` runs the full width in a form or a sheet.",
      "An icon in a pill is `amb-icon amb-icon--sm` and comes before the label.",
      "`.amb-circle` is a glass button holding one icon: clear glass with a lit rim on the mesh and in the app bar, frosted anywhere else, by where it stands. It always has an `aria-label`. `amb-circle--lg` (48px) is used only beside a pill in an `.amb-cluster`. `amb-circle--plain` (no glass) is used inside rows, sheets and the mini bar.",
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
      "On the mesh and in the app bar a chip is `amb-chip--glass`. `<span class=\"amb-chip__dot\"></span>` first inside it marks something live. On any chip the dot takes the chip's tone: the ink on a plain chip, the colour of a gain, a warning or a loss on a toned one, the kind's hue on a kind; on a plain glass chip, the colour of a gain.",
      "A chip does nothing when tapped. A choice is a Segment; an action is a Pill; an action in the app bar is a call (see BarCall).",
    ],
    gives: "Two or three words.",
  },
  {
    name: "Segment", group: "Actions", part: "Segment", height: 110, subtitle: "one choice of a few",
    rules: [
      "Two to four choices that swap what the screen shows. More than four is a list, except a place's parts in its head, which take `amb-segment--slide` (see PlaceHead).",
      "The group is `<div class=\"amb-segment\" role=\"group\" aria-label=\"…\">`. Each choice is a `<button type=\"button\" class=\"amb-segment__opt\" aria-pressed=\"true|false\">`. Exactly one is `true`.",
      "The script presses the tapped choice and releases the others, then fires `amb:change` on it (`event.detail.value` is the button's `value`). Listen for that; do not toggle `aria-pressed` yourself.",
      "`data-amb-mood=\"dusk\"` on a choice also takes the shell to that mood. Money QR's rails: QR is `lagoon`, Transfer is `dusk`, JomPAY is `flare`.",
      "A count goes in `<span class=\"amb-segment__count\">` after the label.",
      "In a working shell (`amb-shell--work`), the segment that chooses which part of a place shows takes `amb-segment--tabs`: from 960px it is drawn as text tabs on one line across the content's width over a hairline, the pressed one underlined in the accent, a dimmed one still dimmed; narrower, and in any other shell, it is the segment as ever. The markup and `aria-pressed` are unchanged, and up to six parts may stand in it, since on a phone it may also carry `amb-segment--wrap`. Never give filters the class: filters stay pills, so the two never look alike.",
      "A kind chip may stand in a choice, after its words and its count: it keeps its own ground and the ink on it, so it reads on the pressed choice too, and steps back with a dimmed one. The builder does not check where it stands.",
    ],
    gives: "The choices, which one is pressed, and what each one shows.",
  },
  {
    name: "PlaceHead", group: "Actions", part: "Place head", height: 200, subtitle: "the parts, then the status, under every place's title",
    rules: [
      "Every place of an app opens the same way: `<header class=\"amb-hero amb-hero--compact amb-hero--title amb-mesh\">` holding only `<h1 class=\"amb-hero__title\">`, then `<div class=\"amb-head\">`, then the place's headline as `<p class=\"amb-lead\">`, then its first block. Nothing stands between the title and the head.",
      "The head holds, in this order, the place's parts as a Segment and its status as `<div class=\"amb-status\">`. Both rows are one height on every place; a place with one view leaves the segment out and its status stands first. In a working shell (`amb-shell--work`) from 960px the status stands in the bar's row instead, at its end beside the title, and the head below is the parts alone: the markup does not change.",
      "The segment takes `amb-segment--slide` whenever a place may have more parts than fit: it stays on one row and slides sideways inside itself, the pressed part kept in view, and the one the keyboard is on. It and a wide table's own frame (`WideTable`) are the only things in the system that scroll sideways. In a working shell it may also take `amb-segment--tabs`.",
      "The status is the same on every place, a dot and a word each, never a chip: `<span class=\"amb-status__live\"><span class=\"amb-chip__dot\"></span>Live</span>` (`amb-status__live--off` and Offline when it is not), `<span class=\"amb-status__time\">14:20</span>`, the state as `<button type=\"button\" class=\"amb-status__state amb-status__state--pos\"><span class=\"amb-chip__dot\"></span><span class=\"amb-status__label\">Open<span class=\"amb-status__word\"> to 22:00</span></span></button>` (a `span` where it does not act; `--warn` for paused, none for closed), a flag such as `<span class=\"amb-status__flag\" title=\"Supply tight\"><span class=\"amb-chip__dot\"></span><span class=\"amb-status__word\">Supply tight</span></span>`, then `<div class=\"amb-status__end\">` with the place's indicators and its one action as quiet pills. Where no time is shown (a customer's app), a line such as who is signed in is `amb-status__text`, after the state and when it next changes and before the end. What does not apply on a place is said, never left out. Only that text and the state's label give way, each ending in an ellipsis: beside a state the text gives way first and whole, so a state of one word (Open, Closed) is never cut while the text has room to give. A long label (a date and a version, as `24 Nov 2026 · updated 08:12 · v1565`) keeps its first words in the label and puts its tail in `<span class=\"amb-status__word\">`, so the row drops the tail whole before the label is cut at 7rem, which can end in the middle of a word.",
      "An indicator is a quiet pill: a tick or a count and its word. One that opens its view in this place carries `aria-pressed`, pressed while that view is open; one that takes the reader to another place (such as Now and Waiting) is a plain button or link and carries no `aria-pressed`. A word the row can do without goes in `amb-status__word`, which is not drawn under 480px: when the state next changes, a flag's word, and an indicator's once it shows its tick or count. Live always says itself. A pill whose word may go keeps an `aria-label`.",
      "Never put a filter in a head. A filter is a Filter, at the head of the list it narrows.",
      "A place that holds a split of panes (see Foot) keeps the same order: hero, head, lead, then the split, with only filters or a notice for both panes between the lead and the split. The head and the lead stand once each and in that order, straight after the hero (in a screen of places, the hero is the screen's and the head and lead are the place's own); the panes fill the room under them. The builder refuses a lead before the head, a second head or lead, a head or lead after filters or a notice, and a head with no hero before it.",
      "An end of four or five controls (what waits, a way to another app, the bell, the key) is a StatusEnd.",
    ],
    gives: "The place's parts and which is open, whether it is live, the time, its state, and its indicators.",
  },
  {
    name: "StatusEnd", group: "Actions", part: "Status end of five", height: 220, subtitle: "up to five controls at the end of the status, each named where the eye lands",
    rules: [
      "The end of a place's status holds up to five controls, the same on every place: its indicators and one link to another app as quiet pills, then up to two plain circles, the bell and the key (the owner's answers of 23 Nov 2026). It is `<div class=\"amb-status__end\">`, last in the status (the status is the group; the end takes no name of its own). Read PlaceHead first: the head, the status before the end, and the line under the head (`amb-lead`) are its.",
      "Each pill is its glyph, its word and its count, and its `aria-label` says the word and the count: `<button type=\"button\" class=\"amb-pill amb-pill--quiet\" aria-label=\"Waiting, 3\"><svg class=\"amb-icon amb-icon--sm\" aria-hidden=\"true\"><use href=\"#amb-inbox\"/></svg><span class=\"amb-status__word\">Waiting</span><span class=\"amb-segment__count\">3</span></button>`. The glyphs: `clock` for Now, `inbox` for Waiting, `check` for Approve; one glyph for one job, never the same glyph on two pills. A pill that shows a state and opens its view carries `aria-pressed`, as an indicator does.",
      "A way to another app is a link: `<a class=\"amb-pill amb-pill--quiet\" href=\"/accounts/approve\" aria-label=\"Approve, 12, in Accounts\">`, its glyph, `<span class=\"amb-status__word\">Approve</span>` and its count. It takes the app's address, a path where the app shares this origin (`/accounts/approve`) or its whole address where it does not (`https://accounts.example.com/approve`), its name starts with what the eye reads on it and then says which app it opens, and it opens where it is, never with `target`.",
      "The circles come last: `<button type=\"button\" class=\"amb-circle amb-circle--plain\" aria-label=\"Alerts, this device\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-bell\"/></svg></button>`, which takes `data-amb-open` with its sheet's id, then the key's, `aria-label=\"Names and IDs\"` with the `key` glyph.",
      "Nothing to write for its layout: `ambient.js` reads what is drawn and marks the status (`data-amb-fit`), the fewest steps that fit: each is taken only where the row without it does not fit, and given back (the last taken first) as soon as it does, so the state's own word is drawn wherever the row holds it beside the end's words (the end's words are kept before it). The state's label ends in an ellipsis before any step. In a place's head (under 960px): 1. the end takes a line of its own under Live, the time and the state, and the head's two rows keep their own heights; 2. the pills' words go, each pill its glyph beside its count, its `aria-label` saying the rest; 3. the state's own word goes (when it next changes: `Open` stays, ` to 22:00` goes); 4. the flag's word goes, its dot staying. In a working shell's bar row (960px and over), always one line, the steps in this order: 1. the state's own word goes; 2. the pills' words go; 3. a title wider than 12rem ends in an ellipsis; 4. the flag's word goes; 5. a long state label (the Desk's `24 Nov 2026 · updated 08:12 · v1565`) ends in an ellipsis at 7rem, its name still read in full; 6. the status takes the head's row under the bar, as under 960px, where the steps of the head begin again. Step 5 is for the bar's row only; in the head's row the state's label has the line to itself. Put a long label's tail in `amb-status__word` (`24 Nov 2026<span class=\"amb-status__word\"> · updated 08:12 · v1565</span>`): step 1 then drops it whole, and the cut at 7rem, which can land in the middle of a word, is left to a label with no tail to drop. At default text the Desk's six places stay in the bar row from 960px, with that label and counts over 99; step 6 comes with larger text or a long title with counts of four digits. At 960px it comes from 125% text where the state's label is long and has no word to drop (the Desk's), and from 150% where the label is short; at 125% with a long label the status is back in the bar's row from 1180px, at 200% from 1280px. Once in the head's row, it comes back to the bar only when its head is 16px wider than where it left, unless what it holds or the text's size has changed.",
      "The builder refuses an end of more than five controls; anything in it but quiet pills, then plain circles; a pill after a circle, or three circles; words loose in it; a pill whose word may go with no glyph leading it, or whose `aria-label` does not say its word and its count; a count that is not a whole number; and a link with `target`, with no real address, or to another app that its name does not say; on every pill, words or none, an `aria-label` that does not start with what the pill shows.",
    ],
    gives: "What waits and how many, the app the approvals are in and its address, and whether this device's alerts are on.",
  },
  {
    name: "Filter", group: "Actions", part: "Filter", height: 120, subtitle: "a choice that narrows a list, as a pull-down menu",
    rules: [
      "This is how an app narrows a list (the owner's word of 22 Nov 2026); the wrapping Filters stay for a page where every choice must be in sight. Several filters may stand side by side over one list, each saying what it holds: opening one shuts the others. Set together over one list they are filters that combine, in a FilterRow with one Clear.",
      "A filter stands at the head of the list it narrows, never in a place's head: `<div class=\"amb-filter\">` holding a `<button type=\"button\" class=\"amb-pill amb-pill--quiet amb-pill--sm amb-filter__btn\" aria-expanded=\"false\" aria-controls=\"…\">Show <span class=\"amb-filter__value\">All</span><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></button>` and its menu.",
      "The menu is `<div class=\"amb-filter__menu\" id=\"…\" role=\"group\" aria-label=\"Show\" hidden>`. Each choice is `<button type=\"button\" class=\"amb-filter__opt\" value=\"orders\" aria-pressed=\"true|false\">` with the check glyph, `<span class=\"amb-filter__word\">Orders</span>` and `<span class=\"amb-segment__count\">2</span>`. Exactly one is pressed; a choice with nothing behind it is `aria-disabled`.",
      "The script opens and closes the menu, presses a choice and releases the others, fires `amb:change` (its `detail.value` the choice's `value`, its filter `e.target.closest(\".amb-filter\")`), closes the menu and writes the pressed choice's word into the pill. Escape and a tap elsewhere close it. Listen for `amb:change`.",
      "A filter at the end of its row, beside a find field, takes `amb-filter--end`: its menu opens toward the start, so it never leaves the screen.",
      "A filter alone may narrow its list by itself, as a FilterRow does (0.7.57): `<div class=\"amb-filter\" data-amb-narrows=\"lots\">`, each choice with `data-amb-tag` (`\"\"` on All), each line with `data-amb-tags`, and the list's none line last, as the FilterRow page says.",
    ],
    gives: "The choices, how many each one holds, and which is chosen.",
  },
  {
    name: "FilterRow", group: "Actions", part: "Filters that combine", height: 150, subtitle: "several filters of different kinds over one list, and one Clear",
    rules: [
      "Filters that combine narrow one list by several kinds at once, such as its state, its month and its kind (the owner's answer of 22 Nov 2026). `<div class=\"amb-filter-row\" role=\"group\" aria-label=\"Filter the entries\">` stands at the head of the list it narrows and holds two to five filters, each a Filter of a different kind, then one Clear, last: `<button type=\"button\" class=\"amb-pill amb-pill--quiet amb-pill--sm amb-filter-row__clear\" aria-disabled=\"true\">Clear</button>`. One filter alone is a Filter, with no row and no Clear. A find field stands above the row, never in it: Clear puts back the filters, never what was typed.",
      "Each filter is the Filter's own markup, its pill naming its kind and then the choice made: `<div class=\"amb-filter\"><button type=\"button\" class=\"amb-pill amb-pill--quiet amb-pill--sm amb-filter__btn\" aria-expanded=\"false\" aria-controls=\"row-state\">State <span class=\"amb-filter__value\">All</span><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></button>`, then its menu `<div class=\"amb-filter__menu\" id=\"row-state\" role=\"group\" aria-label=\"State\" hidden>`, named with the pill's own word, its choices as the Filter's, each with its own `value` (`value=\"owed\"`; All's may be empty, as Clear's is). Each kind stands once in a row, and each filter's first choice is `All`, which Clear puts back.",
      "Each choice is counted with the other filters as they stand: how many the list would hold were that choice pressed. So every pressed choice holds the same number, the list as it stands, and a choice with nothing behind it is dimmed (`aria-disabled=\"true\"`, its count 0) and never pressed. Write a count from 1,000 with its comma. The app counts again whenever a filter changes.",
      "Clear is `aria-disabled=\"true\"` while every filter stands at All, and `\"false\"` once one is set. ambient.js keeps it so, edges a set filter's pill in the accent, and on Clear presses every filter's All, fires one `amb:change` with `detail.clear` true and says Filters cleared. Listen for `amb:change` on the row: from a choice, `detail.value` is that choice's `value` and `e.target.closest(\".amb-filter\")` its filter; from Clear, `detail.clear` is true.",
      "The row wraps onto a second line when it is full and never slides; Clear keeps the end of the last line. A menu that would leave the screen opens toward its start by itself where the room is there; where neither side holds it, it spans the row.",
      "A row may narrow by itself, with no script of the page's own (0.7.57), over one or more tables and lists at once: a board of steps and the list of what waits. Put `data-amb-narrows=\"steps asks\"` on the row (the `id` of each table and list it narrows, a space between), `data-amb-tag=\"lane-desk\"` on each choice (one word, its kind first so no two kinds share one; All's is `data-amb-tag=\"\"`), and `data-amb-tags=\"lane-desk state-waiting\"` on each line, a table's `<tbody>` `<tr>` or a list's `<li>`: one tag for each filter of the row. A line shows when it holds every pressed tag.",
      "ambient.js then hides the lines the choices leave out, hides a part of the table (its `<tbody>`) left with no line, its group row with it, and shows the none line of a table or list left with nothing.",
      "A table's none line is a part of its own, last: `<tbody data-amb-none hidden><tr class=\"amb-table__none\"><td colspan=\"4\">No step holds these filters.</td></tr></tbody>`. A list's is its last item: `<li class=\"amb-empty\" data-amb-none hidden>Nothing waits under these filters.</li>`. Both read alike, in the second ink at the start of the line.",
      "ambient.js writes each choice's count as what that choice would leave in all of them with the other filters as they stand, and dims one that would leave none, as the page opens, on every choice and on Clear.",
      "Write the page with every line shown and the counts for All, which is what a page with no script shows.",
      "`amb:change` still fires after the lines are narrowed, so an app may listen too.",
      "One table or list is narrowed by one row, one Filter or one Filters: two apart would each show what the other hides.",
      "A table it narrows may also sort itself (SortHead): a sort keeps the hidden lines hidden.",
      "A table it narrows holds no subtotal and no foot: a part narrowed to fewer lines would still show the total of all its lines under the few left, so a total there is the app's to count again.",
      "For a row, a Filter or a Filters that narrows by itself the builder also refuses: an id that no element carries, or that names anything but an `amb-table` or an `amb-list`; `data-amb-narrows` on anything but a row, a Filter or a Filters, or naming nothing; a line with no `data-amb-tags`; a line written `hidden`; the none line written shown; a choice with no `data-amb-tag`, All with a tag, or a choice other than All pressed; a count the lines' tags do not give; a tag no line carries, unless its choice is written dimmed at 0; a line that holds no tag of one filter's choices (it would show under All alone); a table or list named by two narrowing elements; and a table it narrows that holds a subtotal or a foot.",
      "The builder refuses a row with no role or label, one filter or more than five, Clear missing, not last or not the one word, words loose in the row, a pill that names no kind, names the choice first or loses its chevron, two pills of one kind, a menu named apart from its pill, a first choice that is not All, a choice with no value, no tick or no aria-pressed, two choices pressed, a pill naming another choice than the one pressed, a count in words, a zero not dimmed or a dimmed choice that counts, pressed choices that hold different numbers, a Clear outside a row or written disabled, and Clear dimmed or live against what the filters say.",
      "For an app, not a page: an app that draws its lines and chooses for the reader in the same moment (a choice kept from before) sets `aria-pressed` itself, `\"true\"` on the choice and `\"false\"` on the rest of its filter, rather than calling `.click()`: the new lines are read once the app is done, and a choice still counted at 0 until then is dimmed and takes no click.",
    ],
    gives: "The kinds and their choices; each choice's count with the other filters as they stand; the choice pressed in each; for a row that narrows by itself, each choice's tag and each line's tags.",
  },
  {
    name: "Row", group: "Lists", part: "Row", height: 640, subtitle: "thumb, two lines, what trails",
    rules: [
      "Rows stand in `<ul class=\"amb-list\">`. Add `amb-list--ruled` for hairlines, and `amb-list--full` when rows start with a handle.",
      "A row tapped whole is `<li><button type=\"button\" class=\"amb-row\">…</button></li>` and trails one thing, its amount.",
      "A row with controls of its own is `<li class=\"amb-row\">` holding `<button class=\"amb-row__main\">` and the controls in `.amb-row__trail`; its amount then moves into the second line.",
      "The thumb is 56px, holds two letters or one icon, is `aria-hidden=\"true\"`, and carries the `data-mood` of its own kind. `amb-thumb--sm` in a dense list, `amb-thumb--round` for a payee.",
      "A thumb may hold a picture instead: `<span class=\"amb-thumb\" aria-hidden=\"true\"><img src=\"/quay.png\" alt=\"\"></span>`, the `img` its only child. The picture fills the thumb and is cropped to its shape (centred), never stretched, whatever its proportions, in the squircle and in the round thumb.",
      "Where a list's names run past about 20 letters beside a thumb and an amount, or about 40 with no thumb, put `amb-row--long` beside `amb-row` on every row of that list and change nothing else: `<button type=\"button\" class=\"amb-row amb-row--long\">`. The name then has the line to itself, three lines at most, and what trails stands at the end of the line under it, an amount always over its date (`amb-row__trail--stack`). An ordinary row gives the name two lines beside the amount and cuts the rest, and a row is found by its name. It is for a row tapped whole or one that opens nothing: never with `amb-row--meter`, `amb-row__main` or a control at its end.",
      "`.amb-row__title` and `.amb-row__sub` are at most two lines each, three in `amb-row--long`. An `.amb-badge` may lead the second line, with `role=\"img\"` and an `aria-label` in words.",
      "A state in the second line is a word in `amb-neg` or `amb-pos`, then a comma: `<span class=\"amb-neg\">Overdue</span>, due 04 Nov 2026`. Never a chip inside a row.",
      "A row that measures something is `amb-row amb-row--meter`, with `<progress class=\"amb-meter\">` as its last child and an `aria-label` that says the measure in words.",
      "A meter row may stand with no thumb, where the thing already shows its own mark (a Bill's `Collected` and `Paid` under an order that carries its product coin): `<li class=\"amb-row amb-row--meter\"><span class=\"amb-row__text\"><span class=\"amb-row__title\">Collected</span></span><span class=\"amb-row__trail\"><span class=\"amb-row__amount\">1 of 2 units</span></span><progress class=\"amb-meter amb-meter--goods\" max=\"2\" value=\"1\" aria-label=\"1 of 2 units collected\"></progress></li>`. Its label then starts at the list's edge, its hairline from the row's own edge, and the meter runs the row's whole width. A thumb, when there is one, is the row's first child and the meter is its last; the builder refuses a meter row with no meter or more than one, a meter that is not last, and a thumb that is not first.",
      "A meter draws the same measure its words give: a row that says `24% of October` has `max=\"100\" value=\"24\"`. Shares of one whole (spending by category) are a list of meter rows, largest first and `Everything else` last, or, for two to four pieces, a ShareBar.",
      "A value to copy is shown before it is copied: put it in a Plate under the list, not behind an icon in a row.",
      "A row that is off carries `is-off` and says why in its second line (`Under maintenance`, `Suspended`).",
      "While loading, show `.amb-skeleton` rows with `aria-hidden=\"true\"`. When there is nothing, show one `<p class=\"amb-empty\">` sentence.",
    ],
    gives: "The name, the second line, the amount, the mood of the row's kind, and what a tap opens.",
  },
  {
    name: "LeadScreen", group: "Lists", part: "Lead screen", height: 820, subtitle: "one title, one figure, one action, then plain lists",
    rules: [
      "Use it for a screen a person opens many times a day: it leads with ONE thing. The title, the one figure the screen is about, one main action, then lists. Anything else is a row to tap, one step deeper.",
      "The screen opens with `<header class=\"amb-hero amb-hero--lead amb-mesh\"><p class=\"amb-hero__kicker\">Open until 17:00</p><h1 class=\"amb-hero__title\">Needs you</h1></header>`: the title large and at the start, under one line that says the state in words (at most 40 letters, words alone; leave it out when there is nothing to say). Nothing else stands in this hero.",
      "The kicker may end in ONE control, the state that opens where it is set: `<p class=\"amb-hero__kicker\">Live, 14:20 <button type=\"button\" class=\"amb-hero__act\">Open to 17:00</button></p>`. A `<button type=\"button\">` of that one class, words alone, last in the kicker, once; the kicker with it is still 40 letters at most. It is underlined in the ink and its tap is 44px without making the hero taller. In a working shell from 960px the kicker is not drawn (the bar's status says the state there), so whatever it opens must also be reachable from the status. It stops short of the one or two circles at the app bar's end and goes on under itself; beside a call (see BarCall) keep it short, since a call is wider and can cover its end. Where the bar starts with a way back, do not use this hero: on a phone held upright the circle covers the first words of the kicker, or of the title where there is no kicker. Use `amb-hero amb-hero--compact amb-mesh`, whose title stands under the circles, whatever its length.",
      "Then the lede: `<div class=\"amb-lede\"><p class=\"amb-lede__label\">To pay now</p><p class=\"amb-lede__figure\">MYR 152.00</p><p class=\"amb-lede__line\">1 bill is due.</p><p class=\"amb-lede__acts\"><button type=\"button\" class=\"amb-pill\">Pay Harbour Mart</button><button type=\"button\" class=\"amb-pill amb-pill--quiet\">Approve</button></p></div>`. Label, figure, then at most one line and at most one row of actions, in that order.",
      "The label may be left out where the line carries on from the figure as one sentence (`MYR 152.00`, then `to pay now. 1 bill is due.`): figure, then line. In a working shell (`amb-shell--work`) the lead hero is also the compact title hero, all three classes together, `amb-hero amb-hero--compact amb-hero--title amb-hero--lead amb-mesh`: it leads under 960px and stands in the bar's row from there.",
      "A screen has one lede, straight after the hero, or after the segment that chooses the place's part, on the screen's own ground: never in a hero, a card or a tile. Its figure is one figure of 14 characters at most (`MYR 152,000.00`), alone but for a unit in `amb-unit`; what it is goes in the label. The line is 120 letters at most.",
      "The actions of a lede as above are one or two pills of the full size: the first is the way forward and is filled, the second is quiet. Never two filled, never a small, a danger, a block or an accent pill here. A link is written with its `href`, and the main action is never `disabled`.",
      "Where the action should share the figure's row, so that the list under it starts higher, the words take a box of their own: `<div class=\"amb-lede amb-lede--beside\"><div class=\"amb-lede__say\"><p class=\"amb-lede__figure\">850</p><p class=\"amb-lede__line\">waits on you across 5 orders.</p></div><div class=\"amb-lede__acts\"><button type=\"button\" class=\"amb-pill amb-pill--quiet amb-pill--sm\">New</button></div></div>`. Figure, then at most one line, no label; then one or two small pills (`amb-pill--sm`), the second always quiet. In a shell under 360px the actions go under the words by themselves.",
      "Each frame above is a screen of its own: copy one. Two or more stand in one `.amb-board`, each title an `<h2>` (see Board).",
      "Lists under it stand on a card: `<h2 class=\"amb-section amb-section--quiet\">To do</h2><ul class=\"amb-list amb-list--card\">` of rows. The quiet head is small and in sentence case, and names the list straight after it. Never a card inside a card, never `amb-list--ruled`, `amb-list--keyed` or `amb-list--full` as well, never empty, and never in a pane, a sheet or a plate: their ground is the card's own colour, so use a plain or ruled list there.",
      "A row that opens something ends in the open mark, once, last: `<svg class=\"amb-icon amb-row__more\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg>`, in the row's trail after its amount where it has one, else as the row's own last child. A row that opens nothing has no mark; a row built as a main button beside its own action takes none either. In a shell under 20rem the trail drops under the text and the mark ends that line.",
      "Glass is for what floats over the content (the dock's tab bar, a sheet), never for a list or the lede.",
    ],
    gives: "What the screen is, its state in a few words, the one figure and what it measures, the main action, and each thing that waits with what a tap opens.",
  },
  {
    name: "Pace", group: "Lists", part: "Pace", height: 520, subtitle: "two lanes on one scale, goods and money",
    rules: [
      "Use it for a row that runs at two paces, drawn from the first movement until both are complete; the host row's label says both in words. It is two slim lanes on one fixed scale: goods handed over on top, money paid beneath.",
      "It stands in the row's `.amb-row__text`, straight after `.amb-row__sub`, as its last child: `<span class=\"amb-pace\" aria-hidden=\"true\"><progress class=\"amb-meter amb-pace__lane\" max=\"5\" value=\"2.5\"></progress><progress class=\"amb-meter amb-pace__lane amb-pace__lane--paid\" max=\"450\" value=\"225\"></progress></span>`.",
      "The lanes are for the eye alone, so the span is `aria-hidden=\"true\"` and the lanes carry no `aria-label`: the row's own second line says both paces in words (`2.5 of 5 t handed over, MYR 225.00 of MYR 450.00 paid`).",
      "`max` is the whole and `value` the figure, in the data's own units. The goods lane is always first (the second ink), the paid lane second, with `amb-pace__lane--paid` (the positive colour). The two are told apart by their place and their shade, and in forced colours by the paid lane's dashed edge.",
      "It is six rem (96px) long whatever the row's width or what trails it (less only where its row's text is narrower than that), so every row's lanes compare; it is the longest length that a 358px row on a phone keeps whole beside a five-figure amount and a 44px pill that says `Received`. Never give it a width of your own.",
      "Draw it from the first movement until both are complete. A row whose goods and money are both complete, or both not begun, has nothing to compare and carries none (goods all handed over and nothing paid yet is drawn). A row has one pace, and never a pace beside an `amb-row--meter`'s meter.",
      "Where each pace has a row and a label of its own (an order card's `Collected` and `Paid`), the row is an `amb-row amb-row--meter` and its meter takes the same fill by a modifier: `<progress class=\"amb-meter amb-meter--goods\" max=\"5\" value=\"2.5\" aria-label=\"2.5 of 5 t collected\"></progress>` or `amb-meter--paid` for the money. One modifier to a meter, only on a meter that is the child of an `amb-row--meter`, never on a pace's lane (a lane's fill is set by its place).",
    ],
    gives: "Both lanes' whole and figure, and the row's words that say the same.",
  },
  {
    name: "Table", group: "Lists", part: "Table", height: 250, subtitle: "figures in columns, stacked when narrow",
    rules: [
      "Use `<table class=\"amb-table amb-table--stack\">` for dated lines and figures that are compared down a column. For anything a person taps, use rows.",
      "Every `<td>` carries `data-label` with its column's heading, word for word: when there is no room the table becomes a stack of labelled lines and reads that attribute.",
      "A column of numbers has `class=\"is-num\"` on its `<th>` and every `<td>`. A column of words after a column of numbers (a `What it is` after the amounts) is a column of words: it drops `is-num`, and the table itself keeps it 16px from the figure's right edge, in the head and in every line, so write no padding of your own (a stacked table has no gap to keep). A gain adds `amb-pos` and keeps its plus sign. A cell's word that says take care (`Late`, `Near the limit`) is `amb-warn` on its `<td>`, and the word is there for the colour to agree with.",
      "A table stacks where there is no room and never scrolls sideways, and never sits in a scrolling box, with one exception: five columns or more that must stay as columns at every width (a price board, a lot table, a statement of figures in column groups) are a WideTable, in a frame of its own. A table that is merely too wide for a phone stacks. In a sheet it stacks by the sheet's own width, as it does on a phone.",
      "A figure keeps to one line in every table, a total in the foot too, with its code where a cell writes one (`RM 123,456.00`): where the columns run short the words beside it give way, and its second line (`<span class=\"amb-table__sub\">`) still wraps under it. A stacking table that stands in a narrow column of a wide page (a pane, half a page) goes in a room, `<div class=\"amb-room\">` holding the table alone, so it stacks by the column's own width; without one it stacks only by the screen's, and its figures run past the column.",
      "A code that opens its record (an order's, an account's) is `<button type=\"button\" class=\"amb-ref\">` in its cell: its line is 44px tall or more, its words level with the line's, and where the table stacks it has its 44px in its own line. Write no padding of your own.",
      "A table of ten lines or more, read down a column against its head while the page scrolls (a ledger, a client list), keeps that head in view: it is a LongTable, `amb-table--long` beside `amb-table`. A wide table pins its own head in its own frame (WideTable), so it never takes `amb-table--long`.",
      "A head that needs a line to be understood explains itself (ExplainHead), never with `title`, which only a hover shows.",
      "A column a reader may want in another order has a head that sorts (SortHead): its word is a button, and the app puts the lines in order when ambient.js says so.",
      "A line's name may carry one second line under it, in words, the last thing in its heading: `<th scope=\"row\">12 Nov 2026<span class=\"amb-table__sub\">Harbour Salt Co, RM 38.00 a unit</span></th>`. It reads quieter than the name by itself; a figure alone is a column of its own.",
      "Every column's head says what the column holds. A column of controls (a Landed button on each line) takes words for a screen reader alone, never an empty head: `<th scope=\"col\"><span class=\"amb-vh\">Actions</span></th>`.",
    ],
    gives: "The headings and the lines; amounts already formatted.",
  },
  {
    name: "ExplainHead", group: "Lists", part: "Head that explains", height: 300, subtitle: "a column's head that shows its line on a tap or a key",
    rules: [
      "A column's head that needs a line to be understood (what Cover counts, what Out holds) explains itself: its word is a button that shows the line under it on a tap, a click or the focus a key brings, never on a hover alone. A `title` on a head is refused, since a phone and a key never reach it.",
      "The head is `<th scope=\"col\">` holding only `<span class=\"amb-explain\"><button type=\"button\" class=\"amb-explain__btn\" aria-expanded=\"false\" aria-controls=\"explain-cover\" aria-describedby=\"explain-cover\">Cover<svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-info\"/></svg></button><span class=\"amb-explain__line\" id=\"explain-cover\" aria-hidden=\"true\" hidden>How many days the inventory lasts at the last fortnight's rate.</span></span>`. A column of figures adds `class=\"is-num\"` to the `<th>`, as always.",
      "A head does one job: one that explains itself never also sorts (SortHead), and the builder refuses a head that does both.",
      "It stands only in a stacking table, `<table class=\"amb-table amb-table--stack\">`, and every cell in its column carries `data-label` with the head's word, word for word; or in a WideTable or a LongTable that does not stack, whose cells carry no `data-label` (a LongTable that also stacks labels its cells like any stacking table). On a phone the stacking table keeps its explained heads in sight as a key over its lines (the other heads stay for a screen reader alone), and each line opens across the key.",
      "The line is one sentence of three to twenty-four plain words, opening with a capital and ending with a full stop, that says what the column holds. Each line has an id of its own, nothing else on the page holds, and is `aria-hidden=\"true\"`: a reader hears it as the button's description, and the column's cells keep the head's word alone. Never on a slide or a paper, which cannot be tapped: there the line goes in the table's basis.",
      "ambient.js opens and shuts it. A second tap, Escape, a tap elsewhere and the focus leaving shut it; one line is open at a time, and a line that would leave the screen turns to its other side. In a WideTable the line stays inside the frame: a head under the pinned column or past the frame's end is scrolled clear first. In a LongTable, whose head is kept in view, a line never spans the row: one that fits neither side narrows to 11rem and takes the side with the room. There is nothing to listen for.",
      "The builder refuses a `title` on a head or anything in it; a head that explains outside a column's head of a stacking, a wide or a long table, or with words beside it; one on a slide or a paper; a head without its line, or its line shown as the page loads; a button that opens or is described by another line, or is open as the page loads; a button without its word and then the info glyph, last; two lines with one id; a line that is not one plain sentence of three to twenty-four words, or not `aria-hidden`; a button or a line outside its head, a button that carries `aria-label` or `data-amb-open`, an id another element holds; and a cell labelled apart from its head.",
    ],
    gives: "Each column's word and, for each that needs one, its line of explanation.",
  },
  {
    name: "SortHead", group: "Lists", part: "Head that sorts", height: 340, subtitle: "a column's head that puts the lines in order on a tap or a key",
    rules: [
      "A column a reader may want in another order (which lot is dearest, which is first) has a head that sorts: its word is a button. A tap, a click, Enter or Space sorts the table by that column, ascending first (a column of figures that matter most when large says `data-amb-sort-first=\"descending\"`), and each tap after that turns it. Use it on a table of three lines or more. It is not a filter (Filters narrows a list), and it is never on a slide or a paper, which cannot be tapped.",
      "The head the rows are sorted by is `<th scope=\"col\" aria-sort=\"ascending\"><button type=\"button\" class=\"amb-sort\" data-amb-sort=\"lot\">Lot<svg class=\"amb-icon amb-sort__mark\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></button></th>`. Every other sortable head is the same with no `aria-sort` at all: never `aria-sort=\"none\"`, and never on more than one head. A column of figures adds `class=\"is-num\"` to the `<th>`, as always. The chevron is the mark and stands last in the button, and the head holds nothing but the button.",
      "`data-amb-sort` is the head's own key, a word nothing else in the table uses (`lot`, `held`, `price`). The app reads it from the event to know which column was meant.",
      "It stands in an `amb-table`: a stacking table (every cell of its column carries `data-label` with the head's word, word for word), a plain one, a WideTable or a LongTable. On a phone a stacking table keeps its sortable heads in sight as a key over its lines, each a 44px button, and its other heads stay for a screen reader alone.",
      "The mark says the order, so write none of your own and no word like \"sorted\": a sorted head's chevron points up for ascending and down for descending, in the ink with its word, and an unsorted head shows a quiet pair of chevrons so the reader knows it sorts. The page's `aria-sort` draws all of it.",
      "ambient.js sets `aria-sort` on the head tapped (ascending, then descending, then back), takes it off every other head of that table, fires `amb:sort` on the table (it bubbles; `event.detail.key` is the key and `event.detail.order` is `ascending` or `descending`) and says \"Sorted by Lot, ascending\" to a screen reader. It never moves a row: the app does. Listen once for the whole page. Here is a listener that sorts the rows in place: a cell holding a `<time datetime>` by its date, cells that are wholly numbers (a `%` after one included) by number, and the rest by word with the digits in a word taken as numbers (so `A3` stands before `A12`): `document.addEventListener(\"amb:sort\", function (e) { var th = e.target.querySelector('[data-amb-sort=\"' + e.detail.key + '\"]').closest(\"th\"), at = Array.prototype.indexOf.call(th.parentNode.children, th), body = e.target.tBodies[0], key = function (c) { var t = c.querySelector(\"time[datetime]\"); return t ? t.getAttribute(\"datetime\") : c.textContent.trim(); }, num = function (s) { return /^[+-]?[\\d,]*\\.?\\d+%?$/.test(s) ? parseFloat(s.replace(/,/g, \"\")) : NaN; }; Array.prototype.slice.call(body.rows).sort(function (a, b) { var x = key(a.children[at]), y = key(b.children[at]), d = isNaN(num(x)) || isNaN(num(y)) ? x.localeCompare(y, undefined, { numeric: true }) : num(x) - num(y); return e.detail.order === \"ascending\" ? d : -d; }).forEach(function (r) { body.appendChild(r); }); });` A date in a column that sorts is written `<td><time datetime=\"2026-11-02\">02 Nov 2026</time></td>`, so its line sorts by the day and not by the words. For this listener a figure in a column that sorts is written bare, its unit in the head (`Paid, MYR`), with no word beside it; a `%` may follow it (a table that sorts itself, below, reads a figure written with its code, `RM 1,250.00`, too). An app that holds its lines as data sorts the data and draws the `<tbody>` again; it leaves the `<thead>` alone, since ambient.js has set it. In an app the listener is in the app's own script file, never inline; a page made with the builder (a mock-up) may carry it in a `<script>` after the shell, and without one its heads show the order but move no line.",
      "A table may sort itself, so the page needs no listener (0.7.57): `<table class=\"amb-table amb-table--stack\" data-amb-sort=\"self\">`. ambient.js then puts the lines in order before `amb:sort` fires, within each `<tbody>`: a group row, a subtotal and a none row stay where they stand, the `<tfoot>` stays put, and a line a filter has hidden moves with the rest and stays hidden. The order is a cell's `data-amb-key` where it has one (`<td data-label=\"Due\" data-amb-key=\"2026-12-01\">Today</td>`, a day written `YYYY-MM-DD`); else, under a head with `class=\"is-num\"`, the figure in its words, so `RM 99,999.00` stands before `RM 999,999.00` and `−RM 250.00` below nought; else a `<time datetime>`; else its words with their digits as numbers (`A3` before `A12`). A key written as a number is compared as one (`data-amb-key=\"-3\"` for three days late stands before `-2`, and `9` before `30`), and a figure may end in a `k` or an `m` (`MYR 1.4m`). A cell with nothing to sort by, or words with no letter or digit (a dash for nothing), goes last. A date in words carries its own day as its key (`<td data-label=\"Day\" data-amb-key=\"2026-11-02\">02 Nov 2026</td>`) or stands in a `<time datetime>`. A listener the page has for other tables leaves this one alone: `if (e.target.getAttribute(\"data-amb-sort\") === \"self\") return;`.",
      "The page that first draws the table puts its lines in the order of the head it marks with `aria-sort`, and marks none where the lines are in no order.",
      "One head does one job: a head that sorts never also explains (ExplainHead). Write what the column holds in the table's basis, or let another head explain. Heads that are not worth sorting stay plain words.",
      "Print draws the word and the sorted mark alone.",
      "The builder refuses: `aria-sort` on more than one head of a table, with any value but `ascending` or `descending` (a `none` included), on a head that has no sort button, or on anything but a column's head; an `amb-sort` outside a `<th scope=\"col\">` in the `<thead>` of an `amb-table`, or with words beside it in its head; one with no `data-amb-sort`, or two heads with one key; a button without its word and then the chevron, last, or with an `aria-label`, or not `type=\"button\"`; a `data-amb-sort-first` that is not `descending`; a head that also explains itself; a table of fewer than three lines whose heads sort; a sortable head on a slide or a paper; a column of dates (`02 Nov 2026`) with a date that is not in a `<time datetime>` (in a table that sorts itself, nor carries that day as its `data-amb-key`); a date in words whose `data-amb-key` is another day; a cell labelled apart from its head, found by its place, each `colspan` before it counted, so a subtotal's figure and the foot's are read under their own head; and, in a table that sorts itself, a column of figures under a head with no `class=\"is-num\"` (its figures would sort as words), and a head of more than one row (the table finds its columns in one head row; a head in two rows is sorted by the app).",
    ],
    gives: "Each sortable column's word and key, which head the rows start sorted by, and the code that sorts the rows when `amb:sort` fires, or `data-amb-sort=\"self\"` on a table that sorts itself (with a key on each cell its words cannot be sorted by).",
  },
  {
    name: "WideTable", group: "Lists", part: "Wide table", height: 420, subtitle: "five columns or more kept as columns, scrolling in a frame of its own",
    rules: [
      "Use it only where the columns must stay columns at every width and there are more of them than a phone holds: a price board, a lot table, a statement of figures in column groups (the owner's A3, extended to Salt Desk's Financials on 24 Nov 2026, \"Yes, extend A3\": the column groups are below). It has five columns or more. A table that fits is a plain Table, and any other that is too wide for a phone stacks (Table). A table that fits its place never scrolls.",
      "The markup is exact: `<div class=\"amb-wide\" role=\"region\" aria-labelledby=\"board-cap\" tabindex=\"0\"><table class=\"amb-table amb-table--wide\"><caption id=\"board-cap\">Lots on the board, in whole units</caption><thead><tr>…</tr></thead><tbody>…</tbody></table></div>`, with an optional `<tfoot>` of totals after the `<tbody>`. The frame holds that one table and nothing else, not even a word. It is a named region (`role=\"region\"`, named by its own table's caption: `aria-labelledby` is the caption's id) and takes the focus (`tabindex=\"0\"`), so a keyboard scrolls it by the arrow keys.",
      "Every line starts with its name as `<th scope=\"row\">`, then its `<td>` cells. A column of figures has `class=\"is-num\"` on its `<th scope=\"col\">` and on every `<td>`, and its unit in the head after a comma (`Floor, MYR`). The name is what stays in sight as the table scrolls, so it says which line it is (`A12 Long grain, 25 unit bags`); it wraps inside a column of 9rem at most. The foot's first cell is `<th scope=\"row\">Total</th>`. A statement's group row (FiguresTable) is the one line that starts with `<th scope=\"rowgroup\">`.",
      "The table never stacks: no `amb-table--stack`, no `data-label`. It never scrolls the page. The frame scrolls both ways inside itself; its first column and its head stay in sight, each on the ground the table stands on, and its corner stands over both. Where the frame meets an end the scroll goes on to the page or the pane, so a thumb is never trapped. Write no style for any of it.",
      "A short table takes its own height. A tall one is as tall as the room the page leaves, less a band of page to scroll by. No scrollbar is drawn.",
      "Stand it on the page's own ground (in a document's section or a screen's stack), in an `amb-pane` or in a sheet, and nowhere else: its pinned cells draw the ground of those three. Never on a slide or a paper, which cannot scroll, nor on a tile or any other part with a ground of its own: show the columns that matter, or split the board in two tables that fit.",
      "A head that needs a line explains itself (ExplainHead), here too (but not in column groups), and the table then has four lines at least, since the frame clips a line with no room under its head. The head is scrolled clear of the pinned column before its line opens, and the line stays inside the frame, never over its edge and never across the row.",
      "A head that sorts (SortHead) stands here too (but not in column groups), in the pinned head, and the table then has three lines at least. The pinned corner may sort; a key's focus brings a sortable head under the pinned column clear of it.",
      "Column groups. A statement of figures whose columns come in groups (the last six months, the four quarters, the two halves, then the year) is a wide table of figures, `<table class=\"amb-table amb-table--wide amb-table--figures\">` in the frame, with its basis `<p class=\"amb-basis\">` straight after the frame's `</div>`; the FiguresTable rules hold (a caption, a `scope` on every heading, `is-num`, the unit, subtotals, a group row, the one total in `<tfoot>`). The owner's A3 reaches it: his answer of 24 Nov 2026, \"Yes, extend A3\", for Salt Desk's Financials. Up to three groups of up to six columns, then the year as a group of one column, last, named `data-amb-group=\"year\"` (the listener keeps it shown by that name). A financial table outside a wide frame keeps its six columns at most, and a table of figures never stands in a wide frame without its groups: with none it stacks.",
      "A grouped statement's head is two rows. The first names the groups over their columns: `<tr><td></td><th scope=\"col\" colspan=\"6\" data-amb-group=\"months\" data-amb-group-start>Months</th><th scope=\"col\" colspan=\"4\" data-amb-group=\"quarters\" data-amb-group-start>Quarters</th><th scope=\"col\" colspan=\"2\" data-amb-group=\"halves\" data-amb-group-start>Halves</th><th scope=\"col\" colspan=\"1\" data-amb-group=\"year\" data-amb-group-start>Year</th></tr>`: an empty `<td></td>` over the line headings, then one `<th scope=\"col\">` for each group in the columns' order, its `colspan` the number of columns in the group and its words the group's name. The second row is the column heads: `<tr><th scope=\"col\">Line, MYR '000</th><th scope=\"col\" class=\"is-num\" data-amb-group=\"months\" data-amb-group-start>Jul</th><th scope=\"col\" class=\"is-num\" data-amb-group=\"months\">Aug</th>…<th scope=\"col\" class=\"is-num\" data-amb-group=\"year\" data-amb-group-start>CY 2026</th></tr>`. The unit is said once, after a comma, in the first head (`Line, MYR '000`), and every cell is the number alone. The line headings belong to no group.",
      "Every cell of a column, in every line, subtotal and the foot, carries the same `data-amb-group` as its head, and the first column of each group carries `data-amb-group-start` in its head, in the group head over it and in every cell below it: `<td class=\"is-num\" data-amb-group=\"quarters\" data-amb-group-start>917.6</td>`. Only a group's first column carries it, since it draws the rule that starts the group. A group row (FiguresTable) spans every column, its `colspan` the whole count, and carries no group; in a wide table its name stands in one `<span>`, `<th scope=\"rowgroup\" colspan=\"14\"><span>After operating profit</span></th>`, which keeps the name at the pinned column's edge as the frame scrolls sideways.",
      "A group starts under a 1px rule at its left, in the head's own hairline, with 12px after it, and its name stands at its start in the head's type; the column before a start keeps 12px of air from the rule. The first group shown has no rule of its own: the pinned column's end edge is its rule, so write none, and never a second. Both head rows stay pinned, the second directly under the first, and the corner stands over both. A subtotal's rule runs the whole width of the table. Write no style for any of it.",
      "Ambient marks the groups and chooses nothing: the app chooses which group shows. Put a Segment (Segment) straight above the frame (`All`, `Months`, `Quarters`, `Halves`, each button's `value` the group's own word, `all` for all) and, when it fires `amb:change`, set `hidden` on every cell of each group it stands down and on that group's head: `.amb [hidden]` hides it, the rule moves to the first group shown and no gap is left. The year always shows. A listener that does it: `document.addEventListener(\"amb:change\", function (e) { var seg = e.target.closest(\".amb-segment\"), frame = seg && seg.nextElementSibling; if (!frame || !frame.classList.contains(\"amb-wide\")) return; Array.prototype.forEach.call(frame.querySelectorAll(\"[data-amb-group]\"), function (cell) { var group = cell.getAttribute(\"data-amb-group\"); cell.hidden = e.detail.value !== \"all\" && group !== e.detail.value && group !== \"year\"; }); });` In an app the listener is in the app's own script file, never inline; a page made with the builder (a mock-up) may carry it in a `<script>` after the shell, and without one the Segment moves and nothing hides.",
      "The builder refuses, in a table of column groups: group marks on a table that is not wide, or wide and not a figures table; a wide figures table with no groups; a group of more than six columns; a fourth group beside the year; a group of one column that is not last; a last group of one not named `year`, or a `year` of two columns or not last; a group's columns not side by side; a column in no group, or the line headings in one; `data-amb-group-start` on any but a group's first column, or missing from it; a cell whose group or start differs from its column head's; a group head row that does not open with `<td></td>`, whose groups are not in the columns' order, or whose `colspan` is not its group's column count; a group head that is not `<th scope=\"col\">` with its name, `data-amb-group` and `data-amb-group-start`; groups with no group head row, a group head row over columns with no groups, and a head of three rows; a head that explains itself or sorts; a group row of a wide table whose name is not in one `<span>`; and a unit missing from the first head.",
      "In print the table is drawn whole as it stands, nothing pinned and nothing scrolled, its words wrapped to the sheet.",
      "The builder refuses (the column groups' own refusals are above): a wide table outside its frame; a frame that holds anything but that one table, that is not a region, has no `tabindex=\"0\"`, or is not named by its own table's caption; a wide table that also stacks, of fewer than five columns, with a line that does not start with `<th scope=\"row\">`, or of fewer than four lines whose heads explain themselves; a wide table on a slide or a paper, or on a tile, a card or any part with a ground of its own but a pane and a sheet.",
    ],
    gives: "The caption, the heads with their units, each line's name, and the figures already formatted.",
  },
  {
    name: "LongTable", group: "Lists", part: "Long table", height: 520, subtitle: "ten lines or more, its head kept in view as the rows scroll",
    summary: "A table of ten lines or more keeps its column heads in sight as the rows scroll under them: `amb-table--long`, on a table that is not wide (a wide table pins its own head in its own frame). The head stands just under what floats over the screen, on the ground the table stands on, and its rule moves with it; the caption scrolls away. A head can still explain itself, its line opening over the rows. The markup is the preview's second table, which takes `amb-table--stack` as a page's own long table of four columns or more does; the first stays a table at every width, to show its kept head on a phone.",
    copy: (m) => cut(m, /<table class="amb-table amb-table--long amb-table--stack">[\s\S]*?<\/table>/),
    rules: [
      "Use it for a table of ten lines or more that a person scrolls down while reading each column against its head: a ledger, a client list. A shorter table needs no kept head, and is a plain Table. A WideTable pins its own head in its own frame, so a table is never both.",
      "A long table of four columns or more also takes `amb-table--stack`, and each `<td>` its `data-label`, like any stacking table: on a phone it stacks, and from 720px it is a table whose head stays in view. Four columns do not fit a phone when the reader sets the text to 200% (a ledger of a code, a date, an entry and units is 431 to 448px wide in a screen 390px wide, which cuts its units by 74 to 121px, and nothing scrolls the screen sideways). Leave the stack off only for three short columns or fewer.",
      "The markup is a Table's with one class added, and nothing around it: `<table class=\"amb-table amb-table--long\"><caption>Entries on the book, in whole units</caption><thead><tr><th scope=\"col\">Code</th>…</tr></thead><tbody><tr><th scope=\"row\">EN-1041</th><td>…</td></tr>…</tbody></table>`. A column of figures has `class=\"is-num\"` on its `<th>` and every `<td>`, its unit in the head.",
      "The head stays in view as the rows scroll under it: just under what floats over the screen (the app bar, on a phone and in a docked screen), at the top of a pane that scrolls apart and of a page, on the ground the table stands on, with its rule moving with it. It stands over the rows; the bar, the dock and a pane's foot stand over it. The caption is not kept: it scrolls away. Where the table stacks (under 720px of its place, with `amb-table--stack`) its head is already out of the way and nothing sticks.",
      "A head that needs a line explains itself (ExplainHead), here too. The line opens over the rows and never across the row: where it fits neither side of its head it narrows and takes the side with the room. A control a key takes to in the lines comes to rest below the head, never under it.",
      "Stand it on the page's own ground (a document's section or a screen's stack), in an `amb-pane` or in a sheet, and nowhere else: its head draws the ground of those three. Never on a slide or a paper, which cannot scroll, nor on a tile or any other part with a ground of its own. In print it is drawn as it stands, its head not kept and the line shut.",
      "Write no style for any of it. The builder refuses: `amb-table--long` on what is no `amb-table`, or beside `amb-table--wide`; a long table of fewer than ten lines or with no head; one on a slide or a paper, or on a tile, a card or any part with a ground of its own but a pane and a sheet.",
    ],
    gives: "The caption, the heads with their units, each line's name, and the figures already formatted.",
  },
  {
    name: "Tiles", group: "Lists", part: "Tiles", height: 340, subtitle: "one figure each",
    rules: [
      "`.amb-tiles` is a grid of `.amb-tile`. A tile holds one figure and answers one question.",
      "Order inside a tile: `.amb-tile__label`, `.amb-tile__figure`, `.amb-tile__delta`, then an optional `.amb-tile__spark`.",
      "The figure is money written whole, its code in `<span class=\"amb-unit\">MYR</span>`.",
      "The delta is a phrase with its sign (`+4.2% on September`) and one of `amb-pos`, `amb-neg`, `amb-warn` or `amb-muted`. Colour never stands alone: the words carry the care (`43 minutes, near the limit`, `slow`) and the colour only agrees. A delta takes one tone and never two, and a tone with no words is refused. `amb-warn` is for a word that says take care (not wrong, not owed); it also serves one word in a table's cell and a settings row's value (see Table and Settings), `<td data-label=\"Kind\" class=\"amb-warn\">Late</td>`. A rates strip's move stays `amb-muted`.",
      "The sparkline is `<svg class=\"amb-tile__spark\" viewBox=\"0 0 120 36\" preserveAspectRatio=\"none\" aria-hidden=\"true\">` holding one `<polyline points=\"…\">`. No axes, no labels, no second series: it shows a direction, and its figures are in the delta's words. A chart with a scale is Bars or Lines.",
      "The first tile may be the large figure, and a figure that may still move is marked provisional: see LeadFigure. Several rates on one surface are a RatesStrip.",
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
      "The system frames a code and never draws, rounds or covers one. In Money QR the canvas is drawn by the app's own `src/app/qr-art.js`. Nothing is laid over the field, and the canvas takes no `border-radius`.",
      "The field is white in light and in dark, so a code always scans. Do not change it.",
      "The caption says what the code is or what to do with it (`Scan with any bank or wallet app`).",
      "In a mock-up leave the canvas empty, or draw a pattern that is plainly not a code, and say so in its `aria-label`. Never draw a code that could be paid.",
      "`amb-codeframe--bare` is for a code image that already carries its own white field.",
    ],
    gives: "The canvas or image of the code, drawn by the app, and the caption.",
  },
  {
    name: "Card", group: "Values", part: "Card and secrets", height: 600, subtitle: "masked, full, or sealed off this device",
    rules: [
      "A card is `<div class=\"amb-card\" data-theme=\"dark\" data-mood=\"flare\" role=\"img\" aria-label=\"…\">`. It always keeps `data-theme=\"dark\"`: a card is an object and keeps its dark face on a light page. Its `data-mood` is the mood of its kind.",
      "The `aria-label` names the card and its last four digits. The number on the card is dots and the last four.",
      "The secrets stand in a plate under the card. Each is `.amb-plate__row amb-secret` with `data-state=\"masked\"`, `\"full\"` or `\"sealed\"`.",
      "The card number may be `masked` or `full` on any unlocked device. It is a button, and its `aria-label` says what it holds and what a tap does: `Card number, ending 4821, hidden. Show`.",
      "`sealed` is for a secret this device holds no key for. A sealed row is a `<div>`, not a button; its dots are `aria-hidden=\"true\"`, and `<span class=\"amb-seal\">` says so in words: `Not on this device`.",
      "A card's CVV and PIN are never drawn, sealed or not, and no field takes one: the vault keeps neither.",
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
    name: "SecretField", group: "Forms", part: "Secret that can be seen", height: 200, subtitle: "An eye inside the field that keeps the keyboard up",
    rules: [
      "A password or a passphrase a person types takes an eye inside its field: `<div class=\"amb-field\"><label class=\"amb-field__label\" for=\"pass\">Passphrase</label><span class=\"amb-peek\"><input class=\"amb-input\" type=\"password\" id=\"pass\"><button type=\"button\" class=\"amb-peek__eye\" aria-pressed=\"false\" aria-label=\"Show the passphrase\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-eye\"/></svg></button></span></div>`. Never a Show button outside the field. The builder refuses a password field with no eye.",
      "The field is a `<div>` and its label is tied by `for`: inside a `<label>` the eye would be read out as part of the field's name.",
      "ambient.js does the rest: it shows and hides what was typed, turns `aria-pressed`, strikes the eye through while the secret shows, and keeps the focus and the caret in the field, so a phone's keyboard stays up. Add no listener of your own, and leave the eye's name as it is.",
      "A hint or an error stands under the field, outside `amb-peek`. A field that is disabled takes `disabled` on its eye too.",
    ],
    gives: "The field's label, its hint, and what is done with the secret: ambient.js keeps, copies and sends none of it.",
  },
  {
    name: "DateField", group: "Forms", part: "Date with a step and Today", height: 160, subtitle: "a day, mostly today or yesterday",
    rules: [
      "A date that is mostly today or a day either side is `<div class=\"amb-field\"><label class=\"amb-field__label\" for=\"got-on\">Received on</label><span class=\"amb-date\"><input class=\"amb-input\" type=\"date\" id=\"got-on\" value=\"2026-11-10\"><span class=\"amb-date__acts\"><button type=\"button\" class=\"amb-date__step\" data-amb-day=\"-1\" aria-label=\"A day earlier\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></button><button type=\"button\" class=\"amb-date__step\" data-amb-day=\"1\" aria-label=\"A day later\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></button><button type=\"button\" class=\"amb-date__today\">Today</button></span></span></div>`.",
      "Write the three controls exactly so, in that order. ambient.js moves the day by one (from today where the field is empty), sets Today by the device's own day, holds the field between its `min` and `max`, and fires `input` and `change`.",
      "A date far from today (a birthday, a contract's end) is a plain `<input class=\"amb-input\" type=\"date\">`: the browser's picker is its way there.",
    ],
    gives: "What the day is for and its value, as YYYY-MM-DD.",
  },
  {
    name: "FieldsRow", group: "Work", part: "Row of fields", height: 260, subtitle: "two to four fields that set one result together, and one Reset",
    rules: [
      "A row of fields sets two to four figures that shape one result together (a plan's demand, its buying cost and its running costs), side by side, and puts them all back with one Reset. `<div class=\"amb-fields\" role=\"group\" aria-label=\"Plan the month\">` holds the fields, then at most one action, last. The group's `aria-label` says what the fields set together. One field alone stands in its own `Fields`, with no row; five or more are a form, or two rows each with a group of its own. A whole form (the lock screen) is `amb-form`, and a row of filters is a `FilterRow`.",
      "Each field is the Fields' own: `<div class=\"amb-field\"><label class=\"amb-field__label\" for=\"plan-run\">Running costs, MYR a month</label><input class=\"amb-input\" id=\"plan-run\" type=\"number\" inputmode=\"numeric\" min=\"0\" step=\"10\" placeholder=\"0\"></div>`. A field holds its label and one control: a figure field, a Stepper (its markup, in the field, after the label) or a Select. The label is tied to the control by its `for` and the control's `id`, and the unit stands in the label (`Running costs, MYR a month`), or in a stepper's head (see Stepper: its figure says its unit and sign, `Demand` with `+10%`).",
      "A field in a row carries nothing under its control: no `.amb-field__hint`, no `.amb-field__error`, and no Slider (its ends and hint stand under it). They would lift that control off its neighbours' line. Say what a figure means in the section's words above the row, and a field that needs an error sentence stands in a form.",
      "The action is `<button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet amb-fields__act\" aria-disabled=\"true\">Reset</button>`: one at most, last in the row, small and quiet, never a filled, large, accent or block pill (it puts the figures back; it is not the way forward). It says what it puts back (`Reset`), and the app does it. An app that puts a figure back by script (`field.value = \"10\"`, or `form.reset()`) fires `field.dispatchEvent(new Event(\"input\", { bubbles: true }))` on each field after it, so a stepper's head and its `aria-valuetext` follow the figure.",
      "The Reset stands from the first draw, never drawn or shown on the first change (that would re-flow the row under the hand, and a second tap would land in another field). It carries `aria-disabled=\"true\"`, dimmed, while every figure is where the row began; the app sets `aria-disabled=\"false\"` once one differs, and `\"true\"` again once Reset puts them back. Never `disabled`: a disabled button leaves the tab order and never hears the tap. A Reset that is `hidden`, `disabled` or carries no `aria-disabled` is refused.",
      "The fields share a line where each has 12rem and wrap where not, so on a phone they stand one over another and the Reset stands alone at the start of the line after them. The row never scrolls sideways. Each field stands at its foot: a label that runs onto two lines lifts its own field, and every control's bottom still meets its neighbours' on a shared line. A stepper's circles stay 48px, and every control is 44px or more.",
      "The row stands where a field does: in a `.amb-stack`, a pane or a sheet. It holds fields and the one action and nothing else: no heading (the section's `<h2 class=\"amb-section\">` stands above it), no words and no other part.",
      "The builder refuses a row with no `role=\"group\"` or no `aria-label`, one that is not a `<div>`, a heading or any other part or loose words in it, fewer than two fields or more than four, a field with no label, an empty label or a label not tied to its control, a field that holds no control or two, a hint, an error or a slider in a field, a second action, an action before a field, an action that is not `<button type=\"button\">` with `amb-pill amb-fields__act`, one that is not small and quiet (filled, large, accent, danger or block), and `amb-fields__act` outside a row.",
    ],
    gives: "What the fields set together (the group's name), each field's label, unit and control, and what Reset puts back.",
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
      "A notice may carry one or two small pills, for what its sentence asks the reader to do. They stand inside the text span, after the sentence, in `<span class=\"amb-notice__acts\">`: the first is the way forward, the second is quiet (`amb-pill--quiet`), each is `amb-pill amb-pill--sm` (never a large pill, never `amb-pill--accent`), each is named by what it does, and no two share a name. A button is `<button type=\"button\" class=\"amb-pill amb-pill--sm\">Open the draft</button>`; a link is `<a class=\"amb-pill amb-pill--sm amb-pill--quiet\" href=\"#orders\">Their orders</a>`, with a real `href` and never a `target`. After the pills, where what a press did must be said, `<span class=\"amb-notice__status\" role=\"status\"></span>`, empty until it speaks. The whole: `<div class=\"amb-notice\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-info\"/></svg><span><span class=\"amb-notice__title\">Draft kept on this device.</span> Open it to finish, or throw it away.<span class=\"amb-notice__acts\"><button type=\"button\" class=\"amb-pill amb-pill--sm\">Open the draft</button><button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet\">Throw it away</button></span><span class=\"amb-notice__status\" role=\"status\"></span></span></div>`. The pills wrap under the words, never beside the icon, and each is 44px each way.",
      "The builder refuses a third action, two filled pills, a large pill or `amb-pill--accent`, two actions of one name, a link with no `href`, a stand-in `href` or a `target`, an action that is not a pill, actions before the sentence or words after them, actions or pills outside a notice's text span, a second row of actions, and a status that is not `role=\"status\"` or does not follow the actions.",
      "`amb-notice--warn` is for something that needs care (a link that has expired). The words carry it; the colour only agrees.",
      "A notice is part of the page and stays. A message that passes is a toast. An error in a field is that field's `.amb-field__error`.",
      "One notice a screen. A notice that carries actions counts as that one notice: a screen with one does not also carry a plain notice. Two are a sign the screen is doing too much.",
    ],
    gives: "A title of a few words and one or two sentences.",
  },
  {
    name: "Sheet", group: "Feedback", part: "Sheet and toast", sheets: true, height: 640, subtitle: "a native dialog, and the toast",
    rules: [
      "A sheet is a native dialog: `<dialog class=\"amb-sheet\" id=\"…\" aria-labelledby=\"…\">` holding `.amb-sheet__head` and `.amb-sheet__body`, and, when its answers must stay in view while a long body scrolls, `.amb-sheet__foot` after the body holding them (0.7.30). Put it after the shell, not inside the screen. Standing outside the shell, it takes no mood from it: give it the same `data-mood` as the shell that opens it.",
      "The head holds an optional thumb, `<h2 class=\"amb-sheet__title\" id=\"…\">` and a close circle carrying `data-amb-close`.",
      "Open it from any element with `data-amb-open=\"the-id\"`. It closes on the close circle, on Escape and on a tap outside. Write no open or close code.",
      "A sheet on a page that loads itself again (a board that refreshes) may stay open across the reload: add `data-amb-keep` beside its id, `<dialog class=\"amb-sheet\" id=\"agent-a1\" aria-labelledby=\"agent-a1-title\" data-amb-keep>`. A reload within 15 minutes in the same tab opens it again, through the same opener a tap uses, scrolled as it was over the page scrolled as it was; when it is shut, the focus goes to what names it in `data-amb-open`.",
      "A list of things to do is `.amb-action` buttons: `.amb-action__icon` (an `amb-icon--sm`), the words, and an optional `.amb-action__hint`. `amb-action--danger` marks the one that cannot be undone.",
      "A sheet ends in one `.amb-pill amb-pill--block`. `amb-sheet--full` makes a tall sheet for a code.",
      "What a save could not do is said in the foot, over its button, where it is always in view: never at the end of the form. It is `<div class=\"amb-notice amb-notice--warn\" role=\"alert\">` straight before the pill in `.amb-sheet__foot`, and it is `hidden` until there is something to say.",
      "On a phone a sheet rises from the foot; in a window of 720px or more it is a card in the middle of the window, 480px wide, whatever frame its shell stands in. That happens by itself.",
      "What a sheet holds answers to the sheet's own width, not the screen's: a stacking table always stacks in a sheet, and on a phone of 360px or less a choice, a row and a setting close up as they do at 320px. Write no container of your own.",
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
      "A drawer holds facts, not actions: what opens to controls is a fold (see Disclose).",
    ],
    gives: "The lines, and up to four labelled facts.",
  },
  {
    name: "Document", group: "Documents", height: 760, width: 1180, subtitle: "a page that is read: headline, contents, sections",
    summary: "A document is a page that is read, not operated: a report, a plan, a memo, a board. It is one shell with no frame, its headline states the finding, and its body is sections, each one job under one heading.",
    doc: "DocReport",
    pick: () => DOC_SKELETON,
    rules: [
      "A document is one `.amb-shell` with a `data-mood` and no `.amb-frame`: it fills the window and its `.amb-screen` scrolls. The builder refuses a document in a frame or on a board.",
      "Order inside `<main class=\"amb-screen\">`: the headline (`<header class=\"amb-hero amb-hero--doc amb-mesh\">`, see Headline), then one `<div class=\"amb-doc\">`.",
      "Inside `.amb-doc` stand only `<nav class=\"amb-contents\">` (first, when there is one: see Contents) and `<div class=\"amb-doc__body\">`.",
      "Inside `.amb-doc__body` stand sections (`<section class=\"amb-sec\">`, see Section). Before the first section there may be `.amb-tiles` (the figures at the head of the page), an `.amb-blurb` or an `.amb-prose`.",
      "The mood follows what the document is about, as for a screen: `dusk` for loans, `flare` for cards and spending, `lagoon` for savings and accounts, `slate` for the system itself.",
      "Every figure carries its basis: each `.amb-tile` in a document ends with `<span class=\"amb-basis\">`, and each financial table is followed by `<p class=\"amb-basis\">` (see Evidence). The builder refuses a tile or a financial table without one.",
      "Start from a finished document, `DocReport` or `DocPlan`, never from nothing.",
      "A document has no app bar and no dock, and needs no toast unless something on it copies.",
      "Never write a media query or a width: from 960px the contents stand beside the body by themselves.",
    ],
    gives: "The mood, the headline, the sections and their order.",
  },
  {
    name: "Headline", group: "Documents", height: 560, subtitle: "the finding, as the page's first sentence",
    summary: "The headline opens a document: a chip for what it is and when, the finding as the page's one `<h1>`, one or two sentences that follow from it, and a line for whose figures and as at when.",
    pick: (frames, docs) => [
      "<!-- a report -->", cut(docOf(docs, "DocReport").body, HERO),
      "<!-- a plan -->", cut(docOf(docs, "DocPlan").body, HERO),
    ].join("\n"),
    heroMoods: ["dusk", "lagoon"],
    rules: [
      "The headline is `<header class=\"amb-hero amb-hero--doc amb-mesh\">`, the first child of the screen.",
      "Order inside: `<span class=\"amb-chip amb-chip--glass\">` (what the document is and its date: `Report, 12 Nov 2026`), then `<h1 class=\"amb-hero__title\">`, then `<p class=\"amb-hero__sub\">`, then `<p class=\"amb-hero__time\">`.",
      "The `<h1>` states the finding as a sentence with its figure: `Moving the term loan to Meridian Bank saves MYR 270,000.00 over five years`. Never the name of the subject (`Refinancing review`): the builder refuses a headline of fewer than four words.",
      "`.amb-hero__sub` is one or two sentences: what follows from the finding, and any condition. Do not repeat it in the first paragraph.",
      "`.amb-hero__time` says whose figures they are and as at when: `Sample Trading Sdn Bhd. Figures as at 31 Oct 2026.`",
      "On the mesh only the ink reads: no `amb-muted`, no `amb-pos`, no coloured chip, no evidence word inside the headline.",
      "No button in a document's headline.",
    ],
    gives: "What the document is, its date, the finding, what follows from it, and the as-at line.",
  },
  {
    name: "Contents", group: "Documents", height: 760, width: 1180, subtitle: "one link a section; beside the body from 960px",
    summary: "The contents list a document's sections, one link each. On a phone they sit under the headline in two columns; from 960px they stand beside the body and stay in view, and the section on screen is marked.",
    doc: "DocPlan",
    pick: (frames, docs) => cut(docOf(docs, "DocPlan").body, /<nav class="amb-contents"[\s\S]*?<\/nav>/),
    rules: [
      "The contents are `<nav class=\"amb-contents\" aria-label=\"Contents\">`, the first child of `.amb-doc`, holding `<p class=\"amb-contents__title\">Contents</p>` and `<ol class=\"amb-contents__list\">`.",
      "One `<li><a class=\"amb-contents__link\" href=\"#id\">` for each section, in the sections' order. Each `href` is `#` and that section's `id`. The builder refuses contents and sections that do not match.",
      "A document of four or more sections has contents; the builder refuses one without. Three or fewer may go without.",
      "A link's words are the section's heading, or shorter: two to four words. Write no number: the list numbers itself.",
      "Write no script: the bundle takes a link to its section and marks the link of the section on screen with `aria-current`.",
      "Never draw sections as chips or pills, and never write a second list of links by hand.",
    ],
    gives: "Each section's id and its short name.",
  },
  {
    name: "Section", group: "Documents", height: 760, width: 1180, subtitle: "one job, under one heading",
    summary: "A section is one job of the document under one heading: the verdict, the figures, the findings, the plan. Its parts keep one even gap, whatever they are.",
    doc: "DocReport",
    pick: (frames, docs) => cut(docOf(docs, "DocReport").body, /<section class="amb-sec" id="verdict">[\s\S]*?<\/section>/),
    rules: [
      "A section is `<section class=\"amb-sec\" id=\"a-name\">`. The `id` is one lower-case word of its own; the contents link to it.",
      "Its first child is `<h2 class=\"amb-section\">`: two to four words. A quiet note may follow the words inside it: `<span class=\"amb-section__note\">in thousands of ringgit</span>`. The builder refuses a section with no heading.",
      "After the heading only these stand directly in a section: `.amb-prose`, `.amb-blurb`, `.amb-tiles`, `.amb-list` and `.amb-stack`. Everything else (a verdict, a table and its basis, findings, steps, a notice) goes inside one `<div class=\"amb-stack\">`. The builder refuses anything else.",
      "One section, one job. Give each a different form: a verdict, then a table, then findings, then steps. A run of sections that are each a heading over paragraphs is a sign the page is not built yet.",
      "Two levels of heading and no third: the page's `<h1>` and each section's `<h2>`. Inside `.amb-prose` an `<h3>` may name a run of paragraphs.",
      "Add no margin and no rule of your own: space and a light heading part one section from the next.",
    ],
    gives: "The id, the heading, an optional note, and the parts that do the section's job.",
  },
  {
    name: "Prose", group: "Documents", part: "Prose", height: 300, subtitle: "running text at a measure",
    rules: [
      "Running text is `<div class=\"amb-prose\">` holding `<p>`, `<ul>`, `<ol>` and, to name a run of paragraphs, `<h3>`. It stands directly in a section, or inside an `.amb-stack`.",
      "It keeps its own measure, about 68 characters a line. Never set a width on it and never put a table, a tile or a notice inside it.",
      "`<strong>` marks the few words a reader must not miss: at most once a paragraph. No italics for emphasis, no underline.",
      "A file name, a command or a code written inside a sentence, a table cell or a fold's text is `<code>` with no class (`<code>loan_schedule_2026.csv</code>`): it takes the mono face at the line's own size and the second ink, never under 12px, and breaks only where a line cannot hold it, so a long path never pushes the page sideways. In a long path write `<wbr>` after each `/` and `_` (`<code>samples/<wbr>loans/<wbr>loan_<wbr>schedule.csv</code>`), so it breaks between its parts and never inside a word. Never a code block inside prose.",
      "A link inside a sentence is `<a class=\"amb-link\" href=\"https://...\">`, its words saying where it goes; a note is called by a small figure: read Links. Name a source in a `<cite class=\"amb-cite\">`; a link on its own is a row (`<a class=\"amb-row\">`) or a quiet pill. The builder refuses a bare `<a>`.",
      "Do not restate the headline or its sub-line. Say each fact once.",
      "`.amb-blurb` is not prose: it is two or three quiet lines that introduce what follows.",
    ],
    gives: "The paragraphs.",
  },
  {
    name: "Evidence", group: "Documents", part: "Evidence", height: 620, subtitle: "verified, estimate, assumption, unverified; a source; a basis",
    rules: [
      "An evidence word says how far a claim can be trusted. There are four and no other: `<span class=\"amb-claim amb-claim--verified\">Verified</span>` (checked against a document), `<span class=\"amb-claim amb-claim--estimate\">Estimate</span>` (worked out from figures that are), `<span class=\"amb-claim amb-claim--assumption\">Assumption</span>` (taken as given), `<span class=\"amb-claim amb-claim--unverified\">Unverified</span>` (said, and not yet checked).",
      "The class and the word are the same word. The builder refuses any other word (`Confirmed`, `Actual`, `TBC`) and a class that disagrees with its word.",
      "An evidence word opens a basis line or stands alone in a table cell. Never inside a sentence, never in a headline, never on the mesh. A basis has one evidence word, and a space follows it: the builder refuses a second, and a word that runs into the next. What stands differently gets a basis of its own, or a finding.",
      "The basis is one line under a figure that says what it rests on: `<span class=\"amb-basis\">` as the last child of an `.amb-tile`, `<p class=\"amb-basis\">` straight after a financial table, inside a verdict and inside a finding. In a document every tile and every financial table has one.",
      "A source is `<cite class=\"amb-cite\">` in one format: `Name, DD Mon YYYY, \"Subject\" (#id)`, for example `Meridian Bank, 03 Nov 2026, \"Indicative offer, term loan\" (#014)`. The `(#id)` is the filing number and may be left out. The builder refuses any other format. A source comes last in its line.",
      "Write a source whole at least once on the page. Anywhere else its number alone is enough: `from the card statements (#020)`. The builder refuses a number that no source on the page carries.",
      "In a table with a column headed `Source`, each cell of it holds a `<cite class=\"amb-cite\">`, or the two words `None filed` where nothing is filed. A line with no source is an `Assumption` or `Unverified`, never `Verified`: the builder refuses it.",
      "One vocabulary each, never mixed: an `.amb-chip` says where a thing stands (`Done`, `Overdue`), a tile's delta which way it moved (`125 bp lower`), an evidence word how far to trust it.",
      "Label every key figure, or none: a page where some figures carry a word and others do not reads as if the rest were checked.",
    ],
    gives: "For each figure: which of the four words, the one line it rests on, and its source.",
  },
  {
    name: "Confidence", group: "Documents", part: "How sure a figure is", height: 380, subtitle: "0, 25, 50, 75 or 100% confident, after an Estimate or an Assumption",
    rules: [
      "When the reader must know how far to lean on each figure, an Estimate or an Assumption says how sure it is, straight after its word: `<span class=\"amb-claim amb-claim--estimate amb-claim--75\">Estimate <span class=\"amb-claim__level\">75% confident</span></span>`. A space stands between the word and the level.",
      "There are five levels and no other: 0, 25, 50, 75 and 100. The class (`amb-claim--75`) fills the mark and the words say it: write the same number in both. The builder refuses any other number, other words, and two that disagree.",
      "All of them or none: on a page where one Estimate or Assumption carries a level, every one does. The builder refuses the first that does not.",
      "Verified carries no level: it is certain. On a page with levels nothing is Unverified: what nobody has checked comes off the page, or is an Assumption with its level, 0% at the least. The builder refuses both.",
      "Choose the level by what it rests on, and say that in the basis. 100: two sources agree. 75: one good source. 50: last time's figure. 25: a rule of thumb. 0: a placeholder until somebody finds out.",
      "Where the reader was not promised levels, leave them off: read Evidence.",
    ],
    gives: "For each Estimate and Assumption, how sure it is and what that rests on.",
  },
  {
    name: "Links", group: "Documents", part: "Links and notes", height: 380, subtitle: "a link in a sentence, a note and the way back from it",
    rules: [
      "A link in a sentence: `<a class=\"amb-link\" href=\"https://harbour.example/tides\"><span>the year's tide table</span></a>`. The bare `<span>` keeps a link's words its own to a tap where another link stands on the next line; the builder writes it where it is left out. It stands among the words of a paragraph, a basis, a note, a finding or a caption. Alone on its line a link is a row (`<a class=\"amb-row\">`) or a quiet pill.",
      "Its words say where it goes, in five letters or more: `the year's tide table`. Never `here`, `this link` or the bare address. It goes to `https://`, a part of the page (`#findings`, an id the page has), a page beside this one (`./plan.html`) or `mailto:`. The builder refuses the rest.",
      "A note is for what a careful reader wants and the sentence can do without. Its call stands straight after the word or the full stop, with no space: `about nine days a year.<a class=\"amb-call\" href=\"#note-1\" id=\"call-1\" aria-label=\"Note 1\">1</a>`. Calls run 1, 2, 3 in the order they are read, each once.",
      "The notes are the last thing in the document's body, straight in `<div class=\"amb-doc__body\">`, after the last `</section>` and before the `</div>` that closes the body: `<ol class=\"amb-notes\" aria-label=\"Notes\">`, one `<li id=\"note-1\"><span>The words of the note.</span><a class=\"amb-notes__back\" href=\"#call-1\" aria-label=\"Back to note 1 in the text\"><svg class=\"amb-icon amb-icon--sm\" aria-hidden=\"true\"><use href=\"#amb-back\"/></svg></a></li>` for each. The list numbers itself.",
      "On a paper nothing is pressed: a call is `<sup class=\"amb-call\">1</sup>`, a note `<li id=\"note-1\"><span>The words of the note.</span></li>` with no way back, and there is no link: name the source in a `<cite class=\"amb-cite\">`. A slide holds neither.",
      "A source is not a note: it is a `<cite class=\"amb-cite\">` and its number (Evidence).",
      "The builder refuses a call with no note, a note nothing calls, calls out of order, a call in a heading, and notes that are not last.",
    ],
    gives: "The links and where each goes; the notes, in the order they are called.",
  },
  {
    name: "Quote", group: "Documents", part: "Quotation", height: 220, subtitle: "somebody's own words, large",
    rules: [
      "`<figure class=\"amb-quote\"><blockquote class=\"amb-quote__words\">We lose a morning every time</blockquote><figcaption class=\"amb-quote__who\">Yard manager, Harbour Mart, 04 Dec 2026</figcaption></figure>`, in an `.amb-stack`.",
      "The words exactly as said or written, 240 letters at most: the one sentence that matters. Write no quotation marks: they are drawn. Never your own words, and never words nobody said.",
      "Who said it, who they are, and when. The builder refuses a quotation with nobody's name under it.",
      "One in a section, in a document or on a paper. Never on a slide, whose title makes its point.",
    ],
    gives: "The words, who said them, and when.",
  },
  {
    name: "Figure", group: "Documents", part: "Picture with a caption", height: 460, subtitle: "a picture in its own shape, and what to notice in it",
    rules: [
      "`<figure class=\"amb-figure\"><img class=\"amb-figure__img\" src=\"./yard.jpg\" width=\"1600\" height=\"900\" alt=\"What the picture shows, for a reader who cannot see it\"><figcaption class=\"amb-figure__caption\"><b>The yard at high water.</b> What to notice in it.</figcaption></figure>`, in an `.amb-stack` of a document or a paper, or straight in a slide's body.",
      "`width` and `height` are the file's own pixels, so the page keeps its room before it loads. The picture is never cut and never stretched.",
      "`src` is a file beside the page. A page that must be one file holds it as `data:image/jpeg;base64,...`. The builder refuses a picture from another origin.",
      "The alt says what is in the picture, in a sentence; the caption says what to notice, and is not the alt over again. The builder refuses an empty alt and one that is the caption.",
      "A picture of figures is a chart, and a picture of words is text: draw the one (Bars, Lines) and write the other.",
    ],
    gives: "The picture's file and its size in pixels, what it shows, and what to notice.",
  },
  {
    name: "FiguresTable", group: "Documents", part: "Financial table", height: 440, subtitle: "caption, units in the headings, a totals row, a basis",
    rules: [
      "The financial table is `<table class=\"amb-table amb-table--stack amb-table--figures\">`, inside an `.amb-stack`.",
      "Its first child is `<caption>`: what the table shows, in a few words. The builder refuses a table with none.",
      "The unit is in the heading, after a comma, and never in a cell: `<th scope=\"col\" class=\"is-num\">Interest now, MYR '000</th>`, and the cell is `732.0`. Where each line has its own unit, it goes in the line's heading: `<th scope=\"row\">Rate, % p.a.</th>`. The builder refuses a figure with no unit in either heading, and a cell of figures that holds a letter.",
      "A column of numbers has `class=\"is-num\"` on its `<th>` and on every `<td>`. A cell of words drops `is-num`, and a column of words after a column of numbers (`What it is` after the amounts) stands 16px from the figure's right edge by itself, in the head and in every line; where the table stacks there is no gap to keep.",
      "Each line opens with `<th scope=\"row\">`; every heading cell has `scope=\"col\"`. Every `<td>` carries `data-label` with its column's heading, word for word.",
      "The totals row is the one `<tr>` in `<tfoot>`, opening with `<th scope=\"row\">Total</th>`. A column that has no total keeps an empty `<td>` with its `data-label`.",
      "A statement carries its lines in blocks, one `<tbody>` each. A block may end with a subtotal, `<tr class=\"amb-table__subtotal\"><th scope=\"row\">Gross margin</th><td data-label=\"October, MYR '000\" class=\"is-num\">160.7</td></tr>`: it opens with its name, has a cell for each column as the lines above it have, and is drawn under the total's own rule (2px above every cell) in weight 700. It totals the lines above it, so it is never the first row of its `<tbody>`, and two never stand together; the one exception is a figure worked out from lines elsewhere on the statement (Still uncollected is Sales less Cash received), which may stand straight under its block's group row and says what it is worked from in the table's basis. A block may open with a group row, `<tr class=\"amb-table__group\"><th scope=\"rowgroup\" colspan=\"3\">Cash against it</th></tr>`, the first row of its `<tbody>`: one `<th>` with `scope=\"rowgroup\"` (never `row`, never no scope) and a `colspan` of the table's whole column count, no `<td>` and no `is-num`. It is the name of what the lines under it are, in small capitals with room above it and no rule under it; on a phone it is a line of words with no label of its own. A subtotal or a group row stands only in a `<tbody>` of a figures table, and the one total stays the one `<tr>` in `<tfoot>`.",
      "Straight after `</table>` comes the basis: `<p class=\"amb-basis\">`, opening with an evidence word. The builder refuses a financial table with none.",
      "Six columns at most, the line's heading included: the builder refuses a seventh. Shorten the numbers with the unit (`MYR '000`, `MYR m`), or split the table in two. The one exception is a statement in column groups inside a wide frame (WideTable): up to three groups of up to six columns and the year, by the owner's answer of 24 Nov 2026, \"Yes, extend A3\", which reaches his A3 to Salt Desk's Financials.",
      "Write a negative with a minus sign (the true one, `−251.9`, or a hyphen, one of them down the page), a nil as `0.0`, a figure nobody has as the words `No figure` in a cell without `is-num`, and a figure that does not apply as `n/a`. Give every figure in a column the same number of decimals.",
      "Work the totals and the subtotals out; never type one. Every figure that appears twice on the page is the same both times.",
      "The table never scrolls sideways and never sits in a scrolling box, but for a statement in column groups, which is a WideTable in its own frame: on a phone each line becomes a short ledger by itself.",
    ],
    gives: "The caption, the headings with their units, the lines, the totals, and the basis.",
  },
  {
    name: "Compare", group: "Documents", part: "Compare", height: 380, subtitle: "before and after, for a few measures",
    rules: [
      "Before and after is `<table class=\"amb-table amb-table--figures amb-table--compare\">`: three columns and no more (the measure, before, after), and never `amb-table--stack`. The builder refuses a fourth column.",
      "It follows the financial table's rules: a `<caption>`, `scope` on every heading, the unit in each line's heading (`Rate, % p.a.`), and a `<p class=\"amb-basis\">` straight after it.",
      "Say each move in words under the new figure: `<span class=\"amb-table__sub amb-pos\">125 bp lower</span>`. `amb-pos` where the move is good for the reader, `amb-neg` where it is bad, `amb-muted` where it is neither. Colour by meaning, not by arithmetic: a lower cost is good.",
      "Three to six measures. A full grid of cases is a financial table.",
      "A line of words (a covenant, a security) drops `is-num` from its cells.",
    ],
    gives: "Each measure with its unit, the figure before, the figure after, and which way is good.",
  },
  {
    name: "Verdict", group: "Documents", part: "Verdict", height: 260, subtitle: "the judgement as a word, then one line",
    rules: [
      "A verdict is `<div class=\"amb-verdict\">`, inside an `.amb-stack`, holding three things in this order: the judgement as a word in a chip, `<p class=\"amb-verdict__reading\">`, and a `<p class=\"amb-basis\">`.",
      "The word is one or two words on a line of its own: `<span class=\"amb-chip amb-chip--pos\">Proceed</span>`, `<span class=\"amb-chip amb-chip--warn\">Conditional</span>` (go ahead once a condition is met), `<span class=\"amb-chip amb-chip--warn\">Hold</span>`, `<span class=\"amb-chip amb-chip--neg\">Decline</span>`. The builder refuses a third word.",
      "The reading is one sentence that says what to do and on what condition. The argument goes in the prose under it.",
      "The headline, the verdict's basis and the first tile give the same figure. State a saving net of what it costs to get, or say what it is before: `before the cost of moving`.",
      "One verdict a page: the builder refuses a second. What else was found is a finding.",
      "Never open a sentence with a chip, and never put a chip in the middle of one.",
    ],
    gives: "The word, the one sentence, and what the judgement rests on.",
  },
  {
    name: "Findings", group: "Documents", part: "Findings", height: 460, subtitle: "each with its severity as a word",
    rules: [
      "Findings are `<ol class=\"amb-findings\">` inside an `.amb-stack`, each a `<li class=\"amb-finding\">`.",
      "A finding opens with its severity as a word, and there are three: `<span class=\"amb-chip amb-chip--neg\">High</span>`, `<span class=\"amb-chip amb-chip--warn\">Medium</span>`, `<span class=\"amb-chip\">Low</span>`. The builder refuses any other word, and a word with the wrong class.",
      "Then `<span class=\"amb-finding__title\">` (what was found, as a statement with a verb), `<p class=\"amb-finding__text\">` (two or three sentences: the fact, and what it does to the figures), and a `<p class=\"amb-basis\">` (an evidence word, then the source).",
      "Order by severity, High first. Three to seven findings; more is a table.",
      "A finding is something found. Something to do is a line of the action register.",
    ],
    gives: "For each finding: its severity, its title, the sentences, and what it rests on.",
  },
  {
    name: "Steps", group: "Documents", part: "Steps", height: 440, subtitle: "a sequence with one stage in hand",
    rules: [
      "Steps are `<ol class=\"amb-steps\">` inside an `.amb-stack`, each a `<li class=\"amb-step\">`. The list numbers itself: write no number.",
      "Steps in two lists, the later ones in a fold: the second list carries the numbers on by its own `start`, one more than the last number before it: `<ol class=\"amb-steps\" start=\"4\">` after a list of three. Nine at most in all. The builder refuses a start that is not that number, one on the first list of a page and one on a timeline.",
      "Inside a step, in this order: `<span class=\"amb-step__title\">` (a short phrase), `<span class=\"amb-step__text\">` (one or two sentences, optional), then its state as a chip.",
      "A step that is finished has `class=\"amb-step is-done\"` and ends with `<span class=\"amb-chip amb-chip--pos\">Done</span>`. The one in hand has `class=\"amb-step is-now\"` and ends with `<span class=\"amb-chip amb-chip--warn\">Now</span>`. A step still to come has neither class; its chip is plain (`<span class=\"amb-chip\">Next</span>`).",
      "Exactly one step is `is-now`: the builder refuses two. It refuses a done or current step with no word, because the filled circle alone is colour.",
      "Three to nine steps, in the order they happen. Tasks that run side by side are lines of the action register.",
      "A step's chip is one or two words, three at most: the builder refuses a fourth.",
    ],
    gives: "The steps in order, and which are done and which one is in hand.",
  },
  {
    name: "Timeline", group: "Documents", part: "Timeline", height: 460, subtitle: "the same list, dated",
    rules: [
      "A timeline is steps with dates: `<ol class=\"amb-steps amb-steps--dated\">`, each event a `<li class=\"amb-step\">`.",
      "Every event opens with its date: `<time class=\"amb-step__date\">05 Nov 2026</time>`, then `amb-step__title`, an optional `amb-step__text`, and its state as a chip. The builder refuses an event with no date, and a date in plain steps.",
      "Dates are `DD Mon YYYY`, oldest first. Add the hour, 24-hour, only where it matters.",
      "States are those of steps: `is-done` for what has happened, `is-now` for the current one (at most one), neither for what is to come, each with its word.",
      "Up to about twelve events. Use plain steps where the order matters and the dates do not.",
    ],
    gives: "Each event's date, its name, one line about it, and where it stands.",
  },
  {
    name: "Flow", group: "Documents", part: "Flow across places", height: 560, subtitle: "a request or a change, place by place, each hand-off named",
    rules: [
      "A flow is `<ol class=\"amb-steps amb-steps--flow\">` inside an `.amb-stack`: two stops at least, in the order they happen. Never with `amb-steps--path` or `amb-steps--dated`.",
      "Each stop is `<li class=\"amb-step\">`, in this order: `<span class=\"amb-step__head\"><span class=\"amb-step__place\">Laptop</span><span class=\"amb-step__time\">+50 s</span></span>`, `<span class=\"amb-step__title\">` (what happens), `<span class=\"amb-step__text\">` (a sentence on it), then, on every stop but the last, `<span class=\"amb-step__hand\">`.",
      "The place is where it happens, three words and 20 letters at most: `Laptop`, `Build service`, `Customer`. Two stops in a row may share a place.",
      "The time is when the stop is reached, counted from the first: `0 s` on the first, then `+N s` under a minute (`+50 s`), `+N min` or `+N.N min` under an hour (`+4.3 min`), `+N h` or `+N.N h` after. Never a `.0`, never back. Give every stop its time, or none: a time is measured or taken from the source, never made up to fill a gap. With some times unknown, write the flow without times, say the wait you know in that stop's text, and leave Slow off (it is read against the times).",
      "The hand-off is the road to the next stop, one line of 72 letters at most: what travels, by what road, and the key that opens it if one does: `The code, by git push, key <code class=\"amb-step__key\">PUSH_KEY</code>`. One key at most. The last stop has none.",
      "A key is named, never given: `<code class=\"amb-step__key\">DEPLOY_TOKEN</code>`, a capital, then capitals, digits and `_`, 32 at most. The builder refuses anything else, so a value cannot reach the page.",
      "The stop where the time goes is `<li class=\"amb-step is-slow\">`, with `<span class=\"amb-chip amb-chip--warn\">Slow</span>` after its text and before its hand-off. One at most, only when the stops have times, and only on the stop with the largest wait from the one before. No other state: a flow is never `is-done` or `is-now`.",
    ],
    gives: "Each stop in order, the place it happens in, when it is reached after the first, what happens there, what travels to the next and by which key, and which stop is slow.",
  },
  {
    name: "Diagram", group: "Documents", part: "Architecture map", height: 820, width: 880, subtitle: "places, boxes and the roads between them, each road a row of its key",
    rules: [
      "A diagram is `<figure class=\"amb-chart\">` inside an `.amb-stack`, holding in this order: `<figcaption class=\"amb-chart__title\">` (what it shows, with a note that says how to read the arrows), `<div class=\"amb-diagram\">` holding one `<svg class=\"amb-diagram__drawing\" viewBox=\"0 0 320 396\" aria-hidden=\"true\">`, the key `<ol class=\"amb-list amb-list--keyed\">`, the boxes in words `<details class=\"amb-chart__figures\">`, then `<p class=\"amb-basis\">`.",
      "The frame is always 320 units wide, and H, its height, 120 to 480. One to four lanes, two to eight boxes, one to ten roads: a system larger than that is two diagrams.",
      "The drawing opens with its arrowhead, exactly so, `shop` replaced by a word of the diagram's own: `<defs><marker id=\"shop-head\" class=\"amb-diagram__head\" viewBox=\"0 0 10 10\" refX=\"10\" refY=\"5\" markerWidth=\"8\" markerHeight=\"8\" markerUnits=\"userSpaceOnUse\" orient=\"auto-start-reverse\"><path d=\"M0 0L10 5L0 10z\"/></marker></defs>`. Then the lanes, then the boxes, then the roads.",
      "A lane is a band across the frame, its name at its top left: `<g class=\"amb-diagram__lane\"><rect x=\"8\" y=\"100\" width=\"304\" height=\"84\"/><text x=\"18\" y=\"113\">Build</text></g>`: x 8, width 304, the name at x 18 and the rect's y and 13, 20 letters at most. Lanes stand one under the other. The name holds the band's top left corner, from x 16 to 20 and 7.5 a letter (`Server`, 6 letters, to x 65), and from the band's y and 3 to its y and 23: no road and no number stands there, a number 12 clear of it.",
      "A box is `<g class=\"amb-diagram__box\"><rect x=\"16\" y=\"132\" width=\"112\" height=\"44\"/><text class=\"amb-diagram__name\" x=\"72\" y=\"147\">Build job</text><text class=\"amb-diagram__line\" x=\"72\" y=\"162\">Tests, ships</text></g>`: 44 tall, 96 to 288 wide, wholly inside one lane and 28 or more under its top; the words at x the rect's x and half its width, the name at y and 15, the line at y and 30 (a name alone at y and 22). A name is (width less 12) / 8 letters at most and a line (width less 12) / 7.2: 12 and 13 in a box 112 wide. Two columns fit: x 16 and x 192, each 112 wide.",
      "A road is `<g class=\"amb-diagram__road\"><polyline points=\"72,176 72,232\" marker-end=\"url(#shop-head)\"/><g class=\"amb-diagram__mark\"><circle cx=\"72\" cy=\"204\" r=\"12\"/><text x=\"72\" y=\"204\">2</text></g></g>`. Its first point is on one box's edge and its last on another's, the arrow at the last; every leg runs straight across or straight down. A road both ways takes `amb-diagram__road--both` and `marker-start=\"url(#shop-head)\"` as well. A road a key opens takes `amb-diagram__road--locked`, and its number is drawn filled.",
      "Roads never cross or touch, never run through a box or over a lane's name, and two ends on one box stand 16 apart. A road's number sits on its line, 28 along from an end with an arrow and 16 from a plain one, 12 clear of every box and 28 from any other number; numbers run 1, 2, 3 in the order the roads are drawn. Leave 60 units between two boxes a road joins, so its number fits.",
      "The key: one row a road, in number order: `<li class=\"amb-row\"><span class=\"amb-key amb-key--locked\">1</span><span class=\"amb-row__text\"><span class=\"amb-row__title\">Editor to Build job</span><span class=\"amb-row__sub\">The code, by git push</span></span><span class=\"amb-row__trail\"><code class=\"amb-row__key\">PUSH_KEY</code></span></li>`. The title is the two boxes, `From to To` the way the arrow runs; a road both ways is `A and B`, A the box at its first point; the second line what travels and by what road. A locked road is `amb-key--locked` and ends with its key's name; an open road is a plain `amb-key` and has none.",
      "The boxes in words: `<details class=\"amb-chart__figures\"><summary>The boxes in words</summary><table class=\"amb-table\">`, its head `Box`, `Group`, `What it is`, then a line a box in the order they are drawn: `<tr><th scope=\"row\">Build job</th><td>Build</td><td>Tests, ships</td></tr>`. The builder holds every word against the drawing.",
      "A key is named, never given: capitals, digits and `_`. No colour, no word on a road and no other shape on the drawing.",
    ],
    gives: "The places, the boxes in each and what each is, and for every road its two ends, which way it runs, what travels on it and the key that opens it.",
  },
  {
    name: "Register", group: "Documents", part: "Action register", height: 420, subtitle: "who, what, by when, state",
    rules: [
      "The action register is `<table class=\"amb-table amb-table--stack amb-table--register\">` inside an `.amb-stack`, with a `<caption>`.",
      "Its four headings are `Action`, `Owner`, `Due`, `State`, in that order, each `<th scope=\"col\">`. The builder refuses any others.",
      "A line is `<th scope=\"row\">` (what is to be done, opening with a verb), then `<td data-label=\"Owner\">` (a name or a role, never empty), `<td data-label=\"Due\">` (a date as `DD Mon YYYY`), `<td data-label=\"State\">` (a chip). The builder refuses a line without an owner, a date or a state.",
      "The state is a word in a chip: `<span class=\"amb-chip amb-chip--neg\">Overdue</span>`, `<span class=\"amb-chip amb-chip--warn\">Due</span>`, `<span class=\"amb-chip\">Open</span>`, `<span class=\"amb-chip\">Watch</span>` (something to keep an eye on, nothing to do yet), `<span class=\"amb-chip amb-chip--pos\">Done</span>`. One word, one look: the builder refuses `Open` drawn as a warning. An action that is pressing and not yet late is `Due`.",
      "In a report the register is the last section.",
      "A reason goes on a second line inside the action's cell: `<span class=\"amb-table__sub amb-muted\">Why it matters, in a line.</span>`.",
      "Order by consequence: overdue first, then due, then open, then watch, done last.",
      "When nothing is open, say so in one `<p class=\"amb-empty\">` and give the next date. Never leave the register out.",
    ],
    gives: "Each action, its owner, its date and its state.",
  },
  {
    name: "ChangeMarks", group: "Documents", part: "Change marks", height: 300, subtitle: "new, changed, removed: on a draft only",
    rules: [
      "Three marks, each on the words themselves: `<ins class=\"amb-new\">` for words that are new, `<mark class=\"amb-changed\">` for words that changed, `<del class=\"amb-removed\">` for words that were removed. The builder refuses a bare `<ins>`, `<mark>` or `<del>`.",
      "Mark the changed words, not the block: never a `New` chip on a section, a tile or a line.",
      "Say once, in an `.amb-notice` above the first mark, which version the marks are measured against and what each one means. The builder refuses marks on a page with no notice.",
      "Marks are for a draft under review. The issued page carries none: build the draft and the final from one body, with the marks taken out.",
      "Each mark has a form of its own (a line under, a broken line under, a line through), so it reads without colour.",
    ],
    gives: "The changed words, and the version they are compared with.",
  },
  {
    name: "Dashboard", group: "Data", height: 800, width: 1180, subtitle: "a page of figures: headline, tiles, panes in a grid",
    summary: "A dashboard is a page of figures that is watched from month to month: one shell with no frame, a headline that says what the figures say, then tiles and panes in one grid. One column on a phone, two from 720px, twelfths from 960px.",
    doc: "DocDashboard",
    pick: () => DASH_SKELETON,
    rules: [
      "A dashboard is one `.amb-shell` with a `data-mood` and no `.amb-frame`. Inside `<main class=\"amb-screen\">` stand the headline (`<header class=\"amb-hero amb-hero--doc amb-mesh\">`, see Headline) and then one `<div class=\"amb-dash\">`. The builder refuses a dashboard in a frame, two grids, and a page that is a dashboard and a document at once.",
      "Straight inside `.amb-dash` stand only `.amb-tiles` (the figures at the head, and a rates strip) and `<section class=\"amb-pane\">`. The builder refuses anything else: put it inside a pane.",
      "A pane opens with `<h2 class=\"amb-pane__title\">`: a short sentence that says what the pane shows (`Sales have risen for three months running`), not the name of the measure. Then one job: a chart, a table and its basis, or a list. The builder refuses a pane with no heading and a pane that is only a heading.",
      "A pane is a third of the width from 960px. `amb-pane--half` is a half, `amb-pane--wide` two thirds, `amb-pane--full` the whole width. One size a pane; the builder refuses two. Set sizes so each row adds up: wide and a plain pane, two halves, three plain panes, or one full.",
      "The `<h1>` states what the figures say, as a sentence with its figure: `October sales reached MYR 412,600.00, 11.8% up on last October`. What the page is goes in the chip above it: `Dashboard, October 2026`. The builder refuses a headline of fewer than four words.",
      "Every tile ends with `<span class=\"amb-basis\">` and every chart with `<p class=\"amb-basis\">`: the builder refuses one without. The first tile may be the large figure (see LeadFigure).",
      "The headline's figure, the first tile and the charts give the same figure. Work every total and every percentage out before you write it.",
      "A dashboard has no contents, no `.amb-doc`, no `.amb-sec`, no app bar and no dock, and takes no toast unless something on it copies.",
      "Start from the finished dashboard, `DocDashboard`, never from nothing. Never write a media query, a column count or a width.",
    ],
    gives: "The mood, the headline, the figures at the head, and each pane's sentence, size and part.",
  },
  {
    name: "Bars", group: "Data", part: "Bars", height: 640, subtitle: "figures side by side, from a true zero",
    rules: [
      "A bar chart is `<figure class=\"amb-chart\">` holding, in this order: `<figcaption class=\"amb-chart__title\">`, `<div class=\"amb-chart__plot\">`, a legend when there are two series, `<details class=\"amb-chart__figures\">`, and `<p class=\"amb-basis\">`. It stands inside an `.amb-stack` or a dashboard's pane.",
      "The title says what is measured, then a comma and the unit: `Sales by month, MYR '000`. The period, or the day the figures are as at, goes in `<span class=\"amb-chart__note\">` inside the title. The builder refuses a title with no unit.",
      "Write the figures first, as the table inside `<details class=\"amb-chart__figures\">`: one `<tr>` for each point (2 to 12), opening with `<th scope=\"row\">`, then one `<td class=\"is-num\">` for each series holding the number alone, as a reader reads it: with its comma (`12,490.80`) and the same number of decimal places down a column. A bar chart has one series, or two side by side. The builder refuses a chart with no table. Write `<details class=\"amb-chart__figures\" open>` to show the table from the start.",
      "The scale is `<ol class=\"amb-chart__scale\" aria-hidden=\"true\">`: three to six figures in equal steps, from the top of the axis down to `0`, each six characters at most and with its comma (`15,000`) (`<li>500</li><li>400</li><li>300</li><li>200</li><li>100</li><li>0</li>`). The top is a round number at or above the largest figure. A bar chart's scale always ends at `0`: the builder refuses any other foot.",
      "The drawing is `<svg class=\"amb-chart__marks\" viewBox=\"0 0 POINTS TOP\" preserveAspectRatio=\"none\" aria-hidden=\"true\">` holding one `<g transform=\"translate(0 TOP) scale(1 -1)\">`. POINTS is the number of lines in the table and TOP the first figure of the scale: for six months on a scale to 500, `viewBox=\"0 0 6 500\"` and `translate(0 500)`. The drawing is then in the data's own units, so you work no coordinate out.",
      "One series: the bar for point number i, counting from 0, is `<rect class=\"amb-series-1\" x=\"i.2\" y=\"0\" width=\"0.6\" height=\"FIGURE\"/>`, so `x` runs 0.2, 1.2, 2.2. Two series: the first is `x=\"i.14\" width=\"0.34\"` with `amb-series-1`, the second `x=\"i.52\" width=\"0.34\"` with `amb-series-2`, so `x` runs 0.14 and 0.52, 1.14 and 1.52. `height` is the figure itself, as the table gives it but without its comma (the table says `1,250.50`, the bar `height=\"1250.50\"`), and `y` is always `0`. The builder refuses a bar that is not on zero, not as tall as its figure, or out of its place, and names the line to write.",
      "The axis is `<ol class=\"amb-chart__axis\" aria-hidden=\"true\">`: one `<li>` for each point, four characters at most (`May`, `Q3`, `2027`), and three when there are more than eight points (`Jan`, `W9`). The table carries the full name.",
      "Bars of one series can say one thing (0.7.39). Focus: `amb-chart__dim` on each bar that is not the point (`<rect class=\"amb-series-1 amb-chart__dim\" …/>`), at least one bar left without it, and a legend of two lines, the bars in colour (`<span class=\"amb-legend__key amb-series-1\"></span>`) and the rest (`<span class=\"amb-legend__key amb-series-1 amb-chart__dim\"></span>`), each named for what it is (`Short of target`, `At or above target`). Values: `<ol class=\"amb-chart__values\" aria-hidden=\"true\">` between the drawing and the axis, one `<li>` a bar written exactly as its table cell, five characters at most (`102.4`, `9,999`) and three when there are more than eight bars (`999`, `9.5`): given longer figures, write the table in a larger unit (`MYR '000`) or leave the values out, and `class=\"amb-chart__dim\"` on the value of a bar out of focus. Target: `<polyline class=\"amb-chart__ref\" points=\"0,75 5,75\"/>` as the FIRST mark in the `<g>`, level across the whole drawing at the target, so the bars stand in front of it; the legend ends with `<li><span class=\"amb-legend__key amb-chart__ref\"></span><span class=\"amb-legend__name\">Target, 75</span></li>`, its figure as `points` has it; with no Focus, the series' own key comes first, named as its column is headed. The builder refuses each done any other way, and on two series or lines.",
      "A budget that differs point by point is a second series: the figure, then the budget, named for what it is (`Budget`). Say the gap in words, in a tile or the pane's heading.",
      "Two series need a legend straight after the plot: `<ul class=\"amb-legend\">` with one `<li><span class=\"amb-legend__key amb-series-1\"></span><span class=\"amb-legend__name\">2026</span></li>` for each, named exactly as the table's headings are, in their order. The builder refuses a chart of two series with no legend.",
      "A colour is a class and never an attribute: `amb-series-1` to `amb-series-4`, in the legend's order. Never write `fill`, `stroke` or a colour, and never use `amb-pos` or `amb-neg` on a mark: a series colour does not mean good or bad. The builder refuses each.",
      "Nothing but `<g>`, `<rect>` and `<polyline>` stands in the drawing: no text in it. A bar's value stands beside it in `amb-chart__values`. In a document or a dashboard the chart ends with `<p class=\"amb-basis\">`, and a provisional figure is marked in the table (see LeadFigure).",
      "Bars on one another are BarsStacked, and figures that can be a loss are BarsSigned: read their pages. Not in the system: a series of lines across bars (the one line across bars is a target), more than two series side by side, more than twelve points, a pie or a donut (ShareBar shows a whole and its pieces, and a length is read truer than an angle).",
    ],
    gives: "What is measured and its unit, the points and their figures, the top of the axis, and what the figures rest on.",
  },
  {
    name: "BarsStacked", group: "Data", part: "Bars that stack", height: 640, subtitle: "a whole and its pieces, point by point",
    rules: [
      "For a whole that has two or three pieces, at each of 2 to 12 points: orders by channel each month. One whole at one time is a ShareBar. Two figures to compare, neither part of the other, are two series side by side (Bars).",
      "It is the bar chart (Bars) with four differences. First, the plot: `<div class=\"amb-chart__plot amb-chart__plot--stacked\">`.",
      "Second, the table ends with one more column, headed `Total`: `<th scope=\"col\" class=\"is-num\">Total</th>`, and each line's last cell is its pieces added up. The builder adds them and refuses a Total that is wrong.",
      "Third, the bars: every piece is `x=\"i.2\" width=\"0.6\"`, its `height` is its figure, and its `y` is where the piece under it ends: `<rect class=\"amb-series-1\" x=\"0.2\" y=\"0\" width=\"0.6\" height=\"180\"/><rect class=\"amb-series-2\" x=\"0.2\" y=\"180\" width=\"0.6\" height=\"60\"/><rect class=\"amb-series-3\" x=\"0.2\" y=\"240\" width=\"0.6\" height=\"40\"/>`. A piece of 0 has no `<rect>`. The builder refuses a piece out of its place and names the line to write.",
      "Fourth, the legend is always there, one key for each piece in the table's order and none for the Total. The top of the scale is at or above the largest Total.",
      "Put the piece the reader must follow first: it stands on zero, so it is the only one whose change can be read by eye. Say the others' changes in words, in the pane's heading or a tile.",
      "The builder refuses a figure under zero here, and lines.",
    ],
    gives: "What is measured and its unit, the pieces' names and figures at each point, and what the figures rest on.",
  },
  {
    name: "BarsSigned", group: "Data", part: "Bars either side of zero", height: 600, subtitle: "figures that can be a loss",
    rules: [
      "For figures some of which are under zero: net cash by month, a change against last year. With none under zero, use Bars.",
      "It is the bar chart (Bars) with three differences. First, the plot: `<div class=\"amb-chart__plot amb-chart__plot--signed\">`.",
      "Second, the scale runs on below zero in the same equal steps, and its 0 is one of them, marked: `<li>40</li><li>20</li><li class=\"amb-chart__zero\">0</li><li>\u221220</li>`. The drawing is as tall as the scale runs: for 40 down to \u221220 and six points, `viewBox=\"0 0 6 60\"` and `<g transform=\"translate(0 40) scale(1 -1)\">`.",
      "Third, a bar under zero hangs from it: its `y` is its figure and its `height` the same figure with no minus, `<rect class=\"amb-series-1\" x=\"2.2\" y=\"-12.5\" width=\"0.6\" height=\"12.5\"/>`. A bar above zero is written as in Bars, `y=\"0\"`.",
      "In the table, the scale and the values a loss is written with the true minus, `\u221212.5`; in the drawing's `y` with a hyphen, `-12.5`.",
      "No colour says which way a figure went: the side it stands on and its minus do. Never `amb-pos` or `amb-neg` on a bar.",
      "The builder refuses a scale that runs below zero with no figure under it, one with no marked 0, a bar that does not hang from zero, and bars that also stack.",
    ],
    gives: "What is measured and its unit, the points and their figures with their minus signs, and what the figures rest on.",
  },
  {
    name: "LineGap", group: "Data", part: "Line with a gap", height: 640, subtitle: "a line that stops where a figure is missing",
    rules: [
      "For a line some of whose figures nobody has: a sensor that was off, a month not yet closed. It is Lines with two differences.",
      "First, the table: the missing figure's cell holds the two words `No figure`, `<td class=\"is-num\">No figure</td>`. Never leave it empty, never write 0 or a dash, and never guess the figure.",
      "Second, the line is drawn in runs, one `<polyline>` for each run of figures, all with the series' class: `<polyline class=\"amb-series-1\" points=\"0.5,3.1 1.5,3.2 2.5,3\"/><polyline class=\"amb-series-1\" points=\"7.5,3.4 8.5,3.2 9.5,3.1\"/>`. Keep each point's own `x`.",
      "A figure alone between two gaps is a dot: its point written twice, with one more class, `<polyline class=\"amb-series-1 amb-chart__dot\" points=\"5.5,3.6 5.5,3.6\"/>`.",
      "All the runs of the first series come first, then the second's. The legend has one key for each series, however many runs it has.",
      "The basis says why the figures are missing: `The front room's sensor was off on 7, 8 and 10 December.` The builder does not check that: you must.",
      "A series has two figures at least. The builder refuses a run that crosses a gap and writes out the lines to use.",
    ],
    gives: "What is measured, the points, each series' figures and which are missing and why.",
  },
  {
    name: "Lines", group: "Data", part: "Lines", height: 760, subtitle: "a figure over time, one to four series",
    rules: [
      "A line chart has the frame of a bar chart (see Bars): the title with its unit, the plot (scale, drawing, axis), the legend, the figures as a table, the basis. Only the marks differ.",
      "One `<polyline>` for each series, in the order of the table's columns: `<polyline class=\"amb-series-1\" points=\"0.5,6.1 1.5,6.1 2.5,5.85\"/>`. One point for each line of the table: its `x` is half way along its place (0.5, 1.5, 2.5 and so on) and its `y` is the figure itself. The builder refuses a line that leaves its figures and gives the `points` to write.",
      "One to four series, each with its class in order: `amb-series-1`, `amb-series-2`, `amb-series-3`, `amb-series-4`. Each class also gives the line its own make (whole, broken, dotted, a dash and a dot), so a line is told by more than its colour.",
      "Two or more series need `<ul class=\"amb-legend amb-legend--lines\">` straight after the plot: one `<li><span class=\"amb-legend__key amb-series-1\"></span><span class=\"amb-legend__name\">Term loan</span></li>` for each series, named exactly as the table's headings are. `amb-legend--lines` draws each key as its line; the builder refuses a line chart's legend without it.",
      "The axis starts at zero: the scale's last figure is `0`. Where zero would flatten the line (an exchange rate), the scale may end above zero, and then the title must say so in these words: `<span class=\"amb-chart__note\">The axis starts at 4.40, not zero.</span>`, with the scale's last figure as written, and the plot takes one more class: `<div class=\"amb-chart__plot amb-chart__plot--raised\">`, which draws the foot as a line of the scale and not as zero. The builder refuses a raised axis that is not said, and one without the class.",
      "On a raised axis the drawing is as tall as the axis runs: for a scale from 4.48 down to 4.40, `viewBox=\"0 0 6 0.08\"` and `<g transform=\"translate(0 4.48) scale(1 -1)\">`. The points stay the figures themselves (`0.5,4.468`).",
      "A figure that is missing is a gap, never a guess and never a 0: read LineGap. Two to twelve points.",
      "Never put bars and lines in one plot, and never a second scale: draw two charts.",
    ],
    gives: "What is measured and its unit, the points, each series' name and figures, and where the axis starts.",
  },
  {
    name: "ShareBar", group: "Data", part: "Share bar", height: 300, subtitle: "one whole in two to four pieces",
    rules: [
      "A share bar is `<figure class=\"amb-chart\">` holding, in this order: `<figcaption class=\"amb-chart__title\">` (what the whole is, a comma, the unit), `<svg class=\"amb-chart__share\">`, `<ul class=\"amb-legend\">`, and `<p class=\"amb-basis\">`. It stands inside an `.amb-stack` or a dashboard's pane.",
      "Its legend is its table. Each piece is `<li><span class=\"amb-legend__key amb-series-1\"></span><span class=\"amb-legend__name\">Wholesale</span><span class=\"amb-legend__value\">206.3</span><span class=\"amb-legend__share\">50%</span></li>`: the figure a number alone as a reader reads it (`4,746.50`), every piece to the same number of decimal places, the share a whole percentage. The builder refuses a share bar whose legend has no figures.",
      "Two to four pieces, largest first, and what is left last as `Everything else`. The classes run `amb-series-1` to `amb-series-4` in that order. Given five or more pieces, keep the three largest and add the rest up as `Everything else`: it stands last even when it is larger than the third, and the basis names what it holds. A piece under 3% of the whole joins it too. To show every piece, use meter rows (see Row).",
      "The bar is `<svg class=\"amb-chart__share\" viewBox=\"0 0 TOTAL 1\" preserveAspectRatio=\"none\" aria-hidden=\"true\">`, TOTAL being the pieces added up. Each piece is `<rect class=\"amb-series-1\" x=\"START\" y=\"0\" width=\"FIGURE\" height=\"1\"/>`: its `width` is its figure and its `x` is the sum of the figures before it. For 206.3, 123.8, 61.9 and 20.6: `x=\"0\"`, `x=\"206.3\"`, `x=\"330.1\"`, `x=\"392\"`, and `viewBox=\"0 0 412.6 1\"`. The builder refuses a piece that is not as long as its figure and names the line to write.",
      "Each share is its figure over the total, rounded to a whole percentage. The builder works each one out and refuses a share that differs.",
      "A pie and a donut are not in the system: this is the part for what a whole is made of. For more than four pieces, or names too long for a legend, use meter rows (see Row).",
      "A piece's colour says which piece it is, never whether it is good or bad. Say that in the pane's heading.",
    ],
    gives: "What the whole is and its unit, each piece's name and figure, and what the figures rest on.",
  },
  {
    name: "Legend", group: "Data", part: "Legend", height: 130, subtitle: "a key and a name for each series",
    rules: [
      "A legend is `<ul class=\"amb-legend\">`, straight after the drawing it explains, inside the same `<figure class=\"amb-chart\">`.",
      "Each series is `<li><span class=\"amb-legend__key amb-series-1\"></span><span class=\"amb-legend__name\">Name</span></li>`. The classes run `amb-series-1`, `amb-series-2`, `amb-series-3`, `amb-series-4` in the order the series are drawn, and the names are the headings of the chart's table, word for word.",
      "Under a line chart the legend is `<ul class=\"amb-legend amb-legend--lines\">`, which draws each key as its line. Under bars and a share bar it is plain.",
      "Under a share bar each item also carries `<span class=\"amb-legend__value\">` and `<span class=\"amb-legend__share\">` (see ShareBar), and the legend becomes a list of lines. Under a calendar the key is the mark itself (see Calendar). Under a year of nights each item's key takes the kind of its place and ends with its nights, `<span class=\"amb-legend__value\">`, and no share (see Year).",
      "A chart of one series needs no legend: its title names it. A chart of two or more must have one; the builder refuses it without.",
      "Four series at most. The fourth is a neutral: use it for everything else, the year before, or what is being compared against.",
    ],
    gives: "Each series' name, in the order drawn.",
  },
  {
    name: "Calendar", group: "Data", part: "Calendar strip", height: 480, subtitle: "a month by its weeks; a mark that grows with the count",
    rules: [
      "A calendar strip is `<figure class=\"amb-chart\">` holding, in this order: `<figcaption class=\"amb-chart__title\">`, `<table class=\"amb-cal\">`, `<ul class=\"amb-legend\">`, and `<p class=\"amb-basis\">`.",
      "The table has seven `<th scope=\"col\">` (`Mon` to `Sun`), then one `<tr>` of seven `<td>` for each week. A day outside the month is an empty `<td></td>`: work out which weekday the month starts on.",
      "A day is `<td>14<span class=\"amb-cal__mark amb-cal__mark--2\"></span><span class=\"amb-vh\">49 orders</span></td>`: its date, one mark, and its figure in words for a reader who cannot see the mark. The builder refuses a day without its words.",
      "Four sizes of mark, by how much happened that day: `amb-cal__mark` alone is hollow, for none; `amb-cal__mark amb-cal__mark--1`, `amb-cal__mark--2` and `amb-cal__mark--3` grow. Size carries it, so it reads without colour. Choose the three bands so that each holds about a third of the days that have a count: put those days' counts in order and cut the list in three (`1 to 3`, `4 to 6`, `7 or more`).",
      "The legend says what each size stands for: one `<li><span class=\"amb-cal__mark amb-cal__mark--2\"></span><span class=\"amb-legend__name\">40 to 59</span></li>` for each size used, smallest first. The builder refuses a calendar whose legend leaves a size out.",
      "The title says what is counted and the month (`Orders by day, October 2026`), and its note gives the count in words: `<span class=\"amb-chart__note\">1,336 orders. None on the four Sundays.</span>`. The builder refuses a calendar with no note.",
      "One month a calendar. For several months, use Lines or Bars by month.",
    ],
    gives: "The month, each day's count, the three bands, and the total in words.",
  },
  {
    name: "Year", group: "Data", part: "Year of nights", height: 760, subtitle: "every night of a year, a row a month, each stretch in its place's kind",
    rules: [
      "A year is a listing, not a chart: it stands in an `.amb-stack` under its `<h2 class=\"amb-section\">`, never in a `<figure class=\"amb-chart\">`. It is `<ol class=\"amb-year\" role=\"list\" aria-label=\"Every night of 2026\">`, the year in its label, and straight after it its key.",
      "Twelve rows, `Jan` to `Dec`. Each is `<li><button type=\"button\" class=\"amb-year__month\">`, which opens the month (`<div class=\"amb-year__month\">` where a tap opens nothing), and holds three things in this order: `<span class=\"amb-year__name\">Jan</span>`, the strip, the count. A month with no nights keeps its row: its strip holds the track alone and its count is `0`.",
      "The strip is `<svg class=\"amb-year__nights\" viewBox=\"0 0 31 1\" preserveAspectRatio=\"none\" aria-hidden=\"true\">`, the same `viewBox` in every month, so a date stands under the same date of the month above. The track comes first in it, as long as the month: `<rect class=\"amb-year__track\" x=\"0\" y=\"0\" width=\"31\" height=\"1\"/>`, its `width` `31`, `30`, or `28` for February (`29` in a leap year).",
      "After the track comes one `<rect>` for each stretch of nights. Three nights from the 3rd are `<rect class=\"amb-kind-1\" x=\"2\" y=\"0\" width=\"3\" height=\"1\"/>`: `x` is the day of the first night less 1, `width` is how many nights, `y` is `0` and `height` is `1`, all whole numbers. A stay that runs into the next month is a stretch in each month. Two stretches never share a night.",
      "A stretch takes the kind of its place, `amb-kind-1` to `amb-kind-6`, by the order of the app's own list of places (see Kinds). Every stretch has a kind, or none has: where there are no places to tell apart, leave out the classes and the key, and the nights take the colour of a chart's first series.",
      "The count ends the row: how many nights are drawn, then the words a reader hears, with a space before them, `<span class=\"amb-year__count\">10<span class=\"amb-vh\"> nights, most in Riverside</span></span>`. Write ` nights, all in Riverside` where the month had one place, ` night, all in Riverside` for one night, and ` nights` alone for none. Where no place has more nights than every other, name those that share the most: ` nights, most in Harbour and Old Town`.",
      "The key is `<ul class=\"amb-legend\">` with one item for each place drawn: `<li><span class=\"amb-legend__key amb-kind-1\"></span><span class=\"amb-legend__name\">Riverside</span><span class=\"amb-legend__value\">37<span class=\"amb-vh\"> nights</span></span></li>`. Its figure is the place's nights in the whole year. The key is what says each hue in words, so the builder refuses a year of kinds with no key, a key that leaves out a kind, and a figure that is not what the year draws.",
      "The month open in the record beside the year carries `aria-current=\"true\"` on its button, one at most: its track turns to the surface by itself.",
      "For how much happened on each day of one month, use Calendar. For who or what starts on which day, use Agenda.",
    ],
    gives: "The year; each stay's first night, how many nights and its place; and the app's own list of places, in its order.",
  },
  {
    name: "RatesStrip", group: "Data", part: "Rates strip", height: 260, subtitle: "several rates and their moves on one surface",
    rules: [
      "A rates strip is `<div class=\"amb-tiles amb-tiles--strip\">` holding two to eight `.amb-tile` and then, as its last child, one `<p class=\"amb-basis\">` for them all: whose rates they are and as at when. The builder refuses a strip that does not end with its basis.",
      "Each tile is a rate: `.amb-tile__label` (what it is, two or three words), `.amb-tile__figure` with its unit in `<span class=\"amb-unit\">` (`MYR`, `% p.a.`), and `.amb-tile__delta` (how it moved, in words: `75 bp lower than September`, `No change`). No basis inside a strip's tile and no sparkline.",
      "A move in a strip is said in words and is always `amb-muted`: higher is good for a deposit and bad for a loan, so a colour would mislead. The builder refuses `amb-pos`, `amb-neg` and `amb-warn` in a strip.",
      "Given no source for the rates, the basis opens with `Unverified` and says that no source was given.",
      "A rate by the year is `% p.a.` and a change in it is in `bp`. Give every rate of one kind the same number of decimals.",
      "The strip wraps to more lines where there is no room and never scrolls sideways. It stands inside an `.amb-stack`, or straight in a dashboard's grid, where it takes the whole width.",
      "It is not for money totals: figures that need a basis each are plain Tiles.",
    ],
    gives: "Each rate's name, unit, figure and move, and one basis for the strip.",
  },
  {
    name: "LeadFigure", group: "Data", part: "Large and provisional figure", height: 420, subtitle: "the one number the page is about; a figure that may still move",
    rules: [
      "The large figure is the first tile of its `.amb-tiles` with one more class: `<div class=\"amb-tile amb-tile--lead\">`. Its figure is set twice the size of the others and it takes two tiles' width where there is room. Everything else in it is a tile's (see Tiles): label, figure, delta, basis.",
      "One large figure a page, and it is the figure the headline gives. The builder refuses a second, and one that is not first.",
      "A provisional figure is a number that may still move (a month whose books are not closed). Wrap the number alone in `<span class=\"amb-prov\">`: `<span class=\"amb-tile__figure\"><span class=\"amb-unit\">MYR</span> <span class=\"amb-prov\">412,600.00</span></span>`, or in a table cell `<td class=\"is-num\"><span class=\"amb-prov\">412.6</span></td>`. It draws a broken edge round the number.",
      "A provisional figure says so in words too, with the day it becomes final: the word `Provisional` stands in the same tile (in its basis or its delta), or in the basis of the same chart or table: `<span class=\"amb-basis\"><span class=\"amb-claim amb-claim--estimate\">Estimate</span> Provisional until the books close on 20 Nov 2026.</span>`. The builder refuses the broken edge without the word.",
      "Provisional is not an evidence word: the four stay Verified, Estimate, Assumption and Unverified. A provisional figure is an `Estimate` until it is final.",
      "Take the mark off when the figure is final. Never mark a whole tile, a row or a chart: the mark goes round the number.",
    ],
    gives: "The figure the page is about, and for a provisional one the day it becomes final.",
  },
  {
    name: "Deck", group: "Decks and print", height: 800, width: 1180, subtitle: "slides on one page: a cover, slides, section breaks",
    summary: "A deck is one page of 16:9 slides: one shell with no frame, one deck, the cover first. Each slide scales with its frame with no script, and prints on a page of its own shape.",
    doc: "DocDeck",
    pick: () => DECK_SKELETON,
    rules: [
      "A deck is one `.amb-shell` with a `data-mood` and no `.amb-frame`. Inside `<main class=\"amb-screen\">` stands one `<div class=\"amb-deck\">` and nothing else: no headline outside the slides, no `.amb-doc`, no `.amb-dash`, no app bar, no dock, and no toast unless something on it copies. The builder refuses a deck in a frame, two decks, and a page that is a deck and a document at once.",
      "What the speaker says over a slide goes straight after it: `<details class=\"amb-said\"><summary>Notes</summary><p>Start with the condition, not the saving.</p></details>`. Paragraphs alone, 1,200 letters at most, one set for a slide, and never `open`: a deck on a wall shows its slides alone. A tap opens one, the N key opens and shuts them all, and none is printed. Say there what the slide does not: never the slide's words again.",
      "Straight inside `.amb-deck` stand only `<section class=\"amb-slide\">` and those notes, and every slide holds one `<div class=\"amb-slide__face\">` with everything else inside it. The builder refuses anything else in the deck, and a slide with no face.",
      "The first slide is the cover (see SlideCover), and there is one. Its title is the page's one `<h1>`; every other slide's title is an `<h2>`.",
      "One mood for the whole deck, on the shell, chosen as for any page (the guide, section 3). Never a `data-mood` on one slide.",
      "Never write a size, a width, a zoom or a slide number. From a frame 960px wide the face is drawn at 960 by 540 and scaled up as one; under 960px it is as wide as its frame, keeps its type and grows taller. The deck counts its slides and draws each number in the foot.",
      "A slide that holds too much grows taller than 16:9 and is never cut. That is the sign to split it: check every slide at a laptop's width and see that each is the same shape.",
      "The right and left arrow keys go to the next slide and the one before. Printed, each slide takes a page of its own, 13.333in by 7.5in, in light, or in dark when its shell holds `data-theme=\"dark\"`.",
      "Start from the finished deck, `DocDeck`, never from nothing.",
    ],
    gives: "The mood, the finding for the cover, and each slide's one point.",
  },
  {
    name: "Slide", group: "Decks and print", part: "Slide", height: 760, width: 1180, subtitle: "the 16:9 face: a title that makes one point, a body, a running foot",
    rules: [
      "A slide is `<section class=\"amb-slide\"><div class=\"amb-slide__face\">` holding three things in this order: `<header class=\"amb-slide__head\">`, `<div class=\"amb-slide__body\">` and `<footer class=\"amb-slide__foot\">`. The builder refuses a face in any other form.",
      "The head holds `<p class=\"amb-slide__kicker\">` (which part of the deck this is: two or three words; it may be left out) and `<h2 class=\"amb-slide__title\">`. The title says what the slide shows, as one sentence of 4 to 16 words: `Interest falls most while the balance is highest`. Never the name of a subject (`The figures`): that is the kicker. The builder refuses a title of fewer than 4 words or more than 16.",
      "The body holds one part, or two. Two stand one over the other; `<div class=\"amb-slide__body amb-slide__body--two\">` sets exactly two side by side (one under the other on a phone). The builder refuses three parts, and `amb-slide__body--two` with one. A table with its basis, or any two things that are one job, count as one part inside `<div class=\"amb-stack\">`.",
      "What fits on a slide: four tiles; a table of six lines, its total counted; five steps, rows or points; three findings; one chart, or two side by side. Beside a verdict or another part, one fewer: three tiles, five lines, four steps. The builder refuses more. Show what makes the point and leave the rest to the paper behind the deck.",
      "A table on a slide with a cell over 40 letters holds its columns, so a change of words moves none of them: `<table class=\"amb-table amb-table--stack amb-table--even\">` (every `<td>` with its `data-label`), and on the head of each long column its share of the table in the hundred, `<th scope=\"col\" class=\"amb-col-50\">`: 20, 30, 40, 50 or 60. A column of figures (`is-num`) or days (`is-day`) keeps a width of its own and takes no share; leave one column of words without one, for the rest: the first, which names each line. A column of half the slide holds about 50 letters a line, and a table of four lines stays inside the slide with cells of two or three lines. The builder then counts the lines by their letters and refuses a table too tall for its slide, naming its deepest cell: shorten that cell, widen its column, or show fewer lines.",
      "A chart on a slide keeps its table of figures shut: `<details class=\"amb-chart__figures\">`, never `open`. It still ends with its basis, and every tile ends with `<span class=\"amb-basis\">`: the builder refuses one without.",
      "The foot is two spans: whose deck it is and its subject, then its standing and date: `<footer class=\"amb-slide__foot\"><span>Sample Trading Sdn Bhd: refinancing the term loan</span><span>Draft, 13 Nov 2026</span></footer>`. The same words on every slide: the builder refuses feet that differ. The deck draws the slide's number after them; never write one.",
      "A slide never takes `amb-mesh`: only the cover does, and the builder refuses it. The stylesheet draws every slide on its mood by itself: the mood floods the top of each slide behind its head and fades into the mood's wash, the ground the body stands on, where every ink, state and chart colour is measured; a tile there stands open under a hairline, while a verdict and a strip of tiles are glass. The head carries only the ink (the kicker is the ink too), and holds only the kicker and the title: the builder refuses anything else there.",
      "A slide stands in a deck (see Deck), even when it is the only one.",
    ],
    gives: "The slide's one point as its title, the part or two that show it, and the deck's running foot.",
  },
  {
    name: "SlideCover", group: "Decks and print", part: "Cover slide", height: 700, width: 1180, subtitle: "the deck's title block, low on the mood's mesh",
    rules: [
      "The cover is the deck's first slide: `<section class=\"amb-slide amb-slide--cover\"><div class=\"amb-slide__face amb-mesh\">`. The builder refuses a deck that opens with anything else, a second cover, and a cover's face without `amb-mesh`.",
      "On its face stand only these four, in this order: `<span class=\"amb-chip amb-chip--glass\">` (what this is and its date: `Deck, 13 Nov 2026`), `<h1 class=\"amb-hero__title\">`, `<p class=\"amb-hero__sub\">` (what follows from the finding, and any condition, in one or two sentences) and `<p class=\"amb-hero__time\">` (whose deck it is, and for whom). The chip, the sub and the time may be left out; nothing else may be added. The builder refuses anything else.",
      "The `<h1>` states the finding as a sentence with its figure: `Moving the term loan to Meridian Bank saves MYR 270,000.00 over five years`. Never the name of the subject. The builder refuses a title of fewer than four words.",
      "These are the same four lines as a document's headline (see Headline): a deck and the paper behind it open with the same words.",
      "A deck about a place or a thing may open with one photo, first on the face, before the words: `<figure class=\"amb-window\"><img class=\"amb-window__img\" src=\"./place.jpg\" width=\"1600\" height=\"900\" alt=\"What the picture shows\"></figure>`. It fills the right of the slide edge to edge, and stands over the words on a phone. No words go on it.",
      "The cover has no head, no body and no foot, and shows no number.",
      "On the mesh only the ink reads: never `amb-muted`, `amb-pos`, `amb-neg` or a second chip on the cover.",
    ],
    gives: "The finding, what follows from it, whose deck it is and its date.",
  },
  {
    name: "SlideBreak", group: "Decks and print", part: "Section break", height: 700, width: 1180, subtitle: "a slide that only says which part begins",
    rules: [
      "A section break is `<section class=\"amb-slide amb-slide--break\"><div class=\"amb-slide__face\">` holding only `<p class=\"amb-slide__kicker\">` (which part: `Part 1 of 2`), `<h2 class=\"amb-slide__title\">` (the part's name: two to four words) and `<p class=\"amb-hero__sub\">` (one line on what the part holds). The kicker and the line may be left out. The builder refuses anything else on it.",
      "It has no head, no body and no foot. Its ground is the whole of the mood's mesh, as the cover's is, and a short bar in the ink stands over the words; both are drawn by the class, so its face takes no `amb-mesh`.",
      "Use a break only in a deck of two or more parts, one before each part. A deck of five slides needs none.",
      "The slides of a part carry the part's name as their kicker: after the break `The figures`, each slide's kicker is `The figures`.",
      "A break's title is a name, so it is not held to four words. Every other slide's title is a sentence.",
    ],
    gives: "Which part begins, its name, and one line on what it holds.",
  },
  {
    name: "Paper", group: "Decks and print", height: 800, width: 1180, subtitle: "a document made for print: a cover, a sheet that grows, A4 pages",
    summary: "A paper is a document on a sheet: one sheet as wide as A4 that grows on a screen, and A4 pages in print, each with the running head and its page mark. No script and no style attribute sets either.",
    doc: "DocPaper",
    pick: () => PAPER_SKELETON,
    rules: [
      "A paper is a document (see Document) whose headline and `.amb-doc` stand on a sheet: `<div class=\"amb-paper\">`, straight inside `<main class=\"amb-screen\">`. Everything a document must do, a paper must do: sections with headings and ids, contents from four sections, a basis under every figure. The builder holds it to both.",
      "The sheet holds, in this order: `<header class=\"amb-paper__head\">` (see RunningHead), then the headline (`<header class=\"amb-hero amb-hero--doc amb-mesh\">`) unless a cover carries it, then `<div class=\"amb-doc\">`. The builder refuses anything else straight in the sheet.",
      "A cover is the same headline given a sheet to itself: add `amb-hero--cover` and move it out of the sheet, so that it stands straight in the screen and straight before `<div class=\"amb-paper\">`. Then the sheet holds no headline. Give a cover to a paper that goes to a board or runs to four pages or more; a short memo keeps its headline on the sheet. The builder refuses a cover anywhere else, and a cover with a second headline.",
      "Nothing on paper can be pressed or opened: no `<button>`, no `data-amb-copy`, no `data-amb-open`, and every chart's figures are shown, `<details class=\"amb-chart__figures\" open>`. The builder refuses each.",
      "`<section class=\"amb-sec amb-sec--page\">` starts that section on a new printed page and leaves the rest of the page before it empty. Use it only for a part that is taken out and read on its own (an appendix, a schedule), never on the first section. The builder refuses it on the first section and outside a paper.",
      "Never write a page number, the word `Page`, a height or a break of your own. On a screen the sheet grows with what it holds and is never cut. In print the browser makes the pages: a tile, a finding, a step, a chart and a table's line are never cut in two, and a heading stays with what follows it.",
      "Print is always light and the paper white, whatever the device is set to. Each page carries the running head and, in Edge and Chrome, its mark at the foot (`2 of 6`); other browsers print no mark.",
      "Start from the finished paper, `DocPaper`, never from nothing. Make a PDF only when one is asked for: print the built page from Edge or Chrome to PDF, with Margins left at Default and Headers and footers unticked. The page sets A4, its margins and its grounds itself.",
    ],
    gives: "The document, whose paper it is, its standing and date, and whether it takes a cover.",
  },
  {
    name: "RunningHead", group: "Decks and print", part: "Paper", height: 800, subtitle: "whose paper, its standing and date, at the top of every printed page",
    summary: "The running head is written once, as the sheet's first child, and repeats at the top of every printed page. This page shows the short form of a paper: its headline on the sheet, with no cover.",
    rules: [
      "The running head is the first child of the sheet, and is two spans: `<header class=\"amb-paper__head\"><span>Sample Trading Sdn Bhd: refinancing the term loan</span><span>Draft, 13 Nov 2026</span></header>`. The first says whose paper it is and its subject; the second its standing and its date. The builder refuses any other form.",
      "The second span carries a date as `DD Mon YYYY`, so every printed page says which version it is: `Draft, 13 Nov 2026`, `Final, 20 Nov 2026`. A marking such as `Confidential` goes before the standing in the same span. The builder refuses a head with no date.",
      "Write it once. In print it is repeated at the top of every page by the sheet itself; never copy it into the body.",
      "Keep each span short enough for one line: the first to about 60 characters, the second to about 30.",
      "The page mark at the foot of each printed page (`2 of 6`) is drawn in print and is not in the markup. Never write one.",
      "With no cover, the headline follows the running head on the sheet, as here, and its mesh fades into the paper.",
    ],
    gives: "Whose paper it is and its subject, and its standing and date.",
  },
  {
    name: "Approval", group: "Work", part: "Approval", height: 640, subtitle: "a decision with the figures that decide it",
    rules: [
      "An approval is `<article class=\"amb-task\">` inside an `.amb-stack`, in this order: `<div class=\"amb-task__head\"><span class=\"amb-task__kind\">Approval</span></div>`, then `<h3 class=\"amb-task__title\">` (what is asked, with its quantity and price), then `<div class=\"amb-task__figures\">` of one, two or four `.amb-stat` (one figure each), then one `<p class=\"amb-task__text\">`, then, if it was flagged, `<ul class=\"amb-task__flags\">`, then the controls or the decision.",
      "The figures that decide come first: what it is worth and what it earns (`Value`, `Margin`). Money is `MYR 4,944.00`: the code, commas in the thousands and two decimals. In an `.amb-stat__value` wrap the code: `<span class=\"amb-unit\">MYR</span> 4,944.00`.",
      "Each reason it was flagged is a chip in a list: `<li><span class=\"amb-chip amb-chip--warn\">Margin under 8.0%</span></li>`. A flag says the rule it fails, with its figure.",
      "The controls are two, in this order: `<div class=\"amb-task__acts\"><button type=\"button\" class=\"amb-pill amb-pill--sm\">Approve</button><button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet\">Refuse</button></div>`. The small pill approves; never a large pill or `amb-pill--accent` on a task: nothing on it is louder than its figure.",
      "Once decided, the controls go and a word takes their place: `<p class=\"amb-task__decided\"><span class=\"amb-chip amb-chip--pos\">Approved</span>By the desk lead at 14:31</p>`, or `<span class=\"amb-chip amb-chip--neg\">Refused</span>`. Never both the controls and the word.",
      "An approval carries no rule down its edge: that is a to-do's severity.",
      "Where approving needs a second key, the pill opens a sheet that asks for it: `data-amb-open=\"sheet-id\"`, and the sheet holds a `OneTimeCode`.",
    ],
    gives: "What is asked, its figures, why it was flagged, one line of reasons, and whether it is decided.",
  },
  {
    name: "ToDo", group: "Work", part: "To-do", height: 900, subtitle: "something to do, how pressing it is in a word",
    rules: [
      "A to-do is `<article class=\"amb-task amb-task--neg\">` inside an `.amb-stack`: the head (`.amb-task__kind` and the state's chip), `<h3 class=\"amb-task__title\">` (what to do, starting with a verb), optionally `<div class=\"amb-task__figures\">` of one or two `.amb-stat` (what is at stake), one `<p class=\"amb-task__text\">` (why, with its date), and up to three controls.",
      "A to-do may carry one meter for its figure: `<progress class=\"amb-meter\" max=\"5000\" value=\"2670\" aria-label=\"MYR 2,670.00 of the MYR 5,000.00 largest balance\"></progress>`, in the article itself, straight after its `.amb-task__figures` and before its text. It measures that figure against a stated whole: `max` is the whole and `value` the figure, both in the data's own units (`2670`, never `2.67`), and the `aria-label` says the measure in words, holding the stat's figure as the stat writes it and the whole. `value` is that figure's number (MYR 2,670.00 is `2670`, 86% is `86`) and `max` the number of the whole the label names (MYR 5,000.00 is `5000`). With two figures the meter measures one, and the label names which. The builder refuses a meter with no figures block, one that is not straight after it, a second meter, no `aria-label`, a label that leaves the figure out (it is found as a number of its own: 3 is not in 13 or in 30), a label that names no whole, a `value` that is not the figure's number, a `max` that is not the whole's number, a `value` above `max`, a `max` of 0, a meter on an approval (its figures decide it; they are not a share of anything) and a meter on a `Done` to-do.",
      "What a figure means is said in the section's note, never in a `title` on the stat: only a hover shows a `title`.",
      "Its state is one of the action register's five words, and the rule down its edge goes with the word: `Overdue` is `amb-task--neg` with `<span class=\"amb-chip amb-chip--neg\">Overdue</span>`; `Due` is `amb-task--warn` with `amb-chip--warn`; `Open` takes no modifier and a plain `amb-chip`; `Watch`, something to keep an eye on with nothing to do yet, takes no modifier, a plain `amb-chip` and only links to look, and is not counted as waiting; `Done` is `amb-task--pos` with `amb-chip--pos`. The builder refuses any other word and a rule that disagrees with its word.",
      "Its controls are one to three in `<div class=\"amb-task__acts\">`, the way there first, then what helps it along. Each is a small quiet pill named by what it does, and no two share a name: a button, `<button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet\">Send a reminder</button>`; a copy, `<button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet\" data-amb-copy=\"Juniper Kitchens: order 0402, MYR 2,670.00, was due on 10 Nov 2026.\">Copy the reminder</button>`; or a link, `<a class=\"amb-pill amb-pill--sm amb-pill--quiet\" href=\"#orders\">Their orders</a>`. With more than one, they share their line and wrap where they must, a control that wraps taking its line. The builder refuses a fourth, a filled pill beside another, and two of one name.",
      "A copy holds the whole message as it is sent, with money as section 6 writes it (`MYR 2,670.00`), never its own words. A link to a place in this app takes that place's address, `href=\"#orders\"`; a link to another app takes its whole address, `href=\"https://accounts.example.com/new\"`, and its words name the app: `Record it in Accounts`. It opens where it is, never with `target`. The builder refuses a link with no `href`, one that is a stand-in (`#`, `...`), a `target`, and an empty copy.",
      "A to-do that is `Done` has no control. A to-do to `Watch` has nothing to do yet, so it keeps only links to look, one to three `<a class=\"amb-pill amb-pill--sm amb-pill--quiet\" href=\"#orders\">Their orders</a>`, never a button. Once something is to be done, it is `Open` or `Due`.",
      "Order a list of to-dos by state: Overdue, Due, Open, Watch, Done.",
    ],
    gives: "What to do, its state, why, what is at stake, and up to three controls: the way there, then what helps (a copy, its rows, a link to another app).",
  },
  {
    name: "InboxRow", group: "Work", part: "Inbox row", height: 340, subtitle: "an item that waits, its age and one action",
    rules: [
      "Inbox rows are a `<ul class=\"amb-list amb-list--ruled\">` of `<li><button type=\"button\" class=\"amb-row\">`: the whole row is one tap. Never a second control inside the row.",
      "Inside the row: a `.amb-thumb` with the sender's initials, `<span class=\"amb-row__text\">` with the title (what waits, as a sentence) and the second line (who, then a comma and what kind: `Tide Provisions, a question`), then `<span class=\"amb-row__trail amb-row__trail--stack\"><span class=\"amb-row__age\">12 min</span><span class=\"amb-row__act\">Answer</span></span>`.",
      "The age is how long it has waited, written short: `Now`, `12 min`, `3 h`, `2 d` or `1 wk`. Never `ago` and never a date: the oldest waits longest. The builder refuses any other form.",
      "The action is the one thing the tap does, one word: `Answer`, `Match`, `Reply`, `Approve`.",
    ],
    gives: "For each item: who sent it, what waits, its kind, how long it has waited, and what the tap does.",
  },
  {
    name: "Journal", group: "Work", part: "Journal", height: 420, subtitle: "what was done to a record, newest first",
    rules: [
      "A journal is `<ol class=\"amb-journal\">` inside an `.amb-stack`, each entry a `<li class=\"amb-journal__entry\">`.",
      "An entry opens with `<p class=\"amb-journal__meta\">`: `<time datetime=\"2026-11-14T14:12\">14 Nov 2026, 14:12</time>`, then `<span class=\"amb-journal__ref\">ORD 0418</span>`, then `<span class=\"amb-journal__kind\">Price asked</span>`. Then `<p class=\"amb-journal__text\">` (what changed, in a sentence, with the figures before and after) and `<span class=\"amb-journal__by\">` (who, and how).",
      "The date is `DD Mon YYYY, HH:MM` on the 24-hour clock, and `datetime` gives the same moment as `YYYY-MM-DDTHH:MM`. Newest first: the builder refuses an entry older than the one after it.",
      "A journal records; it never asks. Something still to do is a to-do.",
    ],
    gives: "For each entry: when, the record's reference, what kind of change, the change, and who made it.",
  },
  {
    name: "Age", group: "Work", part: "A time that ages", height: 300, subtitle: "a time that says how long ago it was, and keeps saying it",
    rules: [
      "An age is a `<time>` with `data-amb-age`: `<time datetime=\"2026-12-05T11:02+08:00\" data-amb-age>2 min ago</time>`. The `datetime` is the moment whole, with its offset (`+08:00`) or `Z`, so every device counts from the same moment.",
      "Write its words as they stand when the page is drawn (`2 min ago`), so a page whose script has not run still says something true. The script then writes it again at once, every 30 seconds, and whenever the page is shown again.",
      "Bare, it says how long ago, on one ladder: `just now` under a minute, `N min ago` to 89, `1 hour ago` to `47 hours ago`, then `2 days ago` and on. `data-amb-age=\"plain\"` says how long instead, for a time something has run: `under a minute`, `14 min`, `1 hour`, `3 hours`, `2 days`.",
      "`data-amb-stale=\"30\"` beside it, in whole minutes from 1 to 1440: from that age on its words end `, may be out of date`, and `<html>` carries `data-amb-aged`, which stops anything that pulses, so a page left open never looks busy. Put it on the one time that says when the page was drawn, in its hero.",
      "A moment still to come keeps the words as written. An age is words alone: no colour and no style, and it stands in a line of words (a row's second line, a hero's time), never in an item's short age (`12 min`), which the app writes.",
      "The builder refuses `data-amb-age` off a `<time>` or in an item's age, a value other than bare or `plain`, a `datetime` missing or with no offset, an age with no words, and `data-amb-stale` with no age beside it or outside 1 to 1440.",
    ],
    gives: "The moment, with its offset, and the words as they stand when the page is drawn.",
  },
  {
    name: "Tree", group: "Work", part: "Tree of introductions", height: 520, subtitle: "who brought whom, any number of people",
    rules: [
      "A tree is `<ul class=\"amb-tree\" role=\"list\" aria-label=\"Who brought whom\">` inside an `.amb-stack` (or `aria-labelledby` the heading over it). Each first person is an `<li>` holding their box and, if they brought anyone, `<ul class=\"amb-tree__sub\" role=\"list\" aria-label=\"Brought by Kite Grocers\">` of the people they brought, each an `<li>` the same way. `role=\"list\"` keeps each a list for a screen reader on an iPhone, and the label says who brought them.",
      "A box is `<div class=\"amb-tree__box\"><span class=\"amb-tree__name\">Kite Grocers</span><span class=\"amb-tree__word\">Member</span></div>`: the name, then one to three words under it, 24 characters at most counting spaces, that say where they stand (`Member`, `Paused`, `New this month`). Nothing else stands in a box or beside it.",
      "When a tap opens that person, the box is a link to their page, `<a class=\"amb-tree__box\" href=\"#kite-grocers\">`, or a button that opens their sheet, `<button type=\"button\" class=\"amb-tree__box\" data-amb-open=\"sheet-kite-grocers\">`, holding the same two spans. Where their record stands open beside the tree, that one box carries `aria-current=\"true\"` and takes the well's ground.",
      "The lines are drawn for you: each box joins whoever brought them. Never draw a line, an arrow or an indent of your own.",
      "Six generations at most, so a phone keeps room for the names. A deeper branch goes on in a second tree, headed by the sixth, who stands in both: `<ul class=\"amb-tree\" role=\"list\" aria-label=\"Who Willow Bar brought\">`. Each person stands once in a tree, so two of one name are told apart in the name (`Kite Grocers, Port Street`). The builder refuses a seventh generation, a name twice, an empty `amb-tree__sub`, a list without its role or label, a box without its word, and two boxes current.",
      "The tree runs down the page at every width and never scrolls sideways; where there is room, the first people stand in columns side by side.",
    ],
    gives: "Each person's name, a word for where they stand, and who brought them.",
  },
  {
    name: "Agenda", group: "Work", part: "Agenda", height: 760, subtitle: "a calendar of names: who falls due on which day",
    rules: [
      "An agenda is `<div class=\"amb-agenda\">` inside an `.amb-stack`, under the stack's `<h2 class=\"amb-section\">`, which says once what a chip's figure is: `<h2 class=\"amb-section\">Who to approach next <span class=\"amb-section__note\">owed, or what the next order earns</span></h2>`. It holds, in this order and nothing else, its rails, `<div class=\"amb-agenda__rails\">`, then `<ol class=\"amb-agenda__dows\" aria-hidden=\"true\">` of the seven heads `Mon` to `Sun`, then the weeks, `<ol class=\"amb-agenda__days\" role=\"list\" aria-label=\"Five weeks from Monday 09 Nov 2026\">`. Rails alone, or weeks alone, is an agenda too. Every list of days and of names carries `role=\"list\"`, which keeps it a list for a screen reader on an iPhone.",
      "A rail holds the names that sit on no day: `<div class=\"amb-agenda__rail amb-agenda__rail--neg\"><h3 class=\"amb-agenda__head\">Owes money <span class=\"amb-agenda__count\">1</span></h3>` then its chips. Its word says what it holds, its count is the number of names on it, and its tone goes on the edge only: `amb-agenda__rail--neg` for money owed, `--warn` for past their day, none for the rest. Leave a rail out when nobody is on it.",
      "The weeks are one to six whole weeks from a Monday, seven `<li class=\"amb-agenda__day\">` each: `<time class=\"amb-agenda__date\" datetime=\"2026-11-09\"><span class=\"amb-agenda__dow\">Mon</span> 09 Nov</time>`, the day always in two digits, then the day's chips if any. Today is `is-today` and its date opens with the word, `Today, <span class=\"amb-agenda__dow\">Sat</span> 14 Nov`; each day before it is `is-past` and holds nobody: what fell due before today goes on a rail.",
      "A name is a chip, `<ul class=\"amb-agenda__chips\" role=\"list\"><li><button type=\"button\" class=\"amb-agenda__chip\" data-amb-open=\"due-kite-grocers\"><span class=\"amb-agenda__name\">Kite Grocers</span><span class=\"amb-agenda__figure\">MYR 410.00</span></button></li></ul>`, and a tap opens its figures in a sheet that stands after the shell, `<dialog class=\"amb-sheet\" id=\"due-kite-grocers\">`, as the markup above shows. Nothing opens on hover. An app may fill one sheet for every chip, but the page always holds the sheet its chips open.",
      "A name may open with the dot of its kind (0.7.93), so a calendar of stays says each stay's area by hue as well as by word. The kind goes on the chip, the dot stands first in it, and its second line opens with the word that hue stands for, then a comma: `<button type=\"button\" class=\"amb-agenda__chip amb-kind-1\" data-amb-open=\"stay-river-house\"><span class=\"amb-chip__dot\"></span><span class=\"amb-agenda__name\">River House</span><span class=\"amb-agenda__figure\">Riverside, 3 nights</span></button>`. The kinds follow the order of the app's own list (see Kinds), and a kind has one word on every chip. The builder refuses a kind with no dot, a dot with no kind, a kind said by its hue alone, and one kind under two words.",
      "The sheet's body is `<div class=\"amb-tiles\">` of its figures, the first naming what the chip's figure is (`Owed` on a rail of money owed, `Next order earns` elsewhere), then how often they order (`Usual gap`, `12 days`), then `<p class=\"amb-field__hint\">Last ordered on 02 Nov 2026.</p>`.",
      "Each name stands once, on its rail or on its day; a stay, which opens with its kind, may stand again on another day. A figure is on every chip or on none, money written `MYR 410.00`. The builder refuses a name twice, a rail with no word or a count that disagrees with it, the parts out of order, a week that does not start on Monday, a date that does not read its day in two digits, a name on a day gone by, weeks with nobody on them and no today, a list without `role=\"list\"`, and a chip without its button or the sheet it opens.",
      "From 820px of its own width the weeks stand as a grid of seven columns, today edged in the accent, each day's cell holding a figure such as `MYR 12,670.00` whole; narrower, they are a list of the days that hold a name, with today, the weekday said beside each (the owner's answer of 23 Nov 2026: 820, not 720, where a cell split a figure). It never scrolls sideways.",
    ],
    gives: "The rails and the names on each; the first Monday and today; each day's names; each name's figure and the figures in its sheet.",
  },
  {
    name: "Thread", group: "Work", part: "Thread", height: 1040, subtitle: "a conversation about one record",
    rules: [
      "A thread is `<ol class=\"amb-thread\" aria-label=\"Messages with Harbour Mart\">` inside an `.amb-stack`. Each line is `<li class=\"amb-msg\">` (theirs) or `<li class=\"amb-msg amb-msg--mine\">` (mine), holding `<p class=\"amb-msg__text\">` and then `<p class=\"amb-msg__meta\">`.",
      "The meta line is who and when: `<span>Harbour Mart</span><time datetime=\"2026-11-14T14:12\">14:12</time>`. Mine is `<span>You</span>` and then its state: `<span class=\"amb-msg__state\">Sending</span>`, `Sent`, `Seen` or `Not sent`. A line edited says so between the two: `<span>You</span><span>Edited</span><time ...>`. Nothing else stands in a meta: no second state, no Seen or Sent outside the state, no sign that someone is typing (that is the typing line under the thread), no words loose in it.",
      "A line not sent is `<li class=\"amb-msg amb-msg--mine is-error\">`. Its words open its menu (0.7.68), whose first row is `<button type=\"button\" class=\"amb-menu__item\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-send\"/></svg>Send again</button>`, then `Copy` and `Delete`; or its words stay a `<p>` and its meta ends with `<button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet\">Send again</button>`. Never both, and never a row of reactions in its menu.",
      "Seen and its ticks (0.7.61): once the other side has opened a line of mine, its state is `<span class=\"amb-msg__state is-seen\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-checks\"/></svg>Seen</span>`, drawn in the accent; before that `<span class=\"amb-msg__state\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-check\"/></svg>Sent</span>`. The word always stands: the ticks are never alone. `is-seen` goes on Seen and nothing else; Sending and Not sent carry no tick. Never `Read` or `Delivered`: the builder refuses them.",
      "Reactions (0.7.61): the reactions to a line stand after its meta, `<p class=\"amb-msg__rx\"><span class=\"amb-chip\">\u{1F44D}<span class=\"amb-vh\">, from Harbour Mart</span></span></p>`: one or two chips, one from each side, an emoji and who in words a reader hears (this side's own is `, from you`). An emoji is one character drawn as an emoji: no skin tone and no joined pair, and a heart carries its variation selector, `\u2764\uFE0F`. Nothing in them acts. Never on a line still Sending or Not sent.",
      "To choose a reaction, a row stands first in a line's acts: `<span class=\"amb-react\" role=\"group\" aria-label=\"React\">` holding two to six `<button type=\"button\" class=\"amb-react__opt\" aria-pressed=\"false\" aria-label=\"Thumbs up\">\u{1F44D}</button>`, each an emoji with its name. The one this side chose is `aria-pressed=\"true\"` (one at most), and it is the chip `, from you` under the line, the same emoji: neither stands without the other. The app sets it when its choice is kept, and a second choice takes the place of the first. The keyboard's ring on a reaction is the ink, so it never reads as the chosen one's accent ring.",
      "A line of mine may end its menu with `<button type=\"button\" class=\"amb-menu__item amb-menu__item--danger\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-trash\"/></svg>Delete</button>`, after `Edit`: the row that takes something away stands last, once, and never in their line.",
      "To write, `<form class=\"amb-compose\">` follows the thread: one `<textarea class=\"amb-input\" rows=\"1\" aria-label=\"A message to Harbour Mart\">` and `<button type=\"button\" class=\"amb-circle amb-circle--lg\" aria-label=\"Send\">` holding the `send` icon.",
      "Days: where a thread runs over more than one day, each day opens with `<li class=\"amb-thread__day\"><time datetime=\"2026-11-14\">Today</time></li>` (the day alone in `datetime`; the words `Today`, `Yesterday` or the day, `12 Nov 2026`). A thread that holds days opens with one, runs oldest first, holds each day once, and every line's `datetime` falls on the day above it. A day with no line under it is left out.",
      "A reply that answers one line quotes it first in its words: `<span class=\"amb-msg__quote\"><b class=\"amb-msg__quote-who\">Harbour Mart</b><span class=\"amb-msg__quote-text\">Can you do 120 bags?</span></span>` and then the reply's own words. One quote a line, nothing in it that acts; the stylesheet cuts its words to one line.",
      "A line that has arrived may open what it does: its words are `<button type=\"button\" class=\"amb-msg__text\" aria-expanded=\"false\" aria-controls=\"line-7-acts\">` and after its meta stands its menu (0.7.68), `<div class=\"amb-msg__acts amb-menu\" id=\"line-7-acts\" hidden>`, holding the row of reactions where it has one and then one to six rows, `<button type=\"button\" class=\"amb-menu__item\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-reply\"/></svg>Reply</button>` (`Reply` with `reply`, `Copy` with `copy`, `Edit` with `edit`, `View` with `eye`), every row with its glyph before its words or none with one; a row that goes somewhere may be `<a class=\"amb-menu__item\" href=\"./orders/0418\">`. No role on it: it is the buttons the line opens. The menu floats over the thread from the line, under it or over it where the room under it is short, at the line's own side, so nothing under the line moves and nothing stands between the thread and its box; where neither side holds it (a short phone), what scrolls the thread moves until it does; a tap anywhere else shuts it. Each line's menu carries an id no other element holds (`line-7-acts`, `line-8-acts`). ambient.js turns `aria-expanded` and `hidden` on a tap, places the menu, keeps one line open at a time, and fires `amb:line` so an app that draws its lines again can open the same one; the arrow keys walk the rows. A line still `Sending` keeps its words in a `<p>`. Never pills in a paragraph under the line: since 0.7.68 the builder refuses them.",
      "Escape shuts the open line of the sheet on top (or of the page when no sheet is open) and stops there, so the sheet stays; a line behind that sheet stays open, so an act that opened the sheet gets the focus back. ambient.js hears Escape first, so an app's own Escape listener checks `event.defaultPrevented` and does nothing when it is true.",
      "While a reply is being written, the box opens with the line it answers: `<p class=\"amb-compose__ref\"><span class=\"amb-compose__ref-text\"><b>Replying to Harbour Mart</b> Can you do 120 bags?</span><button type=\"button\" class=\"amb-circle\" aria-label=\"Cancel the reply\">` holding the `close` icon, then `</button></p>`, before the textarea. One at a time.",
      "A photo (0.7.62) is a line of its own, the picture alone in its words: `<img class=\"amb-msg__pic\" src=\"./photo.jpg\" alt=\"Photo from Harbour Mart, 14:20\">`, who sent it and when said in its `alt` (never hidden, never a `role`), its `src` a file of the page's own origin (an app that shows a decrypted photo adds `blob:` to its own `img-src`). It is drawn in its own shape, no wider than 15rem and no taller than 20rem (half the window on a phone held wide), never stretched; `width` and `height`, where written, are its own pixels, both whole numbers. A photo takes its room once it has loaded, so the app draws the line when the picture can be shown. No words and no quote beside it: words go as the next line. Where the page cannot show it (sealed until a lock opens, no longer kept, or my own photo that this device no longer holds), the words hold `<span class=\"amb-msg__pic amb-msg__pic--none\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-lock\"/></svg>Photo. Unlock to see it.</span>` (`#amb-image` where it is gone, as `Photo no longer kept`, or mine, as `Photo sent`), the glyph then the words, never hidden.",
      "A photo's menu may open it large: `<button type=\"button\" class=\"amb-menu__item\" data-amb-open=\"sheet-photo\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-eye\"/></svg>View</button>`, and the sheet's body holds `<img class=\"amb-sheet__pic\" src=\"./photo.jpg\" alt=\"Photo from Harbour Mart, 14:20\">` straight in it, one a sheet: the photo in its own shape, centred, no wider than the sheet and no taller than 55% of the window, so the sheet never scrolls. An album's View opens a sheet whose body holds its photos one under another, each `<img class=\"amb-sheet__pic\">` straight in the body, ten at most; that sheet scrolls.",
      "Several photos sent at once are an album (0.7.70): one line whose words hold `<span class=\"amb-msg__pics\">` and two to ten `<img class=\"amb-msg__pic\" src=\"./photo-1.jpg\" alt=\"Photo 1 of 3 from Harbour Mart, 14:20\">` in it, nothing else, each alt saying which photo it is, who sent it and when. It is drawn as a grid of squares as wide as a photo line: two across up to four photos, three across from five, the first one wide where the count leaves a row short. Each square is cut from its photo and holds its room before it loads. Where the page cannot show one photo, its place holds `<span class=\"amb-msg__pic amb-msg__pic--none\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-image\"/></svg>Gone</span>` (`#amb-lock` and `Sealed` while it is sealed), a word of eight letters at most, which may follow `<span class=\"amb-vh\">Photo 2 of 4, </span>` after the glyph so a reader hears which photo it is; each photo's alt is its own (two of one alt are refused), and no photo or cell of an album takes the focus; where it can show none of them, the words hold the none form alone, as for one photo (`3 photos. Unlock to see them.`), and an album of none cells is refused. A cell under about three and a half of the body's size across (three columns at 200% text) gives its glyph up and keeps its word. View opens the album's sheet at its first photo. One photo is never an album.",
      "A box that takes a photo holds `<button type=\"button\" class=\"amb-circle amb-compose__add\" aria-label=\"Add a photo\">` holding the `image` icon, straight before its textarea. A photo chosen and not yet sent stands in the box's reply line, first: `<p class=\"amb-compose__ref\"><img class=\"amb-compose__ref-pic\" src=\"./photo.jpg\" alt=\"Photo ready to send\"><span class=\"amb-compose__ref-text\"><b>Photo</b> ready to send</span><button type=\"button\" class=\"amb-circle\" aria-label=\"Take the photo away\">` holding the `close` icon, then `</button></p>`. Two to ten photos chosen stand in a row of their own first in that line, `<span class=\"amb-compose__ref-pics\">` holding an `<img class=\"amb-compose__ref-pic\" alt=\"Photo 1 of 3\">` each (the words beside them say they are ready to send), and the words say how many: `<b>3 photos</b> ready to send`, the circle `aria-label=\"Take the photos away\"`. The picker itself is the app's own `<input type=\"file\" accept=\"image/*\" hidden>` (with `multiple` where it takes several), outside the box.",
      "A file is a line of its own (0.7.72): the line's words hold `<span class=\"amb-msg__file\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-doc\"/></svg><span class=\"amb-msg__file-name\">Invoice ORD 0418.pdf</span><span class=\"amb-msg__file-meta\">PDF, 2.4 MB</span></span>` and nothing else: the `doc` icon, the file's name (120 letters at most; it takes up to three lines, then is cut), then what it is and its size (never cut: it wraps). Where the page cannot open it, the second line says so: `Sealed. Unlock to open.` with the `lock` icon, or `No longer kept` with `doc`. A file the page can open is opened from its menu: its words open the menu (a button line), and the menu's first row after the reactions (after Send again in a line not sent) opens the file: `<button type=\"button\" class=\"amb-menu__item\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-doc\"/></svg>Open</button>`. A sealed file or one no longer kept has no Open, and a line still Sending opens nothing. Nothing in the file is a stop of its own or has a name of its own (no `aria-label`).",
      "A box that attaches a file as well as a photo opens what it attaches from one circle straight before its textarea (0.7.72), in place of Add a photo: `<div class=\"amb-menu-at\"><button type=\"button\" class=\"amb-circle amb-compose__add\" aria-label=\"Attach\" aria-expanded=\"false\" aria-controls=\"attach-menu\">` holding the `plus` icon, then `</button><div class=\"amb-menu\" id=\"attach-menu\" hidden>` and two to four rows, each with its icon (`<button type=\"button\" class=\"amb-menu__item\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-image\"/></svg>Photos</button>`, then one with `doc` for `PDF`), `</div></div>`. The menu opens over the box. A file chosen and not yet sent stands first in the reply line as its tile: `<p class=\"amb-compose__ref\"><svg class=\"amb-icon amb-compose__ref-file\" aria-hidden=\"true\"><use href=\"#amb-doc\"/></svg><span class=\"amb-compose__ref-text\"><b>Receipt 0418.pdf</b> ready to send</span><button type=\"button\" class=\"amb-circle\" aria-label=\"Take the file away\">` holding the `close` icon, `</button></p>`.",
      "A voice note is a line of its own (0.7.73): the line's words stay a paragraph holding `<span class=\"amb-msg__voice\"><button type=\"button\" class=\"amb-circle amb-msg__play\" aria-label=\"Play the voice note\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-play\"/></svg></button><button type=\"button\" class=\"amb-msg__voice-bar\" aria-expanded=\"false\" aria-controls=\"its-acts\"><progress class=\"amb-msg__voice-track\" max=\"42\" value=\"0\" aria-hidden=\"true\"></progress><span class=\"amb-msg__voice-len\"><span class=\"amb-vh\">Voice note, </span>0:42</span></button></span>` and nothing else. The circle plays it; while it plays its name is `Pause the voice note` and its icon `pause`. The bar opens the line's menu, as a line's words do; where the line has no menu (a line of mine still Sending) the bar is a `<span class=\"amb-msg__voice-bar\">`. The track's `max` is the note's length in seconds (0:42 is 42) and its `value` how far it has played. Where the page cannot play the note, its icon stands in the circle's place and its words alone in the bar, with no track: `lock` and `Voice note, 0:42. Unlock to hear it.` while it is sealed, `mic` and `Voice note, 0:42. No longer kept.` once it is gone. The words are 48 letters at most and always say the length as minutes, a colon and two figures. Nothing else in the note is a stop of its own or has a name of its own.",
      "A box that records voice notes holds `<button type=\"button\" class=\"amb-circle amb-circle--lg amb-compose__voice\" aria-label=\"Record a voice note\">` holding the `mic` icon beside its Send, the two last in the box, and the page shows one of them: the circle that records while the box holds nothing to send, Send once it does (write `hidden` on the other). While it records, one line takes the box, straight after the textarea: `<div class=\"amb-compose__rec\"><button type=\"button\" class=\"amb-circle\" aria-label=\"Throw the recording away\">` holding `trash`, `</button><span class=\"amb-compose__rec-time\" role=\"timer\">Recording 0:07</span><button type=\"button\" class=\"amb-circle amb-circle--lg\" aria-label=\"Stop recording\">` holding `stop`, `</button></div>`, and every other part of the box is `hidden` meanwhile (the way down and a reply line aside); write `hidden` on the line while it does not record. A note recorded and not yet sent stands first in the reply line behind its own play circle: `<p class=\"amb-compose__ref\"><button type=\"button\" class=\"amb-circle amb-compose__ref-play\" aria-label=\"Play the voice note\">` holding `play`, `</button><span class=\"amb-compose__ref-text\"><b>Voice note, 0:42</b> ready to send</span><button type=\"button\" class=\"amb-circle\" aria-label=\"Take the voice note away\">` holding `close`, `</button></p>`. While a note is ready, Send shows and the circle that records waits hidden, and the box records no second note. Move the focus as the box changes: to the stop when it starts recording, to the ready note's play circle when it stops, and back to the circle that records when the recording is thrown away or the note is taken away. The time is a timer, not a live region: a reader hears it when they ask, never every second.",
      "A quote may take the reader to the line it answers (0.7.65): give that line an id, `<li class=\"amb-msg\" id=\"line-7\">`, and the quote `<span class=\"amb-msg__quote\" data-amb-to=\"line-7\">`. A tap on the quote brings line-7 into view, gives its words the focus and marks it for a moment. The line that quotes opens its menu, and its rows start (after the row of reactions) with `<button type=\"button\" class=\"amb-menu__item\" data-amb-to=\"line-7\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-up\"/></svg>Go to quote</button>`, naming the same line, so a keyboard gets there too. Write `data-amb-to` only while the quoted line is drawn above it in the same thread; a quote whose line is gone keeps its words and loses the attribute and the act. Never write `is-flash`: ambient.js sets it.",
      "A line whose words hold a link (0.7.81) keeps them a paragraph, never a button, since a link cannot be tapped inside one: `<p class=\"amb-msg__text\">Prices are at <a class=\"amb-msg__url\" href=\"https://example.com/prices\" target=\"_blank\" rel=\"noopener noreferrer\"><span>example.com/prices</span></a></p>`. The bare `<span>` round a link's words keeps them its own to a tap where two links stand on lines that follow each other (0.7.89): the builder writes it where it is left out, an app writes it itself. Only `http` and `https`, or a path of the page's own. Where the line has a menu, one button last in the words opens it: `<button type=\"button\" class=\"amb-msg__open\" aria-expanded=\"false\" aria-controls=\"line-7-acts\" aria-label=\"What this message can do\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-more\"/></svg></button>`; it lies behind the whole bubble, under the links, and the plain words let a tap through to it, so a tap on them opens the menu too. A line still `Sending` has no such button.",
      "A link may show what is behind it as a card, after the words and before that button, once: `<a class=\"amb-msg__card\" href=\"https://example.com/prices\" target=\"_blank\" rel=\"noopener noreferrer\"><img class=\"amb-msg__card-pic\" src=\"./card.jpg\" alt=\"\"><span class=\"amb-msg__card-title\">Prices</span><span class=\"amb-msg__card-text\">By the week</span><span class=\"amb-msg__card-site\">example.com</span></a>`. The picture and the middle line are left out where the page has none; the picture is served by your own origin (the page loads no other). Its words were written by another site: set them as text, never as markup. A card that has not come is not drawn: the link stands alone.",
      "A sign that someone is typing (0.7.65) stands straight after the thread, once: `<p class=\"amb-thread__typing\" role=\"status\"></p>`, kept in the page, empty while nobody types and `Typing` while the other side does (the word alone, never hidden). It keeps its one line's room either way, so the box under it never moves. No dots that move: a state is a word.",
      "Where each control stands (0.7.68): what a line does is in its menu; what the whole conversation does is in the thread's head; the way down to the newest line floats over the box's end. Nothing stands between the thread and its box but the typing line: no row of pills, no select.",
      "The thread's head stands straight before the thread: `<header class=\"amb-thread__head\">`, then a way back where the screen has one, `<button type=\"button\" class=\"amb-circle\" aria-label=\"Back to messages\">` holding the `back` icon (or such a link), then `<div class=\"amb-thread__who\"><h2 class=\"amb-thread__title\">Harbour Mart</h2>`, a line under it where it has one, `<p class=\"amb-thread__sub\">Owes MYR 1,250.00</p>`, then `</div>`, then `<div class=\"amb-thread__ends\">` of one to three circles, each named in its `aria-label` (`No reply needed` with `check`), `</div>`. It stays at the top of what scrolls the thread.",
      "Where the box can answer in more than one place (an order, or the chat itself), the line under the title says where, and a tap chooses: `<div class=\"amb-menu-at\"><button type=\"button\" class=\"amb-thread__to\" aria-expanded=\"false\" aria-controls=\"to-menu\"><span>On ORD 0418</span><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></button><div class=\"amb-menu\" id=\"to-menu\" hidden>` holding a row a choice, `<button type=\"button\" class=\"amb-menu__item\" aria-pressed=\"true\">ORD 0418<svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-check\"/></svg></button>`, its words then the tick, one row pressed, then `</div></div>`, inside `amb-thread__who` after the title and its line. The line's words name the choice pressed, short enough for a phone (`On ORD 0418`, not a sentence): the line has the room the way back and the circles leave. The menu hangs from the head's start, under the head. The app sets `aria-pressed` and the words when a choice is kept; ambient.js opens and shuts the menu, and a choice made by Enter gives the line the focus back.",
      "A circle whose acts are more than one opens a menu: `<div class=\"amb-menu-at\"><button type=\"button\" class=\"amb-circle\" aria-label=\"More\" aria-expanded=\"false\" aria-controls=\"more-menu\">` holding the `more` icon, `</button><div class=\"amb-menu\" id=\"more-menu\" hidden>` holding one to eight rows (`Pin` with `pin`, `Open the order` with `doc`), the row that takes something away last as `amb-menu__item amb-menu__item--danger`, then `</div></div>`. ambient.js opens it under its circle, or over it where the room under is short, keeps it on the screen, shuts it on a row (the focus back on the circle where a key chose it), a tap elsewhere, Escape (the focus back on the circle) or Tab past its last row, and keeps one menu or line open at a time.",
      "The way down to the newest line stands first in the box, while the reader has scrolled up: `<button type=\"button\" class=\"amb-circle amb-thread__jump\" aria-label=\"Newest, 2 new lines\">` holding the `down` icon and, where lines came since, `<span class=\"amb-thread__jump-n\" aria-hidden=\"true\">2</span>`, then `</button>`. It floats over the box's end; the app writes `hidden` on it while the newest line is in view, the count in its name and on it, and scrolls on a tap.",
    ],
    gives: "Each line, who wrote it and when, where each of yours is and whether it was seen, who the thread is with, the day of each line, the line a reply answers, what was edited, the reactions to a line, what a line opens, who sent a photo and when, which line a quote answers, whether the other side is typing, where the box answers, and how many lines came since the reader scrolled up.",
  },
  {
    name: "OneTimeCode", group: "Work", part: "One-time code", height: 220, subtitle: "one field for the whole code",
    rules: [
      "A one-time code is one field: `<label class=\"amb-field\"><span class=\"amb-field__label\">Code from the desk lead's phone</span><input class=\"amb-input amb-input--code\" type=\"text\" inputmode=\"numeric\" autocomplete=\"one-time-code\" placeholder=\"000000\"><span class=\"amb-field__hint\">Six digits.</span></label>`. Never one box a digit.",
      "`type=\"text\"`, never `number`: a number drops the code's first zero. `autocomplete=\"one-time-code\"`, so the device can fill it from the message. `inputmode=\"numeric\"` for digits; leave it out for a code of letters and digits.",
      "No `maxlength`: a code pasted with its spaces would be cut short. ambient.js takes out spaces and hyphens as the code is typed or pasted; the app checks its length and says what is wrong in `.amb-field__error`.",
      "Say where the code was sent and how long it is in the label or the hint.",
    ],
    gives: "Where the code was sent, how many symbols it has, and whether they are digits.",
  },
  {
    name: "Stepper", group: "Work", part: "Stepper", height: 380, subtitle: "how many, a step at a time",
    rules: [
      "A stepper is `<div class=\"amb-field\">`: `<label class=\"amb-field__label\" for=\"bags\">Bags</label>`, then `<div class=\"amb-stepper\">` holding, in this order, `<button type=\"button\" class=\"amb-circle amb-circle--lg\" data-amb-step=\"-1\" aria-label=\"Ten bags fewer\">` with the `minus` icon, `<input class=\"amb-input\" id=\"bags\" type=\"number\" inputmode=\"numeric\" min=\"10\" max=\"140\" step=\"10\" value=\"120\">`, and the same button with `data-amb-step=\"1\"`, `aria-label=\"Ten bags more\"` and the `plus` icon.",
      "Give the field its `min` and `max`, and its `step` when it is not 1, and a `value` between them. ambient.js holds the figure between them and marks a control at either end `aria-disabled`.",
      "Each control's label says what it does, in the unit: `Ten bags fewer`, never `Minus`.",
      "Say the limit in the hint (`140 in stock, in tens.`). A typed figure over it is refused in one sentence in `.amb-field__error`, by the app.",
      "Where the figure's unit is not in its label (a percentage), the stepper says it with its unit and its sign. The label moves into a head above the row: `<div class=\"amb-field\"><div class=\"amb-stepper__head\"><label class=\"amb-field__label\" for=\"demand\">Demand</label><output class=\"amb-stepper__value\" for=\"demand\">+10%</output></div>`, then the same `<div class=\"amb-stepper\">` row, whose input also carries `data-amb-unit=\"%\"` and `aria-valuetext=\"+10%\"` (`min=\"-50\" max=\"50\" step=\"10\" value=\"10\"`). The label leaves the unit out: `Demand`, not `Demand, %`. Keep it short enough that the longest word (`−50%`) fits beside it, or the head wraps under the reader's finger as the figure moves.",
      "ambient.js writes the output and `aria-valuetext` as the figure moves, by a step or a typed figure, signed where `min` is below nought, with the true minus (`−5%`) and no sign at nought (`0%`). Write the page with the word it would write at the figure now: the builder checks the output and `aria-valuetext` against `value`. A figure the app sets by script (`field.value = \"0\"`, or `form.reset()`) is followed by `field.dispatchEvent(new Event(\"input\", { bubbles: true }))`, or the head and `aria-valuetext` keep the old word. `data-amb-unit` is `%` or one word (`bags`); a word stands a space after the figure (`+10 bags`), and a figure in the thousands takes its comma (`+1,250 bags`). Money is never a unit: its code stands in the label (`Buying cost, MYR`), with no head. The head holds the label and the output and nothing else, and stands first in the field. Leave the head out when the label already says the unit (`Bags`); a hint still stands under the row.",
    ],
    gives: "What is counted, its least, its most and its step, its unit where the label does not say it, and the figure now.",
  },
  {
    name: "Slider", group: "Work", part: "Slider", height: 200, subtitle: "a figure between two ends, in even steps",
    rules: [
      "A slider is `<div class=\"amb-field amb-slider\">`: `<span class=\"amb-slider__head\"><label class=\"amb-field__label\" for=\"start\">Starting price</label><output class=\"amb-slider__value\" for=\"start\">+30%</output></span>`, then `<input class=\"amb-slider__input\" id=\"start\" type=\"range\" min=\"-100\" max=\"100\" step=\"5\" value=\"30\" data-amb-unit=\"%\" aria-valuetext=\"+30%\">`, then `<span class=\"amb-slider__ends\" aria-hidden=\"true\"><span>-100%</span><span>+100%</span></span>`.",
      "Give the range its `min`, `max`, `step` and a `value` on a step between them. Use it where the place between the ends matters; a count the reader types is a `Stepper`.",
      "The figure is said in words in `.amb-slider__value` and in `aria-valuetext`. With `data-amb-unit` ambient.js says it as it moves, signed when the range runs below nought; leave it out when the app says the figure in its own words (`Median Price` at nought).",
      "A figure that is not set is not a place on the track: say it with a switch beside the slider, and disable the slider while it is off.",
    ],
    gives: "What is set, its two ends, its step, and the figure now.",
  },
  {
    name: "TabCount", group: "Structure", part: "Tab count", height: 160, subtitle: "how many wait in a place, on its tab",
    rules: [
      "A count is the last child of its tab: `<button type=\"button\" class=\"amb-tab\" aria-label=\"Orders, 3 waiting\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-doc\"/></svg><span>Orders</span><span class=\"amb-tab__count\" aria-hidden=\"true\">3</span></button>`.",
      "The count is for the eye, so it is `aria-hidden`, and the tab carries its whole name in `aria-label`: its own word first, a comma, then the figure and what it counts (`Orders, 3 waiting`, `Approve, 12 to approve`). Change both together.",
      "Draw it only while one or more waits: at nought leave the span out. A whole number to 99, then `99+` (its name then says `99 or more waiting`). On the tab bar it stands clear of the glyph's upper right, ringed in the bar's ground.",
      "On the tab bar it stands over the glyph; from 960px, in a shell with `amb-shell--rail`, it is the figure at the end of the rail's row. Nothing to add for either.",
      "It counts what waits on the person in that place, never a total of things there.",
    ],
    gives: "Each place's word, glyph and how many wait there.",
  },
  {
    name: "MarkThumb", group: "Lists", part: "Mark thumb", height: 520, subtitle: "a ringed thumb that holds the app's own mark",
    rules: [
      "A mark thumb is a ringed thumb holding the app's own shape, its letter inside it: `<span class=\"amb-thumb amb-thumb--ring amb-thumb--mark amb-kind-2\" aria-hidden=\"true\"><svg class=\"amb-thumb__shape\" viewBox=\"0 0 24 24\"><path d=\"...\"/><text class=\"amb-thumb__letter\" x=\"12\" y=\"12\">G</text></svg></span>`.",
      "The shape is the app's own mark, supplied by the app as path data, like a card network's: the one SVG drawn by hand that the system takes. No `fill`, `stroke` or `color` on it: its class fills it in the ink. The kind's hue is the ring's alone, so a set of marks reads even.",
      "The letter is the svg's last child, cut out of the shape in the thumb's ground: one to three letters or figures, `x=\"12\"` and a `y` on the 24 grid (12 is the middle; a shape heavy at its foot, like a drop, takes 14 or so; a shape that lies on the diagonal, like a capsule, may move its letter off the middle across it, away from the straight side the letter's top meets, `x` and `y` by no more than 1, as `x=\"12.5\" y=\"12.5\"`). Two letters add `amb-thumb__letter--2`; three add `amb-thumb__letter--3` and `textLength=\"13.5\" lengthAdjust=\"spacingAndGlyphs\"`, which holds them inside the shape on any face. No `fill` or `font-size` on it. There is no word under the shape.",
      "No letter is drawn under 12px: one or two letters from 44px, three from 56px, and none at 36px, where the shape stands alone. The builder refuses the rest. A thumb's sizes, in order: `amb-thumb--sm` 36px, `amb-thumb--md` 44px (a mark in a row or a card), the default 56px, and `amb-thumb--lg` 72px (a start tile). The thing's name still stands beside a 44px mark in ink: two shapes can be near twins.",
      "A row led by a 44px thumb starts its hairline where its text does, by itself.",
    ],
    gives: "The app's list of things in its order, each one's shape as path data on a 24 by 24 grid and its letter.",
  },
  {
    name: "ElementThumb", group: "Lists", part: "Element thumb", height: 420, subtitle: "a kind of one family: the family's mark, its word a superscript and its figure a subscript",
    rules: [
      "Use it where one thing comes in kinds of one family (two grades of one grain, Black 200 and Jelly 100 of one rice) and the kind must be told apart at a glance, with no words beside the mark: `<span class=\"amb-thumb amb-thumb--ring amb-thumb--element amb-kind-2\" aria-hidden=\"true\"><span class=\"amb-thumb__corner\">Bulk</span><svg class=\"amb-thumb__shape\" viewBox=\"0 0 24 24\"><path d=\"M12.74 19.74 L19.74 12.74 A6 6 0 0 0 11.26 4.26 L4.26 11.26 A6 6 0 0 0 12.74 19.74 Z\"/><text class=\"amb-thumb__letter\" x=\"12.5\" y=\"12.5\">G</text></svg><span class=\"amb-thumb__foot\">25</span></span>`.",
      "Three children in this order and nothing else: the kind's word (`amb-thumb__corner`, one word of five letters or figures at most, and no wider than White: the builder reads its width from a bold face's letters and refuses a wider one, Sweet or Brown), the family's own shape with its letter inside, written exactly as a MarkThumb's svg, then the kind's figure (`amb-thumb__foot`, a number of four characters at most). A kind with no figure leaves the third out.",
      "The word stands at the top left and the figure at the bottom right, so the family's shape must lie on the diagonal from the bottom left to the top right, as a capsule does, and leave those two corners free. A shape that fills the corners has no room for them: use a MarkThumb.",
      "56px (the default thumb) or 72px (`amb-thumb--lg`), never `amb-thumb--md` or `amb-thumb--sm`: the word and figure are 9px in the 56px thumb (the floor's one exception) and 12px in the 72px one. The builder refuses the rest.",
      "The ring carries the family's kind (`amb-kind-1` to `amb-kind-6`); every kind of the family wears the same one. The shape and the words are in the ink.",
      "It is hidden from a reader (`aria-hidden=\"true\"`), so the row or heading it stands in says the family and the kind in words a reader hears, `<span class=\"amb-vh\">Grain, Bulk 25, </span>`.",
      "What stands beside it makes room by itself: in a list, a group of settings or a table that holds one, an `amb-thumb--md` is drawn at 56px so every title lines up, and a mini bar that holds one grows to 64px. Write each row's thumb as you would anywhere else.",
    ],
    gives: "Each kind's word and figure, and its family's letter and kind.",
  },
  {
    name: "Week", group: "Work", part: "Week", height: 760, subtitle: "open hours, a row a day, each drawn in hours",
    rules: [
      "A week is a chart: `<figure class=\"amb-chart\">` opening with `<figcaption class=\"amb-chart__title\">Open hours, local time<span class=\"amb-chart__note\">Closed on Sundays.</span></figcaption>`, then `<ol class=\"amb-week\">`, then `<ol class=\"amb-week__axis\" aria-hidden=\"true\"><li>00</li><li>06</li><li>12</li><li>18</li><li>24</li></ol>`, then the legend.",
      "A row a day, Mon to Sun in that order, then any dated days (`Fri 25 Dec`): `<li><button type=\"button\" class=\"amb-week__day\"><span class=\"amb-week__name\">Mon</span><svg class=\"amb-week__bar\" viewBox=\"0 0 24 1\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><rect x=\"9\" y=\"0\" width=\"4\" height=\"1\"/></svg><span class=\"amb-week__said\">09:00 to 13:00</span></button></li>`. A `<div class=\"amb-week__day\">` where a tap opens nothing.",
      "The bar is in hours: a span's `x` is the hour it opens and its `width` how long it stays open (09:30 is 9.5). Six spans a day at most.",
      "The words say each span as `HH:MM to HH:MM`, parted by a comma and a space; a day with none is `Closed`, one open throughout `All day` (drawn 0 to 24).",
      "A close earlier than its open runs past midnight: draw the evening to 24 on its own day, and the hours after midnight at the head of the next day's bar as a strip, `<rect x=\"0\" y=\"0.3\" width=\"2\" height=\"0.4\"/>` for a close at 02:00. The words of the day it was set say `22:00 to 02:00`; the next day's words open with it, `Until 02:00 from Fri, then 10:00 to 22:00` (or `then closed`, `then all day`), so the words say all the bar shows. Sun's carries to Mon.",
      "With any strip, the legend says both: `<ul class=\"amb-legend\"><li><span class=\"amb-week__key\"></span><span class=\"amb-legend__name\">Open</span></li><li><span class=\"amb-week__key amb-week__key--carry\"></span><span class=\"amb-legend__name\">Open past midnight, from the day before</span></li></ul>`.",
      "The day open in the record beside the week carries `aria-current=\"true\"` on its button; one at most. Its bar turns to the surface by itself, so its closed hours still show.",
      "Dated days come after Sun and stand apart: the first of them is `<li class=\"amb-week__dated\">`.",
      "The builder reads every bar against its words, and each strip against the day before's: a drawing that disagrees is refused.",
    ],
    gives: "Each day's open and close times, in order, and any dated days with theirs.",
  },
  {
    name: "SizeStepper", group: "Work", part: "Stepper of sizes", height: 220, subtitle: "a stepper that walks a list of sizes",
    rules: [
      "The Stepper's markup with a list on its field: `<input class=\"amb-input\" id=\"size\" type=\"number\" inputmode=\"decimal\" min=\"0.5\" max=\"100\" step=\"any\" data-amb-values=\"0.5 1 1.5 2 2.5 3 3.5 4 4.5 5 6.25 12.5 25 50 100\" value=\"6.25\">`.",
      "`data-amb-values` lists the sizes smallest first, parted by spaces. `min` and `max` are its first and last, `step=\"any\"`, and `value` one of the list.",
      "The two controls take the field to the next size above the figure or the last below it; the up and down arrow keys do the same. Each end's control carries `aria-disabled`.",
      "A figure typed between two sizes stands: the app checks it and says in `.amb-field__error`, in one sentence, if it cannot be sold. The next step lands on a size.",
      "Each move fires `input`, `change` and `amb:change` (`detail.value`) on the field. The controls' labels say what they do: `A size smaller`, `A size larger`. The hint says the sizes in words, and the field names it: `aria-describedby=\"size-hint\"`.",
    ],
    gives: "The sizes that can be sold, in order, and the one chosen now.",
  },
  {
    name: "BarCall", group: "Actions", part: "Bar call", height: 200, subtitle: "a word or two that acts, in the app bar beside its circle",
    rules: [
      "A call is the one control in the app bar that is not a circle: `<div class=\"amb-appbar__group\"><button type=\"button\" class=\"amb-pill amb-pill--bar\" aria-label=\"Turn on notifications\">Turn on</button><button type=\"button\" class=\"amb-circle\" aria-label=\"Notifications, off\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-bell\"/></svg></button></div>`.",
      "It stands beside the circle it belongs to, the call first. It is words alone, a word or two and 14 letters at most; its `aria-label` starts with those words and may say the rest.",
      "One call in a bar at most, shown only while what it calls for is still to do: once done, take it out and the circle stands alone.",
      "It is quiet glass, never `amb-pill--accent`, `--quiet`, `--sm` or `--block`: the screen's main action is its own pill, on the screen.",
      "No glass chip in a bar that holds a call: together they overflow a narrow phone, so the chip's words go on the screen.",
    ],
    gives: "What the call does, in a word or two, and the circle it belongs to.",
  },
  {
    name: "Rating", group: "Work", part: "Rating", height: 260, subtitle: "one to five stars, chosen once, then shown",
    rules: [
      "To choose: `<fieldset class=\"amb-rating\"><legend class=\"amb-field__label\">How was order 0418?</legend><span class=\"amb-rating__stars\">` and five `<label class=\"amb-rating__star\"><input class=\"amb-rating__input\" type=\"radio\" name=\"rate-0418\" value=\"1\"><svg class=\"amb-icon\" aria-hidden=\"true\"><use href=\"#amb-star\"/></svg><span class=\"amb-vh\">1 star</span></label>`, values 1 to 5, words `1 star`, `2 stars` and so on, then `</span></fieldset>`.",
      "Each star is a 44px target; the stars up to the one chosen fill in the accent. Before a choice, a pointer shows what a tap would choose in the second ink. The radios' `change` is the app's to send.",
      "It is chosen once. Once sent, show it instead, not a control: `<p class=\"amb-rating amb-rating--shown\"><span class=\"amb-rating__stars\" aria-hidden=\"true\">` five star icons, the first ones `class=\"amb-icon is-on\"`, then `</span><span class=\"amb-rating__said\">4 of 5<span class=\"amb-vh\"> stars</span></span></p>`.",
      "The figure in words is what a screen reader reads; the stars are for the eye and agree with it.",
    ],
    gives: "What is rated, and the rating once there is one.",
  },
  {
    name: "Select", group: "Work", part: "Select", height: 180, subtitle: "one of many, in the device's own list",
    rules: [
      "A select is `<label class=\"amb-field\"><span class=\"amb-field__label\">Deliver from</span><span class=\"amb-select\"><select class=\"amb-input\">...</select><svg class=\"amb-icon amb-icon--sm\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></span></label>`. The chevron comes after the select.",
      "Use it for one of six or more, for options with long names, or for a list that grows. Two to five short options that should all be seen are a `Segment`, or a `Choice` when each has a figure.",
      "The first option shown is the one in force (`selected`), never an empty line asking to choose.",
    ],
    gives: "What is chosen, the options, and the one in force.",
  },
  {
    name: "Filters", group: "Work", part: "Filters", height: 160, subtitle: "more choices than a segment, each counted",
    rules: [
      "Over a list in an app's place, a filter is the pull-down, Filter (the owner's word of 22 Nov 2026: filters leave the navigation): use these wrapping filters only where every choice must stay in sight, such as a page that is not an app's place, and never as a place's parts, which are a Segment in the PlaceHead.",
      "Filters are the segment's own markup and behaviour with one class more: `<div class=\"amb-segment amb-segment--wrap\" role=\"group\" aria-label=\"Show\">` holding three to eight `<button type=\"button\" class=\"amb-segment__opt\" aria-pressed=\"false\">Approvals <span class=\"amb-segment__count\">1</span></button>`. Exactly one is `aria-pressed=\"true\"`.",
      "Every filter carries its count, a whole number. `All` comes first and its count is every item, so it is the others added up when no item is counted twice.",
      "A filter with nothing in it stays, dimmed: `aria-disabled=\"true\"` (never `disabled`, so a reader and the keyboard still find it), never pressed, its count 0. ambient.js leaves it unpressed when tapped.",
      "They take their row's width, wrap onto a second line only when the row is full, and never slide sideways. For more than eight, a `Select`.",
      "ambient.js presses the one tapped, releases the others and fires `amb:change`: the app shows what it matches.",
      "Or the filters narrow their list by themselves, with no script of the page's own (0.7.57): `data-amb-narrows=\"lots\"` on the segment (the `id` of the list or table it narrows), `data-amb-tag=\"book-oil\"` on each choice (one word; All's is `data-amb-tag=\"\"`), `data-amb-tags=\"book-oil\"` on each line (a list's `<li>`, a table's `<tbody>` `<tr>`), and a none line last: `<li class=\"amb-empty\" data-amb-none hidden>No lot on this book.</li>` in a list, `<tbody data-amb-none hidden><tr class=\"amb-table__none\"><td colspan=\"3\">No lot on this book.</td></tr></tbody>` in a table. ambient.js hides the lines the pressed choice does not hold and shows the none line when none is left. Write every line shown, as a page with no script shows it, and each count as the lines holding its tag. Several kinds at once are a FilterRow.",
    ],
    gives: "Each filter's name and how many it matches, and the one pressed; for filters that narrow by themselves, each choice's tag and each line's.",
  },
  {
    name: "Choice", group: "Work", part: "Choice with a figure", height: 320, subtitle: "real radios, each a tile; a decision in a document",
    rules: [
      "A choice is `<fieldset class=\"amb-options\">` opening with `<legend class=\"amb-field__label\">How Harbour Mart pays</legend>`, then two to five `<label class=\"amb-option\">`. The legend says what is chosen; for a decision it is the question, in a few words.",
      "Each option holds, in this order: `<input class=\"amb-vh amb-option__input\" type=\"radio\" name=\"pay\" value=\"transfer\">`, `<span class=\"amb-option__mark\" aria-hidden=\"true\"></span>`, `<span class=\"amb-option__title\">Bank transfer</span>`, `<span class=\"amb-option__figure\">MYR 4,944.00</span>` and `<span class=\"amb-option__sub\">Before delivery, from their banking app</span>`.",
      "Every radio of one choice has the same `name`, and exactly one is `checked`: the one in force (in a decision that is only proposed, the one proposed). The builder refuses a choice with none chosen or two.",
      "The figure is what that option costs or brings, in the same unit as the others, so they can be read against each other: `MYR 4,993.44`, never `+1%`. Say the difference in the line under it.",
      "Give every option a figure, or none. Where nothing can be counted (a choice of policy), leave `amb-option__figure` out of every option and say what each brings in its `amb-option__sub`. Never make up a number to fill the place.",
      "A decision's state is one line after the last option, opening with the state in `<strong>`: `<p class=\"amb-field__hint\"><strong>Decided</strong> 12 Nov 2026</p>`. The state is one of three words: `Decided` (taken and in force), `Proposed` (put to the reader; the checked option is the one proposed) or `Saved` (what a page that saves writes after a change: `<strong>Saved</strong> 14 Nov 2026, 09:12`). In a document the line is required; on a work screen it may be left out.",
      "Where the page saves a change, give the state line `role=\"status\"` and rewrite it each time. A change that was not saved is `<p class=\"amb-field__error\" role=\"status\"><strong>Not saved</strong> Try again.</p>` in the same place.",
      "A decision the page cannot change is a record: `<fieldset class=\"amb-options amb-options--record\">`, with `disabled` on every radio, the checked one too. Only the option in force keeps its mark; the others stay fully readable. Use it wherever a tap would save nothing.",
      "An option may lead with a glyph that says what it is (a way to pay: a code, a bank): `<svg class=\"amb-icon amb-option__glyph\" aria-hidden=\"true\"><use href=\"#amb-qr\"/></svg>` straight after the mark, before the words, on every option of the choice or on none. An app's own mark is `<svg class=\"amb-option__glyph\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"…\"/></svg>`, drawn in the ink: no fill, stroke, color or style of its own, so a mark of the app's own is a filled shape. The words name the option; the glyph is hidden from a reader.",
      "In a document a choice stands in an `.amb-stack` inside its section, one choice for one question.",
    ],
    gives: "What is chosen or decided, each option with its figure or its one line, the one in force, and for a decision its state.",
  },
  {
    name: "ThemeChoice", group: "Work", part: "Theme and mode", height: 320, subtitle: "the four moods to choose from, and Light, Dark or System",
    rules: [
      "Only where a person chooses how an app looks, and only on a screen that keeps the choice. A page takes the one mood its writer gave it and never asks.",
      "The moods are `<fieldset class=\"amb-looks\">` opening with `<legend class=\"amb-field__label\">Theme</legend>`, then the four, in this order: Lagoon, Flare, Dusk, Slate. Each is `<label class=\"amb-look\"><input class=\"amb-vh amb-look__input\" type=\"radio\" name=\"theme\" value=\"lagoon\" checked><span class=\"amb-look__face amb-mesh\" data-mood=\"lagoon\">Lagoon<svg class=\"amb-icon amb-icon--sm\" aria-hidden=\"true\"><use href=\"#amb-check\"/></svg></span></label>`.",
      "The `data-mood` stands on the face and is the radio's own value; the label carries none, so its edge is in the page's accent. Every radio has the same `name` and exactly one is `checked`, the one in force.",
      "The mode is a `Segment` of three straight under it, `Light`, `Dark`, `System`, with `role=\"group\"` and `aria-label=\"Light or dark\"`. System follows the device.",
      "The app applies a choice as it is tapped, so the page itself is the preview: the mood is `data-mood` on `<html>` (or the shell), the mode is `data-theme` there, and System is no `data-theme` at all. With ambient.js: `Ambient.mood(\"dusk\")`, `Ambient.theme(\"dark\")`, and `Ambient.theme(\"\")` for System.",
      "Afterwards it is one row of `Settings` that opens, its value the choice in words: `Theme`, `Dusk, System`.",
    ],
    gives: "The mood and the mode in force.",
  },
  {
    name: "Settings", group: "Work", part: "Settings", height: 520, subtitle: "a group of rows, one control each",
    rules: [
      "A group of settings is `<div class=\"amb-settings\">` (a row that opens to its answer: see Disclose): `<h3 class=\"amb-settings__head\">This order</h3>`, then `<ul class=\"amb-settings__list\">`, then at most one `<p class=\"amb-settings__foot\">`.",
      "Each `<li>` holds one row. A switch: `<label class=\"amb-setting\"><span class=\"amb-setting__name\">Tell Harbour Mart when it leaves</span><input class=\"amb-switch\" type=\"checkbox\" role=\"switch\" aria-label=\"Tell Harbour Mart when it leaves\"></label>`. A value that opens: `<button type=\"button\" class=\"amb-setting\">` with the name, `<span class=\"amb-setting__value\">` and the `next` icon. A value only read: `<div class=\"amb-setting\">` with the name and the value; a value that says take care is wrapped in `amb-warn`, inside the value (`<span class=\"amb-setting__value\"><span class=\"amb-warn\">Near the limit</span></span>`), since the value sets its own colour and a tone class on the value itself is lost: the builder refuses `amb-warn`, `amb-pos`, `amb-neg` and `amb-muted` on `amb-setting__value`.",
      "An action is `<button type=\"button\" class=\"amb-action\">Hold this order</button>`; one that cannot be undone is `<button type=\"button\" class=\"amb-action amb-action--danger\">Cancel this order</button>`, and stands last. Each says what it does.",
      "One name and at most one control a row. A head is one to three words; the foot is one sentence on what the group does, or what a danger row leaves behind.",
      "A group that stands in a fold or a wide column, or whose rows open to a list and pills, takes `amb-settings--wide` beside `amb-settings`: `<div class=\"amb-settings amb-settings--wide\">`. Its width is 720px in place of 36rem (576px), or the measure of its place where that is less (440px in a narrow wrap), and a place narrower than that fills it. It stops at 720px in a wide wrap too: a name and its figure are read across the row, and a wider row leaves them far apart.",
      "A figure may carry one word under it, how sure it is: `<span class=\"amb-setting__value\">MYR 1,200<span class=\"amb-setting__sub\">measured</span></span>`, a `<span>` as the value's last child, one to three words and no figure, on a row that has a value, one to a value. The figure stays whole (never split mid-figure): the value does not wrap or shrink and the name gives way, and under 20rem it stands under its name. So a figure with a word under it is 16 characters at most (`MYR 1,234,567.00`); a longer one is written shorter (`MYR 12.3m`). Say what the word means in the row's answer (see Disclose), never in a `title`, which a hover alone reads. A sub line with no value, a title on it, a control in it or a second one is refused.",
      "A sum wraps its code: `<span class=\"amb-setting__value\"><span class=\"amb-unit\">MYR</span> 900.00</span>`. It stays whole on one line the same way, the name giving way and, under 20rem, over it. So the value is the sum alone, 16 characters at most; anything else there is to say about it goes in the row's name.",
    ],
    gives: "The group's name, each row's name and its control or value, and the one line under it.",
  },
  {
    name: "Disclose", group: "Work", part: "Questions that open", height: 380, subtitle: "a row of settings that opens to its answer, and a fold that opens to controls",
    rules: [
      "A row that opens is a row of a group of settings: `<li><details class=\"amb-disclose\" name=\"shop-help\"><summary class=\"amb-setting\"><span class=\"amb-setting__name\">When do orders close?</span><svg class=\"amb-icon amb-icon--sm amb-disclose__mark\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></summary><p class=\"amb-disclose__text\">At the hour the shop's hours give for that day.</p></details></li>`.",
      "The question is the whole row, at the group's row height, and the one control in it: nothing else in the summary acts. The chevron, last, turns as it opens.",
      "The answer is one or two `<p class=\"amb-disclose__text\">`, a sentence or two in all (280 letters at most), words and a link at most. More than that is a page of its own, reached by a row that opens it.",
      "An answer that holds more than words is one `<div class=\"amb-disclose__body\">` (the fold's own body) of, in this order: one or two `<p class=\"amb-disclose__text\">` (the 280 letters stay for these), at most one list, `<div class=\"amb-prose\"><ul><li>One thing it stands on</li></ul></div>`, of six items at most, each a line of words, then one to three small quiet pills, `<a class=\"amb-pill amb-pill--sm amb-pill--quiet\" href=\"#ledger\">The 2 rows</a>` or `<button type=\"button\" class=\"amb-pill amb-pill--sm amb-pill--quiet\">Hide it</button>`. The list is the answer's size and ink and stands in prose's measure (60ch), never the place's; each pill is 44px tall and as wide as its words, the pills stand in a row that wraps (8px apart, side by side where they fit), and the body keeps its room under the last. Its words start straight under the question and stop where a plain answer's stop, so an answer of words alone and an answer with a body can stand in one group. No heading, table or field in an answer, no pill before the words or the list, no fourth pill, no filled or large pill, no control in the words; an answer of words alone has no body. A figure in the row's question may carry one word under it (see Settings), which the answer says the meaning of.",
      "Give every row of the group the same `name`, one no other group on the page uses, and the browser keeps one open at a time (an older browser opens each on its own); with no name each opens on its own. In a named group mark one `open` at most.",
      "Never on a paper: nothing printed opens. Write the question as a heading and its answer under it.",
      "The browser's own details and summary: a tap, Enter or Space opens and closes it, and a screen reader says whether it is open. The answer stands at once; only the chevron moves, and not at all with reduced motion.",
      "A fold is the same part at a section's size, standing in a stack, for what holds controls: `<details class=\"amb-disclose amb-disclose--fold\"><summary class=\"amb-disclose__head\"><h3 class=\"amb-disclose__title\">Prices by size</h3><svg class=\"amb-icon amb-icon--sm amb-disclose__mark\" aria-hidden=\"true\"><use href=\"#amb-chevron\"/></svg></summary><div class=\"amb-disclose__body\">…</div></details>`. Its head is a section's head with the turning chevron, at least 44px, and the one control in it; its body holds a list of rows to tap (`<ul class=\"amb-list amb-list--ruled amb-list--full\">`), words (`<p class=\"amb-disclose__text\">`), or a pill, which stands at the start as wide as its words. Its title is the heading the page's outline gives it (`h2` to `h4`), or a `<span>` under a heading that already names it; some screen readers read the head as a button only, so nothing depends on finding a fold by its heading. A fold never holds a fold. Add `open` for a fold that starts open. A fold never stands in a group of settings, and never on a paper.",
      "A fold's head may carry a count and one line of words, which read shut as well as open: `<h3 class=\"amb-disclose__title\">Noticed</h3><span class=\"amb-disclose__line\">what the desk saw in the book</span><span class=\"amb-chip\">4</span>`, then the chevron, last. The line is a `<span>` straight after the title, 80 letters at most, words only (no link, no control, nothing the title already says); it wraps onto a line of its own under the title, in the second ink at 13px, and the count and the chevron stay at the end of the title's line, so a page sets no margin of its own to put them there. The summary's name reads title, line, count, in that order. A second line, a line that is not a span after the title, or one outside a fold's head is refused.",
      "A fold the reader opens on a page that loads itself again (a board that refreshes) keeps its place: give it an id and `data-amb-keep`, `<details class=\"amb-disclose amb-disclose--fold\" id=\"agents\" data-amb-keep>`. While the page stays in the same tab, a reload within 15 minutes opens and shuts each kept fold as it was left, and scrolls the page as it was. Write no script: the bundle keeps it in the tab's own storage, and a page that keeps nothing stores nothing. The builder refuses `data-amb-keep` on anything but a `<details>` or a sheet, written with a value, with no id, or with an id another element carries.",
    ],
    gives: "Each question, its answer, and whether the group opens one at a time, or a fold's title and what it opens to.",
  },
  {
    name: "Foot", group: "Work", height: 720, width: 1180, subtitle: "the record's one main action, in view; panes that scroll apart",
    summary: "A foot is the one main action of the record that is open, the last thing in its stack: from 960px wide and 640px tall it stays in view at the foot of its pane, and wherever the screen scrolls as one at the foot of the screen, over the dock on a phone. With `amb-split--panes` the queue and the record are panes that scroll apart, like Mail on a Mac.",
    doc: "WorkScreen",
    pick: () => FOOT_SKELETON,
    rules: [
      "A record's one main action is its foot, the last thing in the stack that holds the record: `<div class=\"amb-foot\"><button type=\"button\" class=\"amb-pill amb-pill--block\">Save the order</button></div>`. In a record that is a `<form class=\"amb-stack\">` the pill submits it, so it is `<button type=\"submit\" class=\"amb-pill amb-pill--block\">Save the order</button>`. In panes it stays in view at the foot of its pane; on a phone it stands at the foot of the screen, a dock's inset above the dock, while the record is on screen.",
      "A foot holds one thing: one pill, `amb-pill amb-pill--block`, or, where the record is a conversation, its one `<form class=\"amb-compose\">`. Never `amb-pill--quiet`: a quiet pill is a second choice, never the main action.",
      "A foot draws no box and no edge: behind it lies a soft fade of the screen's ground, clear at its top and the ground itself from the pill down, so whatever scrolls under it dissolves before it reaches the pill. What shows in the fade can still be tapped, and over a dock the ground runs on under the dock to the screen's foot. Never wrap it in a pane, a bar or a fill of your own.",
      "One foot a stack: a stack's one main action, and a task keeps its own small pills. What ends or removes the record (`amb-action amb-action--danger`) is never the foot: it stands last in the record's settings.",
      "For panes the split is `<div class=\"amb-split amb-split--panes\">`, straight in the screen (or at the end of the chain of places shown, `<div class=\"amb-place\">`, three deep at most) after the hero and last, holding two stacks: the queue first, the record second. Each is a `<div class=\"amb-stack\">`, or a `<form class=\"amb-stack\">` for a record its foot submits. Between the hero and the split may stand, in this order and each at most once, the place's head (`<div class=\"amb-head\">`) and its lead (`<p class=\"amb-lead\">`), as PlaceHead sets them, then a row of filters or a notice for both panes, in a `<div class=\"amb-stack\">` of its own; everything else goes inside one of the two stacks.",
      "From 960px wide and 640px tall the screen holds still, the queue stands narrower than the record, and each stack scrolls on its own from the top, under a soft fade where it meets the hero, so a long queue never pushes the record out of view. Narrower or shorter, the screen scrolls as one.",
      "Write no height, no scroll and no media query: the screen, the panes and the foot place themselves. The builder refuses a foot or panes that break these rules, and names the line.",
    ],
    gives: "The record's one main action, as a verb and what it acts on (`Save the order`), and which stack is the queue and which the record.",
  },
  {
    name: "Map", group: "Places", part: "Map", height: 760, width: 880, subtitle: "a place drawn in the page, read against its key",
    rules: [
      "A map is `<figure class=\"amb-chart\">` inside an `.amb-stack`, holding in this order: `<figcaption class=\"amb-chart__title\">` (what the map shows: `Five places within a 12 min walk`) with `<span class=\"amb-chart__note\">North is up. Not to scale: each distance is the way there, measured on a map.</span>` inside it; `<div class=\"amb-map\">` and its drawing; the key (`MapKey`); and `<p class=\"amb-basis\">`, what the map is drawn from and when. The note says, in your words, that north is up, that the map is not to scale, and how the distances were found.",
      "The drawing is always `<svg class=\"amb-map__drawing\" viewBox=\"0 0 320 240\" aria-hidden=\"true\">`. x runs from the west edge (0) to the east (320), y from the north (0) to the south (240). Sketch the place on that frame: it need not be to scale, and the note says so.",
      "Draw in this order, each shape over the ones before it: water (`<polygon class=\"amb-map__water\" points=\"10,206 52,198 70,222\"/>` for a sea or a lake, three pairs at least; `<polyline class=\"amb-map__water\" points=\"...\"/>` for a river), main roads (`<polyline class=\"amb-map__road\" points=\"0,150 320,128\"/>`), streets (`amb-map__street`), the route (`amb-map__route`), then the marks.",
      "The stay is `<g class=\"amb-map__mark amb-map__mark--stay\"><circle cx=\"84\" cy=\"100\" r=\"12\"/></g>`, the one solid mark. A place is `<g class=\"amb-map__mark\"><circle cx=\"152\" cy=\"98\" r=\"12\"/><text x=\"152\" y=\"98\">1</text></g>`: the circle and its number at the same point, and `r=\"12\"` always. Number the places 1 to 12 at most, nearest first. A place reached by car or by train is on the map as well: its row's time says how (`6 min drive`).",
      "A mark stands 18 units clear of the edge (x from 18 to 302, y from 18 to 222) and 28 units from any other mark, or its ring is cut or runs into the next on a phone. Two places closer than that are one mark, or one stays in the key alone.",
      "One route at most: `<polyline class=\"amb-map__route\" points=\"84,100 86,146 172,150 206,214\"/>`, its first point the stay's `cx,cy` and its last a place's. Draw it along the roads it takes.",
      "Points are `x,y` pairs with a space between them, within the frame. No word, no colour and no other shape on the drawing: every name is a row of the key, and every shape takes its colour from its class.",
    ],
    gives: "The places and where each stands on the frame, the roads and water that place them, the one way to draw, and what the map is drawn from.",
  },
  {
    name: "MapKey", group: "Places", part: "Map", height: 760, width: 880, subtitle: "the map's marks in words: every mark a row",
    summary: "The key a map is read against: each mark as a row, in words, with how far it is and how long it takes. The stay leads, the places follow by their numbers, the route closes. Beside the map from about 560px, under it on a phone. The map is never the only way in.",
    rules: [
      "The key is `<ol class=\"amb-list amb-list--keyed\">`, straight after `<div class=\"amb-map\">` in the map's own figure. It stands nowhere else.",
      "One row for each mark, in this order: the stay, each place by its number, then the route. Each row is `<li class=\"amb-row\">` opening with its key: `<span class=\"amb-key amb-key--stay\" aria-hidden=\"true\"></span>`, `<span class=\"amb-key\">1</span>`, or `<span class=\"amb-key amb-key--route\" aria-hidden=\"true\"></span>`.",
      "Then `<span class=\"amb-row__text\">`: the name in `<span class=\"amb-row__title\">` and what it is, and when it opens, in `<span class=\"amb-row__sub\">`. Keep that second line short enough to stay on one line beside the map: `Doctor and pharmacy, 08:00 to 22:00`.",
      "When the map has a stay, every place and the route end with how far and how long from it: `<span class=\"amb-row__trail amb-row__trail--stack\"><span class=\"amb-row__amount\">650 m</span><span class=\"amb-row__time\">8 min walk</span></span>`. The stay's own row has none: it is where they are measured from.",
      "A distance is metres under 1,000 (`650 m`), kilometres to one decimal under 10 (`1.4 km`) and whole kilometres from 10 (`57 km`). A time is how long, then how: `8 min walk`, `12 min drive`, `1 h 10 min by bus`.",
      "To let a row open the place in a maps app, make it a link with the same contents: `<li><a class=\"amb-row\" href=\"...\">`. On a paper it stays a plain row.",
      "The route's row says where it goes and the way it takes. Its distance and time are the legs of the path that walks it, added up.",
    ],
    gives: "For each mark its name, what it is, and how far and how long it is from the stay.",
  },
  {
    name: "Path", group: "Places", part: "Path of stops", height: 440, subtitle: "the way somewhere, stop by stop, each leg timed",
    rules: [
      "A path is `<ol class=\"amb-steps amb-steps--path\">` inside an `.amb-stack`: two stops at least, in the order they are reached.",
      "Each stop is `<li class=\"amb-step\">`: `<time class=\"amb-step__date\">14:05</time>` on the 24-hour clock, `<span class=\"amb-step__title\">` (where), `<span class=\"amb-step__text\">` (what to do there), and, on every stop but the last, `<span class=\"amb-step__leg\">33 min by train, 57 km</span>`.",
      "A leg is how long and how, a comma, how far: `8 min walk, 650 m`. It stands under the stop it leaves from, and the last stop has none.",
      "Give every stop its time, or none (a walk with no clock to keep). Each time leaves room for the leg before it: left at 14:50 with a leg of 5 min, the next stop is 14:55 at the earliest. The builder refuses a stop reached sooner.",
      "The legs added up are the route's row in the map's key and any tile that gives the whole way: `3 min walk, 220 m` and `5 min walk, 430 m` are `8 min walk` and `650 m`.",
      "A path takes no state word. A plan with a stage in hand is `Steps`; dated events are `Timeline`.",
    ],
    gives: "Each stop in order, the time it is reached, what to do there, and how each leg is travelled, how long it takes and how far it is.",
  },
  {
    name: "WifiCard", group: "Places", part: "Wi-Fi card", height: 560, width: 880, subtitle: "a network's names and password to copy, and a code a band",
    rules: [
      "A Wi-Fi card is `<div class=\"amb-wifi\">` inside an `.amb-stack`: one `<div class=\"amb-plate\">`, then one `<figure class=\"amb-codeframe\">` for each band, two at most. One network on one band is a `Network` row, a `Password` row and one code, captioned `Scan to join`.",
      "Each name and the password is a row that copies: `<button type=\"button\" class=\"amb-plate__row\" data-amb-copy=\"SampleSuites-1207-5G\">`, its label (`Network, 5 GHz`, `Password`) and `<span class=\"amb-plate__value\">`. The copy holds exactly what is shown, or is left empty. Values stay in the mono face, where 0 and O differ: never `amb-plate__value--words`.",
      "A code is drawn by the page and framed by the system: `<svg class=\"amb-codeframe__code\" viewBox=\"-4 -4 41 41\" role=\"img\" aria-label=\"Code to join SampleSuites-1207-5G\"><path d=\"...\"/></svg>` straight in `<div class=\"amb-codeframe__field\">`, then `<figcaption class=\"amb-codeframe__caption\">Scan to join, 5 GHz</figcaption>`. One unit is one module, and the viewBox leaves four modules of quiet zone round the code (a code of 33 modules is `-4 -4 41 41`); nothing is laid over it.",
      "Make each code with a tool and decode it before the page ships (the guide, \"A place\", shows how). With no tool to hand, leave the codes out: the copies are enough.",
      "Say on the page that a code is for a second screen: a guest cannot scan the phone they are reading it on.",
      "On a paper each row is `<div class=\"amb-plate__row\">`: nothing on paper is pressed.",
    ],
    gives: "The network's name for each band, the password, and a decoded code for each band if a second screen will scan it.",
  },
];

/* the finished pages of the specimen, each a whole page a model can start from. data: a page of
   data; kind: a deck or a paper. The guide lists each of those under its own route and not among
   the documents */
export const DOCUMENTS = [
  { name: "DocReport", use: "A report, a review, a paper that ends in a judgement", notes: "Dusk, because it is about a loan. Four figures at its head, then four sections, each a different form: a verdict over prose, two tables, findings, and the evidence as a table of claims." },
  { name: "DocPlan", use: "A plan, a memo, a board of what is to be done", notes: "Lagoon, because it is about savings. Six sections: where it stands (figures, a meter row, prose), a decision taken, steps, a timeline, the action register, and the changes since the last draft." },
  { name: "DocDeck", kind: "deck", use: "A deck: slides for a meeting", notes: "Dusk, because it is about a loan. Eight slides in two parts: the cover; a verdict over three tiles; a break; a chart; a table beside a notice; a table of words whose columns are held; a break; and four steps. Two carry what is said over them. Every slide holds the same shape at any width from 960px." },
  { name: "DocPaper", kind: "paper", use: "A paper: a document made for print", notes: "Dusk, because it is about a loan. A cover, then the sheet: the running head, contents, four tiles and five sections. The second section holds a chart with its figures shown; the fourth, the evidence, starts a new printed page because here it is read apart. Take `amb-sec--page` off a section that need not start a page." },
  { name: "WorkScreen", kind: "work", use: "A working screen of an app: a queue, the record that is open, a conversation", notes: "Flare, as a person who chose Flare sees it: write Lagoon. The hero's chip says the heat in a word, for staff alone; a neutral market has no chip (the guide, section 3). Under 960px one column: the queue, then the order, and the order's `Save the order` over the dock while the order is on screen. From 960px wide and 640px tall a rail, and the queue and the order as panes that scroll apart, the order's `Save the order` in view at its foot over a soft fade of the ground. The approval's pill opens a sheet that asks for a one-time code." },
  { name: "DocStay", place: true, use: "A brief for a stay or a visit: arrival, keys, Wi-Fi, the places near, the way to a venue, check-out", notes: "Lagoon, as anything that is not about money is. A document like any other, with four tiles and seven sections, each one job: the way from the airport as a path, the door as a plate and a notice, the Wi-Fi card, the map and its key, the walk to the venue as a path, check-out as steps, and the host as a plate. The figures agree: the tile, the route's row in the key, the walk's legs added up and the section's note all say 650 m and 8 min." },
  { name: "DocSystem", use: "A page that explains how a system works: its places, the roads between them, the keys that open them, and a request followed step by step", notes: "Slate, the system at rest. Three sections, each one job: how it is wired as a diagram read against its key, a change followed through the places as a flow with its slow stop, and the keys as a table of names. The figures agree: the flow's last time is the headline's 4 minutes, and every key named in the flow and the key is a line of the table. A key is named, never given." },
  { name: "DocDay", kind: "walked page", use: "Something shown to a person who chooses from two to twelve things: rooms, venues, plans", notes: "Lagoon on the shell and a mood of its own on each part. Four leaves hold five rooms: the pair's two rows lead to one leaf. The pictures are drawn stand-ins: put each thing's own photo in its place, with its own size. The guide, section 2, \"A walked page\", gives its steps and rules." },
  { name: "DocDashboard", data: true, use: "A dashboard: figures that are watched, several charts on one page", notes: "Lagoon here; choose the mood by the mood table as for any page. Four tiles led by the large figure, which is provisional; then panes paired by height: bars against last year (two thirds) beside a calendar strip (a third), a share bar (a third) beside a financial table (two thirds), a line (the whole width), and a rates strip." },
];

/* the twelve screens of the specimen, each a whole shell a model can start from */
export const SCREENS = [
  { name: "ScreenSaltQRList", frame: "Money QR: the accounts", notes: "Lagoon, because the QR rail is chosen. The segment changes the mood with the rail. A row that is off says why." },
  { name: "ScreenSaltQRCode", frame: "Money QR: a code", notes: "Held dark, as a payer's link opens it. The code is the app's own drawing in the frame; the amount and reference copy." },
  { name: "ScreenSaltQRTransfer", frame: "Money QR: the same account", notes: "Dusk, the Transfer rail. Every value is a button that copies; the notice says so once." },
  { name: "ScreenVaultLock", frame: "Vault: locked", notes: "Slate, the system at rest, held dark. A passphrase or a passkey; the hint says how long a sign-in lasts." },
  { name: "ScreenVaultHome", frame: "Vault: home, with the dock", notes: "Lagoon. The hero's figure is the total; rows open a sheet; the dock holds the mini bar and the tabs." },
  { name: "ScreenVaultCard", frame: "Vault: a card", notes: "Flare, held dark. The card keeps its dark face; the number shows on a tap; its CVV and PIN are kept nowhere, so no row holds one." },
  { name: "ScreenVaultLoans", frame: "Vault: loans", notes: "Dusk. Each loan is a meter row: instalments paid of the total, and what is still owed." },
  { name: "ScreenVaultStatements", frame: "Vault: statements", notes: "Slate. The drop zone, then each file with its state in words." },
  { name: "ScreenVaultAnalysis", frame: "Vault: analysis", notes: "Lagoon, held dark. Four tiles, then where the money went as meter rows, each thumb in the mood of its kind." },
  { name: "ScreenPayerLink", frame: "The payer's link", notes: "Public, no sign-in. It shows how to pay and says plainly that it cannot take or move money." },
  { name: "ScreenAdminList", frame: "Admin: order and suspend", notes: "Slate, held dark. A handle and a switch on every row; the dock is a save bar, not tabs." },
  { name: "ScreenVaultWide", frame: "Vault: home on a wide screen", wide: true, notes: "The same home from 960px: `amb-shell--rail` stands the dock up as a rail and `.amb-split` puts the list beside what it opens." },
];
