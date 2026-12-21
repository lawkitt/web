# ADR 0009 · Workbench

2026-12-21 · Accepted direction, pending publication

## Context

The maintainer selected A from the [December studies](../design/redesign-2026-12/README.md).
The central question for a lawyer is what an AI provider will see and how a reply
with aliases becomes usable again. The old file-conversion loop stopped at the chat.

## Decision

Keep the existing static routes and installer manifest. Build the selected
direction directly in Astro. This replaces the presentation and motion in
ADRs 0004–0007. The release and signing rules in ADR 0008 still apply.

- The home card shows a compact loop. The product page demonstrates a full
  round trip with seven editable details, four chapters and a fictional reply.
  Its main action opens the download page. The same example is available as a
  [Word file](../../public/letter-before-claim.docx) for trying the installed app.
- The workbench is an illustration. No file is read, no AI is called and only
  an explicit Copy for AI click writes document text to the clipboard. The app
  may find different details and assign different aliases. The old beta films
  remain available on demand at `/mdoc/#demo-title` with their recording version.
- Use HTML and one animation clock per example. The clock handles progress,
  clipping, highlights and the pointer. Manual edits settle the frame. The
  original and alias share an inline grid cell, reserving the wider label.
  This trades extra space around a short alias for stable line breaks.
- The external chat takes the full work area. A separate comparison shows
  what a user pastes. Explain the optional connector, local storage and missed
  detections. The default example replaces all seven details.
- Use mdoc’s light and dark desktop palettes and the system typefaces. Keep
  the interface neutral, with category underlines, blue aliases and an amber
  review badge. Start in the system appearance. The header control saves a
  local override until the visitor switches back to the system appearance.
  No web fonts are loaded.
- Render the two sample pages in `Papers.astro` from the fictional letter.
  Rebuild the matching social cards with `npm run assets:brand`.
- Display macOS 12 or later for the Apple silicon build, matching the
  v0.4.0 app's deployment target. List the Windows x64 installer with unsigned
  status. Verification commands and hashes follow the selected release.

## Consequences

Keep the fictional document, web example and claims in sync when revising
the story. The [performance measurements](../evidence/performance/README.md)
describe synthetic PDFs and a specified machine. They measure extraction and
OCR only. Check privacy copy against the release before publishing.

Run `npm run check` and the [browser checks](../../README.md#checks-and-maintainability)
after changes to the story. CI checks the static site. Publication remains a
separate manual step.
