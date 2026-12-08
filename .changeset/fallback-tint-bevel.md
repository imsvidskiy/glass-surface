---
"@imsvidskiy/glass-surface": minor
"@imsvidskiy/glass-surface-react": minor
---

The fallback fills with the new `--glass-tint` and draws `--glass-bevel`, the
properties that the frame of the SVG and WebGL renderers reads, so a host
styles every renderer with one set of values instead of overriding the
background and the shadow of the fallback. Unset, the fallback keeps its gray
fill and light rim.
