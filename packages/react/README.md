# @imsvidskiy/glass-surface-react

Refractive glass for React 19. The package entry declares `"use client"` so
you can render `GlassSurface` from a Server Component. Create refs in a Client Component.

## Install

```sh
npm install @imsvidskiy/glass-surface-react
```

## Usage

Place the image and the surface in the same grid cell. Pass the image ref
directly so WebGL can read the element when it mounts.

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

## Props

Each [glass option](https://github.com/imsvidskiy/glass-surface#options) is a
prop. The component also accepts these layout and content props.

| Prop        | Type                | Default | Purpose                                                                       |
| ----------- | ------------------- | ------- | ----------------------------------------------------------------------------- |
| `children`  | `ReactNode`         | Empty   | Content displayed on the glass.                                               |
| `className` | String              | Empty   | Additional classes on the host.                                               |
| `element`   | `"div"` or `"span"` | `"div"` | Tag for both the host and its content wrapper. Use `"span"` inside a heading. |
| `height`    | CSS height          | `80`    | Host height. Numeric values use pixels.                                       |
| `style`     | `CSSProperties`     | Empty   | Inline styles. The dimension props take precedence.                           |
| `width`     | CSS width           | `200`   | Host width. Numeric values use pixels.                                        |

See [renderer selection](https://github.com/imsvidskiy/glass-surface#renderers)
and the [styling reference](https://github.com/imsvidskiy/glass-surface#styling).

## License

[MIT](https://github.com/imsvidskiy/glass-surface/blob/main/LICENSE)
