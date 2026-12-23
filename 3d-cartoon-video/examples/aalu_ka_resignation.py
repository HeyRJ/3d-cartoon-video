# "Aalu ne resign kar diya": a comedy with talking food. A problem in the first line, a turn, and a last line that starts it all again.
film = Film(look="3d", title="Aalu ne resign kar diya", kicker="Kitchen breaking news", music="playful")
AALU = dict(moustache=True)

# 1  the news itself, big, straight away
s = film.scene("kitchen", say="Aalu ne kitchen mein *resign* kar diya!", seconds=2.8)
a = s.add("potato", x=.34, size=.38, mood="angry", **AALU).do("give")
a.hold(s.add("letter", size=.09), at=0)
s.add("chef", x=.76, size=.40, mood="shocked").do("shrug", at=.8)
s.sfx("thud", at=.1)

# 2  why: he says it himself
s = film.scene("kitchen", say="Har sabzi mein main. *Credit kisi aur ka!*", seconds=3.2)
s.add("potato", x=.5, size=.46, mood="angry", **AALU).do("shout").speaks()
s.camera(zoom=1.0, at=0, by=0).camera(zoom=1.22, x=.5, y=.50, at="@credit", by=.6)

# 3
s = film.scene("street", time="evening", say="Aur Aalu *ghar* chala gaya.", seconds=2.6)
s.add("potato", x=.25, size=.32, mood="sad", **AALU).walk(.98, at=.1, by=2.5)
s.sfx("womp", at="@ghar")

# 4  what goes wrong without him
s = film.scene("shop", say="Agle din, samosa *andar se khaali* tha.", seconds=3.0)
m = s.add("samosa", x=.5, size=.42, mood="shocked").do("shy")
m.feel("crying", at="@khaali").do("cry", at="@khaali")
s.sfx("wrong", at="@khaali")

# 5
s = film.scene("room", say="Aalu paratha? Ab sirf *roti!*", seconds=2.8)
r = s.add("roti", alive=True, x=.40, size=.38, mood="crying").do("facepalm", at="@roti")
s.add("chai", alive=True, x=.78, size=.28, mood="scared").do("shy")

# 6
s = film.scene("village", say="Sab Aalu ke ghar gaye. *Wapas aa jao!*", seconds=3.2)
for i, (n, x) in enumerate((("samosa", .22), ("roti", .52), ("chai", .80))):
    s.add(n, alive=True, x=x, size=(.32, .34, .28)[i], mood="sad", flip=i == 2).do("namaste", at=.3 + i * .2)

# 7  the condition, close
s = film.scene("room", say="Ek *shart* hai...", seconds=2.0)
s.add("potato", x=.5, size=.48, mood="sly", **AALU).do("point_up").speaks()
s.camera(zoom=1.15, x=.5, y=.48, at=0, by=1.8)

# 8
s = film.scene("room", say="Naam *pehle mera* aayega!", seconds=2.4)
s.add("potato", x=.5, size=.48, mood="proud", **AALU).do("hips").speaks()
s.sfx("ding", at="@pehle")

# 9  the answer everybody already knew
s = film.scene("stage", say="Isliye: *Aalu* gobhi. *Aalu* matar.", title=False, seconds=3.4)
s.add("potato", x=.5, size=.42, mood="happy", hair="crown", **AALU).do("cheer", at="@gobhi")
s.add("cauliflower", x=.23, y=.72, size=.26, mood="annoyed")
s.add("peas", x=.79, y=.72, size=.27, mood="annoyed")
s.confetti(at="@matar", by=1.4)

# 10  and it starts again
s = film.scene("kitchen", say="Toh ab *main* resign kar raha hoon.", seconds=3.0)
p = s.add("peas", x=.36, size=.40, mood="angry").do("give").speaks()
p.hold(s.add("letter", size=.09), at=0)
s.add("chef", x=.76, size=.40, mood="crying").do("facepalm", at=.9)
s.sfx("womp", at=1.6)
