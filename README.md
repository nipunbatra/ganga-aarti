# Ganga Aarti · Varanasi

[Watch the film](https://nipunbatra.github.io/ganga-aarti/) · [Compare frame 494](https://nipunbatra.github.io/ganga-aarti/?compare=1&frame=494) · [Change log](CHANGELOG.md)

An independent animation study of evening worship on the Ganga. Both 30-second cuts share a 900-frame timeline at 30 fps. Select a version during playback to keep the playhead in place. Use the arrow keys to step one frame, or hold Shift to step a second. The comparison viewer shows each cut alongside measurements of a related recording.

## Local preview

With Node and npm installed, run these commands from the repository root.

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4204/ in a browser. The production build is committed in docs and served through GitHub Pages from main. The gallery includes 1080p viewing copies. The separate Blender production files and 4K masters are outside this web repository.

## Frame study

[Download the 900-row CSV](docs/frames.csv). Frame numbers start at 1. Each row selects the nearest decoded source frame by elapsed time within the corresponding shot. Source rates of 25, 29 and 30 fps mean some rows share a reference frame. These recordings show different perspectives and different ceremonies. Use the figures to guide grading and pacing. Composition, relative timing and compression all affect the results.

- [WildFilmsIndia · diya](https://www.youtube.com/watch?v=6uj1Avbvleg) starts at 31.70 s for frame 1.
- [Kasyap · river](https://commons.wikimedia.org/wiki/File:Ganga_aarti_at_Varanasi.webm) starts at 0.54 s for frame 136 and 37.42 s for frame 750.
- [WildFilmsIndia · priests](https://www.youtube.com/watch?v=hIuCUh07hsY) starts at 18.80 s for frame 277, 23.10 s for frame 406 and 26.8333 s for frame 518.
- [Davide Mauro · ghat](https://commons.wikimedia.org/wiki/File:Ganga_aarti.webm) starts at 17.40 s for frame 639.

Each frame is area-resized to 256 × 144 in OpenCV. For all videos we omit the outer three rows above and below, and the same overlay rectangle x = 65…189, y = 110…127. Brightness is mean 8-bit grayscale. Shadows and highlights are percentages at or below 36 and at or above 215 respectively. Range is the 95th minus 5th percentile, warmth is mean red minus blue, and contrast is the population standard deviation. Edge strength is the mean sum of absolute Sobel derivatives divided by eight. Motion is mean absolute grayscale change since the preceding frame, reset at each cut.

The recordings inform the visual study only. All shots use original Blender scenes built with Python and finished with a Metal renderer. V2 adapts the [MediaPipe canonical face mesh](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj), distributed under the Apache License 2.0. Sound generated the water, bells and crowd effects. Font licenses are in docs/fonts.
