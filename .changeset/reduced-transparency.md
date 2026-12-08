---
"@imsvidskiy/glass-surface": minor
"@imsvidskiy/glass-surface-react": minor
---

With `prefers-reduced-transparency: reduce`, the surface turns opaque: it
drops its backdrop filters, the WebGL canvas, and the tint, and fills with the
new `--glass-opaque-color`, a light or dark gray by default, over any
background or backdrop filter that the host gives it.
