"""Makes public/img/paper.webp, the page background: white cold-press paper.

An original, generated texture (not a photo or a crop of anyone's sheet). A height map
of pressed-paper bumps is lit from the top left. It is built from waves that wrap round
the tile, so the edges meet without a seam. Neutral grey only, so it adds no tint.

    python scripts/paper.py        (needs numpy and pillow)
"""
from pathlib import Path
import numpy as np
from PIL import Image

W, H = 1600, 1400        # pixels; globals.css shows it at 640 by 560, so it stays sharp on Retina
MEAN, SPREAD = 244, 3.2  # average white, and how strong the relief is (in 0-255 steps)
rng = np.random.default_rng(70)

fy = np.fft.fftfreq(H)[:, None]
fx = np.fft.rfftfreq(W)[None, :]


def bumps(size_x, size_y, tilt=0.0):
    """Wrapping noise with bumps about size_x by size_y pixels, leaning by tilt radians."""
    u = fx * np.cos(tilt) + fy * np.sin(tilt)
    v = -fx * np.sin(tilt) + fy * np.cos(tilt)
    r2 = (u * size_x) ** 2 + (v * size_y) ** 2
    band = r2 * np.exp(-r2 * 3)  # no very long waves: those are what make a repeat visible
    n = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((H, W))) * band, s=(H, W))
    return n / n.std()


# Pressed harder in some places than others, so the relief comes and goes like real felt marks.
patch = np.clip(1 + 0.22 * bumps(150, 90), 0.4, 1.6)
height = (
    1.00 * bumps(22, 11, -0.12) * patch  # felt marks: short ridges, wider than tall
    + 0.70 * bumps(15, 10, 0.45)         # a second set leaning the other way breaks up the rows
    + 0.45 * bumps(11, 7) * patch        # tooth
    + 0.10 * bumps(5, 4)                 # fibre
)
dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) / 2
dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) / 2
light = 0.55 * dx + 0.85 * dy
light /= light.std()
light = np.tanh(light / 2.6) * 2.6
img = np.clip(MEAN + SPREAD * light, 0, 255).round().astype(np.uint8)

out = Path(__file__).resolve().parent.parent / "public/img/paper.webp"
Image.fromarray(img).convert("RGB").save(out, quality=80, method=6)
print(out, f"{out.stat().st_size / 1024:.0f} KB, average {img.mean():.1f}, spread {img.std():.1f}")
