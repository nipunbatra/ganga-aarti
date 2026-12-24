# Looking closer at the people

The [Hikewith traveller recording](https://www.youtube.com/watch?v=bobXwrCV0Y0&t=61s) and the films share three corresponding shots. The frame numbers come from the gallery’s `frames.csv`. All are one-based at 30 frames per second. The cuts and gestures differ, even within the paired shots.

| Region | Film frames | Recording frames | Window at 1280 × 720, left / top / width / height |
| --- | --- | --- | --- |
| Leading performer in the line | 277–405 | 1707–1835 | 255 / 236 / 320 / 250 |
| Face during the hold | 406–517 | 1836–1947 | 570 / 401 / 124 / 112 |
| Both hands and the grip | 406–517 | 1836–1947 | 566 / 304 / 160 / 96 |
| Lamp, rim and smoke | 406–517 | 1836–1947 | 578 / 65 / 216 / 236 |
| Seated spectators on the left | 518–638 | 2089–2209 | 48 / 447 / 294 / 153 |

These five fixed windows give 586 comparisons across 362 distinct frames. The overhead shot contributes three separate observations per frame. Each window includes nearby background. The first is deliberately wide because the performer stands farther left in the animation. No face detection or tracking is involved.

## Reading the numbers

Each view is resized to 1280 × 720 with OpenCV area resampling, then converted to 8-bit grayscale. Measurements use the same window in the recording and each published film.

- **Brightness** is the mean gray level, from 0 to 255.
- **Contrast** is the population standard deviation of gray levels in the window.
- **Edge** is the mean sum of absolute horizontal and vertical 3 × 3 Sobel responses, divided by eight. A one-pixel border is omitted. This describes local contrast at fine scales.
- **Change** is the mean absolute gray-level difference between adjacent frames within a shot. It includes subject motion, camera motion, flickering light and compression. Each shot’s first frame is blank for this measure.

In `details.csv`, each gap is the absolute difference between the film and recording measurements in that frame. In `details.json`, `gap` gives the mean of those absolute differences and `mean` gives each source's average. Calculations use unrounded values and omit blank entries. Displayed values are rounded to three decimal places.

A smaller gap indicates a closer match for that particular measurement. A different pose, a brighter lamp or a sharp silhouette can change the result. These numbers cannot establish correct anatomy, a convincing expression or the individuality of the crowd. Check those visually in the frame viewer. There is no combined realism score.

## Reproduce

Use Python 3 with NumPy and OpenCV. From the gallery repository root, use `tools/measure.py`. Supply a local copy of the reference video with the original frame numbering. Pass the versions to compare as positional arguments.

```sh
python3 tools/measure.py 7 8 9 10 11 --reference /path/to/recording.mp4 --docs docs --out docs
python3 tools/check_details.py docs
```

The input files are `frames.csv` and one `vN.mp4` per selected version under the supplied docs directory. The script processes video frames locally and writes only the numeric CSV and JSON.
