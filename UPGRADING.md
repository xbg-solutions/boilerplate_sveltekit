# Upgrading

Read this before bumping `@xbg.solutions/bpsk-*` across a major. Each section
says what actually changed in the packages, so the bump can be sized from
facts rather than from svelte-check output.

Peer requirements (from 2.2.0): `svelte ^5`, `@sveltejs/kit ^2.12 || ^3`; `firebase
^11 || ^12 || ^13` for `bpsk-utils-firebase-auth`, `bpsk-utils-file-upload` and
`bpsk-utils-presence` only. (2.1.1: kit `^2`, firebase `^11 || ^12`; before that
firebase `^11`.)
`bpsk-core` and `bpsk-utils-sanitizer` have no Firebase peer, so a project that
consumes only those two may sit on any `firebase` version.

## 2.1.1 → 2.2.0 — SvelteKit 3, Firebase 13 and Vitest 5 allowed

No API change, and no consumer has to move: the peer ranges were widened, not
shifted. `bpsk-utils-seo`'s `Seo.svelte` now reads `page` from `$app/state`
(`$app/stores` is gone in SvelteKit 3), which needs SvelteKit 2.12 or later.
`STANDARD_FIREBASE_MOCKS` in `bpsk-test-utils` is now typed as a `Record`.

If you do move a product to the new majors:

- **Firebase 13 needs Node 24.12+**, SvelteKit 3 needs Node 22.17+, Vite 8 and
  TypeScript 6. Firebase 11/12 remain fine on Node 22.
- `svelte.config.js` is no longer read. Pass its contents to `sveltekit()` in
  `vite.config.ts`, with everything under `kit` moved to the top level. This
  repo keeps them in `sveltekit.options.ts`.
- `tsconfig.json` extends `$app/tsconfig`; `Handle` comes from
  `@sveltejs/kit/hooks`.
- If `manualChunks` sends all of `node_modules` to one vendor chunk, exclude
  `@sveltejs/kit` or the build fails.
- `$app/environment` still works at runtime but has no types; see
  `src/app-environment.d.ts`.
- TypeScript 6 stops loading `@types/*` automatically: list `"types": ["node"]`.

## 2.1.0 → 2.1.1 — compiled ESM carries explicit `.js` extensions; firebase 12 allowed

No API change. `bpsk-utils-firebase-auth` and `bpsk-utils-file-upload` now accept
`firebase ^11 || ^12` — the whole suite (svelte-check, 823 unit + 48 integration)
was run against firebase 12.18 before widening. build and accounts are on 12;
the other products on 11. A new package that needs firebase should declare the
same range. Every relative specifier in the published `lib/` output now
ends in `.js` (or `/index.js`), added by `scripts/add-js-extensions.mjs` at
the end of each package's build. Before this, tsc emitted the specifiers as
written in source and plain Node could not resolve them, which surfaced in
any consumer that prerendered a page pulling a bpsk package in server-side:

    Cannot find module '.../bpsk-utils-secure-storage/lib/constants/secure-storage.constants'

Consumers worked around it with `ssr: { noExternal: [/^@xbg\.solutions\//] }`
in vite.config and `server: { deps: { inline: [/@xbg\.solutions\//] } }` in
vitest configs (sf-mapper and morph carry both). On 2.1.1 those are no
longer needed; they are harmless to keep.

## 2.0.0 → 2.1.0 — `bpsk-core` becomes a peer dependency

Every `bpsk-utils-*` package and `bpsk-test-utils` now lists `bpsk-core` (and
any sibling `bpsk-utils-*` it builds on) under `peerDependencies` instead of
`dependencies`. **Your project must list `@xbg.solutions/bpsk-core` itself**
(every existing consumer already does).

Why: `bpsk-core` holds module-level state — the Firebase handle in
`utils/firebase.ts`, the toast and logger stores. With `dependencies`, npm
would quietly install a second copy of core under a util whenever the ranges
did not overlap, and the app would run two Firebase init states. npm now
warns instead of nesting.

Also in 2.1.0: `bpsk-utils-firebase-auth` imports `clearStoredEmail`
statically during logout (was a dynamic import; no behaviour change).

Bump: set every `@xbg.solutions/bpsk-*` range to `^2.1.0`, `npm install`,
`svelte-check`. No code changes are expected.

## 1.2.7 → 2.0.0 — no API changes

Despite the major number (chosen to match `backend-core` 2.0 on the same
day), the whole diff to `bpsk-core` source is:

- `config/security.ts`: `X-XSS-Protection` header set to `0` (the legacy
  auditor is deprecated; CSP is the defence) and `payment=()` added to
  `Permissions-Policy`.
- `config/security.ts`: `sanitizeHtml()` no longer throws during SSR and
  prerender — it falls back to entity escaping when `document` is undefined.
- Every util's internal range moved from `^1.0.0` to `^2.0.0`.

Elsewhere: comments only in `bpsk-utils-csrf` and `bpsk-utils-secure-storage`
(clarifying that neither is a confidentiality boundary — the double-submit
cookie cannot be HttpOnly from client JS, and the synchronous storage path is
plaintext), and small fixes in three registry components.

Every symbol exported by 1.2.7's `bpsk-core` index is still exported, under
the same name, by 2.0.0. `AuthResult` from `types/auth.types` is the canonical
one; the Firebase-shaped one is re-exported as `FirebaseAuthResult` — this was
already so in 1.2.7.

Bump: set every range to `^2.0.0` (or straight to `^2.1.0`), `npm install`,
`svelte-check`. Nothing else.

## Vendored copies

One consumer carried the packages as npm workspaces under
`frontend/packages/` rather than installing from the registry. Do not do
this: it forks every package silently. Delete the tree, add the packages you
import to `package.json`, and reinstall.

## General flow

1. Bump ranges in `frontend/package.json`; `npm install`.
2. `npm run check` (svelte-check) — must be 0 errors.
3. `npm run test:unit` where the project has one.
4. Build, and confirm the built bundle contains the string from
   `static/version.json` — a bundle without it is a dev build shipped by
   mistake (`NODE_ENV=development` in a `.env` does exactly that).
