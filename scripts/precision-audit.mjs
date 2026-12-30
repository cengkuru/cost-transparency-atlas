import fs from 'node:fs';
import readline from 'node:readline';
import {precisionTracker} from './precision.mjs';
const read=f=>JSON.parse(fs.readFileSync(f));
const audit=read('data/raw/audit.json');
const snap=read('data/generated/snapshots/'+audit.snapshot+'.json');
const trackers=new Map(),keys=new Set(snap.projects.map(r=>r.sourceId+'|'+r.id));
for(const p of snap.publishers)if(p.available)trackers.set(p.id,precisionTracker(p.id,p.country));
for await(const l of readline.createInterface({input:fs.createReadStream('data/raw/geometry.ndjson')})){
 const x=JSON.parse(l);
 if(!keys.delete(x.source+'|'+x.id))throw Error('Unmatched or duplicate project');
 trackers.get(x.source).add(x.locations);
}
const publishers={};
for(const p of audit.results){
 const score=trackers.get(p.id).summary();
 if(score.matched!==p.matched)throw Error(p.id);
 publishers[p.id]={...score,sourceHash:p.hash};
}
fs.writeFileSync('data/raw/precision.json',JSON.stringify({snapshot:audit.snapshot,date:audit.date,publishers},null,2));
