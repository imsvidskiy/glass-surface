# Glass Surface

Refractive liquid glass effect for the web.

[![CI](https://github.com/imsvidskiy/glass-surface/actions/workflows/ci.yml/badge.svg)](https://github.com/imsvidskiy/glass-surface/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@imsvidskiy/glass-surface)](https://www.npmjs.com/package/@imsvidskiy/glass-surface)
[![Downloads](https://img.shields.io/npm/d18m/@imsvidskiy/glass-surface)](https://www.npmjs.com/package/@imsvidskiy/glass-surface)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

The surface bends what lies behind it at the edge, splits the colors like a
lens, and keeps the center calm. Try it in the
[playground](https://glass-surface.svidware.workers.dev).

![The playground: a glass card over a patterned backdrop and the Customize panel](.github/screenshots/playground.webp)

## Features

- **Refraction in every browser.** An SVG filter refracts the page in
  Chromium, WebGL refracts an image, video, or canvas everywhere else, and
  frosted glass covers the rest.
- **Any shape.** The alpha channel of an image becomes the outline, with a
  bevel that follows it.
- **Chromatic aberration.** Each color channel bends by its own amount.
- **Any framework.** One core for JavaScript and TypeScript, and a React
  component on top.

## Install

```sh
npm install @imsvidskiy/glass-surface-react
```

Without React, install `@imsvidskiy/glass-surface`. pnpm, Yarn, and Bun work
the same way.

## Usage

With React 19:

```tsx
import "@imsvidskiy/glass-surface-react/style.css";
import { GlassSurface } from "@imsvidskiy/glass-surface-react";
import { useRef } from "react";

export function TabBar() {
  const photoRef = useRef<HTMLImageElement>(null);

  return (
    <>
      <img alt="" ref={photoRef} src="/photo.jpg" />

      <GlassSurface backdrop={photoRef} borderRadius={38} height={76} width={320}>
        …
      </GlassSurface>
    </>
  );
}
```

Without a framework:

```ts
import "@imsvidskiy/glass-surface/style.css";
import { createGlassSurface } from "@imsvidskiy/glass-surface";

const panel = document.querySelector<HTMLElement>("#panel");
const photo = document.querySelector<HTMLImageElement>("#photo");

if (panel !== null) {
  const surface = createGlassSurface(panel, {
    backdrop: photo,
  });

  surface.update({
    distortionScale: -90,
  });
  surface.destroy();
}
```

## Options

Every option is a prop of the React component and a key of the object that
`createGlassSurface` and `update` take.

| Option              | Type                            | Default        | What it sets                                                                                 |
| ------------------- | ------------------------------- | -------------- | -------------------------------------------------------------------------------------------- |
| `backdrop`          | element, ref, or `null`         | `null`         | The `<img>`, `<video>`, or `<canvas>` behind the surface, or a ref to it. WebGL refracts it. |
| `backgroundOpacity` | number                          | `0`            | Opacity of the tint, from 0 to 1.                                                            |
| `blueOffset`        | number                          | `20`           | Extra displacement of the blue channel.                                                      |
| `blur`              | number                          | `11`           | Softness of the transition between the edge and the center, in pixels.                       |
| `borderRadius`      | number or `"inherit"`           | `20`           | Corner radius, in pixels. `"inherit"` takes the radius of the parent, read on every resize.  |
| `borderWidth`       | number                          | `0.07`         | Width of the refracting edge, as a fraction of half the shorter side.                        |
| `brightness`        | number                          | `50`           | Lightness of the flat center of the displacement map, from 0 to 100.                         |
| `displace`          | number                          | `0.8`          | Blur of the refracted result, in pixels.                                                     |
| `distortionScale`   | number                          | `-180`         | Strength of the displacement.                                                                |
| `greenOffset`       | number                          | `10`           | Extra displacement of the green channel.                                                     |
| `mixBlendMode`      | CSS blend mode                  | `"difference"` | Blend mode of the vertical gradient in the displacement map.                                 |
| `opacity`           | number                          | `0.93`         | How strongly the flat center overrides the edge gradient, from 0 to 1.                       |
| `redOffset`         | number                          | `0`            | Extra displacement of the red channel.                                                       |
| `refraction`        | boolean                         | `true`         | Turns refraction on. Without it the surface is frosted.                                      |
| `renderer`          | `"auto"`, `"svg"`, or `"webgl"` | `"auto"`       | The renderer to prefer, as described in [Renderers](#renderers).                             |
| `saturation`        | number                          | `1`            | Saturation multiplier of the refracted backdrop.                                             |
| `shape`             | URL or `null`                   | `null`         | An image whose alpha channel is the outline of the surface.                                  |
| `xChannel`          | `"R"`, `"G"`, `"B"`, or `"A"`   | `"R"`          | Displacement map channel that drives the horizontal shift.                                   |
| `yChannel`          | `"R"`, `"G"`, `"B"`, or `"A"`   | `"G"`          | Displacement map channel that drives the vertical shift.                                     |

The React component adds its own props:

| Prop        | Type                | Default | What it sets                                                                                    |
| ----------- | ------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| `children`  | node                | none    | The content on the glass.                                                                       |
| `className` | string              | none    | Extra classes on the surface.                                                                   |
| `element`   | `"div"` or `"span"` | `"div"` | The tag of the surface and its content. Use `"span"` inside phrasing content such as a heading. |
| `height`    | CSS height          | `80`    | Height of the surface.                                                                          |
| `style`     | style object        | none    | Extra styles on the surface.                                                                    |
| `width`     | CSS width           | `200`   | Width of the surface.                                                                           |

## Renderers

| Renderer | Refracts                       | Where                      |
| -------- | ------------------------------ | -------------------------- |
| SVG      | Whatever is behind the element | Chromium on the GPU        |
| WebGL    | The `backdrop`                 | Every browser with WebGL 2 |
| Fallback | Nothing; frosted glass         | Everywhere else            |

The `renderer` option picks between them:

| `renderer` | Chromium                             | Other browsers                                |
| ---------- | ------------------------------------ | --------------------------------------------- |
| `"auto"`   | SVG                                  | WebGL with a `backdrop`, the fallback without |
| `"svg"`    | SVG                                  | Fallback                                      |
| `"webgl"`  | WebGL with a `backdrop`, SVG without | WebGL with a `backdrop`, the fallback without |

Each renderer has limits:

- The SVG filter sees only the pixels directly behind the surface, so a strong
  distortion mirrors them at the edge instead of pulling in what lies beyond.
- Chromium without the GPU, such as a headless browser or one with hardware
  acceleration off, misplaces the SVG filter at a pixel ratio above 1 and
  smears the edge gray. Where WebGL is missing or names a software renderer,
  the surface treats Chromium as one of the other browsers.
- WebGL reads the `backdrop` pixels, so a cross-origin image or video needs
  CORS headers and the `crossorigin` attribute. A cross-origin `shape` needs
  CORS headers with every renderer.
- Every WebGL surface owns a context, and browsers keep about 16 per page.
  Surfaces beyond that fall back to the SVG filter or to frosted glass.
- A WebGL surface redraws only when the backdrop, the layout, or an option
  changes, and pauses while it is off screen or the tab is hidden. A `<canvas>`
  backdrop counts as changed on every frame.

## Styling

The stylesheet reads these custom properties. Set them on the surface, such as
through `className`, instead of overriding its rules:

| Property                  | Default            | What it sets                                                                      |
| ------------------------- | ------------------ | --------------------------------------------------------------------------------- |
| `--glass-backdrop-filter` | None               | Backdrop filters, such as `blur(16px)`, that frost what lies behind the glass.    |
| `--glass-bevel`           | Inset shadows      | Shadows along the inner edge of a surface without a `shape`; `none` removes them. |
| `--glass-depth`           | Drop shadows       | Shadow under the surface while it refracts.                                       |
| `--glass-opaque-color`    | Light or dark gray | Background of the surface when the user prefers reduced transparency.             |
| `--glass-tint`            | White or black     | Fill of the surface, at the alpha that `backgroundOpacity` sets.                  |

The SVG filter refracts the backdrop after `--glass-backdrop-filter`, and the
fallback applies it in place of its own blur and saturation. WebGL refracts the
`backdrop` and ignores it. Set it rather than `backdrop-filter`, which would
replace the SVG filter and the refraction with it.

The fallback fills with `--glass-tint` and draws `--glass-bevel` as well, so
one set of values styles every renderer. Unset, it keeps a denser gray fill and
a light rim, which stay readable without refraction. The surface sets
`--glass-frost` to `backgroundOpacity`, so a tint such as
`rgb(255 255 255 / var(--glass-frost))` follows the option.

When the user prefers reduced transparency, the surface drops its backdrop
filters, the WebGL canvas, and the tint, and fills with `--glass-opaque-color`
over any background or backdrop filter of your own.

## Packages

| Package                                             | What it is                                            |
| --------------------------------------------------- | ----------------------------------------------------- |
| [`@imsvidskiy/glass-surface`](packages/core)        | The framework-free core for JavaScript and TypeScript |
| [`@imsvidskiy/glass-surface-react`](packages/react) | The React component                                   |

## Contributing

Pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers the
setup, the checks CI runs, and the conventions, and
[Releasing](docs/releasing.md) covers releases. Report vulnerabilities
privately as described in [SECURITY.md](SECURITY.md).

## License

Glass Surface is licensed under the MIT license, whose text is in
[LICENSE](LICENSE).
