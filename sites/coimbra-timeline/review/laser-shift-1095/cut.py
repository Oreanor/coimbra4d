# sections across four party walls: points of the laser, the wall of the model (black), the wall with the common shift added (red)
import sys;sys.path.insert(0,'sites/coimbra-timeline/review/laser-shift-1095')
import steps as S,numpy as np
D=np.array([-.59,.51]);T=[('5658 / 6068',1558586758,1588995515),('2841 / 4663',923752252,697140260),('6167 / 5856',2113804634,2060305914),('5856 / 7175',2060305914,1442276959)]
W,Hh=620,330;o=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{2*W}" height="{2*Hh}" font-family="sans-serif" font-size="15"><rect width="100%" height="100%" fill="#fff"/>']
for i,(t,a,b) in enumerate(T):
    lo,hi,p,d,n=S.shared(S.H[a],S.H[b]);n=n if n[1]>0 else -n
    q=S.pts[:,:2]-p;u=q@d;s=q@n;mid=(lo+hi)/2;m=(abs(u-mid)<2)&(abs(s)<5);y=S.pts[m,2];c=np.median(y);X,Y=i%2*W,i//2*Hh
    fx=lambda v:X+W/2+v*55
    fy=lambda v:Y+Hh/2+15-(v-c)*28
    o.append(f'<text x="{X+16}" y="{Y+24}">№{t}: север слева, юг справа</text>')
    for v,col in ((0,'#111'),(float(D@n),'#d22')):o.append(f'<line x1="{fx(v):.1f}" x2="{fx(v):.1f}" y1="{Y+40}" y2="{Y+Hh-20}" stroke="{col}" stroke-width="2"/>')
    for e,v in zip(s[m],y):
        if Y+40<fy(v)<Y+Hh-15:o.append(f'<circle cx="{fx(e):.1f}" cy="{fy(v):.1f}" r="2.6" fill="#2a6fb0"/>')
o.append('</svg>');open('tmp/n1095/cut.svg','w',encoding='utf8').write(''.join(o))
