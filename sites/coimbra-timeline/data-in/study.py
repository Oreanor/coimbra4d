# study.json from what was read off the pages of the municipal study of 2013 (library/study-2013-maps). See STUDY.md.
#   python -I study.py
import json,sys,math,collections,gzip
sys.stdout.reconfigure(encoding='utf8'); import os; D=os.path.dirname(os.path.abspath(__file__))+'/'; S=D+'../library/study-2013-maps/'
bu=json.load(open(D+'built-up.json',encoding='utf8')); B=json.load(open(D+'census-blocks.json',encoding='utf8')); U=B['until2011']
def inside(r,x,z):
    on=False; j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>z)!=(r[j][1]>z) and x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0]: on=not on
        j=i
    return on
A={a['age']:a['rings'] for a in bu['growth']['ages']}; isin=lambda k,p:sum(inside(r,*p) for r in A[k])%2==1; G={}
for b in B['blocks2011']:
    r=b['rings'][0]; c=(sum(p[0] for p in r)/len(r),sum(p[1] for p in r)/len(r)); k=next((k for k in ('medieval','xvi','xix','1940','1990') if isin(k,c)),'outside'); g=G.setdefault(k,[0,[0]*len(U)]); g[0]+=1; g[1]=[p+q for p,q in zip(g[1],b['ages'])]
gt={k:{'blocks':n,'buildings':sum(a),'until1919%':round(100*a[0]/max(1,sum(a))),'until1945%':round(100*sum(a[:2])/max(1,sum(a))),'after1945%':round(100*sum(a[2:])/max(1,sum(a))),'after1990%':round(100*sum(a[6:])/max(1,sum(a)))} for k,(n,a) in G.items()}; print(json.dumps(gt,indent=0))
ep=json.load(open(S+'epoch.json',encoding='utf8')); names=list(ep['chart']); par={}
for i,n in enumerate(names):
    f='ALL' if n=='MUNICÍPIO' else f'{i+1:02d}'; v=ep['ine'][f]; e=v['epochs']; t=sum(e) or 1; par[n]={'chart%':ep['chart'][n],'ine':{'buildings':v['buildings'],'byEpoch':e,'share%':[round(100*q/t,1) for q in (e[0],e[1],e[2]+e[3],e[4]+e[5],sum(e[6:]))],'floors1_2__3_4__5':v['floors']}}
dif=[abs(a-b) for n in names for a,b in zip(par[n]['chart%'],par[n]['ine']['share%'])]; print('chart against INE: mean difference %.1f points, largest %.1f'%(sum(dif)/len(dif),max(dif)),[(n,round(max(abs(a-b) for a,b in zip(par[n]['chart%'],par[n]['ine']['share%'])),1)) for n in names if max(abs(a-b) for a,b in zip(par[n]['chart%'],par[n]['ine']['share%']))>3])
her=json.load(open(S+'her.json')); sites=[(s['id'],s['name']['pt'],s['at']) for s in json.load(open(D+'../../../data/sites.json',encoding='utf8')) if 'at' in s]; dots=[]
for k,x,z,n in her:
    d,i,nm=min((math.dist((x,z),s[2]),s[0],s[1]) for s in sites); dots.append({'kind':k,'at':[x,z],'nearestSite':i if d<150 else None,'metresOff':round(d) if d<150 else None})
q=[d['metresOff'] for d in dots if d['metresOff'] is not None]; print('dots',len(dots),'near a site',len(q),'median off',sorted(q)[len(q)//2]); print(collections.Counter(d['kind'] for d in dots))
gr=json.load(open(S+'ground.json'))
out={'source':'Câmara Municipal de Coimbra, Plano Diretor Municipal, 1ª revisão, Estudos de caracterização, agosto 2013; library/owner-2026-12-25/../library/coimbra/books/cmc-2013-estudos-caracterizacao-pdm-coimbra.pdf','pages':'printed page numbers; the PDF page is the printed one plus 2',
'buildings':{'municipality':{'buildings1991':32914,'buildings2001':35807,'buildings2011':40638,'page':75,'onlyResidential%':93.7,'builtInLast20Years':10638,'pageText':73},'epochs':{'page':75,'chartOnly':'the study prints only a chart by parish; chart% is read off it, share% is INE’s own count (BGRI 2011)','order':['before 1919','1919-45','1946-70','1971-90','1991-2011'],'ineOrder':U,'parishes':par},
 'floors2001':{'page':76,'order':['buildings','1-2 floors','3-4','5 and more'],'Almedina':[389,158,181,50],'São Bartolomeu':[305,138,148,19],'Santa Cruz':[1424,804,517,103],'Sé Nova':[1331,473,617,241],'Santo António dos Olivais':[5719,3463,1494,762],'Santa Clara':[2232,1407,665,160],'municipality':[35807,28087,6113,1607]},
 'dwellingsLicensed1994_2008':{'page':85,'Almedina':254,'São Bartolomeu':23,'Santa Cruz':400,'Sé Nova':332,'Santo António dos Olivais':6801,'Santa Clara':1720,'municipality':17263},'allotted1994_2012':{'page':73,'dwellings':13418,'hectares':638,'note':'the chart of printed page 104 is labelled hectares but its figures (4.56 to 10.8 million) are square metres'}},
'growth':{'page':103,'hectares':{'Middle Ages':26,'16th century':44.5,'1873':120.7,'1940':1106,'1990':3000},'text':{'page':101,'population':{'1527':5200,'1570':10000},'grew1890s%':42.6,'dates':{'Rua da Sofia':1537,'railway':1864,'growth beyond the 16th-century outline':1880}},'censusByRing':gt},
'heritage':{'pages':'105-109','counts':{'page':106,'national monuments':28,'public interest':24,'municipal interest':2,'classified':54,'being classified':4},'countsInText':{'page':105,'national monuments':28,'public interest':23,'municipal interest':2,'being classified':6,'note':'the text and the table of the next page disagree'},'unclassifiedOfWorth':350,'archaeologicalSites':146,'archaeologicalSitesRoman%':32,'archaeologicalSitesMedieval%':16,'list':'the study prints no list of names, only a map; the dots of its town inset are below, laid by the parish borders (13 m rms)','dots':dots},
'ground':{'heights':{'pages':'15, 18','lowest':6,'highest':495,'classesKm2':{'6-20':51.8,'20-50':51.7,'50-100':89.0,'100-150':54.4,'150-200':36.1,'200-300':29.5,'300-495':6.9}},'slopes':{'page':19,'classes%':{'0-2.5':30.78,'2.5-8':12.02,'8-16':16.12,'16-25':14.28,'over 25':26.80}},'floodKm2':{'page':26,'hundredYearFlood':41.81,'highGroundwater':12.20},'landslideKm2':{'page':27,'stable':192.7,'low':69.5,'moderate':39.9,'high':17.3},'streams':{'page':21,'Ribeira de Coselhas km2':11.59,'Ribeira do Calhabé km2':4.22,'Ribeira do Vale das Flores km2':2.46},'riverLevel':'the study gives no level of the Mondego in metres',
 'grid':{'cell':25,'from':[-2000,-2000],'size':[160,160],'how':'rows go south, columns east; read off the page by the outline of the municipality; a pixel is 12.5 m, the edges of the units are good to about 25-40 m',
  'geology':{'page':22,'source':'UC, FCTUC, DCT 2006','key':{'4':'B4 Pliocene and Quaternary: river sand and mud, slope wash','L':'B2.1 dolomites and limestones','P':'B1.2 grey mudstones and impure dolomites','R':'B1.1 red to whitish conglomerates, sandstones and mudstones, Triassic','M':'B2.2 marly limestones and marls','?':'not read'},'rows':gr['24']},
  'flood':{'page':26,'source':'UC, FCTUC, DCT 2006','key':{'f':'reached by the flood of a hundred years (the river itself included)','g':'high groundwater: water rises fast, stands under 6 hours or under 0.15 m','.':'neither','?':'not read, mostly under the red dots of critical points'},'rows':gr['28']}}}}
json.dump(out,open(D+'study.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); import os; print(os.path.getsize(D+'study.json')//1024,'KB')
