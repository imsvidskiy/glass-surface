# @imsvidskiy/glass-surface

Refractive glass for any element in plain JavaScript or TypeScript.
[Try the playground](https://glass-surface.svidware.workers.dev).

## Install

```sh
npm install @imsvidskiy/glass-surface
```

## Usage

Place an element over the background and give it a size.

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

- `createGlassSurface` moves the children of the element into a content wrapper.
- `update` changes only the options you pass. `undefined` resets an option.
- `destroy` restores the children, classes, and inline properties. Later calls
  have no effect.

See the [options](https://github.com/imsvidskiy/glass-surface#options),
[renderers](https://github.com/imsvidskiy/glass-surface#renderers), and
[styling](https://github.com/imsvidskiy/glass-surface#styling).

## Building an adapter

If a framework owns the DOM, use the controller instead of `createGlassSurface`.
The [React adapter](https://github.com/imsvidskiy/glass-surface/tree/main/packages/react/src)
is a complete example.

1. Create one controller per surface with `createGlassSurfaceController(input)`.
   Create a filter ID with `toFilterId(id)`. It keeps only letters, digits, `_`,
   and `-`, and the result must be unique on the page.
2. Read `getOptions()` and `getState()`. Apply `getSurfaceClasses(state)` and
   `getSurfaceProperties(filterId, options, state)` to the host, and render the
   children below in this order.
3. Render again on every `subscribe(listener)` notification.
4. When the host and its canvas are in the document, call `mount(host)`.
5. When the input changes, call `setOptions(input)` with all of it. Omitted
   options return to their defaults.
6. On teardown, call the functions that `mount` and `subscribe` returned.

| Child       | Class                    | Content                                                                                    |
| ----------- | ------------------------ | ------------------------------------------------------------------------------------------ |
| `<svg>`     | `glass-surface__filter`  | Filter from `describeFilter(filterId, options, state)`, or nothing when it returns `null`. |
| `<canvas>`  | `glass-surface__canvas`  | WebGL drawing. Keep the element when the renderer changes.                                 |
| `<span>`    | `glass-surface__frame`   | Tint and bevel.                                                                            |
| `<span>`    | `glass-surface__glow`    | Glow inside a traced outline.                                                              |
| `<span>`    | `glass-surface__line`    | Light along the rim.                                                                       |
| Any element | `glass-surface__content` | Original children.                                                                         |

Set `aria-hidden="true"` on every child except the content. To prepare options
before the first render, use `defaultOptions` and `resolveOptions(input)`.

## License

[MIT](https://github.com/imsvidskiy/glass-surface/blob/main/LICENSE)
