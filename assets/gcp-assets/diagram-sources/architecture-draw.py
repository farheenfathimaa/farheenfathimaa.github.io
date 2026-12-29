from PIL import Image, ImageDraw, ImageFont
import math
S=2; W,H=1600*S,900*S
bg=(27,14,30); box=(58,27,57); gold=(212,175,106); cream=(241,234,223); mauve=(196,175,192); lane=(36,17,38)
im=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(im)
F=lambda n,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),n*S)
def rb(x0,y0,x1,y1,title,lines=(),tsize=22,lsize=18,dash=False,accent=False):
    x0,y0,x1,y1=[v*S for v in (x0,y0,x1,y1)]
    d.rounded_rectangle([x0,y0,x1,y1],radius=16*S,fill=box,outline=gold if not dash else mauve,width=(3 if accent else 2)*S)
    cx=(x0+x1)//2; total=tsize*1.3+len(lines)*lsize*1.4; y=(y0+y1)/2-total*S/2
    d.text((cx,y),title,font=F(tsize,True),fill=cream,anchor='ma'); y+=tsize*1.4*S
    for l in lines: d.text((cx,y),l,font=F(lsize),fill=mauve,anchor='ma'); y+=lsize*1.4*S
def arrow(pts,dash=False,col=mauve,w=3):
    pts=[(x*S,y*S) for x,y in pts]
    for a,b in zip(pts,pts[1:]):
        if dash:
            L=math.hypot(b[0]-a[0],b[1]-a[1]); n=max(int(L/(14*S)),1)
            for i in range(0,n,2):
                p=(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n); q=(a[0]+(b[0]-a[0])*min(i+1,n)/n,a[1]+(b[1]-a[1])*min(i+1,n)/n)
                d.line([p,q],fill=col,width=w*S)
        else: d.line([a,b],fill=col,width=w*S)
    a,b=pts[-2],pts[-1]; ang=math.atan2(b[1]-a[1],b[0]-a[0]); L=15*S
    d.polygon([b,(b[0]-L*math.cos(ang-.45),b[1]-L*math.sin(ang-.45)),(b[0]-L*math.cos(ang+.45),b[1]-L*math.sin(ang+.45))],fill=col)
def label(x,y,t,col=gold,size=22,anchor='la'): d.text((x*S,y*S),t,font=F(size,True),fill=col,anchor=anchor)
bw=268; gap=50; x0=30
xs=[x0+i*(bw+gap) for i in range(5)]
# lane 1
label(30,32,"CI/CD · GitHub Actions (GCP deploy job is gated by a repo variable)")
l1=[("Tests (no GCP)","ruff, pytest and an","offline pipeline compile"),("Authenticate","Workload Identity","Federation (no keys)"),("Build + push image","training container to","Artifact Registry"),("Compile pipeline","Kubeflow Pipelines","(KFP) to pipeline.json"),("Submit PipelineJob","to Vertex AI")]
for i,(t,*ls) in enumerate(l1): rb(xs[i],75,xs[i]+bw,235,t,ls,accent=(i==4))
for i in range(4): arrow([(xs[i]+bw,155),(xs[i+1],155)])
# lane 2 container
d.rounded_rectangle([20*S,325*S,1580*S,610*S],radius=22*S,fill=lane,outline=dim if (dim:=(123,61,104)) else None,width=2*S)
label(46,342,"Vertex AI Pipeline run (Kubeflow Pipelines)")
l2=[("BigQuery","breast_cancer table","569 rows, 30 features"),("Custom training job","RandomForest in the","training container"),("Model artifact","model.joblib saved to","Cloud Storage"),("Model Registry","model uploaded as","breast-cancer-rf-model"),("Endpoint","create + deploy, only if","deploy_model is true")]
for i,(t,*ls) in enumerate(l2): rb(xs[i],395,xs[i]+bw,575,t,ls,accent=(i in (1,4)))
for i in range(4): arrow([(xs[i]+bw,485),(xs[i+1],485)])
arrow([(xs[4]+bw//2,235),(xs[4]+bw//2,325)],col=gold)
d.text(((xs[1]+bw//2)*S,(625)*S),"",font=F(18),fill=mauve)
# lane 3
rb(xs[0],690,xs[0]+bw+40,840,"Ingest script",["ingest_to_bq.py loads the","sklearn dataset (run once)"],dash=True)
arrow([(xs[0]+bw//2,690),(xs[0]+bw//2,575)],dash=True)
rb(xs[3]-20,690,xs[4]+bw,840,"Model Monitoring (separate script)",["Vertex AI monitoring job on the endpoint:","skew and drift checks against the BigQuery baseline"],dash=True,tsize=24)
arrow([(xs[4]+bw//2,575),(xs[4]+bw//2,690)],dash=True)
rb(xs[1]+30,690,xs[2]+bw-60,840,"Experiments",["accuracy and F1 logged","to Vertex AI Experiments"],dash=True)
arrow([(xs[1]+bw//2,575),(xs[1]+bw//2+0,640),(xs[1]+bw//2+60,640),(xs[1]+bw//2+60,690)],dash=True)
im.save('architecture-full.png',optimize=True)
im.resize((1600,900),Image.LANCZOS).save('gcp-mlops-architecture.png',optimize=True)
