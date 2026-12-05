# WiKahon linting

Run these from `seals/` with the project's npm dependencies installed.

```sh
npm run lint
npm run typecheck
npm run build
```

`npm run lint` checks first-party JavaScript and TypeScript, including the app, service worker, provisioning script, and project configuration. ESLint retains the Next.js, React Hooks, and TypeScript presets. Generated Next.js and Android build output is ignored. The gate fails on any warning or error above the committed baseline. Use explicit control flow for runtime decisions. TypeScript conditional types are allowed.

## MVVM boundaries

Use `app/components/` for Views and `viewmodels/` for headless presentation logic. `models/` holds domain contracts and Supabase infrastructure. `services/` and `store/` own application data and persistence. Pages and layouts compose the application, including the React provider in `store/BoardProvider.tsx`. Server Actions and Route Handlers are transport entry points and should delegate persistence to Model services. `lib/` holds shared utilities with separate classification for server-only infrastructure.

ViewModels can call the approved client Model APIs for speech, storage, and other AAC features, use the named board store hooks, and invoke Server Actions declared with `"use server"`. Views and ViewModels must keep Supabase access behind the appropriate Model or transport boundary. Mark server-side Model, ViewModel, and shared modules with a `.server` filename suffix or a `server/` directory and import `server-only` in each. Resolve imports through relative paths or the existing `@/` alias. Re-exports and statically resolvable dynamic imports are checked at their module boundaries. Keep Model and ViewModel modules free of rendering and leave React presentation dependencies in their owning layers.

Keep View timers in ViewModels and direct Model document access in browser adapters under `lib/browser/`. ViewModels use static React imports. Views can re-export Model contracts using TypeScript's type-only syntax.

## Existing findings

`eslint-suppressions.json` records remaining control-flow and native-image findings by file and rule. WiKahon uses native image markup for sources including device-local photos and animated symbols. Inline ESLint overrides are disabled.

- Run `npm run lint:all` to see every finding, including the baseline.
- After resolving findings, run `npm run lint -- --prune-suppressions` and commit the smaller baseline with the fix. Do not regenerate the baseline for new findings.
- ESLint records counts, so review changed lines in files that already carry an allowance. A replacement finding of the same rule in the same file can leave the count unchanged.

GitHub Actions runs lint, type-checking, and the Next.js build in that order on pull requests and pushes to `main`. The pull request job also rejects increases to existing baseline counts. To block merges, the GitHub ruleset for `main` must require the `Lint, type-check, and build` job from the `WiKahon quality` workflow.

Run the Next.js build separately. Static linting cannot verify offline speech, keyboard and touch behavior, authentication, RLS, or persisted data integrity. Verify whichever of those paths a change affects.
