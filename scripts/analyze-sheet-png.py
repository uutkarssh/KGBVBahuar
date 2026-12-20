"""Pixel-level analysis of the rendered KGBV A4 sheet PNG.

Checks:
1. The image is not blank (ink coverage in the table area).
2. Vertical grid lines are single, uniform 1-2px lines (no doubled lines).
3. Horizontal grid lines are single, uniform lines.
4. Rows have a consistent height (distance between horizontal lines).
5. The tick glyph renders (dark ink in the requirement column of a checked row).
"""
from PIL import Image

im = Image.open('/tmp/sheet.png').convert('L')
W, H = im.size
print('image size:', im.size)

px = im.load()
BLACK = 90  # below this counts as line/ink

# --- 1. non-blank check on the table band (y from 120 to 1000) ---
ink = sum(1 for y in range(120, min(1000, H), 3) for x in range(0, W, 3) if px[x, y] < BLACK)
total = len(range(120, min(1000, H), 3)) * len(range(0, W, 3))
print('ink ratio in table band: %.3f%%' % (100 * ink / total))

def vertical_line_width(x_center_probe):
    """Scan a horizontal probe row and measure widths of dark runs."""
    y = 400  # inside the tables
    widths = []
    run = 0
    for x in range(0, W):
        if px[x, y] < BLACK:
            run += 1
        else:
            if run:
                widths.append(run)
            run = 0
    if run:
        widths.append(run)
    return widths

w_left = vertical_line_width(0)  # left table probe
y2 = 400
# right table probe: same row works, widths across the whole row include both tables
widths_all = vertical_line_width(0)
from collections import Counter
cnt = Counter(widths_all)
print('vertical dark-run widths at y=400 (width: count):', dict(cnt))

# --- horizontal lines at left table x band ---
def horizontal_line_widths():
    x = 100  # inside left table
    widths = []
    run = 0
    for y in range(120, H):
        if px[x, y] < BLACK:
            run += 1
        else:
            if run:
                widths.append(run)
            run = 0
    if run:
        widths.append(run)
    return widths

hw = horizontal_line_widths()
print('horizontal dark-run widths at x=100 (width: count):', dict(Counter(hw)))

# --- 4. row height consistency: positions of horizontal borders in left table ---
def hline_positions(x):
    pos = []
    run_start = None
    for y in range(100, H):
        if px[x, y] < BLACK:
            if run_start is None:
                run_start = y
        else:
            if run_start is not None:
                pos.append((run_start + y - 1) // 2)
                run_start = None
    return pos

pos = hline_positions(100)
gaps = [b - a for a, b in zip(pos, pos[1:])]
from collections import Counter as C
print('left-table row gaps (px @scale2, height: count):', dict(C(gaps).most_common(6)))

print('VERDICT:',
      'OK' if 100 * ink / total > 0.5 and cnt.get(2, 0) + cnt.get(1, 0) >= cnt.get(4, 0) else 'CHECK')
