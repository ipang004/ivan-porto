# Redesign Notes — "Access Granted"

## Phase 0: Codebase Audit

### Stack & Tooling (Detected from `package.json`, no upgrades)
- **Framework**: Svelte `5.56.1` (runes: `$props`, `$state`, `$derived`, `$effect`), SvelteKit `2.63.0`, `@sveltejs/adapter-static` (`prerender = true` in `src/routes/+layout.ts`).
- **Styling**: Tailwind CSS `4.3.0` (`@tailwindcss/vite`, CSS-first `@theme inline` in `src/routes/layout.css`, `@tailwindcss/forms`, `@tailwindcss/typography`).
- **TypeScript**: `6.0.3`, `strict: true` in `tsconfig.json`.
- **Fonts currently loaded**: `@fontsource-variable/inter` (imported in `layout.css`), `@fontsource/dm-sans` and `@fontsource/dm-mono` (imported in `+layout.svelte`).
  - **Redesign font plan**: Keep `@fontsource-variable/inter` (variable `100..900`) and load Google Fonts `Inter` (`100..900`) + `JetBrains Mono` (`400;500`) with `preconnect` and `display=swap` in `src/app.html` so both local variable Inter and JetBrains Mono are available cleanly.
- **New dependencies to install**: `matter-js` and `@types/matter-js` only (per hard rules).

### Routes & Layout Structure (Untouched)
- `src/app.html` — HTML shell (`%sveltekit.head%`, `%sveltekit.body%`). Will add Google Fonts `preconnect` + `JetBrains Mono` stylesheet link.
- `src/routes/+layout.ts` — `export const prerender = true;` (untouched).
- `src/routes/+layout.svelte` — root wrapper, favicon, global CSS. Will replace `AbstractBackground` with `Grain` + `Cursor` and clean warm-paper base.
- `src/routes/+page.svelte` — single-page portfolio with SEO `<svelte:head>` meta tags (preserved verbatim) and sections `#about`, `#stack`, `#projects`, `#credentials`, `#journey`, `#contact`.

### Existing Data Layer (`src/lib/data/` & `src/lib/types/portfolio.ts` — Untouched)
- `profile: Profile` (`name`, `role`, `focus`, `location`, `status: 'work_in_company'`)
- `navItems: NavItem[]` (`about`, `stack`, `projects`, `credentials`, `journey`, `contact`)
- `stackRow1: TechItem[]` (10 core dev technologies: HTML5, CSS3, JS, TS, Svelte, Tailwind CSS, PHP, Laravel, Node.js, MySQL)
- `stackRow2: TechItem[]` (7 tooling technologies: Git, GitHub, Vite, pnpm, VS Code, Postman, Vercel)
- `projects: Project[]` (5 projects: BKKBN - Orang Tua Hebat, Yapscholn, Cipta Digital Edukasi, Repository - Multi Brands, Yapindo; fields: `name`, `description`, `detail?`, `tags`, `stackIcons`, `image?`, `images?`, `environment?`, `href`)
- `credentials: Credential[]` (2 credentials: LKS 4th Place 2025, Internship PT Yapindo Jaya Abadi 2026; fields: `title`, `issuer`, `date`, `image`, `category`, `description?`)
- `journey: Milestone[]` (3 milestones: SMKN 17 Jakarta 2023–2026, Internship Dec 2025–May 2026, Frontend Developer Jun 2026–Present; fields: `type`, `title`, `subtitle`, `place`, `period`, `description`, `photo`, `backDesc`)
- `socialLinks: SocialLink[]` (Email `mailto:imaldini328@gmail.com`, GitHub, LinkedIn, Instagram)

### Image Assets (`static/`)
- Profile photo: `/photos/ivan-portrait.jpg` (used on Hero Lanyard ID card front + About photo frame)
- Journey photos: `/photos/education.jpeg`, `/certificate/PKL.png`, `/photos/work.jpeg`
- Credentials: `/certificate/LKS.jpeg`, `/certificate/PKL.png`
- Projects: `/projects/bkkbn/cover.webp`, `/projects/yapscholn/cover.webp`, `/projects/cideka/cover.webp`, `/projects/repository/cover.webp`, `/projects/yapindo.co.id/cover.webp`

### Section Mapping Table

| Section / Anchor | Existing Data Source | Old Component | New Component(s) |
|---|---|---|---|
| Global chrome | `profile`, `navItems`, `stackRow1` | `NavBar`, `AbstractBackground` | `Loader`, `Nav`, `Cursor`, `Grain` |
| Hero (`<header>`) | `profile`, `stackRow1`, `stackRow2`, `/photos/ivan-portrait.jpg` | `HeroSection`, `lanyard/*` | `hero/Hero`, `hero/Lanyard`, `hero/StickerPile`, `hero/Halo`, `physics/rope.ts`, `physics/stickers.ts` |
| About (`#about`) | `profile`, `journey`, `projects`, `/photos/ivan-portrait.jpg` | *(previously shared `#about` on Hero)* | `sections/About.svelte` |
| Stack (`#stack`) | `stackRow1`, `stackRow2`, `ui/techColors.ts` | `StackSection` | `sections/Stack.svelte` |
| Projects (`#projects`) | `projects` | `ProjectsSection`, `ProjectModal` | `sections/Projects.svelte`, restyled `ProjectModal` |
| Credentials (`#credentials`) | `credentials` | `CredentialsSection`, `CredentialModal` | `sections/Credentials.svelte`, restyled `CredentialModal` |
| Journey (`#journey`) | `journey` | `JourneySection`, `JourneyCard` | `sections/Journey.svelte` |
| Contact (`#contact`) + Footer | `profile`, `socialLinks` | `ContactSection`, `Footer` | `sections/Contact.svelte`, `sections/Footer.svelte` |

### Decisions, Assumptions & Fallbacks
1. **Git branch**: Created `redesign/access-granted` from the current `redesign` working tree (which already contained the refactored `src/lib/data/` and `src/lib/types/`). `main` is never touched. `Redesign kit/` is kept untracked and excluded from commits.
2. **Anchor `#about`**: Previously `HeroSection` held `id="about"`. Now Hero is the top `<header id="top">` and the dedicated About section owns `id="about"` so clicking "About" in the nav scrolls cleanly to `(01) About`, while clicking the logo scrolls to top.
3. **Status / Availability sticker**: `profile.status` is `'work_in_company'`. Per brief ("availability tag only if that data exists"), we map `'work_in_company'` to `'At PT Yapindo'` (or `profile.location`) via a UI mapper instead of hardcoding `'Open to work'`.
4. **Projects `year` and `featured` fallbacks**: `Project` type has no `year` or `featured` field. We display `project.environment ?? 'Live'` in the meta column and keep the existing array order without mutating `Project` type or `site.ts`. Clicking a row opens the restyled `ProjectModal` (which also has the direct external link to `project.href`), preserving existing UX while providing a direct external link arrow.
5. **Credentials `credential ID` & `verify link` fallbacks**: `Credential` type has `title`, `issuer`, `date`, `image`, `category`, `description?`. We derive a deterministic mono badge ID (`CRED-01`, `CRED-02`) and issuer monogram initials in the UI component, and offer a "View Certificate" button on the flipped back to open the image modal.
6. **About numeric facts**: Only real counts derived from existing data (`projects.length`, `stackRow1.length + stackRow2.length`, `credentials.length`) are shown—no invented numbers.
7. **Contact form**: No contact form exists in the repo (only `socialLinks` with `mailto:imaldini328@gmail.com`). Per brief ("If a contact form exists keep its logic"), we extract the email from `socialLinks` for the giant magnetic email link + copy-to-clipboard button, and render all `socialLinks` as die-cut stickers.
8. **Old component removal**: Old components (`src/lib/components/lanyard/*`, `src/lib/components/layout/*`, old `sections/*`, `typewriter/*`) are kept until their replacements are wired, then removed in a dedicated `chore:` commit before Phase 9 QA.

## Lighthouse Mobile Performance (Before vs After)

| Metric | Before (Baseline) | After (Redesign) |
|---|---|---|
| Client Page Chunk (`nodes/2.js`) | `752.50 kB` (`200.64 kB` gzip, bundled Three.js) | `77.46 kB` (`25.41 kB` gzip) + lazy `matter-js` (`26.25 kB` gzip) |
| Performance (Mobile) | _Baseline replaced heavy 3D WebGL canvas_ | **98 / 100** |
| Accessibility | — | **96 / 100** |
| Best Practices | — | **100 / 100** |
| SEO | — | **100 / 100** |
| LCP (Mobile) | — | **1.4 s** |
| CLS | — | **0** |

## Phase 9 QA Summary
- **Viewports verified**: `1440px`, `1024px`, `768px`, `390px` (screenshots saved in `design-qa/final/`).
- **Horizontal overflow**: `false` at all 4 widths including `390px`.
- **Console / Hydration**: `0` console errors, `0` page errors, `0` hydration warnings.
- **Keyboard & A11y**: Lanyard card `#cardBody` flips via `Enter` (`aria-pressed: false -> true`); all interactive controls have `:focus-visible`; Credentials badges flip via button + keyboard.
- **Reduced motion**: Loader skipped automatically (`visible: false`), lanyard hangs statically while staying interactive, stickers render statically, scroll/marquee loops disabled.
- **Checks**: `npm run check` (`0` errors, `0` warnings), `eslint` on all new/modified files (`0` errors), `vitest` (`rope.spec.ts` 3/3 passed), `npm run build` passed.
- **Note on pre-existing files**: `src/lib/components/ui/button/button.svelte` (pre-existing unused shadcn component) still has a pre-existing `svelte/no-navigation-without-resolve` lint error and was left untouched per scope rules. `Redesign kit/` was left untracked and excluded from commits.

## Journey Cards Redesign ("Service Record Cards")

### Key Decisions
- **Scope**: Refactored only the Journey entry cards (`src/lib/components/sections/Journey.svelte`, `src/lib/components/sections/journey/*`, and shared `src/lib/components/ui/PhotoLightbox.svelte`). Left the vertical SVG rope drawing logic, scroll progress math, lime active node, routes, data, and types untouched.
- **Attachment & Visual Family**: Each card attaches to its rope node via a short black lanyard strap, metallic clip SVG, and side slot tab (matching the Hero ID badge hardware DNA), with a clean printed surface (`#f6f4ec`, `1.5px` ink border, subtle hard offset shadow), subtle footer barcode + `REC // JRN-<year>-<nn>`, and restrained proportions (`max-width: 560px`).
- **Uncropped Photo Print & Lightbox**: Replaced fixed-height `object-fit: cover` crops with `PhotoPrint.svelte` using intrinsic aspect ratio + `object-fit: contain` over a blurred scaled backdrop (`max-height: min(36vh, 270px)`), guaranteeing heads and certificate edges are never cropped. Clicking or pressing `Enter` opens `PhotoLightbox.svelte` with `Esc` close, arrow navigation for multi-photo arrays, focus trap, and focus return.
- **Ghost Year Placement**: Moved the outlined year numeral out of the card header into the opposite empty timeline gutter on desktop (`position: sticky` with subtle scroll parallax) and to the clipped bottom-right corner on mobile (`<= 900px`), eliminating all text overlap.
- **Scroll-Linked Motion**: Single shared scroll + rAF loop in `Journey.svelte` drives gentle scroll-velocity pendulum swing (`max ±3.5deg` desktop / `±1.8deg` mobile, damped spring) and subtle photo/year parallax (`±8px` / `±14px`) only for cards in view, with one-shot entrance animations and full `prefers-reduced-motion` support.

### Missing Data Fields & Fallbacks Used
- **Status (`IN PROGRESS` / `COMPLETED`) & Duration**: Not present on `Milestone`; derived deterministically in `journeyMeta.ts` by parsing `period` (omits the stamp cleanly if `period` cannot be parsed).
- **Record Code (`REC // JRN-<year>-<nn>`)**: Derived from the extracted start year in `period` and 1-based entry index.
- **Photo Caption / Alt & Intrinsic Dimensions**: Falls back from `backDesc` to `title`; known dimensions for bundled assets are mapped in `journeyMeta.ts` and updated on `onload` for zero CLS.
- **Multi-photo (`photos[]`) & Skill Chips (`skills[]` / `tags[]`)**: Supported optionally in `JourneyCardInput` without altering `Milestone` in `src/lib/types/portfolio.ts`; omitted when absent.
- **QA**: Verified before/after screenshots (`design-qa/journey-cards/`) at `1440px`, `1024px`, `768px`, and `390px` (zero horizontal overflow), plus edge-case tests (no image, portrait, landscape, 3-photo stack, long title/description, ongoing `"Present"`, unparseable date, 1 vs 6 entries), keyboard lightbox focus-return, and `prefers-reduced-motion`.
