# Ticket 1300. The first Hotel Bragança in data/gone-houses.json: its rectangle and the sheds behind it off the lines of the town plan of 1934 (Calmeiro 2015, vol. 2, PDF 95), where place 13a had taken in a piece of the yard. Run again, it changes nothing.
# Dossier: dossiers/1934/station-1300.md.          python -X utf8 station-1934-1300.py
import json, os
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../data/gone-houses.json')
PLAN='outline of the town plan of 1934, 1:1000 (J. Baptista Lopes), in the lines of M. R. Calmeiro (2015, vol. 2, PDF 95)'
ROWS={
 'plan34-13a':{'from':1899,'to':1955,'trust':'known','source':'the first Hotel Bragança, opened on 2.4.1899 and pulled down about 1955 (J. Leite, Restos de Colecção, 2019); '+PLAN,'floors':3,'kind':'house','outline':[[-540.01,-20.87],[-522.61,-1.4],[-513.35,-9.68],[-530.75,-29.15]]},
 'plan34-13b':{'from':1900,'to':1950,'trust':'restored','source':PLAN+': place 13b of dossiers/1934/gaps-1063. One storey and a blank wall to the garden, as the card delcampe-2663502986 has it; the years are guesses','floors':1,'kind':'house','outline':[[-509.5,-3.25],[-504.39,8.73],[-501.09,7.95],[-519.5,-33.75],[-530.75,-29.15],[-520.45,-17.63],[-516.6,-19.3],[-512.84,-10.03]],'front':{'bays':4,'ground':'--d-','rows':[],'wall':'white','from':1900,'whole':True}},
}
if __name__=='__main__':
    raw=open(G,encoding='utf-8',newline='').read(); nl='\r\n' if '\r\n' in raw else '\n'; rows=raw.split(nl); n=0
    for id_,new in ROWS.items():
        at=[i for i,r in enumerate(rows) if r.startswith('{"id":"'+id_+'"')]; assert len(at)==1,id_
        tail=',' if rows[at[0]].rstrip().endswith(',') else ''; g={'id':id_,**new}
        if json.loads(rows[at[0]].rstrip().rstrip(','))!=g: rows[at[0]]=json.dumps(g,ensure_ascii=False,separators=(',',':'))+tail; n+=1
    if n: json.loads(nl.join(rows)); open(G,'w',encoding='utf-8',newline='').write(nl.join(rows))
    print('changed',n)
