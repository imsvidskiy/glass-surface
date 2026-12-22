# @imsvidskiy/glass-surface-react

Refractive glass for React 19.
[Try the playground](https://glass-surface.svidware.workers.dev) and copy the code.

## Install

```sh
npm install @imsvidskiy/glass-surface-react
```

## Usage

Place the surface over the image and pass the image ref as `backdrop`.

```tsx
"use client";

import "@imsvidskiy/glass-surface-react/style.css";
import { GlassSurface } from "@imsvidskiy/glass-surface-react";
import { useRef } from "react";

export function Player() {
  const photo = useRef<HTMLImageElement>(null);

  return (
    <div className="scene">
      <img alt="" ref={photo} src="/photo.jpg" />

      <GlassSurface backdrop={photo} borderRadius={38} height={76} width={320}>
        Now playing
      </GlassSurface>
    </div>
  );
}
```

```css
.scene {
  display: grid;
  place-items: center;
}

.scene > * {
  grid-area: 1 / 1;
}

.scene > img {
  width: 100%;
}
```

Without a `backdrop`, you can also render `GlassSurface` from a Server Component.

## Props

Every [option](https://github.com/imsvidskiy/glass-surface#options) is a prop.
The component adds these.

| Prop        | Type                | Default | Effect                                                                  |
| ----------- | ------------------- | ------- | ----------------------------------------------------------------------- |
| `children`  | `ReactNode`         | None    | Content on the glass.                                                   |
| `className` | String              | None    | Classes added to the host.                                              |
| `element`   | `"div"` or `"span"` | `"div"` | Tag of the host and the content wrapper. Use `"span"` inside a heading. |
| `height`    | CSS height          | `80`    | Height of the host. Numbers are pixels.                                 |
| `style`     | `CSSProperties`     | None    | Inline styles of the host. `height` and `width` take precedence.        |
| `width`     | CSS width           | `200`   | Width of the host. Numbers are pixels.                                  |

See the [renderers](https://github.com/imsvidskiy/glass-surface#renderers) and
[styling](https://github.com/imsvidskiy/glass-surface#styling).

## License

[MIT](https://github.com/imsvidskiy/glass-surface/blob/main/LICENSE)
