# Rebuilds the perfume-builder bottle layers from the owner's photo of the real bottle.
# Usage: python bottle-layers.py <photo.jpeg> <out-dir>   (geometry is measured for the 2026-10-24 photo 1.48.29 PM)
# Outputs: bottle-cutout.png (V1 fallback), glass-outer.png, glass-relief.png, liquid-mask.png. Convert to WebP for the theme.
import numpy as np, cv2, sys
import sys, os
SRC = sys.argv[1] if len(sys.argv) > 1 else 'src-a.jpeg'
OUT = sys.argv[2] if len(sys.argv) > 2 else '.'
im = cv2.imread(SRC).astype(np.float32)
H, W = im.shape[:2]
mask = np.zeros((H, W), np.uint8)
# cap (opaque metal)
cap = np.zeros_like(mask)
cv2.rectangle(cap, (404, 468), (524, 616), 255, -1)
# glass body: rounded rectangle
body = np.zeros_like(mask)
x0, y0, x1, y1, r = 344, 612, 597, 988, 28
cv2.rectangle(body, (x0 + r, y0), (x1 - r, y1), 255, -1)
cv2.rectangle(body, (x0, y0 + 8), (x1, y1 - r), 255, -1)
for cx, cy in [(x0 + r, y1 - r), (x1 - r, y1 - r)]:
    cv2.circle(body, (cx, cy), r, 255, -1)
cv2.ellipse(body, ((x0+x1)//2, y0+8), ((x1-x0)//2, 9), 0, 180, 360, 255, -1)
mask = np.maximum(cap, body)
# background plate: inpaint a dilated mask from surroundings
dil = cv2.dilate(mask, np.ones((25, 25), np.uint8))
bg = cv2.inpaint(im.astype(np.uint8), dil, 25, cv2.INPAINT_TELEA).astype(np.float32)
bg = cv2.GaussianBlur(bg, (0, 0), 18)
# difference matting for glass
diff = np.abs(im - bg).max(axis=2)
a_glass = np.clip(diff / 70.0, 0, 1) ** 0.8
floor = 0.035
weak = a_glass < floor
a_glass = np.maximum(a_glass, floor)  # faint glass body
alpha = np.zeros((H, W), np.float32)
bm = body > 0
alpha[bm] = a_glass[bm]
alpha[cap > 0] = 1.0
# feather silhouette edge 1.2px
soft = cv2.GaussianBlur((mask > 0).astype(np.float32), (0, 0), 1.2)
alpha = np.minimum(alpha, soft) if False else alpha * soft
a3 = np.clip(alpha, 1e-3, 1)[..., None]
fg = (im - (1 - a3) * bg) / a3
fg = np.clip(fg, 0, 255)
fg[weak & bm] = (250, 250, 250)
# for faint glass, keep colour neutral-bright (glass tint from photo)
out = np.dstack([fg, alpha * 255]).astype(np.uint8)
ys, xs = np.where(alpha > 0.01)
pad = 6
crop = out[ys.min()-pad:ys.max()+pad, xs.min()-pad:xs.max()+pad]
cv2.imwrite(OUT + '/bottle-cutout.png', crop)
print(crop.shape)
# contact sheet on ivory, burgundy, gradient
def comp(bgc):
    c = crop.astype(np.float32); a = c[..., 3:4] / 255
    b = np.zeros_like(c[..., :3]); b[:] = bgc
    return (c[..., :3] * a + b * (1 - a)).astype(np.uint8)
sheet = np.hstack([comp((243, 248, 250)), comp((35, 23, 77)), comp((42, 149, 200))])
cv2.imwrite(OUT + '/sheet.png', sheet)

# ---- Liquid layer (alpha mask, same canvas as the cutout) ----
y0c, y1c, x0c, x1c = ys.min()-pad, ys.max()+pad, xs.min()-pad, xs.max()+pad
print('crop', x0c, y0c, x1c, y1c)
g = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
liq = np.zeros((H, W), np.float32)
L, R, TOP, FLOOR = 361, 581, 655, 858
cav = np.zeros((H, W), np.uint8)
cv2.rectangle(cav, (L + 8, TOP), (R - 8, FLOOR), 255, -1)
cv2.rectangle(cav, (L, TOP + 8), (R, FLOOR), 255, -1)
cv2.ellipse(cav, ((L + R) // 2, FLOOR), ((R - L) // 2, 11), 0, 0, 180, 255, -1)
cav = cv2.GaussianBlur(cav.astype(np.float32) / 255, (0, 0), 1.6)
# rib texture: darker glass reads as deeper liquid, highlights let light through
tex = cv2.GaussianBlur(g, (0, 0), 1.0)
local = cv2.GaussianBlur(g, (0, 0), 12)
detail = np.clip((local - tex) / 40.0, -1, 1)
liq = cav * np.clip(0.93 + 0.1 * detail, 0.78, 1.0)
# thick glass base refracts the colour above it
base = np.zeros((H, W), np.uint8)
cv2.rectangle(base, (x0 + 6, FLOOR + 6), (x1 - 6, y1 - 10), 255, -1)
base = cv2.GaussianBlur(base.astype(np.float32) / 255, (0, 0), 6)
liq = np.maximum(liq, base * np.clip(0.30 + 0.25 * detail, 0.1, 0.5) * (body > 0))
lm = liq[y0c:y1c, x0c:x1c]
out = np.dstack([np.full_like(lm, 255)] * 3 + [lm * 255]).astype(np.uint8)
cv2.imwrite(OUT + '/liquid-mask.png', out)
print('liquid top %', round((TOP - y0c) / (y1c - y0c) * 100, 2), 'floor %', round((FLOOR - y0c) / (y1c - y0c) * 100, 2))

# ---- Split glass: outer shell (outside the liquid) + rib relief (inside the liquid) ----
hard = np.clip(cav * 1.0, 0, 1)  # liquid cavity, soft edge
outer = crop.astype(np.float32).copy()
outer[..., 3] = outer[..., 3] * (1 - 0.9 * hard[y0c:y1c, x0c:x1c])
cv2.imwrite(OUT + '/glass-outer.png', outer.astype(np.uint8))
d = (tex - local)[y0c:y1c, x0c:x1c] / 34.0
cv = hard[y0c:y1c, x0c:x1c]
a_hi = np.clip(d, 0, 1) ** 1.2 * 0.85 * cv
a_lo = np.clip(-d, 0, 1) ** 1.1 * 0.55 * cv
rel = np.zeros((y1c - y0c, x1c - x0c, 4), np.float32)
rel[..., :3] = np.where(a_hi[..., None] >= a_lo[..., None], [236, 246, 252], [4, 10, 22])
rel[..., 3] = np.maximum(a_hi, a_lo) * 255
cv2.imwrite(OUT + '/glass-relief.png', rel.astype(np.uint8))
print('split written')
