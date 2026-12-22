# @imsvidskiy/glass-surface

Add refractive glass to an existing element in JavaScript or TypeScript.
[Try the playground](https://glass-surface.svidware.workers.dev).

## Install

```sh
npm install @imsvidskiy/glass-surface
```

## Usage

Give the host element a size and place it over the background.

```html
<div class="scene">
  <img id="photo" alt="" src="/photo.jpg" />

  <div id="panel">Now playing</div>
</div>
```

```css
.scene {
  display: grid;
  place-items: center;
}

.scene > * {
  grid-area: 1 / 1;
}

#photo {
  width: 100%;
}

#panel {
  width: 200px;
  height: 80px;
}
```

```ts
import "@imsvidskiy/glass-surface/style.css";
import { createGlassSurface } from "@imsvidskiy/glass-surface";

const panel = document.querySelector<HTMLElement>("#panel");

if (panel === null) {
  throw new Error("Missing panel");
}

const surface = createGlassSurface(panel, {
  backdrop: document.querySelector<HTMLImageElement>("#photo"),
});

surface.update({
  distortionScale: 120,
});
```

`createGlassSurface` wraps the host's children in a content layer. Call
`surface.destroy()` on teardown to restore the children, classes and inline
properties. Further calls to `destroy` or `update` have no effect.

See the [options](https://github.com/imsvidskiy/glass-surface#options),
[renderer selection](https://github.com/imsvidskiy/glass-surface#renderers) and
[styling reference](https://github.com/imsvidskiy/glass-surface#styling).

## Building an adapter

Use `createGlassSurfaceController(input)` when your framework owns the DOM.
The controller represents one mounted surface. `defaultOptions` and
`resolveOptions(input)` are also available for preparing initial values.

1. Generate a unique filter ID with `toFilterId`. Use a distinct alphanumeric
   identifier per surface, since the helper strips punctuation.
2. Read `getOptions()` and `getState()`. Apply `getSurfaceClasses(state)` and
   `getSurfaceProperties(id, options, state)` to the host. Render the children
   below in order.
3. Subscribe to changes with `subscribe(listener)` and call `mount(host)` after
   inserting the host and its canvas. Read the latest options and state on
   every notification.
4. Send the complete input to `setOptions(input)`. Omitted keys return to
   their defaults. Call the cleanup functions returned by `mount` and
   `subscribe` on teardown.

| Child           | Class                    | Purpose                                                                                                   |
| --------------- | ------------------------ | --------------------------------------------------------------------------------------------------------- |
| `<svg>`         | `glass-surface__filter`  | Render the filter and primitives from `describeFilter(id, options, state)` when it returns a description. |
| `<canvas>`      | `glass-surface__canvas`  | WebGL drawing target. Keep it mounted across renderer changes.                                            |
| `<span>`        | `glass-surface__frame`   | Tint and rectangular bevel.                                                                               |
| `<span>`        | `glass-surface__glow`    | Glow inside a traced outline.                                                                             |
| `<span>`        | `glass-surface__line`    | Light along the rim.                                                                                      |
| Content wrapper | `glass-surface__content` | Original children.                                                                                        |

Set `aria-hidden="true"` on the decorative children. The
[React adapter](https://github.com/imsvidskiy/glass-surface/tree/main/packages/react/src)
shows the complete markup.

## License

[MIT](https://github.com/imsvidskiy/glass-surface/blob/main/LICENSE)
