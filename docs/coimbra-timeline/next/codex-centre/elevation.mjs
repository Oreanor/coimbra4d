// Local verification. Orthographic elevation from the staged mesh, no photography.
import sharp from 'sharp';
import { readFileSync as rd } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../lib/town/houses.ts';
import { PALETTE } from '../../../../lib/town/palette.ts';
import { readOutlines } from '../../../../scripts/town/outlines.mjs';
import { outlineSeed } from '../../../../scripts/town/plots.mjs';
const dir='docs/coimbra-timeline/next/codex-centre/';
const t=JSON.parse(gunzipSync(rd('tmp/centre-preview/today/town.json.gz')));
const before=JSON.parse(rd(dir+'before.json'));
const ol=readOutlines();
// The same azimuth, ground line and scale are used on both dates.
for (const {ids,scale,midX,midZ,date,file,degrees=43.6,title='Avenida Emídio Navarro'} of [
  {ids:[7747,8064,7131,2662],scale:42,midX:-319,midZ:-220,date:'Июнь 2020 и май 2014',file:'direita-east-north.png',degrees:0,title:'Rua Direita   /   Север у площади'},
  {ids:[1847,6343],scale:42,midX:-321,midZ:-217,date:'Июнь 2020 и май 2014',file:'direita-square.png',degrees:183,title:'Rua Direita   /   Южный угол у площади'},
  {ids:[6343,7411,7426,6755,5656,5735],scale:39,midX:-344,midZ:-221,date:'Март 2022 и июнь 2020',file:'direita-east-south.png',degrees:198,title:'Rua Direita   /   Юг у стройки'},
  {ids:[6811,6024,8152,8014],scale:42,midX:-384,midZ:-247,date:'Март 2022',file:'direita-cabreira.png',degrees:32,title:'Rua Direita   /   У Rua João Cabreira'},
  {ids:[7052,3917,5633],scale:42,midX:-385,midZ:-244,date:'Март 2022',file:'direita-south.png',degrees:211,title:'Rua Direita   /   Секции одного фасада'},
  {ids:[4618,5959,4741,6185],scale:38,midX:-411,midZ:-263,date:'Март и январь 2022',file:'direita-north.png',degrees:34,title:'Rua Direita   /   Север у Arco do Ivo'},
  {ids:[6185,2122],scale:39,midX:-402,midZ:-255,date:'Март 2022',file:'direita-ivo.png',degrees:-50,title:'Rua Direita   /   Из бокового переулка'},
  {ids:[2122,1599,4589,3851],scale:39,midX:-417,midZ:-263,date:'Март и январь 2022',file:'direita-corner.png',degrees:214,title:'Rua Direita   /   Два яруса и отступ'},
  {ids:[3165,3822,4923],scale:44,midX:-430,midZ:-277,date:'Январь 2022',file:'direita-castilho.png',degrees:37,title:'Rua Direita   /   У Beco do Castilho'},
  {ids:[5263,5889,4957,4697,5946],scale:44,midX:-445,midZ:-284,date:'Январь и март 2022',file:'direita-west.png',degrees:216,title:'Rua Direita   /   К Rua da Nogueira'},
  {ids:[5966],scale:50,midX:-446,midZ:-295,date:'Март и январь 2022',file:'direita-plaza.png',degrees:1,title:'Rua Direita   /   Белый угол у площади'},
  {ids:[5946],scale:45,midX:-457,midZ:-285,date:'Март и январь 2022',file:'direita-nog.png',degrees:124,title:'Rua Direita   /   Бок со стороны Rua da Nogueira'},
  {ids:[3165],scale:48,midX:-433,midZ:-287,date:'Январь 2022',file:'direita-sealed.png',degrees:119,title:'Rua Direita   /   Заложенные проёмы'},
  {ids:[5735],scale:43,midX:-355,midZ:-218,date:'Март 2022',file:'direita-avenue.png',degrees:102,title:'Rua Direita   /   Торец у проспекта'},
  {ids:[952,3253,4405],scale:40,midX:-419,midZ:-173.5,date:'Март 2022 и июнь 2020',file:'moeda-west-north.png',degrees:-21.8,title:'Rua da Moeda   /   От Largo das Olarias'},
  {ids:[3930,4246,1121],scale:40,midX:-386,midZ:-186,date:'Июнь 2020 и ноябрь 2026',file:'moeda-bend-north.png',degrees:-21.8,title:'Rua da Moeda   /   Балконы у изгиба'},
  {ids:[5958,4086,5392,4555,3393],scale:39,midX:-388,midZ:-182,date:'Ноябрь 2026 и июнь 2020',file:'moeda-bend-south.png',degrees:158.2,title:'Rua da Moeda   /   Низкие лавки у изгиба'},
  {ids:[3349,6199,2103,3951],scale:40,midX:-425,midZ:-167,date:'Июнь 2020 и март 2022',file:'moeda-west-south.png',degrees:158.2,title:'Rua da Moeda   /   К Largo das Olarias'},
  {ids:[952,3951],scale:41,midX:-439,midZ:-164,date:'Март 2022',file:'moeda-olarias.png',degrees:74,title:'Largo das Olarias   /   Устье Rua da Moeda'},
  {ids:[3316,1121],scale:46,midX:-380,midZ:-208,date:'Март 2022',file:'moeda-rear.png',degrees:164,title:'Дома у изгиба   /   Вид с проспекта'},
  {ids:[3253,952],scale:45,midX:-428,midZ:-188,date:'Март 2022',file:'moeda-rear-west.png',degrees:158,title:'У пекарни   /   Вид с проспекта'},
  {ids:[3316,2657,3378,5320,5280,8135],scale:40,midX:-351,midZ:-198.3,date:'Ноябрь 2026 и июнь 2020',file:'moeda-north.png',degrees:-15,title:'Rua da Moeda   /   Северная сторона'},
  {ids:[6511,5433,6326,4281,4424,6009,5979],scale:40,midX:-348.3,midZ:-195.9,date:'Июнь 2020 и ноябрь 2026',file:'moeda-south.png',degrees:165,title:'Rua da Moeda   /   Южная сторона'},
  {ids:[2662,7432,7230,4054],scale:37,midX:-307,midZ:-223,date:'Август 2022 и июнь 2020',file:'maio-north.png',degrees:-20,title:'Praça 8 de Maio   /   Над Rua Direita'},
  {ids:[4054,3281,3936],scale:36,midX:-303,midZ:-243,date:'Июнь 2026 и июнь 2020',file:'maio-east.png',degrees:-116,title:'Praça 8 de Maio   /   Напротив ратуши'},
  {ids:[2262,1847],scale:36,midX:-311,midZ:-205.6,date:'Август 2022 и июнь 2020',file:'maio-west.png',degrees:-84,title:'Praça 8 de Maio   /   У Rua da Moeda'},
  {ids:[6389,6342,5089,4057,7083,5489,7511,5183,5213,6318],scale:37,midX:-385,midZ:-94,date:'Октябрь 2009',file:'padeiras-north.png',degrees:-34,title:'Rua das Padeiras   /   Северная сторона до Gala'},
  {ids:[4496,3574,4344,3485,6593,2219,5630],scale:40,midX:-381,midZ:-91,date:'Октябрь 2009',file:'padeiras-south.png',degrees:146,title:'Rua das Padeiras   /   От Almoxarife до Paço do Conde'},
  {ids:[3174,5190,1427],scale:43,midX:-425,midZ:-68,date:'Октябрь 2009',file:'padeiras-gala.png',degrees:164,title:'Rua das Padeiras   /   У выхода с Rua da Gala'},
  {ids:[1255,2183,2680],scale:43,midX:-462,midZ:-55,date:'Сентябрь 2026 и октябрь 2009',file:'padeiras-west.png',degrees:168,title:'Rua das Padeiras   /   Голубой угол у проспекта'},
  {ids:[2791,4949,2591],scale:32,midX:-327,midZ:-49,date:'Декабрь 2017 и декабрь 2018',file:'coelho-square.png',degrees:-12,title:'Rua Eduardo Coelho   /   Выход на Praça do Comércio'},
  {ids:[1297,2124],scale:39,midX:-337,midZ:-38,date:'Декабрь 2017',file:'coelho-shops.png',degrees:-100,title:'Rua Eduardo Coelho   /   Лавки у площади'},
  {ids:[5462,6626,3894],scale:37,midX:-343,midZ:-106,date:'Ноябрь 2024 и октябрь 2009',file:'coelho-east.png',degrees:63,title:'Rua Eduardo Coelho   /   Восточная сторона'},
  {ids:[6198],scale:38,midX:-333,midZ:-89,date:'Ноябрь 2024',file:'coelho-corner.png',degrees:135,title:'Rua Velha   /   Угловой дом с балконами'},
  {ids:[4992],scale:45,midX:-378,midZ:-134,date:'Март 2022 и июнь 2020',file:'corvo-square.png',degrees:105,title:'Largo da Fornalhinha   /   Дом у Corvo'},
  {ids:[1765],scale:44,midX:-300,midZ:-170,date:'Август 2022 и март 2015',file:'corvo-east.png',degrees:-138,title:'Praça 8 de Maio   /   Угол на подъёме'},
  {ids:[3331,6642,3421,1153],scale:46,midX:-396,midZ:-135,date:'Июнь 2020 и март 2022',file:'corvo-north.png',degrees:-18,title:'Rua do Corvo   /   Северная сторона'},
  {ids:[4007,976],scale:61,midX:-414,midZ:-129,date:'Март 2022 и июнь 2026',file:'corvo-west.png',degrees:162,title:'Rua do Corvo   /   У Largo da Maracha'},
  {ids:[3362,6900,4554,3365,7785],scale:55,midX:-412,midZ:-148,date:'Март 2022 и июнь 2020',file:'louca-north.png',degrees:-22,title:'Rua da Louça   /   Северная сторона'},
  {ids:[3331,7765,6725,7793,7295],scale:49,midX:-409,midZ:-146,date:'2020–2026',file:'louca-south.png',degrees:157,title:'Rua da Louça   /   Южная сторона'},
  {ids:[3743,802],scale:50,midX:-489,midZ:-113,date:'Июнь и сентябрь 2026',file:'louca-corner.png',degrees:147,title:'Rua da Louça   /   У проспекта'},
  {ids:[153],scale:55,midX:-481,midZ:-124,date:'Июнь и сентябрь 2026',file:'louca-gallery.png',degrees:-22,title:'Rua da Louça   /   Галерея'},
  {ids:[1273,417,1576,588],scale:46,midX:-205.7,midZ:323.1,date:'Июнь 2026',file:'navarro.png'},
  {ids:[193,161,2544,465],scale:19.8,midX:-43,midZ:475,date:'Июнь и сентябрь 2026',file:'navarro-park.png'}
]) {
const only = process.argv.find(arg => arg.startsWith('--only='))?.slice(7);
if (only && !file.startsWith(only)) continue;
const W=/^(moeda|direita)-/.test(file) ? 1880 : file.startsWith('maio-') ? 1720 : file.startsWith('padeiras-') ? (ids.length>5 ? 3120 : 2360) : file.startsWith('coelho-') ? (ids.length===1 ? 1220 : 1770) : 4200;
const H=2260,dist=new Float32Array(W*H).fill(-1000), rgb=Buffer.alloc(W*H*3);
for(let y=0;y<H;y++) for(let x=0;x<W;x++){
  const a = (x+y*W)*3;
  const j=y%1130;
  let col=j<174 ? [255,255,255] : j<939 ? [202+Math.floor((j-174)*0.043),222+Math.floor((j-174)*0.03),232+Math.floor((j-174)*0.013)] : j<974?[194,191,180]:[255,255,255];
  rgb[a]=col[0];rgb[a+1]=col[1];rgb[a+2]=col[2];
}
let labels='';
for(const [i,town] of [before,t].entries()){
  const a=degrees*Math.PI/180, c=Math.cos(a),s=Math.sin(a);

  for (const id of ids){
    const h=town.houses.find(o=>o.seed===outlineSeed(ol[id].m));
    const k=new MeshKit(); buildHouse(k,h,2026,0);
    // Keep both labels under the same wall, even when comparing a corner from two streets.
    const current=/^(maio|moeda|direita)-/.test(file) && t.houses.find(o=>o.seed===h.seed);
    const reverse = current?.front?.reverse?.edge;
    const wall=current?.outline && [0,...Object.keys(current.front?.sides ?? {}).map(Number),...(reverse == null ? [] : [reverse])].map(edge=>{
      const p=current.outline[edge], q=current.outline[(edge+1)%current.outline.length];
      const dx=q[0]-p[0], dz=q[1]-p[1];
      return {facing:(dz*s+dx*c)/Math.hypot(dx,dz),at:[(p[0]+q[0])/2,(p[1]+q[1])/2]};
    }).sort((u,v)=>v.facing-u.facing)[0];
    const [x,z]=wall?.at ?? (title.startsWith('Rua') ? ol[id].m : h.at);
    const x0 = W/2 + scale*((x-midX)*c+(z-midZ)*s);
    const numberSize=file==='maio-north.png' || /^(moeda|direita)-/.test(file) ? 45 : 55;
    labels+='<text x="'+x0+'" y="'+(1055+1130*i)+'" text-anchor="middle" font-size="'+numberSize+'" font-weight="bold">'+id+'</text>';
    for (let [mat,A] of k.parts){
      const color=parseInt(PALETTE[mat].slice(1),16);
      const project=b=>[W/2 + scale*((A[b]-midX)*c+(A[b+2]-midZ)*s),940+1130*i-scale*(A[b+1]-h.floor),(A[b+2]-midZ)*c-(A[b]-midX)*s];
      for(let j=0;j<A.length;j+=18){
        if(A[j+5]*c - A[j+3]*s < 0) continue;
        const light=0.73+0.32*Math.max(0,0.65*A[j+4]+A[j+5]*0.26-A[j+3]*0.68);
        const [x,y,z]=project(j),[u,v,w]=project(j+6),[p,q,r]=project(j+12);
        const d=(u-x)*(q-y)-(v-y)*(p-x);
        if(Math.abs(d)<1e-6) continue;
        const x1=Math.max(0,Math.floor(Math.min(x,u,p))),x2=Math.min(W-1,Math.ceil(Math.max(x,u,p)));
        const y1=Math.max(174+1130*i,Math.floor(Math.min(y,v,q))),y2=Math.min(939+i*1130,Math.ceil(Math.max(y,v,q)));
        for(let l=y1;l<=y2;l++) for(let m=x1;m<=x2;m++){
          let b=((m-x)*(q-y)-(l-y)*(p-x))/d,cc=((u-x)*(l-y)-(v-y)*(m-x))/d;
          if(b<0||cc<0||b+cc>1) continue;
          let depth=z+b*(w-z)+cc*(r-z),idx=l*W+m;if(dist[idx]>=depth) continue;dist[idx]=depth;
          for(let n=0;n<3;n++) rgb[idx*3+n]=Math.min(255,Math.round(light*((color>>(8*(2-n)))&255)));
        }
      }
    }
  }
}
const font=Math.min(68,Math.floor((W-170)/(Math.max(title.length+15,date.length+24)*0.55)));
let titles='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" font-family="Arial" fill="#163742"><text x="85" y="108" font-weight="bold" font-size="'+font+'">'+title+'   /   До сверки</text><text x="85" y="1238" font-weight="bold" font-size="'+font+'">'+date+'   /   Проверочная сборка</text>'+labels+'</svg>';
let b=await sharp(rgb,{raw:{width:W,height:H,channels:3}}).composite([{input:Buffer.from(titles)}]).png().toBuffer();
await sharp(b).resize(W<2000 ? 1080 : 1800).png().toFile(dir+file);
}
