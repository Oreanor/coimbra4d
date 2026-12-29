import {by,sheets} from '../corpo-luz/rise/check.mjs';
import fs from 'node:fs';
const r=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):JSON.parse(fs.readFileSync(new URL('tl-before.json',import.meta.url))).map(h=>by(h.seed));
const [a,b,c,d,e,f,g,h,i,j]=r;
await sheets('../../matematica-apostolos/openings.png',[
 ['2120 · передняя стена',[g,by(1664367817)],[-46,-104],[.58,-.81],98,19,.14],
 ['2120 · угол',[g,by(1664367817)],[-49,-103],[-.42,-.95],98,23,.34],
 ['2120 · запад',[g,j],[-55,-98],[-.91,.37],98,17,.47],
 ['3720 · передняя стена',[h,by(442258110)],[-57,-118],[-.96,.24],94,19,.17],
 ['6694 · фасад',[b,a],[-20,-78],[.85,.51],100,15,.2],
 ['2887 · задняя часть',[a,b],[-27,-72],[.58,-.82],100,19,.46]
],300);
