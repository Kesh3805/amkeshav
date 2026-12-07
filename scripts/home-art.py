"""Render the homepage ribbon and its ordered-dither exposure."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

SIZE = 960
t = np.linspace(0, 2 * np.pi, 241)
angle = np.deg2rad(24)
tilt = np.deg2rad(34)


def ribbon(offset):
    radius = 1.30 + offset * np.cos(t / 2 + 0.35)
    x = radius * np.cos(t)
    y = radius * np.sin(t)
    z = offset * np.sin(t / 2 + 0.35) + 0.14 * np.sin(2 * t)
    rolled = np.cos(angle) * x - np.sin(angle) * y
    across = np.sin(angle) * x + np.cos(angle) * y
    return np.stack(
        (rolled, np.cos(tilt) * across - np.sin(tilt) * z,
         np.sin(tilt) * across + np.cos(tilt) * z),
        axis=1,
    )


def project(point):
    x, y, depth = point
    scale = 259 / (1 - 0.12 * depth)
    return (495 + x * scale, 484 - y * scale)


def render():
    axis = np.linspace(-1, 1, SIZE)
    x, y = np.meshgrid(axis, axis)
    glow = np.exp(-((x + 0.40) ** 2 + (y - 0.10) ** 2) / 1.1)
    base = np.array([14, 26, 96]) + glow[..., None] * np.array([34, 51, 147])
    image = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(image)
    patches = []
    light = np.array([-0.30, 0.42, 0.855])
    shadow = np.array([52, 66, 141])
    midtone = np.array([118, 130, 112])
    highlight = np.array([80, 53, 2])
    for offset in np.linspace(-0.64, 0.64, 49):
        near = ribbon(offset - 0.010)
        far = ribbon(offset + 0.010)
        for i in range(len(t) - 1):
            face = (near[i], near[i + 1], far[i + 1], far[i])
            normal = np.cross(face[1] - face[0], face[3] - face[0])
            normal /= np.linalg.norm(normal)
            diffuse = abs(np.dot(normal, light))
            sheen = diffuse ** 12
            color = np.clip(shadow + diffuse * midtone + sheen * highlight, 0, 255)
            patches.append((sum(point[2] for point in face), face, tuple(color.astype(int))))

    for _, face, color in sorted(patches, key=lambda patch: patch[0]):
        draw.polygon([project(point) for point in face], fill=color)
    return image


def main():
    out = Path(__file__).resolve().parents[1] / "public" / "home"
    image = render()
    image.save(out / "fold.webp", quality=88)
    sample = np.asarray(image.resize((320, 320), Image.Resampling.LANCZOS))
    lightness = (sample @ [0.2126, 0.7152, 0.0722] - 30) / 170
    matrix = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
    ink = lightness > (np.tile(matrix, (80, 80)) + 0.5) / 16
    pixels = np.where(ink[..., None], [202, 219, 255], [24, 50, 166]).astype(np.uint8)
    Image.fromarray(pixels).resize((SIZE, SIZE), Image.Resampling.NEAREST).save(
        out / "fold-dither.webp", lossless=True
    )


if __name__ == "__main__":
    main()
