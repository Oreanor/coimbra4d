"""Fonte da Nogueira, Coimbra. Run from the root with numpy and fast-simplification 0.2.0.

Coordinates in mm above the upper landing, +Z out from the wall. The two
heads are removable. See dossiers/triton.md for the two states of the stone.
"""
from importlib import import_module
from pathlib import Path
import numpy as np

s = import_module("camoes-lion")
cord, oval, section = s.cord, s.oval, s.section


def triton():
    # The right forearm crosses the high snout. The left arm extends
    # almost to the waist. Only the fingertips curl back over the lips.
    s.reset([-394,477,211],[417,1450,1218],3.05)
    section([(540,117,512,78,79),(675,96,526,160,148),
             (802,57,554,159,146),(914,35,553,145,131),
             (1026,24,576,165,146),(1158,17,605,196,154),
             (1240,22,604,217,155),(1303,13,599,180,118),
             (1335,12,615,84,78)],1,21)
    for k in (-1,1):
        oval((k*93+17,1181,735),(98,64,39),23,axes=s.roll(-k*.1))
        oval((k*109+11,1165,767),(9,9,7),4)
        cord([(16,1257,750,7),(k*79+20,1284,730,12),(k*169+19,1281,680,8)],8)
        oval((k*52+26,1050,698),(56,83,21),25)
    oval((22,1317,696),(81,56,81),16)
    oval((24,1362,735),(80,38,77),5,True)
    # Right deltoid and outside of the elbow silhouette against the rock.
    cord([(-123,1236,612,94),(-180,1227,666,84),(-220,1180,736,69),
          (-274,1129,838,56),(-191,1141,922,55),(-42,1106,1024,36)],18)
    oval((-204,1191,759),(57,74,55),13,axes=s.roll(-.48))
    cord([(-269,1131,862,48),(-188,1144,938,49),(-47,1106,1021,34)],15)
    oval((-5,1090,1049),(65,38,45),12,axes=s.roll(-.20))
    for j in range(4):
        x=46-24*j
        cord([(x,1094,1064,15),(x+9,1084+j*3,1092,14),(x+14,1050+j*3,1111,12),
              (x+9,1020+j*2,1107,10)],2)
    cord([(36,1081,1039,21),(69,1063,1014,17),(83,1031,1001,13)],4)
    # The other thumb braces the far side of the lower jaw. The palm
    # turns up underneath and the four knuckles trace the chin.
    cord([(160,1227,591,90),(217,1189,629,81),(239,1089,684,65),
          (252,944,743,57),(238,866,837,59),(161,742,1004,39)],18)
    oval((236,1099,697),(60,110,65),20,axes=s.roll(.14))
    oval((227,869,854),(53,83,63),21,axes=s.roll(-.54))
    oval((125,720,1047),(66,38,46),9,axes=s.roll(.19))
    for j in range(4):
        x=165-23*j
        cord([(x,722,1052,14),(x-4,729,1086,13),(x-13,749,1101,12),
              (x-16,772+j*2,1092,10)],2)
    cord([(156,738,1027,18),(174,771,1014,16),(152,802,1017,12)],4)
    return s.reduce_skin(10200)


def beard():
    # Local portrait before pitching the face down to the outlet.
    s.reset([-157,-85,-147],[157,330,210],1.9)
    section([(26,0,32,49,60),(79,0,23,71,77),(128,0,9,83,91),
             (198,0,3,95,101),(234,0,0,93,97),(272,0,-6,72,76),
             (294,0,-10,42,46),(303,0,-10,6,9)],1,7)
    oval((0,47,85),(74,75,47),9)
    for k in (-1,1):
        oval((k*50,115,72),(35,37,26),10)
        oval((k*37,151,95),(35,19,27),6,True)
        oval((k*36,147,79),(23,11,15),4)
        for side in (-1,1):
            cord([(k*14,146,97,3),(k*34,147+side*6,95,3),(k*58,152,82,2)],2)
        cord([(k*6,161,103,11),(k*25,166,103,12),(k*49,176,91,10),
              (k*78,176,62,7)],5)
        cord([(k*7,176,104,4),(k*11,187,101,4),(k*8,203,104,2)],2,True)
        oval((k*91,130,-2),(20,38,24),6)
        oval((k*103,134,6),(13,24,17),4,True)
        # Receding hair, a short forelock, and a curl above each ear.
        for j in range(4):
            cord([(k*(42+9*j),263-8*j,66-j*7,8),(k*(80+3*j),228-8*j,50-j*11,13),
                  (k*92,207-6*j,21-j*12,12),(k*82,189-7*j,52-j*7,10),
                  (k*73,207-9*j,61-j*6,6)],5)
        # Locks swept down towards the two points of the beard.
        for j in range(5):
            x=9+j*14
            cord([(k*x,91+j*7,94-j*3,14),(k*(x+5),64+j*3,122-j*6,13),
                  (k*(x-3),28+j*4,135-j*5,12),(k*(x-10),4+j*4,126-j*4,12),
                  (k*(x+3),-32+j*5,110-j*5,8)],5)
            cord([(k*(x+4),60,134-j*6,3),(k*x,28,147-j*5,4),
                  (k*(x-9),5,139-j*4,3)],2,True)
        cord([(k*17,116,112,4),(k*40,98,105,6),(k*52,83,91,3)],3,True)
        oval((k*14,111,113),(14,10,13),5)
        cord([(k*3,95,116,10),(k*21,92,124,11),(k*45,79,115,11),
              (k*58,81,104,5)],3)
    cord([(0,166,98,12),(0,128,112,14),(0,112,129,15)],6)
    cord([(-37,77,122,4),(0,78,132,5),(37,77,122,4)],3,True)
    cord([(-28,257,65,10),(0,237,91,15),(8,217,105,11),(-4,206,106,5)],4)
    for y in (190,204):
        cord([(-52,y,88,2),(0,y-3,105,4),(52,y,88,2)],2,True)
    v,f=s.reduce_skin(6700)
    a=.49
    tilt=np.array([[1,0,0],[0,np.cos(a),np.sin(a)],[0,-np.sin(a),np.cos(a)]])
    b=.21
    turn=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]])
    return v@tilt@turn@s.roll(-.09)+[20,1236,730],f


def carve(points, radius):
    """Follow a chisel stroke in elevation over the actual curved surface."""
    path=np.array(points)
    steps=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]
    line=s.cubic(np.column_stack((steps,path)),np.linspace(0,steps[-1],1+int(steps[-1]/9)))
    stroke=[]
    for x,y in line:
        i,j=np.rint((np.array([x,y])-s.origin[:2])/s.step).astype(int)
        col=s.field[i,j]
        inside=np.flatnonzero(col<0)
        if not len(inside):
            if len(stroke)>1:
                cord(stroke,3,True)
            stroke=[]
            continue
        k=inside[-1]
        z=s.coord[2][k]-s.step*col[k]/(col[k+1]-col[k])
        stroke.append((x,y,z+1,radius))
    if len(stroke)>1:
        cord(stroke,3,True)


def scales(nodes, lo, hi, rows, columns, width, length, arc=1.28):
    """Overlapping scales. Their free edges point towards the fluke."""
    p=s.cubic([(j,*a) for j,a in enumerate(nodes)],np.linspace(lo,hi,rows))
    for j,(x,y,z,r) in enumerate(p):
        axis=s.unit(p[min(j+1,len(p)-1),:3]-p[max(j-1,0),:3])
        across=s.unit(np.cross(axis,[0,0,1]))
        normal=np.cross(across,axis)
        for a in np.linspace(-arc,arc,columns)+(j%2-.5)*arc/(columns-1):
            n=np.cos(a)*normal+np.sin(a)*across
            pos=np.array([x,y,z])+n*(r-1)
            axes=np.array([axis*.954+n*.30,np.cross(n,axis),n*.954-axis*.30])
            oval(pos,(r*length+6,r*width+2,14),3,axes=axes)


def dolphin():
    # The scaly body at the viewer's left meets the big head BELOW
    # the crossing forearm. Its tip folds back across the fin.
    s.reset([-862,370,274],[260,1360,1207],3.03)
    # On the left of the 2015 view the scaled section turns back before
    # a small, off-centre fluted blade. Its silhouette is not a straight V.
    spine=[(-223,783,824,140),(-299,705,764,161),(-392,654,704,158),
           (-488,640,665,132),(-565,675,622,111),(-609,737,596,90),
           (-612,819,573,77),(-568,899,584,66),(-522,956,603,58),
           (-513,1014,606,52),(-538,1050,605,45),(-581,1059,596,39),
           (-610,1039,591,28),(-611,1015,589,14)]
    cord(spine,18)
    scales(spine,1.39,12.40,26,7,.241,.266)
    cord([(-527,943,565,45),(-496,1024,516,34),(-449,1075,486,28),
          (-441,1103,490,24)],8)
    section([(1053,-449,482,20,20),(1081,-440,491,31,27),
             (1124,-459,491,61,31),(1177,-467,484,76,28),
             (1216,-489,475,53,24),(1243,-489,468,29,17),
             (1268,-511,462,4,5)],1,8)
    # The outer lobe rolls in towards the water.
    cord([(-449,1081,493,23),(-498,1127,498,31),(-542,1152,481,26),
          (-564,1194,461,18),(-552,1216,458,10)],9)
    for j in range(5):
        carve([(-460+j*9,1089),(-517+j*29,1152),(-528+j*33,1187),
               (-515+j*21,1217-j*3)],6)
    # High domed forehead and a step down onto the short muzzle. The
    # worn cheek under the elbow is clearer than the end under the hand.
    oval((-246,817,858),(161,169,146),24,axes=s.roll(.48))
    oval((-217,926,881),(161,152,141),30,axes=s.roll(-.22))
    oval((-172,881,953),(107,110,80),20)
    oval((-205,795,974),(114,108,61),19,axes=s.roll(-.39))
    for j in range(3):
        carve([(-266-j*28,922-j*22),(-302-j*22,850-j*10),(-307-j*20,798-j*14),
               (-284-j*15,741-j*16),(-237-j*16,717-j*13)],8)
    for j in range(7):
        cord([(-286,715,946,15),(-326-j*8,687+j*7,943,16),
              (-359-j*16,606+j*15,906-j*5,12),(-385-j*17,568+j*17,877-j*4,7)],4)
    for j in range(1,6):
        carve([(-306-j*6,697+j*3),(-355-j*11,640+j*9),(-372-j*16,595+j*17)],7)
    # The upper lip rises into a blunt nose between the palm and thumb.
    # Keep a hollow below the forehead even in the frontal silhouette.
    section([(-191,880,929,94,90),(-136,903,959,80,91),(-91,921,974,62,81),
             (-56,939,989,56,83),(-22,966,1003,62,89),(20,990,1011,68,85),
             (53,991,1012,66,77),(85,990,1013,46,57),(97,988,1011,9,10)],0,12)
    oval((-40,942,1022),(70,54,63),18,axes=s.roll(.46))
    oval((43,995,1050),(62,59,49),11,axes=s.roll(-.11))
    section([(-225,738,886,64,69),(-154,735,918,72,83),(-83,720,945,67,93),
             (-9,710,984,52,84),(63,725,1013,46,74),(117,754,1041,41,46),
             (147,773,1039,11,22)],0,17)
    # Deep undercut between the lips. The stream leaves a recessed
    # palate, not a circular bore in the front of a solid muzzle.
    oval((48,868,1023),(206,106,178),9,True,axes=s.roll(.20))
    # Tuck the upper lip into the cheek all the way to the hinge.
    cord([(-140,849,993,32),(-109,885,1010,38),(-73,913,1028,34),
          (-46,936,1044,30),(-12,958,1053,34)],13)
    cord([(-133,837,1003,23),(-100,875,1038,22),(-65,907,1058,23),
          (-19,939,1074,21),(25,950,1078,23),(68,953,1069,21),(88,971,1056,17)],8)
    oval((7,969,1067),(58,43,33),10,axes=s.roll(.25))
    cord([(-142,841,996,18),(-121,801,996,20),(-50,768,1018,20),
          (22,755,1057,17),(80,768,1071,16),(124,782,1066,17)],8)
    cord([(-120,770,993,32),(-47,740,1010,31),(10,731,1038,26),(76,741,1057,22)],14)
    # A shallow, lidded eye under a swept brow. The iris is drilled
    # directly into the cheek instead of standing proud of its socket.
    cord([(-266,899,1001,12),(-211,927,1013,21),(-156,932,1020,22),
          (-117,918,1027,18),(-95,899,1038,10)],10)
    oval((-162,870,1033),(53,44,36),9,True,axes=s.roll(.12))
    oval((-161,870,1009),(32,28,28),5)
    oval((-147,877,1034),(13,15,12),2,True)
    cord([(-221,868,1023,8),(-192,892,1030,11),(-162,901,1032,11),
          (-136,896,1032,10),(-116,879,1028,7)],6)
    cord([(-210,862,1024,7),(-182,840,1030,9),(-151,839,1033,8),
          (-131,851,1028,7),(-115,868,1027,5)],4)
    carve([(-222,878),(-190,907),(-150,909),(-118,889)],5)
    carve([(-209,840),(-188,820),(-157,814),(-133,826)],6)
    carve([(-92,889),(-56,916),(-23,940),(5,952),(44,959),(84,969)],6)
    # Scoop the near nostril into the turned-up end rather than outlining it.
    oval((62,992,1093),(23,16,24),4,True,axes=s.roll(.35))
    cord([(33,988,1094,6),(40,1005,1093,8),(61,1013,1088,9),
          (79,1008,1081,7),(88,996,1070,6)],4)
    return s.reduce_skin(24800)


def crest(points, start, stop, rows):
    """Follow a curved, scale-covered crest, including its rolled edge."""
    path=[(i,*p) for i,p in enumerate(points)]
    line=s.cubic(path,np.linspace(0,len(path)-1,4*len(path)))
    cord(line,7)
    scales(points,start,stop,rows,5,.236,.275,.84)
    # Three raised mouldings edge the smooth side of the fin. Keep a
    # channel between them and the last row of scales as the lip rolls.
    for j in range(3):
        angle=.56+.25*j
        edge=[]
        begin,end=start-.31+.15*j,stop+.4-j*.08
        for u in np.linspace(begin,end,55):
            low,mid,high=s.cubic(path,np.array([u-.012,u,u+.012]))
            tangent=s.unit(high[:3]-low[:3])
            across=s.unit(np.cross(tangent,[0,0,1]))
            normal=np.cross(across,tangent)
            relief=min(1.,u-begin,(end-u)*2)
            p=mid[:3]+(mid[3]-10+relief*20)*(across*np.sin(angle)+normal*np.cos(angle))
            edge.append((*p,6+mid[3]*.04))
        cord(edge,4)


def finials():
    """Trace the two different tips above the tail in the Abrantes view.

    (u,v) are pixels in the right-hand crop of sereio.jpg, starting at
    (370,0). Fit the elevation to the two crests. Depth and the backs of
    the folds are estimates, in mm like the rest of the cast.
    """
    def x(u):
        return 230+1.37*u

    def y(v):
        return 1473-1.37*v

    def sweep(rows,blend=3,cut=False):
        path=[(i,x(u),y(v),z,r) for i,(u,v,z,r) in enumerate(rows)]
        cord(s.cubic(path,np.linspace(0,len(path)-1,4*len(path))),blend,cut)

    def blade(rows):
        section([(x(u),y(v),z,1.37*h,d) for u,v,z,h,d in rows],0,6)

    # Against the arm, a short, thin neck flares at the root. The inner
    # leaf has a broad lower volute and a smaller oblique fold on its right.
    sweep([(164,256,445,49),(171,214,439,33),(160,187,445,15),
           (146,154,458,9),(135,121,473,10),(122,94,484,16)],6)
    blade([(25,42,483,3,4),(32,49,486,19,14),(46,58,490,30,18),
           (62,67,492,45,21),(79,74,493,50,24),(95,73,491,47,24),
           (112,69,485,32,18),(128,72,482,29,17),(143,77,481,26,14),
           (154,81,481,11,8),(157,83,481,2,3)])
    sweep([(41,74,500,6),(70,86,511,9),(94,107,514,10),(89,121,511,9),
           (70,114,506,8),(61,103,503,7)],4)
    sweep([(34,61,496,6),(63,70,512,9),(94,88,516,9),(110,111,510,9),
           (103,129,501,10),(82,135,492,9),(61,117,489,6)],4)
    sweep([(27,43,487,5),(49,48,506,9),(88,68,515,9),(119,102,501,8)],4)
    sweep([(46,28,484,6),(77,45,510,9),(101,65,511,9),(132,96,497,8),
           (149,101,489,8),(154,83,484,7),(143,57,482,7),(122,48,487,7)],4)
    sweep([(74,22,491,7),(98,39,506,9),(124,64,501,8),(138,83,497,7)],3)
    # Incise the grooves back into the ridges, leaving the rim proud.
    sweep([(34,54,503,6),(66,61,516,7),(96,80,520,7),(113,105,512,6)],2,True)
    sweep([(50,39,501,6),(72,48,513,6),(99,68,518,7),(132,104,499,6)],2,True)
    sweep([(60,91,508,6),(82,102,519,7),(97,117,514,7),(85,126,508,6)],2,True)
    oval((x(140),y(76),497),(9,17,19),3,True,axes=s.roll(.55))

    # The outer stem has a long convex edge visible against the rock.
    # It comes forward into the low wave. Keep the swept face shallow.
    section([(y(v),x(u),z,w,d) for u,v,z,w,d in [
        (271,379,574,45,42),(290,325,537,27,42),(308,282,499,24,36),
        (314,241,473,22,31),(307,201,465,20,27),(288,164,463,17,23),
        (272,142,463,18,19),(265,126,463,9,10)]],1,7)
    sweep([(281,153,480,7),(304,193,488,8),(319,232,497,8),
           (316,269,513,7),(294,314,553,8),(286,340,577,9)],4)
    # The second leaf is ragged at the top. Only the outside edge
    # returns on itself, with one tall, narrow recess by the stem.
    blade([(183,39,476,2,3),(204,53,474,16,15),(220,68,470,27,19),
           (243,85,467,38,23),(260,105,465,38,24),(279,121,463,30,21),
           (296,128,461,25,18),(310,119,462,29,13),(318,119,462,5,4)])
    sweep([(181,38,472,5),(204,52,488,9),(230,73,491,10),(244,99,495,10),
           (275,134,487,8),(289,152,467,6)],5)
    sweep([(200,39,472,6),(219,49,488,8),(245,74,495,10),
           (259,103,495,10),(280,126,486,7)],4)
    sweep([(220,42,469,8),(244,54,484,12),(260,82,488,9),(276,109,484,7)],4)
    sweep([(271,84,465,7),(281,104,479,9),(291,139,480,9),
           (306,150,470,9),(316,137,467,8),(313,107,470,7),(307,91,465,4)],3)
    sweep([(205,46,493,6),(237,70,496,8),(257,106,499,7),(272,122,491,6)],2,True)
    sweep([(298,104,483,6),(300,122,474,9),(304,136,474,7)],3,True)


def clean_tail(mesh):
    # A deep cut along the rolled edge can leave tiny isolated facets.
    v,f=mesh
    group=np.arange(len(v))
    while True:
        labels=group[f]
        if (labels==labels[:,:1]).all():
            break
        np.minimum.at(group,f,labels.min(1)[:,None])
        group=group[group]
    keep=labels[:,0]==np.bincount(labels[:,0]).argmax()
    assert (~keep).sum()<10
    used,idx=np.unique(f[keep],return_inverse=True)
    return v[used],idx.reshape(-1,3).astype('i')


def triton_tail():
    # Two wave-like folds share a root at the hip. The farther crest
    # rolls toward the arm above the near one. The gap below each lip
    # stays open when seen across the bowl (sereio.jpg and P3300099).
    s.reset([-96,400,298],[781,1512,845],2.35)
    farther=[(130,724,498,131),(245,661,485,143),(342,672,463,111),
             (423,748,444,91),(466,858,439,77),(471,964,438,71),
             (459,1052,446,71),(414,1108,470,69),(365,1099,494,55),
             (336,1058,519,37),(344,1015,535,25),(366,1003,543,12)]
    crest(farther,1.55,10.03,18)
    finials()
    nearer=[(70,837,500,130),(143,735,528,163),(243,662,572,172),
            (350,622,612,150),(449,627,606,116),(539,693,600,92),
            (601,781,601,79),(619,872,604,74),(601,948,610,74),
            (550,990,628,70),(491,975,661,58),(461,946,682,42),
            (473,910,697,27),(499,902,702,12)]
    crest(nearer,3.10,12.0,19)
    # The leading edge descends from the lower hand and turns up at
    # the outer corner. Parallel grooves follow the margin of the fin.
    for j in range(3):
        carve([(258,631+j*17),(364,549+j*22),(476,575+j*20),
               (570,658+j*21),(636,765+j*18),(661,867+j*15)],8)
    return clean_tail(s.reduce_skin(30200))


def mantle():
    # In the upper niche the folded mantle crosses the dress diagonally.
    # Stand on its own socle. The dove is placed on the figure's left.
    s.reset([-338,-64,-325],[338,1150,348],4.3)
    section([(-12,0,0,195,141),(106,0,-12,163,138),(334,14,-24,160,119),
             (575,0,-4,126,104),(702,-6,4,125,94),(835,0,-4,163,108),
             (904,0,-6,153,95),(975,1,-1,65,57)],1,21)
    for k in (-1,1):
        cord([(k*44,989,-29,46),(k*127,874,-36,66),(k*179,718,-40,72),
              (k*186,615,20,60),(k*140,388,10,52),(k*167,158,-34,43)],16)
        cord([(k*123,847,12,56),(k*180,726,89,61),(k*65,753,152,42),
              (k*12,817,166,28)],14)
        cord([(k*12,815,169,22),(k*14,913,159,9)],7)
        cord([(k*69,960,49,12),(k*123,876,76,19),(k*147,753,118,22),
              (k*57,732,151,11)],8)
    for j in range(7):
        x=-138+j*46
        cord([(x*.66,470,96,19),(x*.87,202,119-abs(x)*.37,25),
              (x,64,146-abs(x)*.42,32),(x+18,7,161-abs(x)*.45,19)],8)
    # Drawn-up drapery bunching into the crook of the left elbow.
    for i in range(5):
        cord([(-155+i*16,578-i*119,37,17),(-83+i*20,597-i*107,101,28),
              (18+i*24,659-i*70,119,32),(118+i*12,721-i*39,95,21)],15)
    for i in range(4):
        cord([(-127+23*i,552-i*117,78,6),(-49+19*i,608-i*99,129,10),
              (49+18*i,655-i*61,143,10),(131+12*i,711-i*39,109,6)],5,True)
    cord([(124,726,141,33),(151,587,136,30),(165,397,128,26),(147,339,88,7)],10)
    oval((133,846,141),(57,29,25),7)
    oval((105,872,160),(22,18,18),4)
    for k in (-1,1):
        cord([(134,848,160,13),(151+k*26,877,157,24),(181+k*39,898,162,6)],6)
    return s.reduce_skin(6300)


def veil():
    s.reset([-196,-110,-218],[196,247,195],2.65)
    oval([0,72,5],[86,111,85],10)
    oval([0,11,45],[57,54,51],10)
    for k in (-1,1):
        oval([k*33,65,82],[26,13,16],3,True)
        cord([(k*12,63,86,3),(k*31,65,83,5),(k*49,66,73,3)],2)
        cord([(k*11,78,87,5),(k*37,84,81,6),(k*56,77,64,3)],3)
        cord([(0,166,49,29),(k*73,138,33,26),(k*90,40,9,36),
              (k*101,-44,-6,35),(k*131,-76,-57,16)],7)
        cord([(0,164,50,12),(k*56,147,72,18),(k*86,99,51,13),
              (k*94,18,48,14),(k*125,-58,11,7)],4)
    cord([(0,84,80,10),(0,39,103,10)],5)
    oval((0,14,92),(34,21,12),6)
    for k in (-1,1):
        oval((k*32,42,73),(26,21,15),9)
        oval((k*10,37,97),(9,7,9),3)
        cord([(0,21,103,4),(k*9,22,103,5),(k*25,19,96,3)],2)
    oval((0,12,101),(19,5,6),3)
    cord([(-25,18,96,3),(0,16,108,4),(25,18,96,3)],2,True)
    oval((0,48,-55),(113,137,68),10)
    v,f=s.reduce_skin(4010)
    return v@s.roll(.12)+[-9,982,24],f


def grotto():
    # Porous limestone, the two outcrops raking towards the outer corners
    # and a lower central arch. Keep the 1.5 m opening clear of both tails.
    s.reset([-1970,-340,-520],[1970,2800,1490],12)
    rng=np.random.default_rng(310)
    for k in (-1,1):
        cord([(k*1080,110,400,341),(k*1251,635,320,319),(k*1130,1192,291,311),
              (k*1164,1551,270,308),(k*1275,1780,173,212)],58)
        for j in range(5):
            for i in range(5):
                x=k*(894+i*130+rng.uniform(-33,33))
                h=220+j*327+rng.uniform(-100,100)
                d=729-j*63+rng.uniform(-71,73)
                cord([(x-k*81,h-181,d-210,126),(x,h,d,97),
                      (x+k*68,h+180,d+47,82),(x+k*132,h+258,d-64,45)],28)
                if i%2:
                    cord([(x,h-86,d-56,60),(x-k*36,h+92,d+105,38),
                          (x+k*28,h+251,d+140,18)],12)
        for j in range(9):
            x=k*(763+j*62)
            cord([(x,0,390,116),(x,238,615,138),(x+k*185,454,755,87)],31)
    for i in range(13):
        t=(i-6)/6
        x=t*909
        h=1881-371*t*t
        oval((x,h,250),(258,219,299),76,axes=s.roll(-t*.52))
        for j in range(3):
            a=x+rng.uniform(-61,61)
            b=h+rng.uniform(-101,186)
            cord([(a,b-155,320,147),(a-t*114,b,525,133),
                  (a-t*128,b+123,515,83)],36)
    # Pitted surface. The two wavelengths follow the bent stone ridges.
    x,z=np.ix_(s.coord[0],s.coord[2])
    for j,y in enumerate(s.coord[1]):
        patch=s.field[:,j,:]
        i,k=np.nonzero(abs(patch)<87)
        u,v=x[i,0],z[0,k]
        a=u-.53*y*np.sign(u)
        patch[i,k]+=18*np.sin(.043*a+.014*v)*np.sin(.031*v-.024*y)+19*np.sin(.021*u+.013*y+.022*v)
        patch[i,k]+=12*np.cos(.094*a+.03*v)*np.cos(.071*v+.044*y)
    return s.reduce_skin(19500)


def levels(mesh,medium,far):
    for limit in [None,medium,far]:
        v,f=mesh if limit is None else s.reduce_mesh(*mesh,limit)
        assert np.isfinite(v).all() and len(f) < 32768 and len(v) < 32768
        print(len(v),len(f),np.round(v.min(0)),np.round(v.max(0)))
        yield s.pack(v,f)


if __name__ == '__main__':
    data='// Generated by scripts/town/triton.py. Near, mid, far.\n'
    for name,piece,medium,far in [('triton',triton,670,125),('beard',beard,460,66),
                                  ('dolphin',dolphin,910,132),('tails',triton_tail,574,280),
                                  ('mantle',mantle,390,76),('veil',veil,175,46),
                                  ('grotto',grotto,1100,174)]:
        data+='export const '+name+' = [\n'
        data+=''.join("  '"+part+"',\n" for part in levels(piece(),medium,far))
        data+='] as const;\n'
    Path('lib/town/monuments/tritonCast.ts').write_text(data,encoding='utf8')
