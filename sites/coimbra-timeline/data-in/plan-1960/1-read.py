# the lines of fig. 32 (plan of 1960 redrawn by R. Gonçalves after J. M. Ascensão), as they stand in the file, in our metres
import pypdfium2 as P, pypdfium2.raw as R, ctypes as C, json, math, collections
d=P.PdfDocument('library/coimbra/dissertations/uc/goncalves-2010-coimbra-por-entre-linhas-o-transporte-colectivo-sobre-carris-e-uc-14026-1.pdf'); p=d[79]; H=p.get_height()
K=10; s,r,tx,ty=json.load(open('sites/coimbra-timeline/data-in/plan-1960/fit.json')); c,n=math.cos(r)*s,math.sin(r)*s; det=c*c+n*n
def town(x,y): u,v=x*K-tx,(H-y)*K-ty; return (c*u+n*v)/det,(-n*u+c*v)/det
out=[]
for o in p.get_objects(max_depth=8):
    if o.type!=2: continue
    m=o.get_matrix(); a=[m.a,m.b,m.c,m.d,m.e,m.f]; N=R.FPDFPath_CountSegments(o.raw); subs=[]; cur=[]
    for i in range(N):
        g=R.FPDFPath_GetPathSegment(o.raw,i); x,y=C.c_float(),C.c_float(); R.FPDFPathSegment_GetPoint(g,x,y); t=R.FPDFPathSegment_GetType(g); X=a[0]*x.value+a[2]*y.value+a[4]; Y=a[1]*x.value+a[3]*y.value+a[5]
        if t==R.FPDF_SEGMENT_MOVETO: 
            if cur: subs.append([cur,False])
            cur=[]
        cur.append(town(X,Y))
        if R.FPDFPathSegment_GetClose(g): subs.append([cur,True]); cur=[]
    if cur: subs.append([cur,False])
    sc=[C.c_uint() for _ in range(4)]; R.FPDFPageObj_GetStrokeColor(o.raw,*sc); w=C.c_float(); R.FPDFPageObj_GetStrokeWidth(o.raw,w); fm,st=C.c_int(),C.c_int(); R.FPDFPath_GetDrawMode(o.raw,fm,st); fc=[C.c_uint() for _ in range(4)]; R.FPDFPageObj_GetFillColor(o.raw,*fc)
    out.append(dict(w=round(w.value,3),stroke=st.value,fill=fm.value,sc=[v.value for v in sc][:3],fc=[v.value for v in fc][:3],subs=[[[ [round(q[0],2),round(q[1],2)] for q in z],cl] for z,cl in subs]))
json.dump(out,open('tmp/y1960/p32/lines.json','w'))
k=collections.Counter((o['w'],o['stroke'],o['fill'],tuple(o['sc']),tuple(o['fc']),) for o in out); print(len(out)); [print(v,q) for q,v in k.most_common(14)]
k=collections.Counter((len(o['subs']),len(o['subs'][0][0]),o['subs'][0][1]) for o in out if o['subs']); print(k.most_common(24))
