"""Sample public DGT orthophotos on the same grid as the municipal survey.
10 cm is the resampling step, not the native resolution of these sources.
"""
import argparse
import json
import math
from pathlib import Path
import subprocess
from PIL import Image

ROOT=Path(__file__).resolve().parents[3]/'node_modules/.cache/coimbra-lidar/cmc'


def request(year,x,z):
    r=6378137
    lat=math.radians(40.2091)
    cx=r*math.radians(-8.4257)
    cy=r*math.log(math.tan(math.pi/4+lat/2))
    k=math.cos(lat)*40075016.7/(2*math.pi*r)
    box=','.join(f'{v:.5f}' for v in (cx+(x-24)/k,cy-(z+224)/k,cx+(x+224)/k,cy-(z-24)/k))
    if year=='2025':
        crs='http://www.opengis.net/def/crs/EPSG/0/3857'
        return ('https://ogcapi.dgterritorio.gov.pt/collections/ortos2025-rgb/map?f=png'
                f'&bbox={box}&bbox-crs={crs}&crs={crs}&width=1240&height=1240')
    return ('https://cartografia.dgterritorio.gov.pt/ortos2018/service?service=WMS'
            '&request=GetMap&version=1.3.0&layers=Ortos2018-RGB&styles=&crs=EPSG:3857'
            f'&bbox={box}&width=1240&height=1240&format=image/png')


def fetch(year,x,z):
    folder=ROOT/year
    folder.mkdir(exist_ok=True)
    file=folder/f'{x}_{z}.rgb'
    if file.exists():
        return
    tmp=file.with_suffix('.part')
    subprocess.run(['curl','-fsS','--retry','2','--max-time','90','--max-filesize','32000000',
                    request(year,x,z),'-o',str(tmp)],check=True)
    with Image.open(tmp) as img:
        if img.size!=(1240,1240) or img.format!='PNG':
            raise ValueError('Check response')
        rgb=img.convert('RGB').resize((2480,2480),Image.Resampling.BILINEAR)
        if max(b-a for a,b in rgb.getextrema())<32:
            raise ValueError('No data')
        file.write_bytes(rgb.tobytes())
    tmp.unlink()
    print(year,x,z,flush=True)


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('years',nargs='+',choices=['2018','2025'])
    cli.add_argument('--centre',action='store_true')
    args=cli.parse_args()
    cells=json.loads((ROOT/'centre.json').read_text())['cells'] if args.centre else [(-800,-400)]
    for year in args.years:
        for cell in cells:
            fetch(year,*cell)
