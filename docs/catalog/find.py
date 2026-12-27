"""Offline search. All paths relative to docs/, physical PDF page numbers."""
from pathlib import Path
import argparse
import re
import sqlite3
import sys
import json

def main():
    if hasattr(sys.stdout,'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('words',nargs='+',help='All terms within one page. Quote exact phrases, use * for prefixes.')
    args.add_argument('--kind','-k',choices='pdf image object book citation notes text research'.split())
    args.add_argument('--path',help='Substring of file path or URL')
    args.add_argument('--limit','-n',type=int,default=12)
    args.add_argument('--json',action='store_true')
    args.add_argument('--one',action='store_true',help='Return the best result for each path only.')
    opts=args.parse_args()
    patterns=[]
    for arg in opts.words:
        terms=re.findall(r'\w+',arg.replace('_',' '))
        if terms:
            patterns.append('"'+ ' '.join(terms)+'"'+('*' if arg.endswith('*') else ''))
    path=Path(__file__).resolve().parent/'.cache/search.sqlite'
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
    if not opts.one:
        sql+=' LIMIT ?'
        params.append(opts.limit)
    results=[]
    seen=set()
    for r in db.execute(sql,params):
        if opts.one and r['path'] in seen:continue
        seen.add(r['path'])
        results.append(dict(r))
        if len(results)>=opts.limit:break
    db.close()
    if opts.json:
        print(json.dumps(results,ensure_ascii=False,indent=2))
    else:
        for r in results:
            kind=r['kind']
            point={'pdf':'#page=','notes':'#L','text':' · block '}.get(kind,'')
            loc=point+str(r['page_or_block']) if point and r['page_or_block'] else ''
            print(f"{kind}  {r['path']}{loc}\n  {r['title'][:140]}\n  {r['excerpt']}\n")
        if not results:print('Нет совпадений. Попробуйте основу слова со * или уберите кавычки.')
if __name__=='__main__':main()
