import unittest
from math import dist, tau
from pathlib import Path
from statistics import mean, quantiles

import av
from PIL import Image, ImageChops, ImageStat

from tools.signal import path


ASSETS = Path(__file__).resolve().parents[1] / "assets"


class MediaTests(unittest.TestCase):
    def test_split_and_return(self):
        def gap(lane, phase):
            return abs(path(0, lane, phase)[1] - path(0, -lane, phase)[1])

        for lane in (1/12, 1/8):
            self.assertGreaterEqual(gap(lane, 0.5) - gap(lane, 0), 0.5)
        step = 1e-6
        for lane in (-1, -1/8, -1/12, 1/12, 1/8, 1):
            for i in range(32):
                t = tau * i / 32
                start, end = path(t, lane, 0), path(t, lane, 1)
                self.assertLess(dist(start, end), 0.001)
                after, before = path(t, lane, step), path(t, lane, 1 - step)
                outgoing = [(a-b)/step for a, b in zip(after, start)]
                incoming = [(a-b)/step for a, b in zip(end, before)]
                self.assertLess(dist(outgoing, incoming), 0.001)

    def test_signal_pair(self):
        size = (840, 560)
        frames = 288
        movie = ASSETS / "signal.mp4"
        poster = ASSETS / "signal.webp"
        self.assertEqual([p.name for p in (movie, poster) if not p.is_file()], [])
        self.assertLessEqual(movie.stat().st_size, 1_200_000)
        self.assertLessEqual(poster.stat().st_size, 60_000)

        with av.open(str(movie)) as container:
            stream = container.streams.video[0]
            codec = stream.codec_context
            self.assertEqual(codec.name, "h264")
            samples = {}
            differences = []
            count = 0
            for count, frame in enumerate(container.decode(video=0), 1):
                current = frame.to_image()
                if count - 1 in (0, 24, 72):
                    samples[count - 1] = current
                if count > 1:
                    differences.append(mean(ImageStat.Stat(ImageChops.difference(previous, current)).mean))
                previous = current
            self.assertEqual(
                (codec.width, codec.height, count, stream.average_rate, len(container.streams.audio)),
                (*size, frames, 24, 0),
            )
        motion = ImageChops.difference(samples[24], samples[72])
        self.assertGreater(max(ImageStat.Stat(motion).mean), 1)
        seam = ImageChops.difference(previous, samples[0])
        self.assertLessEqual(mean(ImageStat.Stat(seam).mean), 2 * quantiles(differences, n=20)[-1])
        with Image.open(poster) as image:
            self.assertEqual((image.format, image.size), ("WEBP", size))
            error = ImageChops.difference(samples[0], image.convert("RGB"))
            self.assertLessEqual(max(ImageStat.Stat(error).mean), 8)
