import sys,numpy as np
from PIL import Image,ImageDraw
d=np.load('C:/work/coimbra/output/astoria-genius/genius.npz'); v,f=d['v'],d['f']
def view(az,el,cell=(560,820),mid=(20,1050,0),tall=2350,close=None,S=2):
    a,b=np.radians(az),np.radians(el); r=np.array([np.cos(a),0,-np.sin(a)]); o=np.array([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)]); u=np.cross(o,r)
    W,H=cell[0]*S,cell[1]*S; k=H/tall; q=v-np.array(mid); x=W/2+q@r*k; y=H/2-q@u*k; z=q@o
    p=v[f]; n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    # smooth the light a little over the corners
    vn=np.zeros_like(v); np.add.at(vn,f.ravel(),np.repeat(n,3,0)); vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9; m=vn[f].mean(1); m/=np.linalg.norm(m,axis=1)[:,None]+1e-9
    sun=-.55*r+.65*u+.55*o; sun/=np.linalg.norm(sun); l=.28+.62*np.clip(m@sun,0,1)+.14*np.clip(m@o,0,1)
    s=(n@o)>0; g=np.where(s)[0]; g=g[np.argsort(z[f[g]].mean(1))]
    im=Image.new('RGB',(W,H),(232,232,228)); dr=ImageDraw.Draw(im)
    for i in g: c=int(255*min(1,l[i])); dr.polygon([(x[j],y[j]) for j in f[i]],fill=(int(c*.93),int(c*.95),int(c*.86)))
    return im.resize(cell,Image.LANCZOS)
def sheet(vs,out):
    ims=[view(*a,**b) for a,b in vs]; o=Image.new('RGB',(sum(i.width for i in ims),max(i.height for i in ims)),'white'); x=0
    for i in ims: o.paste(i,(x,0)); x+=i.width
    o.save(out,quality=90)
if __name__=='__main__':
    if 'close' in sys.argv: sheet([((-26,0),dict(mid=(60,1620,120),tall=620)),((20,-10),dict(mid=(40,1250,100),tall=900)),((-60,0),dict(mid=(60,1500,120),tall=900))],'C:/work/coimbra/tmp/genio/close.jpg')
    else: sheet([((0,0),{}),((-50,0),{}),((50,0),{}),((180,0),{})],'C:/work/coimbra/tmp/genio/round.jpg')
