#!/usr/bin/env python3
"""Zeichnet die Landschaften der Website als SVG nach assets/welt/.

Jede Ebene ist 1600 Einheiten breit und lässt sich nahtlos aneinanderreihen. Aufruf ohne Argumente:

    python3 tools/landschaften.py
"""
import math
import pathlib
import random

OUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "welt"
W = 1600


def save(name, body, w=W, h=400, extra=""):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"{extra}>{body}</svg>'
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")
    print(name, len(svg))


def n(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def rect(x, y, w, h, fill, rx=0, extra=""):
    r = f' rx="{n(rx)}"' if rx else ""
    return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"{r} fill="{fill}"{extra}/>'


def path(d, fill="none", extra=""):
    return f'<path d="{d}" fill="{fill}"{extra}/>'


def circle(x, y, r, fill, extra=""):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}"{extra}/>'


# ---------- Wahrzeichen fürs Ruhrgebiet: Förderturm, Gasometer, Fernsehturm, Kirche, Schornsteine ----------

def headframe(x, base, s, c):
    """Fördergerüst mit zwei Seilscheiben und schräger Strebe."""
    w = 3.2 * s
    line = f' stroke="{c}" stroke-width="{n(w)}" stroke-linecap="round" stroke-linejoin="round"'
    b = path(f"M{n(x-14*s)} {n(base)}L{n(x-9*s)} {n(base-92*s)}H{n(x+9*s)}L{n(x+14*s)} {n(base)}M{n(x+9*s)} {n(base-92*s)}L{n(x+62*s)} {n(base)}M{n(x-12*s)} {n(base-30*s)}L{n(x+11*s)} {n(base-62*s)}M{n(x+12*s)} {n(base-30*s)}L{n(x-11*s)} {n(base-62*s)}M{n(x+30*s)} {n(base-56*s)}H{n(x+10*s)}M{n(x+46*s)} {n(base-28*s)}H{n(x+13*s)}", "none", line)
    for dx in (-10, 12):
        b += circle(x + dx * s, base - 104 * s, 12 * s, "none", f' stroke="{c}" stroke-width="{n(w)}"') + circle(x + dx * s, base - 104 * s, 2.6 * s, c)
        b += path(f"M{n(x+(dx-12)*s)} {n(base-104*s)}H{n(x+(dx+12)*s)}M{n(x+dx*s)} {n(base-116*s)}V{n(base-92*s)}", "none", f' stroke="{c}" stroke-width="{n(1.3*s)}"')
    return b


def gasometer(x, base, s, c, hi):
    b = rect(x, base - 96 * s, 66 * s, 96 * s, c) + path(f"M{n(x)} {n(base-96*s)}Q{n(x+33*s)} {n(base-114*s)} {n(x+66*s)} {n(base-96*s)}Z", c)
    for i in range(1, 8):
        b += rect(x, base - 96 * s + i * 12 * s, 66 * s, 1.2 * s, hi)
    return b


def tower(x, base, s, c, light):
    b = path(f"M{n(x-5*s)} {n(base)}L{n(x-2.4*s)} {n(base-150*s)}H{n(x+2.4*s)}L{n(x+5*s)} {n(base)}Z", c)
    b += path(f"M{n(x-15*s)} {n(base-150*s)}L{n(x-11*s)} {n(base-140*s)}H{n(x+11*s)}L{n(x+15*s)} {n(base-150*s)}L{n(x+10*s)} {n(base-160*s)}H{n(x-10*s)}Z", c)
    b += rect(x - 12 * s, base - 151.5 * s, 24 * s, 2.6 * s, light) + rect(x - 1.1 * s, base - 208 * s, 2.2 * s, 50 * s, c) + circle(x, base - 208 * s, 2.4 * s, "#ff6476")
    return b


def church(x, base, s, c, light):
    b = rect(x, base - 58 * s, 18 * s, 58 * s, c) + path(f"M{n(x-2*s)} {n(base-58*s)}L{n(x+9*s)} {n(base-112*s)}L{n(x+20*s)} {n(base-58*s)}Z", c)
    b += path(f"M{n(x+18*s)} {n(base)}V{n(base-32*s)}L{n(x+24*s)} {n(base-44*s)}H{n(x+58*s)}L{n(x+64*s)} {n(base-32*s)}V{n(base)}Z", c)
    b += circle(x + 9 * s, base - 47 * s, 4 * s, light) + rect(x + 28 * s, base - 24 * s, 4 * s, 13 * s, light, 2 * s) + rect(x + 40 * s, base - 24 * s, 4 * s, 13 * s, light, 2 * s)
    return b


def chimney(x, base, h, s, c):
    return path(f"M{n(x-5*s)} {n(base)}L{n(x-3*s)} {n(base-h)}H{n(x+3*s)}L{n(x+5*s)} {n(base)}Z", c) + rect(x - 4 * s, base - h - 2 * s, 8 * s, 3 * s, c)


def windmill(x, base, s, c):
    b = path(f"M{n(x-2.4*s)} {n(base)}L{n(x-1.1*s)} {n(base-92*s)}H{n(x+1.1*s)}L{n(x+2.4*s)} {n(base)}Z", c)
    for a in (20, 140, 260):
        t = math.radians(a)
        ux, uy = math.sin(t), -math.cos(t)
        px, py = -uy, ux
        b += path(f"M{n(x+px*1.6*s)} {n(base-92*s+py*1.6*s)}Q{n(x+ux*16*s+px*4*s)} {n(base-92*s+uy*16*s+py*4*s)} {n(x+ux*46*s)} {n(base-92*s+uy*46*s)}L{n(x-px*1.2*s)} {n(base-92*s-py*1.2*s)}Z", c)
    return b + circle(x, base - 92 * s, 2.6 * s, c)


def tree(x, base, s, c, trunk):
    return rect(x - 1.8 * s, base - 14 * s, 3.6 * s, 14 * s, trunk) + circle(x, base - 24 * s, 13 * s, c) + circle(x - 9 * s, base - 17 * s, 9 * s, c) + circle(x + 9 * s, base - 18 * s, 9.5 * s, c)


def fir(x, base, s, c):
    return path(f"M{n(x)} {n(base-46*s)}L{n(x+9*s)} {n(base-28*s)}H{n(x+5*s)}L{n(x+13*s)} {n(base-13*s)}H{n(x+7*s)}L{n(x+16*s)} {n(base)}H{n(x-16*s)}L{n(x-7*s)} {n(base-13*s)}H{n(x-13*s)}L{n(x-5*s)} {n(base-28*s)}H{n(x-9*s)}Z", c)


# ---------- Häuserzeilen ----------

def windows(rnd, x, y, w, h, step, size, lit, dark, share):
    b = ""
    cols = max(1, int((w - 8) // step))
    rows = max(1, int((h - 12) // (step * 1.25)))
    ox = x + (w - (cols - 1) * step - size) / 2
    for r in range(rows):
        for c in range(cols):
            if rnd.random() < share:
                fill = rnd.choice(lit)
                op = rnd.choice(("", "", ' opacity=".75"', ' opacity=".5"'))
            elif dark:
                fill, op = dark, ""
            else:
                continue
            b += rect(ox + c * step, y + 9 + r * step * 1.25, size, size * 1.35, fill, .8, op)
    return b


def block(rnd, x, base, w, h, body, roof, lit, dark, share, step, size):
    kind = rnd.random()
    b = rect(x, base - h, w, h, body)
    if kind < .42:  # Satteldach mit Schornstein
        rh = min(26, w * .42)
        b += path(f"M{n(x-3)} {n(base-h)}L{n(x+w/2)} {n(base-h-rh)}L{n(x+w+3)} {n(base-h)}Z", roof) + rect(x + w * .7, base - h - rh * .86, 5, rh * .6, roof)
    elif kind < .62:  # Treppengiebel
        s = w / 7
        d = f"M{n(x)} {n(base-h)}"
        for i in range(3):
            d += f"v{n(-s*.8)}h{n(s)}"
        d += f"v{n(-s*.8)}h{n(s)}v{n(s*.8)}"
        for i in range(3):
            d += f"h{n(s)}v{n(s*.8)}"
        b += path(d + "Z", body)
    else:  # Flachdach mit Aufbau
        b += rect(x - 2, base - h - 3, w + 4, 4, roof)
        if rnd.random() < .6:
            b += rect(x + w * .2, base - h - 12, w * .22, 10, roof)
        if rnd.random() < .5:
            b += rect(x + w * .74, base - h - 24, 1.6, 22, roof)
    return b + windows(rnd, x, base - h, w, h, step, size, lit, dark, share)


def street(seed, base, hmin, hmax, wmin, wmax, body, roof, lit, dark, share, step, size, gap=0, skip=()):
    rnd = random.Random(seed)
    b, x = "", 0
    while x < W:
        w = rnd.uniform(wmin, wmax)
        if W - x - w < wmin:
            w = W - x
        if not any(a < x + w and x < z for a, z in skip):
            b += block(rnd, x + gap / 2, base, w - gap, rnd.uniform(hmin, hmax), rnd.choice(body), roof, lit, dark, share, step, size)
        x += w
    return b


def ridge(seed, base, amp, parts=5):
    """Sanfte Hügellinie, die am Rand nahtlos anschließt."""
    rnd = random.Random(seed)
    waves = [(k, rnd.uniform(.35, 1) / k, rnd.uniform(0, math.tau)) for k in range(1, parts + 1)]
    total = sum(a for _, a, _ in waves)
    f = lambda x: base - amp * sum(a * math.sin(math.tau * k * x / W + p) for k, a, p in waves) / total
    d = f"M0 {n(f(0))}" + "".join(f"L{x} {n(f(x))}" for x in range(20, W + 1, 20))
    return f, d


def city():
    lit = ["#ffc95a", "#ffd98a", "#ffb15a", "#fff1c9"]
    far = "#173a48"
    b = rect(0, 300, W, 100, far)
    b += street(3, 402, 100, 128, 60, 130, [far], far, ["#ffd98a"], None, .10, 13, 2.6)
    b += headframe(250, 300, 1.25, far) + gasometer(520, 302, 1.05, far, "#1d4553") + tower(880, 302, 1.05, far, "#ffd98a")
    b += church(1090, 300, 1.05, far, "#ffd98a") + chimney(1290, 302, 150, 1.1, far) + chimney(1322, 302, 124, 1.1, far) + windmill(1480, 302, 1.1, far)
    save("stadt-fern", b)

    mid = ["#12303f", "#14354a", "#112b3b"]
    b = street(11, 400, 96, 190, 48, 96, mid, "#0e2635", lit, "#1b4153", .34, 15, 5.4)
    save("stadt-mitte", b)

    near = ["#0b1b29", "#0c2030", "#0a1825"]
    b = street(29, 400, 52, 104, 84, 150, near, "#081420", lit, "#14303f", .30, 22, 8.5)
    rnd = random.Random(7)
    for _ in range(15):
        b += tree(rnd.uniform(24, W - 24), 402, rnd.uniform(1, 1.7), "#0a1f24", "#081420")
    save("stadt-nah", b)

    # Bahndamm mit Gleis und Oberleitung. Die Fahrdrähte hängen zwischen den Masten leicht durch.
    c = "#0a1620"
    b = rect(0, 158, W, 42, "#070f18") + rect(0, 150, W, 9, "#0d1c28") + rect(0, 146, W, 3, "#5f7f88")
    for x in range(8, W, 16):
        b += rect(x, 149, 8, 4, "#233a45")
    for x in range(100, W, 200):
        b += rect(x - 2, 18, 4, 132, c) + rect(x - 2, 34, 34, 3, c) + path(f"M{x} 60L{x+30} 36", "none", f' stroke="{c}" stroke-width="2.4"') + rect(x + 27, 36, 2.4, 14, "#7fa3a8")
    d1 = d2 = ""
    for x in range(-72, W + 200, 200):
        d1 += f"M{x} 50H{x+200}"
        d2 += f"M{x} 37Q{x+100} 56 {x+200} 37"
    b += path(d2 + d1, "none", ' stroke="#35525c" stroke-width="1.4"')
    save("gleis", b, h=200)


def countryside():
    # Zugfenster: drei Hügelketten, Dörfer, Wälder, Weiden. Die Farben sind Tageslicht, Abend und Nacht legt CSS darüber.
    f, d = ridge(5, 190, 62)
    b = path(d + f"L{W} 400L0 400Z", "#8fb7c4")
    for x in (330, 392, 1220):
        b += windmill(x, f(x) + 4, .62, "#f2f6f5")
    save("land-fern", b)

    f, d = ridge(18, 205, 44)
    b = path(d + f"L{W} 400L0 400Z", "#6fa383")
    rnd = random.Random(4)
    for start, count in ((60, 13), (980, 16)):
        for i in range(count):
            x = start + i * 19 + rnd.uniform(-5, 5)
            b += fir(x, f(x) + 7, rnd.uniform(.62, .98), rnd.choice(("#3f7a62", "#467f66", "#38705a")))
    glow = ""  # Nachts leuchten die Fenster: eigene Ebene, die über der Nachtfarbe liegt
    for x, s, wall in ((520, .8, "#fbf3e4"), (566, .7, "#f6e4cf"), (606, .86, "#fdf7ec"), (700, .74, "#f3dcc4"), (742, .8, "#fbf3e4")):
        y = f(x) + 7
        b += rect(x, y - 24 * s, 34 * s, 24 * s, wall) + path(f"M{n(x-3)} {n(y-24*s)}L{n(x+17*s)} {n(y-42*s)}L{n(x+34*s+3)} {n(y-24*s)}Z", "#c8694f")
        b += rect(x + 7 * s, y - 17 * s, 6 * s, 8 * s, "#6c8b98") + rect(x + 20 * s, y - 17 * s, 6 * s, 8 * s, "#6c8b98")
        glow += circle(x + 17 * s, y - 13 * s, 26 * s, "#ffc95a", ' opacity=".1"') + circle(x + 17 * s, y - 13 * s, 15 * s, "#ffc95a", ' opacity=".12"')
        glow += rect(x + 7 * s, y - 17 * s, 6 * s, 8 * s, "#ffd98a") + rect(x + 20 * s, y - 17 * s, 6 * s, 8 * s, "#ffc95a")
    y = f(660) + 6
    b += rect(650, y - 46, 15, 46, "#fbf3e4") + path(f"M648 {n(y-46)}L657.5 {n(y-84)}L667 {n(y-46)}Z", "#5d7f8c") + circle(657.5, y - 37, 3.4, "#6c8b98")
    save("land-mitte", b)
    save("land-licht", glow + circle(657.5, y - 37, 11, "#ffc95a", ' opacity=".18"') + circle(657.5, y - 37, 3.6, "#ffe3a6"))

    f, d = ridge(41, 245, 26)
    b = path(d + f"L{W} 400L0 400Z", "#5b9a62")
    rnd = random.Random(9)
    for i in range(7):  # Feldstreifen
        x = 180 + i * 200 + rnd.uniform(-20, 20)
        b += path(f"M{n(x)} {n(f(x)+22)}Q{n(x+90)} {n(f(x+90)+44)} {n(x+150)} 400H{n(x+60)}Q{n(x+40)} {n(f(x)+70)} {n(x)} {n(f(x)+22)}Z", rnd.choice(("#e3c765", "#7cb163", "#c9d46a")), ' opacity=".8"')
    for x in (120, 178, 820, 868, 1390):
        b += tree(x, f(x) + 8, rnd.uniform(1.4, 1.9), rnd.choice(("#3c7f4e", "#4a8c55")), "#6b4f3c")
    for x in (430, 474, 520, 1120, 1166):  # Kühe
        y = f(x) + 40
        b += rect(x, y - 12, 24, 12, "#fbf7ef", 4) + rect(x + 6, y - 12, 8, 7, "#4b3b36", 3) + rect(x + 2, y - 2, 3, 8, "#fbf7ef") + rect(x + 18, y - 2, 3, 8, "#fbf7ef") + rect(x - 8, y - 14, 10, 8, "#fbf7ef", 3) + rect(x - 8, y - 10, 4, 4, "#e9a6a0", 1.5)
    save("land-nah", b)

    # Ganz nah: Büsche und Masten, die schnell vorbeiziehen
    b = ""
    rnd = random.Random(2)
    for _ in range(11):
        x = rnd.uniform(80, W - 90)  # Abstand zur Kante, sonst wird ein Busch an der Kachelgrenze abgeschnitten
        b += circle(x, 400, rnd.uniform(26, 48), "#2f6d43") + circle(x + 34, 404, rnd.uniform(20, 34), "#37784a")
    for x in (300, 1100):
        b += rect(x, 60, 9, 340, "#5e6b70") + rect(x - 34, 84, 40, 6, "#5e6b70")
    save("land-vorn", b)


def train():
    """Zwei Wagen und Steuerwagen in eigener Lackierung, Blick von der Seite."""
    w, h = 940, 120
    body, dark, warm = "#e9eff0", "#0f2230", "#ffd98a"
    b = '<defs><linearGradient id="k" x2="0" y2="1"><stop offset="0" stop-color="#fbfdfc"/><stop offset=".55" stop-color="#dfe9ea"/><stop offset="1" stop-color="#b7c9cc"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#ffe6ae"/><stop offset="1" stop-color="#ffb95c"/></linearGradient></defs>'

    def car(x, L, door, front=False):
        o = ""
        if front:
            o += path(f"M{x} 100V26Q{x} 16 {x+10} 16H{x+L-86}Q{x+L-26} 18 {x+L-4} 70Q{x+L+2} 88 {x+L-6} 100Z", "url(#k)")
            o += path(f"M{x+L-86} 26H{x+L-76}Q{x+L-42} 30 {x+L-24} 60H{x+L-86}Z", dark) + path(f"M{x+L-80} 30H{x+L-74}Q{x+L-52} 34 {x+L-38} 55H{x+L-80}Z", "#7fd3d8", ' opacity=".55"')
            o += path(f"M{x} 82H{x+L-8}Q{x+L-1} 92 {x+L-6} 100H{x}Z", "#368184") + rect(x, 78, L - 10, 4, "#ffc95a")
            o += circle(x + L - 13, 80, 4.6, "#fff7dc")
            end = x + L - 100
        else:
            o += rect(x, 16, L, 84, "url(#k)", 9) + rect(x, 82, L, 18, "#368184", 5) + rect(x, 78, L, 4, "#ffc95a")
            end = x + L - 14
        # Fensterband mit warmem Licht
        o += rect(x + 12, 30, end - x - 12, 30, dark, 7)
        k = x + 18
        while k + 34 < end - 4:
            if not any(k < d + 38 and d < k + 34 for d in door):
                o += rect(k, 34, 34, 22, "url(#g)", 4)
                if (int(k) // 40) % 3 == 0:
                    o += circle(k + 12, 47, 4, "#8a5a3a") + rect(k + 6, 51, 12, 5, "#5b4b7a", 2)
            k += 40
        for d in door:
            o += rect(d, 26, 34, 72, "#368184", 5) + rect(d + 4, 32, 11.5, 34, "url(#g)", 3) + rect(d + 18.5, 32, 11.5, 34, "url(#g)", 3) + rect(d + 16.4, 28, 1.4, 68, "#1d4a50")
        for q in (x + 50, x + L - 78 - (30 if front else 0)):
            o += rect(q - 10, 98, 62, 7, "#1a2a33", 3) + circle(q + 6, 106, 9, "#22343e") + circle(q + 36, 106, 9, "#22343e") + circle(q + 6, 106, 3.4, "#7f949b") + circle(q + 36, 106, 3.4, "#7f949b")
        o += rect(x + 40, 10, 70, 7, "#9fb3b7", 3)
        return o

    b += car(4, 296, (70, 190)) + rect(298, 34, 12, 62, "#1a2a33", 3)
    b += car(308, 296, (374, 494)) + rect(602, 34, 12, 62, "#1a2a33", 3)
    b += car(612, 322, (678,), True)
    b += path("M430 12L450 -2L470 12M438 -1H462", "none", ' stroke="#9fb3b7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 {w} {h+2}" width="{w}" height="{h+2}">{b}</svg>'
    (OUT / "zug.svg").write_text(svg, encoding="utf-8")
    print("zug", len(svg))


def platform():
    """Bahnsteig mit Dach für den Schluss der Öpen-V-Seite."""
    b = rect(0, 330, W, 70, "#0c1a26") + rect(0, 326, W, 6, "#e8e4da") + rect(0, 338, W, 4, "#ffc95a", 0, ' opacity=".85"')
    b += rect(0, 40, W, 16, "#13293a") + rect(0, 56, W, 4, "#0a1622") + rect(0, 34, W, 7, "#1c3a4d")
    for x in range(100, W, 400):
        b += rect(x - 5, 56, 10, 272, "#17303f") + path(f"M{x-5} 120Q{x-8} 62 {x-90} 60H{x-60}Q{x-14} 66 {x-5} 96ZM{x+5} 120Q{x+8} 62 {x+90} 60H{x+60}Q{x+14} 66 {x+5} 96Z", "#17303f")
    for x in range(200, W, 200):
        b += rect(x - 34, 58, 68, 4, "#ffe9b0", 2)
    for x in (250, 1050):  # Bank
        b += rect(x, 296, 92, 7, "#3b6570", 3) + rect(x, 276, 92, 7, "#3b6570", 3) + rect(x + 10, 300, 5, 28, "#1b3542") + rect(x + 77, 300, 5, 28, "#1b3542")
    b += rect(700, 288, 30, 40, "#1f4452", 4) + rect(697, 284, 36, 6, "#2b5a69", 3)
    save("bahnsteig", b)


def tiny_planet():
    """Der kleine Planet am Ende der Startseite: Häuser, Bäume und Wahrzeichen rundherum, dazu ein Gleisring."""
    rnd = random.Random(12)
    C, R = 600, 330
    b = ('<defs><radialGradient id="p" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#8fe0b4"/><stop offset=".42" stop-color="#46b49b"/><stop offset=".78" stop-color="#23778a"/><stop offset="1" stop-color="#173f63"/></radialGradient></defs>')
    b += circle(C, C, R, "url(#p)")
    for x, y, rx, ry, a, c in ((470, 480, 96, 54, -24, "#6fd0c9"), (720, 700, 120, 60, 18, "#1f6b84"), (640, 440, 60, 30, 10, "#6fd0c9"), (460, 720, 70, 40, 30, "#1f6b84"), (780, 520, 44, 26, -30, "#6fd0c9")):
        b += f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({a} {x} {y})" fill="{c}" opacity=".38"/>'

    def on(angle, body):
        return f'<g transform="rotate({n(angle)} {C} {C}) translate({C} {C-R+3})">{body}</g>'

    def house(s, wall, roof, lit="#ffd98a"):
        o = rect(-17 * s, -30 * s, 34 * s, 32 * s, wall, 2) + path(f"M{n(-21*s)} {n(-29*s)}L0 {n(-52*s)}L{n(21*s)} {n(-29*s)}Z", roof)
        return o + rect(8 * s, -50 * s, 6 * s, 14 * s, roof) + rect(-11 * s, -23 * s, 8 * s, 9 * s, lit, 1.5) + rect(3 * s, -23 * s, 8 * s, 9 * s, lit, 1.5) + rect(-4 * s, -11 * s, 8 * s, 12 * s, "#6b4635", 1.5)

    def high(s, wall, floors):
        h = floors * 13 * s
        o = rect(-15 * s, -h, 30 * s, h + 2, wall, 2) + rect(-17 * s, -h - 3, 34 * s, 5, "#28435c", 2)
        for r in range(floors - 1):
            for c in (-9, 1):
                o += rect(c * s, -h + 7 * s + r * 13 * s, 7 * s, 7 * s, rnd.choice(("#ffd98a", "#ffc95a", "#5f8296", "#ffd98a")), 1.2)
        return o

    walls = ["#fbf3e4", "#f6d9c0", "#ffe6b8", "#f1e8ff", "#d9f1ee"]
    roofs = ["#e06a5c", "#c95b72", "#8a6bd8", "#368184", "#e08d4a"]
    items = {8: house(1, walls[0], roofs[0]), 19: house(.86, walls[1], roofs[3]), 30: high(1, "#3e6d86", 6), 39: high(1, "#4f5f9e", 4), 50: "<g>" + tree(0, 0, 1.3, "#3fae7a", "#6b4635") + "</g>", 57: fir(0, 0, 1.05, "#2f9a78"),
             66: headframe(0, 0, .78, "#7c4a57"), 84: house(.9, walls[2], roofs[2]), 94: house(1.05, walls[3], roofs[1]), 105: tree(0, 0, 1.5, "#58bd74", "#6b4635"), 113: fir(0, 0, 1.2, "#2f9a78"), 119: fir(0, 0, .9, "#3aa986"),
             132: windmill(0, 0, .9, "#f3f7f6"), 146: windmill(0, 0, .72, "#f3f7f6"), 158: tree(0, 0, 1.2, "#3fae7a", "#6b4635"), 169: high(1.05, "#7a5a92", 5), 180: house(1, walls[4], roofs[4]), 192: church(-30, 2, .72, "#e9dccb", "#5f8296"),
             210: house(.9, walls[0], roofs[2]), 221: tree(0, 0, 1.6, "#58bd74", "#6b4635"), 230: fir(0, 0, 1.1, "#2f9a78"), 243: gasometer(-26, 2, .8, "#5a7f94", "#6d92a6"), 262: house(1, walls[2], roofs[1]), 273: house(.84, walls[3], roofs[0]),
             284: tree(0, 0, 1.25, "#3fae7a", "#6b4635"), 296: tower(0, 2, .74, "#c4d3da", "#ffd98a"), 310: high(1, "#3e6d86", 5), 319: house(.92, walls[1], roofs[4]), 331: fir(0, 0, 1.25, "#2f9a78"), 338: fir(0, 0, .95, "#3aa986"), 349: tree(0, 0, 1.4, "#58bd74", "#6b4635")}
    b = b.replace("</defs>", "</defs><g>", 1)
    b += "".join(on(a, s) for a, s in items.items()) + "</g>"
    save("kleiner-planet", b, 1200, 1200)

    # Gleisring mit Zug, eigene Ebene, damit er sich anders dreht als der Planet
    RR = 498
    b = f'<circle cx="{C}" cy="{C}" r="{RR}" fill="none" stroke="#f3eee5" stroke-opacity=".34" stroke-width="2.4"/><circle cx="{C}" cy="{C}" r="{RR-8}" fill="none" stroke="#f3eee5" stroke-opacity=".34" stroke-width="2.4"/>'
    b += f'<circle cx="{C}" cy="{C}" r="{RR-4}" fill="none" stroke="#f3eee5" stroke-opacity=".17" stroke-width="13" stroke-dasharray="3 9.04"/>'
    for i, a in enumerate((-15.6, -7.8, 0, 7.8)):
        front = i == 3
        o = (path("M-31 -2V-34Q-31 -40 -25 -40H8Q27 -38 33 -10Q34 -4 30 -2Z", "#f4f7f6") if front else rect(-31, -40, 62, 38, "#f4f7f6", 6))
        o += rect(-31, -13, 61 if front else 62, 11, "#368184", 3) + rect(-31, -16, 60 if front else 62, 3, "#ffc95a")
        o += path("M8 -34Q20 -32 25 -20H8Z", "#17303f") if front else rect(16, -34, 11, 14, "#ffd98a", 2)
        o += rect(-26, -34, 11, 14, "#ffd98a", 2) + rect(-12, -34, 11, 14, "#ffd98a", 2) + (rect(2, -34, 11, 14, "#ffd98a", 2) if not front else circle(28, -10, 2.6, "#fff7dc"))
        o += circle(-18, 0, 5, "#22343e") + circle(16, 0, 5, "#22343e")
        b += f'<g transform="rotate({a} {C} {C}) translate({C} {C-RR-3})">{o}</g>'
    save("gleisring", b, 1200, 1200)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    city()
    countryside()
    train()
    platform()
    tiny_planet()
