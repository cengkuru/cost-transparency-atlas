import {derive} from './coordinate-order.mjs';
const boxes={ug:[29,-1.6,35.2,4.4],ec:[-92,-5.2,-75,1.8],ng:[2,4,15,14],mw:[32,-18,36,-9],zm:[21,-19,34,-8],mz:[30,-27,41,-10],cr:[-87.2,5,-82,11.5],mx:[-119,14,-86,33],id:[94,-12,142,7],gh:[-4,4,2,12]};
export function precisionTracker(id,country){
 const box=boxes[country.toLowerCase()];
 const point=a=>box&&Array.isArray(a)&&[2,3].includes(a.length)&&a.every(Number.isFinite)&&a[0]>=box[0]&&a[0]<=box[2]&&a[1]>=box[1]&&a[1]<=box[3];
 const xy=p=>p.slice(0,2).join(',');
 const line=(a,k=2)=>Array.isArray(a)&&a.every(point)&&new Set(a.map(xy)).size>=k;
 const ring=a=>line(a,3)&&xy(a[0])===xy(a.at(-1));
 const rows=[],freq=new Map();
 function read(locations){
  if(locations==null||Array.isArray(locations)&&!locations.length)return 'absent';
  if(!Array.isArray(locations))return 'review';
  const g=locations.map(l=>l?.geometry).filter(g=>g!=null);
  if(!g.length)return locations.some(l=>l?.description?.trim?.()||Object.values(l?.address??{}).some(Boolean)||l?.gazetteer?.identifiers?.length)?'text':'absent';
  const d=derive(id,locations);
  if(d?.order==='review')return 'review';
  const keys=new Set();
  for(const [i,{type,coordinates}] of g.entries()){
   const a=d?d.points[i]:coordinates;
   if(type==='Point'&&point(a))keys.add('P'+xy(a));
   else if(type==='LineString'&&line(a))keys.add('L'+a.map(xy).join(';'));
   else if(type==='Polygon'&&Array.isArray(a)&&a.length&&a.every(ring))keys.add('A'+a.map(r=>r.map(xy).join(';')).join('|'));
   else return 'review';
  }
  const broad=locations.some(l=>/\bregion$/i.test(String(l?.description??'').trim()));
  return {keys,broad};
 }
 return {
  add(locations){
   const row=read(locations);rows.push(row);
   if(typeof row!=='string')for(const k of row.keys)freq.set(k,(freq.get(k)||0)+1);
  },
  summary(){
   const c={shape:0,point:0,shared:0,regional:0,text:0,review:0,absent:0};
   for(const r of rows){
    if(typeof r==='string'){c[r]++;continue}
    if(r.broad)c.regional++;
    else if([...r.keys].some(k=>freq.get(k)>1))c.shared++;
    else if([...r.keys].some(k=>k[0]!=='P'))c.shape++;
    else c.point++;
   }
   return {version:1,matched:rows.length,counts:c,distinctPoints:[...freq.keys()].filter(k=>k.startsWith('P')).length};
  }
 };
}
