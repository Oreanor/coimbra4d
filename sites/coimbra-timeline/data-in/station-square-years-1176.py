# Ticket 1176. The square of the Estação Nova: years of five houses in data/outlines.json.gz, and the one outline of the plan of 1960 that is four of them taken out of its list. Run again, it changes nothing.
# Dossier: dossiers/year-1960/station-square-houses.md.          python -X utf8 station-square-years-1176.py
import gzip, json, os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../data/'); F=R+'outlines.json.gz'; P=R+'plan-1960.json'
YEARS={
 254:(1957,1957,1957,'A'),  # Hotel Bragança: the first one of 1899 was pulled down about 1955, this one opened in 1957 (J. Leite, Restos de Colecção, 2019)
 2449:(1946,1954,1950,'B'), # the Auto Garagem: on the card delcampe-2663502986 with the trolleybus, whose hotel is still the first one
 3007:(1946,1954,1950,'B'), # the tall white house behind it on the same card
 1120:(1946,1960,1958,'C'), # its ground is built over on the plan of 1960
 3537:(1919,1934,1928,'C'), # the corner house with the pierced balconies is at the right edge of the same card, so it is older than 1956, the year guessed before; its outline is on the plan of 1934 and its manner is of the twenties
}
UNION=[2,-5084,-382] # the head of the outline that runs round all four
if __name__=='__main__':
    O=json.loads(gzip.open(F).read()); n=0
    for no,(a,b,y,grade) in YEARS.items():
        h,g=O['houses'][no],O['ages'][no]; was=(h[0],g[:3])
        if was!=(y,[a,b,grade]): h[0]=y; g[:3]=[a,b,grade]; n+=1; print(no,was,'->',y,g)
    if n:
        with open(F,'wb') as f: f.write(gzip.compress(json.dumps(O,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0))
    raw=open(P,encoding='utf-8',newline='').read(); D=json.loads(raw); i=[k for k,r in enumerate(D['drawn']) if r[:3]==UNION]; assert len(i)==1; m=0
    if i[0] not in D['walls']:
        old=json.dumps(D['walls'],separators=(',',':')); new=json.dumps(sorted(D['walls']+i),separators=(',',':'))
        k=raw.index('"walls"'); a=raw.index('[',k); b=raw.index(']',a)+1; assert json.loads(raw[a:b])==D['walls']; raw=raw[:a]+new+raw[b:]; json.loads(raw); open(P,'w',encoding='utf-8',newline='').write(raw); m=1
    print('changed',n,m)
