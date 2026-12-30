export const layers = [
  {id:'precision',name:'Geographic precision',rule:'Share of matched records with unshared geometry after screening. A unique coordinate can still be a locality.'},
  {id:'budget', name:'Budget', rule:'Records with a numeric budget and currency, including zero.'},
  {id:'stages', name:'Project stage', rule:'Records with a stated project stage.'},
  {id:'procurement', name:'Procurement method', rule:'Contracting process entries with a stated procurement method. One project can have several entries.'}
];

export function coverage(p, id) {
  const x = p.insights;
  if (p.excluded || !x?.available) return {reason:p.excluded ? 'Metadata only' : 'Unavailable'};
  if(id==='precision'){
    const g=p.precision,c=g?.counts;
    if(!g||g.version!==1||!c)return {reason:'Not assessed'};
    const keys=['shape','point','regional','shared','text','absent','review'];
    if(!Number.isSafeInteger(g.matched)||g.matched>x.population.records||keys.some(k=>!Number.isSafeInteger(c[k])||c[k]<0)||keys.reduce((n,k)=>n+c[k],0)!==g.matched)return {reason:'Unavailable'};
    if(!g.matched)return {reason:'No matches'};
    return {count:c.point+c.shape,total:g.matched,unit:'matched records'};
  }
  const processes = id === 'procurement';
  const total = processes ? p.procurement?.processEntries : x.population.records;
  const unit = processes ? 'process entries' : 'records';
  if (!Number.isSafeInteger(total) || total < 0) return {reason:'Unavailable'};
  if (!total) return {reason:'No ' + unit};
  const missing = processes ? (p.procurement.methods?.Unstated ?? 0) : x.stages?.unstatedRecords;
  if (processes && (!p.procurement.methods ||
      Object.values(p.procurement.methods).some(n=>!Number.isSafeInteger(n) || n<0) ||
      Object.values(p.procurement.methods).reduce((a,b)=>a+b,0) !== total)) return {reason:'Unavailable'};
  const count = id === 'budget' ? x.budgets?.usableRecords : total - missing;
  if (!Number.isSafeInteger(count) || count < 0 || count > total) return {reason:'Unavailable'};
  return {count,total,unit};
}
