import sharp from 'sharp';
const root='node_modules/.cache/coimbra-lidar/cmc/';
const mean=ring=>[0,1].map(i=>ring.reduce((s,p)=>s+p[i],0)/ring.length);
const svg=(w,h,s)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+s+'</svg>');
const txt=(x,y,s,px,bold=false,color='#193a39')=>'<text x="'+x+'" y="'+y+'" font-size="'+px+'" fill="'+color+'" font-family="Arial, sans-serif" font-weight="'+(bold?'bold':'normal')+'">'+s+'</text>';
async function crop(ring,shift,caps,centre,span,size,shadows=[],profiles=[]) {
  const cell=mean(ring).map(x=>Math.floor(x/200)*200);
  const pixels=span*10;
  const start=centre.map((v,i)=>Math.round((v+shift[i]-cell[i]+24)*10-pixels/2));
  const pos=p=>p.map((x,i)=>((x+shift[i]-cell[i]+24)*10-start[i])*size/pixels).join(',');
  const lines=caps.map(cap=>{
    const colour=cap.inferred?'#fff16d':'#55f6ff';
    return '<polygon points="'+cap.ring.map(pos).join(' ')+'" fill="none" stroke="#132d36" stroke-opacity=".6" stroke-width="3"/>'+
      '<polygon points="'+cap.ring.map(pos).join(' ')+'" fill="none" stroke="'+colour+'" stroke-width="1.7"/>';
  }).join('')+shadows.map(([a,b])=>{
    const path='M'+pos(a)+' L'+pos(b);
    return '<path d="'+path+'" stroke="#123438" stroke-width="4"/>'+
      '<path d="'+path+'" stroke="#bfff82" stroke-width="2.3" stroke-linecap="round"/>'+
      '<circle cx="'+pos(b).split(',')[0]+'" cy="'+pos(b).split(',')[1]+'" r="3" fill="#bfff82"/>';
  }).join('');
  const outlines=profiles.map(({points,colour})=>
    '<polygon points="'+points.map(pos).join(' ')+'" fill="none" stroke="'+colour+'" stroke-width="1.7"/>').join('');
  return sharp(root+cell.join('_')+'.jpg').extract({left:start[0],top:start[1],width:pixels,height:pixels}).resize(size,size)
    .composite([{input:svg(size,size,lines+outlines)}]).png().toBuffer();
}


export {mean,svg,txt,crop};
