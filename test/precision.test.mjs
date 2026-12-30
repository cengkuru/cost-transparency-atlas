import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {precisionTracker} from '../scripts/precision.mjs';
import {coverage} from '../layers.mjs';
const loc=(...coordinates)=>({geometry:{type:'Point',coordinates}});
const metric=(precision,records)=>coverage({precision,insights:{available:true,population:{records}}},'precision');
test('one vote per record, shared XY ignores height and repeated points within a record',()=>{
 const t=precisionTracker('uganda_gpp','ug');
 t.add([loc(32,1),loc(32,1)]);t.add([loc(32,1,99)]);t.add([loc(33,1)]);
 t.add([{...loc(33,2),description:'Northern Region'}]);t.add([{description:'Kampala'}]);t.add([]);t.add([loc(1,32)]);
 assert.deepEqual(t.summary().counts,{shape:0,point:1,shared:2,regional:1,text:1,review:1,absent:1});
 assert.deepEqual(metric(t.summary(),10),{count:1,total:7,unit:'matched records'});
});
test('published and derived axes count as the same point',()=>{
 const t=precisionTracker('ecuador_cost_ecuador','EC');
 t.add([loc(-2.9005,-79.0045)]);t.add([loc(-79.0045,-2.9005)]);
 assert.equal(t.summary().counts.shared,2);
 assert.equal(metric(t.summary(),2).count,0);
});
test('missing evidence, invalid counts and no matches stay unavailable',()=>{
 const t=precisionTracker('uganda_gpp','ug');
 for(const x of [undefined,t.summary(),{...t.summary(),matched:3}])assert.ok(metric(x,3).reason);
});
test('saved geographic breakdown reconciles with all matched publishers',()=>{
 const a=JSON.parse(fs.readFileSync('assurance/precision.json'));
 const b=JSON.parse(fs.readFileSync('assurance/audit.json'));
 assert.equal(a.snapshot,b.snapshot);
 for(const r of b.results){
  const g=a.publishers[r.id];assert.equal(g.sourceHash,r.hash);
  assert.equal(g.matched,r.matched);assert.equal(Object.values(g.counts).reduce((x,y)=>x+y),r.matched);
 }
 assert.equal(a.publishers.ecuador_cost_ecuador.counts.shared,32741);
 assert.equal(a.publishers.uganda_gpp.counts.regional,52);
});
