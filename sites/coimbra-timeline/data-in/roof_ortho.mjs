// Same north-up half-metre DGT tiles used for the town's tree cover.
// Keep the full resolution and avoid JPEG re-encoding or resampling.
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';

const folder='node_modules/.cache/coimbra-lidar/ortho';
mkdirSync(folder,{recursive:true});
for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
  const name='2025-'+i+j;
  const {data,info}=await sharp('sites/coimbra-timeline/library/today26-dgt-ortos/'+name+'.img')
    .removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
  if(info.width!==1850 || info.height!==1850 || info.channels!==3)
    throw Error('Unexpected image dimensions '+name);
  writeFileSync(folder+'/'+name+'.rgb',data);
  console.log(name);
}
