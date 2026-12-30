import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const get=p=>JSON.parse(fs.readFileSync('assurance/'+p+'.json'));
test('audit covers all saved records and separates Saka IDs',()=>{
 const a=get('audit');
 assert.equal(a.results.reduce((n,r)=>n+r.total,0),39443);
 assert.equal(new Set(a.cases.map(c=>c.id)).size,2);
 assert.equal(a.cases[0].title,a.cases[1].title);
 for(const r of a.results)assert.ok(r.total>=r.matched&&r.matched>=r.located&&r.located>=r.shape&&r.shape>=r.candidate&&r.period>=r.candidate);
});
test('each comparison uses one footprint and distinct dates',()=>{
 const scenes=get('images');
 for(const site of ['Isimba','Karuma','Saka','Water']){
  const list=Object.entries(scenes).filter(([key])=>key.startsWith(site)).map(([,v])=>v);
  assert.ok(list.length>=2);
  assert.equal(new Set(list.map(a=>new URL(a.url).searchParams.get('BBOX'))).size,1);
  assert.equal(new Set(list.map(a=>a.date)).size,list.length);
  for(const s of list)assert.equal(new URL(s.url).searchParams.get('TIME'),s.date);
 }
});
import {derive} from '../scripts/coordinate-order.mjs';
import {project} from '../scripts/metrics.mjs';
const ec='ecuador_cost_ecuador',ntb='indonesia_cost_ntb';
const point=coordinates=>({geometry:{type:'Point',coordinates}});
test('source preserved, normalised output idempotent, height preserved',()=>{
 const loc=[point([-2.9005,-79.0045,2500])];
 const input=structuredClone(loc);
 const output=derive(ec,loc);
 assert.deepEqual(loc,input);
 assert.deepEqual(output,{order:'reversed',points:[[-79.0045,-2.9005,2500]]});
 assert.equal(derive(ec,output.points.map(point)).order,'asPublished');
 assert.equal(project({locations:loc},{id:ec,publisher:{country:'EC'}}).locationReview.order,'reversed');
});
test('unknown, mixed, malformed and out-of-area points cannot create an asset',()=>{
 assert.equal(derive('uganda_gpp',[point([1,32])]),null);
 for(const a of [[point([0,0])],[point([0.46645,-76.98719])],[point(['-2',-79])],[point([-2.9005,-79.0045]),point([-79.0045,-2.9005])],[point([-2.9005,-79.0045]),{}]])
  assert.deepEqual(derive(ec,a),{order:'review',points:[]});
 assert.equal(derive(ntb,[point([-8.589685,116.12713]),point([0,0])]).order,'review');
});
test('all flagged records balance across publishers',()=>{
 const r=get('audit').results;
 assert.equal(r.reduce((n,p)=>n+p.swapped,0),36967);
 assert.equal(r.reduce((n,p)=>n+p.reversed,0),35904);
});
