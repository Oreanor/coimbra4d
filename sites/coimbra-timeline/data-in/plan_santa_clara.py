# The coloured town plan of 1932-34 (J. Baptista Lopes; caption: de Groer 1938), Santa Clara side, laid on today's outlines -> plan-santa-clara-1934.json {fit, houses: [[no., share built over on the plan]]}
# Only facts are read off the plan. Uses the fit of old_plans.py. Numbers: data/outlines.json.gz as it is on the day of the run ("count" says of how many houses).
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__)); src=open(HERE+'/old_plans.py',encoding='utf8').read()
a=src.index("if '--fit' in sys.argv:"); b=src.index("def inside("); c=src.index("R=[[None]*4")
fit=src[a:b].replace("if '--fit' in sys.argv:","def go():",1).replace("for name in sys.argv[2:]:","for name in ['sc']:").replace("json.dump(keep,open(OUT,'w',encoding='utf8'),separators=(',',':')); sys.exit()","return").replace("R0=1300","R0=1500")
__file__=HERE+'/old_plans.py'; exec(compile(src[:a],'old_plans','exec'))
keep={'sheets':{}}; S={'sc':('gaps1/c1932-1938-groer-town-plan-santa-clara-side-gaps1-523.jpg',(4,4,609,652),(548,180,-484,393,1.31,1.31),'red')}
exec(compile(fit,'fit','exec')); go(); exec(compile(src[b:c],'inside','exec'))
M=np.array(keep['sheets']['sc']['matrix']); to=on_sheet(M); v,crop=level('sc'); U=[to(q) for q in Q]
own=[i for i,u in enumerate(U) if u[:,0].min()>=crop[0]+2 and u[:,1].min()>=crop[1]+2 and u[:,0].max()<=crop[2]-2 and u[:,1].max()<=crop[3]-2]
built=Image.new('L',(v.shape[1],v.shape[0]),0); dr=ImageDraw.Draw(built)
for i in own: dr.polygon([tuple(p) for p in U[i]],fill=1)
r=v/paper(v,np.asarray(built)>0,crop,'red'); drawn=(r<.9).astype(float); out=[]
for i in own:
    x,y=cells(U[i],0,0)
    if not len(x): x,y=U[i].mean(0)[:,None]
    best=max((float(drawn[(y+sy).astype(int).clip(0,v.shape[0]-1),(x+sx).astype(int).clip(0,v.shape[1]-1)].mean()) for sx in(-1,0,1) for sy in(-1,0,1))); out.append([i,round(best,2)])
json.dump({'note':'By plan_santa_clara.py. Share of each house of today that is built over on the coloured plan of 1932-34, Santa Clara.','count':len(H),'fit':keep['sheets']['sc'],'houses':out},open(HERE+'/plan-santa-clara-1934.json','w',encoding='utf8'),separators=(',',':'))
print('on the sheet',len(out),'built >=.5:',sum(s>=.5 for _,s in out),'between:',sum(.15<=s<.5 for _,s in out),'empty:',sum(s<.15 for _,s in out))
im=Image.open(IM+S['sc'][0]).convert('RGB').resize((v.shape[1]*3,v.shape[0]*3),Image.LANCZOS); dr=ImageDraw.Draw(im)
for (i,s) in out: p=[tuple(q*3) for q in U[i]]; dr.line(p+p[:1],fill=(0,110,40) if s>=.5 else (240,150,0) if s>=.15 else (0,60,255),width=2)
im.save(sys.argv[1]); print(M.round(3).tolist())
