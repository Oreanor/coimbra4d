import {group} from './scene278.mjs';import {readFileSync} from 'node:fs';
const src=readFileSync('tests/solid.ts','utf8').replaceAll('\r\n','\n').split('export function holes')[1].split(' {\n  const l =')[1];
const inspect=new Function('all','dir','cell','const l ='+src.split('let seen =')[0].replace('new Int8Array','new Int32Array').replace('area > 0 ? 1 : -1','area > 0 ? 1 : -1-t/9')+'let seen=0,m=new Map();for(const x of face){if(x)seen++;if(x<0)m.set(-1-x,(m.get(-1-x)||0)+1)}return [seen,m];');
for(const year of process.argv[2].split(',').map(Number)){const parts=await group(year,+process.argv[3]);console.log('==',year,[...new Set(parts.map(p=>p.id))].join(' '));
 const all=[],own=[];for(const {id,mat,a} of parts){for(const v of a)all.push(v);for(let i=0;i<a.length/9;i++)own.push(id+' '+mat)}
 for(const dir of [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[1,.7,1],[-1,.7,1],[1,.7,-1],[-1,.7,-1]]){const [seen,map]=inspect(all,dir,.4);let bad=0;for(const n of map.values())bad+=n;console.log(dir.join(','),(bad/seen*100).toFixed(2)+'%');
 for(const [i,n] of [...map].sort((a,b)=>b[1]-a[1]).slice(0,3))if(n>8)console.log('   ',n,own[i],[0,3,6].map(k=>all.slice(i*9+k,i*9+k+3).map(v=>v.toFixed(1)).join(' ')).join(' | '))}}
