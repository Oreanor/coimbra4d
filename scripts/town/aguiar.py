"""Joaquim António de Aguiar. Millimetres from the sole, facing +Z.

Run python scripts/town/aguiar.py with numpy and fast-simplification 0.2.0.
The source views and uncertainties are in dossiers/aguiar-celas.md.
"""
from importlib import import_module
from pathlib import Path
import numpy as np

# Use the lion's distance field, surface extraction and mesh codec unchanged.
sculpt = import_module("camoes-lion")
oval, cord, section = sculpt.oval, sculpt.cord, sculpt.section


def coat():
    # The two open flaps hang clear of the legs. Radius varies with the
    # angle around the back, with longer, deeper folds below the waist.
    x, y, z = np.ix_(*sculpt.coord)
    for i, h in enumerate(y.ravel()):
        if h < 450 or h > 2000:
            continue
        xz = x[:, 0], z[0]
        flare = np.clip((1420-h)/800, 0, 1)
        w = np.interp(h, [650,1150,1440,1750,1830,1930], [473,355,263,302,268,129])
        d = np.interp(h, [650,1250,1430,1770,1930], [348,247,216,224,153])
        a = np.arctan2((xz[0]+12)/w, -(xz[1]+24+flare*48)/d)
        r = (np.hypot((xz[0]+12)/w, (xz[1]+24+flare*48)/d)-1)*d
        r += (5+flare*21)*(np.sin(11*a+.002*h)+.55*np.sin(17*a-.001*h))
        hem = 616+64*(1-np.cos(a))+flare*14*np.cos(11*a)
        opening = 2.52 - .21*flare + .07*np.sin(h*.007)
        profile = np.maximum.reduce([abs(r)-26, hem-h, (abs(a)-opening)*d])
        field = sculpt.field[:, i, :]
        np.minimum(field, np.maximum(profile, h-1900+80*abs(a)), out=field)


def body():
    sculpt.reset([-990,-70,-570], [880,2080,715], 7)
    # The right boot points out and forward, the weight is on the other leg.
    for side in (-1, 1):
        x, z = (-270,115) if side < 0 else (134,-57)
        for dy, depth, width, height in [(14,69,96,23),(52,75,92,54),(85,27,83,79)]:
            oval([x+side*depth*.53,dy,z+depth], [width,height,189-depth*.28], 15,
                 axes=np.array([[.923,0,-side*.385],[0,1,0],[side*.385,0,.923]]))
        section([(78,x,z,95,118),(128,x,z,109,136),(178,x-8,z-8,100,124),
                 (250,x+6,z,109,130),(428,.82*x,z+5,117,133),
                 (580,.73*x,z+21,115,141),(710,.67*x,z+26,125,155),
                 (997,side*129,z*.32,140,165),(1230,side*102,0,139,172)],1,21)
        cord([(x-73,219,z+72,9),(x-34,185,z+116,24),(x+40,136,z+110,12)],10)
        cord([(x-50,303,z+98,6),(x+22,260,z+115,18),(x+78,246,z+74,9)],9)
    section([(934,0,0,147,129),(1120,0,0,250,184),(1340,-8,0,236,191),
             (1490,-12,0,220,192),(1670,-13,0,267,197),(1780,-17,-8,294,179),
             (1830,-18,-15,241,160),(1915,-20,0,115,116),(2010,-26,4,91,92)],1,30)
    coat()
    # Sleeves, the right arm extended, the other foreshortened in the frontal view.
    cord([(-217,1737,-8,116),(-299,1698,6,104),(-364,1471,35,100),
          (-431,1321,65,90),(-513,1243,122,89),(-672,1160,202,72)],23)
    cord([(196,1732,0,112),(273,1692,-2,109),(331,1530,18,98),
          (386,1386,105,101),(419,1386,206,97),(454,1451,361,85)],22)
    for s in (-1,1):
        # Turned collar, broad notched lapels, narrowing into the skirt.
        cord([(-18,1830,-130,59),(s*111-14,1880,-20,67),(s*190-18,1814,115,62),
              (s*245-18,1711,147,49),(s*189-18,1646,160,29)],14)
        cord([(s*230-16,1679,142,32),(s*195-13,1609,167,42),
              (s*160-9,1480,178,28),(s*157-8,1340,177,12)],11)
        cord([(s*101-14,1809,146,24),(s*70-14,1710,190,20),
              (-12,1631,203,14)],8)
        for i in range(5):
            y = 1615-i*54
            cord([(-8, y,188,12),(s*77-6,y+9,182,14),(s*149-7,y-i*5,145,7)],6)
        oval((s*56-10,1849,159),(55,32,31),6,axes=sculpt.roll(s*.28))
    oval((-10,1843,181),(27,27,21),8)
    for a,b in [((-630,1183,181),(-681,1157,207)), ((443,1435,332),(458,1454,374))]:
        cord([(*a,82),(*b,88)],4)
    # Front creases and slack cloth above each boot. Cut last to keep the
    # joins between body and sleeves from filling these shallow channels.
    for s in (-1,1):
        x, z = (-270,115) if s < 0 else (134,-57)
        cord([(x-68,211,z+96,7),(x-28,186,z+125,18),(x+50,154,z+123,10)],6,True)
        cord([(x-70,316,z+95,9),(x+8,279,z+139,19),(x+84,230,z+79,8)],4,True)
        cord([(.92*x,295,z+119,7),(.81*x,422,z+133,13),(.67*x,710,z+177,8),
              (s*119,990,z*.32+161,11)],6)
        cord([(s*81,1346,184,9),(s*109,1226,163,14),(s*123,1080,156,6)],5,True)
        cord([(s*48,1350,185,10),(s*82,1211,173,12),(s*96,1063,163,7)],4)
        # Bow tie and shirt collar rise behind the lapels.
        cord([(-23,1896,-101,44),(s*99-17,1925,27,43),(s*68-14,1929,102,34),
              (s*45-13,1857,156,34)],6)
        oval((s*61-8,1855,186),(47,37,18),4,axes=sculpt.roll(s*.25))
        oval((s*63-8,1858,203),(31,12,8),3,True,axes=sculpt.roll(s*.25))
        cord([(s*188-15,1823,156,7),(s*209-13,1716,200,12),(s*174-13,1647,179,8),
              (s*147-8,1521,193,10),(s*132-7,1378,175,5)],4,True)
        cord([(s*74-15,1756,184,7),(s*52-14,1685,211,8),(-12,1631,213,3)],3,True)
    for i in range(5):
        y=1602-i*54
        cord([(-140,y-10,149,7),(-62,y+2,193,10),(0,y-6,205,8),(80,y+2,185,8),
              (119,y-9,173,5)],3,True)
    cord([(-10,1356,187,13),(-8,1254,192,14),(0,1110,184,12),(0,976,143,6)],5,True)
    for i in range(3):
        cord([(-475+i*21,1236+i*45,136,6),(-413+i*19,1290+i*40,160-i*10,12),
              (-361+i*15,1357+i*44,109,8)],4,True)
    return sculpt.reduce_skin(16000)


def head():
    # Model in the face's own plane, then turn it towards the paper.
    sculpt.reset([-195,-55,-190],[195,396,212],2.2)
    section([(0,0,23,61,83),(43,0,33,83,85),(99,0,14,103,114),
             (158,0,4,111,123),(215,0,-1,112,127),(265,0,-8,102,111),
             (308,0,-10,66,74),(323,0,-10,27,29),(325,0,-10,6,6)],1,8)
    oval([0,31,104],[50,32,33],13)
    oval([0,83,111],[64,39,26],15)
    for s in (-1,1):
        oval([s*69,126,82],[40,36,32],15)
        # Recessed eyes, raised rims of the lids and arched brows.
        oval([s*49,168,113],[44,26,27],9,True)
        oval([s*46,163,96],[28,14,16],5)
        for k in (-1,1):
            cord([(s*17,161,111,3),(s*33,164+k*8,113,4),(s*53,165+k*9,109,4),
                  (s*72,164,92,3)],3)
        cord([(s*6,181,119,10),(s*35,193,119,12),(s*58,194,108,11),(s*88,183,83,6)],6)
        oval([s*109,143,-8],[25,44,28],8)
        oval([s*126,148,-1],[12,30,17],5,True)
        cord([(s*128,137,-9,4),(s*122,154,4,6),(s*119,162,-7,4)],3)
        # Bald crown with swept hair behind the ears and side whiskers.
        for j in range(6):
            cord([(s*(80+j*4),274-j*11,-35+j*13,10),(s*110,243-j*8,-71+j*18,16),
                  (s*(90+j*5),192-j*6,-99+j*13,21),(s*(71+j*6),124-j*5,-105+j*9,16),
                  (s*85,74-j*3,-68+j*7,9)],6)
        cord([(s*105,207,36,15),(s*105,151,35,20),(s*93,102,60,14),(s*81,82,73,4)],6)
        cord([(s*25,106,131,3),(s*43,87,122,5),(s*53,60,116,2)],4,True)
    cord([(0,180,118,15),(0,146,133,18),(0,116,154,20),(0,106,148,15)],7)
    for s in (-1,1):
        oval([s*19,110,137],[16,12,16],4)
        oval([s*17,103,148],[8,6,7],2,True)
        cord([(0,77,136,6),(s*12,79,137,6),(s*37,71,125,3)],4)
    oval([0,64,134],[30,7,7],3)
    cord([(-39,69,125,3),(0,72,142,4),(39,69,125,3)],2,True)
    v,f = sculpt.reduce_skin(7000)
    c,s = np.cos(.36),np.sin(.36)
    return v@np.array([[c,0,-s],[0,1,0],[s,0,c]]) + [-29,1975,30], f


def hand(right):
    sculpt.reset([-130,-135,-135],[135,135,138],2.5)
    oval((0,0,0),(65,59,48),9)
    for j in range(4):
        y = 34-24*j
        cord([(-20,y,-12,18),(-63+j*3,y-7,5,16),(-70+j*4,y-8,36,13),
              (-41+j*4,y-8,55,11)],4)
    cord([(39,15,12,24),(10,46,36,21),(-29,46,48,17),(-53,30,45,11)],6)
    v,f = sculpt.reduce_skin(1390)
    if right:
        return v+[-765,1135,239],f
    return v*[-1,1,1]+[475,1508,445],f[:,::-1]


def cast():
    core = sculpt.join([body(),head(),hand(True),hand(False)])
    for limit in [None,1500,245]:
        v,f = core if limit is None else sculpt.reduce_mesh(*core,limit)
        # Trim the soles where they meet the bronze footplate.
        v[:,1] = np.maximum(v[:,1],0)
        assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768
        print(len(v),len(f))
        yield sculpt.pack(v,f)


if __name__ == '__main__':
    header = '// Generated by scripts/town/aguiar.py. Near, mid, far.\nexport const aguiarCast = [\n'
    data = ''.join("  '"+part+"',\n" for part in cast())
    Path('lib/town/monuments/aguiarCast.ts').write_text(header+data+'] as const;\n', encoding='utf8')
