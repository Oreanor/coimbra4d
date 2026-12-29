// The catalogue, journal and photo viewer share the same display units.
// Keep the original record and citation of every scan addressable.
(() => {
 const [groups,extra,duplicates]=window.pictureData;
 const units=window.pictureUnits=new Map();
 function register(items){
  const unit={main:items[0].id,items,search:items.map(v=>[v.id,v.title,v.path].join(' ')).join(' ')};
  for(const v of items){
   units.set(v.id,unit);
   units.set(v.path,unit);
  }
 }
 for(const items of groups)register(items);
 const photos=window.coimbraPhotos?.records;
 if(photos){
  const byId=new Map(photos.map(p=>[p.id,p]));
  for(const ids of [[70,11],[169,15],[49,27],[60,56],[82,78],[154,170],[158,182]]){
   register(ids.map(id=>{
    const p=byId.get(id);
    const copy={56:'Уменьшенная копия P060',78:'Уменьшенная копия P082',170:'Точная копия P154'}[id];
    return {id:p.code,path:p.path,title:p.title,w:p.w,h:p.h,copy};
   }));
  }
 }
 if(window.atlas){
  const kinds={photograph:'Фото',plan:'План',drawing:'Рисунок',postcard:'Открытка',engraving:'Гравюра',painting:'Живопись',lithograph:'Литография',other:'Другое'};
  const known=new Set(window.atlas.map(a=>a[9]));
  for(const [kind,v,url,y,z,holder] of extra){
   if(!known.has(v.id))window.atlas.push([kinds[kind]||kind,v.title||v.id,v.path,holder||'','',url,v.thumb,y,z,v.id,false,'']);
  }
  // Match whole files only. A page inside a duplicated PDF has its own identity.
  const paths=new Map();
  for(const group of duplicates){
   const key=group.find(p=>units.has(p))||group[0];
   for(const path of group)paths.set(path,key);
  }
  window.fileKey=path=>paths.get(path);
 }
 window.showPictures=(parent,unit,id,local)=>{
  for(const v of unit.items){
   if(v.id===id)continue;
   const a=document.createElement('a');
   a.href=local(v.path);a.target='_blank';a.rel='noopener noreferrer';
   a.style.cssText='display:block;clear:both;margin:10px 0;font-size:13px';
   if(!v.copy){
    const img=document.createElement('img');
    img.loading='lazy';img.alt=v.title||v.id;img.src=local(v.thumb||v.path);
    img.style.cssText='display:block;width:100%;height:174px;object-fit:contain;background:#e6e5dc;margin-bottom:5px';
    a.append(img);
   }
   a.append([v.id,v.w+' × '+v.h,v.copy||v.title].filter(Boolean).join(' · '));
   parent.append(a);
  }
 };
})();
