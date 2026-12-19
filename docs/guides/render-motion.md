# Render and verify the hero animation

The site serves the finished files directly. Only maintainers rebuilding the [hero animation](../../tools/signal.py) or running tests need Python.

## Prepare a clean render

Use Windows PowerShell with Python 3.14.3 and Google Chrome installed. The following package versions match the verified environment. Run from the repository root in a dedicated Python environment:

```powershell
py -3.14 -m pip install manim==0.22.1 av==19.1.0 Pillow==12.3.0 numpy==2.5.0 pycairo==1.29.2 ManimPango==0.7.1 playwright==1.66.0
```

Back up the MP4 and WebP together. To render without replacing site assets, copy `tools/*.py` and `tests/test_media.py` into the same relative paths in an empty directory. Create an empty `assets` directory there and change to that temporary root.

```powershell
py -3.14 -m tools.render_motion signal
py -3.14 -m unittest discover -s tests -p test_media.py -v
```

The exporter renders a silent H.264 MP4 at 24 fps and generates its WebP poster from the opening frame. The poster must fit within 60,000 bytes.

| File stem | Dimensions | Frames | Poster (zero-based) | MP4 maximum bytes |
| --- | --- | ---: | ---: | ---: |
| signal | 840 × 560 | 288 | 0 | 1,200,000 |

## Check delivery

Review the frame count, motion, loop seam and poster comparisons in the media tests. Compare the temporary files with the originals using `Get-FileHash`. To preview a changed pair, copy both files into the site's `assets` directory. From the site root run:

```powershell
py -3.14 -m unittest discover -s tests -v
node --check assets/js/app.js
node --check assets/js/motion.js
git diff --check
```

Open [the portfolio](../../index.html) in Chrome. Tab to the background control and press Enter to pause or resume. Confirm the hero still and project links remain visible with JavaScript off. With the Network panel open, reload under reduced motion: no MP4 should load until Play. Check focus, clipping at 200% zoom, text contrast (at least 4.5:1) during the brightest frames, and pause on tab switch. Repeat on Safari before claiming Safari support.

## Troubleshooting and rollback

- Import errors: check `py -3.14 -m pip list` against the versions above and run the module from the root containing `tools` and `assets`.
- Over budget or missing motion: inspect the named scene, adjust its detail or timing and rerender. Keep the frame count and limits intact.
- Browser test launch fails: check that Google Chrome is installed. If playback fails, check the `data-src` URL and H.264 support. The hero should fall back to its still.
- If interrupted or a preview regresses, restore both the MP4 and WebP from the same backup, then rerun the suite. Keep the prior scene source with its pair when reverting a scene change.
