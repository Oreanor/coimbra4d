# Ticket 1175. The house of the Hotel Jardim (no. 2721, Avenida Emídio Navarro 65) in data/outlines.json.gz. Run again, it changes nothing.
# 1955 is only the start_date of OpenStreetMap way 929415836, tagged "Hotel Jardim": a year of the hotel, as far as it goes. The house has the plot, the front line and 0.92 of the outline
# of the plan of 1934 (plan34-vector.json), the tiles and clay crests of about 1900, and the booking sites give 1902 for the building (no source named there, so grade B). Two storeys: the panorama of June 2026.
# Dossier: dossiers/year-1960/avenida-navarro-south.md.          python -X utf8 navarro-villas-1175.py
import gzip, json, os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../data/outlines.json.gz'); NO=2721
O=json.loads(gzip.open(F).read()); h,g=O['houses'][NO],O['ages'][NO]; was=json.dumps([h[:3],g,O['then'].get(str(NO))])
assert h[3:5]==[-988,4011], h
h[0],h[1]=1902,2; O['ages'][NO]=[1887,1934,'B',0,0]; O['then'].pop(str(NO),None)
if json.dumps([h[:3],O['ages'][NO],None])!=was:
    with open(F,'wb') as f: f.write(gzip.compress(json.dumps(O,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0))
    print(was,'->',h[:3],O['ages'][NO])
else: print('no change')
