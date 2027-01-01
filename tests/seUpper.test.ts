import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Solids} from '../lib/town/solids.ts';
import {toLngLat} from '../lib/town/coordinates.ts';
import {seFlights,station,guards,deck,base} from '../lib/town/monuments/seUpper.ts';
import {stairRooms,stairHeight,cells} from '../lib/town/monuments/seStairs.ts';
import {access} from '../lib/town/monuments/altaAccess.ts';
import {links,nortePlot,norteYear} from '../lib/town/monuments/seNorte.ts';
import type {House,Monument} from '../lib/town/city.ts';

const models:Monument[]=JSON.parse(readFileSync(new URL('../data/monuments.json',import.meta.url),'utf8'));
for(const year of [100,650,1000,1185,1395,1500,1570,1660,1777,1873,1934,2026]){
  test('Sé Velha, '+year+' — continuous landings and separate floors',()=>{
    const monuments=models.filter(m=>m.kind==='seVelhaCloister' && m.from<=year && (!m.to||m.to>year)).map(m=>({...m,turn:180,at:[0,0] as const,floor:67.6}));
    const s=new Solids({year,houses:[],walls:[],monuments});
    const ground=()=>67.6;
    if(year<1218){
      assert.equal(s.cloisterFloor(-12,-19,75.3),null);
      assert.equal(seFlights(year).length,0);
      return;
    }
    assert.equal(s.cloisterFloor(12.5,-19,69.42),null);
    assert.equal(s.cloisterFloor(12.5,-19,75.3),73.6);
    assert.equal(s.cloisterFloor(0,-15,75.3),null);
    assert.equal(s.blocked(toLngLat(12.5,-19),69.42,ground),false);
    assert.equal(s.blocked(toLngLat(12.5,-19),75.3,ground),false);
    assert.equal(s.blocked(toLngLat(12.5,-19),73.3,ground),true);
    for(const f of seFlights(year)){
      const len=station(f,f.count);
      for(const sign of [1,-1]){
        let feet=67.6+(sign>0?base:deck);
        for(let i=0;i<=200;i++){
          const d=(sign>0?i:200-i)*(len+.4)/200-.2;
          const x=f.x+d*f.dx,z=f.z+d*f.dz;
          const next=s.cloisterFloor(x,z,feet+1.7)??s.raisedFloor(x,z,67.6,ground)!;
          assert.ok(Math.abs(next-feet)<.2,[f.name,d,next,feet].join(','));
          assert.equal(s.blocked(toLngLat(x,z),next+1.7,ground),false,[f.name,d,x,z,next].join(','));
          assert.equal(s.top(toLngLat(x,z),ground),null);
          feet=next;
        }
      }
      const [x,z,X,Z]=guards(f)[0];
      assert.ok(s.blocked(toLngLat((x+X)/2,(z+Z)/2),72,ground));
    }
  });
}

test('Rua do Norte — two distinct passages, no shortcut through the intervening room',()=>{
  const house:House={seed:nortePlot,at:[-74.47,58.67],turn:85,w:20.87,d:10.17,
    floor:74.35,foot:68.83,floors:2,kind:'palace',
    outline:[[-73.6,69.1],[-75.4,48.3],[-85,48],[-82.9,79.1],[-74.6,78]]};
  const monuments=models.filter(m=>m.id==='se-velha-cloister').map(m=>({...m,at:[-116.2,65.8] as const,turn:265.7,floor:67.6}));
  const ground=(_:number,z:number)=>z<58?73.08:75.56;
  const s=new Solids({year:norteYear,houses:[house],monuments,walls:[]});
  for(const l of links){
    let h=73.6;
    for(let x=-87;x<l.end;x+=.05){
      const y=s.cloisterFloor(x,l.z,h+1.7)??s.raisedFloor(x,l.z,68,ground)!;
      assert.ok(Math.abs(y-h)<.171,[x,l.z,h,y].join(','));
      assert.equal(s.blocked(toLngLat(x,l.z),y+1.7,()=>68),false);
      h=y;
    }
    assert.ok(Math.abs(h-(73.6+l.steps*l.rise))<.001);
    assert.ok(s.blocked(toLngLat(-79,l.z),l.ceiling+.2,()=>68));
  }
  assert.ok(s.blocked(toLngLat(-79,58),75.3,()=>68));
  const other=new Solids({year:1570,houses:[house],monuments,walls:[]});
  for(const l of links)assert.ok(other.blocked(toLngLat(-79,l.z),75.3,()=>68));
});

test('Choir turn, the shared landing and the nine steps belong to different phases',()=>{
  for(const year of [100,650,1000,1185,1395,1500,1570,1660,1777,1873,1934,2026]){
    const rooms=stairRooms('se-velha',year);
    const stairs=access('se-velha',year);
    assert.equal(stairs.some(r=>r.steps===6),[1500,1570,1660,1777,1873].includes(year));
    assert.equal(rooms.some(r=>r.name==='turn'),[1500,1570,1660,1777,1873].includes(year));
    assert.equal(rooms.find(r=>r.name==='nine')?.steps,[1500,1570,1660].includes(year)?9:undefined);
    assert.equal(stairRooms('se-velha-cloister',year).some(r=>r.name==='stone'),[1395,1500,1570,1660].includes(year));
    assert.equal(stairRooms('se-velha-bell-tower-foot',year).length,0);
  }
});
test('Every tread on the way to the choir, house and belfry is distinct from the storeys above and below',()=>{
  for(const year of [1395,1500,1570,1660,1777,1873]){
    for(const id of ['se-velha','se-velha-cloister','se-velha-bell-tower']){
      const rooms=stairRooms(id,year);
      for(const room of rooms){
        for(const {box:[l,t,r,b],y} of cells(room)){
          for(const d of [-.21,0,.21]){
            const h=stairHeight(rooms,(l+r)/2,(t+b)/2,y+1.7+d);
            assert.equal(h,y,year+' '+room.name);
          }
          assert.equal(stairHeight(rooms,(l+r)/2,(t+b)/2,y+1.7+1),null);
        }
      }
    }
  }
});

test('The former ceiling of the lower entrance cannot catch the descent from the chapter walk',()=>{
  const monuments=models.filter(m=>['se-velha','se-velha-cloister','se-velha-cloister-upper'].includes(m.id)).map(m=>({...m,floor:m.floor!}));
  const s=new Solids({year:1660,houses:[],walls:[],monuments});
  const ground=()=>65;
  const church=monuments.find(m=>m.id==='se-velha')!;
  const a=church.turn*Math.PI/180;
  let eye=75;
  for(let i=0;i<100;i++){
    const u=12.3-i*.05,v=-17.6;
    const x=church.at[0]-u*Math.cos(a)+v*Math.sin(a),z=church.at[1]-u*Math.sin(a)-v*Math.cos(a);
    const p=toLngLat(x,z);
    const h=s.cloisterFloor(x,z,eye);
    assert.ok(h!=null);
    const target=h+1.7;
    assert.ok(Math.abs(eye-target)<.181);
    assert.equal(s.verticalStop(p,eye,target,ground),target);
    assert.equal(s.blocked(p,target,ground),false);
    eye=target;
  }
  assert.ok(Math.abs(eye-73.38)<.001);
});

test('One walks from the stone stair past the ringer’s room into the bell tower, and nowhere falls or meets a wall',()=>{
  for(const year of [1395,1500,1570,1660]){
    const find=(id:string)=>models.find(m=>m.id===id)!;
    const cloister={...find('se-velha-cloister'),floor:67.6},tower={...find('se-velha-bell-tower'),floor:70};
    const s=new Solids({year,houses:[],walls:[],monuments:[cloister,tower]}),ground=()=>67.6;
    const of=(m:Monument,x:number,z:number):[number,number]=>{const a=m.turn*Math.PI/180;return [m.at[0]-Math.cos(a)*x+Math.sin(a)*z,m.at[1]-Math.sin(a)*x-Math.cos(a)*z];};
    const way=[of(cloister,19.3,-5.2),of(cloister,19.3,-4.1),of(cloister,22.55,-4.1),of(cloister,22.55,-7.4),of(cloister,25.4,-7.4),of(cloister,22.55,-7.4),of(cloister,22.55,-4.1),of(cloister,25.4,-4.1),of(cloister,25.4,-2.9),of(tower,-6.4,-6.81),of(tower,-4.8,-6.81),of(tower,-4.8,-10.44)];
    let feet=80.4;
    for(let i=0;i+1<way.length;i++)for(let j=0;j<=60;j++){
      const x=way[i][0]+(way[i+1][0]-way[i][0])*j/60,z=way[i][1]+(way[i+1][1]-way[i][1])*j/60;
      const y=s.cloisterFloor(x,z,feet+1.7)??s.raisedFloor(x,z,67.6,ground)!;
      assert.ok(Math.abs(y-feet)<.36,[year,i,j,y,feet].join(','));
      assert.equal(s.blocked(toLngLat(x,z),y+1.7,ground),false,[year,i,j,x.toFixed(2),z.toFixed(2),y].join(','));
      feet=y;
    }
    assert.ok(Math.abs(feet-80.4)<.01);
  }
});
