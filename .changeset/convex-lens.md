---
"@imsvidskiy/glass-surface": major
"@imsvidskiy/glass-surface-react": major
---

Refract like a convex lens and light the rim.

- Rectangles and shapes share one lens. It bends every edge toward the middle by
  the same amount and leaves the middle in place. The old map shifted the top and
  the bottom in the same direction and moved the center by a few pixels.
- SVG and WebGL render nearly the same picture, since a convex lens samples only
  the area behind the surface.
- `highlight` and `lightAngle` control a directional light along the rim. Set
  `--glass-light-angle` on an ancestor to turn the light for a group of surfaces.
- Surfaces follow the increased contrast preference.
- The React package no longer depends on `clsx`.

Migration:

- Rename `blur` to `smoothing` first, then `displace` to `blur`. TypeScript can't
  catch a leftover `blur`, because the option still exists with a new meaning.
- Rename `borderWidth` to `edgeWidth`. It now covers the whole curve, so start
  from the default of `0.5`.
- Drop a `distortionScale` tuned for the old map and start from the default of
  `80`. A positive value is convex, a negative one is concave.
- Remove `brightness`, `mixBlendMode`, `opacity`, `xChannel` and `yChannel`, and
  the `BlendMode` and `ColorChannel` types. They tuned the gradients of the old map.
