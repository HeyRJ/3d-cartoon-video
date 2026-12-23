# "Popcorn phoot-ta kyon hai?": a real fact told by the one it happens to. Question, a wrong guess, the answer at two thirds, a last line to try at home.
film = Film(look="3d", title="Popcorn phoot-ta kyon hai?", kicker="Makke ki kahani", music="playful")


# A thing that isn't in the lists: a big round pan.
def pan(w=560):
    return Cut().paper(blob((-w / 2, -120), (w / 2, -120), (w / 2 - 50, -6), (-w / 2 + 50, -6)), "slate").paper(ellipse(0, -122, w / 2, 26), "ash", lift=.3).paper(rrect(w / 2 - 30, -124, 230, 34, 16), "ink", lift=.3)


# 1  the question, and the hero
s = film.scene("kitchen", say="Popcorn *phoot-ta* kyon hai?", seconds=2.8)
c = s.add("corn", x=.38, size=.37, mood="thinking").do("think")
c.emote("question", at="@phoot-ta")
s.add("popcorn", x=.78, size=.27, mood="happy").do("wave")

# 2  the wrong guess that everybody has
s = film.scene("classroom", say="Sab bolte hain: *garmi se.*", seconds=2.6)
s.add("student", x=.30, size=.30, mood="proud").do("point_up").speaks()
s.add("corn", x=.72, size=.34, mood="annoyed").do("hips")

# 3
s = film.scene("kitchen", say="Par chawal bhi garam hote hain. *Woh nahi phoot-te!*", seconds=3.4)
s.add("corn", x=.5, size=.46, mood="sly").do("shrug").speaks()
s.sfx("wrong", at="@woh")

# 4  the secret
s = film.scene("plain", color="yellow", say="Raaz mere andar hai: *thoda sa paani.*", seconds=3.2)
s.add("corn", x=.36, size=.42, mood="happy").do("open").speaks()
s.add("drop", alive=True, x=.76, size=.24, mood="happy").pop(at="@thoda")
s.sfx("ding", at="@thoda")

# 5
s = film.scene("kitchen", say="Aur bahar, ek *sakht chhilka.*", seconds=2.8)
c = s.add("corn", x=.5, size=.46, mood="proud", hair="helmet", hat_color="marigold").do("hips").speaks()
s.sfx("thud", at="@sakht")

# 6  now it gets warm
s = film.scene("kitchen", say="Tawa garam. Paani banta hai *bhaap!*", seconds=3.2)
s.add(pan(), x=.5, y=.73, size=.12, z=2)
for i, m in enumerate(("scared", "shocked", "scared")):
    s.add("corn", x=.30 + i * .19, y=.70, size=.25, mood=m, z=1).shake(at="@paani", by=2)
s.burst(.5, .52, "dust", at="@bhaap", n=26)

# 7  tension
s = film.scene("plain", color="orange", say="180 degree! *Ab jagah nahi bachi...*", seconds=3.0)
c = s.add("corn", x=.5, size=.44, mood="scared").do("shy").shake(at=.2, by=2.8).speaks()
c.grow(.52, at=.4, by=2.4)
s.sfx("riser", at=.6)

# 8  the answer
s = film.scene("kitchen", say="*PHAT!* Main ulta ho gaya!", seconds=3.0)
p = s.add("popcorn", x=.5, size=.46, mood="excited").do("cheer").speaks()
p.pop(at=.05)
s.burst(.5, .45, "stars", at=.05, n=22)
s.shake(at=.05, by=.4)

# 9  the last line sends the viewer to the bowl
s = film.scene("room", say="Jo nahi phoote? Unke chhilke mein *chhed* tha.", seconds=3.6)
s.add("corn", x=.70, size=.30, mood="sad").do("shy")
s.add("popcorn", x=.30, size=.36, mood="sly").do("point").speaks()
s.sfx("womp", at="@chhed")
