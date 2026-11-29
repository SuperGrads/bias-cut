"""Converts the PNG renders from tools/shoot.mjs into the JPEG screenshots the entry hands in.

    python3 tools/to-jpeg.py screenshots-png screenshots
"""
import sys
from pathlib import Path

from PIL import Image


def main(src, dst):
    Path(dst).mkdir(exist_ok=True)
    for png in sorted(Path(src).glob('*.png')):
        out = Path(dst) / (png.stem + '.jpg')
        Image.open(png).convert('RGB').save(out, quality=88, optimize=True)
        print(f'{out}: {out.stat().st_size} bytes')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
