// Deterministic, mocked persistence/lifecycle model; not a Bloxd integration test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const seconds=Number(process.argv[2]??60),reportPath=process.argv[3]??'references/c0nvict-leveling-fuzz-report.json';
if(!Number.isFinite(seconds)||seconds<=0)throw Error('Expected a positive duration in seconds');
let seed=0x16c0a17;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
const src=fs.readFileSync('improvements/c0nvict/src/leveling.js','utf8').replace(/^import .*?;\s*/,'').replace(/export const /g,'const ');
const stores=Array.from({length:16},()=>({lvl:1,lvlKills:0}));
const model=stores.map(()=>({level:1,kills:0,online:false}));
const api={getPlayerDbValue:(p,k)=>stores[p][k]??null,setPlayerDbValue:(p,k,v)=>{stores[p][k]=v},deletePlayerDbValue:(p,k)=>{delete stores[p][k]},setClientOption(){},sendMessage(){},playSound(){}};
const ctx=vm.createContext({api,playerLevel:{}});vm.runInContext(src+'\nglobalThis.h={onPlayerJoinLeveling,onMobKilledLeveling};',ctx);const h=ctx.h;
const start=Date.now(),end=start+seconds*1000;let operations=0,joins=0,kills=0,externalEdits=0,last=0;
while(Date.now()<end){const p=random()%stores.length,m=model[p],db=stores[p];if(!m.online){if(random()%3===0){db.lvl=1+random()%999;db.lvlKills=random()%10;externalEdits++}h.onPlayerJoinLeveling(p);m.level=db.lvl;m.kills=db.lvlKills;m.online=true;joins++}else if(random()%12===0){m.online=false}else{h.onMobKilledLeveling(p);if(m.level<999){m.kills++;if(m.kills>=10){m.level++;m.kills-=10}}kills++}assert.equal(db.lvl,m.level,`level mismatch at operation ${operations}`);assert.equal(db.lvlKills,m.kills,`kill mismatch at operation ${operations}`);operations++;const elapsed=Math.floor((Date.now()-start)/1000);if(elapsed>=last+60){last=elapsed;console.log(JSON.stringify({elapsedSeconds:elapsed,operations,joins,kills,externalEdits,seed}));}}
const report={durationRequestedSeconds:seconds,elapsedSeconds:(Date.now()-start)/1000,operations,joins,kills,externalEdits,finalSeed:seed,discrepancies:0,scope:'Deterministic mocked level/kill progression, leave/rejoin and external offline edits; no faults, concurrency, real API, or game integration.'};fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
