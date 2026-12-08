---
"@imsvidskiy/glass-surface": patch
"@imsvidskiy/glass-surface-react": patch
---

Chromium without the GPU, such as a headless browser or one with hardware
acceleration off, misplaced the SVG backdrop filter at a pixel ratio above 1
and smeared a gray band along the edges of the surface. Where WebGL is missing
or names a software renderer, the surface now picks what it picks in other
browsers: WebGL with a `backdrop`, frosted glass without.
