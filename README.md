# Glass Surface

[![npm version](https://img.shields.io/npm/v/@imsvidskiy/glass-surface)](https://www.npmjs.com/package/@imsvidskiy/glass-surface)
[![npm downloads in the last 18 months](https://img.shields.io/npm/d18m/@imsvidskiy/glass-surface)](https://www.npmjs.com/package/@imsvidskiy/glass-surface)
[![CI status](https://img.shields.io/github/actions/workflow/status/imsvidskiy/glass-surface/ci.yml?branch=main&label=CI)](https://github.com/imsvidskiy/glass-surface/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Glass Surface refracts the background around the edge of an element and lights
its rim. Adjust the curvature, separate the color channels, turn the light, or
use an image as the outline.
[Try the playground](https://glass-surface.svidware.workers.dev) to preview the effect and copy the React code.

![Glass over a patterned background with controls for the renderer and appearance](.github/screenshots/playground.webp)

## Get started

Choose one package. Each includes the same stylesheet and supports the options below.

| Environment              | Install                                       | Guide                                                      |
| ------------------------ | --------------------------------------------- | ---------------------------------------------------------- |
| JavaScript or TypeScript | `npm install @imsvidskiy/glass-surface`       | [Mount, update and destroy a surface](packages/core#usage) |
| React 19                 | `npm install @imsvidskiy/glass-surface-react` | [Render a component and pass a ref](packages/react#usage)  |

For a background image, video or canvas, position the surface over the media
and pass the element or its ref as `backdrop`. This lets WebGL reproduce the
effect where the browser cannot refract the page directly.

## Options

Pass these as React props or in the options object for `createGlassSurface`.
The core instance's `update` merges a partial set of options. Passing
`undefined` resets an option to its default.

| Option              | Type                           | Default     | Effect                                                                                                     |
| ------------------- | ------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------- |
| `backdrop`          | Element, ref or `null`         | `null`      | Image, video or canvas sampled by WebGL.                                                                   |
| `backgroundOpacity` | Number                         | `0`         | Tint opacity from 0 to 1.                                                                                  |
| `blueOffset`        | Number                         | `8`         | Additional blue channel displacement.                                                                      |
| `blur`              | Number                         | `0.8`       | Blur of the refracted background, in pixels.                                                               |
| `borderRadius`      | Number or `"inherit"`          | `20`        | Radius in pixels. Inheritance reads the parent's top-left radius on mount and resize.                      |
| `distortionScale`   | Number                         | `80`        | Strength of the lens. The border shifts the background by up to half this value in pixels.                 |
| `edgeWidth`         | Number                         | `0.5`       | Width of the curved edge as a fraction of the way to the middle, clamped to 0–1.                           |
| `greenOffset`       | Number                         | `4`         | Additional green channel displacement.                                                                     |
| `highlight`         | Number                         | `0.8`       | Strength of the light along the rim, from 0 to 1.                                                          |
| `lightAngle`        | Number or `"inherit"`          | `"inherit"` | Direction of the light in degrees, clockwise from the top. Inheritance follows the [shared light](#light). |
| `redOffset`         | Number                         | `0`         | Additional red channel displacement.                                                                       |
| `refraction`        | Boolean                        | `true`      | Set to `false` for frosted glass.                                                                          |
| `renderer`          | `"auto"`, `"svg"` or `"webgl"` | `"auto"`    | Preferred [renderer](#renderers).                                                                          |
| `saturation`        | Number                         | `1`         | Saturation multiplier.                                                                                     |
| `shape`             | Image URL or `null`            | `null`      | Fits the image inside the surface and traces its alpha channel.                                            |
| `smoothing`         | Number                         | `4`         | Smoothing of the curve where two edges meet, in pixels.                                                    |

The surface acts as a convex lens. The middle stays in place, and the edge
bends the background toward the middle the way glass with a refractive index
of 1.5 does. A negative `distortionScale` makes the lens concave.

A surface with a `shape` stays transparent while the image loads. If loading
or tracing fails, the surface uses its rectangular outline. Cross-origin
shapes require CORS headers.

## Renderers

The SVG filter samples the page directly behind the surface. Glass Surface
uses it in supported Chromium browsers with GPU acceleration. Firefox, Safari
and software rendering follow the “SVG unavailable” column.

| Preference | SVG available                        | SVG unavailable                                |
| ---------- | ------------------------------------ | ---------------------------------------------- |
| `"auto"`   | SVG                                  | WebGL with a backdrop, otherwise frosted glass |
| `"svg"`    | SVG                                  | Frosted glass                                  |
| `"webgl"`  | WebGL with a backdrop, otherwise SVG | WebGL with a backdrop, otherwise frosted glass |

- **SVG** samples only the area behind the surface. A concave lens reaches past it and mirrors pixels at the edge.
- **WebGL 2** uses one context per surface. If initialization or drawing fails,
  the surface switches to SVG where available, then to frosted glass.
  Set `crossorigin="anonymous"` on cross-origin media and enable CORS on the server.
- **Frosted glass** uses a CSS tint and backdrop blur. Setting `refraction={false}`
  selects it regardless of the preferred renderer.

WebGL pauses off screen and in hidden tabs. It redraws when the layout,
options or media change. A canvas counts as new content every frame.
A ref can start with `current: null`. WebGL waits for the media to become available.

## Styling

Load the package stylesheet first and set these custom properties on the surface.

| Property                  | Default            | Effect                                                                                     |
| ------------------------- | ------------------ | ------------------------------------------------------------------------------------------ |
| `--glass-backdrop-filter` | Renderer default   | Runs before SVG refraction or replaces the fallback blur and saturation. WebGL ignores it. |
| `--glass-bevel`           | Inset shadows      | Inner edge of rectangular surfaces. Set to `none` to remove it.                            |
| `--glass-depth`           | Drop shadows       | Shadow beneath a refracting rectangle.                                                     |
| `--glass-light-angle`     | `-45deg`           | Direction of the light. Inherited, so an ancestor can set it.                              |
| `--glass-opaque-color`    | Light or dark gray | Solid background for reduced transparency.                                                 |
| `--glass-tint`            | Light or dark fill | Surface tint. Use `var(--glass-frost)` for the alpha controlled by `backgroundOpacity`.    |

```css
.panel {
  --glass-backdrop-filter: blur(12px);
  --glass-tint: rgb(42 94 152 / var(--glass-frost));
}
```

Setting `backdrop-filter` directly replaces the SVG filter.

### Light

Surfaces share one light. Set `--glass-light-angle` on an ancestor to turn it
for every surface inside, or pass `lightAngle` to light a surface on its own.
The property is a registered angle, so it works with transitions and animations.

```ts
addEventListener("pointermove", ({ clientX, clientY }) => {
  const angle = Math.atan2(clientX - innerWidth / 2, innerHeight / 2 - clientY);

  document.documentElement.style.setProperty("--glass-light-angle", `${angle}rad`);
});
```

### Accessibility

| Preference           | Surface                                                                              |
| -------------------- | ------------------------------------------------------------------------------------ |
| Reduced transparency | Stops refraction, disables backdrop filters and uses `--glass-opaque-color`.         |
| Increased contrast   | Uses a nearly opaque black or white tint and outlines the surface in the text color. |

## Project

[Contributing](CONTRIBUTING.md) · [Releasing](docs/releasing.md) · [Security policy](SECURITY.md) · [MIT license](LICENSE)
