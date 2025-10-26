# Repository Guidelines

## Project Structure & Module Organization
- Root files: `package.json`, `pnpm-lock.yaml`, and (expected) `index.js`.
- Runtime deps: `whatsapp-web.js`, `qrcode-terminal`.
- Recommended layout as code grows:
  - `src/index.js` (entrypoint) → bootstraps the client
  - `src/handlers/` → message, QR, and auth event handlers
  - `src/services/` → domain logic (e.g., routing commands)
  - `src/config/` → constants, env loading

## Build, Test, and Development Commands
- Install: `pnpm install`
- Run (current): `node index.js` or `node src/index.js` if using `src/`.
- Suggested scripts (add to `package.json`):
  - `start`: `node src/index.js` — run the bot
  - `dev`: `nodemon src/index.js` — hot reload during development
- Example: `pnpm add -D nodemon` then `pnpm dev`.

## Coding Style & Naming Conventions
- JavaScript (Node 18+). Use 2-space indentation.
- Filenames: kebab-case (`message-router.js`). Variables/functions: camelCase; classes: PascalCase.
- Prefer modules with clear responsibilities; avoid large files.
- Lint/formatting (not configured): recommend `eslint` + `prettier`.
  - Example: `pnpm add -D eslint prettier` and run `npx eslint --init`.

## Testing Guidelines
- No test framework configured yet.
- Recommendation: `vitest` or `jest` with colocated tests: `*.test.js` next to source or under `tests/`.
- Naming: mirror source path (e.g., `src/handlers/message.test.js`).
- Scripts example: `"test": "vitest run"`, `"test:watch": "vitest"`.
- Aim for >80% line coverage on handlers and services.

## Commit & Pull Request Guidelines
- Use Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`.
- Keep messages imperative and scoped: `feat(handlers): add text command router`.
- PRs should include:
  - Purpose and summary of changes
  - Setup/run steps (`pnpm i`, `pnpm start`)
  - Linked issue (if any)
  - Notes on QR/auth changes or breaking behavior

## Security & Configuration Tips
- Do not commit credentials, session data, or `node_modules/`.
  - Add `.gitignore` for `node_modules/`, `session.json`, `.env`.
- Use environment variables for config (e.g., headless mode, session path). Load via `dotenv` in `src/config/env.js`.
- Never paste QR tokens or session files in PRs; share redacted logs only.

## Agent-Specific Instructions
- When adding files, prefer the `src/` layout above.
- Keep changes minimal and focused; avoid unrelated refactors.
- If introducing tools (eslint, vitest), include the minimal scripts in `package.json` and document commands here.
