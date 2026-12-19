#!/usr/bin/env python3
"""Photographic GUI sprites for Pro-54 (knob / button / wheel), numpy-rendered.
Outputs base64 data URIs to tools/sprites.json for embedding in gui/index.js.
Her Majesty treatment: knurled skirt, conical brushed-silver cap, soft shadow,
no solid well disc."""
import base64, io, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

rng = np.random.default_rng(54054)

def datauri(img):
    b = io.BytesIO(); img.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

def knob(n=192):
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    cx = cy = n/2; dx, dy = xx-cx, yy-cy
    rad = np.hypot(dx, dy); th = np.arctan2(dy, dx)
    r = n*0.46
    out = np.zeros((n, n, 4), np.float32)
    # cast shadow, offset down-right, soft
    sh = np.clip(1 - (np.hypot(dx-5, dy-9) - r) / (n*0.10), 0, 1)
    out[..., 3] = sh**2 * 165
    # knurled skirt: diamond knurl via two crossed sine sets + directional light
    skirt = rad <= r
    knurl = 0.72 + 0.28*np.sin(th*46 + rad*0.55) * np.sin(th*46 - rad*0.55)
    lite = 0.55 + 0.75*np.clip(np.cos(th + 2.35), -1, 1)   # light upper-left
    side = np.clip((rad - r*0.80) / (r*0.20), 0, 1)         # cylindrical side wall
    v = (26 + 46*knurl) * lite * (1 - 0.45*side)
    v += rng.normal(0, 2.5, (n, n))
    for i, m in enumerate((0.96, 0.99, 1.08)):
        out[..., i] = np.where(skirt, v*m, out[..., i])
    out[..., 3] = np.where(skirt, 255, out[..., 3])
    # machined top ring between skirt and cap
    ring = (rad <= r*0.80) & (rad > r*0.66)
    rv = (70 + 90*np.clip(np.cos(th + 2.35), -1, 1)) * (0.9 + 0.1*np.sin(rad*2.2))
    for i, m in enumerate((0.97, 1.0, 1.05)):
        out[..., i] = np.where(ring, rv*m, out[..., i])
    # conical brushed-silver cap
    sr = r*0.66; cap = rad <= sr
    cone = 0.50 + 0.50*np.cos(th + 2.35)
    brush = rng.normal(0, 4.5, (n, n)) + 6*np.sin(rad*1.9) + 3*np.sin(th*180)
    silver = np.clip(105 + 140*cone - 30*(rad/sr) + brush, 38, 254)
    # specular streak upper-left
    spec = np.exp(-((dx + sr*0.38)**2 + (dy + sr*0.42)**2) / (2*(sr*0.30)**2))
    silver = np.clip(silver + spec*70, 0, 255)
    for i, m in enumerate((0.97, 1.0, 1.05)):
        out[..., i] = np.where(cap, silver*m, out[..., i])
    rim = (rad > sr-3) & cap
    for i in range(3):
        out[..., i] = np.where(rim, out[..., i]*0.5, out[..., i])
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    return img

def button(w=96, h=144):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    out = np.zeros((h, w, 4), np.float32)
    # shadow
    sh = np.clip(1 - np.maximum(np.abs(xx-w/2-3)-w*0.42, np.abs(yy-h/2-6)-h*0.44)/10, 0, 1)
    out[..., 3] = sh**2 * 170
    # body with rounded corners
    m = 7
    body = (xx >= m) & (xx < w-m) & (yy >= m) & (yy < h-m)
    corner = ((xx-m)**2 + (yy-m)**2 < 64) | ((xx-w+m)**2 + (yy-m)**2 < 64) | \
             ((xx-m)**2 + (yy-h+m)**2 < 64) | ((xx-w+m)**2 + (yy-h+m)**2 < 64)
    # bevel: distance from edge
    edge = np.minimum(np.minimum(xx-m, w-m-1-xx), np.minimum(yy-m, h-m-1-yy))
    top = np.clip(1 - (yy-m)/26, 0, 1)          # top face light
    left = np.clip(1 - (xx-m)/16, 0, 1)
    v = 34 + 58*top + 22*left - 26*np.clip((yy-(h-m-30))/30, 0, 1)
    v = np.where(edge < 4, v*1.55, v)           # chamfer highlight
    v = np.where((edge >= 4) & (edge < 7), v*0.55, v)  # groove
    v += rng.normal(0, 2.2, (h, w))
    for i, mul in enumerate((0.97, 1.0, 1.07)):
        out[..., i] = np.where(body, np.clip(v, 8, 210)*mul, out[..., i])
    out[..., 3] = np.where(body, 255, out[..., 3])
    img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img, "RGBA")
    # LED window (unlit glass) near top
    d.rounded_rectangle([w*0.30, h*0.13, w*0.70, h*0.24], 5,
                        fill=(18, 20, 24, 255), outline=(0, 0, 0, 200), width=2)
    d.line([w*0.34, h*0.155, w*0.66, h*0.155], fill=(255, 255, 255, 70), width=2)
    return img

def wheel(w=48, h=168):
    """Knurled wheel edge strip, tileable vertically."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # cylindrical shading across width
    u = (xx - w/2) / (w/2)
    cyl = np.sqrt(np.clip(1 - u**2, 0, 1))
    teeth = 0.70 + 0.30*np.sin(yy * 2*math.pi/14) * np.sin((yy + xx*0.7) * 2*math.pi/14)
    v = (24 + 95*cyl) * teeth + rng.normal(0, 2.5, (h, w))
    out = np.zeros((h, w, 4), np.float32)
    for i, m in enumerate((0.97, 1.0, 1.07)):
        out[..., i] = np.clip(v, 6, 225)*m
    out[..., 3] = 255
    # centre grip groove
    out[:, w//2-2:w//2+2, :3] *= 0.45
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

sprites = {"knob": datauri(knob()), "button": datauri(button()), "wheel": datauri(wheel())}
open("tools/sprites.json", "w").write(json.dumps(sprites))
for k, v in sprites.items():
    print(k, len(v)//1024, "KB data-uri")
