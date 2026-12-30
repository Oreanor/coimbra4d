import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

test('medieval map switches both dates and preserves links and review details across filters',()=>{
  const read=file=>fs.readFileSync(new URL('../sites/catalog/early-coimbra/'+file,import.meta.url),'utf8');
  const page=read('medieval.html');
  const item=()=>({dataset:{},style:{},setAttribute(name,value){this[name]=value;},options:[],add(opt){this.options.push(opt);}});
  const els=Object.fromEntries([...page.matchAll(/ id="(.*?)"/g)].map(m=>[m[1],item()]));
  els.filter.value='all';
  const buttons=[...page.matchAll(/data-year="(.)"/g)].map(m=>({...item(),dataset:{year:m[1]}}));
  const key={},context={document:{getElementById:id=>els[id],querySelectorAll:()=>buttons},location:{hash:''},
    URLSearchParams, window:{addEventListener:(k,v)=>key[k]=v}, Option:function(label,value){this.label=label;this.value=value}};
  vm.runInNewContext([...page.matchAll(/<script src="(.*?)"/g)].map(m=>read(m[1])).join('\n'),context);
  const {marks}=vm.runInNewContext('medievalPlans',context);
  const run=vm.runInNewContext('(p,i)=>{phase=i; closeUp=true; medievalInfo(p); return reviewOverlay(p)}',context);
  assert.equal(els.plot.options.length,marks.length);
  const forward=vm.runInNewContext(read('to-1500.js')+'\nto1500',context);
  for (const [i,p]of marks.entries()){
    assert.equal(els.plot.options[i].value,i);
    assert.ok(!els.plot.options[i].label.includes('undefined'));
    if(p.earlier && p.next.length)assert.ok(forward[p.earlier].includes(p.seed));
    if(p.mate)assert.equal(marks.find(m=>m.seed===p.mate).mate,p.seed);
    if(p.inspected) for (const year of [0,1]) {
      const overlay=run(p,year);
      assert.ok(overlay.includes('gateway'));
      assert.equal(overlay.includes('priorLine'),!!p.inspected.earlier);
      assert.ok(els.recheck.innerHTML.includes(p.inspected.outcome));
      const m=p.inspected.individual;
      if (m) {
        assert.ok(els.recheck.innerHTML.includes(m.note));
        const sheet='../../coimbra-timeline/dossiers/coimbra-1185-1500-56-'+Math.ceil(m.n/14)+'.png';
        assert.ok(els.recheck.innerHTML.includes(sheet));
        assert.ok(fs.existsSync(new URL('../sites/catalog/early-coimbra/'+sheet,import.meta.url)));
        assert.ok(els.recheck.innerHTML.includes('coimbra-1185-1500-56.md#'+m.ref));
        if(m.revisit) {
          if(m.revisit.plan1857) {
            assert.ok(els.recheck.innerHTML.includes('coimbra-1185-1500-14.md#n'+m.n+'"'));
            assert.ok(els.recheck.innerHTML.includes(m.revisit.plan1857.source));
          }
          if(m.revisit.deeds) {
            assert.ok(els.recheck.innerHTML.includes('coimbra-1185-1500-17.md#n'+m.n+'"'));
            assert.ok(els.recheck.innerHTML.includes(m.revisit.deeds.source));
          }
          if(m.revisit.archive) {
            assert.ok(els.recheck.innerHTML.includes('coimbra-1185-1500-24.md#n'+m.n+'"'));
            assert.ok(els.recheck.innerHTML.includes(m.revisit.archive.source));
          }
          if(m.revisit.survey) {
            assert.ok(els.recheck.innerHTML.includes('coimbra-1185-1500-32.md#n'+m.n+'"'));
            assert.ok(els.recheck.innerHTML.includes(m.revisit.survey.source));
          }
          assert.ok(overlay.includes('class="approach"'));
          assert.ok(els.recheck.innerHTML.includes('coimbra-1185-1500-36.md#n'+m.n+'"'));
          assert.ok(els.recheck.innerHTML.includes('Условный проход · '+(year?1500:1185)));
          assert.ok(overlay.includes('Вход в '+(year?1500:1185)+' году'));
        }
      }
      assert.ok(!/undefined|NaN/.test(els.recheck.innerHTML+overlay));
    }
  }
  vm.runInNewContext('closeUp=false',context);
  const groups={
    manual:m=>m.inspected?.individual, checked:m=>m.inspected, resolved:m=>m.inspected?.outcome==='снято',
    open:m=>m.inspected?.outcome==='нужна проверка', terrain:m=>m.inspected?.outcome==='согласуется с рельефом',
    flagged:m=>m.next.length&&m.flags.length,quarry:m=>m.quarry,all:()=>true,
    plan1857:m=>m.inspected?.individual?.revisit?.plan1857,
    deeds:m=>m.inspected?.individual?.revisit?.deeds,
    archive:m=>m.inspected?.individual?.revisit?.archive,
    survey:m=>m.inspected?.individual?.revisit?.survey,
    revisit:m=>m.inspected?.individual?.revisit,
    front:m=>m.inspected&&m.flags.includes('фасад'),boundary:m=>m.inspected?.initial.includes('контакт соседей'),
    rise:m=>m.inspected&&m.flags.includes('высота пола')
  };
  for (const [,category] of page.matchAll(/<option value="(.*?)"/g)) {
    els.filter.value=category; els.filter.onchange();
    const options=els.plot.options;
    assert.equal(options.length,marks.filter(groups[category]??(m=>category===m.how)).length,category);
    if (category==='manual') {
      assert.equal(options.length,56);
      options.forEach((o,j)=>assert.ok(o.label.startsWith('№ '+(j+1)+' · ')));
    }
    if (category==='revisit' || category==='survey' || category==='archive' || category==='deeds' || category==='plan1857') {
      assert.equal(options.length,category==='plan1857'?14:category==='deeds'?17:category==='archive'?24:category==='survey'?32:36);
      for (const o of options) {
        assert.equal(Number(els.plot.value),o.value);
        els.next.onclick();
      }
      assert.equal(Number(els.plot.value),options[0].value);
    }
    const x=options.at(-1), p=marks[x.value];
    els.plot.value=x.value;els.plot.onchange();
    assert.ok(els.values.innerHTML.includes(p.seed));
    for (const k of ['4','5']) {
      key.keydown({key:k});
      assert.ok(els.caption.textContent.startsWith(k==='4'?'1185 год':'1500 год'));
      assert.ok(els.map.innerHTML.includes(' active'));
      assert.equal(els.map.innerHTML.includes('Педрейра · условная граница'),!!p.quarry && k==='5');
      assert.equal(els.recheck.hidden,!p.inspected);
    }
    els.next.onclick();els.prev.onclick();els.zoom.onclick();els.zoom.onclick();
  }
  context.location.hash='#923160611';key.hashchange();
  assert.ok(els.prior.innerHTML.includes('#1870433299'));
});
