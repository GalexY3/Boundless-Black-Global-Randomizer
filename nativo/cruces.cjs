// Reuse the published battle driver, replacing only the team generator.
const fs=require('fs'),path=require('path');
const source=fs.readFileSync(path.join(__dirname,'test-showdown.cjs'),'utf8').replaceAll('\r\n','\n').split('for(let n=+start;')[0];
if(!source.endsWith('}\n'))throw Error('Driver changed');
const run=new Function('require','process','roster',source+`
const rows=[];
for(let n=+start;n<+start+(+count);n++){
 const t=roster[n%roster.length],seed=[23,n>>>16,n&65535,Math.imul(n,40503)&65535];
 const opponent=structuredClone(roster[(n+1+Math.floor(n/roster.length)%21)%roster.length].team).slice(0,t.team.length);
 opponent.forEach((p,i)=>{p.level=t.team[i].level;});
 const result=battle(seed.slice(),[t.team.slice(0,opponent.length),opponent],0);
 rows.push([n,t.id,result]);
}
console.log(JSON.stringify({rows,wins:stats.wins,losses:stats.losses,draws:stats.draws,requests:stats.requests,rejects:stats.rejectReasons}));
`);
run(require,process,JSON.parse(fs.readFileSync('local/roster.json')));

