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

## Why

Video went through this. `<video controls>` gives built-in controls, most
serious sites turn them off and build their own, and the gaps in
`HTMLMediaElement` showed up as they did. We expect the same of a native
map viewer: one of the main things developers will do is turn the controls
off and replace them. Authors will want to:

- **replace** the built-in controls with their own;
- **restyle** them, without rebuilding them;
- **add** their own controls alongside the built-in ones, in the same
  corners and the same tab order.

[Media Chrome](https://github.com/muxinc/media-chrome) is the closest prior
art: web components (`<media-controller>`, `<media-play-button>`, ...) that
drive any media element through its public API only. Skins follow the same
pattern.

## Principles

- **Public API only.** A skin never reads the viewer's shadow root,
  `_`-prefixed members or renderer (Leaflet) DOM. If it has to, record the
  workaround and the API that would replace it (see
  [API gaps](#api-gaps-found-so-far)).
- **Skins attach to a viewer, not to an implementation.** A control is
  given its viewer (for example `<map-zoom-button for="map1">`), so the same
  skin could later run on MapML.js, MapML-OpenLayers and MapML-MapLibre,
  checking the API the way mapml-test checks behaviour. For now, skins
  target MapML.js.
- **The author chooses the controls; the user chooses where they go.**
  `controls` and `controlslist` decide which built-in controls appear. Where
  they go is in a user agent stylesheet, which authors can't change but users
  can. Predictable placement across sites helps users (WCAG 3.2.3,
  Consistent Navigation), as browser chrome does. Author controls take part
  in the same layout. This control layout is the common basis of every skin.

## Control layout

### Who can change what

- Native `<video>` controls live in a user agent shadow tree. Author CSS
  can't reach them, whatever its precedence, except through Chrome's
  non-standard `::-webkit-media-controls-*` pseudo-elements. That is the
  precedent: built-in controls in a UA shadow tree, with `::part()` names (if
  any) for appearance, never for placement.
- In the cascade, user `!important` rules beat author rules, but no rule
  reaches into a UA shadow tree, and user stylesheets are nearly gone
  (Chrome removed `Custom.css`; Firefox's `userContent.css` is behind a
  pref). Realistically, user placement is a browser setting, which could edit
  a UA stylesheet behind the scenes.
- A polyfill's styles are author styles. The user side is therefore
  prototyped in [mapml-extension](https://github.com/Maps4HTML/mapml-extension),
  whose popup already sets user preferences (`announceMovement`,
  `featureIndexOverlayOption`): a control placement preference there stands
  in for the browser setting.

### What existing CSS can do

Most of it, if the viewer's shadow tree has one container per corner (as
Leaflet's `.leaflet-top.leaflet-left` are):

| Need                                                      | Existing CSS                                                                              |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Corners over the map                                      | A 3×3 grid laid over the map, `pointer-events: none` except on the controls               |
| A stack per corner, closing gaps when a control is hidden | Flexbox column, `gap`, `display: none`                                                    |
| Order within a corner                                     | `order`                                                                                   |
| Tab order following the visual order                      | `reading-flow` / `reading-order` (CSS Display 4, shipping in Chromium)                    |
| Dropping controls on a small map                          | Container queries, for example `@container (height < 240px) { … { display: none } }`      |
| Right-to-left locales                                     | Logical corners (`top-start`, `bottom-end`); no implementation mirrors its controls today |

The MapML-OpenLayers port shows what is lost without corner containers: it
re-sorts its controls by corner and stacks them with pixel arithmetic in
script (`_orderControls`, `_layoutColumn`). MapML.js decides which controls
exist from a vertical size budget in script; container queries could do that
in the stylesheet.

### The gap: CSS can't move an element to another container

With corner containers, which corner a control is in is a DOM decision
(which slot), not a style. Without them, one grid can't stack several items
in one named area, stacking up from the bottom is awkward, and chains of
anchor-positioned controls break when a control in the middle is hidden. A
small CSS proposal is justified, something like:

```css
mapml-zoom-control {
  map-control-position: top-start;
  map-control-order: 0;
}
```

assigning an element to a corner stack of its map from anywhere in the tree.
It may be an easier sell as a general "dock" for any overlay container
(media players, editors) than as a map-only property. Prototype with slots
first, and see how much `reading-flow` and container queries cover.

### Skin controls in the layout

Skin controls are author content, so author styles apply to them. What they
need is to join the built-in controls' layout: light DOM children of the
viewer, slotted into corners (`<button slot="top-end">`), stacked and
tab-ordered with whichever built-in controls the author kept. Slotting also
keeps them visible in fullscreen, since they stay inside the element that
goes fullscreen; controls placed outside the viewer disappear.

Open question: should a user's placement preference apply to skin controls
too? It could, if a skin declares what its control is ("a zoom control"):
"zoom at bottom-end" would then follow the user across sites and skins. A
strong accessibility argument, at the cost of some author freedom.

### First steps

1. Corner containers in the viewer's shadow tree, exposed as named slots
   with logical corner names.
2. The built-in controls' layout moved into the stylesheet: flex stacks,
   `order`, `reading-flow`, container queries for small maps.
3. A per-user control placement preference in mapml-extension, applied as
   user-level CSS that authors can't override.
4. A skin mixing built-in and slotted controls in one corner, checking
   stacking, tab order and fullscreen.
5. A record of what still needs script: the evidence for a
   `map-control-position` proposal.

## Open questions

- **What does turning `controls` off turn off?** Keyboard pan and zoom, the
  context menu, popups, the feature index, movement announcements and the
  focus ring are not buttons. Which are "controls" and which are "the map"?
- **Accessibility moves to the author.** A skin that replaces the controls
  takes on announcements, tab order and shortcut help, and can only do so if
  the state behind them is exposed (features near the centre, zoom and
  bounds changes).
- **Attribution.** Licences often require it: either the browser always
  shows it, or skins get a licence API to show it themselves.
- **Restyling.** Which `::part()` names and custom properties of the
  built-in controls should be standard, in the spirit of Open UI's
  `appearance: base-select` for `<select>`?
- **Event names.** The viewer fires `map-moveend`, `map-projectionchange`,
  `zoomend`, `movestart`, `move`, `zoomstart`, `mapml:featureindexchanged`
  and more, and fires `click`, `dblclick`, `mousemove` and the like as
  `CustomEvent`s with `lat`/`lon` in `detail`, colliding with the native
  events of the same names. A native API needs one naming scheme.

## API gaps found so far

From reading the MapML.js `<mapml-viewer>`, `<map-layer>`, `<map-extent>`
and `<map-feature>` sources. Each skin adds to this table as it finds more.

| Skin need                                | Today                                                                                                         | Requirement it suggests                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Zoom in and out, disabled at the limits  | `zoomTo(lat, lon, zoom)`; `extent.zoom` (the union of the layers' zoom ranges)                                | `zoomIn()`/`zoomOut()`, the effective minimum and maximum zoom, an event when that range changes                              |
| Pan buttons, "home"                      | `zoomTo`, `zoomToExtent`                                                                                      | `panBy`, a `setView({...})` with animation options, the initial view                                                          |
| Back, forward, reload                    | `back()`, `forward()`, `reload()`                                                                             | `canGoBack`/`canGoForward` and a history change event (the built-in Reload button reads internal history)                     |
| Scale bar                                | nothing                                                                                                       | Resolution, metres per pixel or scale denominator at the centre                                                               |
| Coordinate readout, own overlays         | `mousemove`'s `detail`                                                                                        | Pixel ↔ geographic/projected conversion; anchoring author HTML to a location                                                  |
| Layer panel                              | `layers`; each layer's `checked`, `label`, `opacity`, `disabled`; `map-change` only from layer control clicks | Events for layers added, removed, reordered and disabled; public alternate styles, legend, licence and `<map-select>` options |
| Identify panel instead of a popup        | `rel="query"` results only reach the built-in popup                                                           | A query results event, cancelable to suppress the popup (probably the biggest gap)                                            |
| Custom popups                            | Cancelling a `<map-feature>` `click` suppresses its popup                                                     | Positioning the custom popup                                                                                                  |
| Custom context menu                      | A non-cancelable `contextmenu` `CustomEvent`                                                                  | Cancelable, to suppress the built-in menu                                                                                     |
| Gesture policy ("Ctrl + scroll to zoom") | `static`, all or nothing                                                                                      | Per-interaction switches                                                                                                      |
| Loading indicator                        | nothing                                                                                                       | Loading and idle events                                                                                                       |
| Locate control                           | `locate()`, `maplocationfound`, `locationerror`                                                               | Follow and stop state                                                                                                         |

## Skin ideas

1. **Minimal toolbar**: zoom, home, attribution (zoom state, initial view,
   licence API).
2. **Layer panel sidebar**: legend, opacity, alternate styles, time
   `<map-select>`, drag to reorder (layer events; reordering `<map-layer>`s
   in the DOM as the API).
3. **Identify side panel**: query and feature results in a list instead of
   a popup (query results event, cancelable popups).
4. **Status bar**: pointer coordinates, scale, loading (coordinate
   conversion, resolution, loading events).
5. **Mobile**: bottom sheet, cooperative gestures (interaction switches,
   fullscreen with slotted controls).
6. **Screen reader first**: "describe this view", features near the centre
   as a table, custom announcements (feature index data).
7. **Restyle only**: a GC Design System look in CSS alone (`::part()` names
   and custom properties). [gcds-ext-map](https://github.com/NRCan/gcds-ext-map)
   is already close to this.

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
