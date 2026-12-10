# SPEC

Technical specification for Statix. Keep this short. Update whenever a dependency, version, or feature changes.

## Project

- **Name:** Statix
- **Description:** Statix is an educational web app for vocational high school (SMK) students to learn statistics. It provides registration/login/guest access, an About page, and an interactive mini game on skewness curves (Kurva Skewness) with 8 guided steps. The app is frontend-only and uses local assets for visuals.

## Tech stack (exact versions)

Versions read from `package.json` and `package-lock.json` (npm, lockfileVersion 3).

- **Language:** TypeScript 5.9.3 (`typescript`)
- **Framework:** Next.js 16.5.1 (`next`, App Router)
- **React:** react 19.3.1, react-dom 19.3.1
- **Styling:** Tailwind CSS 4.3.3 (`tailwindcss`) with `@tailwindcss/turbopack` 4.3.3 (wired in `next.config.ts`)
- **Linting:** ESLint 10.16.0 (`eslint`) with `eslint-config-next` 16.5.1 (flat config)
- **Type packages:** `@types/node` 20.19.43, `@types/react` 19.3.3, `@types/react-dom` 19.3.0
- **Node.js (local dev):** v22.23.1 (per local environment; no `.nvmrc`/`engines` field in package.json)
- **Hosting:** Vercel (planned)
- **Source control:** GitHub (git repo present)
- **Database:** None

## Environment requirements

- **Node.js:** Node.js 20+ recommended (matches `@types/node` 20.x); project currently developed on Node v22.23.1. No `engines` field enforced.
- **Package manager:** npm (evidenced by `package-lock.json`).
- **Environment variables:** none.
- **Fonts:** system fonts only (no external font requests).
- **Dependencies:** use only packages already in `package.json`; no new dependencies.

## Main features

- **Login screen with guest mode:** Opening screen on `/` (bg-login/logo, login + guest buttons). Login form supports masuk/daftar switch (same page). Login checks registered accounts only (registered accounts only). Guest/login/register success routes to tutorial or main menu based on session.
- **First-time tutorial:** 9-slide tutorial (Galih/Wahyu/Sekar/Ratri) in standard Indonesian (light Semarang flavour max 1 word/line) on bg-menu; uses `CHARACTERS`, typing bubble, speaking dots at bottom-right of bubble (only while typing, opacity wave), breathing bob, slide-in transition, highlights only (no arrows) - each highlight appears only on the slide that explains that item (slide 5 highlights Materi, LKPD, and Contoh Soal together), "Di sini" label + static 4px yellow highlight. `Lewati` shows confirmation ("Anda yakin ingin melewati tutorial?" / "Kamu bisa melihat panduan ini lagi dari halaman About."). `MENU_TARGETS` exported from `components/Tutorial.tsx` (single source, includes `akun`).
- **Main menu:** `/` shows MainMenu after tutorial is complete. Grid 3x2: Profil, Materi, LKPD, Contoh Soal, Mini Game, About. Only Mini Game (`/minigame`) and About (`/about`) navigate; others press-animation only.
- **About page:** `/about` explains Statix, menu functions, login/register/guest info, mini-game/soal cerita/catatan usage, and 4 pemandu cards (data from `lib/characters.ts`, horizontal layout, full cerita).
- **Mini Game Kurva Skewness (8 steps):** `/minigame` is the only functional game (bg-kelas + navy 70% overlay, music-belajar). Progress 1-8, step opens only after the previous is correct. Steps: 1 input mean/median/modus/s (nilai table chips shown); 2 per-value benar/salah checks (Isi ulang keeps values); 3 type K from formula; 4 K check (Hitung ulang); 5 sign detection text (K POSITIF/NEGATIF/NOL + tail line); 6 drag yellow handle on a separate K scale (ticks -0,60..+0,60, handle snaps to 0,01, readout pill shows two-decimal comma value) to match curve to K (tol 0,02); 7 confirmed final curve; 8 place dashed mean/median/modus lines (tol 0,1 each). Finish screen shows summary + Main lagi / Kembali ke Menu. Data/tolerances live in `lib/stat.ts` (N=45, mean≈7,13, median=7, modus=7, s≈1,53, K≈0,09). Soal Cerita modal auto-opens on first visit; Catatan bottom sheet (white 88%, max-height 80dvh scrollable; canvas + textarea) keeps notes in React state only.
- **Notes panel (Catatan):** Implemented in `/minigame` (`components/Catatan.tsx`); drawing canvas + textarea, data is React state only and lost on reload.
- **Audio settings:** localStorage key `statix:volume` (JSON `{ music: 0.4, sfx: 0.6, musicOn: true }`); changes apply immediately. `statix:sfx` is kept in sync (`on`/`off`) for SFX toggle compatibility.
- **Story panel (SoalCerita):** Implemented in `/minigame` (`components/SoalCerita.tsx`); fixed story text, auto-opens on first visit, then via the Soal Cerita button.
- **Portrait overlay:** Full-screen overlay shown only when `(pointer: coarse) and (orientation: portrait)` matches.
- **Sound master toggle:** TopBar `Suara nyala/mati` is master switch (visible on every page). Pressing `Suara nyala` starts the current page music immediately (the press is the user gesture) fading in over 600ms at the saved music volume; the track is the one the current page sets. `Suara mati` fades music out over 300ms and mutes all SFX; stored in `statix:sfx` and `statix:volume` (`musicOn:false`, `sfx:0`). Turning on restores last values. On page load with sound already on, music still waits for the first pointerdown/keydown. Account panel shows sound sliders and "Suara sedang mati" note when master is off.
- **Background music:** Per-screen looping music via `lib/music.ts` (one `HTMLAudioElement`, 600ms crossfade, no autoplay before first pointerdown/keydown). Tracks: opening+login=`/music/music-login.mp3`, main menu+tutorial=`/music/music-menu.mp3`, `/minigame`=`/music/music-belajar.mp3`, `/about`=`/music/music-about.mp3`.
- **Account panel:** TopBar account button opens `AccountPanel` (guests allowed). Sections: Tampilan (Terang/Gelap, `statix:theme`), Profil (nama lengkap + username, registered only), Ganti password (registered only). Guest sees Tampilan + Daftar CTA (starts logout confirmations then opens register form). No logout button inside panel.

## Auth/session (decided)

- All accounts are created through registration (no hardcoded credentials).
- Registration adds accounts (username + password only). Username 3-20 chars (`[A-Za-z0-9_]`), password min 6 chars. Stored as `{ username, namaLengkap?, passwordHash }` in `statix:accounts`.
- Registered accounts stored in localStorage key `statix:accounts` as `{ username, namaLengkap?, passwordHash }`. `passwordHash` is SHA-256 hex via `crypto.subtle.digest`; plain password never stored.
- Session stored in localStorage key `statix:session` with fields `{ user, guest, tutorialSelesai }`; stays until logout.
- Logout uses two-step confirmation (`LogoutConfirm`); only final confirmation calls `logout()` and returns to `/`.

## Commands

From `package.json` scripts:

- **Install:** `npm install`
- **Dev:** `npm run dev` (runs `next dev`)
- **Build:** `npm run build` (runs `next build`)
- **Start (prod):** `npm run start` (runs `next start`)
- **Lint:** `npm run lint` (runs `eslint`)
- **Deploy:** Vercel deployment (no custom deploy script in package.json; typical flow: push to GitHub / `vercel` CLI).


## Theme

- `data-theme="light"|"dark"` on `<html>`, stored in localStorage `statix:theme` (default light). Applied before first paint via inline script in `app/layout.tsx`.
- Theme variables in `app/globals.css` control text/card/input/border surfaces. Brand colors (blue/yellow/green/red) and logo stay unchanged.
- Dark mode: card surface `#0f1b3d` at 90% opacity; background image overlays use 55% dark overlay.
