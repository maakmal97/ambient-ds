/** Ambient: components are HTML class recipes (see each component's README); `Ambient` is the
 *  helper the bundle assigns to window. Types here are documentation. Every part is wired by
 *  attribute, so a page needs none of these calls to work. */
declare namespace Ambient {
  /** Show the page's toast (the element with `data-amb-toast`) and speak the same words to a screen reader. */
  function toast(text: string, el?: HTMLElement): void;
  /** Speak to a screen reader without showing anything: "Moved up", "3 results". */
  function say(text: string): void;
  /** Copy text to the clipboard. Resolves when copied, rejects when the browser refuses. */
  function copy(text: string): Promise<void>;
  /** Take an element (default: the page) to a mood, so its colours glide. */
  function mood(name: "lagoon" | "flare" | "dusk" | "slate", el?: HTMLElement): void;
  /** Hold an element (default: the page) to one mode, or pass nothing to follow the device. */
  function theme(name?: "light" | "dark" | null, el?: HTMLElement): void;
  /** A duration token in milliseconds as the page has it now: 0 under reduced motion. */
  function ms(token: "--amb-dur" | "--amb-dur-fast"): number;
  /** Wire a document's contents drawn after the page loaded: marks the link of the section on screen. */
  function contents(nav: HTMLElement): void;
  /** Write every `time[data-amb-age]` again now (the bundle does it every 30 s and when the page is shown again). */
  function ages(): void;
}

/** Attributes the bundle answers to. */
interface AmbientAttributes {
  /** Opens the `<dialog class="amb-sheet">` with this id. */
  "data-amb-open"?: string;
  /** Closes the sheet this element is in. */
  "data-amb-close"?: "";
  /** Copies this value; left empty, the `.amb-plate__value` inside. Shows the toast. */
  "data-amb-copy"?: string;
  /** The name the toast gives a copied value ("Account number copied"). */
  "data-amb-label"?: string;
  /** On a `.amb-segment__opt` or a `.amb-filter__opt` with no `value`: what `amb:change` gives as `detail.value`. */
  "data-value"?: string;
  /** On a `.amb-secret`: `full` while its value is shown, the one state in which an empty `data-amb-copy` inside it copies. */
  "data-state"?: "masked" | "full" | "sealed";
  /** On a `.amb-segment__opt`: also takes the shell to this mood. */
  "data-amb-mood"?: "lagoon" | "flare" | "dusk" | "slate";
  /** On any element: a click fires `amb:move` with `detail.by` -1 or 1. */
  "data-amb-move"?: "-1" | "1";
  /** On a `.amb-sort` (a column's head that sorts): the head's own key, read by the app from `amb:sort`. On the `<table>`: `self`, and the table sorts its own lines before `amb:sort` fires. */
  "data-amb-sort"?: string;
  /** On a cell of a table that sorts itself: what it is sorted by, where its words will not do (a day as `2026-12-01`). */
  "data-amb-key"?: string;
  /** On a `.amb-sort`: `descending` makes a click on an unsorted head sort descending first (ascending is the default). */
  "data-amb-sort-first"?: "descending";
  /** On a `.amb-filter-row`, a `.amb-filter` or a `.amb-segment--wrap`: the ids of the tables and lists it narrows by itself, a space between. */
  "data-amb-narrows"?: string;
  /** On a filter's choice: the one word a line must carry to show; empty for All. */
  "data-amb-tag"?: string;
  /** On a line a filter may narrow (a `<tr>` or an `<li>`): its words, a space between. */
  "data-amb-tags"?: string;
  /** On the line that shows when a filter leaves nothing (a `<tbody>` of the table, or an `<li>`), drawn `hidden`. */
  "data-amb-none"?: "";
  /** In a thread, on a quote and on the act "Go to quote": the id of the line it answers, which a tap brings into view. */
  "data-amb-to"?: string;
  /** On a stepper's control: one step down or up. */
  "data-amb-step"?: "-1" | "1";
  /** On a stepper's field: the figures its steps walk, in order, a space between. */
  "data-amb-values"?: string;
  /** On a stepper's or a slider's field: the unit its figure is said with as it moves (never a currency code). */
  "data-amb-unit"?: string;
  /** On a `.amb-date__step`: the days it moves the field by. */
  "data-amb-day"?: "-1" | "1";
  /** On a `.amb-more`: its label while the drawer is open. */
  "data-amb-less"?: string;
  /** Marks the page's one toast element. */
  "data-amb-toast"?: "";
  /** On a `<time datetime="2026-12-05T11:02+08:00">`: says how long ago that was (bare: 5 min ago), or how long (`plain`: 5 min), and again every 30 s. */
  "data-amb-age"?: "" | "plain";
  /** Beside `data-amb-age`: from this many minutes (1 to 1440) the words end ", may be out of date" and `<html>` carries `data-amb-aged`. */
  "data-amb-stale"?: string;
  /** On a `<details>` or a sheet, each with an id: it stays as it was left, with the page's scroll, across a reload within 15 minutes. */
  "data-amb-keep"?: "";
}

/** Events the bundle fires; each bubbles. */
interface AmbientEvents {
  /** A segment's, a filter's or a stepper's choice changed. `detail.value` is the pressed option's `value`, or the field's figure; `detail.clear` is true when a row of filters was cleared. */
  "amb:change": CustomEvent<{ value: string; clear?: true }>;
  /** In a thread, a line whose words are a button opened or shut its acts. */
  "amb:line": CustomEvent<{ open: boolean }>;
  /** A handle's arrow key, or a `data-amb-move` click. The app moves the row. */
  "amb:move": CustomEvent<{ by: -1 | 1 }>;
  /** A sortable head was tapped, clicked or pressed: fired on its table, after `aria-sort` is set on the head and taken off the rest. The app sorts the rows, unless the table says `data-amb-sort="self"`: then they are in order already. */
  "amb:sort": CustomEvent<{ key: string; order: "ascending" | "descending" }>;
  /** A drop zone refused `detail.count` files its input would not take. */
  "amb:refused": CustomEvent<{ count: number }>;
}
