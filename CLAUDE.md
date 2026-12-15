# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Vite dev server with HMR
- `npm run build` — type-check (`tsc -b`) then production-build with Vite
- `npm run lint` — run ESLint over the project
- `npm run preview` — serve the production build locally

There is no test runner configured in this project yet.

## Architecture

This is a minimal Vite + React 19 + TypeScript app, currently at template-default state (no routing, state management, or data-fetching layer has been introduced yet).

- `src/main.tsx` — entry point, mounts `App` into `#root` under `StrictMode`.
- `src/App.tsx` — the single top-level component; all UI currently lives here.
- `src/assets/` — static images imported directly by components (e.g. `hero.png`).
- `index.html` / `public/` — Vite static entry and public assets (e.g. `public/icons.svg`, referenced via `<use href="/icons.svg#...">` in `App.tsx`).

TypeScript is split via project references:
- `tsconfig.json` — root, references the other two.
- `tsconfig.app.json` — app source (`src/`), bundler-mode resolution, `noEmit`, strict unused-locals/params checks.
- `tsconfig.node.json` — config files (e.g. `vite.config.ts`).

ESLint (`eslint.config.js`) uses flat config with `typescript-eslint`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh` (Vite-oriented rules). Type-aware lint rules are not enabled by default.

As the codebase grows beyond this template, update this file with real architectural boundaries (routing, state, API layer, etc.) rather than file-by-file descriptions.
