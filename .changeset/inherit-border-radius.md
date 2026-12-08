---
"@imsvidskiy/glass-surface": minor
"@imsvidskiy/glass-surface-react": minor
---

`borderRadius` accepts `"inherit"`: the surface takes the corner radius of its
parent element, such as a glass layer that fills a rounded button, and reads it
again each time the surface resizes, so the displacement map and the clip follow
the radius that CSS gives the parent. The state of the controller has a new
`radius` field with the radius in pixels, and `getSurfaceProperties` reads
`--glass-radius` from it.
