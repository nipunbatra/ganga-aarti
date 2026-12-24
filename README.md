# Ganga Aarti · Varanasi

[Watch the film](https://nipunbatra.github.io/ganga-aarti/) · [Compare frame 494](https://nipunbatra.github.io/ganga-aarti/?compare=1&frame=494) · [Change log](CHANGELOG.md)

An independent animation study of evening worship on the Ganga. All 30-second cuts share a 900-frame timeline at 30 fps. Select a version during playback to keep the playhead in place. Use the arrow keys to step one frame, or hold Shift to step a second. The comparison viewer shows each cut alongside measurements of a related recording.

## Local preview

With Node and npm installed, run these commands from the repository root.

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4204/ in a browser. The production build is committed in docs and served through GitHub Pages from main. The gallery includes 1080p viewing copies. The separate Blender production files and native renders are outside this web repository.

## Frame study

[Download the 900-row CSV](docs/frames.csv). Frame numbers start at 1. Each row selects the nearest decoded source frame by elapsed time within the corresponding shot. Source rates of 25, 29 and 30 fps mean some rows share a reference frame. These recordings show different perspectives and different ceremonies. Use the figures to guide grading and pacing. Composition, relative timing and compression all affect the results.

- [WildFilmsIndia · diya](https://www.youtube.com/watch?v=6uj1Avbvleg) starts at 31.70 s for frame 1.
- [Kasyap · river](https://commons.wikimedia.org/wiki/File:Ganga_aarti_at_Varanasi.webm) starts at 0.54 s for frame 136 and 37.42 s for frame 750.
- [WildFilmsIndia · priests](https://www.youtube.com/watch?v=hIuCUh07hsY) starts at 18.80 s for frame 277, 23.10 s for frame 406 and 26.8333 s for frame 518.
- [Davide Mauro · ghat](https://commons.wikimedia.org/wiki/File:Ganga_aarti.webm) starts at 17.40 s for frame 639.

[Hikewith traveller · the standing lift](https://www.youtube.com/watch?v=bobXwrCV0Y0&t=61s) provides a second comparison for the lamp shots. Select the reference under the two videos. The Real column changes with the recording. The CSV preserves both sets of measurements. The columns beginning with `hikewith_` use the following one-based source frames at 30 fps. The three segments are matched to the nearest phase of the movement. The switch at film frame 518 skips ahead to the return stroke in the recording.

| Film frames | Recording frames | Start | View |
| --- | --- | --- | --- |
| 277–405 | 1707–1835 | 56.87 s | Along the lamp line |
| 406–517 | 1836–1947 | 61.17 s | Low angle beneath the raised hands |
| 518–638 | 2089–2209 | 69.60 s | Side view, return and lift |

Further visual references include [Vishal Pandey Official](https://www.youtube.com/watch?v=FMvftdod-EE) for the profile and differing postures and [KCube Sphere](https://www.youtube.com/watch?v=hK-vs4v0l0g) for the way smoke catches the lights. They are outside the score tables. The films and gallery include no reference video or audio.

Each frame is area-resized to 256 × 144 in OpenCV. For all videos we omit the outer three rows above and below, and the same overlay rectangle x = 65…189, y = 110…127. Brightness is mean 8-bit grayscale. Shadows and highlights are percentages at or below 36 and at or above 215 respectively. Range is the 95th minus 5th percentile, warmth is mean red minus blue, and contrast is the population standard deviation. Edge strength is the mean sum of absolute Sobel derivatives divided by eight. Motion is mean absolute grayscale change since the preceding frame, reset at each cut.

The recordings inform the visual study only. V5 uses Blender Cycles for the full 900 frames at 1280 × 720. FFmpeg creates the 1080p viewing copy and muxes the existing ambience. V4 replaces frames 406–517 with a native 720p Cycles portrait. V1 through V3 use original Blender scenes built with Python and finished with a Metal renderer. V2 adapts the [MediaPipe canonical face mesh](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj), distributed under the Apache License 2.0. From V3, the characters adapt [Infinite, a 3D head scan by Lee Perry-Smith](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/LeePerrySmith) from Three.js, under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The artist’s geometry was reshaped, with hair, expression, clothing and shading added for these fictional figures. Sound generated the water, bells and crowd effects. Font licenses are in docs/fonts.

## Frame scores

Run `python3 tools/score.py` to regenerate the six overall and seven scene tables in `docs/scores.json`. Each value is a mean absolute error over the indicated frames. Lower values indicate closer statistics on that one axis. The three portrait tables deliberately fix the interval at frames 406–517. We show all eight measures because a good brightness match can coexist with poor anatomy. The separately labeled visual review is a judgment of the renders, independent of the statistics.

Two silent generated Veo 3.1 Fast reference clips provide a second target. They are excluded from the films and this repository. The synthetic comparisons use 362 frames. We pair frames 277–405 with the group clip starting at 3.39 seconds, frames 406–517 with the profile starting at 2.74 seconds, and frames 518–638 with the group clip starting at 0.14 seconds. Each index is the nearest frame at 24 fps. Motion resets at shot boundaries. These are approximate matches to shot type and gesture, with no pixel alignment or attempt to measure identity.

## Pose study

[Inspect the eye and grip marks](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=6&from=5&marks=1&frame=462). The [pose table](docs/pose.csv) contains five observations per source at film frames 406, 434, 462, 490 and 517. The annotations are visual estimates on a 512 × 288 grid, measured right and down from the upper left. Use the nearer visible eye in profile, the center between eyes for a frontal face and the center of the load-bearing grip. When both hands hold the lamp, mark their midpoint. Exclude the bell hand.

Grip height equals `100 × (eye_y − grip_y) / 288`. Positive means above the eyes. The height gap averages the absolute difference from the chosen reference at each of the five moments. The position gap averages the Euclidean distances between corresponding points in the image, as a percentage of picture height. It is sensitive to camera choice. A few pixels of uncertainty are expected. Comparing the standing hold with a kneeling sweep mostly measures the difference in gesture. These five samples cannot assess joint motion or anatomical realism on their own.

Run `python3 tools/score.py` before `npm run build` after a change to the measurements. The script also writes the checked coordinates and aggregates to `src/poses.json`. Selecting **Show marks** in the comparison jumps to the nearest measured frame. The blue dot marks the eye and the gold dot marks the grip.

V6 uses new Cycles frames 277–638 based on the standing sequence. V5 supplies the original river views and the opening. The location study is an interpretation. The chronology of the montage does not represent an unbroken performance.

V7 renders the four surrounding shots again to carry the standing performers through the wider views. The 362 middle frames reuse the same native render sequence as V6. Their pose marks are inherited. Independent web encodes can give slightly different measurements even when the source frames match. To compare the river changes, [jump to frame 694](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=7&from=6&frame=694). At a lamp frame the default comparison pairs V7 with the last kneeling cut, V5.

## Arm motion

V7 has 14 continuous forearm surfaces. Each reaches 293 mm from the elbow center. The grip anchor sits 286 mm from that center. In the rig the end of the forearm overlaps the palm by a nominal 7 mm. A geometry check tracks the distance between the center of the last ring and the grip anchor on each of the 765 frames after the opening diya. It uses linearly interpolated shape keys before surface subdivision.

The [10,710 wrist measurements](docs/wrists.csv) give an absolute deviation from that 7 mm target of 0.12 mm at the median, 0.95 mm at the 95th percentile and 4.52 mm at the largest departure. The largest occurs at [frame 539](https://nipunbatra.github.io/ganga-aarti/?v=7&frame=539) on the fifth figure’s left arm. This checks attachment through the pose. It cannot assess the natural bend of a finger or the weight of the lamp.

To regenerate the file with the V7 Blender project, run

```sh
blender -b /path/to/Varanasi-VII.blend --python-exit-code 1 -P tools/contact.py -- docs/wrists.csv
```

Use half-speed playback in the comparison to inspect the two silent views together. Pausing snaps both players to the same frame. The [standalone lift](https://nipunbatra.github.io/ganga-aarti/standing-lift.mp4) runs for 362 frames with the original sound effects.

The **By scene** options in Frame scores use the standing recording for the middle three shots, with the original diya, river and ghat recordings for the four outer shots. Each option links to a representative frame.

## Looking closer at people

[Compare the V8 face with V7](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=8&from=7&detail=face&frame=494) or [inspect the grip](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=8&from=7&detail=hands&frame=462). The comparison can magnify the same part of both videos, switch between details and share that view. The area buttons appear for pairs of standing versions from V6 onward. They preserve the current frame within a shot and jump to an example when switching shots.

V8 renders the 112-frame overhead shot at native 1080p and retains the 720p renders of the other six shots. The generated sound effects carry over. In the [local measurements](DETAILS.md), the original four areas cover 474 observations in the 362 frames paired with Hikewith traveller. [The CSV](docs/details.csv) contains only numbers and region names. No part of the reference recording appears in the film or the repository.

V9 replaces the lamp line and the return stroke. [The side view at frame 549](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=9&from=7&frame=549) shows the new seating, spectators, phone and river passengers. A [121-frame camera check](docs/phone.csv) reprojects the top left of the phone against a fitted track on the 1280 × 720 image. The recording column in this check starts at zero. Add one to match the source numbering in the gallery. Its residual is a framing check only. The 112 hold frames are unchanged, so their five marks carry over.

V10 revises the lift at frames 406–517. Both arm chains follow the new angle of the brass handles, and light from below the lamp reaches the face. [Compare V7 and V10](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=10&from=7&detail=face&frame=494). The V10 [wrist check](docs/wrists-v10.csv) uses the same procedure as V7. Across all 14 wrists during the hold, the 95th percentile of absolute deviation from the intended 7 mm overlap is 0.19 mm. Five new eye and grip marks let you inspect the small shift in posture. For differences in light and motion, see the [frame data for each area](docs/details.csv).

V11 adds 112 observations of the lamp and smoke to the 474 existing local checks. Use the [lamp view](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=11&from=10&detail=lamp&frame=494) to step frames with the arrow keys. The [updated method](DETAILS.md) gives all five window coordinates. Version links use the same 900-frame timeline.

V12 replaces the lamp line and return. [The flame chart](https://nipunbatra.github.io/ganga-aarti/#lamp-path) plots the vertical position of the brightest cluster in the first lamp. Choose a frame to open a synchronized V10 and V12 comparison. [The tracking method](DETAILS.md) explains why the recording has a nine-frame gap. [The V12 wrist check](docs/wrists-v12.csv) covers all shots, with 3,500 arm positions across the 250 new frames. Of these, 3,494 were within 0.01 mm of the intended 7 mm overlap before smoothing. The other six had 4.86–6.85 mm of overlap during the first three frames of the lift. The data do not measure the shape of the fingers.

V13 renders a new 112-frame close-up in Cycles. In the [24-second comparison](https://nipunbatra.github.io/ganga-aarti/v10-v13.mp4), V10 is above V13 and both run at 24 frames per second, showing every frame in each of the five windows. Use [the gallery](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=13&from=10&detail=lamp&frame=494) to step through the frames at full size. Each version has 900 film frames. Three shots pair with 362 frames of the linked recording. The [586 local comparisons](docs/details.csv) include three overlapping views of the overhead shot. Small differences in light or motion do not establish that a face or a hand looks real.

In V14 the crown flame lights a volume of moving smoke and the lower wicks burn at different heights. Compare the [lamp with V13](https://nipunbatra.github.io/ganga-aarti/?compare=1&v=14&from=13&detail=lamp&frame=494) or watch [V10 and V14 together](https://nipunbatra.github.io/ganga-aarti/v10-v14.mp4). Choose **Show measured area** in a magnified comparison to inspect the exact rectangle used for the two films and the linked recording. The numbers follow the playhead. The new lamp changes only the 112-frame close-up. V14 preserves the V12 lamp line and audience, confirmed against the [wide shot tracking data](docs/lamp-path-v14.csv).
