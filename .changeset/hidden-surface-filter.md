---
"@imsvidskiy/glass-surface": patch
"@imsvidskiy/glass-surface-react": patch
---

A surface that has no size yet, such as one inside a `display: none` element,
no longer renders an SVG filter whose `<feImage>` has an empty `href`. React
warned about that `href`, and the filter refracted nothing. Until the surface
is laid out and its displacement map exists, `describeFilter` returns `null`
and `getSurfaceClasses` names `glass-surface--fallback`, so the surface shows
frosted glass and switches to the SVG filter once it has a size.
