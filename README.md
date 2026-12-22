# Glass Surface

[![npm version](https://img.shields.io/npm/v/@imsvidskiy/glass-surface)](https://www.npmjs.com/package/@imsvidskiy/glass-surface)
[![npm downloads in the last 18 months](https://img.shields.io/npm/d18m/@imsvidskiy/glass-surface)](https://www.npmjs.com/package/@imsvidskiy/glass-surface)
[![CI status](https://img.shields.io/github/actions/workflow/status/imsvidskiy/glass-surface/ci.yml?branch=main&label=CI)](https://github.com/imsvidskiy/glass-surface/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Refractive glass for any element, in React or plain JavaScript. It bends the
background along the edge, splits the color channels, lights the rim, and takes
any image as its outline.

[Try the playground](https://glass-surface.svidware.workers.dev) and copy the React code.

![Glass over a patterned background with controls for the renderer and appearance](.github/screenshots/playground.webp)

## Get started

| Environment              | Install                                       | Guide                                           |
| ------------------------ | --------------------------------------------- | ----------------------------------------------- |
| JavaScript or TypeScript | `npm install @imsvidskiy/glass-surface`       | [Use the core package](packages/core#usage)     |
| React 19                 | `npm install @imsvidskiy/glass-surface-react` | [Use the React component](packages/react#usage) |

Both packages share the options, renderers, and styles below.

## Options

Pass options as React props or to `createGlassSurface`. `undefined` selects the default.

| Option              | Type                            | Default     | Effect                                                                                                                            |
| ------------------- | ------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `backdrop`          | Element, ref, or `null`         | `null`      | Image, video, or canvas behind the surface. [WebGL](#renderers) needs it.                                                         |
| `backgroundOpacity` | Number                          | `0`         | Opacity of the tint, from 0 to 1.                                                                                                 |
| `blueOffset`        | Number                          | `8`         | Added to `distortionScale` for the blue channel.                                                                                  |
| `blur`              | Number                          | `0.8`       | Blur of the refracted background, in pixels.                                                                                      |
| `borderRadius`      | Number or `"inherit"`           | `20`        | Corner radius in pixels. `"inherit"` reads the parent's top-left radius on mount and resize.                                      |
| `distortionScale`   | Number                          | `80`        | Strength of the lens. The edge shifts the background by up to half this value in pixels. A negative value makes the lens concave. |
| `edgeWidth`         | Number                          | `0.5`       | Width of the curved edge, from 0 to 1 of the distance to the middle.                                                              |
| `greenOffset`       | Number                          | `4`         | Added to `distortionScale` for the green channel.                                                                                 |
| `highlight`         | Number                          | `0.8`       | Strength of the light along the rim, from 0 to 1.                                                                                 |
| `lightAngle`        | Number or `"inherit"`           | `"inherit"` | Direction of the light in degrees, clockwise from the top. `"inherit"` follows the [shared light](#light).                        |
| `redOffset`         | Number                          | `0`         | Added to `distortionScale` for the red channel.                                                                                   |
| `refraction`        | Boolean                         | `true`      | `false` selects frosted glass.                                                                                                    |
| `renderer`          | `"auto"`, `"svg"`, or `"webgl"` | `"auto"`    | Preferred [renderer](#renderers).                                                                                                 |
| `saturation`        | Number                          | `1`         | Saturation multiplier of the background.                                                                                          |
| `shape`             | Image URL or `null`             | `null`      | Image whose alpha channel becomes the outline, scaled to fit the surface.                                                         |
| `smoothing`         | Number                          | `4`         | Smoothing of the curve where two edges meet, in pixels.                                                                           |

A surface with a `shape` stays transparent until the image loads. If the image
fails to load, the surface becomes a rectangle. Cross-origin images need CORS headers.

## Renderers

**SVG** refracts the live page in Chromium with GPU acceleration. **WebGL 2**
refracts the `backdrop` element and also works in Safari and Firefox.
**Frosted glass** is a CSS blur with a tint for everything else.

| `renderer` | Chromium with a GPU                    | Other browsers                                   |
| ---------- | -------------------------------------- | ------------------------------------------------ |
| `"auto"`   | SVG                                    | WebGL with a `backdrop`, otherwise frosted glass |
| `"svg"`    | SVG                                    | Frosted glass                                    |
| `"webgl"`  | WebGL with a `backdrop`, otherwise SVG | WebGL with a `backdrop`, otherwise frosted glass |

- For WebGL, place the surface over an image, video, or canvas and pass the
  element or its ref as `backdrop`. If the media is cross-origin, set
  `crossorigin="anonymous"` and enable CORS on the server.
- Each WebGL surface holds its own context, and browsers limit how many a page
  can keep. If WebGL fails, the surface switches to SVG or frosted glass.
- WebGL pauses off screen and in hidden tabs. It redraws when the layout, the
  options, or the media change. A canvas redraws every frame.
- SVG can't sample past the surface, so a concave lens mirrors pixels at the edge.

## Styling

Load the package stylesheet first, then set these properties on the surface.

| Property                  | Default             | Effect                                                                                    |
| ------------------------- | ------------------- | ----------------------------------------------------------------------------------------- |
| `--glass-backdrop-filter` | Set by the renderer | Runs before the SVG refraction or replaces the filter of frosted glass. WebGL ignores it. |
| `--glass-bevel`           | Inset shadows       | Inner edge of a rectangular surface. `none` removes it.                                   |
| `--glass-depth`           | Drop shadows        | Shadow under a refracting rectangle.                                                      |
| `--glass-light-angle`     | `-45deg`            | Direction of the [light](#light).                                                         |
| `--glass-opaque-color`    | Light or dark gray  | Background with reduced transparency.                                                     |
| `--glass-tint`            | Light or dark fill  | Tint of the surface. `var(--glass-frost)` holds `backgroundOpacity`.                      |

```css
.panel {
  --glass-backdrop-filter: blur(12px);
  --glass-tint: rgb(42 94 152 / var(--glass-frost));
}
```

Don't set `backdrop-filter` itself, since it replaces the SVG filter.

### Light

Surfaces inherit `--glass-light-angle`. Set it on an ancestor to turn the light
for every surface inside, or pass `lightAngle` to override it for one. The
property is a registered `<angle>`, so you can animate it or follow the pointer.

```ts
addEventListener("pointermove", ({ clientX, clientY }) => {
  const angle = Math.atan2(clientX - innerWidth / 2, innerHeight / 2 - clientY);

  document.documentElement.style.setProperty("--glass-light-angle", `${angle}rad`);
});
```

### Accessibility

- With reduced transparency, the surface stops refracting and turns opaque.
- With increased contrast, the tint becomes nearly opaque and the rim takes the text color.

## Project

[Contributing](CONTRIBUTING.md) · [Releasing](docs/releasing.md) · [Security policy](SECURITY.md) · [MIT license](LICENSE)
