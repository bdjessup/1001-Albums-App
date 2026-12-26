# 1001 Albums Companion

Expo iOS/Android app for 1001 Albums Generator. Use Bun; routes are in `src/app`. See `README.md` for setup and native builds.

## Checks

- Run `bun run check` (typecheck, Vitest and lint). Report results; do not assume an earlier clean run still applies.
- Headless bundle check: `EXPO_OFFLINE=1 bunx expo export --platform ios --platform android --output-dir /tmp/liner-export`.
- For config-plugin changes, run `EXPO_OFFLINE=1 bunx expo prebuild --no-install --clean` in a disposable checkout; `ios/` and `android/` are generated and ignored.
- Use `EXPO_OFFLINE=1` when Expo's API is blocked. `expo start` generates `.expo/types/router.d.ts`; without it, route typing is loose.

## Constraints

- Keep `src/core` pure TypeScript, without React Native imports, and unit-test API parsing, stats and formatting there.
- Prefer universal `@expo/ui` controls. Put native differences in `src/components/native/name.ios.tsx` + `name.tsx`, sharing `name.types.ts`; screens import the shared name, not platform branches. Use `process.env.EXPO_OS` or `theme.isIOS` when checking platform.
- Add icons to `ICONS` in `src/components/icon.tsx` with both SF and Material Symbol names. Use semantic theme tokens and `AppText`, not per-screen hard-coded colours/text styles.
- Never poll the 1001 Albums API. Use `albumsClient`'s shared limiter (about 3 requests/minute) and TanStack Query.

## Branches in this repo

- The working branch is `claude/charming-faraday-l3r9gx`, the GitHub default branch. Treat it as `main`: every change goes through a pull request into it, and never push to it or to the older `main` branch directly. Renaming it is Ben's call.

<!-- home-repo:shared-rules start -->
## Shared rules

These apply in every one of Ben's repos, on top of its own rules. The stricter rule wins. Only Ben changes a rule.

### Write the best solution

- Existing code is not a pattern to copy. Find the simplest design that fully solves the task, and change the code to fit.
- Improve the code the task touches, and delete what your change replaces.
- A refactor bigger than the task gets its own PR first. List problems elsewhere in the PR and leave them alone.
- Keep saved data, APIs that released apps call, and what users see, unless the task is to change them.

### Comments and docs

- Trust code, tests and git history over comments and docs. Fix or delete a wrong one in the same PR. If the code may be what's wrong, ask Ben.
- Comment only a reason or a risk the code can't show, such as an outside service's bug, in a line or two. Leave comments that tools read, such as lint directives and licenses.
- Write a doc only for what the code can't show: setup, releases, outside accounts and limits, legal text, decisions, and anything that could lose data or money. Plans, status and audits go in the PR or a GitHub issue.
- Delete, don't archive: no "outdated" notes, commented-out code or legacy folders. First save any true fact or warning written nowhere else.

### Git and merging

- Name branches for the change, such as `fix-widget-refresh`, never for the agent or tool.
- Every change goes through a pull request. Never push to `main`.
- Auto-merge only when required checks pass and the PR says what changed, why, how it was verified and how to roll it back. Merging needs Ben's go-ahead if the repo runs no PR checks, or if it deploys to production or ships a store build.
- Report real check results, including checks not run. Compare a failure with the base branch before calling it old.

### Production and money

- No production deploys, remote (`--remote`) data changes, store uploads or store metadata pushes without Ben's explicit go-ahead in the current task.
- Be extremely conservative with billing, subscription, in-app purchase and payment code: change only what the task needs, with a test and Ben's review every time. Never create or change store products or prices.
- Never commit secrets. Document secret names only, never values.

### Stack

- Say when you are unsure instead of guessing.
- New work: Cloudflare Workers with TanStack Start, Railway for larger backends, Expo with `@expo/ui` wherever possible. Do not migrate an app's framework or host without Ben's approval.
- Apple platforms: native controls, Liquid Glass and the Human Interface Guidelines. Android: native Material views.
<!-- home-repo:shared-rules end -->

<!-- home-repo:store-assets start -->
### Store screenshots and release notes

For repos that ship to the App Store or Google Play. Uploading any of this is a store metadata push, so it needs Ben's go-ahead.

- When a change alters what people see, recapture the affected store screenshots in the same task, at every size the listing uses (including iPad and iPhone Duo outer and inner), and rebuild store art that shows those screens. Capture from the changed build. Never edit old images to match.
- In the PR, say which were recaptured or why none were. If a capture can't run, list the screens now out of date.
- Before submitting a version, compare its screenshots and art with the build and recapture what changed.
- Write release notes, TestFlight's included, as short plain-text lines that start with "• ", one change people will notice per line, most important first. No intro or sign-off. Fold small fixes into "• Bug fixes".
<!-- home-repo:store-assets end -->
