import random as r, math
from PIL import Image, ImageDraw, ImageFilter
S=1000
def dot(d,x,y,a,b,c,ang=None):
    t=r.random()*6.3 if ang is None else ang
    d.polygon([(x+a*math.cos(i/3)*math.cos(t)-b*math.sin(i/3)*math.sin(t),y+a*math.cos(i/3)*math.sin(t)+b*math.sin(i/3)*math.cos(t)) for i in range(19)],fill=c)
def pt(R):
    q=R*math.sqrt(r.random());t=r.random()*6.3
    return 500+q*math.cos(t),500+q*math.sin(t)
def shade(c): k=r.uniform(.8,1.2);return tuple(min(255,int(v*k)) for v in c)
def many(d,n,R,a,b,c):
    for _ in range(n): dot(d,*pt(R),a,b,shade(c))
def make(name,kind):
    r.seed(name)
    im=Image.new('RGBA',(S,S));sh=Image.new('RGBA',(S,S))
    ImageDraw.Draw(sh).ellipse((45,70,965,990),fill=(0,0,0,110))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)))
    d=ImageDraw.Draw(im)
    def disc(R,c): d.ellipse((500-R,500-R,500+R,500+R),fill=c)
    disc(465,(246,243,235));disc(440,(31,86,68));disc(405,(250,248,242))
    leaf=(62,130,52);chili=(205,38,25)
    if kind=='nasi':
        many(d,2600,280,17,8,(205,128,40));many(d,35,240,30,14,(150,70,30))
        dot(d,560,450,175,150,(255,252,240));dot(d,570,445,68,66,(250,172,20));dot(d,550,425,18,12,(255,220,110))
    elif kind=='sate':
        dot(d,620,620,170,130,(120,70,28))
        for i in range(5):
            y=270+i*100;d.line((150,y+80,830,y-60),fill=(198,160,100),width=14)
            for j in range(4): 
                x=320+j*105
                dot(d,x,y+45-j*22,62,45,shade((160,80,30)),-.2);dot(d,x,y+38-j*22,35,10,(75,35,15),-.2)
    elif kind=='rendang':
        disc(300,(120,52,20));many(d,45,230,85,65,(92,38,18));many(d,700,270,7,5,(175,92,35))
    elif kind=='soto':
        disc(360,(225,222,214));disc(325,(226,168,35));many(d,60,270,60,16,(245,222,160));many(d,10,230,62,45,(255,250,232));many(d,10,200,28,27,(248,180,25))
    elif kind=='mie':
        for _ in range(420):
            x,y=pt(210);q=r.randint(40,130);a=r.randint(0,360)
            d.arc((x-q,y-q,x+q,y+q),a,a+r.randint(60,160),fill=shade((228,160,50)),width=11)
        many(d,16,230,40,30,(232,110,70));many(d,25,240,55,20,leaf)
    elif kind=='gado':
        for c,x,y in [((70,140,55),380,370),((240,238,210),620,370),((235,120,35),360,610),((225,190,110),640,610)]:
            for _ in range(70): dot(d,x+r.gauss(0,50),y+r.gauss(0,50),38,17,shade(c))
        many(d,45,130,75,55,(170,110,45));many(d,8,180,60,45,(240,205,130))
    else:
        c=(104,170,70) if kind=='cendol' else (245,150,25)
        disc(350,(196,224,226));disc(315,(236,224,200) if kind=='cendol' else c)
        if kind=='cendol': many(d,230,260,30,10,c);many(d,35,200,45,35,(120,62,25))
        many(d,9,210,65,60,(225,244,248))
        if kind=='jeruk':
            dot(d,700,330,130,130,(250,190,40));dot(d,700,330,100,100,(255,225,110))
        d.line((520,520,830,170),fill=(200,40,40),width=36)
    if kind not in('cendol','jeruk'):
        many(d,13,260,34,16,leaf);many(d,12,240,20,12,chili);many(d,110,250,9,7,(245,225,170))
    im.resize((420,420),Image.LANCZOS).save(f'src/img/{name}.webp',quality=82)
for k in 'nasi sate rendang soto mie gado cendol jeruk'.split(): make(k,k)
