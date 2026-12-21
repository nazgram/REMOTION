"""Trace Logo_Nafesa-01.png alpha into polygon shapes (with holes) for three.js extrusion.
Output: src/logoShapes.json  {diamond:[shape], letters:[[shape..] x6]} ; shape={outer:[[x,y]..], holes:[[[x,y]..]..]}
Coordinates normalised: logo centre at 0, units = px/1000 (y up)."""
import sys, json, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src, cv2.IMREAD_UNCHANGED)
a = im[:, :, 3]
_, b = cv2.threshold(a, 127, 255, cv2.THRESH_BINARY)
# E and S touch: cut them apart at the column with least ink between them
n, lab, st, _c = cv2.connectedComponentsWithStats(b)
for x, y, w, h, ar in st[1:]:
    if y > 2000 and w > 700:
        cols = (b[y:y + h, x + w // 3: x + 2 * w // 3] > 0).sum(0)
        cut = x + w // 3 + int(np.argmin(cols))
        b[:, cut - 2:cut + 2] = 0
        print('split wide glyph at x', cut)
ys, xs = np.nonzero(b)
cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
cnts, hier = cv2.findContours(b, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
hier = hier[0]
def conv(c):
    c = cv2.approxPolyDP(c, 1.2, True)[:, 0, :].astype(float)
    return [[round((x - cx) / 1000, 4), round(-(y - cy) / 1000, 4)] for x, y in c]
shapes = []
for i, h in enumerate(hier):
    if h[3] != -1: continue
    holes = []
    j = h[2]
    while j != -1:
        if cv2.contourArea(cnts[j]) > 30: holes.append(conv(cnts[j]))
        j = hier[j][0]
    x, y, w, hh = cv2.boundingRect(cnts[i])
    shapes.append(dict(outer=conv(cnts[i]), holes=holes, bx=x, by=y, bw=w, bh=hh, area=cv2.contourArea(cnts[i])))
shapes = [s for s in shapes if s['area'] > 200]
# letters are the shapes whose top is below the diamond
diamond = [s for s in shapes if s['by'] < 2000]
letters = [s for s in shapes if s not in diamond]
letters.sort(key=lambda s: s['bx'])
# group letter pieces by x overlap
groups = []
for s in letters:
    if False:
        groups[-1]['s'].append(s); groups[-1]['x1'] = max(groups[-1]['x1'], s['bx'] + s['bw'])
    else:
        groups.append(dict(s=[s], x1=s['bx'] + s['bw']))
print('diamond pieces', len(diamond), [len(s['holes']) for s in diamond], 'letters', len(groups), [len(g['s']) for g in groups])
clean = lambda s: dict(outer=s['outer'], holes=s['holes'])
json.dump(dict(diamond=[clean(s) for s in diamond], letters=[[clean(s) for s in g['s']] for g in groups],
               letterCx=[round(((min(p['bx'] for p in g['s']) + g['x1']) / 2 - cx) / 1000, 4) for g in groups]), open(out, 'w'))
