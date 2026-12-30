import fs from 'node:fs';
const regions=JSON.parse(fs.readFileSync(new URL('./regions.json',import.meta.url)));
const rules=new Map([['ecuador_cost_ecuador','EC'],['mexico_cost_jalisco','MX'],['indonesia_cost_ntb','ID']]);
// Ray casting on the Natural Earth land polygons, including holes. Borderline
// and offshore cases need a project authority, never a nearest-point guess.
function insideRing([x,y],ring){
 let hit=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j];
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;
 }
 return hit;
}
function contains(region,p){
 return regions[region].some(([outer,...holes])=>insideRing(p,outer)&&!holes.some(h=>insideRing(p,h)));
}
export function derive(source,locations){
 const region=rules.get(source);
 if(!region||!Array.isArray(locations)||!locations.length)return null;
 const points=[],orders=new Set();
 const hold={order:'review',points:[]};
 for(const l of locations){
  const g=l?.geometry,p=g?.coordinates;
  if(g?.type!=='Point'||!Array.isArray(p)||![2,3].includes(p.length)||!p.every(Number.isFinite))return hold;
  const [x,y,...z]=p, reverse=[y,x,...z];
  const forward=contains(region,p),backward=contains(region,reverse);
  if(forward===backward)return hold;
  points.push(forward?[...p]:reverse);
  orders.add(forward?'asPublished':'reversed');
 }
 return orders.size===1?{order:[...orders][0],points}:hold;
}
