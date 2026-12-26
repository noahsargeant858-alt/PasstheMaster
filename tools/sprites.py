"""Generates the pixel-art sprite maps used in js/sprites.js.
Run: python3 tools/sprites.py  (writes js/sprites.js, and previews if --preview DIR is given)"""
import json, sys

def grid(w, h): return [['.'] * w for _ in range(h)]

def poly(g, pts, c, only=None):
    h, w = len(g), len(g[0])
    for y in range(h):
        for x in range(w):
            px, py = x + .5, y + .5
            inside = False
            j = len(pts) - 1
            for i in range(len(pts)):
                xi, yi = pts[i]; xj, yj = pts[j]
                if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi) + xi:
                    inside = not inside
                j = i
            if inside and (only is None or g[y][x] in only):
                g[y][x] = c

def ell(g, cx, cy, rx, ry, c, only=None):
    for y in range(len(g)):
        for x in range(len(g[0])):
            if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1 and (only is None or g[y][x] in only):
                g[y][x] = c

def px(g, pts, c):
    for x, y in pts:
        if 0 <= y < len(g) and 0 <= x < len(g[0]): g[y][x] = c

def rect(g, x0, y0, x1, y1, c, only=None):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if only is None or g[y][x] in only: g[y][x] = c

def outline(g, solid, staff=set(), oc='k', soc='j'):
    h, w = len(g), len(g[0])
    out = [r[:] for r in g]
    for y in range(h):
        for x in range(w):
            if g[y][x] != '.': continue
            nb = [g[y + dy][x + dx] for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)) if 0 <= x+dx < w and 0 <= y+dy < h]
            nb = [n for n in nb if n != '.']
            if nb:
                out[y][x] = soc if all(n in staff for n in nb) else oc
    return out

# ------------------------------------------------------------ WIZARD (faces left)
W, H = 36, 48
g = grid(W, H)
# staff (behind everything) — x 5..6
rect(g, 5, 8, 6, 46, 'B'); rect(g, 6, 8, 6, 46, 'b')
# staff head prongs
px(g, [(3,7),(8,7),(3,8),(8,8),(4,9),(7,9),(4,10),(7,10)], 'G')
# orb
ell(g, 5.5, 4.5, 3.6, 3.6, 'O')
ell(g, 6.6, 5.6, 2.4, 2.4, 'o', only={'O'}); ell(g, 5.5, 4.5, 2.2, 2.2, 'O', only={'o'})
px(g, [(4,2),(3,3),(4,3)], 'X')
# robe body
poly(g, [(14,22),(26,22),(29,31),(32,46),(9,46),(11,31)], 'R')
poly(g, [(21,22),(26,22),(29,31),(32,46),(23,46)], 'r', only={'R'})
poly(g, [(14,22),(16,22),(13,32),(11,46),(9,46),(11,31)], 'Q', only={'R'})
rect(g, 9, 45, 32, 46, 'Y', only={'R','r','Q'}); rect(g, 9, 46, 32, 46, 'y', only={'Y'})
# back arm/sleeve (right side, hanging)
poly(g, [(25,23),(28,24),(31,33),(28,35),(26,30)], 'r')
px(g, [(29,35),(30,35),(29,36)], 's')
# hat cone with floppy tip
poly(g, [(12,15),(19,3),(22,1),(27,2),(30,5),(26,4),(23,5),(27,15)], 'H')
poly(g, [(21,6),(23,5),(26,4),(30,5),(27,15),(22,15)], 'h', only={'H'})
poly(g, [(13,15),(19,4),(20,4),(16,15)], 'L', only={'H'})
rect(g, 12, 13, 27, 14, 'Y', only={'H','h','L'}); rect(g, 12, 14, 27, 14, 'y', only={'Y'})
px(g, [(18,12)], 'G'); px(g, [(18,13)], 'y')  # buckle
# stars on hat
for (sx, sy) in [(17,8),(23,9),(20,4)]:
    px(g, [(sx,sy),(sx-1,sy),(sx+1,sy),(sx,sy-1),(sx,sy+1)], 'Y'); px(g, [(sx,sy)], 'X')
# brim
ell(g, 19.5, 16, 12, 2.2, 'H'); rect(g, 8, 17, 31, 17, 'h', only={'H'})
# face
ell(g, 18.5, 19.8, 5.2, 3.2, 'S')
poly(g, [(19,18),(24,18),(24,22),(19,22)], 's', only={'S'})
px(g, [(12,20),(13,20),(12,21),(13,21)], 'N')   # big nose pointing left
px(g, [(14,19),(15,19),(18,19),(19,19)], 'W')   # bushy eyebrows
px(g, [(14,18),(19,18)], 'w')
px(g, [(15,20)], 'E'); px(g, [(19,20)], 'E')
# beard
poly(g, [(12,22),(25,21),(25,26),(23,31),(19,37),(16,33),(13,27)], 'W')
poly(g, [(20,22),(25,21),(25,26),(23,31),(19,37),(20,30)], 'w', only={'W'})
px(g, [(17,26),(16,28),(18,30),(21,25),(22,28)], 'w')
px(g, [(15,22),(16,22),(17,22)], 'M')           # mouth (hidden in beard)
px(g, [(13,22),(14,23),(20,22),(21,23)], 'W')   # moustache
# front arm holding staff (sleeve + hand) — hand moves with staff
poly(g, [(14,25),(18,25),(16,31),(9,33),(7,30)], 'R')
poly(g, [(9,32),(16,30),(16,31),(9,33)], 'r', only={'R'})
rect(g, 4, 29, 7, 31, 'T'); px(g, [(4,31),(7,31)], 'U')
STAFF = set('BbOoXGTU')
wiz = outline(g, None, STAFF)
wizard_map = [''.join(r) for r in wiz]

# ------------------------------------------------------------ HERO (faces right)
HW, HH = 16, 21
h = grid(HW, HH)
rect(h, 5, 5, 10, 10, 'S'); px(h, [(5,10),(10,10)], '.')
rect(h, 4, 5, 5, 9, 'A'); px(h, [(6,5),(7,5)], 'A')          # hair at back
rect(h, 4, 2, 11, 4, 'C'); px(h, [(4,2),(11,2)], '.'); rect(h, 11, 4, 13, 4, 'C')  # cap + brim
rect(h, 5, 2, 7, 2, 'c'); px(h, [(6,1),(7,1),(8,1),(9,1)], 'C'); px(h,[(12,4),(13,4)],'c')
px(h, [(9,7)], 'E'); px(h, [(9,6)], 'E'); px(h, [(11,8)], 'N'); px(h, [(9,9),(10,9)], 'n')
rect(h, 4, 11, 11, 16, 'B'); rect(h, 4, 11, 5, 16, 'b'); rect(h, 4, 14, 11, 14, 'Y')
rect(h, 3, 11, 4, 14, 'b'); rect(h, 11, 11, 13, 12, 'B'); rect(h, 12, 13, 13, 13, 'S')  # arms
rect(h, 5, 17, 6, 18, 'L'); rect(h, 9, 17, 10, 18, 'L')
rect(h, 4, 19, 7, 20, 'F'); rect(h, 9, 19, 12, 20, 'F')
px(h, [(7,15),(8,15)], 'B')
hero = outline(h, None)
hero_map = [''.join(r) for r in hero]

# skeleton frame (same silhouette, bones on black) for the zap flash
sk = [['.' if c == '.' else 'k' for c in row] for row in hero]
def skp(pts): px(sk, pts, 'W')
rect(sk, 5, 3, 10, 8, 'W'); px(sk, [(7,5),(8,5),(9,5),(7,6),(9,6)], 'k'); px(sk, [(6,9),(7,9),(8,9),(9,9)], 'W'); px(sk, [(7,9),(9,9)], 'k')
skp([(7,10),(7,11),(7,12),(7,13),(7,14),(7,15)])
skp([(5,11),(6,11),(8,11),(9,11),(10,11),(5,13),(6,13),(8,13),(9,13),(10,13)])
skp([(5,16),(6,16),(8,16),(9,16),(10,16)]); skp([(5,17),(5,18),(5,19),(10,17),(10,18),(10,19)])
skp([(11,11),(12,12),(13,13),(3,12),(3,13)])
skeleton_map = [''.join(r) for r in sk]

PAL_W = {'k':'#160a2a','j':'#160a2a','H':'#3f2ab8','h':'#2a1880','L':'#6b52ea','Y':'#ffcd3c','y':'#c97f10','G':'#ffcd3c',
         'S':'#f2b48a','s':'#cf8962','N':'#e8936a','W':'#f6f3ff','w':'#b6add8','E':'#160a2a','M':'#3a1530',
         'R':'#5b36cf','r':'#3a2190','Q':'#7d5cf0','B':'#9a6533','b':'#5e3a18','O':'#5ee7ff','o':'#1fa5cc','X':'#ffffff',
         'T':'#f2b48a','U':'#cf8962'}
PAL_H = {'k':'#160a2a','S':'#ffcc99','A':'#6b3b16','C':'#e8434f','c':'#a8202e','E':'#160a2a','N':'#e8a27a','n':'#c96a5a',
         'B':'#3b82f6','b':'#1e4fb8','Y':'#ffcd3c','L':'#7a4a22','F':'#3a2010','W':'#f6f3ff'}

data = {'wizard': {'map': wizard_map, 'pal': PAL_W, 'staff': ''.join(sorted(STAFF)) + 'j', 'classes': {'E':'eye','M':'mouth','O':'orb','X':'orb-hi'}},
        'hero': {'map': hero_map, 'pal': PAL_H, 'classes': {}},
        'skeleton': {'map': skeleton_map, 'pal': PAL_H, 'classes': {}}}
js = '/* Generated by tools/sprites.py — edit that, not this. */\nwindow.PTM_SPRITES = ' + json.dumps(data, indent=1) + ';\n'
open('js/sprites.js', 'w').write(js)

if '--preview' in sys.argv:
    from PIL import Image
    d = sys.argv[sys.argv.index('--preview') + 1]
    for name in data:
        m, pal = data[name]['map'], data[name]['pal']
        s = 12
        im = Image.new('RGB', (len(m[0]) * s, len(m) * s), (30, 16, 64))
        for y, row in enumerate(m):
            for x, c in enumerate(row):
                if c != '.':
                    col = tuple(int(pal[c][i:i+2], 16) for i in (1, 3, 5))
                    for yy in range(s):
                        for xx in range(s): im.putpixel((x*s+xx, y*s+yy), col)
        im.save(f'{d}/{name}.png')
print('ok', len(wizard_map[0]), 'x', len(wizard_map))
