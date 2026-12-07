# MapML-Skins: instructions for AI coding agents

Read [README.md](../README.md) first: its principles (public API only; the
author chooses the controls, the user chooses where they go) govern every
change.

- Every folder under `skins/` is a skin, named by the folder, and a
  Playwright project of the same name.
- MapML.js is `file:../mapml.js`. After changing MapML.js or switching its
  branch, run `npm run build:mapml` before testing. MapML.js changes go on a
  MapML.js branch named after the feature.
- When a skin needs something the public API doesn't offer, say so and
  record it as a requirement rather than reaching into internals.
- Every Playwright call that loads or reloads a page passes
  `{ waitUntil: 'networkidle' }`, followed by
  `await page.waitForLoadState('load')` before calling viewer or layer
  methods.
- Ask before making any commit, in this repository and in every repository
  of the workspace.
