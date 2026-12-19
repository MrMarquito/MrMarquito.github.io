"""Run from the repository root: py -3.14 -m tools.render_motion signal."""
import argparse
from pathlib import Path
from tempfile import TemporaryDirectory

import av
from manim import tempconfig
from PIL import Image, ImageChops, ImageStat

from .signal import Signal


ASSETS = Path(__file__).resolve().parents[1] / "assets"
SIZE = (840, 560)


def validate_and_export(movie, poster):
    limit = 1_200_000
    size = SIZE
    frames = 288
    if movie.stat().st_size > limit:
        raise ValueError(f"Movie exceeds {limit:,} bytes: {movie.stat().st_size:,}")
    with av.open(str(movie)) as source:
        stream, = source.streams.video
        codec = stream.codec_context
        if (codec.width, codec.height, stream.average_rate, codec.name,
                len(source.streams.audio)) != (*size, 24, "h264", 0):
            raise ValueError(f"Expected silent {size} H.264 at 24 fps")
        count = 0
        for count, frame in enumerate(source.decode(video=0), 1):
            if count == 1:
                still = frame.to_image()
            if count == 25:
                first = frame.to_image()
            if count == 73:
                motion = ImageChops.difference(first, frame.to_image())
                if max(ImageStat.Stat(motion).mean) <= 1:
                    raise ValueError("Hero lacks motion")
        if count != frames:
            raise ValueError(f"Expected {frames} frames, got {count}")
    still.save(poster, format="WEBP", quality=94)
    if poster.stat().st_size > 60_000:
        raise ValueError("Poster exceeds 60,000 bytes")
    with Image.open(poster) as image:
        if image.format != "WEBP" or image.size != still.size:
            raise ValueError("Invalid WebP poster")
        error = ImageChops.difference(still, image.convert("RGB"))
        if max(ImageStat.Stat(error).mean) > 8:
            raise ValueError("Poster differs from selected frame")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("scene", choices=["signal"])
    name = parser.parse_args().scene
    width, height = SIZE
    frame_height = 9.4
    with TemporaryDirectory(dir=ASSETS) as folder:
        with tempconfig({
            "media_dir": folder, "output_file": name, "format": "mp4",
            "pixel_width": width, "pixel_height": height, "frame_rate": 24,
            "frame_width": frame_height * width / height, "frame_height": frame_height,
            "background_color": "#000000",
            "disable_caching": True, "progress_bar": "none",
        }):
            scene = Signal()
            scene.render()
            movie = Path(scene.renderer.file_writer.movie_file_path)
        poster = Path(folder) / f"{name}.webp"
        validate_and_export(movie, poster)
        movie.replace(ASSETS / f"{name}.mp4")
        poster.replace(ASSETS / poster.name)


if __name__ == "__main__":
    main()
