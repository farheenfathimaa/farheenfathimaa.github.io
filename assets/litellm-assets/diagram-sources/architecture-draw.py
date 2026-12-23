from PIL import Image, ImageDraw, ImageFont
S=2; W,H=1600*S,900*S
bg=(27,14,30); box=(58,27,57); gold=(212,175,106); cream=(241,234,223); mauve=(196,175,192); dim=(123,61,104)
im=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(im)
F=lambda n,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),n*S)
def rb(x0,y0,x1,y1,title,lines=(),tsize=30,lsize=22,dash=False,accent=False):
    x0,y0,x1,y1=[v*S for v in (x0,y0,x1,y1)]
    d.rounded_rectangle([x0,y0,x1,y1],radius=18*S,fill=box,outline=gold if not dash else mauve,width=(3 if accent else 2)*S)
    cx=(x0+x1)//2
    n=len(lines); total=tsize*1.25+n*lsize*1.35
    y=(y0+y1)/2-total*S/2
    d.text((cx,y),title,font=F(tsize,True),fill=cream,anchor='ma'); y+=tsize*1.35*S
    for l in lines:
        d.text((cx,y),l,font=F(lsize),fill=mauve if not l.startswith('•') else cream,anchor='ma'); y+=lsize*1.35*S
def line(pts,dash=False,col=mauve,arrow=True,w=3):
    pts=[(x*S,y*S) for x,y in pts]
    for (a,b) in zip(pts,pts[1:]):
        if dash:
            import math
            L=math.hypot(b[0]-a[0],b[1]-a[1]); n=int(L/(14*S))
            for i in range(0,n,2):
                p=(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n); q=(a[0]+(b[0]-a[0])*min(i+1,n)/n,a[1]+(b[1]-a[1])*min(i+1,n)/n)
                d.line([p,q],fill=col,width=w*S)
        else: d.line([a,b],fill=col,width=w*S)
    if arrow:
        a,b=pts[-2],pts[-1]
        import math
        ang=math.atan2(b[1]-a[1],b[0]-a[0]); L=16*S
        p1=(b[0]-L*math.cos(ang-0.45),b[1]-L*math.sin(ang-0.45)); p2=(b[0]-L*math.cos(ang+0.45),b[1]-L*math.sin(ang+0.45))
        d.polygon([b,p1,p2],fill=col)
def lab(x,y,t,col=gold,size=20):
    d.text((x*S,y*S),t,font=F(size),fill=col,anchor='mm')
# boxes
rb(40,110,300,210,"Client",["curl / any HTTP client"])
rb(420,70,830,250,"Input guardrail",["regex patterns","• prompt injection","• system-prompt leak"],accent=True)
rb(920,110,1220,210,"LiteLLM Router",["fallback chain"],accent=True)
rb(1300,60,1560,140,"AWS Bedrock",["primary"],tsize=28,lsize=21)
rb(1300,170,1560,250,"Groq",["2nd"],tsize=28,lsize=21)
rb(1300,280,1560,360,"Gemini",["3rd"],tsize=28,lsize=21)
rb(520,330,830,410,"HTTP 400 + reason",["request blocked"],tsize=26,lsize=20)
rb(50,330,330,410,"Guardrail event log",["GET /guardrail-events"],tsize=24,lsize=19,dash=True)
rb(900,540,1500,730,"Output guardrail",["• response length","• API key detection","• secret patterns"],accent=True)
rb(50,540,600,730,"Response",["content + tokens","+ provider used"])
rb(950,790,1250,870,"Usage tracker",["GET /usage"],tsize=24,lsize=19,dash=True)
# arrows
line([(300,160),(420,160)]); lab(360,136,"POST /chat",size=18)
line([(830,160),(920,160)]); lab(875,138,"pass",size=18)
line([(700,250),(700,330)]); lab(745,290,"blocked",size=18)
line([(440,250),(440,370),(330,370)],dash=True)
line([(1220,160),(1260,160),(1260,100),(1300,100)])
line([(1220,160),(1300,210)],dash=True) ; lab(1262,203,"",size=1)
line([(1220,160),(1260,160),(1260,320),(1300,320)],dash=True)
lab(1182,262,"on failure",size=18)
for y in (100,210,320): line([(1560,y),(1580,y)],arrow=False)
line([(1580,100),(1580,635),(1500,635)])
line([(900,635),(600,635)])
line([(1100,730),(1100,790)],dash=True)
im.save('architecture-full.png',optimize=True)
im=im.resize((1600,900),Image.LANCZOS); im.save('litellm-router.png',optimize=True)
