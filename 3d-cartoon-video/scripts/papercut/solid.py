"""The 3D look. The story, the timing, the captions and the sound stay the same; the stage is modelled in 3D and photographed by the browser that is already on this computer."""
import base64
import functools
import http.server
import math
import os
import shutil
import threading

import cv2
import numpy as np

from . import cast, labels, paper, places, props, stage
from .motion import EASE, mat
from .paper import color

HERE = os.path.dirname(os.path.abspath(__file__))
BROWSERS = ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome")
FLAGS = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-dev-shm-usage", "--hide-scrollbars", "--mute-audio",
         "--disable-background-networking", "--disable-component-update", "--disable-sync", "--no-first-run", "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"]  # it only talks to this computer


def _hex(c):
    b, g, r = (int(max(0, min(255, round(float(v))))) for v in color(c)[:3])
    return "#%02x%02x%02x" % (r, g, b)


def _pts(p):
    return [[round(float(x), 1), round(float(y), 1)] for x, y in p]


def cut_ops(c):
    """One drawing as plain data for the 3D stage."""
    out = []
    for op in c.strings().ops:
        if op[0] == "paper":
            out.append(dict(k="p", p=_pts(op[1]), c=_hex(op[2])))
        elif op[0] == "fill":
            out.append(dict(k="f", p=_pts(op[1]), c=_hex(op[2]), a=round(float(op[3]), 2)))
        elif op[0] == "ink":
            out.append(dict(k="i", p=_pts(op[1]), c=_hex(op[2]), w=round(float(op[3]), 1), a=round(float(op[4]), 2), o=bool(op[5])))
        else:
            out.append(dict(k="t", s=str(op[1]), x=float(op[2]), y=float(op[3]), z=float(op[4]), c=_hex(op[5]), r=float(op[7])))
    return out


class _Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def log_message(self, *a):
        pass


class Studio:
    """A browser window without a screen, with the 3D stage in it."""

    def __init__(self):
        from playwright.sync_api import sync_playwright
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(_Quiet, directory=HERE))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.pw = sync_playwright().start()
        exe = next((shutil.which(n) for n in BROWSERS if shutil.which(n)), None)
        self.b = self.pw.chromium.launch(**({"executable_path": exe} if exe else {}), args=FLAGS)
        self.page = self.b.new_page()
        self.page.set_default_timeout(240000)
        self.errors = []
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))
        self.fresh()

    def fresh(self):
        """An empty stage."""
        self.page.goto(f"http://127.0.0.1:{self.srv.server_address[1]}/web/film.html")
        self.page.wait_for_function("window.ready === true")
        return self

    def call(self, name, x):
        try:
            return self.page.evaluate(f"(x) => window.film.{name}(x)", x)
        except Exception as e:
            raise RuntimeError(f"The 3D stage stopped: {e} {' '.join(self.errors[-2:])}") from None

    def close(self):
        for f in (self.b.close, self.pw.stop, self.srv.shutdown):
            try:
                f()
            except Exception:
                pass


_OPEN = {}


def studio():
    """One browser for each process, with an empty stage for every scene."""
    me = os.getpid()
    if me in _OPEN:
        return _OPEN[me].fresh()
    try:
        _OPEN[me] = Studio()
    except Exception as e:
        raise RuntimeError(f"The 3D stage needs the browser of this computer, and it did not start ({str(e).splitlines()[0][:160]}). Use look=\"cartoon\" for this film, and tell the person that 3D is not available here.") from None
    return _OPEN[me]


def close():
    s = _OPEN.pop(os.getpid(), None)
    if s:
        s.close()


PERSON = ("skin", "hair", "hair_color", "wear", "top", "bottom", "shoes", "pattern", "pattern_color", "kid", "old", "beard", "moustache", "glasses", "bindi", "hat_color", "tie", "badge", "lipstick", "earrings")


def _person(a):
    """The look of a person as colours and words, or None if this puppet has to stay a relief."""
    p = a.pup
    if not isinstance(p, cast.Person):
        return None
    q = dict(p.asked)
    out = {}
    for k in PERSON:
        v = q.get(k)
        if isinstance(v, str) and k in ("skin", "hair_color", "top", "bottom", "shoes", "pattern_color", "hat_color", "tie") or k == "beard" and isinstance(v, str):
            v = _hex(v)
        out[k] = v
    if getattr(p, "food", None):
        out.update(food=p.food, scarf=_hex(q["scarf"]) if isinstance(q.get("scarf"), str) else q.get("scarf"))
    if q.get("head"):
        out.update(head=q["head"], main=_hex(q["main"]) if q.get("main") else None, light=_hex(q["light"]) if q.get("light") else None)
    return out


def _animal(a):
    """Four legs, a bird or the owl: which builder draws it, and its colours."""
    p = a.pup
    build = {"Beast": "beast", "Bird": "bird", "Owl": "owl"}.get(type(p).__name__)
    if not build or a.name.lower() in ("frog",):
        return None
    q = a.look_args
    look = dict(kind=getattr(p, "kind", "owl") if build != "bird" else a.name.lower().replace(" ", "_"))
    for k in ("main", "light", "scarf"):
        v = q.get(k)
        if v is not None:
            look[k] = _hex(v) if isinstance(v, str) else v
    return build, look


class Painter3D(stage.Painter):
    """Draws the frames of one scene in 3D and puts the words on top."""
    BATCH = 6

    def __init__(self, film, s, W, H, alone=False):
        paper.set_look(s.look)
        self.f, self.s, self.W, self.H, self.U = film, s, W, H, H / 1920
        if not film.tall:
            self.U = H / 1920 * 1.45 if film.shape == "16:9" else H / 1920 * 1.25
        self.real = (film.W, film.H)
        self.first = True
        self.zoom_max = 1.0
        self.old, self.sheet_ = None, None
        self.dim = None
        self.flats = []
        bd = places.make(s.place_name, W, H, s.time, film.seed + s.index * 3 + 1 if s.seed is None else s.seed, **s.opt)
        for i, a in enumerate(s.actors):
            a.last_frames = {}
            if self.is_flat(a):
                if a.is_clip:
                    a.media.need = s.length + .5
                a.pup.rig.build(max([a.S.v0] + [v for _, _, v, _ in a.S.segs]) * H / a.pup.rig.tall, a.seed)
                self.flats.append(a)
        self.fix_holds()
        self.caps = []
        if film.captions and s.phr:
            for j, (p, (a, b)) in enumerate(zip(s.phr, self.caption_times())):
                self.caps.append((a, b, labels.caption(p, W, self.U, s.index * 31 + j, mark=film.mark, caps=film.caps)))
        self.head = None
        on = s.title_on if s.title_on is not None else s.index < film.title_scenes
        if film.title and on:
            self.head = ([labels.tape(film.kicker, W, self.U, 5, "black", "white", 52, zigzag=False)] if film.kicker else []) + [labels.tape(film.title, W, self.U, 6, film.title_color, "ink", 104)]
        self.txt = [self.make_words(w, n) for n, w in enumerate(s.written)]
        self.bub = [self.make_bubble(b, n) for n, b in enumerate(s.bubbles)]
        self.emo = []
        for who, what, a, b in s.emotes:
            if what == "zzz":
                spr = [labels.letter("Z", int(k * self.U), "white", 3 + k, edge="navy") for k in (54, 72, 92)]
            else:
                c, tall, _ = props.make(what[0], **dict(what[1]))
                spr = c.build(.085 * H / tall, 5, 9)
            self.emo.append((who, what, a, b, spr))
        self.bits = []
        for n, (kind, a, b, at, cnt) in enumerate(s.bits):
            cs, shape, num, sp = stage.BITS[kind]
            self.bits.append((kind, a, b, at, cnt or num, sp, [stage._bit_cut(shape, c).build(self.H / 1920 * 1.15, 3 + i) for i, c in enumerate(cs)], n))
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        d = np.hypot((x - W / 2) / (W * .78), (y - H * .47) / (H * .72))
        self.vig = cv2.merge([((1 - .22 * np.clip(d - .55, 0, 1) ** 1.5) * 255).astype(np.uint8)] * 3)
        # the small picture the browser draws; the words are added at full size
        k = min(1.0, 1280 / max(W, H))
        self.w3, self.h3 = int(round(W * k / 2)) * 2, int(round(H * k / 2)) * 2
        self.kinds, actors = [], []
        for i, a in enumerate(s.actors):
            o = dict(y0=float(a.Y.v0 if a.Y.v0 < 1.4 and a.Y.v0 > 0 else s.ground), center=bool(a.center), order=i, frontal=bool(a.frontal))
            if a.shade_k < 1:
                o["shade"] = float(a.shade_k)
            look = _person(a)
            if a in self.flats:
                o.update(type="none")
                self.kinds.append("flat")
            elif look:
                o.update(type="person", look=look)
                self.kinds.append("person")
            elif _animal(a):
                o["type"], (o["build"], o["look"]) = "animal", _animal(a)
                self.kinds.append("person")
            elif a.kind == "prop" or not isinstance(a.pup, cast.Puppet) or "it" in a.pup.rig.by:
                j = a.pup.rig.by["it"]
                o.update(type="thing", tall=float(a.pup.rig.tall), versions=[cut_ops(c) for c in (j.variants.values() if j.variants else [j.cut]) if hasattr(c, "strings")])
                self.kinds.append("thing")
            else:
                r = a.pup.rig
                o.update(type="puppet", tall=float(r.tall), joints=[dict(n=j.name, thick=self.thick(j, r), v={k_: cut_ops(c) if c is not None else None for k_, c in (j.variants or {"": j.cut}).items()}) for j in r.joints])
                self.kinds.append("puppet")
            actors.append(o)
        self.studio = studio()
        self.data = dict(w=self.w3, h=self.h3, time="lamps" if s.lamps is not None else s.time, place=dict(name=s.place_name, w=bd.w, g=bd.g, m=bd.m, layers=[dict(par=p, ops=cut_ops(c)) for c, p, _, _ in bd.cuts if c.ops]), actors=actors)
        self.studio.call("setup", self.data)
        if s.index and s.enter_how != "cut" and not alone:  # the light goes out and comes back
            prev = film.scenes[s.index - 1]
            q = stage._painter(film, prev, W, H, True)
            self.dim = q.frame(prev.length - .02, final=True)
            paper.set_look(s.look)
            self.studio = studio()
            self.studio.call("setup", self.data)
            self.scale_fix(s, W, H)

    @staticmethod
    def is_flat(a):
        """Chats, cards, photos, video clips and the red ring lie on top of the finished picture."""
        if a.flat or a.is_clip or a.z is not None and a.z >= 50:
            return True
        j = a.pup.rig.by.get("it")
        return bool(j) and not all(hasattr(c, "strings") for c in (j.variants.values() if j.variants else [j.cut]))

    def put_flat(self, f, a, u, cam, step):
        r = a.root(u, cam, step)
        if r is None:
            return
        if a.is_clip:
            a.pup.rig.sprites["it", "0"].seek((u - (a.vis.segs[0][0] if a.vis.segs else 0)) * self.s.k)
        pcs, a.last_frames = a.pup.rig.pieces(a.pup.pose(a.state(u)), r)
        W, H = self.W, self.H
        if a.z is None or a.z < 50:
            sh = np.zeros((H // 4 + 1, W // 4 + 1), np.uint8)
            stage.draw_shadow(sh, pcs, 13 * H / 1920, 24 * H / 1920)
            sh = cv2.resize(cv2.GaussianBlur(sh, (0, 0), max(.8, 6 * H / 1920)), (W, H), interpolation=cv2.INTER_LINEAR)
            cv2.multiply(f, cv2.cvtColor(255 - cv2.convertScaleAbs(sh, alpha=.45), cv2.COLOR_GRAY2BGR), f, scale=1 / 255.0)
        stage.draw_pieces(f, pcs)

    @staticmethod
    def thick(j, r):
        """Bodies are thick, faces and stripes are thin."""
        c = j.cut or next((v for v in (j.variants or {}).values() if v is not None), None)
        if c is None or not getattr(c, "ops", None):
            return .02
        x0, y0, x1, y1 = c.bounds()
        return round(float(min(.20, max(.018, min(x1 - x0, y1 - y0) / r.tall * .55))), 3)

    # ---- what everybody does at one moment

    def look_at(self, t):
        s = self.s
        u = t / s.k
        voice = getattr(s, "loud", None)
        vfun = (lambda q: voice(q * s.k)) if voice else None
        acts = []
        for i, a in enumerate(s.actors):
            if not a.vis.at(u):
                acts.append(None)
                continue
            x, y = a.place(u)
            st = a.state(u, vfun)
            f = dict(x=float(x), y=float(y), s=float(a.S.at(u)), r=float(a.R.at(u)), pop=float(a.POP.at(u)), kx=float(a.KX.at(u)), ky=float(a.KY.at(u)), turn=float(a.TURN.at(u)), dir=int(a.dir.at(u)) if not a.frontal else 1, ver=int(a.ver.at(u)))
            if a.held and a.held[2] <= u < a.held[3]:
                who, hand, _, _, dx, dy, rot = a.held
                k = s.actors.index(who)
                f["held"] = [k, hand, float(dx), float(dy), float(rot), self.hand_of(who, hand, u, st)]
            if self.kinds[i] == "person":
                f["st"] = dict(g=st.gesture, was=st.gesture_was, mix=float(st.gesture_mix), mood=st.mood, look=[float(v) for v in st.look], talk=st.talk if st.talk else None, blink=bool(st.blink), turn=float(st.turn), sit=float(st.sit),
                               walk=bool(st.walk), phase=float(st.walk_phase), t=float(st.t), tilt=float(st.head_tilt), shiver=bool(st.mood == "scared"), fly=bool(st.fly))
            elif self.kinds[i] == "puppet":
                pose = a.pup.pose(st)
                fr = a.pup.rig.frames(pose, mat())
                js = []
                for n, j in enumerate(a.pup.rig.joints):
                    if j.name in pose.hide or not (j.show or j.name in pose.var):
                        continue
                    v = pose.var.get(j.name, next(iter(j.variants)) if j.variants else "")
                    m = fr[j.name]
                    js.append([n, v, [float(m[0, 0]), float(m[0, 1]), float(m[0, 2]), float(m[1, 0]), float(m[1, 1]), float(m[1, 2])], round(n * .012, 4)])
                f["j"] = js
            acts.append(f)
        c = self.cam3(t)
        return dict(cam=c, a=acts)

    def hand_of(self, who, hand, u, st):
        """Where a beak or a paw is, for things held by somebody who isn't a person."""
        if isinstance(who.pup, cast.Person) or _animal(who):
            return None
        W, H = self.real
        k = who.S.at(u) * H / who.pup.rig.tall
        d = who.dir.at(u) if not who.frontal else 1
        x, y = who.place(u)
        fr = who.pup.rig.frames(who.pup.pose(who.state(u)), mat(x * W, y * H, who.R.at(u), k * d, k))
        m = fr.get(who.pup.hands.get(hand, hand))
        return None if m is None else [float(m[0, 2] / W), float(m[1, 2] / H)]

    def cam3(self, t):
        s = self.s
        p = min(1, max(0, t / s.length))
        if s.CZ is None:
            z, cx, cy, r = 1.0 + .07 * (p if s.index % 2 == 0 else 1 - p), .5, .5, 0
        else:
            u = t / s.k
            z, cx, cy, r = s.CZ.at(u), s.CX.at(u), s.CY.at(u), s.CR.at(u)
            lim = max(0, .5 - .5 / z) + .06
            cx, cy = min(.5 + lim, max(.5 - lim, cx)), min(.5 + lim, max(.5 - lim, cy))
        ox = oy = 0
        sh = s.shakes.at(t / s.k)
        if sh:
            q = sh[0] * min(1, sh[2] / .2) * 11 / 1920
            ox, oy = q * math.sin(t * 83), q * math.sin(t * 67 + 1)
        yaw = (.085 if s.index % 2 else -.085) * (1 - 2 * EASE["inout"](p))
        return [float(v) for v in (cx, cy, z, r, ox, oy, yaw)]

    # ---- pictures

    def dress(self, img, heads, t):
        """Everything flat: signs, sparks, bubbles, title, caption."""
        s, W, H = self.s, self.W, self.H
        f = cv2.resize(img, (W, H), interpolation=cv2.INTER_CUBIC) if img.shape[:2] != (H, W) else img
        u = t / s.k
        self.boxes = {id(a): [h[0] * W, h[1] * H, h[2] * W, h[3] * W, h[4] * H] if h else None for a, h in zip(s.actors, heads)}
        cam = self.cam(t)
        self.scale_fix(s, W, H)
        step = int(t * stage.POSE_FPS + 1e-6)
        for a, h in zip(s.actors, heads):  # where the eyes are, for lamps and for eyes that glow
            if a in self.flats:
                continue
            a.last_frames = {}
            if h and len(h) > 5:
                for i in (0, 1):
                    a.last_frames[f"eye{i}"] = np.array([[h[9] * W / 24, 0, h[5 + 2 * i] * W], [0, h[9] * W / 24, h[6 + 2 * i] * H], [0, 0, 1]], np.float64)
        late = [a for a in self.flats if a.z is not None and a.z >= 50 or a.flat and s.lamps is not None]  # a ring, and a phone that shines in the dark
        for a in sorted((a for a in self.flats if a not in late), key=lambda a: a.z or 0):
            if a.vis.at(u):
                self.put_flat(f, a, u, cam, step)
        for who, what, a, b, spr in self.emo:
            if a <= u < b and who.vis.at(u):
                self.draw_emote(f, who, what, u, a, b, spr, cam)
        for b in self.bits:
            self.draw_bits(f, b, u)
        cv2.multiply(f, self.vig, f, scale=1 / 255.0)
        if s.lamps is not None:
            f = self.relight(f, t, step)
        for a in sorted(late, key=lambda a: a.z or 0):
            if a.vis.at(u):
                self.put_flat(f, a, u, cam, step)
        for ft in s.flashes:
            q = u - ft
            if 0 <= q < .22:
                cv2.addWeighted(f, q / .22, np.full_like(f, 246), 1 - q / .22, 0, f)
        for w in self.txt:
            self.draw_words(f, w, u)
        for b in self.bub:
            if b["t0"] <= u < b["t1"]:
                self.draw_bubble(f, b, u, cam)
        if self.dim is not None and t < stage.TRANS + .02:
            p = min(1, max(0, t / stage.TRANS))
            f = cv2.convertScaleAbs(self.dim, alpha=1 - p * 2) if p < .5 else cv2.convertScaleAbs(f, alpha=p * 2 - 1)
        self.draw_head(f, t)
        self.draw_caption(f, t)
        return f

    def head_of(self, a):
        return self.boxes.get(id(a))

    def shoot(self, times):
        out = self.studio.call("frames", [self.look_at(t) for t in times])
        for t, (b64, heads, _) in zip(times, out):
            yield self.dress(cv2.imdecode(np.frombuffer(base64.b64decode(b64), np.uint8), cv2.IMREAD_COLOR), heads, t)

    def frame(self, t, final=False):
        return next(self.shoot([t]))

    def film_strip(self, n):
        ts = [i / stage.FPS for i in range(n)]
        for i in range(0, n, self.BATCH):
            for f in self.shoot(ts[i:i + self.BATCH]):
                yield f.tobytes()
        close()
