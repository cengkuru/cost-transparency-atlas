import fs from 'node:fs';
import readline from 'node:readline';
import {gzipSync} from 'node:zlib';
import {derive} from './coordinate-order.mjs';
const audit=JSON.parse(fs.readFileSync('data/raw/audit.json'));
const snap=JSON.parse(fs.readFileSync('data/generated/snapshots/'+audit.snapshot+'.json'));
const lookup=new Map(snap.projects.map((p,i)=>[p.sourceId+'|'+p.id,i]));
const batch=[],seen=new Set();
for(const r of audit.results)r.reversed=0;
for await(const line of readline.createInterface({input:fs.createReadStream('data/raw/geometry.ndjson')})){
 const x=JSON.parse(line);
 if(!x.swapped)continue;
 const i=lookup.get(x.source+'|'+x.id);
 if(i===undefined||seen.has(i))throw Error('Invalid project link');
 seen.add(i);
 const result=derive(x.source,x.locations);
 if(!result||result.order==='asPublished')throw Error('Investigate publisher change');
 if(result.order==='reversed')audit.results.find(r=>r.id===x.source).reversed++;
 batch.push([i,x.locations.map(l=>l.geometry.coordinates)]);
}
if(seen.size!==audit.results.reduce((n,r)=>n+r.swapped,0))throw Error('Audit count mismatch');
fs.writeFileSync('data/raw/coordinate-input.json.gz',gzipSync(JSON.stringify({snapshot:audit.snapshot,batch}),{level:9}));
fs.writeFileSync('data/raw/reviewed.json',JSON.stringify(audit,null,2));
