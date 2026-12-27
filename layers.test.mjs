import test from 'node:test';
import assert from 'node:assert/strict';
import {coverage} from './layers.mjs';
import {calculatePublisherInsights} from './publisher-insights.mjs';
import {readFileSync} from 'node:fs';
const insights=calculatePublisherInsights({id:'x'},[{sourceId:'x',status:'completion',budget:{amount:0,currency:'UGX'}},{sourceId:'x',status:'Unstated'}]);
test('zero budget is usable and unstated stage is missing',()=>{
  for(const id of ['budget','stages']) assert.deepEqual(coverage({insights},id),{count:1,total:2,unit:'records'});
});
test('saved methods use process denominators, including unstated',()=>{
  const data=JSON.parse(readFileSync(new URL('./data/procurement-evidence.json',import.meta.url)));
  for(const procurement of Object.values(data.publishers)){
    const v=coverage({insights,procurement},'procurement');
    if(!procurement.processEntries) assert.equal(v.reason,'No process entries');
    else {
      assert.equal(v.total,procurement.processEntries);
      assert.equal(v.count,Object.entries(procurement.methods).reduce((sum,[key,n])=>key==='Unstated'?sum:sum+n,0));
    }
  }
});
test('absent, inconsistent and excluded evidence never becomes zero coverage',()=>{
  for(const procurement of [undefined,{processEntries:3,methods:{open:1}}]) assert.ok(coverage({insights,procurement},'procurement').reason);
  assert.ok(coverage({insights,excluded:true},'budget').reason);
});
