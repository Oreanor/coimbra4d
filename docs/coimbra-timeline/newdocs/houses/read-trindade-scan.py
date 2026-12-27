import sys,re,struct,io
from PIL import Image
b=open('C:/work/coimbra/docs/coimbra-timeline/library/trindade-2002/trindade-2002-casa-corrente-em-coimbra-entre-os-finais-da-idade-media-e.pdf','rb').read()
pos=[];p=0
while True:
    s=b.find(b'/CCITTFaxDecode',p)
    if s<0: break
    p=s+10; a=b.rfind(b' obj',0,s); st=b.find(b'stream',s); d=b[a:st]
    w=int(re.search(rb'/Width (\d+)',d)[1]); h=int(re.search(rb'/Height (\d+)',d)[1]); L=int(re.search(rb'/Length (\d+)',d)[1])
    k=re.search(rb'/K (-?\d+)',d); st+=6+(2 if b[st+6:st+8]==b'\r\n' else 1); pos.append((w,h,int(k[1]) if k else 0,b[st:st+L]))
def page(i):
    w,h,k,data=pos[i]; tags=[(256,4,1,w),(257,4,1,h),(258,3,1,1),(259,3,1,4 if k<0 else 3),(262,3,1,0),(273,4,1,0),(277,3,1,1),(278,4,1,h),(279,4,1,len(data))]
    if k>=0: tags.append((292,4,1,1 if k>0 else 0))
    n=len(tags); off=8+2+12*n+4; tags=[(t,ty,c,off if t==273 else v) for t,ty,c,v in tags]
    t=b'II*\0'+struct.pack('<I',8)+struct.pack('<H',n)+b''.join(struct.pack('<HHI',t,ty,c)+(struct.pack('<HH',v,0) if ty==3 else struct.pack('<I',v)) for t,ty,c,v in tags)+struct.pack('<I',0)+data
    return Image.open(io.BytesIO(t)).convert('L')
print(len(pos),pos[0][:3])
ids=[int(x) for x in sys.argv[2:]]; ims=[page(i) for i in ids]
ims=[im.resize((im.width*2//5,im.height*2//5),1) for im in ims]
S=Image.new('L',(sum(i.width for i in ims),max(i.height for i in ims)),255); x=0
for im in ims: S.paste(im,(x,0)); x+=im.width
S.save(sys.argv[1]); print(S.size)
