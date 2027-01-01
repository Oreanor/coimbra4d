# Ticket 1144. Years of houses of the Alta after the town's own cards (library/coimbra/house-inventories/town, 2003-08), where the model had the house younger than the card (CARDS) or older (LATER, third stage).
# Writes `built`, `ages` and, where the survey of 1873-74 has a house on the ground, `since` and `stood` in data/outlines.json.gz; run again, it changes nothing.
# A card tells the century by the look of the house. It is an estimate, so the grade stays B and the year is the middle of the century. INE's years of works are kept.
# Dossier: dossiers/alta-years-1144/README.md.          python -X utf8 alta-years-1144.py [outlines.json.gz]
import gzip, json, os, sys
F=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../data/outlines.json.gz')
XVI,XVII,XVIII=(1501,1600,1550),(1601,1700,1650),(1701,1800,1750)
# no: (from, to, likeliest year). The oldest century of the card: that of the walls; the later ones are works on them.
CARDS={
 # these stand in every slice from 1570 on, only their year was wrong
 5452:XVII, 4929:XVII, 7571:XVII, 7439:XVII, 1598:XVI, 3400:XVI, 7312:XVII, 7577:XVIII, 5504:(1601,1800,1700), 5350:XVII, 7153:XVI, 6083:XVI, 7064:XVII, 6779:XVII, 5919:XVII,
 2758:XVI, 4239:XVII, 5396:XVII, 3720:XVII, 6796:XVI, 5231:XVI, 7201:XVII, 7033:XVIII, 6882:(1701,1791,1791), 4115:XVI, 4514:XVI, 4943:XVII, 3893:XVII, 6496:XVII,
 # these left a gap in the row
 6866:XVI, 7115:XVI, 7478:XVII, 4363:XVI, 1022:XVI, 1820:XVII, 5551:XVII,
}
# The survey of 1873-74 (Goullart) has a house on the ground, today's was made over later: the census puts 7037, 7054 and 7071 in 1919-34, and 4602 in 1981-90.
# The year of today's walls stays, the plot has its house from the survey on. 7071 stands between the other two and has no card here.
SURVEY=(7037,7071,7054,4602)
# Not touched: 6022 (Rua do Cabido 12-14, the card says 17th century). The plan of 1934 has a yard with a wall to the street on exactly this ground.
# Third stage: the card has the house younger than the model, which had only guessed. The year is the middle of what the card says; where it names only the century, of the century.
XIX,XX=(1801,1900,1850),(1901,2000,1950)
H1,H2=(1901,1950,1925),(1951,2000,1975)
Q1,Q2,Q3,Q4=(1901,1925,1913),(1926,1950,1938),(1951,1975,1963),(1976,2000,1988)
TURN=(1870,1910,1890) # the cards of Rua Corpo de Deus with the words `na viragem do Século XIX para o XX`
LATER={
 # Rua Corpo de Deus, Rua Guilherme Moreira
 4037:TURN, 3244:TURN, 4978:TURN, 5116:TURN, 5453:TURN, 7257:TURN, 6211:TURN, 6218:TURN, 4301:TURN, 6378:XIX,
 6273:XIX, # the card contradicts itself: `Séc. XIX`, and `built in the 60s`. Either way not of 1759
 7483:Q2, 6687:H2, 4523:H2, 6706:H1, 1558:H2, 3871:H2, 4703:H2,
 3126:H2, # a three-storey house of the later 20th century on this street, a one-storey front of the 19th on Rua do Colégio Novo, one outline
 # Bairro Sousa Pinto
 4608:H2, 4726:H2, 2890:H1, 3966:H1, 2631:H1, 3614:H1, 3891:H1,
 # round the old cathedral, Quebra Costas, Arco de Almedina
 4119:XIX, 2811:XIX, 944:XIX, 2776:XIX, 4348:XIX, 4140:Q3, 4418:XIX, 4087:XIX, 5891:Q2, 6567:Q1, 2951:Q2, 5592:Q4,
 6942:(1901,1918,1910), # first quarter on the card, before 1919 in the census
 3768:XIX, 5011:XX, 5862:XX, 2084:Q2, 4997:XX,
 # Rua dos Coutinhos, Rua do Colégio Novo, Rua do Norte
 4097:XIX, 734:(1801,1900,1817), 2556:Q3, 3746:XIX, 5019:XX, # 734: 1817 is the year on its portal
 # Rua Fernandes Tomás, Rua Joaquim António de Aguiar
 7859:Q2, 1996:Q2, 7507:XIX, 779:Q1, 4705:Q4, 3145:XX, 5568:XIX,
 3793:Q1, 1620:XIX, 5843:Q1, 5078:XIX, 4206:XIX, 5754:Q2, 7224:XIX, 5250:XIX, 4527:XIX,
 6797:(1907,1907,1907), # `CA 1907` over the door
 # São Salvador, São Cristóvão, Dr. João Jacinto, Flores, Matemática
 2624:XIX, 4487:XIX, 4391:XX, 6173:XX, 7512:XX, 5682:Q1, 4237:H1, 4013:XX, 3825:XIX, 7262:XIX, 3483:XIX, 3199:XIX, 3191:Q3, 6628:Q1, 5198:XIX, 7681:XX,
 5253:XX, 7876:XX, 4347:XX, 4445:XIX, 5102:XIX, 5197:XX, 5108:XIX, 4605:XIX, 4724:XIX, 6630:XIX, 2520:XIX, 1595:XIX,
 # Rua do Loureiro, Sobre Ribas, Esteirinhas
 1883:Q2, 7581:XX, 6621:XX, 6901:XIX, 6898:XIX, 7583:XIX, 5521:XIX, 5657:XIX, 3892:XIX, 3980:XIX, 5729:XIX,
 4768:Q2, 4320:Q3, 3499:Q2, 3545:XX, 4775:Q3, 6825:Q2, 2766:Q2, 4843:Q4,
}
# The plan of about 1880 is black on the ground of every house of the 20th century here: another one stood there before it, from 1873 in the model (`stood`).
# Earlier the makers of plots lay narrow old plots over the ground of these wide ones; the others are as narrow as the old plots beside them, or would leave a hole in the row: their plot goes on (`plot`).
WIDE=(4523,4013,4140,2556,4775,2951,3145,2084,3126,6825,1996,3871,3191,3793,1883,1558)
SUBURB=(4608,4726,2890,3966,2631,3614,3891) # Bairro Sousa Pinto, no old town
# The year of a house also sets how its walls are drawn. The fronts of 2026 have been compared with photographs street by street, some measured, and accepted in the manner of the old guessed
# year: a new year must not move a window there. So every house whose year changes keeps its old one as `manner`; what its front should be is for the ticket of its street.
# The last six became older (CARDS): the manner holds from its own year on, before it they are drawn as houses of their century.
MANNER={734:1751,779:1751,944:1726,1558:1815,1595:1780,1620:1689,1883:1753,1996:1697,2084:1818,2520:1699,2556:1793,2624:1686,2631:1849,2766:1868,
 2776:1748,2811:1761,2890:1850,2951:1767,3126:1726,3145:1842,3191:1787,3199:1718,3244:1790,3483:1694,3499:1838,3545:1862,3614:1843,3746:1705,
 3768:1784,3793:1843,3825:1736,3871:1738,3891:1833,3892:1700,3966:1855,3980:1726,4013:1748,4037:1772,4087:1777,4097:1764,4119:1782,4140:1725,
 4206:1751,4237:1749,4301:1705,4320:1857,4347:1822,4348:1643,4391:1819,4418:1777,4445:1759,4487:1725,4523:1831,4527:1777,4605:1756,4608:1826,
 4703:1696,4705:1860,4724:1725,4726:1845,4768:1821,4775:1868,4843:1864,4978:1765,4997:1850,5011:1808,5019:1784,5078:1781,5102:1688,5108:1684,
 5116:1765,5197:1756,5198:1778,5250:1777,5253:1784,5453:1773,5521:1743,5568:1734,5592:1812,5657:1679,5682:1829,5729:1659,5754:1690,5843:1795,
 5862:1808,5891:1742,6173:1801,6211:1759,6218:1710,6273:1759,6378:1750,6567:1753,6621:1790,6628:1800,6630:1731,6687:1792,6706:1818,6797:1795,
 6825:1857,6898:1701,6901:1744,6942:1783,7224:1715,7257:1752,7262:1687,7483:1793,7507:1715,7512:1712,7581:1859,7583:1685,7681:1771,7859:1685,
 7876:1806,
 2758:1866,4239:1863,4363:1926,6496:1865,6866:1922,7115:1906}
# Left as they are, though their cards say 19th or 20th century: 6090 (a document of 1741), 265 (17th-18th century in the register of the state, a printing house there in 1822),
# 5840 (on the plan of 1772), 4762 and 5096 (the card itself finds older windows and `some antiquity` in them), 4115 (16th century on its other card, see CARDS).
if __name__=='__main__':
    raw=gzip.open(F,'rb').read(); O=json.loads(raw); n=0
    for no,(a,b,y) in CARDS.items():
        h,g=O['houses'][no],O['ages'][no]; was=(h[0],g[:3])
        if was!=(y,[a,b,'B']): h[0]=y; g[:3]=[a,b,'B']; n+=1; print(no,was,'->',y,g)
    for no in SURVEY:
        g=O['ages'][no]; was=(g[3],O['stood'].get(str(no)))
        if no==4602 and g[0]!=1801: g[0]=1801; n+=1 # the card: 19th century. With a house on the survey, an older one may stand there before it
        if was!=(1873,[1873,'plan']): g[3]=1873; O['stood'][str(no)]=[1873,'plan']; n+=1; print(no,was,'-> since 1873',g)
    for no,(a,b,y) in LATER.items():
        h,g=O['houses'][no],O['ages'][no]; was=(h[0],g[:3]); grade='A' if a==b else 'B'
        if was!=(y,[a,b,grade]): h[0]=y; g[:3]=[a,b,grade]; n+=1; print(no,was,'->',y,g)
        if no in MANNER and O.setdefault('manner',{}).get(str(no))!=MANNER[no]: O['manner'][str(no)]=MANNER[no]; n+=1
        why=[1873,'plan' if no in WIDE+SUBURB else 'plot']
        if a>1873 and O['stood'].get(str(no))!=why: O['stood'][str(no)]=why; n+=1
        if 1870<=a<=1873 and not 0<g[3]<=1880: g[3]=1880; n+=1
    for no,y in MANNER.items():
        if O.setdefault('manner',{}).get(str(no))!=y: O['manner'][str(no)]=y; n+=1
    if n:
        out=json.dumps(O,ensure_ascii=False,separators=(',',':')).encode()
        with open(F,'wb') as f: f.write(gzip.compress(out,9,mtime=0))
    print('changed',n,'bytes',len(raw))
