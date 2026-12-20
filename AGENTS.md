# AGENTS.md — gba-web (掌上主机 · Web GBA Emulator)

A web-based GBA emulator shell: EmulatorJS (mGBA WASM core) + custom TypeScript UI.
Static-only, no backend. Deployed at `gba.d111kc.top` (planned).

## Stack

- TypeScript + Vite 6 (vanilla TS UI, no framework)
- EmulatorJS v4 loaded from CDN (`https://cdn.emulatorjs.org/stable/data/loader.js`)
- IndexedDB for ROM blobs + metadata (`src/db.ts`)
- PWA: `public/manifest.webmanifest` + `public/sw.js` (cache-first for core assets)

## Commands

- `pnpm install` / `pnpm dev` / `pnpm build` (tsc + vite build) / `pnpm preview`

## Conventions

- **Never commit ROM files or ship ROM download links.** ROMs are user-supplied local files only (legal constraint, by design).
- EmulatorJS cannot be destroyed in-page: leaving the player does a full page reload (`goHome` in `src/player.ts`). Don't convert to SPA-style teardown without a core change.
- Service Worker registration is production-only (`import.meta.env.PROD` gate in `src/main.ts`).
- Bump `CACHE` version in `public/sw.js` when changing cached asset structure.
- Commits: English, Conventional Commits (`feat:`/`fix:`/`chore:`), no Co-Authored-By trailers.
