# MapML Skins

Prototypes of custom user interfaces ("skins") for `<mapml-viewer>`. A skin
replaces or rearranges the viewer's built-in controls using only the
public API of the MapML elements (`<mapml-viewer>`, `<map-layer>`,
`<map-extent>`, `<map-feature>`, ...) and CSS.

The point is to find out what that API and CSS are missing. Whenever a skin
can't do something without reaching into the implementation, that becomes a
requirement for [MapML.js](https://github.com/Maps4HTML/MapML.js), and from
there for the
[MapML specification](https://github.com/Maps4HTML/MapML-Specification) and a future
native implementation.

## Principles

- **Public API only.** A skin never reads the viewer's shadow root,
  `_`-prefixed members or renderer (Leaflet) DOM. If it has to, record the
  workaround and the API that would replace it.
- **The author chooses the controls; the user chooses where they go.** The
  layout of the built-in controls belongs in a user agent stylesheet, which
  authors can't change but users can (for example through a browser setting,
  prototyped in
  [mapml-extension](https://github.com/Maps4HTML/mapml-extension)). Author
  controls take part in the same layout. This control layout is the common
  basis of every skin.

## Layout

- `skins/<name>/`: one skin. The folder's name is the skin's name. It holds
  the skin's pages (`index.html` is its demo), its code and its Playwright
  specs (`*.test.js`).
- `scripts/serve.mjs`: the static server the pages and tests use.

## Workspace

This is not a monorepo. [mapml-skins.code-workspace](mapml-skins.code-workspace)
is a VS Code multi-root workspace that opens this repository with four
sibling checkouts, each in the same parent folder as this one:

| Folder                | Repository                                                                        |
| --------------------- | --------------------------------------------------------------------------------- |
| `mapml.js`            | [Maps4HTML/MapML.js](https://github.com/Maps4HTML/MapML.js)                       |
| `mapml-extension`     | [Maps4HTML/mapml-extension](https://github.com/Maps4HTML/mapml-extension)         |
| `MapML-Specification` | [Maps4HTML/MapML-Specification](https://github.com/Maps4HTML/MapML-Specification) |
| `web-map-doc`         | [Maps4HTML/web-map-doc](https://github.com/Maps4HTML/web-map-doc)                 |

Only `mapml.js` is a dependency (see below); the others are there for
reference and for changes the skins call for.

## MapML.js

MapML.js is a `file:../mapml.js` dev dependency: a symlink to a MapML.js
checkout beside this one, so the skins run whatever branch is checked out
there. MapML.js doesn't commit its `dist/`, so build it after switching
branches or changing it:

```sh
npm run build:mapml   # npx grunt default in ../mapml.js
```

Changes to MapML.js needed by a skin go on a MapML.js branch named after the
feature (for example `skins/control-layout`). Once released, the dependency
can move to `@maps4html/mapml` from npm.

## Running

```sh
npm install
npx playwright install chromium
npm run build:mapml
npm test                                   # every skin
npx playwright test --project=minimal      # one skin
npm run serve                              # http://localhost:30200/skins/minimal/
```

The server uses port 30200 (`PORT` changes it), so it can run alongside
MapML.js's and mapml-test's servers on 30001.
