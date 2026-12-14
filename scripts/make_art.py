"""Draws the sample release's artwork in code: the cover, five film stills,
the trailer loop and its poster frame. Everything is made from noise and
geometry, so the page ships with no third-party images.

Run: python3 scripts/make_art.py   (needs numpy, Pillow, and ffmpeg for the trailer)
"""
import os
import subprocess
import numpy as np
from PIL import Image, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "media")
os.makedirs(OUT, exist_ok=True)

# Snow, midnight navy and signal orange: the colours of the release page.
PAPER = np.array([243, 246, 249], float)
INK = np.array([11, 26, 51], float)
BRASS = np.array([255, 122, 46], float)


def ridge(width, rng, base, amp, octaves=6, rough=0.47):
    """1D fractal noise: a mountain skyline in pixel rows."""
    x = np.linspace(0, 1, width)
    y = np.zeros(width)
    a, f = 1.0, 1.5
    for _ in range(octaves):
        phase = rng.uniform(0, 2 * np.pi, 3)
        y += a * (np.sin(2 * np.pi * f * x + phase[0]) * 0.6
                  + np.sin(2 * np.pi * f * 1.7 * x + phase[1]) * 0.3
                  + np.abs(np.sin(2 * np.pi * f * 0.5 * x + phase[2])) * 0.4)
        a *= rough
        f *= 2.1
    y = (y - y.min()) / (np.ptp(y) + 1e-9)
    return base - y * amp


def sky(w, h, top, bottom, glow=None, glow_y=0.6, glow_strength=0.35):
    t = np.linspace(0, 1, h)[:, None, None]
    img = np.array(top)[None, None, :] * (1 - t) + np.array(bottom)[None, None, :] * t
    img = np.repeat(img, w, axis=1)
    if glow is not None:
        yy, xx = np.mgrid[0:h, 0:w]
        d = np.exp(-(((yy / h - glow_y) / 0.18) ** 2)) * glow_strength
        img = img * (1 - d[..., None]) + np.array(glow)[None, None, :] * d[..., None]
    return img


def paint_ridges(img, rng, layers):
    h, w, _ = img.shape
    rows = np.arange(h)[:, None]
    for base, amp, col, snow in layers:
        line = ridge(w, rng, base * h, amp * h)
        mask = rows >= line[None, :]
        layer = np.broadcast_to(np.array(col, float), img.shape).copy()
        if snow:
            # snow on the upper slopes: a pale band that follows the skyline
            depth = rows - line[None, :]
            cap = np.clip(1 - depth / (snow * h), 0, 1) ** 1.6
            # broad, soft variation along the ridge instead of fine combs
            xs = np.arange(w)
            streak = (np.sin(xs / 140.0 + rng.uniform(0, 6)) * 0.5 + 0.5) * 0.6 + (np.sin(xs / 37.0 + rng.uniform(0, 6)) * 0.5 + 0.5) * 0.4
            cap = cap * (0.6 + 0.4 * streak[None, :])
            layer = layer * (1 - cap[..., None] * 0.85) + PAPER * (cap[..., None] * 0.85)
        img[mask] = layer[mask]
    return img


def cable(img, x0, y0, x1, y1, col=(14, 30, 56), thick=2):
    h, w, _ = img.shape
    n = int(abs(x1 - x0) * 2) + 2
    xs = np.linspace(x0, x1, n)
    sag = np.sin(np.linspace(0, np.pi, n)) * (abs(x1 - x0) * 0.04)
    ys = np.linspace(y0, y1, n) + sag
    for x, y in zip(xs, ys):
        xi, yi = int(x), int(y)
        if 0 <= xi < w:
            img[max(0, yi - thick // 2):min(h, yi + thick // 2 + 1), xi] = col
    return xs, ys


def cabin(img, cx, cy, size, lit=True, body=(240, 104, 34)):
    h, w, _ = img.shape
    s = size
    # hanger arm
    img[int(cy - s * 1.1):int(cy - s * 0.45), int(cx - 1):int(cx + 2)] = body
    # body with chamfered roof
    for dy in range(int(-s * 0.45), int(s * 0.55)):
        inset = max(0, int((-s * 0.25 - dy) * 0.6)) if dy < -s * 0.25 else 0
        y = int(cy + dy)
        if 0 <= y < h:
            img[y, max(0, int(cx - s * 0.6) + inset):min(w, int(cx + s * 0.6) - inset)] = body
    if lit:
        for k in (-1, 0, 1):
            wx = cx + k * s * 0.36
            img[int(cy - s * 0.2):int(cy + s * 0.12), int(wx - s * 0.13):int(wx + s * 0.13)] = (255, 232, 200)
    return img


def station(img, x, ground, s, lit=True):
    """The top station: a long low building with one lit window."""
    body = (12, 26, 50)
    img[int(ground - s * 0.6):int(ground), int(x - s * 1.4):int(x + s * 1.4)] = body
    for i in range(int(s * 0.4)):
        y = int(ground - s * 0.6 - i)
        img[y, int(x - s * 1.4 + i * 1.2):int(x + s * 1.4 - i * 1.2)] = body
    img[int(ground - s * 0.6 - s * 0.9):int(ground - s * 0.6), int(x + s * 0.8):int(x + s * 0.95)] = body  # pylon
    if lit:
        img[int(ground - s * 0.42):int(ground - s * 0.2), int(x - s * 0.9):int(x - s * 0.55)] = BRASS
    return img


def snowfall(img, rng, count, size=(1, 3), alpha=0.8):
    h, w, _ = img.shape
    xs = rng.integers(0, w, count)
    ys = rng.integers(0, h, count)
    ss = rng.integers(size[0], size[1] + 1, count)
    for x, y, s in zip(xs, ys, ss):
        img[y:y + s, x:x + s] = img[y:y + s, x:x + s] * (1 - alpha) + PAPER * alpha
    return img


def lights(img, rng, y0, y1, count):
    h, w, _ = img.shape
    for _ in range(count):
        x = int(rng.normal(w * 0.5, w * 0.22)) % w
        y = int(rng.uniform(y0, y1) * h)
        s = int(rng.integers(1, 3))
        img[y:y + s, x:x + s + 1] = np.array((255, 214, 170), float) * rng.uniform(0.7, 1.0)
    return img


def finish(img, rng, grain=7.0, vignette=0.25, blur=0.6):
    h, w, _ = img.shape
    img = img + rng.normal(0, grain, img.shape)
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
    img = img * (1 - vignette * np.clip(r - 0.55, 0, 1)[..., None])
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    if blur:
        im = im.filter(ImageFilter.GaussianBlur(blur))
    return im


def save(im, name, q=86):
    path = os.path.join(OUT, name)
    im.save(path, quality=q, optimize=True, progressive=True)
    print("wrote", name, im.size)


# ---------- cover: square, the cabin crossing the snowline at dusk ----------
def cover():
    rng = np.random.default_rng(7)
    w = h = 1600
    img = sky(w, h, (26, 44, 78), (150, 182, 220), glow=(214, 234, 252), glow_y=0.55, glow_strength=0.45)
    img = paint_ridges(img, rng, [
        (0.62, 0.30, (108, 132, 168), 0.16),
        (0.72, 0.26, (62, 86, 122), 0.12),
        (0.86, 0.22, (28, 46, 76), 0.05),
        (0.97, 0.12, (11, 26, 51), 0),
    ])
    cable(img, -10, 330, w + 10, 1160, thick=3)
    cable(img, -10, 300, w + 10, 1130, thick=2)
    cabin(img, 690, 760, 120)
    img = snowfall(img, rng, 900, (2, 4), 0.55)
    save(finish(img, rng, grain=8), "cover.jpg")


# ---------- five stills, 16:9 ----------
def still_departure():
    rng = np.random.default_rng(11)
    w, h = 1600, 900
    img = sky(w, h, (30, 50, 86), (160, 192, 228), glow=(218, 236, 252), glow_y=0.62, glow_strength=0.5)
    img = paint_ridges(img, rng, [
        (0.55, 0.28, (118, 144, 180), 0.14),
        (0.72, 0.22, (66, 92, 130), 0.1),
        (0.9, 0.12, (14, 30, 56), 0),
    ])
    station(img, 1180, int(h * 0.88), 130)
    cable(img, 1300, int(h * 0.62), -10, int(h * 0.92), thick=2)
    save(finish(img, rng), "still-departure.jpg")


def still_halfway():
    rng = np.random.default_rng(23)
    w, h = 1600, 900
    img = sky(w, h, (88, 116, 156), (184, 204, 228))
    img = paint_ridges(img, rng, [
        (0.5, 0.3, (150, 172, 202), 0.2),
        (0.75, 0.3, (96, 122, 160), 0.12),
    ])
    cable(img, -10, 120, w + 10, 520, thick=3)
    cabin(img, 820, 470, 230)
    img = snowfall(img, rng, 700, (2, 5), 0.6)
    save(finish(img, rng), "still-halfway.jpg")


def still_snowline():
    rng = np.random.default_rng(5)
    w, h = 1600, 900
    img = sky(w, h, (8, 18, 38), (30, 52, 92))
    img = paint_ridges(img, rng, [
        (0.48, 0.3, (70, 96, 140), 0.22),
        (0.68, 0.24, (36, 58, 96), 0.12),
        (0.88, 0.16, (12, 24, 46), 0.04),
    ])
    img = snowfall(img, rng, 2600, (1, 4), 0.75)
    save(finish(img, rng, grain=9), "still-snowline.jpg")


def still_valley():
    rng = np.random.default_rng(41)
    w, h = 1600, 900
    img = sky(w, h, (6, 14, 32), (22, 40, 74))
    img = paint_ridges(img, rng, [
        (0.42, 0.22, (40, 62, 100), 0.1),
        (0.6, 0.16, (20, 36, 66), 0.04),
        (0.8, 0.1, (10, 22, 42), 0),
    ])
    img = lights(img, rng, 0.82, 0.98, 420)
    cable(img, -10, 40, 760, 600, col=(70, 70, 70), thick=2)
    cabin(img, 520, 420, 70)
    save(finish(img, rng, grain=8), "still-valley.jpg")


def still_first_snow():
    rng = np.random.default_rng(99)
    w, h = 1600, 900
    img = sky(w, h, (214, 226, 240), (240, 245, 250))
    img = paint_ridges(img, rng, [
        (0.5, 0.26, (204, 218, 236), 0.3),
        (0.7, 0.22, (160, 180, 206), 0.2),
        (0.86, 0.1, (236, 242, 249), 0),
    ])
    station(img, 520, int(h * 0.86), 120, lit=False)
    img = snowfall(img, rng, 1400, (2, 4), 0.9)
    save(finish(img, rng, grain=6), "still-first-snow.jpg")


# ---------- trailer loop: the cabin travels down the cable while snow falls ----------
def trailer():
    rng = np.random.default_rng(3)
    w, h = 1280, 720
    frames_dir = os.path.join(OUT, "_frames")
    os.makedirs(frames_dir, exist_ok=True)
    base = sky(w * 2, h, (28, 46, 82), (152, 184, 222), glow=(214, 234, 252), glow_y=0.6, glow_strength=0.4)
    far = paint_ridges(base.copy(), np.random.default_rng(8), [
        (0.58, 0.28, (112, 138, 176), 0.15),
        (0.74, 0.22, (64, 90, 128), 0.1),
    ])
    near_rng = np.random.default_rng(9)
    near = np.zeros((h, w * 2, 3))
    near_mask = np.zeros((h, w * 2), bool)
    line = ridge(w * 2, near_rng, 0.92 * h, 0.16 * h)
    near_mask[np.arange(h)[:, None] >= line[None, :]] = True
    near[:] = (12, 26, 50)
    flakes = [(rng.uniform(0, w), rng.uniform(0, h), rng.uniform(1, 4), rng.uniform(0.6, 2.2)) for _ in range(500)]
    n = 240  # 10 seconds at 24 fps
    for i in range(n):
        t = i / n
        off_far = int(t * w * 0.25)
        off_near = int(t * w * 0.6)
        frame = far[:, off_far:off_far + w].copy()
        m = near_mask[:, off_near:off_near + w]
        frame[m] = near[:, off_near:off_near + w][m]
        x0, y0, x1, y1 = -10, 140, w + 10, 640
        cable(frame, x0, y0, x1, y1, thick=2)
        cx = 200 + t * 860
        cy = y0 + (cx - x0) / (x1 - x0) * (y1 - y0) + np.sin(np.pi * (cx - x0) / (x1 - x0)) * (x1 - x0) * 0.04 + 52
        cabin(frame, cx, cy, 64)
        for fx, fy, s, v in flakes:
            yy = (fy + i * v * 2.2) % h
            xx = (fx + np.sin(i / 20 + fy) * 6) % w
            s = int(s)
            frame[int(yy):int(yy) + s, int(xx):int(xx) + s] = frame[int(yy):int(yy) + s, int(xx):int(xx) + s] * 0.3 + PAPER * 0.7
        im = finish(frame, rng, grain=6, blur=0.4)
        im.save(os.path.join(frames_dir, f"f{i:04d}.jpg"), quality=90)
        if i == 60:
            save(im, "trailer-poster.jpg")
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-framerate", "24", "-i", os.path.join(frames_dir, "f%04d.jpg"),
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "26", "-preset", "slow", "-movflags", "+faststart", "-an",
        os.path.join(OUT, "trailer.mp4"),
    ], check=True)
    for f in os.listdir(frames_dir):
        os.remove(os.path.join(frames_dir, f))
    os.rmdir(frames_dir)
    print("wrote trailer.mp4")


if __name__ == "__main__":
    cover()
    still_departure()
    still_halfway()
    still_snowline()
    still_valley()
    still_first_snow()
    trailer()
