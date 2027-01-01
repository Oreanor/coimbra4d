# Ticket 1174. Avenida Navarro between the station and the Astoria: years of three houses in data/outlines.json.gz and the hotel pulled down since in data/gone-houses.json. Run again, it changes nothing.
# Dossier: dossiers/year-1960/avenida-navarro-houses.md.          python -X utf8 navarro-years-1174.py
import gzip, json, os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../data/'); F=R+'outlines.json.gz'; G=R+'gone-houses.json'
# no: (from, to, likeliest, grade, a house stood here since, manner: the guessed year after which today's walls are drawn)
YEARS={
 587:(1961,1975,1965,'C',0,0), # seven storeys on the card delcampe-874482121 of the sixties: not later than that card, and not yet on the plan of 1960. About 1965 is a guess
 691:(1953,1953,1953,'A',1929,1795), # Cinema Tivoli: first hall opened 13.3.1929, pulled down, the present one opened in 1953 (J. Leite, Restos de Colecção, 2022)
 704:(2000,2004,2003,'B',1934,1950), # a bank on the place of the Coimbra Hotel, pulled down at the beginning of the 21st century (Silva 2018, pdf p. 71-72)
}
PLAN='town plan of 1960 (J. M. de Ascensão, 1:1000)'
# The house with the tower, plan60-587, has its outline in houses_1960.py.
GONE=[
 {'id':'coimbra-hotel','from':1935,'to':2003,'trust':'known','source':'Coimbra Hotel, opened in 1916, raised in the 1930s, pulled down at the beginning of the 21st century (Silva 2018, pdf p. 71-72); outline of the plan of 1934','floors':4,'kind':'house','outline':[[-446.5,121],[-431,133.8],[-418.2,123.8],[-426.6,110.3],[-427.2,110.6],[-428.1,108.8]]},
]
if __name__=='__main__':
    O=json.loads(gzip.open(F).read()); n=0
    for no,(a,b,y,grade,stood,manner) in YEARS.items():
        h,g=O['houses'][no],O['ages'][no]; was=(h[0],g[:3])
        if was!=(y,[a,b,grade]): h[0]=y; g[:3]=[a,b,grade]; n+=1; print(no,was,'->',y,g)
        if stood and O['stood'].get(str(no),[0])[0]!=stood: print('stood',O['stood'].get(str(no))); O['stood'][str(no)]=[stood,'photo' if stood==1929 else 'plan']; n+=1
        if manner and O.setdefault('manner',{}).get(str(no))!=manner: O['manner'][str(no)]=manner; n+=1
    if n:
        with open(F,'wb') as f: f.write(gzip.compress(json.dumps(O,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0))
    raw=open(G,encoding='utf-8',newline='').read(); nl='\r\n' if '\r\n' in raw else '\n'; rows=raw.split(nl); m=0
    for g in GONE:
        line=json.dumps(g,ensure_ascii=False,separators=(',',':'))
        at=[i for i,r in enumerate(rows) if json.dumps(g['id']) in r.replace(' ','')[:90] and '"id"' in r]
        if at:
            tail=',' if rows[at[0]].rstrip().endswith(',') else ''
            if json.loads(rows[at[0]].rstrip().rstrip(','))!=g: rows[at[0]]=line+tail; m+=1
        else:
            last=max(i for i,r in enumerate(rows) if r.startswith('{')); rows[last]+=','; rows.insert(last+1,line); m+=1
    if m: json.loads(nl.join(rows)); open(G,'w',encoding='utf-8',newline='').write(nl.join(rows))
    print('changed',n,m)
