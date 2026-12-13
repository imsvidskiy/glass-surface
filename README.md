# Glass Surface

[![npm version](https://img.shields.io/npm/v/@imsvidskiy/glass-surface)](https://www.npmjs.com/package/@imsvidskiy/glass-surface)
[![npm downloads in the last 18 months](https://img.shields.io/npm/d18m/@imsvidskiy/glass-surface)](https://www.npmjs.com/package/@imsvidskiy/glass-surface)
[![CI status](https://img.shields.io/github/actions/workflow/status/imsvidskiy/glass-surface/ci.yml?branch=main&label=CI)](https://github.com/imsvidskiy/glass-surface/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Glass Surface refracts the background around the edge of an element. Adjust the
curvature, separate the color channels, or use an image as the outline.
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

| Option              | Type                           | Default        | Effect                                                                                |
| ------------------- | ------------------------------ | -------------- | ------------------------------------------------------------------------------------- |
| `backdrop`          | Element, ref or `null`         | `null`         | Image, video or canvas sampled by WebGL.                                              |
| `backgroundOpacity` | Number                         | `0`            | Tint opacity from 0 to 1.                                                             |
| `blueOffset`        | Number                         | `20`           | Additional blue channel displacement.                                                 |
| `blur`              | Number                         | `11`           | Softness of the transition from the edge to the center, in pixels.                    |
| `borderRadius`      | Number or `"inherit"`          | `20`           | Radius in pixels. Inheritance reads the parent's top-left radius on mount and resize. |
| `borderWidth`       | Number                         | `0.07`         | Edge width as a fraction of half the shorter side, clamped to 0–1.                    |
| `brightness`        | Number                         | `50`           | Lightness of the displacement map's center from 0 to 100.                             |
| `displace`          | Number                         | `0.8`          | Blur applied after refraction, in pixels.                                             |
| `distortionScale`   | Number                         | `-180`         | Strength and direction of displacement.                                               |
| `greenOffset`       | Number                         | `10`           | Additional green channel displacement.                                                |
| `mixBlendMode`      | Blend mode                     | `"difference"` | How the horizontal and vertical gradients combine on a rectangular surface.           |
| `opacity`           | Number                         | `0.93`         | Strength of the flat center relative to the edge gradient, from 0 to 1.               |
| `redOffset`         | Number                         | `0`            | Additional red channel displacement.                                                  |
| `refraction`        | Boolean                        | `true`         | Set to `false` for frosted glass.                                                     |
| `renderer`          | `"auto"`, `"svg"` or `"webgl"` | `"auto"`       | Preferred [renderer](#renderers).                                                     |
| `saturation`        | Number                         | `1`            | Saturation multiplier.                                                                |
| `shape`             | Image URL or `null`            | `null`         | Fits the image inside the surface and traces its alpha channel.                       |
| `xChannel`          | `"R"`, `"G"`, `"B"` or `"A"`   | `"R"`          | Map channel for horizontal displacement.                                              |
| `yChannel`          | `"R"`, `"G"`, `"B"` or `"A"`   | `"G"`          | Map channel for vertical displacement.                                                |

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

- **SVG** samples only the area behind the surface. Strong displacement can mirror pixels at the edge.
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
| `--glass-opaque-color`    | Light or dark gray | Solid background for reduced transparency.                                                 |
| `--glass-tint`            | Light or dark fill | Surface tint. Use `var(--glass-frost)` for the alpha controlled by `backgroundOpacity`.    |

```css
.panel {
  --glass-backdrop-filter: blur(12px);
  --glass-tint: rgb(42 94 152 / var(--glass-frost));
}
```

Setting `backdrop-filter` directly replaces the SVG filter. When the user
prefers reduced transparency, the surface stops refraction, disables backdrop
filters and uses `--glass-opaque-color`.

## Project

[Contributing](CONTRIBUTING.md) · [Releasing](docs/releasing.md) · [Security policy](SECURITY.md) · [MIT license](LICENSE)
