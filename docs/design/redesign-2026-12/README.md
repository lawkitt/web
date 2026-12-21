# Website redesign, December 2026: prototypes and handoff

**Updated 2026-12-21.** A · Workbench is implemented in Astro on
`mac/redesign-prototypes`. The ten findings below were addressed in the site.
The canvas files and their viewer preserve the original design review.
See [ADR 0009](../../adr/0009-workbench.md) for the decision.

## Review the implementation

From the repository root run `npm ci` and `npm run dev`. Open
[home](http://127.0.0.1:4173/), [mdoc](http://127.0.0.1:4173/mdoc/),
[the demo](http://127.0.0.1:4173/mdoc/#demo) and
[downloads](http://127.0.0.1:4173/mdoc/download/). Run `npm run check:motion`
against that server with Chrome installed. Set `PORT` for a different local port.

| Findings | Implemented behavior |
| --- | --- |
| 1 | At 88% visibility the demo waits 750 ms before starting. It freezes below half visibility or on a hidden tab. Reduced motion starts in manual mode. |
| 2–3 | A single clock stops and settles on edits. For AI previews only. Successful clipboard writes get a confirmation. |
| 4, 8 | Each original and alias share one fixed space. The home loop fades through the paper at the reset. |
| 5 | The sample chat covers the whole workspace and hides the review list. The question and answer keep their positions when names return. |
| 6–7 | Both comparison panels change together. The two sides of the privacy example stay put. Network notes are separate from the example. |
| 9–10 | Highlights, a short pointer cue and one active progress line pace the tour. Secondary hints recede. The full tour stops on the answer. |

The visual design uses mdoc’s light and dark grays, system type and colored
underlines for the details in the letter. The sun or moon in the header switches
the whole site. Check both appearances and the transition on a live demo.

The current files are `src/components/Workbench.astro`, `src/scripts/workbench.ts`,
`src/styles/workbench.css`, `src/components/Examples.astro` and `src/lib/letter.ts`.
The three public pages live under `src/pages/`. The Word download is a longer
version of the example in `public/letter-before-claim.docx`.

The local review covered Chrome and Playwright WebKit, including 1024 × 662,
narrow layouts, interruption, clipboard simulation, and reduced motion. Chrome
also covered keyboard use, accessibility scans and the local Workers preview.
Physical phones and screen readers remain untested. No production deployment
is part of this review.

## Historical canvas handoff

Prototypes for a new lawkitt.com home page and a new mdoc page
(`/mdoc/`, with `/mdoc/download/`). They were made on a private design canvas and
copied here so the work can go on in any session.

The maintainer pointed at two reference sites, empryo.com and
scrawl.kitlangton.com. What was taken from them: the product itself is the hero
(a live, working demo rather than a screenshot), one causal story replayed with
chapters and a pointer (Scrawl), few elements with motion kept inside the proof
(Empryo), and one clear primary action.

## Files

| File | What it is |
| --- | --- |
| `prototypes/Main.dc.html` | **A · Workbench**, the mdoc page. The chosen direction. |
| `prototypes/mdoc-download.dc.html` | A · Workbench, the download page. |
| `prototypes/home-workbench.dc.html` | A · Workbench, the Lawkitt home page. |
| `prototypes/mdoc-replay.dc.html`, `home-replay.dc.html` | B · Replay |
| `prototypes/mdoc-record.dc.html`, `home-record.dc.html` | C · On the record |
| `prototypes/mdoc-boundary.dc.html`, `home-boundary.dc.html` | D · Boundary |
| `prototypes/mdoc-app.dc.html`, `home-app.dc.html` | E · Inside the app |
| `prototypes/mdoc-redaction.dc.html`, `home-redaction.dc.html` | F · Redaction |
| `prototypes/canvas.json` | The canvas index: frame positions and the eight notes a reviewer left on the first round. |
| `preview.html` | A local viewer for the files above. |
| `mdoc-icon.svg` | The mdoc icon the pages show. |

The direction names A to F are fixed. Do not rename or renumber them.

## Decisions (the maintainer's)

1. **A · Workbench is the pick** (2026-12-20), after seeing all six directions.
2. A takes three ideas from the others: B's replay with chapters, F's
   "original / blacked out / renamed" comparison, and D's boundary between "your
   computer" and "everything else".
3. **Less clutter, hotkeys named as the example.** Shortcuts and command search
   stay off the marketing pages.
4. **Better animation.** Motion should carry the story (what leaves the
   computer, what comes back), not decorate.

B to F stay here only for comparison.

## A in the original canvas

### mdoc page (`Main.dc.html`), top to bottom

- Pill navigation, release pill, headline "Use AI on client documents without
  sending client names.", two download buttons.
- **The demo** (`#demo`): mdoc's own window drawn in the page. A fictional letter
  with seven identifiers, a Text / For AI / Reply switch, one action button, and
  the Review list. Every name is clickable (keep it or replace it).
- **Chapter bar** under the demo: Play / Pause / Resume / Replay, and four
  chapters (Review, Copy, Ask, Restore) that can be clicked to jump.
- "Why not just black the names out?" (`#why`): Original / Blacked out / Renamed.
- Evidence (`#proof`): "You approve every replacement." (about 84% detection),
  "Nothing is uploaded." (`#boundary`, With mdoc / Without), "Reads scans.
  Quickly."
- "What mdoc does not promise." (`#limits`), "Questions lawyers ask"
  (`#questions`), final download block (`#get`), footer.

Removed on 2026-12-20 for the clutter request: shortcut chips on the action
button, the "Everything is one keystroke away" command search, the inactive
Share / Notes tabs in the Review panel, the "1 of 4" counter, the formats line
under the demo, the checksum cards at the bottom (the download page keeps them).

### How the demo's motion works

All of it is in the `Component` class at the bottom of `Main.dc.html`.

- State: `mode` (`review`, `ai`, `reply`), `raw` (reply shown with aliases),
  `off` (names the visitor kept), `pb` (playback: chapter `ch`, step `i`,
  `until`, `paused`, and the short `press` / `leave` phases between chapters).
- `play(from, until)` → `enter(ch)` → `tick()` on `setTimeout`. A full run is
  about 14 seconds:
  1. **Review**: a scan band moves down the letter; each name lights up and its
     row in the list wakes as it is found. A pointer then presses "Copy for AI".
  2. **Copy**: each name is wiped by a bar and the alias comes out of it. The
     letter then slides out to the right.
  3. **Ask**: the AI chat arrives with an orange dashed banner, typing dots, and
     the answer in three paragraphs. The pointer presses "Paste AI reply".
  4. **Restore**: the banner turns green and each alias is wiped back into the
     real name.
- The wipe is text, not CSS: `fx()` registers a change, `pump()` re-renders every
  32 ms, and `mix()` builds the in-between string out of block characters. It
  runs on `setTimeout` and `Date.now()`.
- The round trip starts by itself once, when half of the letter area is in view
  (`IntersectionObserver` in `componentDidMount`). Any click stops the playback.
- Under `prefers-reduced-motion` the wipe, scan and pointer are skipped and each
  chapter is shown finished.

The home page (`home-workbench.dc.html`) has a smaller panel that loops
Letter → For AI → Answer with the same wipe, and stops when a step is picked.

## Original motion recheck of 2026-12-20

A reviewer watched A in the canvas's full-window mode at 1024 × 662. Autoplay,
Pause, Resume, Replay and chapter jumps all worked, and the story read clearly.
These findings describe the original canvas. The table above records their resolution.

1. **Autoplay starts too early.** It began with only the top of the demo in
   view, so the scan was half over by the time the reader got there. Start when
   more of the demo is visible, or add a short settling beat first.
2. **A manual click stops the clock but not the motion.** Clicking "For AI"
   during the scan, or unticking a name during Copy, left wipes running for over
   a second. Cancel or settle pending wipes at once (clear `this._fx` on manual
   input; today only Start over does that).
3. **Viewing is reported as copying.** Clicking the "For AI" tab shows "Copied.
   6 replaced, 1 kept". Only the Copy button should say "Copied".
4. **Text reflows while names change.** This is the roughest part. Aliases are
   much shorter than names, so lines rewrap on every wipe: the email line
   collapses and the "Letter before claim" heading jumps up; on restore the
   first answer paragraph grows from two lines to three and "Northgate Logistics
   Ltd" and "Daniel Okafor" split across lines. Keep line geometry stable during
   a wipe (reserve width, or move between two fixed layouts and settle once).
   The same happens in the home page loop, where it repeats and shows more.
5. **The chat beat drags and its boundary is weak.** The pauses between answer
   paragraphs and the hold before Paste feel slow next to the scan. The "outside
   your computer" chat sits in the same window, beside the list of real names.
   When the banner turns to "back in mdoc" the explanatory line disappears and
   the answer jumps up; keep that position stable.
6. **"Why not just black the names out?"**: the left text swaps at once while the
   right answer fades in after an empty beat, which reads as lag. Bars and
   aliases also change the line breaks. Anchor both panels and shorten the delay.
7. **"Nothing is uploaded."**: on the way back to "With mdoc" the card slides
   left across the dashed line, which muddies the line it is teaching. In the
   footer list the small labels run into the bold text ("onceThe model
   download", "at startupA version check"); add a gap. The block is a little
   busy overall.
8. **Home page loop**: the Answer → Letter reset is abrupt after a long hold.
   Stabilise the layout and soften the reset rather than adding animation.
9. **Pacing against the references**: A now has the causal spine, but scan bar,
   counter, pointer, wipes, reflows, typing dots and progress bars compete. Keep
   the action beats, reduce what is emphasised at the same time, shorten dead
   air in the chat, and hold the restored result long enough to read.
10. **Remaining clutter**: the demo shows a title, three tabs, a primary button,
    seven review rows, a status line, a warning line, chapter labels and progress
    bars at once. Quieten the status and secondary chrome while the guided story
    runs. On the home panel, three tabs, the "1 of 3" label, coloured highlights
    and a caption all change on top of a moving loop.

The reviewer's order: (1) settle motion on manual input and separate viewing
from copying (items 2, 3); (2) stable text geometry in both demos (4, 8);
(3) a legible chat boundary and autoplay entry (5, 1); (4) the delayed
comparison and competing chrome (6, 7, 9, 10).

## Original canvas coverage

Checked on 2026-12-20, on the canvas's own runtime run locally:

- Full playback from one Play click, frames from the middle of each move,
  Pause, chapter jumps, tabs, keeping a name, "Show what the AI wrote", Start
  over (it clears kept names).
- A's three pages at 320, 375, 768, 1024 and 1360 px: no horizontal overflow, no
  tap target under 44 px.

Not checked:

- Real phones and browsers other than Chromium.
- Screen-reader behaviour of the demo beyond the labels and `aria-live` hint.
- B to F after their first build; they have known rough spots and are not
  being taken further.

## Facts the copy relies on

Checked against the mdoc repository on 2026-12-20. Check them again before
anything ships.

- mdoc 0.4.0, published 2026-12-01. macOS download is Apple silicon and signed;
  the Windows x64 installer is not signed. Checksums are on the download page
  prototype and must match `src/data/mdoc-releases.json` at build time.
- Licence GPL-3.0-or-later. No account.
- About 84% of identifying details found on synthetic English legal documents;
  Russian is less reliable. mdoc does not guarantee anonymity.
- A 100-page PDF opens in about 0.12 s and scans run at about 40 pages a minute
  on a fanless MacBook Air (M4, 24 GB).
- Going online: a one-time model download after the user approves it (GitHub and
  Hugging Face), and a version check at startup that carries no document data
  and can be turned off. The table of names is saved encrypted, with the key in
  the macOS Keychain or Windows data protection.
- **Resolved.** Use macOS 12 or later per the v0.4.0 app deployment target.
- The optional AI connector is off by default. Reviewed text can also leave
  the computer through that connector when enabled.
- The letter, the reply and every name in the demos are fictional.

## How to look at the prototypes

```sh
cd docs/design/redesign-2026-12
python3 -m http.server 4720 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4720/preview.html` and pick a file, or go straight to
`preview.html?f=Main.dc.html`. The viewer needs http because it fetches the file.

The viewer is a stand-in for the design canvas. It fills the holes, runs the
conditionals and loops, and keeps elements in place between updates, so
animations run as they do on the canvas. `window.__inst` is the page's logic
object (`__inst.state`, `__inst.play(0, 3)`). Links between pages point at the
raw files and do not go through the viewer.

## The file format, in short

Each `.dc.html` file is one page for the design canvas:

- The markup is inside `<x-dc>`. `<helmet>` holds the font links and the page's
  `<style>`.
- `{{ name }}` is a dotted lookup into what `renderVals()` returns. It works in
  text, in `class="a {{ b }}"` and in attributes; it is not an expression.
- `<sc-if value="{{ cond }}">` and `<sc-for list="{{ items }}" as="item">`.
  Events are `onClick="{{ fn }}"`.
- Logic is `class Component extends DCLogic` in the `<script type="text/x-dc">`
  block, with `state`, `setState`, `componentDidMount`, `componentWillUnmount`
  and `renderVals`.
- Inline `style` beats the stylesheet, so hover and motion are done with classes.
  Layout that depends on width uses `@container`, not media queries.
- `<script src="./support.js">` and the `/_blob/…` image address belong to the
  canvas; leave them as they are.
