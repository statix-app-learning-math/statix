# RULES

Hard rules for the Statix project. These are mandatory and override default habits. If a request conflicts with a rule, tell the owner and ask before proceeding.

## DO (style, structure, patterns)

- **Stack/patterns:** Use Next.js App Router (`app/`), React function components, and TypeScript (`strict: true`). Keep the existing `@/*` path alias.
- **Files/folders:** Routes go in `app/` (`page.tsx`, `layout.tsx`, route folders like `app/about/page.tsx`). Reusable UI goes in `components/` (one component per file, PascalCase filename matching component name, e.g. `components/TopBar.tsx`). Shared logic/data helpers go in `lib/` (e.g. `lib/auth.ts`, `lib/stat.ts`).
- **Naming:** PascalCase for React components/types; camelCase for functions, variables, and hooks; route folder names lowercase. Use default exports for route pages/layouts; named exports are fine for components/helpers when appropriate.
- **Styling:** Use Tailwind CSS utility classes (Tailwind v4 project setup). Keep global styles in `app/globals.css`. Prefer existing theme/CSS variables when fitting; follow the visual palette rules below.
- **Assets:** Reference static assets from `public/` via absolute paths (e.g. `/bg/bg-login.webp`, `/karakter/galih-bicara.webp`). Use `next/image` for images where appropriate.
- **Code quality:** Keep code small, readable, and consistent with surrounding code. Pass lint (`npm run lint`) for changes you make. Keep TypeScript types explicit when non-obvious.
- **Auth/data (planned):** Dummy auth lives in `lib/auth.ts` only; session via `localStorage` (no backend). Statistics/game data helpers live in `lib/stat.ts`.
- **Docs:** Keep `/docs/FILE_MAP.md`, `/docs/SPEC.md`, and `/docs/RULES.md` accurate when changes affect them.

## DON'T (prohibitions)

- Do not modify files outside the task scope.
- Do not delete code without asking.
- Do not install new dependencies without asking.
- Do not change versions in `SPEC.md` silently.
- Do not hardcode secrets, API keys, or passwords. All accounts are created through registration.
- Do not use deprecated APIs.
- Do not refactor unrelated code.
- Do not add a database, backend, or external API.
- Do not use emoji anywhere in the UI.
- Do not use purple in colors.
- Do not use the star icon.

## Visual rules

- **Palette:** navy `#1e3a8a` for text and outlines; blue `#2563eb` for primary buttons; yellow `#facc15` for accents; green `#16a34a` for correct; red `#e11d48` for wrong. Do not introduce purple.
- **Assets:** Use only the assets already in `public/`. Do not generate new images.
- **Icons/characters:** Reuse existing `public/ui/`, `public/karakter/`, `public/logo/`, and `public/bg/` assets. No emoji, no star icon.

## Workflow rules

- Always read `/docs/RULES.md`, `/docs/SPEC.md`, and `/docs/FILE_MAP.md` before editing code.
- Read only the code files that `FILE_MAP.md` lists as relevant to the task.
- After finishing a task, update the affected docs.
- If a request conflicts with a rule, tell the owner and ask before proceeding.

## Questions for owner

- Should notes (Catatan) be persisted in `localStorage` or be lost on page reload?
- Is the Mini Game Kurva Skewness the only functional/interactive feature for now (with other menu items as placeholders/links), or should others also work?
- Should the existing default starter assets in `public/` (`next.svg`, `vercel.svg`, `globe.svg`, `window.svg`, `file.svg`) and `app/favicon.ico` be kept or removed when the UI is built?
- Should the app support dark mode, or use a single light theme matching the Statix palette/background assets?
- What language should the UI copy use (Indonesian only, or mixed), and is there any preferred tone/wording?
- For "guest mode", what limitations (if any) should guests have compared to registered logged-in users?
- Is the 8-step mini game content/copy/data fixed (to be provided) or should it be drafted as part of implementation?

## Owner Rules

- Do not add any hardcoded login credential. All accounts are created by user registration and stored in localStorage key `statix:accounts` as `{ username, namaLengkap?, passwordHash }` (SHA-256 hex, never plain password).
- Auth/session: login checks registered accounts only. Session stored in localStorage `statix:session` (`{ user, guest, tutorialSelesai }`) until logout. Guest mode allowed.
- Theme: `statix:theme` (`light`/`dark`) applied before first paint; theme switch lives only in AccountPanel.
- Audio: `statix:volume` stores `{ music, sfx, musicOn }`; `statix:sfx` kept in sync for SFX on/off toggle. No music autoplay before first user gesture.
