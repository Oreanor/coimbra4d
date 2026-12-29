"""Offline search. All paths relative to docs/, physical PDF page numbers."""
from pathlib import Path
import argparse
import re
import sqlite3
import sys
import json
from crosswalk import H, rows
from subjects import SCOPES, FAMILIES, explicit, matches, THEMES, norm

def catalog_search(opts, tags):
    """Same metadata as the local HTML atlas. Does not require the FTS cache."""
    needles=[norm(w) for w in opts.words if norm(w)]
    seen=set()
    for r in rows('contents.tsv') if opts.toc else tags.values():
        path=r['path']
        if (opts.one and path in seen) or (opts.path and opts.path.lower().replace('\\','/') not in path.lower()):
            continue
        if path not in tags:continue
        tag=tags[path]
        if opts.toc:
            title=norm(r['title'])
            places=explicit(title)
            themes=matches(THEMES,title)
            if opts.chapter and opts.chapter not in places:continue
            if opts.subject and norm(opts.subject) not in norm(' '.join(themes)):continue
            text=title+' '+norm(' '.join(themes))
            result=dict(r,heading_places=places,themes=themes)
        else:
            text=norm(' '.join(r.values()))
            result=dict(r)
        if all(word in text for word in needles):
            seen.add(path)
            result['scope']=tag['scope']
            result['scope_basis']=tag['scope_basis']
            yield result

def show_catalog(opts,tags):
    from itertools import islice
    results=list(islice(catalog_search(opts,tags),opts.limit))
    if opts.json:
        print(json.dumps(results,ensure_ascii=False,indent=2))
        return
    for r in results:
        if opts.toc:
            page=r['pdf_page'] or r['index_page']
            notes=[r['title']]
            if r['printed_page']:notes.append('печ. с. '+r['printed_page'])
            if r['index_page'] and r['pdf_page']:notes.append('≈ лист по совпадению заголовка')
            if r['index_page']:notes.append('оглавление PDF '+r['index_page'])
            if r['heading_places']:notes.append('в заголовке '+' / '.join(r['heading_places']))
            print(f"{r['scope']}  {r['path']}#page={page}\n  "+' · '.join(notes))
        else:
            print(f"{r['scope']}  {r['path']}\n  "+' · '.join(filter(None,[r['kind'],r['topic'],r['objects'],r['why']])))
    if not results:print('Нет совпадений.')

def main():
    if hasattr(sys.stdout,'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('words',nargs='*',help='All terms within one page. Quote exact phrases, use * for prefixes.')
    modes=args.add_mutually_exclusive_group()
    modes.add_argument('--toc',action='store_true',help='Search a single heading. The link can point to the contents sheet.')
    modes.add_argument('--tags',action='store_true',help='Search catalogue metadata, including unsearchable scans.')
    args.add_argument('--scope',choices=SCOPES,help='Coverage of the whole source.')
    args.add_argument('--chapter',choices=SCOPES,help='Place named in a heading (--toc).')
    args.add_argument('--object',help='Site ID, including equivalents from the other project lists.')
    args.add_argument('--direct',action='store_true',help='Exclude comparison targets from --object.')
    args.add_argument('--subject',help='Subject in Russian, e.g. мозаики.')
    args.add_argument('--kind','-k',choices='pdf image object book citation notes text research'.split())
    args.add_argument('--path',help='Substring of file path or URL')
    args.add_argument('--limit','-n',type=int,default=12)
    args.add_argument('--json',action='store_true')
    args.add_argument('--one',action='store_true',help='Return the best result for each path only.')
    opts=args.parse_args()
    if opts.limit<1:args.error('Provide a positive limit.')
    if opts.chapter and not opts.toc:args.error('--chapter requires --toc')
    if (opts.toc or opts.tags) and opts.kind:args.error('--kind is a full-text filter')
    if opts.direct and not opts.object:args.error('--direct requires --object')
    family=next((group.split() for group in FAMILIES if opts.object in group.split()),[opts.object])
    tags={r['path']:r for r in rows('tags.tsv') if (not opts.scope or opts.scope in r['scope'].split())
          and (not opts.object or set(family).intersection((r['objects']+' '+r['suggested']+' '+('' if opts.direct else r['related'])).split()))
          and (opts.toc or not opts.subject or norm(opts.subject) in norm(r['themes']+' '+r['topic']))}
    if opts.toc or opts.tags:return show_catalog(opts,tags)
    filtered=bool(opts.scope or opts.object or opts.subject)
    patterns=[]
    for arg in opts.words:
        terms=re.findall(r'\w+',arg.replace('_',' '))
        if terms:
            patterns.append('"'+ ' '.join(terms)+'"'+('*' if arg.endswith('*') else ''))
    path=H/'.cache/search.sqlite'
    if not patterns or opts.limit<1:args.error('Provide terms and a positive limit.')
    if not path.exists():args.error('Run extract.py and build.py first. The TSV catalogues also work offline.')
    db=sqlite3.connect(path.as_uri()+'?mode=ro',uri=True)
    db.row_factory=sqlite3.Row
    sql="""SELECT path,p AS page_or_block, kind, title, snippet(pages,1,'[',']',' … ',35) AS excerpt
           FROM pages WHERE pages MATCH ?"""
    params=[' AND '.join(patterns)]
    if opts.kind:
        sql+=' AND kind=?'
        params.append(opts.kind)
    if opts.path:
        sql+=' AND instr(lower(path),lower(?))>0'
        params.append(opts.path.replace('\\','/'))
    sql+=' ORDER BY bm25(pages,0.12,1.0),path,p'
    if not opts.one and not filtered:
        sql+=' LIMIT ?'
        params.append(opts.limit)
    results=[]
    seen=set()
    for r in db.execute(sql,params):
        if filtered and r['path'] not in tags:continue
        if opts.one and r['path'] in seen:continue
        seen.add(r['path'])
        metadata=tags.get(r['path'],{})
        results.append(dict(r,scope=metadata.get('scope','unknown'),scope_basis=metadata.get('scope_basis','')))
        if len(results)>=opts.limit:break
    db.close()
    if opts.json:
        print(json.dumps(results,ensure_ascii=False,indent=2))
    else:
        for r in results:
            kind=r['kind']
            point={'pdf':'#page=','notes':'#L','text':' · block '}.get(kind,'')
            loc=point+str(r['page_or_block']) if point and r['page_or_block'] else ''
            print(f"{kind}  {r['scope']}  {r['path']}{loc}\n  {r['title'][:140]}\n  {r['excerpt']}\n")
        if not results:print('Нет совпадений. Попробуйте основу слова со * или уберите кавычки.')
if __name__=='__main__':main()
