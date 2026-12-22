# Lawkitt marketing catalog

Static Astro site for Lawkitt’s free, open-source tools for lawyers using AI.
The [Workbench design](docs/adr/0009-workbench.md) demonstrates mdoc with a fictional delivery dispute.
Live: **Cloudflare Workers Static Assets** at [lawkitt.com](https://lawkitt.com).
Public source: [lawkitt/web](https://github.com/lawkitt/web).

## Local development

Use Node.js 22.12+ (verified with 26.11) and npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4173/. Astro 7's dev server can continue as a daemon after
the command exits. Stop that server with `npx astro dev stop`.

```sh
npm run check
npm run preview
```

The static build is `dist/`. Dev pages use `noindex`; production builds use
`https://lawkitt.com` canonical URLs. `npm run build:preview` generates an explicitly non-indexable build in
`.preview-dist/`, including a disallow-all robots file. Production `npm run build`
always writes to `dist/` with indexing enabled, even if the shell has
`PUBLIC_PREVIEW=true`.
`node scripts/verify-build.mjs --preview` verifies that preview policy.

## Cloudflare Workers

```sh
npm run workers:preview
```

This builds a non-indexable `.preview-dist/` and runs Wrangler's **local** Workers runtime
at http://127.0.0.1:8787/. Ctrl+C stops it. Use this preview for deep-link, trailing
slash, custom 404 and `_headers` behavior; Astro's dev server does not reproduce
Workers routing and headers. Preview builds leave existing production output intact.

`wrangler.jsonc` configures `dist/`, trailing slash normalization, a genuine 404
fallback, and the custom domain `lawkitt.com`. No SSR script, adapter, database or
API is needed. Fingerprinted `/_astro/` assets receive immutable caching; HTML
keeps Workers' revalidation behavior. No analytics, forms or client release fetch.

**Published on 2026-10-09.** The production site is deployed as `lawkitt-web`
with the custom domain `lawkitt.com`. Deployment verification is recorded in
`docs/evidence/deployment/verification.md`. For future deployments, use a
Cloudflare account with access to the active `lawkitt.com` zone, authenticate
Wrangler, then run:

```sh
npx wrangler login
npm run deploy
```

This checks types, explicitly rebuilds production assets, validates the output and deploys
the configured custom domain. Wrangler creates/manages its custom-domain DNS
record; review existing domain records before that authorized deployment. No
account IDs or credentials are checked in. `npx wrangler deploy --dry-run` checks
packaging locally without deployment. See the official [Astro SSG guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/),
[SSG/404 routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)
and [custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).

## Content and release updates

- `src/lib/catalog.ts`: app metadata, icon, release availability and source links.
- `src/content/tools/mdoc.md`: mdoc FAQ, including limitations (served at `/mdoc/`).
- `public/_redirects`: 301s from the old `/tools/mdoc/*` URLs.
- `src/data/mdoc-releases.json`: manually maintained release manifest.
- `src/lib/release-manifest.mjs`: validates dates, release ordering, installer
  targets, GitHub release URLs, duplicate entries and SHA-256 checksums at build time.
- `src/lib/releases.ts`: typed access to the validated manifest.
- `src/components/Workbench.astro` and `src/scripts/workbench.ts` implement the home and product demos.
- `public/appearance.js` follows the system theme by default. The sun/moon button switches themes in one click. Switching back to the current system theme clears the saved override.
- `src/components/Examples.astro` contains the privacy and alias comparisons.
- `src/lib/letter.ts` holds fictional names. Keep them aligned with `public/letter-before-claim.docx`.
- `src/components/DesktopPreview.astro` shows a fictional agreement with ten
  interface languages. The light and dark WebP files in `public/mdoc/preview/`
  use the desktop 0.5.0 preview [before-after scene](https://github.com/lawkitt/mdoc/tree/17a3745d039b604904c80fd15989353da8363123/apps/desktop/src/workspace/headless_renders)
  cropped to the document panes. Keep the sample reply consistent with that
  fixture. The release manifest still describes the downloadable version.
- `videos/mdoc/`: mdoc explainer videos made with fframes (a separate Rust
  project, not part of the site build); see its README.
- `src/layouts/Layout.astro`: shared navigation, metadata and footer.
- `src/styles/global.css`: shared mdoc light and dark palettes, system typography and layout.

mdoc's latest public release is **v0.4.0**, published on 2026-12-01 and checked
on 2026-12-20 (the first stable release was v0.1.0). The manifest lists only stable releases
(ADR 0008), with installers for Apple Silicon Macs (`.dmg`) and Windows x64 (the
NSIS `.exe`, which installs the Visual C++ runtime; the `.msi` is not listed).
The macOS app is signed and notarized; the Windows installer is unsigned. Since
2026-10-10 the pinned `lawkitt/anydoc` dependency is public, so source builds
need no private access.

Before adding a release: verify it on the public mdoc repository, confirm every
installer URL/platform/architecture, calculate its SHA-256, record the version,
publication date and release-notes URL, and populate `src/data/mdoc-releases.json` in newest-first order. Update its
`checkedAt` field and review product feature limitations. Availability labels,
catalog notes, download metadata, release date and installer links update together
from the manifest. Never add inferred asset names or unfinished
packaging links. Re-run the checks and inspect the download page before publishing.

The social-card sources and technical exports are checked in. Regenerate the
favicon, touch icon and social PNG/SVG cards from supplied brand assets with
`npm run assets:brand` when branding changes. The document illustration in `src/components/Papers.astro` uses the same names and aliases as the demo.

## Checks and maintainability

`npm run check` checks source formatting, Astro/types, release tests, the
production build and generated links/metadata. `npm run format` formats editable
source. The installer render test builds a synthetic release in an isolated
temporary directory; it never changes the real manifest or user preview.

For the interactive checks, start `npm run dev` and run `npm run check:motion`
with Chrome installed. This uses Playwright with a simulated clock and clipboard.
To check WebKit, run `npx playwright-core install webkit` followed by
`BROWSER=webkit npm run check:motion`. Set `PORT=8787` for the local Workers preview.
The [handoff](docs/design/redesign-2026-12/README.md) lists the motion criteria.

`.github/workflows/check.yml` runs the static checks and validates the separate preview
build on pushes and pull requests. It uses read-only repository access and does
not deploy. The workflow passed on GitHub for the initial publication of `main`.
Deployments remain manual through `npm run deploy`; GitHub pushes only run checks.

## Review checkpoints and licensing

The reviewed Stage 1 clone is preserved at Git tag `reference-clone-stage1`;
its upstream pin, source hashes and QA captures remain in `docs/reference/`.
Stage 2 decisions and implementation acceptance are in `docs/design/` and
`docs/adr/`. Original launch verification: `docs/evidence/completion/verification.md`.

Website code: MIT (retained T3 copyright). mdoc: GPL-3.0-or-later.
See LICENSE and NOTICE.md for source, asset and font attribution.
