from PIL import Image, ImageDraw, ImageFont
import math
S=2; W,H=1600*S,900*S
bg=(27,14,30); box=(58,27,57); gold=(212,175,106); cream=(241,234,223); mauve=(196,175,192)
im=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(im)
F=lambda n,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),n*S)
def rb(x0,y0,x1,y1,title,lines=(),num=None,tsize=30,lsize=21,accent=False,left=False):
    x0,y0,x1,y1=[v*S for v in (x0,y0,x1,y1)]
    d.rounded_rectangle([x0,y0,x1,y1],radius=18*S,fill=box,outline=gold,width=(3 if accent else 2)*S)
    cx=(x0+x1)//2; total=tsize*1.3+len(lines)*lsize*1.4
    y=(y0+y1)/2-total*S/2
    d.text((cx,y),title,font=F(tsize,True),fill=cream,anchor='ma'); y+=tsize*1.4*S
    for l in lines:
        d.text((cx,y),l,font=F(lsize),fill=mauve,anchor='ma'); y+=lsize*1.4*S
    if num:
        r=20*S; cx0,cy0=x0+34*S,y0+34*S
        d.ellipse([cx0-r,cy0-r,cx0+r,cy0+r],fill=gold)
        d.text((cx0,cy0),str(num),font=F(22,True),fill=bg,anchor='mm')
def arrow(pts,col=mauve,w=3):
    pts=[(x*S,y*S) for x,y in pts]
    for a,b in zip(pts,pts[1:]): d.line([a,b],fill=col,width=w*S)
    a,b=pts[-2],pts[-1]; ang=math.atan2(b[1]-a[1],b[0]-a[0]); L=16*S
    d.polygon([b,(b[0]-L*math.cos(ang-.45),b[1]-L*math.sin(ang-.45)),(b[0]-L*math.cos(ang+.45),b[1]-L*math.sin(ang+.45))],fill=col)
c1=(40,500); c2=(570,1030); c3=(1100,1560)
r1=(60,240); r2=(330,510)
rb(c1[0],r1[0],c1[1],r1[1],"Inputs",["LAS / LAZ point cloud","power lines: GeoJSON or OSM","config.yaml"],num=1)
rb(c2[0],r1[0],c2[1],r1[1],"Load & validate",["CRS and coordinate checks","repair invalid geometry"],num=2)
rb(c3[0],r1[0],c3[1],r1[1],"Reproject",["to a metric CRS","vertical units to metres"],num=3)
rb(c3[0],r2[0],c3[1],r2[1],"Candidates & spans",["vegetation classes, or height","above ground; 3D span model:","ground + height - sag"],num=4,accent=True)
rb(c2[0],r2[0],c2[1],r2[1],"Index + 3D distance",["cKDTree near each span","vectorized 3D point-to-segment"],num=5,accent=True)
rb(c1[0],r2[0],c1[1],r2[1],"Flag, cluster, rank",["points under the clearance limit","clusters per span, ranked by","minimum clearance"],num=6,accent=True)
arrow([(500,150),(570,150)]); arrow([(1030,150),(1100,150)])
arrow([(1330,240),(1330,330)]); arrow([(1100,420),(1030,420)]); arrow([(570,420),(500,420)])
arrow([(270,510),(270,610)])
# outputs
x0,y0,x1,y1=40,610,1560,850
d.rounded_rectangle([x0*S,y0*S,x1*S,y1*S],radius=18*S,fill=box,outline=gold,width=3*S)
d.text((800*S,640*S),"Outputs",font=F(30,True),fill=cream,anchor='ma')
chips=["flagged_points.geojson / csv","span_summary.csv","clearance_map.html (Folium)","worst_span_profile.png","report.md"]
fc=F(20); widths=[int(d.textlength(c,font=fc)/S)+44 for c in chips]
tot=sum(widths)+18*(len(chips)-1)
# wrap in two rows
rows=[chips[:3],chips[3:]]; y=705
for row in rows:
    ws=[int(d.textlength(c,font=fc)/S)+44 for c in row]; t=sum(ws)+18*(len(row)-1); x=800-t/2
    for c,w in zip(row,ws):
        d.rounded_rectangle([x*S,y*S,(x+w)*S,(y+54)*S],radius=27*S,outline=mauve,width=2*S,fill=(42,20,42))
        d.text(((x+w/2)*S,(y+27)*S),c,font=fc,fill=cream,anchor='mm'); x+=w+18
    y+=70
im.save('architecture-full.png',optimize=True)
im.resize((1600,900),Image.LANCZOS).save('lidar-architecture.png',optimize=True)
