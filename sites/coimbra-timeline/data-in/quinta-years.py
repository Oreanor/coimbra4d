# Years of three farmhouses outside the town that were found on the plan of 1934 (ticket 1121). Writes `built` and `ages` in data/outlines.json.gz; run again, it changes nothing.
# A house is found by its middle in metres, not by its number alone: if the list has been made anew, nothing is written.
# Sources and doubts: dossiers/places-1121.md.          python -X utf8 quinta-years.py [outlines.json.gz]
import gzip, json, os, sys
F=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../data/outlines.json.gz')
# no: (x, z, from, to, grade, likeliest year). Grade E: dated by its looks; B: the plan has it by then
HOUSES={
 12395:(372.0,1762.5,1601,1700,'E',1650), # Quinta das Varandas, seed 514840673. Mascarenhas de Lemos 1996: 17th century, no paper named. Which wing is the old one is not known; the largest is taken
 799:(1279.5,-838.0,1501,1700,'E',1600),  # Quinta de Voimarães, seed 817507441. The same: a manor grown from a building of the 16th-17th century
 866:(1299.2,-476.7,None,1934,'B',1904),  # Quinta dos Sardões, seed 1785115749. No source dates it. The plan of 1934 has it, so not later; the farm is named in 1866. 1904 stays a guess
}
if __name__=='__main__':
    raw=gzip.open(F,'rb').read(); O=json.loads(raw); n=0
    for no,(x,z,a,b,g,y) in HOUSES.items():
        h,age=O['houses'][no],O['ages'][no]; f=h[3:]; k=len(f)//2; m=(sum(f[0::2])/k/10,sum(f[1::2])/k/10)
        if abs(m[0]-x)>1 or abs(m[1]-z)>1: sys.exit(f'{no} is another house now: {m}')
        was=(h[0],age[:3])
        if was!=(y,[a,b,g]): h[0]=y; age[:3]=[a,b,g]; n+=1; print(no,was,'->',y,age)
    if n:
        out=json.dumps(O,ensure_ascii=False,separators=(',',':')).encode()
        with open(F,'wb') as f: f.write(gzip.compress(out,9,mtime=0))
    print('changed',n,'bytes',len(raw))
