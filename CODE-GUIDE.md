# Reading the portfolio code

Open `index.html` in a browser to run the site. In an editor, start with `app.js` and follow a single click before exploring the WebGL code.

## Follow a click from the menu to a project

1. The dashboard’s **Projects** link points to `#projects`. The hash is the part of the address after the `#`. Changing it can select a screen inside the existing document.
2. In `app.js`, `render()` reads that hash and asks `content('projects')` for the board markup. In `collections.js`, `categoriesView()` builds the Main, Work and Other links.
3. Clicking **Main** changes the hash to `#main`. The router inserts the board, calls `mountOrbit()` to position its project buttons, and starts Threads behind them.
4. Choosing LoRa Meshtastic adds `#main/meshtastic` to browser history. `render()` sees that Main is already mounted and calls `showDetail('meshtastic')` to open the overlay.
5. Closing the overlay returns to Main and restores keyboard focus to the project button. Leaving Main destroys the orbit engine. Its Threads background is released after the board fades out.

## Project media and hardware models

In `app.js`, `cover` overrides the first gallery image on an orbit button. Each entry in `images` is a filename under `assets/`. Use `recordings` for pairs of track names and audio filenames, and `links` for pairs of labels and destinations.

In `models.js`, `showGallery()` places an interactive first slide before the photos when the project has a `model` key. `hardware` stores the initial viewing angles and marker coordinates. Each marker is attached to a point on the model and projected onto the screen after rotation or zoom.

`buildRadio()` reads the single colored mesh in the supplied GLB. `assets/meshtastic.js` contains that file encoded as base64 for offline viewing. `buildTower()` assembles the ProDesk from the reference photo using Three.js shapes. Both use the same renderer. Static WebP covers provide a fallback on devices without WebGL 2.

## Where to make changes

| Change | File and starting point |
| --- | --- |
| About Me biography, skills or tools | `app.js` → `aboutContent()`. Tool logos are in `assets/tools/`. |
| Experience cards or certificates | `app.js` → `experiences`. For example, after adding a photo named `apec.webp` inside `assets/`, set the entry’s `image` to `assets/apec.webp`. A `certificate` value is just the filename because the renderer adds `assets/`. |
| Project title, description or recording | `app.js` → `projects`. Use the project key to find all collections that refer to it. |
| Gallery photos and their display order | `photos.js`. Each entry is a filename relative to `assets/`. |
| Add a project to an orbit | Define the record in `projects`, then add its exact key to the appropriate `collections.js` → `items` array. |
| Project category descriptions or cropped headings | `collections.js` → `collections` and `categoryType`. The label coordinates use a 385-unit-wide Penpot card. |
| Social links and board navigation | `app.js` → `socialLinks`, `controls()` and `boardNames`. The visible **experience** board keeps the route ID `milestones` for existing links. |
| CV preview or download | `app.js` → the CV branch in `content()`. The two links open or download `assets/maulana-cv.pdf`. Render its single page to `assets/maulana-cv.png` whenever the PDF changes. |
| Colors, layout, cursor or phone spacing | `style.css`. Search by board class. The `--collection-main`, `--collection-work` and `--collection-other` properties feed the cards, highlighted Projects link and Threads backgrounds. |

## Button sound

Hover feedback uses `assets/666herohero-click-21156.mp3`. The `pointerover` listener plays it once when a pointer enters a link or button. It skips touch events, pressed buttons, and movements between children of the same control.

The shared `playButtonSound()` function in `app.js` plays `assets/notch.wav` after a visitor activates a control. The document click listener covers native links and buttons, including newly rendered navigation and gallery controls. Home clicks, taps and keypresses call `enterPortfolio()`, which plays `assets/introporto.wav` once during the transition to the dashboard. Orbit items call `playButtonSound()` from their activation callback. The orbit callback runs after the engine distinguishes a selection from a drag.

## How the animation files fit together

| File | What to look for |
| --- | --- |
| `index.html` | The stage stays mounted across navigation. The shared dialog lives beside it. Deferred scripts run in their listed order. |
| `effects.js` | `mountEffect()` connects the Home, dashboard and About Me canvases to WebGL. Its settings choose colors and motion. `resize()` handles dimensions and `draw()` advances the animation. |
| `shaders.js` | The GPU programs for Warp Text and Color Bends. A **uniform** is an input JavaScript sends to the GPU, such as elapsed time, pointer position or color. |
| `collections.js` | `mountOrbit()` supplies the orbit’s duration, depth, tilt and interaction settings. Change those first when tuning the motion. |
| `orbit.js` and `orbit.css` | The engine samples the path and writes a transform on each card. CSS scales the inner face on hover. Keeping those transforms on separate elements lets both animations run together. |
| `threads.js` | Draws the strands, then applies opacity and edge fade. The Project B settings used by the site are passed from `app.js` inside `render()`. |
| `dark-veil.js` | Builds the moving field in a texture, then draws it to the Experience canvas with color, glow and grain. The Experience settings are passed from `app.js`. |

To trace a color change, start with `--collection-main` in `style.css`. Search for that property to find its use on the Main card and Projects link. Then search for `getPropertyValue` in `app.js` to see how the same value reaches the Threads renderer.
