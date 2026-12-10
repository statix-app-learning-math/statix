# FILE_MAP

Index of important files so future sessions do not need to scan everything. Update this file whenever a file is added, renamed, moved, or deleted.

## Tree (current)

```
statix/
├── AGENTS.md                 # Harness/Next.js agent instructions (auto-managed blocks)
├── README.md                 # Default create-next-app readme
├── package.json              # Project manifest, scripts, dependencies
├── package-lock.json         # npm lockfile (lockfileVersion 3)
├── next.config.ts            # Next.js config
├── tsconfig.json             # TypeScript config (strict, @/* alias)
├── eslint.config.mjs         # ESLint flat config (next core-web-vitals + typescript)
├── next-env.d.ts             # Next.js generated TS env types (gitignored)
├── .gitignore                # Git ignore rules
├── app/
│   ├── favicon.ico           # Legacy starter favicon (still present)
│   ├── icon.png              # App icon (512x512) generated from public/logo/favicon.webp
│   ├── globals.css           # Global styles: Tailwind v4 import, Statix palette vars, press/page-enter animations, slider styles, reduced-motion rules
│   ├── layout.tsx            # Root layout; renders TopBar + children + OverlayPortrait + LogoutConfirm + AccountPanel + SfxProvider
│   ├── page.tsx              # Home route (client): opening/login/tutorial/main-menu flow; sets music track (login/menu) on view
│   ├── about/
│   │   └── page.tsx          # About page: Statix info, menu/auth/mini-game guides, pemandu cards; sets about music track
│   └── minigame/
│       └── page.tsx          # Mini Game placeholder page (bg-kelas + kembali to /); sets belajar music track
├── components/
│   ├── TopBar.tsx            # Client top bar (max 1120px): account button opens AccountPanel, SFX toggle, logout via requestLogout()
│   ├── OverlayPortrait.tsx   # Client overlay: shows only on (pointer: coarse) and (orientation: portrait)
│   ├── LogoutConfirm.tsx      # Client 2-step logout confirm modal; listens for statix:request-logout
│   ├── SfxProvider.tsx       # Client global pointerdown listener; plays click SFX for buttons/role=button/data-sfx
│   ├── AccountPanel.tsx      # Client account/settings modal: Tampilan + Suara (music on/off, music/sfx sliders) using statix:volume
│   ├── MusicTrackSetter.tsx  # Client helper; calls playTrack(track) on mount
│   ├── OpeningScreen.tsx     # Opening screen: bg-login, logo, login button + guest button
│   ├── LoginForm.tsx         # Login/register form; async auth; plays correct/wrong SFX on result
│   ├── Tutorial.tsx          # 9-slide tutorial + exports MENU_TARGETS; CHARACTERS, small MenuCard map, highlights only (no arrows), Lewati/slide-in animations
│   ├── PemanduBubble.tsx     # Character bubble (nama+kelas) with typing, speaking dots, breathing bob; reduced-motion fallback
│   ├── MainMenu.tsx          # Main menu grid (3x2) using MENU_TARGETS labels; Mini Game/About links, others press-only
│   ├── MenuCard.tsx          # Reusable menu card (default/small, highlighted); Link when href provided, else press-only button
│   ├── AboutSection.tsx      # Reusable white section card for About page
│   └── PemanduCard.tsx       # Guide card from Character data: band image + diam image + nama/kelas/minat/cerita
├── lib/
│   ├── auth.ts               # Dummy auth + localStorage accounts/session: login/register/hashPassword/requestLogout/etc.
│   ├── characters.ts         # CHARACTERS array + getCharacter() (galih/wahyu/sekar/ratri backstories/sapaan)
│   ├── music.ts              # Background music manager: one HTMLAudioElement loop, 600ms crossfade, queued until first gesture, statix:volume settings
│   ├── sfx.ts                # Web Audio SFX (click/correct/wrong); volume from statix:volume, legacy statix:sfx synced
│   └── stat.ts               # Skewness data/constants (NILAI, FREKUENSI, N, MEAN, MEDIAN, MODUS, S, K) + isClose helper
├── public/
│   ├── bg/                   # Background images (.webp): bg-kelas, bg-login, bg-menu, bg-perpustakaan
│   ├── karakter/             # Character images (.webp): galih/ratri/sekar/wahyu (bicara, diam)
│   ├── logo/                 # Logo assets (.webp): logo, logo-horizontal, favicon
│   ├── music/                # Background music (.mp3): music-login, music-menu, music-belajar, music-about
│   ├── ui/                   # UI icons/cards (.webp): 24 ikon-* + kartu-biru/kartu-kuning/kartu-putih
│   ├── file.svg              # Default Next.js starter asset (unused)
│   ├── globe.svg             # Default Next.js starter asset (unused)
│   ├── next.svg              # Default Next.js starter asset (unused)
│   ├── vercel.svg            # Default Next.js starter asset (unused)
│   └── window.svg            # Default Next.js starter asset (unused)
└── docs/
    ├── FILE_MAP.md           # This file
    ├── SPEC.md               # Technical specification
    └── RULES.md              # Hard rules and workflow
```

## File notes (what it does / key exports)

- `app/layout.tsx`: Root layout (server). Renders `TopBar`, page children, `OverlayPortrait`, `LogoutConfirm`, `AccountPanel`, `SfxProvider`.
- `app/page.tsx`: Client home route. Manages view state (`opening`/`login`/`tutorial`/`menu`) from session; sets music track (`login` or `menu`) on mount/view change.
- `app/about/page.tsx`: Server page. About content + pemandu cards built from `CHARACTERS`; mounts `MusicTrackSetter` for `about`; bottom center shows only the `Kembali` button linking to `/`.
- `app/minigame/page.tsx`: Server route page for Mini Game (bg-kelas, navy/70 overlay); renders `MiniGame` client component; mounts `MusicTrackSetter` for `belajar`.
- `app/globals.css`: Tailwind v4 entry; palette/theme vars (`data-theme` light/dark), system font, press/page-enter animations, slider styles, image-overlay helpers, reduced-motion rules.
- `components/TopBar.tsx`: Account chip (`Tamu`/username, data-tutorial="akun") opens Profil User panel + master sound toggle (`Suara nyala/mati`, master: music+SFX) + logout via `requestLogout()`.
- `components/AccountPanel.tsx`: Client modal opened by `statix:account-panel-open`. Sections: Tampilan, Suara (music on/off + music/sfx range sliders 0-100). Uses `lib/music.ts`.
- `components/MusicTrackSetter.tsx`: Client component that calls `playTrack()` on mount.
- `components/SfxProvider.tsx`: Mount-once pointerdown listener; calls `playClick()` for button/role=button/data-sfx targets (skips `data-sfx="none"`).
- `components/MenuCard.tsx`: Props include `size` (`default`/`small`) and `highlighted`. Default icons 72/96/128px by breakpoint; small variant for tutorial map.
- `components/MainMenu.tsx`: 3x2 menu using `MENU_TARGETS`; Mini Game/About links, others press-only.
- `components/Tutorial.tsx`: 9-slide tutorial (Bahasa Indonesia, light Semarang flavour max 1 word/line) with `Lewati` confirmation, slide-in, highlights only (no arrows) - each highlight appears only on the slide that explains that item (slide 5 highlights Materi+LKPD+Contoh Soal together), `Di sini` label + static 4px yellow highlight, MENU_TARGETS single source (includes `akun`).
- `components/PemanduBubble.tsx`: Uses `getCharacter()`; typing effect (25ms), 3-dot speaking indicator at bottom-right of bubble (only while typing, opacity wave), breathing bob, reduced-motion full-text fallback.
- `components/LoginForm.tsx`: Login/register; calls `playCorrect()` on success and `playWrong()` on failure.
- `components/PemanduCard.tsx`: Renders Character nama/kelas/minat/cerita (clamped 3 lines on phone).
- `components/MiniGame.tsx`: Client game controller. 8 steps (inputs -> checks -> K -> sign -> curve drag -> confirm -> line placement -> finish), progress 1-8, floating Soal Cerita/Catatan buttons, auto-opens Soal Cerita first visit (sessionStorage flag). Uses `lib/stat.ts` constants/tolerances and `lib/sfx.ts` feedback sounds.
- `components/Kurva.tsx`: SVG curve (x 0-14 ticks every 2, Frekuensi/X axes with arrows, no grid). Asymmetric curve from K (peak `7 + (K/0,6) x 3,5`, spreads `s x (1 -/+ 0,8K)`, K clamped -0,6..0,6). Modes: `k` (separate K scale track below x-axis: end ticks at -0,60/+0,60, labels every 0,20, minor ticks every 0,05, thicker 0,00 tick; handle snaps to 0,01 steps with pointer capture, white readout pill above handle), `static`, `lines` (dashed mean/median/modus lines with colored handles + value labels).
- `components/SoalCerita.tsx`: Modal card, white 85% with navy title/text and a 6px yellow top band; fixed story text; navy Tutup button bottom-right.
- `components/Catatan.tsx`: Bottom sheet, white 88% background, max-height 80dvh with internal scroll; drawing canvas (#f8fafc, 2px dashed border, navy 3px ink), Hapus coretan, textarea; strokes/text held in React state (MiniGame), lost on reload.
- `lib/auth.ts`: Registered-account auth + guest session (`statix:session`) + accounts (`statix:accounts`, SHA-256 hash) with `namaLengkap`; includes `updateProfile`/`changePassword`.
- `lib/characters.ts`: Exports `CharacterId`, `Character`, `CHARACTERS`, `getCharacter()`.
- `lib/music.ts`: Exports `playTrack()`, `stopMusic()`, `setMusicEnabled()`, `setMusicVolume()`, `setMasterSound()` (master switch: fade-in 600ms on enable using the press as gesture, fade-out 300ms on disable), `getSettings()`, `setSfxVolume()`. Uses `statix:volume` and one looping `HTMLAudioElement`.
- `lib/sfx.ts`: Exports `getSfxEnabled()`, `setSfxEnabled()`, `playClick()`, `playCorrect()`, `playWrong()`; Web Audio only; reads/writes `statix:volume` (syncs legacy `statix:sfx`).
- `lib/stat.ts`: Skewness data/constants (NILAI, FREKUENSI, N, MEAN, MEDIAN, MODUS, S, K), tolerances (0,01 / K 0,01 / curve K 0,02 / positions 0,1), `isClose()`, `clampK()`, `formatStat()`.

## Key relationships

- `app/layout.tsx` mounts global UI including `AccountPanel` and `SfxProvider`.
- `SfxProvider` -> `lib/sfx.ts` (click SFX). `TopBar` toggles SFX volume via `lib/sfx.ts`. `LoginForm` plays correct/wrong SFX.
- `AccountPanel` -> `lib/music.ts` (`getSettings`, `setMusicEnabled`, `setMusicVolume`, `setSfxVolume`).
- `app/page.tsx` / `MusicTrackSetter` -> `lib/music.ts` (`playTrack`) to set per-screen track.
- `Tutorial`/`PemanduBubble`/`PemanduCard`/About use `lib/characters.ts`.
- `Tutorial` exports `MENU_TARGETS` reused by `MainMenu`.
- `MenuCard` is reused by `MainMenu` (default) and `Tutorial` map (small/highlighted).
- `MiniGame` (`/minigame`) uses `Kurva`, `SoalCerita`, `Catatan`, `PemanduBubble`, `lib/stat.ts` (data/tolerances), and `lib/sfx.ts` (correct/wrong feedback).

## Where to find things

- Routes/pages: `app/` (`/`, `/about`, `/minigame`)
- Global styles: `app/globals.css`
- Reusable UI: `components/`
- Auth/session/accounts: `lib/auth.ts`
- Character data: `lib/characters.ts`
- Background music: `lib/music.ts`, `public/music/`
- Sound effects: `lib/sfx.ts`
- Statistics/game data: `lib/stat.ts`
- Static assets: `public/bg/`, `public/karakter/`, `public/logo/`, `public/music/`, `public/ui/`
- Docs: `docs/FILE_MAP.md`, `docs/SPEC.md`, `docs/RULES.md`

## Planned (not yet created)

(none — Mini Game Kurva Skewness, Catatan, SoalCerita, and Kurva are now implemented)
