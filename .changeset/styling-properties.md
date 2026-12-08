---
"@imsvidskiy/glass-surface": minor
"@imsvidskiy/glass-surface-react": minor
---

The stylesheet reads two new custom properties. `--glass-backdrop-filter`
frosts the backdrop: the SVG filter refracts the backdrop after it, and the
fallback applies it in place of its own blur and saturation, so a blur of the
host no longer has to override `backdrop-filter` and lose the refraction.
`--glass-bevel` holds the inset shadows along the edge, and `none` removes
them. The README lists them with `--glass-depth`.
