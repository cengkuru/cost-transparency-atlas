import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=name=>JSON.parse(fs.readFileSync(name));
const audit=read('assurance/audit.json'),images=read('assurance/images.json');
const snap=read('data/generated/snapshots/'+audit.snapshot+'.json');
if(audit.results.length!==snap.publishers.filter(p=>p.available).length||audit.results.some(r=>!snap.publishers.find(p=>p.available&&p.id===r.id&&r.total===p.recordCount&&p.downloadUrl===r.source)||r.matched>r.total||r.candidate>r.matched)||new Set(audit.results.map(r=>r.id)).size!==audit.results.length||audit.cases.length!==2||audit.cases.some(c=>c.budget.amount!==76782415168||c.budget.currency!=='UGX'))throw Error('Audit mismatch');
if(Object.keys(images).length!==11)throw Error('Incomplete comparison');
for(const [name,scene] of Object.entries(images)){
 const b=fs.readFileSync('assurance/'+name+'.png');
 if(createHash('sha256').update(b).digest('hex')!==scene.hash||b.readUInt32BE(0)!==0x89504e47||b.readUInt32BE(16)!==480||b.readUInt32BE(20)!==480||!name.endsWith(scene.date))throw Error('Invalid scene');
 scene.src='data:image/png;base64,'+b.toString('base64');
}
const data=JSON.stringify({images,audit}).replaceAll('<','\\u003c');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/assurance.html',fs.readFileSync('assurance/template.html','utf8').replace('/*DATA*/',()=>data));

// Reproduce the derived file from frozen source pairs. Never modify a saved record.
import {gunzipSync} from 'node:zlib';
import {derive} from './coordinate-order.mjs';
const input=JSON.parse(gunzipSync(fs.readFileSync('assurance/coordinate-input.json.gz')));
if(input.snapshot!==snap.snapshotId)throw Error('Coordinate snapshot mismatch');
const seen=new Set(),counts=new Map(),rows=[];
for(const [i,pairs] of input.batch){
 const p=snap.projects[i];
 if(!p||seen.has(i))throw Error('Ambiguous project reference');
 seen.add(i);
 const r=derive(p.sourceId,pairs.map(coordinates=>({geometry:{type:'Point',coordinates}})));
 if(!r||r.order==='asPublished')throw Error('Unexpected coordinate order');
 const count=counts.get(p.sourceId)||[0,0];count[0]++;count[1]+=Number(r.order==='reversed');counts.set(p.sourceId,count);
 rows.push({publisher:p.sourceId,id:p.id,...r});
}
for(const p of audit.results){
 const [n,changed]=counts.get(p.id)||[0,0];
 if(n!==p.swapped||changed!==p.reversed)throw Error('Check derived totals '+p.id);
}
fs.writeFileSync('dist/coordinate-review.json',JSON.stringify({
 snapshot:audit.snapshot,retrieved:audit.date,units:'WGS84 longitude, latitude. Context only. Empty arrays require review.',
 boundaries:'Natural Earth 1:10m admin 1. Ecuador, MX-JAL, ID-NB.',
 publishers:audit.results.filter(p=>p.swapped).map(({id,publisher,source,licence,hash})=>({id,publisher,source,licence,hash})),rows
}));
