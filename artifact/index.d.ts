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
  /** On a `.amb-segment__opt`: also takes the shell to this mood. */
  "data-amb-mood"?: "lagoon" | "flare" | "dusk" | "slate";
  /** On any element: a click fires `amb:move` with `detail.by` -1 or 1. */
  "data-amb-move"?: "-1" | "1";
  /** On a `.amb-sort` (a column's head that sorts): the head's own key, read by the app from `amb:sort`. */
  "data-amb-sort"?: string;
  /** On a `.amb-sort`: `descending` makes a click on an unsorted head sort descending first (ascending is the default). */
  "data-amb-sort-first"?: "descending";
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
  /** A segment's choice changed. `detail.value` is the pressed option's `value`. */
  "amb:change": CustomEvent<{ value: string }>;
  /** A handle's arrow key, or a `data-amb-move` click. The app moves the row. */
  "amb:move": CustomEvent<{ by: -1 | 1 }>;
  /** A sortable head was tapped, clicked or pressed: fired on its table, after `aria-sort` is set on the head and taken off the rest. The app sorts the rows. */
  "amb:sort": CustomEvent<{ key: string; order: "ascending" | "descending" }>;
  /** A drop zone refused `detail.count` files its input would not take. */
  "amb:refused": CustomEvent<{ count: number }>;
}
