# Builds the V2 scene layers for the ribbed amber bottle from the owner's photo
# ("Ribbed Amber Perfume Bottle.png", 1254 x 1254, white background).
# Usage: python ribbed-bottle-layers.py <photo.png> <out-dir>
# Outputs (same canvas, transparent): glass.png (outer glass + gold cap; faint where the liquid is),
#   relief.png (rib highlights/shadows that sit over the CSS liquid), liquid.png (alpha mask of the liquid),
#   bottle.png (full cutout: fallback image and sweep mask). Convert to WebP for the theme.
import sys
import numpy as np, cv2

SRC, OUT = sys.argv[1], sys.argv[2]
im = cv2.imread(SRC).astype(np.float32)
H, W = im.shape[:2]
dark = 255 - im.min(axis=2)

# ---- silhouette: per-row extent of the bottle (y < 1136); below it the base is an ellipse ending at the
#      gold-orange rim (y 1172 centre, 1153 edges), so the photo's floor shadow is left out
CX, BODY_L, BODY_R = 625, 364, 886
sil = np.zeros((H, W), np.uint8)
for y in range(58, 1136):
    xs = np.where(dark[y, 300:950] > 12)[0] + 300
    if len(xs):
        sil[y, xs.min():xs.max() + 1] = 255
base = np.zeros_like(sil)
cv2.ellipse(base, (CX, 1136), ((BODY_R - BODY_L) // 2, 38), 0, 0, 180, 255, -1)
base[:1136] = 0
sil = np.maximum(sil, base)
sil = cv2.morphologyEx(sil, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
soft = cv2.GaussianBlur(sil.astype(np.float32) / 255, (0, 0), 0.9)

# ---- regions
cap = np.zeros_like(sil)
cap[58:379] = sil[58:379]                       # gold cap + collar (opaque metal)
CAV_L, CAV_R, CAV_TOP, CAV_FLOOR = 368, 882, 470, 996
cav = np.zeros_like(sil)
cv2.rectangle(cav, (CAV_L, CAV_TOP), (CAV_R, CAV_FLOOR), 255, -1)
cv2.ellipse(cav, (CX, CAV_FLOOR), ((CAV_R - CAV_L) // 2, 9), 0, 0, 180, 255, -1)
cav = cv2.GaussianBlur(cav.astype(np.float32) / 255, (0, 0), 1.6) * soft

# ---- glass: difference matting against the white studio background
a = np.clip(dark / 90.0, 0, 1) ** 0.85
FLOOR = 0.05
a = np.maximum(a, FLOOR)
a[cap > 0] = 1.0
a = a * soft
a3 = np.clip(a, 1e-3, 1)[..., None]
fg = np.clip((im - (1 - a3) * 255) / a3, 0, 255)
weak = (a < FLOOR * 1.2) & (sil > 0)
fg[weak] = (250, 250, 250)

full = np.dstack([fg, a * 255])                 # used for the fallback cutout
# in the liquid area the photo's amber is replaced by the CSS liquid: keep only a trace of glass
glass = full.copy()
glass[..., 3] = glass[..., 3] * (1 - 0.975 * cav)

# ---- relief: rib texture + broad cylinder shading, only inside the liquid
g = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
tex = cv2.GaussianBlur(g, (0, 0), 1.0)
local = cv2.GaussianBlur(g, (0, 0), 10)
broad = cv2.GaussianBlur(g, (0, 0), 45)
d = (tex - local) / 30.0
s = (local - broad) / 60.0
a_hi = (np.clip(d, 0, 1) ** 1.2 * 0.32 + np.clip(s, 0, 1) * 0.1) * cav
a_lo = (np.clip(-d, 0, 1) ** 1.1 * 0.55 + np.clip(-s, 0, 1) * 0.35) * cav
relief = np.zeros((H, W, 4), np.float32)
relief[..., :3] = np.where((a_hi >= a_lo)[..., None], [236, 246, 255], [4, 10, 22])
relief[..., 3] = np.clip(np.maximum(a_hi, a_lo), 0, 1) * 255

# ---- liquid mask: cavity, modulated by the ribs; the thick clear base refracts a little colour
detail = np.clip((local - tex) / 40.0, -1, 1)
liq = cav * np.clip(0.94 + 0.1 * detail, 0.8, 1.0)
basem = np.zeros_like(sil)
cv2.rectangle(basem, (BODY_L + 8, CAV_FLOOR + 8), (BODY_R - 8, 1165), 255, -1)
basem = cv2.GaussianBlur(basem.astype(np.float32) / 255, (0, 0), 6) * soft
liq = np.maximum(liq, basem * np.clip(0.22 + 0.25 * detail, 0.06, 0.4))
liquid = np.dstack([np.full_like(liq, 255)] * 3 + [liq * 255])

# ---- crop to the bottle and scale to the theme size
ys, xs = np.where(sil > 0)
pad = 6
y0, y1, x0, x1 = ys.min() - pad, ys.max() + pad, xs.min() - pad, xs.max() + pad
OUT_H = 820
scale = OUT_H / (y1 - y0)
size = (round((x1 - x0) * scale), OUT_H)
def save(name, rgba):
    c = rgba[y0:y1, x0:x1]
    # premultiply before resampling to avoid dark fringes, then un-premultiply
    al = c[..., 3:4] / 255
    pm = np.dstack([c[..., :3] * al, c[..., 3:4]])
    r = cv2.resize(pm, size, interpolation=cv2.INTER_AREA)
    al2 = np.clip(r[..., 3:4] / 255, 1e-4, 1)
    out = np.dstack([np.clip(r[..., :3] / al2, 0, 255), r[..., 3:4]])
    cv2.imwrite(f'{OUT}/{name}.png', np.clip(out, 0, 255).astype(np.uint8))

save('glass', glass)
save('relief', relief)
save('liquid', liquid)
save('bottle', full)
h = y1 - y0
print('canvas', size, 'aspect', round(size[0] / size[1], 4))
print('liquid top %', round((CAV_TOP - y0) / h * 100, 2), 'floor %', round((CAV_FLOOR - y0) / h * 100, 2))
