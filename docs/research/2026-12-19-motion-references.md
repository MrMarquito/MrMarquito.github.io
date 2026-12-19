# Violet Pulse: motion references

19 December 2026 · Tavily searches, first-party page text, creators’ accounts and direct Chrome captures of each homepage. The captures sampled startup and a later 960 × 640 viewport. They establish visible composition, not exact timing, implementation technology or performance on other devices.

## Lando Norris — signal a change of mode

The [homepage](https://landonorris.com/) pairs “tap to lock” with “Back to scroll” and splits the story into On Track and Off Track. Its driver heading says 2025; the 2026 footer alone cannot date the build. [OFF+BRAND](https://www.itsoffbrand.com/our-work/lando-norris) describes sharp transitions and cinematic scrolling intended to evoke racing speed.

**Observed in Chrome:** Bands of helmet detail overlap a central portrait, with small controls around the perimeter. The reference is the layered reveal. In the proposed hero, separate a single signal from a bundle of curves, then merge it back.

## Igloo Inc. — connect scenes with one visual cue

The [homepage](https://www.igloo.inc/) returned no readable text in extraction. In [abeto’s October 2024 case study](https://www.awwwards.com/igloo-inc-case-study.html), the team describes three scrollable sections and scene changes combining frost, displacement and chromatic aberration. These implementation details apply to that build.

**Observed in Chrome:** A sparse loading mark gave way to a white wireframe igloo surrounded by a finer network. Use differences in line weight to distinguish a login from the historical patterns behind it. Keep the caption visible throughout.

## Lusion — offer a short path into the work

The [homepage](https://lusion.co/) places “Play Reel” before Featured Work, lists disciplines beside each project and ends with a prompt to keep scrolling toward About Us. The page gives no version number. These cues suggest a choice between watching and scanning; they establish no specific scroll effect.

**Observed in Chrome:** Blue, black and white forms fill a framed scene, leaving the headline and navigation outside. Frame each optional replay inside its own project. Keep a still, caption and direct links available.

## Local feasibility

Checked with `py -0p`, `py -3.14 -m pip list`, `Get-Command`, a PyAV decode and Chrome launches on this computer. Python defaults to 3.15 here; Manim Community 0.22.1 is under 3.14. The same interpreter has NumPy 2.5.0, PyAV 19.1.0, Pillow 12.3.0 and Playwright 1.66.0. Chrome ran successfully. Standalone FFmpeg, Blender and Inkscape were not found on PATH; the plan requires none of them.

- [Existing scene](../../tools/signal.py): 25 sampled strands and three packet trails. [Current MP4](../../assets/signal.mp4): 1,084,432 bytes, H.264, 840×560, 288 frames at 24 fps, no audio. [Current poster](../../assets/signal.webp): 34,316 bytes. These are measurements, not proposed budgets.
- [Playback logic](../../assets/js/app.js) currently controls a single video. The site has no committed browser suite. The earlier local smoke script lives outside the repository. Add portable checks before changing playback ownership.
- Tool references: [Manim scene construction](https://docs.manim.community/en/stable/tutorials/quickstart.html), [PyAV decoding](https://pyav.org/docs/stable/cookbook/basics.html), [Playwright Python](https://playwright.dev/python/docs/intro), [browser playback refusals](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play), [pause and stop guidance](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).
