// 512k-character World Code target. Every rectangular block write is limited to 360 cells.
// LUCKY WORLD — EIGHT BIOMES: NATIVE TERRAIN, STRUCTURES, AUTOMATIC LOOT, TWO GLOBAL LEADERBOARDS.
// Separate Lucky world only. Native acceptance pending.

/* Shared asset and interaction definitions. Consumed by native build AND 3D Studio.
 * Concept textures/models are our proposals, never labelled recovered native art. */
const LW_ART5={version:5,opening:{duration:1.3,beats:[0,.26,.76,1.05,1.3]},winter:{sky:'#78adb7',ambient:'#b2d1d5',skyLight:'#d5eff0',fog:'#acced0',fogDistance:180,snowCount:12,snowInterval:8},islands:[{x:30,z:23,r:17,y:80},{x:-31,z:27,r:15,y:91},{x:9,z:-36,r:18,y:98}],cave:{mouth:[18,-5],center:[49,-5],radius:[15,10,12]},families:[
 {id:'fortune',name:'Fortune',color:'#f8c95b',pool:['Iron Bar','Gold Bar','Diamond','Moonstone'],particle:'yellowFirecrackerSmall',sound:'exp_collect'},
 {id:'tools',name:'Tools',color:'#68d6d4',pool:['Iron Pickaxe','Iron Axe','Iron Spade','Diamond Pickaxe'],particle:'cyanFirecrackerSmall',sound:'exp_collect'},
 {id:'weapon',name:'Weapon',color:'#f1747d',pool:['Iron Sword','Iron Bow','Diamond Sword','Arrow'],particle:'redFirecrackerSmall',sound:'exp_collect'},
 {id:'armour',name:'Armour',color:'#85a4ec',pool:['Iron Helmet','Iron Chestplate','Iron Boots','Iron Leggings'],particle:'blueFirecrackerSmall',sound:'exp_collect'},
 {id:'food',name:'Food',color:'#a2db76',pool:['Apple','Bread','Watermelon Slice','Gold Watermelon Slice'],particle:'greenFirecrackerSmall',sound:'eat'},
 {id:'building',name:'Building',color:'#e9b985',pool:['Building Lucky Block','Rare Building Lucky Block','Super Building Lucky Block','Glass'],particle:'orangeFirecrackerSmall',sound:'exp_collect'},
 {id:'potion',name:'Potion',color:'#c09bf1',pool:['Moonstone Fragment','Apple','Diamond','Moonstone'],particle:'purpleFirecrackerSmall',sound:'exp_levelup'},
 {id:'pet',name:'Pet',color:'#eab5e0',pool:['Apple','Wheat','Bread','Diamond'],particle:'pinkFirecrackerSmall',sound:'exp_collect'},
 {id:'evil',name:'Evil',color:'#db5c8a',pool:['Coal','Iron Sword','Gold Bar','Moonstone'],particle:'redFirecrackerSmall',sound:'ominousBellHit'},
 {id:'ultra',name:'Ultra',color:'#96efff',pool:['Diamond','Moonstone','Diamond Sword','Super Weapon Lucky Block'],particle:'cyanFirecrackerLarge',sound:'exp_levelup'},
 {id:'rare',name:'Rare',color:'#96d8ff',pool:['Diamond','Gold Bar','Rare Tools Lucky Block','Rare Weapon Lucky Block'],particle:'cyanFirecrackerSmall',sound:'exp_collect'},
 {id:'super',name:'Super',color:'#ceacff',pool:['Moonstone','Diamond','Super Armour Lucky Block','Super Potion Lucky Block'],particle:'purpleFirecrackerLarge',sound:'cashRegister'},
 {id:'gun',name:'Gun',color:'#b7c1ce',pool:['Ammo','M1911','MP40','M16','AK-47'],particle:'grayFirecrackerSmall',sound:'exp_collect'}],models:[
 {id:'web-slinger',name:'Wrist Web Slinger',group:'Equipment',kind:'slinger',color:'#ec596b',status:'Box-mesh assembly'},
 {id:'web-shooter',name:'Tri-shot Web Shooter',group:'Equipment',kind:'cartridge',color:'#80d6ed',status:'Box-mesh assembly'},
 {id:'venom-fang',name:'Venom Fang',group:'Equipment',kind:'blade',color:'#b99cec',status:'Proposed equipment appearance'},
 {id:'web-wings',name:'Web Wings',group:'Equipment',kind:'wings',color:'#eaf5ff',status:'Cosmetic proposal; native glider physics'},
 {id:'web-lasso',name:'Web Lasso',group:'Equipment',kind:'lasso',color:'#8dd7e6',status:'Proposed equipment appearance'},
 {id:'impact-web',name:'Impact Web',group:'Equipment',kind:'impact',color:'#f48f78',status:'Proposed equipment appearance'},
 {id:'lucky-miner',name:'Lucky Miner',group:'Equipment',kind:'pick',color:'#e9c47a',status:'Proposed pickaxe appearance'},
 {id:'webheart',name:'Webheart Catalyst',group:'Equipment',kind:'core',color:'#ef879e',status:'Box-mesh assembly'},
 {id:'hero',name:'Web Hero Suit',group:'Characters',kind:'hero',color:'#e65d70',status:'Concept mannequin, not an installed player skin'},
 {id:'chest',name:'Sanctuary Loot Chest',group:'Props',kind:'chest',color:'#e2b76f',status:'Native Loot Chest gameplay; proposed visual shell'},
 {id:'crystal',name:'Aether Crystal Cluster',group:'Props',kind:'crystal',color:'#a39af3',status:'Box-mesh assembly'},
 {id:'lamp',name:'Winter Path Lantern',group:'Props',kind:'lamp',color:'#ffcd83',status:'Emissive Box mesh, not a native point light'},
 {id:'obelisk',name:'Rift Obelisk',group:'Props',kind:'obelisk',color:'#e97ca7',status:'Box-mesh assembly'},
 {id:'beacon',name:'Lucky Core Beacon',group:'Props',kind:'beacon',color:'#ffd378',status:'Box-mesh assembly'}]};
function lwArtFamily5(b){const family=[0,1,2,3,4,5,6,7,8,9,10,11,12,2,2,3,3,1,1,5,5,4,4,6,6][b]||0;return LW_ART5.families[family];}
function lwArtTier5(b){return b===9?4:[11,14,16,18,20,22,24].includes(b)?3:[10,13,15,17,19,21,23].includes(b)?2:1;}
function lwModelParts5(kind){const a=[],add=(p,s,c,glow)=>a.push({position:p,size:s,color:c,glow:!!glow});const red='#e65d70',blue='#354c88',dark='#24334c',white='#dceef5',gold='#e9be71';
 if(kind==='hero'){add([0,1.35,0],[.7,.85,.35],red);add([0,2.05,0],[.48,.52,.46],red);for(const s of [-1,1]){add([s*.23,.48,0],[.29,.9,.32],blue);add([s*.54,1.35,0],[.28,.83,.3],red);add([s*.13,2.1,.237],[.17,.12,.015],white);}add([0,1.48,.19],[.19,.3,.025],dark);for(const s of [-1,1])for(let i=0;i<3;i++)add([s*(.13+i*.045),1.5+(i-1)*.13,.2],[.18,.035,.02],dark);}
 else if(kind==='slinger'){add([0,0,0],[1.1,.45,.8],dark);add([0,.26,0],[.82,.15,.65],red);for(const s of [-1,1])add([s*.38,.15,.32],[.16,.34,.22],white);add([0,.05,.46],[.36,.22,.2],white);add([0,.06,.57],[.19,.1,.025],'#84e3fa',true);for(let i=0;i<3;i++)add([-.3+i*.3,.36,-.08],[.17,.12,.27],gold);}
 else if(kind==='cartridge'){add([0,.16,0],[.68,.48,1.05],dark);add([0,-.32,-.18],[.27,.65,.32],blue);add([0,.46,-.12],[.45,.14,.68],white);for(let i=0;i<3;i++){const x=(i-1)*.24;add([x,.18,.68],[.18,.22,.48],white);add([x,.18,.94],[.12,.15,.06],'#69daf2',true);add([x,.47,-.16],[.14,.12,.42],'#69daf2');}add([.39,.2,-.15],[.15,.26,.45],gold);add([0,.57,.02],[.15,.08,.12],red);}
 else if(kind==='lasso'){add([0,0,0],[.3,.6,.3],dark);add([0,.4,0],[1.25,.16,.4],white);add([0,.4,.12],[.76,.42,.18],blue);for(const x of [-.53,.53])add([x,.42,.05],[.14,.6,.65],gold);for(let i=0;i<9;i++)add([-.4+i*.1,.42,.39],[.055,.46,.035],'#8dd7e6',true);add([-.51,.79,.25],[.17,.15,.23],gold);add([.51,.79,.25],[.17,.15,.23],gold);add([0,-.35,0],[.48,.14,.4],dark);}
 else if(kind==='impact'){add([0,.18,0],[1.35,.64,.83],dark);add([0,-.3,-.1],[.38,.46,.4],dark);for(const x of [-.37,.37]){add([x,.18,.6],[.48,.48,.55],'#b44e4b');add([x,.18,.9],[.37,.37,.1],gold);add([x,.18,.96],[.22,.22,.05],'#ff9770',true);add([x,.57,-.03],[.26,.16,.65],white);}for(const x of [-.8,.8])add([x,.18,-.05],[.18,.5,.66],red);add([0,.57,-.13],[.18,.13,.3],'#ff9770',true);}
 else if(kind==='core'){add([0,0,0],[.3,.65,.3],dark);add([0,.42,0],[.76,.2,.5],gold);add([0,.83,0],[.65,.65,.3],red,true);add([-.2,1.13,0],[.3,.25,.3],red,true);add([.2,1.13,0],[.3,.25,.3],red,true);add([0,.46,0],[.28,.24,.3],red,true);for(const x of [-.49,.49]){add([x,.85,0],[.12,.92,.45],white);add([x,1.35,0],[.2,.12,.45],gold);}add([0,-.38,0],[.55,.12,.5],gold);}
 else if(kind==='obelisk'){add([0,.15,0],[1.5,.3,1.4],dark);add([0,1.5,0],[.66,2.4,.66],'#533c67');add([0,2.83,0],[.43,.26,.43],'#9a5686');add([0,3.05,0],[.2,.2,.2],white,true);for(let i=0;i<4;i++){add([0,.7+i*.46,.343],[.36-i*.04,.1,.035],'#ed87c4',true);add([.343,.7+i*.46,0],[.035,.1,.3-i*.03],'#ed87c4',true);}for(const x of [-.54,.54])add([x,.56,0],[.19,.75,.8],'#826582');}
 else if(kind==='pick'){add([0,.7,0],[.14,1.4,.14],dark);add([0,1.45,0],[1.2,.19,.22],gold);add([.5,1.3,0],[.2,.35,.22],gold);}
 else if(kind==='blade'){add([0,.25,0],[.18,.65,.19],dark);add([0,.65,0],[.65,.13,.25],gold);add([0,1.3,0],[.21,1.25,.12],'#aaa2eb',true);add([0,1.99,0],[.1,.15,.1],white);}
 else if(kind==='wings'){add([0,0,0],[.4,.9,.3],red);for(const s of [-1,1])for(let i=0;i<6;i++)add([s*(.3+i*.24),-.12-i*.07,0],[.27,.8-i*.09,.06],i%2?white:'#729abb');}
 else if(kind==='chest'){add([0,.45,0],[1.8,.9,1.2],'#745638');add([0,.98,0],[1.9,.18,1.3],gold);for(const s of [-1,1])add([s*.62,.5,0],[.13,1,1.25],gold);add([0,.58,.65],[.25,.3,.09],gold,true);}
 else if(kind==='lamp'){add([0,1.3,0],[.18,2.6,.18],dark);add([0,2.6,0],[.8,.12,.8],gold);add([0,2.98,0],[.58,.65,.58],'#ffe0a0',true);add([0,3.38,0],[.9,.17,.9],dark);add([0,.08,0],[.7,.16,.7],dark);}
 else if(kind==='crystal'||kind==='obelisk'){for(let i=0;i<5;i++){const x=(i-2)*.32,h=i===2?2.5:1+((i*7)%4)*.25;add([x,h/2,(i%2)*.4],[.25,h,.25],kind==='crystal'?'#a69af7':'#704c78',kind==='crystal');add([x,h+.1,(i%2)*.4],[.15,.2,.15],white,true);}}
 else {add([0,.12,0],[1.7,.24,1.7],dark);add([0,.38,0],[1.2,.3,1.2],gold);add([0,1.4,0],[.7,.7,.7],kind==='core'?red:gold,true);for(const s of [-1,1]){add([s*.68,1.4,0],[.1,1.4,.1],white);add([0,1.4,s*.68],[.1,1.4,.1],white);}}
 return a;}

function lwOpeningPose5(t){return {height:Math.sin(Math.min(1,t/.76)*Math.PI/2)*1.15,rotation:t*4,scale:t>.76?Math.max(.02,1-(t-.76)*4):1,reveal:t>=.76&&t<1.3};}

// Tier styling is shared metadata; original PNG art is a proposal, not a forced native pack.
function lwTierStyle6(b){const tier=lwArtTier5(b),family=lwArtFamily5(b);return {tier,label:['','BASIC','RARE','SUPER','ULTRA'][tier],family:family.color,accent:['','#d5ba79','#8aebff','#f4ca70','#a4ffff'][tier],count:[0,4,6,8,10][tier],pattern:['','riveted','diamond-braced','crowned','radiant'][tier]};}
function lwToolAction6(kind,t){const u=Math.max(0,Math.min(1,(t-.18)/.76)),pulse=Math.sin(Math.PI*u),flight=Math.max(0,Math.min(1,(t-.3)/.58));return {kind,u,pulse,flight,active:t>=.18&&t<1.15,recoil:kind==='impact'?-.22*pulse:kind==='cartridge'?-.09*Math.abs(Math.sin(u*Math.PI*3)):kind==='slinger'?-.05*pulse:0,rotation:kind==='blade'?-1.2*pulse:kind==='pick'?-.65*pulse:0,spread:kind==='lasso'?.3+.9*pulse:kind==='impact'?.12+.48*flight:.07+.22*flight};}


/* LUCKY WEB WILDS — original deterministic terrain kernel, revision 1.
 * No external runtime, texture pack or schematic. Solid generation = Lucky only.
 * Pure kernel also runs unchanged in the offline survey tool and tests. */
const LW_CONFIG=Object.freeze({version:1,seed:731942,chunk:8,minY:-32,maxY:143,limit:24000,
 writesPerTick:20,voxelsPerTick:640,timeMs:5,queueCap:160,cacheCap:384,viewRadius:6,
 generationEnabledByDefault:true,maxPlayersScheduled:16,pvpDefault:false});
const LW_LUCKY=['Lucky Block','Tools Lucky Block','Weapon Lucky Block','Armour Lucky Block',
 'Food Lucky Block','Building Lucky Block','Potion Lucky Block','Pet Lucky Block',
 'Evil Lucky Block','Ultra Lucky Block','Rare Lucky Block','Super Lucky Block',
 'Gun Lucky Block','Rare Weapon Lucky Block','Super Weapon Lucky Block','Rare Armour Lucky Block','Super Armour Lucky Block',
 'Rare Tools Lucky Block','Super Tools Lucky Block','Rare Building Lucky Block','Super Building Lucky Block',
 'Rare Food Lucky Block','Super Food Lucky Block','Rare Potion Lucky Block','Super Potion Lucky Block'];
const LW_BIOMES=[
 {name:'Golden Canopy',color:'#f3ca65',top:[0,4,7],deep:[1,6,10]},
 {name:'Crimson Badlands',color:'#ed885c',top:[2,8,5],deep:[8,2,10]},
 {name:'Frost Spires',color:'#8bdcfa',top:[3,6,10],deep:[3,1,11]},
 {name:'Amethyst Highlands',color:'#bd9af7',top:[6,7,10],deep:[10,11,6]},
 {name:'Emerald Lowlands',color:'#8bdd9b',top:[4,0,7],deep:[1,4,10]},
 {name:'Obsidian Crown',color:'#e69db4',top:[8,2,9],deep:[8,11,9]}
];
let lwSeed=LW_CONFIG.seed;
function lwClamp(n,a,b){return Math.max(a,Math.min(b,n));}
function lwSmooth(t){return t*t*t*(t*(t*6-15)+10);}
function lwMix(a,b,t){return a+(b-a)*t;}
function lwHash(x,y,z,s){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1442695041)^Math.imul((s||0)^lwSeed,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}
function lwNoise(x,y,z,s){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=lwSmooth(x-X),v=lwSmooth(y-Y),w=lwSmooth(z-Z);return lwMix(lwMix(lwMix(lwHash(X,Y,Z,s),lwHash(X+1,Y,Z,s),u),lwMix(lwHash(X,Y+1,Z,s),lwHash(X+1,Y+1,Z,s),u),v),lwMix(lwMix(lwHash(X,Y,Z+1,s),lwHash(X+1,Y,Z+1,s),u),lwMix(lwHash(X,Y+1,Z+1,s),lwHash(X+1,Y+1,Z+1,s),u),v),w);}
function lwFbm(x,z,s){return lwNoise(x,0,z,s)*.57+lwNoise(x*2.03,0,z*2.03,s+17)*.28+lwNoise(x*4.11,0,z*4.11,s+37)*.15;}
function lwClimate(x,z){return {heat:lwFbm(x/420,z/420,71),wet:lwFbm(x/370,z/370,119)};}
function lwOldColumn(x,z){
 const wx=x+(lwNoise(x/310,0,z/310,9)-.5)*100,wz=z+(lwNoise(x/310,0,z/310,19)-.5)*100;
 const c=lwClimate(wx,wz),continent=lwFbm(wx/280,wz/280,23),ridge=1-Math.abs(lwFbm(wx/115,wz/115,53)*2-1),mount=lwSmooth(lwClamp((continent-.38)/.34,0,1));
 let h=25+continent*34+Math.pow(ridge,4)*mount*43+(lwFbm(wx/48,wz/48,93)-.5)*16;
 const plateau=lwSmooth(lwClamp((lwNoise(wx/165,0,wz/165,301)-.48)/.18,0,1));
 h+=plateau*17;
 const canyon=Math.abs(lwNoise(wx/150,0,wz/150,61)-.5),cut=(1-lwSmooth(lwClamp(canyon/.052,0,1)))*29;
 h-=cut;
 const mesa=c.heat>.56&&c.wet<.51;if(mesa)h=lwMix(h,Math.round(h/9)*9,lwSmooth(lwClamp((c.heat-.56)*12,0,1))*.9);
 const radius=Math.hypot(x,z);if(radius<40)h=lwMix(48,h,lwSmooth(lwClamp((radius-12)/28,0,1)));
 h=Math.floor(lwClamp(h,12,111));
 let biome=c.heat<.37?2:c.heat>.60&&c.wet<.46?1:c.heat>.61&&c.wet>.54?5:c.wet>.59?4:mount>.63?3:0;
 return {x:x,z:z,h:h,b:biome,heat:c.heat,wet:c.wet,ridge:ridge,mount:mount,cut:cut};
}
function lwOldCave(x,y,z,c){
 if(y<=LW_CONFIG.minY+2||y>=c.h-1&&Math.hypot(x,z)<40||Math.hypot(x,z)<14&&y>c.h-10)return false;
 const n=lwNoise(x/30,y/22,z/30,401),t=lwNoise(x/25,y/29,z/25,431),ch=lwNoise(x/48,y/33,z/48,449);
 // Intersecting 3D noodle fields plus broader chambers. No per-chunk RNG.
 const tunnel=Math.abs(n-.5)<.055&&Math.abs(t-.5)<.20;
 const room=ch>.73&&y<c.h-8;
 const entrance=lwNoise(x/38,0,z/38,467)>.70&&Math.abs(n-.5)<.09;
 return tunnel||room||entrance;
}
// One deterministic feature per 64x64 cell, with a 16-block maximum reach.
// Neighbour-cell discovery lets structures cross 8-block generation boundaries.
function lwOldFeature(gx,gz){
 const x=gx*64+18+Math.floor(lwHash(gx,0,gz,501)*28),z=gz*64+18+Math.floor(lwHash(gx,0,gz,503)*28);
 if(Math.hypot(x,z)<54||lwHash(gx,0,gz,509)<.18)return null;
 const c=lwOldColumn(x,z),kind=Math.floor(lwHash(gx,0,gz,521)*5);
 return {x:x,z:z,y:c.h,kind:kind,b:c.b,height:17+Math.floor(lwHash(gx,0,gz,523)*16)};
}
function lwOldFeatures(x,z){const gx=Math.floor(x/64),gz=Math.floor(z/64),a=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=lwOldFeature(gx+i,gz+j);if(q&&Math.abs(q.x-x)<=17&&Math.abs(q.z-z)<=17)a.push(q);}return a;}
function lwOldFeatureBlock(q,x,y,z){
 const dx=x-q.x,dz=z-q.z,ax=Math.abs(dx),az=Math.abs(dz),r=Math.hypot(dx,dz),v=y-q.y;
 if(q.kind===0){ // hollow ruined watchtower, stair bands and broken crown
  if(ax>5||az>5||v<0||v>q.height)return null;
  if(v===0||v===Math.floor(q.height/2)||v===q.height-2)return 10;
  if((ax===5||az===5)&&!(az===5&&ax<=1&&v<5)&&!(v>q.height-4&&((x+z)&1)))return 2;
  if(v>0&&v<q.height-2&&ax===4&&dz===((v%9)-4))return 5;
  return -1;
 }
 if(q.kind===1){ // monumental freestanding arch
  if(ax>12||az>2||v<0||v>25)return null;
  const arch=23-Math.pow(dx/3.1,2);if(ax>=10&&v<=14||Math.abs(v-arch)<2.1&&v>6)return 3;
  return null;
 }
 if(q.kind===2){ // long elevated bridge and anchor pylons
  if(ax>16||az>3||v<0||v>14)return null;
  if(v===10&&az<=2||az===3&&v===12||ax%8===0&&az===3&&v<=12)return 5;
  return null;
 }
 if(q.kind===3){ // Lucky tree: every trunk/canopy block is Lucky
  if(v<1||v>q.height||r>8)return null;
  if(ax<=1&&az<=1&&v<q.height-3)return 1;
  if(v>q.height-8&&r*r+(v-q.height+4)*(v-q.height+4)*1.8<52)return 7;
  return null;
 }
 // Deep vault, with an empty chamber and three intact Lucky shelves.
 const cy=q.y-24,dy=y-cy;if(ax<=7&&az<=7&&Math.abs(dy)<=5){if(ax===7||az===7||Math.abs(dy)===5)return 11;if(dy===-3&&(az===5||ax===5))return 9;return -1;}
 return null;
}
function lwOldMaterial(x,y,z,c){
 const depth=c.h-y,p=LW_BIOMES[c.b],palette=depth>16?p.deep:p.top;
 const band=Math.floor((y+lwNoise(x/24,0,z/24,613)*6)/5),r=lwHash(Math.floor(x/3),band,Math.floor(z/3),617);
 if(depth>24&&r>.989)return 9;
 return palette[((band%palette.length)+palette.length)%palette.length];
}
function lwOldVoxel(x,y,z,c,features){
 if(y<LW_CONFIG.minY||y>LW_CONFIG.maxY)return -1;
 // Reserved all-Lucky bottom seal is written only after the tile is complete.
 if(y===LW_CONFIG.minY&&((z%8+8)%8)===0)return 0;
 c=c||lwOldColumn(x,z);features=features||lwOldFeatures(x,z);
 let block=y<=c.h&&!lwOldCave(x,y,z,c)?lwOldMaterial(x,y,z,c):-1;
 for(const q of features){
  // Extend structural footings down to the local surface, not a floating flat base.
  const ax=Math.abs(x-q.x),az=Math.abs(z-q.z);
  if(y>c.h&&y<q.y&&(q.kind===0&&ax<=5&&az<=5&&(ax===5||az===5)||q.kind===1&&ax>=10&&ax<=12&&az<=2||q.kind===2&&ax<=16&&ax%8===0&&az===3))block=q.kind===0?2:q.kind===1?3:5;
  const k=lwOldFeatureBlock(q,x,y,z);if(k!==null)block=k;
 }

 return block;
}
function lwOldRuns(x,z){const c=lwOldColumn(x,z),f=lwOldFeatures(x,z),a=[];let last=null,start=LW_CONFIG.minY;
 for(let y=LW_CONFIG.minY;y<=LW_CONFIG.maxY+1;y++){const b=y>LW_CONFIG.maxY?null:lwOldVoxel(x,y,z,c,f);if(b!==last){if(last!==null)a.push({x:x,z:z,y:start,end:y-1,b:last});start=y;last=b;}}
 return a;
}
function lwLoot(x,y,z,b){const revision=typeof lwTerrainVersion==='function'?lwTerrainVersion(x,z):1,original=b,c=revision>=3?lwColumn(x,z,3):lwOldColumn(x,z);if(revision>=3){b=[0,1,2,3,4,5,6,7,8,9,10,11,2,2,2,3,3,1,1,5,5,4,4,6,6][b];if(original===12){const h=lwHash(x,y,z,1493);return {item:h<.25?'Ammo':['M1911','MP40','M16','AK-47'][Math.floor(lwHash(x,y,z,1499)*4)],amount:h<.25?12:1,rarity:'GEAR',color:'#c9d6ee'};}}const depth=Math.max(0,c.h-y),r=lwHash(x,y,z,811),rare=original>=9,bonus=depth>32?.035:0;
 if(r<.002+(rare?.012:0)+bonus*.12)return {item:'Moonstone',amount:1,rarity:'JACKPOT',color:'#e7a4ff'};
 if(r<.025+(rare?.09:0)+bonus)return {item:'Diamond',amount:1+Math.floor(lwHash(x,y,z,813)*3),rarity:'RARE',color:'#8ce8ff'};
 if(r<.12+(rare?.15:0))return {item:depth>30?'Gold Bar':'Iron Bar',amount:1+Math.floor(lwHash(x,y,z,817)*3),rarity:'UNCOMMON',color:'#d0e69d'};
 if(r<.18&&b===8)return {item:'Apple',amount:1,rarity:'WILD SURGE',color:'#f9a078',hazard:true};
 if(r<.28){const gear=b===1?['Stone Pickaxe','Iron Pickaxe','Iron Pickaxe','Diamond Pickaxe']:b===2?['Iron Sword','Iron Bow','Diamond Sword','Iron Sword']:b===3?['Iron Helmet','Iron Chestplate','Iron Boots','Iron Leggings']:['Iron Sword','Iron Pickaxe','Iron Helmet','Iron Bow'];return {item:gear[Math.floor(lwHash(x,y,z,821)*4)],amount:1,rarity:'GEAR',color:'#c9d6ee'};}
 if(b===6&&r<.4)return {item:'Moonstone Fragment',amount:1,rarity:'ARCANE',color:'#d5b2ef'};
 return {item:['Apple','Bread','Coal','Iron Bar'][Math.floor(lwHash(x,y,z,823)*4)],amount:1+Math.floor(lwHash(x,y,z,827)*3),rarity:'SUPPLY',color:'#f0d6a2'};
}


/* Relief revision 2. Old sealed tiles retain the revision-1 kernel. */
function lwTerrainVersion(x,z,r){if(r===1||r===2||r===3||r===4||r===5||r===6)return r;return typeof lwTerrainRevisionAt==='function'?lwTerrainRevisionAt(x,z):(NAT9.enabled?6:5);}
function lwV2Column(x,z,r){r=lwTerrainVersion(x,z,r);if(r===1)return Object.assign(lwOldColumn(x,z),{r:1});
 const wx=x+(lwNoise(x/112,0,z/112,901)-.5)*44,wz=z+(lwNoise(x/112,0,z/112,907)-.5)*44;
 const heat=lwFbm(wx/155,wz/155,71),wet=lwFbm(wx/145,wz/145,119),continent=lwFbm(wx/115,wz/115,23);
 const mountain=lwSmooth(lwClamp((lwNoise(wx/83,0,wz/83,953)-.34)/.36,0,1));
 const ridge=1-Math.abs(lwNoise(wx/63,0,wz/63,53)*2-1),crag=1-Math.abs(lwNoise(wx/24,0,wz/24,961)*2-1);
 const cliff=lwSmooth(lwClamp((lwNoise(wx/60,0,wz/60,301)-.43)/.095,0,1));
 const canyon=Math.abs(lwNoise(wx/77,0,wz/77,61)-.5),cut=(1-lwSmooth(lwClamp(canyon/.067,0,1)))*37;
 const river=Math.abs(wz-(18+Math.sin(wx*.023)*14+(lwNoise(wx/92,0,7,971)-.5)*18));
 const gorge=(1-lwSmooth(lwClamp(river/9,0,1)))*18;
 let h=28+(continent-.40)*52+Math.pow(ridge,3)*mountain*35+Math.pow(crag,6)*mountain*14+cliff*18+(lwNoise(wx/17,0,wz/17,93)-.5)*9-cut-gorge;
 const mesa=lwSmooth(lwClamp((heat-.49)/.13,0,1))*lwSmooth(lwClamp((.55-wet)/.12,0,1));h=lwMix(h,Math.floor(h/8)*8+2,mesa*.85);
 const radius=Math.hypot(x,z);if(radius<21)h=lwMix(48,h,lwSmooth(lwClamp((radius-7)/14,0,1)));
 h=Math.floor(lwClamp(h,8,111));
 const biome=heat<.39?2:heat>.57&&wet<.49?1:heat>.57&&wet>.55?5:wet>.57?4:mountain>.67?3:0;
 return {x:x,z:z,h:h,b:biome,r:2,heat:heat,wet:wet,ridge:ridge,mount:mountain,cut:cut+gorge,cliff:cliff};
}
function lwV2Cave(x,y,z,c){if((c.r||2)===1)return lwOldCave(x,y,z,c);if(y<=LW_CONFIG.minY+2||y>=c.h-1&&Math.hypot(x,z)<21||Math.hypot(x,z)<12&&y>c.h-10)return false;
 const n=lwNoise(x/22,y/18,z/22,401),t=lwNoise(x/19,y/24,z/19,431),room=lwNoise(x/34,y/24,z/34,449);
 return Math.abs(n-.5)<.058&&Math.abs(t-.5)<.20||room>.72&&y<c.h-7||lwNoise(x/24,0,z/24,467)>.64&&Math.abs(n-.5)<.10;
}
function lwV2Feature(gx,gz,r){r=r||2;if(r===1)return lwOldFeature(gx,gz);const x=gx*40+10+Math.floor(lwHash(gx,0,gz,501)*20),z=gz*40+10+Math.floor(lwHash(gx,0,gz,503)*20);if(Math.hypot(x,z)<48||lwHash(gx,0,gz,509)<.12)return null;const c=lwColumn(x,z,2);return {x:x,z:z,y:c.h,kind:Math.floor(lwHash(gx,0,gz,521)*5),b:c.b,height:Math.min(LW_CONFIG.maxY-c.h,22+Math.floor(lwHash(gx,0,gz,523)*18))};}
function lwV2Features(x,z,r){r=lwTerrainVersion(x,z,r);if(r===1)return lwOldFeatures(x,z);const gx=Math.floor(x/40),gz=Math.floor(z/40),a=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=lwFeature(gx+i,gz+j,2);if(q&&Math.abs(q.x-x)<=17&&Math.abs(q.z-z)<=17)a.push(q);}
 for(const q of [{x:22,z:20,kind:1,height:29},{x:-25,z:-20,kind:0,height:32},{x:-23,z:17,kind:3,height:24}])if(Math.abs(q.x-x)<=17&&Math.abs(q.z-z)<=17){const c=lwColumn(q.x,q.z,2);a.push(Object.assign({},q,{y:c.h,b:c.b}));}return a.concat(lwMicroFeatures(x,z));
}
function lwMicroFeatures(x,z){const a=[],gx=Math.floor(x/12),gz=Math.floor(z/12);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const X=gx+i,Z=gz+j;if(lwHash(X,0,Z,1103)>.42)continue;const px=X*12+2+Math.floor(lwHash(X,0,Z,1109)*8),pz=Z*12+2+Math.floor(lwHash(X,0,Z,1117)*8);if(Math.hypot(px,pz)<15||Math.abs(px-x)>5||Math.abs(pz-z)>5)continue;const c=lwColumn(px,pz,2),roll=lwHash(X,0,Z,1123),kind=c.b===2||c.b===3?5:roll<.52?7:6;a.push({x:px,z:pz,y:c.h,kind:kind,b:c.b,height:kind===5?5+Math.floor(roll*5):kind===7?7+Math.floor(roll*4):4,radius:2+Math.floor(roll*2)});}return a;}
function lwFeatureBlock(q,x,y,z){if(q.kind<5)return lwOldFeatureBlock(q,x,y,z);const dx=x-q.x,dz=z-q.z,v=y-q.y,ax=Math.abs(dx),az=Math.abs(dz);if(v<1||v>q.height)return null;
 if(q.kind===5){const radius=v<3?2:v<q.height-2?1:0;return ax+az<=radius?(v>q.height-2?10:3):null;}
 if(q.kind===6)return dx*dx+dz*dz+(v-1)*(v-1)*1.8<q.radius*q.radius?(q.b===1?8:5):null;
 if(ax===0&&az===0&&v<q.height-2)return 1;return dx*dx+dz*dz+(v-q.height+2)*(v-q.height+2)*1.7<14?(q.b===5?8:7):null;}

function lwV2Material(x,y,z,c){if(c.r===1)return lwOldMaterial(x,y,z,c);const d=c.h-y,p=LW_BIOMES[c.b],patch=lwNoise(x/16,0,z/16,1013),strata=Math.floor((y+lwNoise(x/35,0,z/35,1019)*9)/9);
 if(d<5){if(patch>.65)return p.top[1];if(patch<.32)return p.top[2];return p.top[0];}
 if(d>24&&lwHash(Math.floor(x/3),Math.floor(y/3),Math.floor(z/3),617)>.991)return 9;
 const palette=d>18?p.deep:p.top;return palette[((strata%palette.length)+palette.length)%palette.length];
}
function lwV2Voxel(x,y,z,c,features,r){r=c&&c.r||lwTerrainVersion(x,z,r);if(r===1)return lwOldVoxel(x,y,z,c,features);if(y<LW_CONFIG.minY||y>LW_CONFIG.maxY)return -1;if(y===LW_CONFIG.minY&&((z%8+8)%8)===0)return 0;
 c=c||lwColumn(x,z,2);features=features||lwFeatures(x,z,2);let block=y<=c.h&&!lwCave(x,y,z,c)?lwMaterial(x,y,z,c):-1;
 for(const q of features){const ax=Math.abs(x-q.x),az=Math.abs(z-q.z);if(y>c.h&&y<q.y&&(q.kind===0&&ax<=5&&az<=5&&(ax===5||az===5)||q.kind===1&&ax>=10&&ax<=12&&az<=2||q.kind===2&&ax<=16&&ax%8===0&&az===3))block=q.kind===0?2:q.kind===1?3:5;if(y>c.h&&y<=q.y&&(q.kind===5&&ax+az<=2||q.kind===6&&ax*ax+az*az<q.radius*q.radius))block=q.kind===5?3:q.b===1?8:5;const k=lwFeatureBlock(q,x,y,z);if(k!==null)block=k;}return block;
}
function lwEncodeRuns(x,z,low,high,c,f){const a=[];let last=null,start=low;for(let y=low;y<=high+1;y++){const b=y>high?null:lwVoxel(x,y,z,c,f);if(b!==last){if(last!==null)a.push({x:x,z:z,y:start,end:y-1,b:last});start=y;last=b;}}return a;}
function lwRuns(x,z,r){const c=lwColumn(x,z,r),f=lwFeatures(x,z,c.r);return lwEncodeRuns(x,z,LW_CONFIG.minY,LW_CONFIG.maxY,c,f);}
function lwV2SurfaceRuns(x,z,r){const c=lwColumn(x,z,r),f=lwFeatures(x,z,c.r),a=lwEncodeRuns(x,z,c.h-4,c.h,c,f);a.reverse();return a.concat(lwEncodeRuns(x,z,c.h+1,LW_CONFIG.maxY,c,f).reverse());}
function lwV2FillRuns(x,z,r){const c=lwColumn(x,z,r),f=lwFeatures(x,z,c.r);return lwEncodeRuns(x,z,LW_CONFIG.minY,c.h-5,c,f).reverse();}


/* Eight landform biomes adapted from the user's multi-biome reference.
 * Original bounds, Lucky-only seal, compact storage and kit remain compatible. */
const LW_BIOMES_V3=[
 {name:'Lucky Meadows',color:'#b8d878',top:[0,4,5,7],sub:[0,5,4,10],rare:[10,21,11,7]},
 {name:'Warlord Peaks',color:'#aab4d2',top:[2,3,13,12,15],sub:[3,2,1,13],rare:[14,16,12,9]},
 {name:"Builder's Badlands",color:'#d9a065',top:[5,1,19,5,17],sub:[5,19,1,17,20],rare:[20,18,10,11]},
 {name:"Alchemist's Mystic Arches",color:'#bb99e2',top:[6,6,7,23,10],sub:[6,23,5,7],rare:[24,11,7,9]},
 {name:'Cursed Evil Rift',color:'#c77391',top:[8,12,13,8,23],sub:[8,13,15,12],rare:[14,24,16,9]},
 {name:'Harvest Terraces',color:'#e5c975',top:[4,4,7,0,21],sub:[4,0,1,21],rare:[22,7,11,17]},
 {name:'Skyward Aether Isles',color:'#99d6ec',top:[0,5,7,10,1],sub:[5,0,17,15],rare:[11,20,16,9]},
 {name:'Arsenal Dunes',color:'#cfbba0',top:[12,1,3,2,17],sub:[1,3,5,12],rare:[12,18,16,14]}
];
const LW_MESA_V3=[5,5,1,19,5,17,0,20,5,1,19,18];
const LW_UG3=[[0,0,5,1,4,2,3,6],[10,13,15,17,19,21,23,12,7],[11,14,16,18,20,22,24,12,7]];
let lwPerlinSeed=null;const lwPerm=new Array(512).fill(0);
function lwInitPerlin(){if(lwPerlinSeed===lwSeed)return;let s=lwSeed>>>0;const p=Array.from({length:256},(_,i)=>i);for(let i=255;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1),v=p[i];p[i]=p[j];p[j]=v;}for(let i=0;i<512;i++)lwPerm[i]=p[i&255];lwPerlinSeed=lwSeed;}
function lwGrad3(hash,x,y,z){const h=hash&15,u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return (h&1?-u:u)+(h&2?-v:v);}
function lwPerlin(x,y,z){lwInitPerlin();const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),X=xi&255,Y=yi&255,Z=zi&255,fx=x-xi,fy=y-yi,fz=z-zi,u=lwSmooth(fx),v=lwSmooth(fy),w=lwSmooth(fz),A=lwPerm[X]+Y,B=lwPerm[X+1]+Y,AA=lwPerm[A]+Z,AB=lwPerm[A+1]+Z,BA=lwPerm[B]+Z,BB=lwPerm[B+1]+Z;
 return lwMix(lwMix(lwMix(lwGrad3(lwPerm[AA],fx,fy,fz),lwGrad3(lwPerm[BA],fx-1,fy,fz),u),lwMix(lwGrad3(lwPerm[AB],fx,fy-1,fz),lwGrad3(lwPerm[BB],fx-1,fy-1,fz),u),v),lwMix(lwMix(lwGrad3(lwPerm[AA+1],fx,fy,fz-1),lwGrad3(lwPerm[BA+1],fx-1,fy,fz-1),u),lwMix(lwGrad3(lwPerm[AB+1],fx,fy-1,fz-1),lwGrad3(lwPerm[BB+1],fx-1,fy-1,fz-1),u),v),w);
}
function lwP2(x,z){return lwPerlin(x,0,z);}
function lwF3(x,z,n,ridged){let sum=0,amp=1,freq=1,norm=0,weight=1;for(let i=0;i<n;i++){let v=lwP2(x*freq,z*freq);if(ridged){v=Math.max(0,1-Math.abs(v*1.45));v=v*v*weight;weight=Math.min(1,v);}sum+=v*amp;norm+=amp;freq*=ridged?2.11:2.03;amp*=.5;}return sum/norm;}
function lwH2(x,z,s){return lwHash(x,0,z,s||1301);}
function lwCellBiome3(gx,gz){return ((gx+4*gz)%8+8)%8;}
function lwColumn3(x,z){
 const wx=x+lwP2(x*.011+13.7,z*.011-9.2)*26,wz=z+lwP2(x*.011-21.4,z*.011+17.8)*26,gx=Math.floor(wx/108),gz=Math.floor(wz/108),sites=[],weights=Array(8).fill(0);let nearest=Infinity;
 // Five-by-five search includes soft-edge contributors across cell boundaries.
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const X=gx+i,Z=gz+j,sx=X===0&&Z===0?0:(X+.18+lwH2(X+101,Z-77)*.64)*108,sz=X===0&&Z===0?0:(Z+.18+lwH2(X-59,Z+131)*.64)*108,d=Math.hypot(wx-sx,wz-sz);nearest=Math.min(nearest,d);sites.push([d,lwCellBiome3(X,Z)]);}
 let total=0;for(const q of sites){const t=1-(q[0]-nearest)/28;if(t>0){const w=t*t*(3-2*t);weights[q[1]]+=w;total+=w;}}let dom=0,max=-1;for(let b=0;b<8;b++){weights[b]/=total;if(weights[b]>max){max=weights[b];dom=b;}}
 let h=0,spike=0;
 if(weights[0]){let v=39+lwF3(x*.016,z*.016,3,false)*10,b=lwP2(x*.08+9.2,z*.08-4.4);if(b>.36)v+=(b-.36)*16;h+=weights[0]*v;}
 if(weights[1])h+=weights[1]*(46+lwF3(x*.013+5.5,z*.013-8.3,4,true)*44+lwP2(x*.045,z*.045)*4);
 if(weights[2]){const c=Math.abs(lwP2(x*.015+71.2,z*.015-44.8));let v;if(c<.075)v=22+c/.075*14;else{const shelf=44+(lwF3(x*.012-33.1,z*.012+17.6,3,false)*.7+.5)*26,rem=((shelf%6)+6)%6;v=Math.floor(shelf/6)*6+lwSmooth(lwClamp((rem-4.2)/1.6,0,1))*6;}h+=weights[2]*v;}
 if(weights[3])h+=weights[3]*(33+lwP2(x*.024-14.2,z*.024+63.1)*11);
 if(weights[4]){const X=Math.floor(x/19),Z=Math.floor(z/19);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=X+i,b=Z+j,r=lwH2(a,b);if(r<.38)continue;const sx=(a+.2+lwH2(a+17,b-31)*.6)*19,sz=(b+.2+lwH2(a-53,b+19)*.6)*19,d=Math.hypot(x-sx,z-sz),radius=3.5+(r-.38)*7.5;if(d<radius)spike=Math.max(spike,(22+lwH2(a*3,b*7)*36)*Math.pow(1-d/radius,1.3));}h+=weights[4]*(24+lwP2(x*.03+90.4,z*.03-12.7)*6+spike);}
 if(weights[5])h+=weights[5]*(28+Math.floor((14+lwF3(x*.016+48.2,z*.016+11.9,2,false)*18)/3)*3);
 if(weights[6])h+=weights[6]*(31+lwP2(x*.02-66.3,z*.02-27.4)*8);
 if(weights[7]){const wave=Math.sin(x*.085+lwP2(x*.022,z*.022)*3.5+z*.03);let v=38+lwF3(x*.014,z*.014,2,false)*10+(wave*.5+.5)*6.5;const X=Math.floor(x/26),Z=Math.floor(z/26);if(lwH2(X+401,Z-219)>.68){const a=((x%26)+26)%26-13,b=((z%26)+26)%26-13,d=Math.max(Math.abs(a),Math.abs(b));if(d<6)v+=(6-Math.floor(d))*3.5;}h+=weights[7]*v;}
 const radius=Math.hypot(x,z);if(radius<21)h=lwMix(48,h,lwSmooth(lwClamp((radius-7)/14,0,1)));h=Math.floor(lwClamp(h,LW_CONFIG.minY+3,111));
 const arch=lwSmooth(lwClamp((weights[3]-.25)/.45,0,1)),sky=lwSmooth(lwClamp((weights[6]-.25)/.4,0,1));let island=null;
 if(sky>.08){const strength=(lwP2(x*.028+203.4,z*.028-118.6)-.10)*sky;if(strength>0){const center=74+Math.round(lwP2(x*.015-11.2,z*.015+77.5)*6),top=Math.min(116,center+Math.min(6,Math.ceil(strength*18))),bottom=Math.max(h+6,center-Math.min(14,Math.ceil(strength*36*(.7+.3*lwH2(x>>2,z>>2)))));if(bottom<=top)island={bottom:bottom,top:top,center:center,strength:strength};}}
 return {x:x,z:z,h:h,b:dom,r:3,w:weights,arch:arch,sky:sky,island:island,spikeTip:weights[4]>.45&&spike>22,heat:weights[2]+weights[7],wet:weights[0]+weights[5],cut:0,mount:weights[1],ridge:weights[1]};
}
function lwColumn(x,z,r){r=lwTerrainVersion(x,z,r);return r===3?lwColumn3(x,z):lwV2Column(x,z,r);}
function lwBiomeInfo(c){return c.r===3?LW_BIOMES_V3[c.b]:LW_BIOMES[c.b];}
function lwCave3(x,y,z,c){if(y<=LW_CONFIG.minY+2||Math.hypot(x,z)<14&&y>c.h-10)return false;if(y>c.h-2&&Math.hypot(x,z)<=30)return false;const a=lwPerlin(x*.04,y*.052,z*.04),b=lwPerlin(x*.04+53.7,y*.052-29.3,z*.04+81.1);return a*a+b*b<(y>c.h-2?.007:.012)||y<c.h-5&&lwPerlin(x*.03-17.4,y*.04+41.2,z*.03-63.8)>.42;}
function lwCave(x,y,z,c){return c.r===3?lwCave3(x,y,z,c):lwV2Cave(x,y,z,c);}
function lwFeature(gx,gz,r){if((r||3)!==3)return lwV2Feature(gx,gz,r);const x=gx*48+12+Math.floor(lwH2(gx,gz,1403)*24),z=gz*48+12+Math.floor(lwH2(gx,gz,1409)*24);if(Math.hypot(x,z)<48||lwH2(gx,gz,1423)<.30)return null;const c=lwColumn3(x,z);return {x:x,z:z,y:c.h,kind:Math.floor(lwH2(gx,gz,1433)*5),b:c.b,height:Math.min(143-c.h,20+Math.floor(lwH2(gx,gz,1439)*17))};}
function lwFeatures(x,z,r){r=lwTerrainVersion(x,z,r);if(r!==3)return lwV2Features(x,z,r);const X=Math.floor(x/48),Z=Math.floor(z/48),a=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=lwFeature(X+i,Z+j,3);if(q&&Math.abs(q.x-x)<=17&&Math.abs(q.z-z)<=17)a.push(q);}for(const q of [{x:22,z:20,kind:1,height:29},{x:-25,z:-20,kind:0,height:32},{x:-23,z:17,kind:3,height:24}])if(Math.abs(q.x-x)<=17&&Math.abs(q.z-z)<=17){const c=lwColumn3(q.x,q.z);a.push(Object.assign({},q,{y:c.h,b:c.b}));}return a;}
function lwMaterial3(x,y,z,c){if(y>=c.h-4){if(y>=80||c.spikeTip&&y>=c.h-2)return (lwHash(x>>2,y>>1,z>>2,1451)*4|0)===0?9:c.b===4?14:16;if(c.b===2){const band=((y+Math.round(lwP2(x*.025,z*.025)*2))>>1);return LW_MESA_V3[((band%12)+12)%12];}const h=(lwHash((x+((z>>1)&1))>>2,y===c.h?777:333,(z-((x>>1)&1))>>2,1453)*4294967296)>>>0;let biome=c.b;const d=lwH2(x>>2,z>>2,1459);let sum=0;for(let b=0;b<8;b++){sum+=c.w[b];if(d<=sum){biome=b;break;}}const p=LW_BIOMES_V3[biome],pool=y===c.h?(h&15)===0?p.rare:p.top:p.sub;return pool[(h>>>4)%pool.length];}
 if(c.b===2&&y>26){const band=(y+Math.round(lwP2((x>>2)*.1,(z>>2)*.1)*2))>>1;return LW_MESA_V3[((band%12)+12)%12];}
 const fold=Math.round(lwP2((x>>2)*.09+5.1,(z>>2)*.09-8.7)*4),bed=(y+fold)>>2,h=(lwHash(x>>3,bed,z>>3,1471)*4294967296)>>>0,vein=lwPerlin((x>>1)*.15+7.3,(y>>1)*.18-3.1,(z>>1)*.15+12.9);if(y<=-3){if(vein>.47)return 9;if(vein<-.45)return 8;return LW_UG3[2][((bed&7)+(h&3))%9];}if(y<=18){const pool=vein>.40?LW_UG3[2]:LW_UG3[1];return pool[((bed&7)+(h&3))%pool.length];}const pool=vein>.38?LW_UG3[1]:LW_UG3[0];return pool[((bed&7)+(h&1))%pool.length];
}
function lwMaterial(x,y,z,c){return c.r===3?lwMaterial3(x,y,z,c):lwV2Material(x,y,z,c);}
function lwVoxel(x,y,z,c,features,r){r=c&&c.r||lwTerrainVersion(x,z,r);if(r!==3)return lwV2Voxel(x,y,z,c,features,r);if(y<LW_CONFIG.minY||y>143)return -1;if(y<=LW_CONFIG.minY+2)return y===LW_CONFIG.minY&&((z%8+8)%8)===0?0:11;c=c||lwColumn3(x,z);features=features||lwFeatures(x,z,3);
 let b=y<=c.h&&!lwCave3(x,y,z,c)?lwMaterial3(x,y,z,c):-1;
 if(c.arch>.05&&y>c.h&&y<=c.h+28){const frac=(y-c.h)/28,ridge=Math.max(0,1-Math.abs(lwP2(x*.034-5.1,z*.034+21.7)*1.4)),density=(lwPerlin(x*.048+12.4,y*.06,z*.048-38.9)*.65+ridge*.65)*c.arch*Math.sin(frac*Math.PI);if(density>.30){const h=lwHash(x>>2,y>>1,z>>2,1481);b=h<.0625?9:h<.30?24:h<.65?23:6;}}
 const island=c.island;if(island&&y>=island.bottom&&y<=island.top){const h=lwHash(x>>2,y>>1,z>>2,1483);b=y===island.top?h<.125?9:h<.55?11:7:Math.abs(y-island.center)<=1&&island.strength>.14?h<.25?9:16:h<.5?20:10;}
 for(const q of features){const ax=Math.abs(x-q.x),az=Math.abs(z-q.z);if(y>c.h&&y<q.y&&(q.kind===0&&ax<=5&&az<=5&&(ax===5||az===5)||q.kind===1&&ax>=10&&ax<=12&&az<=2||q.kind===2&&ax<=16&&ax%8===0&&az===3))b=q.kind===0?2:q.kind===1?3:5;const k=lwFeatureBlock(q,x,y,z);if(k!==null)b=k;}return b;
}
function lwSurfaceValue3(x,y,z,c,f){const b=lwVoxel(x,y,z,c,f);if(c.island&&y>=c.island.bottom&&y<=c.island.top-5)return -1;return b;}
function lwPhaseRuns3(x,z,r,phase){const c=lwColumn(x,z,r),f=lwFeatures(x,z,r);if(r!==3)return phase==='surface'?lwV2SurfaceRuns(x,z,r):lwV2FillRuns(x,z,r);const a=[];let last=null,start=-32;for(let y=-32;y<=144;y++){let b=null;if(y<=143){if(phase==='surface'){if(y>=c.h-4)b=lwSurfaceValue3(x,y,z,c,f);}else if(y<c.h-4||c.island&&y>=c.island.bottom&&y<=c.island.top-5)b=lwVoxel(x,y,z,c,f);}if(b!==last){if(last!==null)a.push({x:x,z:z,y:start,end:y-1,b:last});start=y;last=b;}}return a.reverse();}
function lwSurfaceRuns(x,z,r){r=lwTerrainVersion(x,z,r);return lwPhaseRuns3(x,z,r,'surface');}
function lwFillRuns(x,z,r){r=lwTerrainVersion(x,z,r);return lwPhaseRuns3(x,z,r,'fill');}


/* Revision 4: composed spawn, sky routes, biome architecture, cathedral caves.
 * Earlier terrain kernels stay intact for sealed saved tiles. Plain Arrays only. */
const lwPriorColumn=lwColumn,lwPriorVoxel=lwVoxel,lwPriorFeatures=lwFeatures,lwPriorMaterial=lwMaterial,lwPriorBiomeInfo=lwBiomeInfo;
const LW_SKY4=[{x:30,z:23,r:13,y:77},{x:-31,z:27,r:11,y:87},{x:9,z:-36,r:14,y:93}];
function lwIsland4(x,z,c){let best=null;const candidates=LW_SKY4.slice();if(c.w&&c.w[6]>.45){const gx=Math.floor(x/38),gz=Math.floor(z/38);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const X=gx+i,Z=gz+j;candidates.push({x:X*38+18,z:Z*38+18,r:11+lwH2(X,Z,1701)*6,y:78+Math.floor(lwH2(X,Z,1703)*24)});}}
 for(const q of candidates){const d=Math.hypot((x-q.x)*.95,z-q.z)/q.r;if(d>=1)continue;const mass=Math.pow(1-d*d,.65),top=q.y+Math.floor(mass*3+lwP2(x*.12,z*.12)*1.5),bottom=Math.max(c.h+8,q.y-Math.ceil(mass*19));if(top>=bottom&&(!best||top>best.top))best={top:top,bottom:bottom,center:q.y,strength:mass,q:q};}return best||c.island;
}
function lwColumn4(x,z){const c=lwColumn3(x,z);c.r=4;c.island=lwIsland4(x,z,c);return c;}
lwColumn=function(x,z,r){r=lwTerrainVersion(x,z,r);return r===4?lwColumn4(x,z):lwPriorColumn(x,z,r);};
lwBiomeInfo=function(c){return c.r>=3?LW_BIOMES_V3[c.b]:lwPriorBiomeInfo(c);};
function lwMaterial4(x,y,z,c){if(y>=c.h-4&&c.b!==2){const p=LW_BIOMES_V3[c.b],patch=lwP2(x*.055+27,z*.055-36),rare=lwP2(x*.13,z*.13)>.52;return rare?p.rare[0]:y===c.h?p.top[patch<-.18?Math.min(1,p.top.length-1):patch>.28?Math.min(2,p.top.length-1):0]:p.sub[0];}return lwMaterial3(x,y,z,c);}
lwMaterial=function(x,y,z,c){return c.r===4?lwMaterial4(x,y,z,c):lwPriorMaterial(x,y,z,c);};
function lwFeatures4(x,z){const X=Math.floor(x/64),Z=Math.floor(z/64),out=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const gx=X+i,gz=Z+j,sx=gx*64+22+Math.floor(lwH2(gx,gz,1711)*18),sz=gz*64+22+Math.floor(lwH2(gx,gz,1717)*18);if(Math.hypot(sx,sz)<66||Math.abs(x-sx)>12||Math.abs(z-sz)>12||lwH2(gx,gz,1721)<.25)continue;const c=lwColumn4(sx,sz);out.push({x:sx,z:sz,y:c.h,b:c.b,kind:c.b,height:16+Math.floor(lwH2(gx,gz,1723)*8),v:4});}return out;}
lwFeatures=function(x,z,r){r=lwTerrainVersion(x,z,r);return r===4?lwFeatures4(x,z):lwPriorFeatures(x,z,r);};
function lwArchitecture4(q,x,y,z){const dx=x-q.x,dz=z-q.z,a=Math.abs(dx),b=Math.abs(dz),v=y-q.y,h=q.height,p=LW_BIOMES_V3[q.b],wall=p.sub[0],trim=p.rare[0];if(v< -6||v>h+3)return null;
 // Grounded foundations and broken courtyard: stepped plinth, gate, windows, buttresses.
 if(q.b===0||q.b===5){if(a>8||b>7||v>8)return null;if(v<=0&&v>=-3)return wall;if(v===1&&(a===8||b===7))return trim;if(v>1&&v<6&&(a===8||b===7)&&!(b===7&&a<2)&&!(v>=3&&v<=4&&((a===8&&b<3)||(b===7&&a>3&&a<6))))return wall;if(v===6&&(a===8||b===7)&&((x+z)&3)!==0)return trim;if(v===1&&a<6&&b<5&&q.b===5)return 21;return null;}
 if(q.b===2||q.b===7){if(a>8||b>8)return null;if(v<=0&&v>=-5)return wall;const step=8-Math.floor(Math.max(0,v)/4);if(v>0&&v<=16&&a<=step&&b<=step){if(a===step||b===step){if(dz<0&&a<2&&v<5)return -1;if(v%4===0)return trim;if(v%4===2&&((a===step&&b===2)||(b===step&&a===2)))return -1;return wall;}if(v%4===0)return wall;return -1;}return null;}
 if(q.b===3||q.b===4){const rr=Math.hypot(dx,dz);if(rr>10)return null;if(v<=0&&v>=-4)return wall;if(rr>7&&rr<9&&v<=3)return trim;const petal=(a>=5&&a<=6&&b<=1)||(b>=5&&b<=6&&a<=1);if(petal&&v>0&&v<h-Math.floor((a+b)%3))return v>h-5?trim:wall;if(v>=7&&v<=10&&a<2&&b<2)return q.b===4?9:24;return null;}
 // Peaks and sky: proper hollow watchtower, doorway, windows, balconies and roof crown.
 if(a>6||b>6)return null;if(v<=0&&v>=-6)return wall;if(v===1&&a<=6&&b<=6)return trim;if(a<=4&&b<=4&&v>1&&v<h){if(a===4||b===4){if(dz===-4&&a<2&&v<6)return -1;if(v>6&&v%6>=2&&v%6<=4&&((a===4&&b<2)||(b===4&&a<2)))return -1;return (a===4&&b===4)?trim:wall;}if(v%6===1)return wall;return -1;}if((v===7||v===13)&&a<=6&&b<=6)return trim;if(v>=h&&v<=h+3&&a<=6-(v-h)&&b<=6-(v-h))return trim;return null;
}
function lwSpawnValue4(x,y,z){const r=Math.hypot(x,z),a=Math.abs(x),b=Math.abs(z);if(r<=17&&y>=46&&y<=48){if(y<48)return 5;if(r>15.5)return 9;if(r>13.6)return 11;if(a<=1||b<=1)return 20;if(r>8&&r<9.5)return 10;return ((Math.floor(x/4)+Math.floor(z/4))&1)?5:0;}
 // Keep the landing body space open. Core hovers well above it.
 if(r<2.4&&y>=55&&y<=59&&r+Math.abs(y-57)*.55<2.3)return y===57?9:11;
 for(const sx of [-10,10])for(const sz of [-10,10]){const d=Math.max(Math.abs(x-sx),Math.abs(z-sz));if(d<=2&&y>=49&&y<=50)return 20;if(d<=1&&y>=51&&y<=57)return (x===sx&&z===sz)?11:5;if(d<=2&&y===58)return 10;if(Math.abs(x-sx)+Math.abs(z-sz)+Math.abs(y-61)<=2)return 9;}
 return null;
}
function lwSkyArchitecture4(x,y,z){for(const q of LW_SKY4){const a=Math.abs(x-q.x),b=Math.abs(z-q.z),v=y-(q.y+3);if(a<=4&&b<=4){if(v===1)return a===4||b===4?9:20;if(a===3&&b===3&&v>=-2&&v<=7)return v===7?9:11;if(v===8&&a<=4&&b<=4&&(a>=3||b>=3))return 20;}}if(x>=-31&&x<=30&&!(x>=-5&&x<=0)&&!(x>=14&&x<=17)){const t=(x+31)/61,Z=Math.round(27-4*t),Y=90-Math.floor(t*10),d=Math.abs(z-Z);if(d<=1&&y===Y)return 20;if(d===2&&y===Y+1)return x%4===0?9:5;}return null;}
function lwCaveTunnel4(x,y,z,c){if(Math.hypot(x,z)<25||y<=-29)return false;const X=Math.round(x/56),Z=Math.round(z/56),dx=x-X*56,dz=z-Z*56;if(dx<5||dx>23||Math.abs(dz)>2)return false;const cy=Math.min(c.h-13,13+Math.floor(lwH2(X,Z,1741)*13)),floor=Math.floor(lwMix(cy-3,c.h-1,(dx-5)/18));return y>floor&&y<=floor+4;}
function lwCaveRoom4(x,y,z,c){if(Math.hypot(x,z)<22||y<=-29||y>c.h-7)return false;const X=Math.round(x/56),Z=Math.round(z/56),dx=x-X*56,dz=z-Z*56,cy=Math.min(c.h-13,13+Math.floor(lwH2(X,Z,1741)*13)),dy=y-cy;return dx*dx/196+dz*dz/144+dy*dy/100<1;}
function lwVoxel4(x,y,z,c,f){if(y< -32||y>143)return -1;c=c||lwColumn4(x,z);if(y<=-30)return lwPriorVoxel(x,y,z,Object.assign({},c,{r:3}),[],3);const base=Object.assign({},c,{r:3,island:null}),old=lwPriorVoxel(x,y,z,base,[],3);let b=old;if(y<=c.h&&b>=0)b=lwMaterial4(x,y,z,c);
 const room=lwCaveRoom4(x,y,z,c);if(room||lwCaveTunnel4(x,y,z,c))b=-1;
 // Coherent crystal spurs at chamber floors/ceilings, not a random glowing voxel soup.
 if(room){const X=Math.round(x/56),Z=Math.round(z/56),cy=Math.min(c.h-13,13+Math.floor(lwH2(X,Z,1741)*13)),dx=x-X*56,dz=z-Z*56,patch=lwP2(x*.24+21,z*.24-8);if(patch>.28&&((y<cy-5&&Math.abs(dx)<10&&Math.abs(dz)<9)||(y>cy+6&&patch>.45)))b=patch>.5?9:24;}
 const q=c.island;if(q&&y>=q.bottom&&y<=q.top){const d=q.top-y;b=d===0?7:d<3?11:d<6?20:y<=q.bottom+2?16:5;}
 f=f||lwFeatures4(x,z);for(const q of f){const k=lwArchitecture4(q,x,y,z);if(k!==null)b=k;}
 const spawn=lwSpawnValue4(x,y,z);if(spawn!==null)b=spawn;const skywork=lwSkyArchitecture4(x,y,z);if(skywork!==null)b=skywork;return b;
}
lwVoxel=function(x,y,z,c,f,r){r=c&&c.r||lwTerrainVersion(x,z,r);return r===4?lwVoxel4(x,y,z,c,f):lwPriorVoxel(x,y,z,c,f,r);};
const lwPriorSurface=lwSurfaceRuns,lwPriorFill=lwFillRuns;
function lwPhaseRuns4(x,z,phase){const c=lwColumn4(x,z),f=lwFeatures4(x,z),out=[];let last=null,start=-32;for(let y=-32;y<=144;y++){let b=null;if(y<=143){const body=c.island&&y>=c.island.bottom&&y<=c.island.top-5;if(phase==='surface'&&y>=c.h-4)b=body?-1:lwVoxel4(x,y,z,c,f);if(phase==='fill'&&(y<c.h-4||body))b=lwVoxel4(x,y,z,c,f);}if(b!==last){if(last!==null)out.push({x:x,z:z,y:start,end:y-1,b:last});start=y;last=b;}}return out.reverse();}
lwSurfaceRuns=function(x,z,r){r=lwTerrainVersion(x,z,r);return r===4?lwPhaseRuns4(x,z,'surface'):lwPriorSurface(x,z,r);};
lwFillRuns=function(x,z,r){r=lwTerrainVersion(x,z,r);return r===4?lwPhaseRuns4(x,z,'fill'):lwPriorFill(x,z,r);};
// Live loaded blocks are valid web targets even while the background cursor is behind.
function lwGet(x,y,z){if(!lwInside(x,z)||!lwLoaded(x,y,z))return null;return lwNativeBlock(x,y,z);}
function lwMaskBox(r,d){const out=[];for(let x=r.x;x<=(r.x2??r.x);x++)for(let z=r.z;z<=(r.z2??r.z);z++){let first=r.y,last=null;for(let y=r.y;y<=r.end+1;y++){const b=y<=r.end?(lwBit(d.bits,lwLocal(x,y,z))?-1:r.b):null;if(b!==last){if(last!==null)out.push({x:x,x2:x,z:z,z2:z,y:first,end:y-1,b:last,maskBits:d.bits});first=y;last=b;}}}return out;}
// Particle failures are cosmetic only. Bounded small option objects stay below the argument cap.
const FX4={frame:-1,count:0};
function lwBurst4(at,color,n,size){if(FX4.frame!==LW.frames){FX4.frame=LW.frames;FX4.count=0;}if(FX4.count>=4)return false;FX4.count++;return lwTry(()=>{api.playParticleEffect({pos1:at.map(v=>v-.18),pos2:at.map(v=>v+.18),dir1:[-1,.3,-1],dir2:[1,1.6,1],texture:'glint',minLifeTime:.15,maxLifeTime:.5,minEmitPower:1,maxEmitPower:3,minSize:size||.09,maxSize:(size||.09)*2,manualEmitCount:n,gravity:[0,-3,0],colorGradients:[{timeFraction:0,minColor:color.concat([1]),maxColor:color.concat([1])},{timeFraction:1,minColor:color.concat([0]),maxColor:color.concat([0])}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}],blendMode:1});return true;},false);}
function lwBreakFx(p,x,y,z,b){lwOpening5(p,x,y,z,b);const color=b===9?[255,214,75]:b>=13?[166,156,255]:b===8?[255,75,112]:[123,226,255];lwBurst4([x+.5,y+.5,z+.5],color,b===9?24:10,b===9?.14:.08);}
function lwArrivalFx(p){const at=lwTry(()=>api.getPosition(p),null);if(at)lwBurst4([at[0],at[1]+1,at[2]],[255,217,102],28,.14);}
// One-time LOCAL makeover of saved spawn decoration, never a whole-map reset.
// Only completed old tiles are changed; unfinished tiles are revisited, not overwritten.
const MAKE4={loaded:false,cursor:0,list:null,runs:null,index:0,wait:0,dirty:0,done:false};
function lwMakeList4(){return {length:11881};}
function lwMakeCoord4(n){if(n===0)return [0,0];const r=Math.ceil((Math.sqrt(n+1)-1)/2),side=2*r,k=n-(2*r-1)*(2*r-1);if(k<side)return [-r+k,-r];if(k<side*2)return [r,-r+k-side];if(k<side*3)return [r-(k-side*2),r];return [-r,r-(k-side*3)];}
function lwMakeSelected4(x,z){return Math.hypot(x,z)<=17||LW_SKY4.some(q=>Math.hypot((x-q.x)*.95,z-q.z)<q.r)||[{x:22,z:20},{x:-25,z:-20},{x:-23,z:17}].some(q=>Math.abs(x-q.x)<=17&&Math.abs(z-q.z)<=17)||x>=-31&&x<=30&&z>=20&&z<=30;}

function lwDecorValue4(x,y,z,c){const spawn=lwSpawnValue4(x,y,z);if(spawn!==null)return spawn;const skywork=lwSkyArchitecture4(x,y,z);if(skywork!==null)return skywork;const q=lwIsland4(x,z,c);return q&&y>=q.bottom&&y<=q.top?(y===q.top?7:y>q.top-4?11:y<=q.bottom+2?16:5):null;}
function lwMakeRuns4(x,z,r){const c=lwColumn(x,z,r),sky=lwIsland4(x,z,c),features=lwFeatures(x,z,r),out=[];let start=0,last=null;for(let y=Math.max(32,c.h-3);y<=117;y++){let value=null;const at=api.getBlock(x,y,z),spawn=lwDecorValue4(x,y,z,c);if(spawn!==null)value=spawn;else if(sky&&y>=sky.bottom&&y<=sky.top)value=y===sky.top?7:y>sky.top-4?11:y<=sky.bottom+2?16:5;else if(y>c.h&&r<=3&&LW_LUCKY.includes(at)){const was=lwPriorVoxel(x,y,z,c,features,r),bare=lwPriorVoxel(x,y,z,c,[],r);if(was>=0&&was!==bare&&at===LW_LUCKY[was])value=-1;}
 // No terrain clearing, no restoring previously mined Air outside authorised new spawn decorations.
 if(value!==null&&at===(value<0?'Air':LW_LUCKY[value]))value=null;
 if(value!==last){if(last!==null)out.push({x:x,z:z,y:start,end:y-1,b:last});start=y;last=value;}}
 if(last!==null)out.push({x:x,z:z,y:start,end:117,b:last});return out;}
function lwPolishTick(){if(!LW.ready||!api.getPlayerIds().length)return;
 if(LW.frames%40===0)for(const p of api.getPlayerIds().slice(0,4)){const q=lwTry(()=>api.getPosition(p),null);if(q&&q[1]<lwColumn(Math.floor(q[0]),Math.floor(q[2])).h-7)lwBurst4([q[0]+.7,q[1]+.6,q[2]],[172,142,255],3,.06);}
 if(LW.frames%40===0&&api.getPlayerIds().some(p=>{const q=lwTry(()=>api.getPosition(p),null);return q&&Math.hypot(q[0],q[2])<50;}))lwBurst4([.5,57.5,.5],[255,210,105],5,.1);
 if(MAKE4.superseded||MAKE4.done||LW.writes>12||LW.voxels>400)return;
 if(!MAKE4.loaded){const raw=lwLobbyRead('lww_spawn_polish_r4');if(raw!=null){const a=JSON.parse(raw);if(!Array.isArray(a)||a[0]!==4||!Number.isInteger(a[1])||a[1]<0)throw Error('Bad spawn makeover cursor');MAKE4.cursor=a[1];}MAKE4.list=lwMakeList4();MAKE4.loaded=true;}
 if(MAKE4.cursor>=MAKE4.list.length){if(!MAKE4.done)lwLobbyWrite('lww_spawn_polish_r4',JSON.stringify([4,MAKE4.list.length]));MAKE4.done=true;return;}
 if(MAKE4.wait>LW.frames)return;
 let prepared=0,writes=0,voxels=0;
 while(MAKE4.cursor<MAKE4.list.length&&prepared<2&&writes<6){const [x,z]=Array.isArray(MAKE4.list)?MAKE4.list[MAKE4.cursor]:lwMakeCoord4(MAKE4.cursor);if(!Array.isArray(MAKE4.list)&&!lwMakeSelected4(x,z)){MAKE4.cursor++;prepared++;continue;}if(!MAKE4.runs){const e=lwReadChunk(...lwCoords(x,z));if(e.data.c<64||!e.checked){lwEnqueue(e.data.cx,e.data.cz,-90);MAKE4.wait=LW.frames+10;return;}MAKE4.runs=e.data.r>=4?[]:lwMakeRuns4(x,z,e.data.r);MAKE4.index=0;prepared++;}
 const run=MAKE4.runs[MAKE4.index];if(run){const n=run.end-run.y+1;if(voxels+n>160||LW.voxels+n>640)return;if(api.getPlayerIds().some(p=>{const q=api.getPosition(p);return q&&Math.abs(q[0]-x)<.85&&Math.abs(q[2]-z)<.85&&q[1]<run.end+1&&q[1]+2>run.y;}))return;lwWrite([x,run.y,z],[x,run.end,z],run.b<0?'Air':LW_LUCKY[run.b]);LW.writes++;LW.voxels+=n;writes++;voxels+=n;MAKE4.index++;continue;}
 MAKE4.runs=null;lwLobbyWrite('lww_spawn_polish_r4',JSON.stringify([4,MAKE4.cursor+1]));MAKE4.cursor++;MAKE4.dirty=0;}
}


/* Shared revision-5 geometry. Exact same functions feed the browser scene mesher. */
const lwColumnBefore5=lwColumn,lwVoxelBefore5=lwVoxel,lwFeaturesBefore5=lwFeatures,lwSurfaceBefore5=lwSurfaceRuns,lwFillBefore5=lwFillRuns;
let lwEntryCache5=null,lwEntrySeed5=null;function lwEntryY5(){if(lwEntrySeed5!==lwSeed){lwEntryCache5=lwColumn3(18,-5).h;lwEntrySeed5=lwSeed;}return lwEntryCache5;}
function lwCaveFloor5(x){return x<=26?Math.round(lwMix(48,lwEntryY5()-1,lwClamp((x-16)/10,0,1))):lwEntryY5()-1-Math.floor(lwClamp(x-26,0,23)*18/23);}
function lwCaveShape5(x,y,z){const dx=x-49,dz=z+5,cy=lwEntryY5()-11,room=dx*dx/225+dz*dz/144+(y-cy)*(y-cy)/100<1,tunnel=x>=16&&x<=49&&Math.abs(z+5)<=3&&y>lwCaveFloor5(x)&&y<=lwCaveFloor5(x)+6;return room||tunnel;}
function lwIslandShape5(x,z,c){let best=null;for(const q of LW_ART5.islands){const d=Math.hypot((x-q.x)/q.r,(z-q.z)/(q.r*.82));if(d>=1)continue;const m=Math.pow(1-d*d,.72),top=q.y+Math.floor(m*3+lwP2(x*.08,z*.08)),bottom=Math.max(c.h+8,q.y-Math.ceil(m*27));if(bottom<=top&&(!best||top>best.top))best={top,bottom,center:q.y,strength:m,q:q};}return best||c.island;}
function lwColumn5(x,z){const c=lwColumn4(x,z);c.r=5;const mound=Math.max(0,1-Math.hypot((x-28)/13,(z+5)/12));if(mound>0)c.h=Math.max(c.h,lwEntryY5()+Math.floor(mound*13));if(x>=18&&x<=42&&Math.abs(z+5)<=5)c.h=Math.max(c.h,lwCaveFloor5(x)+8);c.island=lwIslandShape5(x,z,c);return c;}
lwColumn=function(x,z,r){r=lwTerrainVersion(x,z,r);return r===5?lwColumn5(x,z):lwColumnBefore5(x,z,r);};
lwFeatures=function(x,z,r){r=lwTerrainVersion(x,z,r);return r===5?lwFeatures4(x,z):lwFeaturesBefore5(x,z,r);};
function lwOverlay5(x,y,z,c){if(x>=16&&x<=49&&Math.abs(z+5)<=3&&y===lwCaveFloor5(x))return Math.abs(z+5)===3?24:5;if(lwCaveShape5(x,y,z))return -1;
 const sky=lwIslandShape5(x,z,c);if(sky&&y>=sky.bottom&&y<=sky.top)return y===sky.top?7:y>sky.top-4?11:y<sky.bottom+3?16:5;
 // Entrance sill, narrow crystal accents and stone-like Lucky buttresses follow the hill.
 if(x>=18&&x<=21&&Math.abs(z+5)>=4&&Math.abs(z+5)<=5&&y>=lwEntryY5()-1&&y<=lwEntryY5()+5)return y===lwEntryY5()+5?24:5;
 if(x>=18&&x<=21&&Math.abs(z+5)<=5&&y===lwEntryY5()+6)return 5;
 return null;
}
function lwSkyBuild5(x,y,z){for(let i=0;i<LW_ART5.islands.length;i++){const q=LW_ART5.islands[i],a=Math.abs(x-q.x),b=Math.abs(z-q.z),v=y-q.y;if(a>7||b>7)continue;if(v===4&&a<=7&&b<=7)return a===7||b===7?9:20;if(v>=1&&v<4&&((a===6&&b===6)||(a<=1&&b<=1)))return 5;
 if(i===0){if(v>=5&&v<=11&&((a===5&&b===5)||(a===0&&b===5)||(b===0&&a===5)))return v===11?9:11;if(v>=12&&v<=16&&a<=7-(v-12)&&b<=7-(v-12))return v%2===0?20:11;}
 if(i===1){if(v>=5&&v<=12&&(a===5||b===5)&&a<=5&&b<=5){if(z===q.z-5&&a<=1&&v<=8)return -1;if(v>=8&&v<=10&&((a===5&&b<=1)||(b===5&&a<=1)))return -1;return a===5&&b===5?11:5;}if(v===13&&a<=6&&b<=6)return 20;if(v===14&&(a===6||b===6)&&((x+z)&1)===0)return 9;if(v>=15&&v<=17&&a<=1&&b<=1)return 9;}
 if(i===2){const d=Math.hypot(a,b);if(v===5&&d>=5&&d<=6)return 11;if(v>=6&&v<=12&&((a===5&&b<=1)||(b===5&&a<=1)))return v>=11?9:24;if(v>=5&&v<=10&&a<=1&&b<=1)return 24;}
 }if(x>=-31&&x<=30&&!(x>=-5&&x<=0)&&!(x>=14&&x<=17)){const t=(x+31)/61,Z=Math.round(27-4*t),Y=95-Math.floor(t*11),d=Math.abs(z-Z);if(d<=1&&y===Y)return x%8===0?9:20;if(d===2&&y===Y+1)return x%4===0?9:5;}return null;}
function lwArchitecture5(q,x,y,z){const b=lwArchitecture4(q,x,y,z),dx=x-q.x,dz=z-q.z,v=y-q.y;if((q.b===1||q.b===6)&&v>=2&&v<q.height&&Math.max(Math.abs(dx),Math.abs(dz))===3){let k;if(dz===-3)k=dx+3;else if(dx===3)k=6+dz+3;else if(dz===3)k=12+3-dx;else k=18+3-dz;if((v-2)%6===Math.floor(k/4))return 20;}if(b===null&&v>=1&&v<=6&&(((q.b===0||q.b===5)&&Math.abs(dx)<8&&Math.abs(dz)<7)||((q.b===3||q.b===4)&&Math.hypot(dx,dz)<7)))return -1;return b;}

function lwVoxel5(x,y,z,c,f){c=c||lwColumn5(x,z);const c4=c._r4||(c._r4=Object.assign({},c,{r:4}));let b=lwVoxel4(x,y,z,c4,f||lwFeatures4(x,z));if(y<=-30||y>143)return b;if(lwSkyArchitecture4(x,y,z)!==null&&y>c.h)b=-1;
 const o=lwOverlay5(x,y,z,c);if(o!==null)b=o;const skyBuild=lwSkyBuild5(x,y,z);if(skyBuild!==null)b=skyBuild;for(const q of f||lwFeatures4(x,z)){const k=lwArchitecture5(q,x,y,z);if(k!==null)b=k;}
 // Broad polished chamber floor plus perimeter crystal ribs leave the walking route clear.
 const cy=lwEntryY5()-11,dx=x-49,dz=z+5;if(dx*dx/144+dz*dz/100<1&&y===cy-8)b=5;
 if(Math.abs(dx)<13&&Math.abs(dz)>7&&Math.abs(dz)<10&&Math.abs(dx)%5===0&&y>=cy-7&&y<=cy-3)b=y===cy-3?9:24;
 return b;
}
lwVoxel=function(x,y,z,c,f,r){r=c&&c.r||lwTerrainVersion(x,z,r);return r===5?lwVoxel5(x,y,z,c,f):lwVoxelBefore5(x,y,z,c,f,r);};
function lwRuns5(x,z,phase){const c=lwColumn5(x,z),f=lwFeatures4(x,z),a=[];let last=null,start=-32;for(let y=-32;y<=144;y++){let b=null;if(y<=143){const deep=c.island&&y>=c.island.bottom&&y<=c.island.top-5;if(phase==='surface'&&y>=c.h-4)b=deep?-1:lwVoxel5(x,y,z,c,f);if(phase==='fill'&&(y<c.h-4||deep))b=lwVoxel5(x,y,z,c,f);}if(b!==last){if(last!==null)a.push({x,z,y:start,end:y-1,b:last});last=b;start=y;}}return a.reverse();}
lwSurfaceRuns=function(x,z,r){r=lwTerrainVersion(x,z,r);return r===5?lwRuns5(x,z,'surface'):lwSurfaceBefore5(x,z,r);};
lwFillRuns=function(x,z,r){r=lwTerrainVersion(x,z,r);return r===5?lwRuns5(x,z,'fill'):lwFillBefore5(x,z,r);};
function lwFixedChests5(){const c=LW_ART5.cave;return [{x:49,y:lwEntryY5()-18,z:-5,b:6},{x:0,y:49,z:12,b:0}].concat(LW_ART5.islands.map(q=>({x:q.x-2,y:q.y+5,z:q.z-2,b:7})));}
function lwStructureChest5(q){return {x:q.x+2,y:q.y+([1,5,6].includes(q.b)?2:1),z:q.z+2,b:[0,2,5,6,8,4,7,12][q.b]};}


/* Nature pass 9: terrain revision 6; earlier 1..5 kernels stay immutable.
 * Actual Water is the only non-Lucky landscape material. No constructed cave gate. */
const NAT9={enabled:globalThis.LWW_NATURE9!==false,water:25,local:{x0:-60,x1:84,z0:-52,z1:56}};
function natWater9(x,z){if(Math.hypot(x,z)<19)return null;const center=-32+Math.sin(z/27)*7+Math.sin(z/61)*3,river=Math.abs(x-center),lake=Math.hypot((x+38)/19,(z-32)/16);let width=5+1.3*Math.sin(z/17),d=river/width;if(lake<1.25)d=Math.min(d,lake);if(d>1.7)return null;return {level:39,bed:Math.floor(33+Math.min(1.7,d)*4),d};}
function natRavine9(x,z){const local=x>=16&&x<=79,center=local?-5+Math.sin((x-16)/12)*2:Math.sin(x/29)*5+Math.floor(z/128)*128+34;if(!local&&Math.hypot(x,z)<90)return null;const along=local?x-16:((x%110)+110)%110,width=local?3.1+Math.sin(along/8)*.7:2.5+lwNoise(x/22,0,z/22,9021)*2,dist=Math.abs(z-center);if(dist>width+4)return null;const floor=local?48-Math.min(25,Math.floor(along*.5)):Math.max(9,lwColumn4(x,z).h-18);return {floor,width,dist,open:local?x<43:along<57,center,local};}
function natColumn9(x,z){const c=lwColumn4(x,z);c.r=6;const w=natWater9(x,z),v=natRavine9(x,z);if(w){c.h=Math.min(c.h,Math.max(39,w.bed+Math.floor(Math.max(0,w.d-1)*12)));c.water=w;}if(v){const rim=lwSmooth(lwClamp((v.dist-v.width)/4,0,1));if(v.open)c.h=Math.floor(lwMix(v.floor,c.h,rim));else if(v.local)c.h=Math.max(c.h,v.floor+8+Math.floor(lwNoise(x/9,0,z/9,9023)*3));c.ravine=v;}c.island=lwIslandShape5(x,z,c);return c;}
function natTreeSites9(x,z){const out=[],gx=Math.floor(x/16),gz=Math.floor(z/16);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const X=gx+i,Z=gz+j;if(lwHash(X,0,Z,9041)>.52)continue;const px=X*16+4+Math.floor(lwHash(X,0,Z,9043)*8),pz=Z*16+4+Math.floor(lwHash(X,0,Z,9049)*8);if(Math.hypot(px,pz)<20||Math.abs(x-px)>5||Math.abs(z-pz)>5)continue;const c=natColumn9(px,pz);if(c.water||c.ravine||c.h>94)continue;out.push({x:px,z:pz,y:c.h,h:5+Math.floor(lwHash(X,0,Z,9053)*4),type:lwHash(X,0,Z,9059)<.24?'pine':'oak'});}return out;}
function natTreeBlock9(q,x,y,z){const a=Math.abs(x-q.x),b=Math.abs(z-q.z),h=y-q.y;if(h<=0||h>q.h+3)return null;if(a===0&&b===0&&h<=q.h)return 5;if(q.type==='pine'){const r=Math.max(0,Math.floor((q.h+3-h)/2));if(h>=3&&a+b<=r+1&&Math.max(a,b)<=Math.min(3,r))return h%3===0?7:4;}else{const d=(x-q.x)**2+(z-q.z)**2+(h-q.h)**2*1.6;if(h>=q.h-2&&d<12+lwHash(x,y,z,9067)*2)return lwHash(x,y,z,9071)<.14?7:4;}return null;}
function natPodium9(x,y,z){if(Math.abs(x)>10||z<7||z>18)return null;if(y===48)return Math.abs(x)===10||z===18?9:5;if(y<48)return null;if(y>=49&&y<=65){for(const q of [{x:0,h:3,b:9},{x:-5,h:2,b:10},{x:5,h:1,b:5}])if(Math.abs(x-q.x)<=1&&z>=12&&z<=14&&y<=48+q.h)return y===48+q.h?q.b:5;if(Math.abs(x)===9&&z===16&&y<=53)return y===53?9:5;return -1;}return null;}
function natVoxel9(x,y,z,c,f){c=c||natColumn9(x,z);if(y<-32||y>143)return -1;const legacy=Object.assign({},c,{r:4});let b=lwVoxel4(x,y,z,legacy,f||lwFeatures4(x,z));if(y<=-30)return b;
 // Unframed winding ravine descends to a rough, low-roofed walk-in cavern.
 const v=c.ravine;if(v&&v.dist<=v.width){if(y===v.floor)b=lwMaterial4(x,y,z,c);if(y>v.floor&&(v.open||y<=v.floor+5+Math.floor(lwNoise(x/7,0,z/9,9081)*2)))b=-1;}
 if(x>48&&x<84){const dx=x-67,dz=z+6,dy=y-29;if(dx*dx/196+dz*dz/100+dy*dy/49<1&&y>23)b=-1;}
 if(v&&v.dist<=v.width&&y===v.floor)b=lwMaterial4(x,y,z,c);
 if(c.water&&y>c.water.bed&&y<=c.water.level)b=NAT9.water;
 // Thin Lucky bed seals water above older caves; banks are carved, never flooded over.
 if(c.water&&y<=c.water.bed&&y>=c.water.bed-2)b=lwMaterial4(x,y,z,c);
 const sky=lwIslandShape5(x,z,c);if(sky&&y>=sky.bottom&&y<=sky.top)b=y===sky.top?7:y>sky.top-4?11:5;const skywork=lwSkyBuild5(x,y,z);if(skywork!==null)b=skywork;
 if(y>c.h)for(const q of c.trees||(c.trees=natTreeSites9(x,z))){const k=natTreeBlock9(q,x,y,z);if(k!==null)b=k;}
 if(Math.hypot(x,z)<=17&&y>=49&&y<=66)b=-1;const podium=natPodium9(x,y,z);if(podium!==null)b=podium;return b;}
function natMaterial9(b){return b<0?'Air':b===NAT9.water?'Water':LW_LUCKY[b];}
function natRuns9(x,z,phase){const c=natColumn9(x,z),f=lwFeatures4(x,z),out=[];let last=null,start=-32;const front=Math.min(c.h-4,c.water?c.water.bed-2:c.h-4,c.ravine?c.ravine.floor-1:c.h-4);for(let y=-32;y<=144;y++){let b=null;if(y<144){const deep=c.island&&y>=c.island.bottom&&y<=c.island.top-5;if(phase==='surface'&&y>=front)b=deep?-1:natVoxel9(x,y,z,c,f);if(phase==='fill'&&(y<front||deep))b=natVoxel9(x,y,z,c,f);}if(b!==last){if(last!==null)out.push({x,z,y:start,end:y-1,b:last});last=b;start=y;}}return out.reverse();}
const natColumnBefore9=lwColumn,natVoxelBefore9=lwVoxel,natSurfaceBefore9=lwSurfaceRuns,natFillBefore9=lwFillRuns,natFeaturesBefore9=lwFeatures;
lwColumn=function(x,z,r){return lwTerrainVersion(x,z,r)===6?natColumn9(x,z):natColumnBefore9(x,z,r);};
lwVoxel=function(x,y,z,c,f,r){return (c?.r||lwTerrainVersion(x,z,r))===6?natVoxel9(x,y,z,c,f):natVoxelBefore9(x,y,z,c,f,r);};
lwSurfaceRuns=function(x,z,r){return lwTerrainVersion(x,z,r)===6?natRuns9(x,z,'surface'):natSurfaceBefore9(x,z,r);};
lwFillRuns=function(x,z,r){return lwTerrainVersion(x,z,r)===6?natRuns9(x,z,'fill'):natFillBefore9(x,z,r);};
lwFeatures=function(x,z,r){return lwTerrainVersion(x,z,r)===6?lwFeatures4(x,z):natFeaturesBefore9(x,z,r);};
function natLocal9(x,z){const a=NAT9.local;return x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1&&(Math.hypot(x,z)<=18||x>=16&&x<=84&&z>=-19&&z<=12||!!natWater9(x,z)||natTreeSites9(x,z).length>0);}

function natFloor9(x){return 48-Math.min(25,Math.floor(Math.max(0,x-16)*.5));}


/* Versioned, pure gameplay definitions. Viewer and native runtime share this catalogue.
 * New rolls use v6; v1/v5 receipts keep their original reward definitions. */
const LC6={version:6,maxEvents:4,maxEventCells:96,eventSeconds:38,maxHeldParts:72,maxEventMobs:8,
 relics:[
 {id:'skyhook',name:'Skyhook Spindle',base:'Stick',kind:'slinger',cool:5000,description:'USE: latch onto a loaded block and pull forward. Tap the starter slinger for swinging.'},
 {id:'stormloom',name:'Stormloom',base:'Iron Bow',kind:'cartridge',cool:6000,description:'USE: a precise arc strike chains to two nearby valid targets. Normal bow fire remains native.'},
 {id:'drill',name:'Strata Splitter',base:'Diamond Pickaxe',kind:'pick',cool:4500,description:'USE: queue a bounded 3 by 3 mining face. Every block uses the normal saved mining transaction.'},
 {id:'aegis',name:'Dawn Aegis',base:'Iron Helmet',kind:'core',cool:14000,description:'USE: six seconds of damage reduction and a restorative pulse. Held relic, not auto-equipped armour.'},
 {id:'phoenix',name:'Phoenix Heart',base:'Moonstone Fragment',kind:'core',cool:14000,description:'USE: heal, clear Poison and Slowness, then recover health in three pulses.'},
 {id:'riftfang',name:'Riftfang',base:'Diamond Sword',kind:'blade',cool:5500,description:'USE: a guarded forward dash and close-range strike. All player damage requires mutual PvP.'},
 {id:'starfall',name:'Starfall Focus',base:'Diamond',kind:'impact',cool:9000,description:'USE: mark a loaded target for three delayed star strikes. Never damages terrain.'},
 {id:'architect',name:'Waymaker',base:'Glass',kind:'beacon',cool:18000,description:'USE: grow a temporary Lucky-only stepping bridge through clear, completed space.'}
 ],
 // [id, title, event recipe, weight]. Weights are ours, not copied native odds.
 families:{
 fortune:[['satchel','Wanderer’s satchel','none',30],['cache','A door in the dust','cache',16],['constellation','Follow the constellation','steps',12],['prism','Prism bloom','bloom',12],['wild','Wild company','ambush',8],['well','The wishing well','well',12],['shower','Lucky shower','shower',10]],
 rare:[['vault','Silver-vault delivery','cache',25],['stair','The silver ascent','steps',20],['echo','Echo crystals','bloom',20],['well','Wish twice','well',20],['shower','Silver lining','shower',15]],
 super:[['royal','Royal supply drop','cache',25],['crown','Crown of paths','steps',20],['festival','Prismatic festival','shower',20],['spire','The crowned spire','obelisk',20],['well','A generous constellation','well',15]],
 tools:[['kit','A better set of hands','none',24],['haste','Overclocked','haste',24],['strata','Read the strata','bloom',20],['workshop','Pocket workshop','cache',18],['survey','Surveyor’s ascent','steps',14]],
 weapon:[['arsenal','Arsenal roll','none',25],['duelist','Duelist’s tempo','speed',20],['trial','The sparring circle','ambush',18],['rack','Sealed weapon rack','cache',22],['range','Firing-line spires','obelisk',15]],
 armour:[['wardrobe','Wardrobe of steel','none',24],['ward','Hold the line','ward',26],['bastion','Bastion bloom','bastion',20],['armoury','The quartermaster','cache',20],['spring','Second wind','heal',10]],
 food:[['picnic','Expedition picnic','none',22],['feast','Feast of light','feast',26],['orchard','The Lucky orchard','orchard',22],['hamper','A hamper from nowhere','cache',18],['sprint','Sugar rush','speed',12]],
 building:[['crate','Architect’s crate','none',24],['bridge','A path is a promise','bridge',24],['pavilion','Pocket pavilion','pavilion',22],['scaffold','Sky scaffold','steps',18],['supply','Site delivery','cache',12]],
 potion:[['brew','Bottled possibility','brew',26],['fountain','The prism fountain','well',22],['updraft','Updraft laboratory','jump',18],['elixir','Clean slate','cleanse',20],['lab','Alchemy delivery','cache',14]],
 pet:[['friend','A friend answers','pet',34],['swift','Swift paws','pet',22],['guardian','A loyal guardian','pet',18],['den','Companion’s sanctuary','petden',16],['treats','Treat trail','pet',10]],
 evil:[['hex','Hexed cache','hex',25],['warning','Bad omen','hazard',24],['cage','Cursed cache','cage',18],['reaver','Ambush','ambush',18],['deal','Dark bargain','obelisk',15]],
 gun:[['loadout','Field loadout','none',28],['supply','Ammunition courier','cache',25],['focus','Deadeye tempo','speed',20],['bunker','Firing shelter','bastion',15],['flare','Signal flare','shower',12]],
 ultra:[['skyhook','The sky remembers','ultra',1],['stormloom','Thunder, woven','ultra',1],['drill','A fault in the mountain','ultra',1],['aegis','Dawn holds','ultra',1],['phoenix','From the embers','ultra',1],['riftfang','A seam in reality','ultra',1],['starfall','A pocket constellation','ultra',1],['architect','Leave a path behind','ultra',1]]
 }};
function lcPick6(list,n){let total=0;for(const a of list)total+=a[3];let k=n*total;for(const a of list){k-=a[3];if(k<0)return a;}return list[list.length-1];}
function lcRelic6(id){return LC6.relics.find(r=>r.id===id)||null;}
function lcReward6(item,amount,relic){return {item,amount:Math.max(1,Math.floor(amount||1)),...(relic?{relic}: {})};}
function lcOutcome6(x,y,z,b,preview){const f=lwArtFamily5(b),tier=lwArtTier5(b),list=LC6.families[f.id]||LC6.families.fortune,q=Number.isInteger(preview)&&list[preview]?list[preview]:lcPick6(list,lwHash(x,y,z,6101)),roll=s=>lwHash(x,y,z,s),pick=(a,s)=>a[Math.floor(roll(s)*a.length)],rank=tier===1?'Iron':tier===2?'Diamond':'Moonstone',rewards=[],add=(i,n,r)=>rewards.push(lcReward6(i,n,r));
 const n=2+Math.floor(roll(6113)*3)*tier;
 if(f.id==='ultra'){const r=lcRelic6(q[0]);add(r.base,1,r.id);add('Diamond',5+Math.floor(roll(6119)*5));add('Moonstone',2+Math.floor(roll(6121)*3));}
 else if(f.id==='tools'){add(pick([rank+' Pickaxe',(tier>=3?'Diamond':rank)+' Axe',(tier>=3?'Diamond':rank)+' Spade'],6127),1);add('Iron Bar',n);if(tier>=2)add('Diamond',tier);}
 else if(f.id==='weapon'){add(pick([rank+' Sword',(tier>=2?'Diamond':'Iron')+' Bow'],6131),1);add('Arrow',8*tier);if(tier>=3)add('Gold Bar',n);}
 else if(f.id==='armour'){add((tier>=3?'Diamond':rank)+' '+pick(['Helmet','Chestplate','Leggings','Boots'],6133),1);add('Iron Bar',n);if(tier>=2)add('Diamond',tier);}
 else if(f.id==='food'){add(pick(['Apple','Bread','Watermelon Slice','Gold Watermelon Slice','Wheat'],6137),n+3);add(pick(['Bread','Apple'],6139),2+tier);if(tier>=2)add('Gold Watermelon Slice',tier);}
 else if(f.id==='building'){add(['Building Lucky Block','Rare Building Lucky Block','Super Building Lucky Block'][Math.min(2,tier-1)],8+4*tier);add('Glass',4+4*tier);if(tier>=2)add('Gold Bar',tier);}
 else if(f.id==='potion'){add('Moonstone Fragment',3*tier);add(pick(['Apple','Gold Watermelon Slice','Diamond'],6143),tier+1);if(tier>=3)add('Moonstone',2);}
 else if(f.id==='pet'){add(pick(['Apple','Wheat','Bread'],6149),6);add('Gold Watermelon Slice',2);}
 else if(f.id==='gun'){add(pick(['M1911','MP40','M16','AK-47'],6151),1);add('Ammo',24);}
 else if(f.id==='evil'){add(pick(['Gold Bar','Diamond','Moonstone'],6157),n);add('Evil Lucky Block',1);}
 else{add(pick([rank+' Sword',rank+' Pickaxe',(tier>=2?'Diamond':'Iron')+' Bow',(tier>=2?'Diamond':'Iron')+' Helmet','Bread','Glass','Building Lucky Block','Gold Bar','Diamond','Moonstone Fragment','Wood Hang Glider',(tier>=2?'Diamond':'Iron')+' Boots',rank+' Axe','Weapon Lucky Block','Food Lucky Block'],6161),1);add(pick(['Iron Bar','Gold Bar','Apple','Arrow','Building Lucky Block'],6163),n);if(tier>=2)add(pick(['Diamond','Moonstone','Rare Weapon Lucky Block','Rare Armour Lucky Block'],6169),tier);if(tier>=3&&roll(6173)>.58){const r=LC6.relics[Math.floor(roll(6179)*LC6.relics.length)];rewards[0]=lcReward6(r.base,1,r.id);}}
 return {version:6,id:f.id+'.'+q[0],title:q[1],event:q[2],family:f.id,tier,color:f.color,rewards,pet:['Pig','Wolf','Wildcat'][Math.floor(roll(6187)*3)],duration:LC6.eventSeconds};}
function lcBonus6(x,y,z,b){const o=lcOutcome6(x,y,z,b);return [lcReward6('Diamond',o.tier+1),lcReward6(o.family==='gun'?'Ammo':o.family==='food'?'Bread':'Gold Bar',4*o.tier)];}
// Pure event geometry: only Air->Lucky/Chest is ever allowed. No mined ground is restored.
function lcCells6(kind,b){const rotation=Number(kind.split('|')[1]||0);kind=kind.split('|')[0];const utility=kind==='waybridge';if(utility)kind='bridge';const out=[],seen=Object.create(null),add=(x,y,z,k)=>{const key=[x,y,z].join(',');if(!seen[key]){seen[key]=true;out.push([x,y,z,k]);}},lucky=LW_LUCKY.includes(b)?b:'Building Lucky Block';
 if(['cache','well','petden','ultra','feast'].includes(kind)){for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(Math.max(Math.abs(x),Math.abs(z))===2||kind==='cache'||kind==='feast')add(x,0,z,lucky);if(kind==='cache'){add(0,0,0,lucky);add(0,1,0,'Loot Chest');}if(kind==='well'||kind==='ultra')for(const x of [-2,2])for(const z of [-2,2])for(let y=1;y<=3;y++)add(x,y,z,y===3?'Super Potion Lucky Block':lucky);}
 else if(kind==='steps'||kind==='bridge'){for(let i=0;i<9;i++)for(let x=-1;x<=1;x++)add(x,kind==='steps'?Math.floor(i/2):0,i,lucky);if(!utility)add(0,kind==='steps'?5:1,8,'Loot Chest');}
 else if(kind==='pavilion'||kind==='bastion'||kind==='cage'){for(const x of [-2,2])for(const z of [-2,2])for(let y=0;y<5;y++)add(x,y,z,lucky);for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(Math.abs(x)===2||Math.abs(z)===2)add(x,4,z,'Super Building Lucky Block');if(kind==='cage')for(const x of [-2,2])for(let z=-1;z<=1;z++)add(x,1,z,'Evil Lucky Block');}
 else if(kind==='orchard'){for(let y=0;y<4;y++)add(0,y,0,'Building Lucky Block');for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(Math.abs(x)+Math.abs(z)<=3)add(x,4,z,'Food Lucky Block');}
 else if(kind==='bloom'||kind==='obelisk'){for(let i=0;i<5;i++){const x=(i%3-1)*2,z=(Math.floor(i/3)*2)-1,h=i===2?6:3+i%2;for(let y=0;y<h;y++)add(x,y,z,y===h-1?'Super Potion Lucky Block':lucky);}}
 if(['pavilion','bastion','cage','bloom','obelisk','orchard'].includes(kind)){add(0,0,2,lucky);add(0,1,2,'Loot Chest');}return rotation?out.map(q=>{const x=q[0],z=q[2];return rotation===1?[z,q[1],-x,q[3]]:rotation===2?[-x,q[1],-z,q[3]]:[-z,q[1],x,q[3]];}):out;}

const lcBaseModels6=lwModelParts5;
function lcRelicParts6(id){const r=lcRelic6(id);if(!r)return [];const a=lcBaseModels6(r.kind).map(q=>({position:q.position.slice(),size:q.size.slice(),color:q.color,glow:q.glow})),add=(p,s,c)=>a.push({position:p,size:s,color:c,glow:true});if(id==='skyhook')for(const x of [-.7,.7]){add([x,.15,.55],[.15,.15,.65],'#8aebff');add([x,.15,.94],[.15,.45,.12],'#8aebff');}if(id==='stormloom')for(const x of [-.65,.65]){add([x,.2,.3],[.65,.14,.14],'#8aebff');add([x*1.3,.2,.52],[.12,.16,.5],'#8aebff');}if(id==='drill')for(let i=0;i<4;i++)add([.42-i*.2,1.62+i*.1,0],[.22,.12,.34],'#f4ce72');if(id==='aegis'){add([0,1,.27],[1.18,1.3,.14],'#f4ce72');add([0,1,.36],[.17,.9,.06],'#e9f7ff');add([0,1,.37],[.75,.15,.07],'#e9f7ff');}if(id==='phoenix')for(const x of [-.67,.67])for(let i=0;i<3;i++)add([x+(x>0?1:-1)*i*.15,1.03-i*.16,0],[.19,.38,.09],'#ff9b89');if(id==='riftfang'){add([-.22,1.6,0],[.12,.9,.1],'#c3a5ff');add([.22,1.6,0],[.12,.9,.1],'#c3a5ff');add([0,.75,.13],[.22,.22,.08],'#f7d98e');}if(id==='starfall')for(let i=0;i<5;i++)add([Math.cos(i*Math.PI*2/5)*.9,.3+Math.sin(i*Math.PI*2/5)*.9,0],[.12,.28,.12],'#d6beff');if(id==='architect')for(const x of [-1,1]){add([x,.9,0],[.12,1.8,.13],'#9ae0cd');add([0,1.95,x*.3],[2.1,.12,.12],'#9ae0cd');}return a;}
lwModelParts5=function(kind){if(kind==='companion'){const a=[],add=(p,s,c)=>a.push({position:p,size:s,color:c,glow:false});add([0,.55,0],[.55,.45,.95],'#9cacc2');add([0,.88,.55],[.5,.45,.5],'#b6c8dc');add([0,.79,.85],[.3,.2,.2],'#dceef5');for(const x of [-.2,.2])for(const z of [-.3,.3])add([x,.2,z],[.15,.4,.17],'#697b97');for(const x of [-.18,.18]){add([x,1.16,.5],[.13,.25,.17],'#697b97');add([x,.94,.81],[.055,.06,.02],'#24334c');}add([0,.75,-.7],[.15,.2,.65],'#b6c8dc');return a;}return kind.startsWith('relic:')?lcRelicParts6(kind.slice(6)):lcBaseModels6(kind);};
for(const r of LC6.relics)LW_ART5.models.push({id:'relic-'+r.id,name:r.name,group:'Signature relics',kind:'relic:'+r.id,actionKind:r.kind,relic:r.id,color:'#ddc18c',status:'Functional native relic + shared model',description:r.description});


/* Loot revision 8. New rolls only; v1/v5/v6 receipts keep their old definitions.
 * Native-style variety, not recovered native odds. No mandatory diamond side-pay.
 * Building rolls grant usable surveying/mining/traversal gear plus a physical
 * scene, not inventories of unplaceable construction blocks. */
const LC8={version:8,rollVersion:8,
 potions:['Speed Potion','Jump Potion','Haste Potion','Instant Healing Potion','Regeneration Potion','Defense Potion','Strength Potion','Double Jump Potion','Heat Resistance Potion','X-Ray Vision Potion','Mining Yield Potion','Knockback Potion','Shield Potion','Milk Potion','Teleportation Potion'],
 foods:['Bread','Apple','Watermelon Slice','Gold Watermelon Slice','Steak','Baked Potato','Pumpkin Pie','Cornbread','Mushroom Soup','Glowing Soup','Night Vision Soup','Carrot','Gold Carrot','Cooked Porkchop','Cherry','Banana'],
 weapons:['Sword','Bow','Crossbow','Spear','Dagger','Mace','Whip','Boomerang','Gauntlets'],
 utility:['Wood Hang Glider','Iron Hang Glider','Compass','Snowball','Moonstone Orb','Yellow Balloon','Cyan Balloon','Purple Balloon','Double Jump Potion','Teleportation Potion'],
 building:['Building Lucky Block','Rare Building Lucky Block','Super Building Lucky Block','Glass','White Glass','Cyan Glass','Light Blue Glass'],
 guns:['M1911','MP40','Double Barrel','M16','AK-47','Deagle','TAR-21','AWP'],
 pets:['Pig','Wolf','Wildcat'],
 normal:[['weapon',17],['tool',16],['armour',12],['food',17],['potion',16],['utility',12],['building',6],['treasure',4]],
 chestTheme:['expedition','armoury','workshop','alchemist','provisions','skyfarer','builder','relic-vault']};
function lcChoose8(a,n){let sum=0;for(const q of a)sum+=q[1];let k=n*sum;for(const q of a){k-=q[1];if(k<0)return q[0];}return a[a.length-1][0];}
function lcRank8(t,n){const a=t<=1?['Stone','Stone','Iron','Iron','Iron','Gold','Gold','Diamond']:t===2?['Iron','Gold','Diamond','Diamond','Diamond','Moonstone']:['Gold','Diamond','Diamond','Moonstone','Moonstone','Moonstone'];return a[Math.min(a.length-1,Math.floor(n*a.length))];}
function lcItem8(cat,t,roll,salt){const pick=(a,s)=>a[Math.floor(roll(salt+s)*a.length)],rank=lcRank8(t,roll(salt)),amount=(lo,hi)=>lo+Math.floor(roll(salt+7)*(hi-lo+1));let item,n=1;
 if(cat==='weapon'){const kind=pick(LC8.weapons,1);item=(rank==='Moonstone'&&['Bow','Crossbow','Gauntlets'].includes(kind)?'Diamond':rank)+' '+kind;if(item==='Stone Gauntlets')item='Wood Gauntlets';}
 else if(cat==='tool'){const kind=pick(['Pickaxe','Axe','Spade','Shears'],1);item=kind==='Shears'?(t>=3?'Artisan Shears':'Shears'):(rank==='Moonstone'&&kind!=='Pickaxe'?'Diamond':rank)+' '+kind;}
 else if(cat==='armour'){item=(rank==='Stone'?'Wood':rank==='Moonstone'?'Diamond':rank)+' '+pick(['Helmet','Chestplate','Gauntlets','Leggings','Boots'],1);}
 else if(cat==='food'){item=pick(LC8.foods,1);n=/Soup|Steak|Pie/.test(item)?amount(1,2+t):amount(2,4+t*2);}
 else if(cat==='potion'){item=pick(LC8.potions,1);if(t>=2&&['Speed Potion','Haste Potion','Regeneration Potion','Defense Potion','Strength Potion','Mining Yield Potion','Shield Potion','Instant Healing Potion'].includes(item)&&roll(salt+2)<.45)item+=' II';}
 else if(cat==='utility'){item=pick(LC8.utility,1);if(item==='Snowball')n=amount(8,16);}
 else if(cat==='building'){return lcItem8(roll(salt+11)<.60?'tool':roll(salt+11)<.85?'utility':'potion',t,roll,salt+41);}
 else if(cat==='gun'){item=pick(LC8.guns.slice(0,Math.min(8,3+t*2)),1);}
 else{item=pick(['Iron Bar','Gold Bar','Moonstone Fragment','Gold Coin','Diamond','Moonstone'],1);n=item==='Diamond'||item==='Moonstone'?amount(1,t):amount(2,4+t);}
 const r=lcReward6(item,n);if(['weapon','tool','armour'].includes(cat)&&t>=2&&roll(salt+3)<(t===2?.28:.6)){r.enchant={tier:t>=3?'Tier 3':'Tier 2',name:cat==='weapon'?'Damage':cat==='tool'?'Break Speed':'Protection',level:t>=3?2:1};}return r;
}
function lcOutcome8(x,y,z,b,preview){const family=lwArtFamily5(b),list=LC6.families[family.id]||LC6.families.fortune,q=Number.isInteger(preview)&&list[preview]?list[preview]:lcPick6(list,lwHash(x,y,z,6101)),base={id:family.id+'.'+q[0],title:q[1],event:q[2],family:family.id,tier:lwArtTier5(b),color:family.color,duration:LC6.eventSeconds},roll=s=>lwHash(x,y,z,s),t=base.tier,f=base.family,rewards=[];let cat;
 if(f==='ultra'){const relic=lcRelic6(base.id.split('.')[1]);rewards.push(lcReward6(relic.base,1,relic.id));if(roll(8101)<.25)rewards.push(lcItem8('potion',3,roll,8107));}
 else{
  cat=({tools:'tool',weapon:'weapon',armour:'armour',food:'food',building:'building',potion:'potion',pet:'food',gun:'gun'})[f];
  if(!cat)cat=lcChoose8(f==='evil'?[['weapon',27],['potion',28],['utility',20],['treasure',25]]:LC8.normal,roll(8111));
  rewards.push(lcItem8(cat,t,roll,8123));
  // A second part is purposeful, not an automatic mineral tax.
  if(cat==='gun')rewards.push(lcReward6('Ammo',16+8*t));
  else if(cat==='weapon'&&/ Bow| Crossbow/.test(rewards[0].item))rewards.push(lcReward6('Arrow',6+4*t));
  else if(f==='pet')rewards[0]=lcReward6(['Apple','Wheat','Bread'][Math.floor(roll(8131)*3)],3+2*t);
  else if(t>=2&&roll(8137)<.18)rewards.push(lcItem8(['potion','food','utility'][Math.floor(roll(8141)*3)],t,roll,8147));
  if((f==='super'||t>=3)&&roll(8153)<.08){const r=LC6.relics[Math.floor(roll(8159)*8)];rewards[0]=lcReward6(r.base,1,r.id);}
 }
 return Object.assign({},base,{version:8,rewards,category:cat||'relic',pet:LC8.pets[Math.floor(roll(8161)*3)],event:f==='building'&&base.event==='none'?'pavilion':base.event});
}
function lcChest8(x,y,z,b,structure){const roll=s=>lwHash(x,y,z,s),f=lwArtFamily5(b).id,t=lwArtTier5(b),themes=structure?[['expedition',18],['armoury',14],['workshop',14],['alchemist',14],['provisions',12],['skyfarer',12],['builder',8],['relic-vault',8]]:[[({tools:'workshop',weapon:'armoury',armour:'armoury',food:'provisions',building:'builder',potion:'alchemist',pet:'provisions',gun:'armoury'})[f]||'expedition',70],['skyfarer',15],['relic-vault',15]],theme=lcChoose8(themes,roll(8201)),cats=({expedition:['tool','food','potion','utility'],armoury:['weapon','armour','potion','weapon'],workshop:['tool','tool','potion','utility'],alchemist:['potion','potion','utility','food'],provisions:['food','food','potion','utility'],skyfarer:['utility','potion','food','tool'],builder:['building','tool','building','potion'],'relic-vault':['weapon','armour','utility','potion']})[theme],rewards=[],seen=new Set();const count=3+Math.floor(roll(8207)*3);
 for(let i=0;i<count;i++){let r;for(let j=0;j<8;j++){r=lcItem8(cats[(i+j)%cats.length],Math.min(3,t+(structure&&theme==='relic-vault'?1:0)),roll,8231+i*89+j*7);if(!seen.has(r.item))break;}if(seen.has(r.item))continue;seen.add(r.item);rewards.push(r);if(/ Bow| Crossbow/.test(r.item)&&!seen.has('Arrow')){rewards.push(lcReward6('Arrow',12));seen.add('Arrow');}}
 if(f==='gun'&&!seen.has('Ammo'))rewards.push(lcReward6('Ammo',32));
 return {theme,rewards:rewards.slice(0,6)};
}
function lcSpec8(t){return t.v===8?lcOutcome8(t.x,t.y,t.z,t.b):lcOutcome6(t.x,t.y,t.z,t.b);}


/* Original, deliberately simple Bloxd-style item silhouettes. Pixel-textured in pack.
 * 4–13 cuboids per item, flat readable profiles; no moving player assembly. */
const simpleModelBefore9=lwModelParts5;
lwModelParts5=function(kind){const a=[],add=(p,s,c)=>a.push({position:p,size:s,color:c,glow:false}),wood='#865b38',iron='#c6d4da',dark='#34434d',gold='#dfb54c',red='#cf5262',blue='#66b9ca',purple='#9f80c2',rope='#c5a16d';
 if(kind==='slinger'){add([0,-1,0],[.8,2,.75],wood);add([0,.3,0],[2.6,.8,.9],iron);add([1.15,1,0],[.6,1,.9],gold);add([.65,1.7,0],[1.6,.5,.9],gold);add([-.1,1.35,0],[.5,.65,.9],gold);add([-.9,.4,.52],[.65,.6,.15],dark);}
 else if(kind==='cartridge'){add([0,-.9,0],[.85,1.9,.8],wood);add([.4,.35,0],[2.6,1.05,1],blue);add([1.8,.35,0],[.65,.7,.8],iron);for(const z of [-.28,0,.28])add([2.16,.35,z],[.1,.28,.18],dark);add([-.5,1,0],[1,.3,.85],iron);}
 else if(kind==='lasso'){for(const s of [-1,1]){add([s*1.25,.7,0],[.45,2,.45],rope);add([0,.7+s*1.15,0],[2.2,.4,.45],rope);}add([.8,-1,0],[.5,1.8,.5],rope);add([1,-1.7,0],[.8,.45,.7],wood);}
 else if(kind==='impact'){add([0,-1,0],[1,1.8,1],dark);add([.6,.25,0],[3,1.6,1.3],red);add([2.25,.25,0],[.6,1.25,1.4],iron);add([2.58,.25,0],[.08,.72,.85],dark);add([-.3,1.2,0],[1,.4,1.1],iron);}
 else if(kind==='blade'||kind==='relic:riftfang'){const c=kind==='blade'?iron:purple;add([0,-1.5,0],[.55,1.7,.5],wood);add([0,-.5,0],[2,.4,.6],dark);add([0,1.1,0],[.9,2.8,.32],c);add([0,2.6,0],[.45,.55,.32],c);add([-.28,1,.2],[.18,2.5,.05],'#eef4f5');if(kind==='relic:riftfang'){add([.65,.1,0],[.5,.65,.32],purple);add([-.65,.65,0],[.5,.65,.32],purple);}}
 else if(kind==='pick'){add([0,-.3,0],[.55,4,.5],wood);add([0,1.8,0],[3.7,.7,.65],iron);add([1.6,1.3,0],[.6,.9,.65],iron);add([-1.5,1.6,0],[.7,.7,.65],iron);}
 else if(kind==='core'){add([-.65,1.2,0],[1.2,1,.5],red);add([.65,1.2,0],[1.2,1,.5],red);add([0,.35,0],[2.4,.9,.5],red);add([0,-.4,0],[1.4,.65,.5],red);add([0,-.95,0],[.55,.5,.5],red);add([-.85,1.35,.28],[.35,.35,.04],'#f2b9bc');}
 else if(kind==='wings'){add([0,.1,0],[.25,2.8,.3],dark);for(const s of [-1,1]){add([s*1.25,.75,0],[2.3,1.3,.12],iron);add([s*1.8,-.15,0],[1.2,.6,.12],blue);add([s*.75,-.4,0],[.8,.8,.12],blue);add([s*1.2,1.45,0],[2.6,.18,.3],dark);}}
 else if(kind==='relic:skyhook'){add([0,-.9,0],[.55,3,.55],wood);add([.7,1,0],[2,.5,.55],iron);add([1.6,1.7,0],[.5,1,.55],iron);add([1,2.3,0],[1.6,.45,.55],iron);}
 else if(kind==='relic:stormloom'){add([0,0,0],[.5,3.5,.5],wood);for(const s of [-1,1]){add([.65,s*1.8,0],[1,.5,.5],blue);add([1.3,s*2.1,0],[.45,.5,.5],blue);}add([1.5,0,0],[.1,4.2,.1],iron);add([.7,0,0],[2.5,.14,.14],iron);}
 else if(kind==='relic:drill'){add([0,-1,0],[.8,2,.8],wood);add([0,.4,0],[2,1,1.4],blue);add([0,1.3,0],[1.6,.7,1.1],iron);add([0,2,0],[1,.7,.7],iron);add([0,2.6,0],[.45,.6,.45],iron);}
 else if(kind==='relic:aegis'){add([0,1,0],[2.8,.6,1.9],blue);for(const s of [-1,1])add([s*1.1,.1,0],[.6,1.3,1.9],iron);add([0,.1,-.8],[2,1.3,.4],blue);add([0,.1,1],[.5,1,.3],iron);}
 else if(kind==='relic:phoenix'){add([0,-1,0],[.6,2,.5],wood);add([0,.6,0],[1,1.3,.5],gold);for(const s of [-1,1]){add([s*.9,.8,0],[.7,1.2,.45],red);add([s*1.4,1.7,0],[.6,1.2,.4],gold);}add([0,1.7,0],[.6,.9,.4],red);}
 else if(kind==='relic:starfall'){add([0,0,0],[1.3,3.6,.55],gold);add([0,0,0],[3.6,1.3,.55],gold);add([0,0,.34],[1.1,1.1,.15],blue);}
 else if(kind==='relic:architect'){add([0,-1,0],[.65,2,.6],wood);add([0,.6,0],[2.8,1.3,1.2],iron);add([0,.6,.7],[1,.9,.2],blue);}
 else return simpleModelBefore9(kind);return a;};
for(const m of LW_ART5.models)if(['slinger','cartridge','blade','wings','lasso','impact','pick','core'].includes(m.kind))m.status='Simple pixel-textured native-pack item';


/* Incremental greedy box packing of a bounded strip (not an entire 16x71x16
 * synchronous build). Vertical runs are rasterized, then equal cells expand
 * along Z and Y. Each box is volume-limited before it reaches the native API. */
function lwPackStrip(x,z,count,plans){const height=LW_CONFIG.maxY-LW_CONFIG.minY+1,grid=new Array(count*height).fill(0),out=[];
 for(let i=0;i<count;i++)for(const r of plans[i])for(let y=r.y;y<=r.end;y++)grid[(y-LW_CONFIG.minY)*count+i]=r.b+2;
 for(let yi=height-1;yi>=0;yi--)for(let i=0;i<count;i++){const value=grid[yi*count+i];if(!value)continue;let depth=1;while(i+depth<count&&grid[yi*count+i+depth]===value)depth++;let tall=1,maxH=Math.min(yi+1,Math.floor(360/depth));outer:while(tall<maxH){for(let j=0;j<depth;j++)if(grid[(yi-tall)*count+i+j]!==value)break outer;tall++;}
 for(let dy=0;dy<tall;dy++)for(let dz=0;dz<depth;dz++)grid[(yi-dy)*count+i+dz]=0;
 out.push({x:x,x2:x,z:z+i,z2:z+i+depth-1,y:LW_CONFIG.minY+yi-tall+1,end:LW_CONFIG.minY+yi,b:value-2});}
 return out;
}
function lwBuildStrip(j,index,count){const x=j.e.data.cx*8+Math.floor(index/8),z=j.e.data.cz*8+index%8,plans=[];for(let i=0;i<count;i++)plans.push(j.phase==='surface'?lwSurfaceRuns(x,z+i,j.e.data.r):lwFillRuns(x,z+i,j.e.data.r));return lwPackStrip(x,z,count,plans);}


/* Compact codec for the shared 10,000-character lobby DB. Full terrain history
 * is NOT a lobby record: completed tiles carry protected all-Lucky native seals. */
function lwPackBits(bits){if(!/[1-9a-f]/.test(bits))return 'z';let sparse=[];for(let i=0;i<bits.length;i++)if(bits[i]!=='0')sparse.push(i.toString(36)+'.'+bits[i]);const s='s'+sparse.join(',');return s.length<bits.length+1?s:'h'+bits;}
function lwUnpackBits(text){const length=64*(LW_CONFIG.maxY-LW_CONFIG.minY+1)/4;if(text==='z')return '0'.repeat(length);if(typeof text!=='string')throw Error('Bad compact mined bitmap');if(text[0]==='h'){const bits=text.slice(1);if(bits.length!==length||!/^[0-9a-f]+$/.test(bits))throw Error('Bad dense bitmap');return bits;}if(text[0]!=='s')throw Error('Unknown mined bitmap codec');const a=Array(length).fill('0');for(const pair of text.slice(1).split(',')){const q=pair.split('.'),i=parseInt(q[0],36);if(q.length!==2||!Number.isInteger(i)||i<0||i>=length||!/^[1-9a-f]$/.test(q[1])||a[i]!=='0')throw Error('Bad sparse bitmap');a[i]=q[1];}return a.join('');}
function lwStoreEncode(key,text){
 if(/^lww_c1_-?\d+_-?\d+$/.test(key)){const d=JSON.parse(text),owners=[];const out=d.out.map(t=>{let i=owners.indexOf(t.db);if(i<0){i=owners.length;owners.push(t.db);}return t.b==null?[t.i,i]:(t.v==null?[t.i,i,t.b]:[t.i,i,t.b,t.v]);});return 'C6|'+JSON.stringify([d.r||1,d.s,d.c,lwPackBits(d.bits),owners,out,d.u==null?d.c:d.u]);}
 if(key==='lww_player_r1'){const d=JSON.parse(text);return 'P4|'+JSON.stringify([d.seed,d.mined,d.pvp?1:0,d.mail.map(t=>(t.v==null?[t.x,t.y,t.z,t.b]:t.g==null&&t.h==null?[t.x,t.y,t.z,t.b,t.v]:[t.x,t.y,t.z,t.b,t.v,t.g||0,t.h||0])),d.pending?d.pending.c:null,...(d.rc?[d.rc]:[])]);}
 if(key==='lww_temporary_webs_r1'){const a=JSON.parse(text),base=a.length?Math.min(...a.map(w=>w.until)):0;return 'W4|'+JSON.stringify([base,a.map(w=>[w.x,w.y,w.z,w.until-base])]);}
 return text;
}
function lwStoreDecode(key,text){if(typeof text!=='string')return text;
 if(text.slice(0,3)==='C6|'){const a=JSON.parse(text.slice(3));if(!Array.isArray(a)||a.length!==7)throw Error('Bad surface journal');const d=JSON.parse(lwStoreDecode(key,'C5|'+JSON.stringify(a.slice(0,6))));d.u=a[6];return JSON.stringify(d);}
 if(text.slice(0,3)==='C5|'){const a=JSON.parse(text.slice(3));if(!Array.isArray(a)||a.length!==6||![1,2,3,4,5,6,7].includes(a[0]))throw Error('Bad terrain revision');const d=JSON.parse(lwStoreDecode(key,'C4|'+JSON.stringify(a.slice(1))));d.r=a[0];return JSON.stringify(d);}
 if(text.slice(0,3)==='C4|'){const m=/^lww_c1_(-?\d+)_(-?\d+)$/.exec(key),a=JSON.parse(text.slice(3));if(!m||!Array.isArray(a)||![5,6].includes(a.length)||!Array.isArray(a[3])||!Array.isArray(a[4])||a[3].length>16||a[4].length>16)throw Error('Bad compact chunk');const cx=Number(m[1]),cz=Number(m[2]);return JSON.stringify({v:1,s:a[0],c:a[1],bits:lwUnpackBits(a[2]),out:a[4].map(t=>({i:t[0],db:a[3][t[1]],token:cx+','+cz+':'+t[0],...(t[2]==null?{}:{b:t[2],...(t[3]==null?{}:{v:t[3]})})})),cx:cx,cz:cz,r:1});}
 if(text.slice(0,3)==='P4|'){const a=JSON.parse(text.slice(3));if(key!=='lww_player_r1'||!Array.isArray(a)||![5,6].includes(a.length)||!Array.isArray(a[3])||![0,1].includes(a[2]))throw Error('Bad compact player');return JSON.stringify({v:1,seed:a[0],mined:a[1],pvp:!!a[2],mail:a[3].map(t=>{const c=lwCoords(t[0],t[2]);return {token:c[0]+','+c[1]+':'+lwLocal(t[0],t[1],t[2]),x:t[0],y:t[1],z:t[2],b:t[3],...(t[4]==null?{}:{v:t[4]}),...(t.length<6?{}:{g:t[5],h:t[6]||0})};}),pending:a[4]===null?null:{c:a[4]},...(a.length===6?{rc:a[5]}:{})});}
 if(text.slice(0,3)==='W4|'){const a=JSON.parse(text.slice(3));if(key!=='lww_temporary_webs_r1'||!Array.isArray(a)||a.length!==2||!Number.isFinite(a[0])||!Array.isArray(a[1])||a[1].length>128)throw Error('Bad compact web journal');return JSON.stringify(a[1].map(t=>({x:t[0],y:t[1],z:t[2],until:a[0]+t[3]})));}
 return text;
}


// Reserve headroom below the observed shared 10k quota. Unknown pre-existing
// keys cannot be enumerated by this API; legacy journals are compacted on read.
function lwDbBucket(scope,pid){LW.dbBuckets=LW.dbBuckets||Object.create(null);const id=scope==='lobby'?'lobby':'player:'+pid;return LW.dbBuckets[id]||(LW.dbBuckets[id]={values:Object.create(null),characters:2});}
function lwDbObserve(scope,pid,key,value){const b=lwDbBucket(scope,pid),old=b.values[key]||0,n=value==null?0:key.length+4+(JSON.stringify(value)||'').length;b.characters+=n-old;if(n)b.values[key]=n;else delete b.values[key];return b;}
function lwDbReserve(scope,pid,key,value){const b=lwDbBucket(scope,pid);if(!Object.prototype.hasOwnProperty.call(b.values,key)){const old=scope==='lobby'?api.getLobbyDbValue(key):api.getPlayerDbValue(pid,key);lwDbObserve(scope,pid,key,old);}const old=b.values[key]||0,next=key.length+4+(JSON.stringify(value)||'').length;if(b.characters-old+next>8800&&next>old)throw Error('Lucky storage busy: awaiting journal cleanup or temporary-web expiry; save retained');}


function lwStoreNativeDelete(scope,pid,key){lwAssertArg(key,'storage delete key');if(scope==='lobby')api.deleteLobbyDbValue(key);else api.deletePlayerDbValue(pid,key);lwDbObserve(scope,pid,key,null);}
function lwStoreQueueSweep(scope,pid,key){if(!/^lww_/.test(key))return;LW.cleanQueue=LW.cleanQueue||[];LW.cleanSeen=LW.cleanSeen||Object.create(null);const id=scope+'|'+pid+'|'+key;if(LW.cleanSeen[id])return;LW.cleanSeen[id]=true;LW.cleanQueue.push({scope:scope,pid:pid,key:key,index:0});}
function lwStoreDropOldPages(scope,pid,key,oldHead,newHead){if(!oldHead)return;for(let bank=0;bank<2;bank++)for(let i=0;i<oldHead.pages;i++){if(newHead&&bank===newHead.bank&&i<newHead.pages)continue;try{lwStoreNativeDelete(scope,pid,lwStorePageKey(key,bank,i));}catch(e){lwError('storage page cleanup',e);lwStoreQueueSweep(scope,pid,key);}}lwStoreQueueSweep(scope,pid,key);}
function lwStoreRemove(scope,pid,key){const head=lwStoreHead(lwStoreNativeGet(scope,pid,key));lwStoreNativeDelete(scope,pid,key);lwStoreDropOldPages(scope,pid,key,head,null);}
function lwStoreSweepStep(){const queue=LW.cleanQueue;if(!queue||!queue.length)return;let budget=8;while(budget-->0&&queue.length){const q=queue[0];try{const head=lwStoreHead(lwStoreNativeGet(q.scope,q.pid,q.key)),bank=Math.floor(q.index/64),index=q.index%64;if(!head||head.bank!==bank||index>=head.pages){const key=lwStorePageKey(q.key,bank,index);if(lwStoreNativeGet(q.scope,q.pid,key)!=null)lwStoreNativeDelete(q.scope,q.pid,key);}q.index++;if(q.index>=128){queue.shift();delete LW.cleanSeen[q.scope+'|'+q.pid+'|'+q.key];}}catch(e){lwError('storage sweep',e);queue.push(queue.shift());break;}}}


/* Native argument-size guard. World Code size is NOT the API argument budget.
 * Conservative policy: each DB value's serialized argument <=760 UTF-8 bytes.
 * Large snapshots: bounded pages + alternating banks + last-written manifest.
 * Legacy plain JSON roots stay readable. No save reset or seed/version change. */
const LW_ARG_BUDGET=760,LW_PAGE_MAX=64,LW_RECORD_MAX=32768;
function lwArgSize(value){const s=JSON.stringify(value);if(s===undefined)return 0;let n=0;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);if(c<128)n++;else if(c<2048)n+=2;else if(c>=55296&&c<=56319&&i+1<s.length){n+=4;i++;}else n+=3;}return n;}
function lwAssertArg(value,label){const n=lwArgSize(value);if(n>LW_ARG_BUDGET)throw Error('Argument guard: '+label+' '+n+' bytes exceeds '+LW_ARG_BUDGET);return n;}
function lwStoreHash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
function lwStoreHead(raw){if(typeof raw!=='string'||raw.slice(0,6)!=='LWPG2|')return null;const a=raw.split('|');if(a.length!==7||a.slice(1).some(s=>!/^\d+$/.test(s)))throw Error('Malformed paged-save manifest');const n=a.slice(1).map(Number);if(!n.every(Number.isSafeInteger)||n[0]!==2||n[1]<1||n[2]>1||n[3]<1||n[3]>LW_PAGE_MAX||n[4]>LW_RECORD_MAX||n[5]>4294967295)throw Error('Unsupported paged-save manifest');return {revision:n[1],bank:n[2],pages:n[3],length:n[4],hash:n[5]};}
function lwStorePageKey(key,bank,index){return key+'~'+bank+'~'+index;}
function lwStoreNativeGet(scope,pid,key){lwAssertArg(key,'storage key');const value=scope==='lobby'?api.getLobbyDbValue(key):api.getPlayerDbValue(pid,key);lwDbObserve(scope,pid,key,value);return value;}
function lwStoreNativeSet(scope,pid,key,value){lwAssertArg(key,'storage key');const size=lwAssertArg(value,'storage value');LW.lastDb=scope+' '+key+' · '+size+' bytes';lwDbReserve(scope,pid,key,value);if(scope==='lobby')api.setLobbyDbValue(key,value);else api.setPlayerDbValue(pid,key,value);lwDbObserve(scope,pid,key,value);}
function lwStoreRead(scope,pid,key){const raw=lwStoreNativeGet(scope,pid,key),head=lwStoreHead(raw);if(!head){if(typeof raw==='string')lwStoreQueueSweep(scope,pid,key);return lwStoreDecode(key,raw);}lwStoreQueueSweep(scope,pid,key);
 let text='';for(let i=0;i<head.pages;i++){const part=lwStoreNativeGet(scope,pid,lwStorePageKey(key,head.bank,i));if(typeof part!=='string'||part.length>LW_RECORD_MAX||text.length+part.length>LW_RECORD_MAX)throw Error('Missing/oversized save page; original retained');text+=part;}
 if(text.length!==head.length||lwStoreHash(text)!==head.hash)throw Error('Save page checksum mismatch; original retained');return lwStoreDecode(key,text);
}
function lwStoreWriteImpl(scope,pid,key,text){if(typeof text!=='string'||text.length>LW_RECORD_MAX)throw Error('Save snapshot exceeds bounded storage capacity');
 text=lwStoreEncode(key,text);const old=lwStoreNativeGet(scope,pid,key),head=lwStoreHead(old);if(head)lwStoreDropOldPages(scope,pid,key,head,head);
 if(lwArgSize(text)<=LW_ARG_BUDGET){if(old!==text)lwStoreNativeSet(scope,pid,key,text);lwStoreDropOldPages(scope,pid,key,head,null);return;}
 const revision=(head?head.revision:0)+1,bank=head?1-head.bank:0,parts=[];
 if(!Number.isSafeInteger(revision))throw Error('Save revision exhausted');
 for(let i=0;i<text.length;){let size=Math.min(600,text.length-i),part=text.slice(i,i+size);while(lwArgSize(part)>LW_ARG_BUDGET){size-=16;if(size<1)throw Error('Cannot fit save page');part=text.slice(i,i+size);}parts.push(part);i+=size;}
 if(parts.length>LW_PAGE_MAX)throw Error('Too many save pages');
 for(let i=0;i<parts.length;i++)lwStoreNativeSet(scope,pid,lwStorePageKey(key,bank,i),parts[i]);
 // Commit pointer LAST. An interrupted page write leaves the old root readable.
 const manifest='LWPG2|2|'+revision+'|'+bank+'|'+parts.length+'|'+text.length+'|'+lwStoreHash(text);
 lwStoreNativeSet(scope,pid,key,manifest);lwStoreDropOldPages(scope,pid,key,head,{bank:bank,pages:parts.length});
}
function lwLobbyRead(key){return lwStoreRead('lobby',null,key);}
function lwLobbyWrite(key,text){return lwStoreWrite('lobby',null,key,text);}
function lwPlayerRead(pid,key){return lwStoreRead('player',pid,key);}
function lwPlayerWrite(pid,key,text){return lwStoreWrite('player',pid,key,text);}
function lwTextClip(text,budget){text=String(text);while(text&&lwArgSize(text)>budget)text=text.slice(0,Math.max(0,text.length-16));return text;}
function lwSmallHud(value){let text=typeof value==='string'?value:Array.isArray(value)?value.map(q=>q&&q.str||'').join(''):String(value);text=lwTextClip(text,620);return [{str:text,style:{color:'#d9e6ef',fontSize:'12px'}}];}

function lwStoreWrite(scope,pid,key,text){try{return lwStoreWriteImpl(scope,pid,key,text);}catch(e){lwStoreQueueSweep(scope,pid,key);throw e;}}


// Completion is part of native saved terrain, not an ever-growing lobby catalog.
// These eight Lucky seal blocks are inside the already-unmineable bottom layer.
const LW_TILE_SEAL=[11,8,3,5,10,9,2,7];
const LW_TILE_SEAL_V2=[10,7,2,9,11,3,8,5];
const LW_TILE_SEAL_V3=[7,11,9,3,8,10,5,2];
const LW_TILE_SEAL_V4=[9,5,11,7,3,8,2,10];
const LW_TILE_SEAL_V5=[5,9,7,11,2,3,10,8];
const LW_TILE_SEAL_V6=[4,1,12,6,21,15,18,0];
function lwSealForRevision(r){if(r===6)return LW_TILE_SEAL_V6;return r===1?LW_TILE_SEAL:r===2?LW_TILE_SEAL_V2:r===3?LW_TILE_SEAL_V3:r===4?LW_TILE_SEAL_V4:LW_TILE_SEAL_V5;}
function lwTileSealRevision(cx,cz){let old=true,fresh=true,third=true,fourth=true,fifth=true,sixth=true;for(let i=0;i<8;i++){const b=api.getBlock(cx*8+i,LW_CONFIG.minY,cz*8);if(!b||b==='Unloaded')return null;if(b!==LW_LUCKY[LW_TILE_SEAL[i]])old=false;if(b!==LW_LUCKY[LW_TILE_SEAL_V2[i]])fresh=false;if(b!==LW_LUCKY[LW_TILE_SEAL_V3[i]])third=false;if(b!==LW_LUCKY[LW_TILE_SEAL_V4[i]])fourth=false;if(b!==LW_LUCKY[LW_TILE_SEAL_V5[i]])fifth=false;if(b!==LW_LUCKY[LW_TILE_SEAL_V6[i]])sixth=false;}return old?1:fresh?2:third?3:fourth?4:fifth?5:sixth?6:0;}
function lwTileSealState(cx,cz){const r=lwTileSealRevision(cx,cz);return r===null?null:r>0;}
function lwRetireStep(){const keys=Object.keys(LW.cache);if(!keys.length)return;LW.retireCursor=(LW.retireCursor||0)%keys.length;
 for(let count=0;count<Math.min(keys.length,16);count++){const key=keys[LW.retireCursor++%keys.length],e=LW.cache[key],d=e.data;if(e.retired||d.c!==64||!e.checked||d.out.length||LW.job&&LW.job.key===key)continue;
 let seal=lwTileSealState(d.cx,d.cz);if(seal===null)continue;if(!seal){if(LW.writes+8>LW_CONFIG.writesPerTick||LW.voxels+8>LW_CONFIG.voxelsPerTick)return;for(let i=0;i<8;i++){lwWrite([d.cx*8+i,LW_CONFIG.minY,d.cz*8],[d.cx*8+i,LW_CONFIG.minY,d.cz*8],LW_LUCKY[lwSealForRevision(d.r)[i]]);LW.writes++;LW.voxels++;}seal=lwTileSealState(d.cx,d.cz);}
 if(!seal)return;
 // No unresolved outbox and all legacy removals reconciled before retiring.
 // Native Air cells preserve mined edits; a sealed tile is never regenerated.
 lwStoreRemove('lobby',null,key);e.retired=true;return;
 }
}


/* Runtime: finite work per frame, per-chunk checkpoint journal and durable loot
 * outbox. Automatic initialisation is intended ONLY for a fresh empty test world.
 * Not a migration tool. No network calls or imports are made in Bloxd. */
const LW_KEY='lww_world_r1',LW_PLAYER='lww_player_r1',LW_HEIGHT=LW_CONFIG.maxY-LW_CONFIG.minY+1;
const LW={ready:false,checked:false,error:'',retry:0,world:null,cache:Object.create(null),queue:[],queued:Object.create(null),job:null,
 deferred:Object.create(null),players:Object.create(null),genRetry:0,writeDepth:0,writes:0,voxels:0,frames:0,clock:0,cursor:0,diag:[],ui:Object.create(null),lease:0,reconcile:[],guard:Object.create(null)};
function lwTry(fn,fallback){try{return fn()}catch(e){return fallback;}}
function lwError(where,e){const s=where+': '+String(e&&e.message||e);if(LW.diag[LW.diag.length-1]!==s)LW.diag.push(s);if(LW.diag.length>12)LW.diag.shift();}
function lwSay(pid,text,color){text=lwTextClip(text,700);lwTry(()=>api.sendMessage(pid,text,{color:color||'#d9e6ef'}));}
function lwOwner(pid){return !!api.ownerDbId&&lwTry(()=>api.getPlayerDbId(pid)===api.ownerDbId,false);}
function lwDb(pid){const x=api.getPlayerDbId(pid);if(typeof x!=='string'||!x)throw Error('Stable identity unavailable');return x;}
function lwValidPos(p){return Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);}
function lwInside(x,z){return Number.isInteger(x)&&Number.isInteger(z)&&Math.abs(x)<LW_CONFIG.limit&&Math.abs(z)<LW_CONFIG.limit;}
function lwTerrainRevisionAt(x,z){const e=LW.cache['lww_c1_'+Math.floor(x/8)+'_'+Math.floor(z/8)];return e?e.data.r||1:(NAT9.enabled?6:5);}
function lwCKey(cx,cz){return 'lww_c1_'+cx+'_'+cz;}
function lwCoords(x,z){return [Math.floor(x/8),Math.floor(z/8)];}
function lwLocal(x,y,z){return ((x%8+8)%8*8+(z%8+8)%8)*LW_HEIGHT+(y-LW_CONFIG.minY);}
function lwBit(bits,index){return !!(parseInt(bits[Math.floor(index/4)],16)&(1<<(index%4)));}
function lwSetBit(bits,index){const i=Math.floor(index/4),n=parseInt(bits[i],16)|(1<<(index%4));return bits.slice(0,i)+n.toString(16)+bits.slice(i+1);}
function lwEmptyChunk(cx,cz){return {v:1,s:lwSeed,c:0,bits:'0'.repeat(64*LW_HEIGHT/4),out:[],cx:cx,cz:cz,r:NAT9.enabled?6:5};}
function lwValidateChunk(raw,cx,cz){
 if(raw===null||raw===undefined)return lwEmptyChunk(cx,cz);
 if(typeof raw!=='string'||raw.length>16000)throw Error('Bad chunk record');const r=JSON.parse(raw);
 if(!r||r.v!==1||r.s!==lwSeed||r.cx!==cx||r.cz!==cz||!Number.isInteger(r.c)||r.c<0||r.c>64||r.c%8!==0||typeof r.bits!=='string'||r.bits.length!==64*LW_HEIGHT/4||!/^[0-9a-f]+$/.test(r.bits)||!Array.isArray(r.out)||r.out.length>16)throw Error('Incompatible chunk journal');
 if(r.u!=null&&(!Number.isInteger(r.u)||r.u<r.c||r.u>64))throw Error('Bad surface cursor');if(r.r==null)r.r=1;if(r.r!==1&&r.r!==2&&r.r!==3&&r.r!==4&&r.r!==5&&r.r!==6&&r.r!==7)throw Error('Unsupported terrain revision');const seen=Object.create(null);for(const t of r.out){if(!t||!Number.isInteger(t.i)||t.i<0||t.i>=64*LW_HEIGHT||typeof t.db!=='string'||!t.db||t.db.length>160||!lwBit(r.bits,t.i)||t.token!==cx+','+cz+':'+t.i)throw Error('Bad loot outbox');if(t.v!=null&&![1,5,6,8].includes(t.v))throw Error('Bad outbox reward version');if(t.b!=null&&(!Number.isInteger(t.b)||t.b<0||t.b>=LW_LUCKY.length))throw Error('Bad outbox material');if(seen[t.token])throw Error('Duplicate/premature outbox');seen[t.token]=true;}return r;
}
function lwReadChunk(cx,cz){const k=lwCKey(cx,cz);let e=LW.cache[k];if(e){e.used=LW.frames;return e;}
 const raw=lwLobbyRead(k);let sealed=false;if(raw==null){const marker=lwTileSealRevision(cx,cz);if(marker===null){LW.deferred[k]=LW.frames+40;const error=Error('Tile seal is unloaded at '+cx+','+cz+'; no terrain overwritten');error.lwDeferred=true;throw error;}sealed=marker;}
 const data=lwValidateChunk(raw,cx,cz);if(sealed){data.c=64;data.r=sealed;}
 let savedSurface=Math.max(data.c,data.u||0);
 if(raw==null&&!sealed){const active=lwLobbyRead('lww_active_tile_r4');if(active!=null){const g=JSON.parse(active);if(!Array.isArray(g)||![3,5].includes(g.length)||!g.every(Number.isInteger)||g[2]<0||g[2]>56||g[2]%8||g.length===5&&(![1,2,3,4,5,6,7].includes(g[3])||g[4]<g[2]||g[4]>64||g[4]%8))throw Error('Bad active generation checkpoint');if(g[0]===cx&&g[1]===cz){data.c=g[2];data.r=g.length===5?g[3]:1;savedSurface=g.length===5?g[4]:g[2];}}}
 e={data:data,used:LW.frames,checked:data.c===64&&!/[1-9a-f]/.test(data.bits),scan:0,surface:savedSurface,fill:data.c,retired:!!sealed};
 // Compact an old journal before new allocation. Committing a smaller root frees
 // both old banks without deleting the only valid copy first.
 if(raw!=null){const root=lwStoreNativeGet('lobby',null,k),head=lwStoreHead(root),packed=lwStoreEncode(k,JSON.stringify(data));
 if(head)lwStoreDropOldPages('lobby',null,k,head,head);
 // At a full legacy quota, never allocate a second large snapshot just to
 // compact it. Read/reconcile it first, then retire it directly into the seal.
 if(typeof root==='string'&&packed.length<=root.length&&lwArgSize(packed)<=LW_ARG_BUDGET)lwLobbyWrite(k,JSON.stringify(data));}

 if(Object.keys(LW.cache).length>=LW_CONFIG.cacheCap){const keys=Object.keys(LW.cache).filter(key=>!LW.queued[key]&&(!LW.job||LW.job.key!==key)&&!(LW.filling&&LW.filling[key]));keys.sort((a,b)=>LW.cache[a].used-LW.cache[b].used);if(!keys.length)throw Error('Chunk cache saturated');delete LW.cache[keys[0]];LW.reconcile=LW.reconcile.filter(k=>k!==keys[0]);}
 LW.cache[k]=e;if(data.c===64&&!e.checked)LW.reconcile.push(k);return e;
}
function lwSaveChunk(data,surface){if(data.u!=null&&data.u<data.c)data.u=data.c;const text=JSON.stringify(data);lwValidateChunk(text,data.cx,data.cz);const key=lwCKey(data.cx,data.cz),e=LW.cache[key];
 if(data.c<64){if(data.out.length||/[1-9a-f]/.test(data.bits)){const copy=Object.assign({},data,{u:Math.max(data.u||0,surface==null?e&&e.surface||0:surface)});lwLobbyWrite(key,JSON.stringify(copy));return;}lwLobbyWrite('lww_active_tile_r4',JSON.stringify([data.cx,data.cz,data.c,data.r,Math.max(data.c,Math.floor((surface==null?e&&e.surface||0:surface)/8)*8)]));if(lwStoreNativeGet('lobby',null,key)!=null)lwStoreRemove('lobby',null,key);return;}
 let persisted=data;
 // Acknowledged removals already exist as native Air; only unresolved receipts
 // need a durable tombstone. Keep legacy bits until their reconciliation finishes.
 if(e&&e.checked&&data.c===64){let bits='0'.repeat(data.bits.length);for(const t of data.out)bits=lwSetBit(bits,t.i);persisted=Object.assign({},data,{bits:bits});}
 lwLobbyWrite(key,JSON.stringify(persisted));if(e)e.retired=false;}

function lwCompleteAt(x,z){if(!lwInside(Math.floor(x),Math.floor(z)))return false;return lwTry(()=>{const e=lwReadChunk(...lwCoords(Math.floor(x),Math.floor(z)));return e.data.c===64&&e.checked;},false);}
function lwLoaded(x,y,z){return lwTry(()=>api.isBlockInLoadedChunk(x,y,z)===true,false);}
function lwLegacyGet(x,y,z){if(!lwInside(x,z)||!lwLoaded(x,y,z)||!lwCompleteAt(x,z)&&!(lwColumnCompleteAt(x,z)&&y>=lwColumn(x,z).h-4))return null;const b=lwTry(()=>api.getBlock(x,y,z),null);return typeof b==='string'&&b!=='Unloaded'?b:null;}
function lwWrite(a,b,name){const volume=(b[0]-a[0]+1)*(b[1]-a[1]+1)*(b[2]-a[2]+1);if(!a.concat(b).every(Number.isInteger)||b.some((v,i)=>v<a[i])||volume<1||volume>360)throw Error('Block write exceeds 360-cell rectangle limit');LW.writeDepth++;try{if(a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2])api.setBlock(...a,name);else api.setBlockRect(a,b,name);}finally{LW.writeDepth--;}}
function lwEnqueue(cx,cz,priority){if(!lwInside(cx*8,cz*8))return;const k=lwCKey(cx,cz);if(LW.job&&LW.job.key===k)return;if(LW.queued[k]){const q=LW.queue.find(q=>q.key===k);if(q)q.priority=Math.min(q.priority,priority);return;}
 const e=LW.cache[k];if(e&&e.data.c===64||LW.filling&&LW.filling[k])return;if(LW.queue.length>=LW_CONFIG.queueCap)return;
 LW.queued[k]=true;const item={key:k,cx:cx,cz:cz,priority:priority};LW.queue.push(item);
}
function lwSchedule(){const ids=api.getPlayerIds();if(!ids.length)return;
 // Round-robin scheduling prevents a large lobby starving its later players.
 for(let count=0;count<Math.min(ids.length,4);count++){
  const pid=ids[LW.cursor++%ids.length],s=LW.players[pid];if(!s||s.blocked)continue;const p=lwTry(()=>api.getPosition(pid),null);if(!lwValidPos(p))continue;
  const base=s.spawned?p:[.5,50,.5],cx=Math.floor(base[0]/8),cz=Math.floor(base[2]/8);
  const want=[];for(let x=-LW_CONFIG.viewRadius;x<=LW_CONFIG.viewRadius;x++)for(let z=-LW_CONFIG.viewRadius;z<=LW_CONFIG.viewRadius;z++){const distance=x*x+z*z;if(distance<=(LW_CONFIG.viewRadius+.5)**2)want.push([cx+x,cz+z,distance]);}
  want.sort((a,b)=>a[2]-b[2]);for(const q of want)try{lwEnqueue(q[0],q[1],q[2]);}catch(e){lwError('schedule',e);break;}
 }
 const centers=[];for(const pid of ids.slice(0,LW_CONFIG.maxPlayersScheduled)){const p=lwTry(()=>api.getPosition(pid),null);if(lwValidPos(p))centers.push(lwCoords(Math.floor(p[0]),Math.floor(p[2])));}
 const priority=(cx,cz)=>centers.length?Math.min(...centers.map(c=>(c[0]-cx)**2+(c[1]-cz)**2)):9999;
 for(const q of LW.queue)q.priority=q.priority<0?q.priority:priority(q.cx,q.cz);
 for(const j of LW.fillQueue||[])j.priority=priority(j.e.data.cx,j.e.data.cz);
 if(LW.job)LW.job.priority=priority(LW.job.e.data.cx,LW.job.e.data.cz);
 LW.queue.sort((a,b)=>a.priority-b.priority);
}
function lwSurfaceQueue(){LW.fillQueue=LW.fillQueue||[];LW.filling=LW.filling||Object.create(null);return LW.fillQueue;}
function lwCheckpointJob(j){lwSaveChunk(j.e.data,j.s);}
function lwBeginJob(){const fills=lwSurfaceQueue();LW.queue.sort((a,b)=>a.priority-b.priority);fills.sort((a,b)=>a.priority-b.priority);
 const foreground=LW.queue.some(q=>(LW.deferred[q.key]||0)<=LW.frames&&q.priority<=2);
 if(fills.length&&(!LW.queue.length||!foreground&&(LW.surfaceTurns||0)>=2||fills.length>=LW_CONFIG.queueCap)){
  let attempts=fills.length;while(attempts-->0){const j=fills.shift();if((LW.deferred[j.key]||0)>LW.frames){fills.push(j);continue;}try{lwCheckpointJob(j);}catch(e){fills.unshift(j);throw e;}LW.job=j;LW.surfaceTurns=0;return;}}
 let attempts=0;while(LW.queue.length&&attempts++<4){const q=LW.queue.shift();if((LW.deferred[q.key]||0)>LW.frames){LW.queue.push(q);continue;}delete LW.queued[q.key];const e=lwReadChunk(q.cx,q.cz);if(e.data.c===64)continue;if(LW.filling[q.key])continue;
 const s=Math.max(e.surface||0,e.data.c),j={key:q.key,e:e,c:e.data.c,s:s,phase:s>=64?'fill':'surface',runs:null,run:0,priority:q.priority,checkpoint:e.data.c};
 lwCheckpointJob(j);if(s>=64)LW.filling[q.key]=true;LW.job=j;return;
 }
 if(!LW.job&&fills.length&&!foreground){const index=fills.findIndex(j=>(LW.deferred[j.key]||0)<=LW.frames);if(index>=0){const j=fills.splice(index,1)[0];try{lwCheckpointJob(j);}catch(e){fills.splice(index,0,j);throw e;}LW.job=j;LW.surfaceTurns=0;}}
}
function lwGenStep(start){lwSurfaceQueue();
 // A newly-needed nearby surface preempts underground work, preserving the RAM job.
 if(LW.job&&LW.job.phase==='fill'&&LW.fillQueue.length<LW_CONFIG.queueCap-1&&LW.queue.some(q=>q.priority<=2&&(LW.deferred[q.key]||0)<=LW.frames)){
  LW.fillQueue.push(LW.job);LW.job=null;
 }
 if(!LW.job)lwBeginJob();const j=LW.job;if(!j)return;const d=j.e.data;let prepared=0;
 if(j.pending){const p=j.pending,r=p.r;if(/[1-9a-f]/.test(j.e.data.bits)){j.pending=null;j.runs=j.runs.slice(0,j.run).concat(lwMaskBox(r,j.e.data),j.runs.slice(j.run+1));}else if(api.getBlock(r.x,r.y,r.z)===p.name&&api.getBlock(r.x2??r.x,r.end,r.z2??r.z)===p.name){j.pending=null;j.run++;LW.lastProgressFrame=LW.frames;}
 else if(++p.attempts>=5){j.pending=null;LW.deferred[j.key]=LW.frames+40;if(j.phase==='fill')LW.fillQueue.push(j);else{LW.queued[j.key]=true;LW.queue.push({key:j.key,cx:d.cx,cz:d.cz,priority:j.priority});}LW.job=null;const error=Error('Terrain write not visible at '+r.x+','+r.y+','+r.z+'; deferred '+j.phase+' tile '+d.cx+','+d.cz);error.lwDeferred=true;throw error;}else return;}
 while(LW.writes<LW_CONFIG.writesPerTick&&LW.voxels<LW_CONFIG.voxelsPerTick){
  if(lwTry(()=>api.isNearInterrupt(),false))break;
  if(j.phase==='surface'&&j.s>=64){j.e.surface=64;j.phase='fill';j.runs=null;j.run=0;lwCheckpointJob(j);LW.fillQueue.push(j);LW.filling[j.key]=true;LW.surfaceTurns=(LW.surfaceTurns||0)+1;LW.job=null;return;}
  if(j.phase==='fill'&&j.c>=64){const next=Object.assign({},j.e.data,{c:64});lwSaveChunk(next,64);j.e.data=next;j.e.checked=true;j.e.scan=64*LW_HEIGHT;j.e.surface=64;j.e.fill=64;delete LW.filling[j.key];LW.job=null;return;}
  const index=j.phase==='surface'?j.s:j.c,x=d.cx*8+Math.floor(index/8),z=d.cz*8+index%8;
  if(!j.runs){const cap=j.phase==='surface'?6:2;if(prepared>=cap)break;j.batch=Math.min(cap-prepared,8-index%8);prepared+=j.batch;j.runs=lwBuildStrip(j,index,j.batch);j.run=0;}
  if(j.run<j.runs.length){let r=j.runs[j.run];if(/[1-9a-f]/.test(j.e.data.bits)&&r.maskBits!==j.e.data.bits){const safe=lwMaskBox(r,j.e.data);j.runs=j.runs.slice(0,j.run).concat(safe,j.runs.slice(j.run+1));if(!safe.length)continue;r=j.runs[j.run];}const volume=(r.end-r.y+1)*((r.x2??r.x)-r.x+1)*((r.z2??r.z)-r.z+1);if(LW.voxels+volume>LW_CONFIG.voxelsPerTick)break;const name=natMaterial9(r.b);lwWrite([r.x,r.y,r.z],[r.x2??r.x,r.end,r.z2??r.z],name);LW.writes++;LW.voxels+=volume;
   if(api.getBlock(r.x,r.y,r.z)!==name||api.getBlock(r.x2??r.x,r.end,r.z2??r.z)!==name){j.pending={r:r,name:name,attempts:0};return;}LW.lastProgressFrame=LW.frames;LW.generationError='';j.run++;continue;}
  if(j.phase==='surface'){j.s+=j.batch||1;j.e.surface=j.s;}else{j.c+=j.batch||1;j.e.fill=j.c;}j.runs=null;
  if((j.phase==='surface'?j.s:j.c)%8===0){if(j.phase==='fill'){const next=Object.assign({},j.e.data,{c:j.c});lwSaveChunk(next,j.s);j.e.data=next;j.checkpoint=j.c;}else lwCheckpointJob(j);}
 }
}

function lwReconcileStep(){let budget=256;
 while(budget>0&&LW.reconcile.length&&LW.writes<LW_CONFIG.writesPerTick){const key=LW.reconcile[0],e=LW.cache[key];if(!e){LW.reconcile.shift();continue;}
 const d=e.data;while(e.scan<64*LW_HEIGHT&&budget-->0){const i=e.scan,nibble=Math.floor(i/4);if(d.bits[nibble]==='0'){const next=d.bits.slice(nibble+1).search(/[1-9a-f]/);e.scan=next<0?64*LW_HEIGHT:(nibble+1+next)*4;continue;}if(lwBit(d.bits,i)){const col=Math.floor(i/LW_HEIGHT),x=d.cx*8+Math.floor(col/8),z=d.cz*8+col%8,y=LW_CONFIG.minY+i%LW_HEIGHT;if(!lwLoaded(x,y,z)){LW.reconcile.push(LW.reconcile.shift());return;}
 const b=api.getBlock(x,y,z);if(LW_LUCKY.indexOf(b)>=0){if(LW.writes>=LW_CONFIG.writesPerTick)return;lwWrite([x,y,z],[x,y,z],'Air');LW.writes++;LW.voxels++;}}
 e.scan++;}
 if(e.scan>=64*LW_HEIGHT){e.checked=true;LW.reconcile.shift();}else break;
 }
}
function lwReadWorld(){if(Date.now()<LW.retry)return;LW.retry=Date.now()+3000;
 try{let raw=lwLobbyRead(LW_KEY);if(raw==null){if(globalThis.LWW_AUTOSTART===false){LW.checked=true;LW.ready=false;LW.error='Automatic setup disabled; owner may initialise manually.';return;}raw=lwCreateFreshWorld();}
 const d=JSON.parse(raw);if(!d||d.v!==1||d.seed!==LW_CONFIG.seed||d.min!==LW_CONFIG.minY||d.max!==LW_CONFIG.maxY||d.limit!==LW_CONFIG.limit)throw Error('World version/seed/bounds mismatch; existing data left untouched');lwSeed=d.seed;LW.world=d;LW.ready=true;LW.checked=true;LW.error='';}
 catch(e){LW.ready=false;LW.error=String(e.message||e);lwError('world read',e);}}
// Installing this automatic edition is consent to generate in a NEW empty world.
function lwCreateFreshWorld(){
 const existing=lwLobbyRead(LW_KEY);if(existing!=null)return existing;
 for(const key of ['lbw_seed_v1','lps19_fortune_install_v1','lps19_seed','fortune_setup_v19','lps_frontier_v9','lps19_world','fortune_world_v19'])if(lwLobbyRead(key)!=null)throw Error('Another game marker detected; automatic setup refused. Use a separate new world.');
 const text=JSON.stringify({v:1,seed:LW_CONFIG.seed,min:LW_CONFIG.minY,max:LW_CONFIG.maxY,limit:LW_CONFIG.limit,created:Date.now()});lwLobbyWrite(LW_KEY,text);return text;
}
function lwInit(pid,words){if(!lwOwner(pid)){lwSay(pid,'World owner only.');return;}
 if(words.join(' ')!=='init CONFIRM NEW WORLD'){lwSay(pid,'DESTRUCTIVE FRESH-WORLD SETUP: use a NEW disposable/empty world. Generation replaces terrain within Y -32..143 around explorers. /wild init CONFIRM NEW WORLD');return;}
 try{if(lwLobbyRead(LW_KEY)!=null){lwSay(pid,'Already initialised. Seed locked; no reset or re-generation ran.');return;}
 for(const key of ['lbw_seed_v1','lps19_fortune_install_v1','lps19_seed','fortune_setup_v19','lps_frontier_v9','lps19_world','fortune_world_v19'])if(lwLobbyRead(key)!=null)throw Error('Another game marker detected; use a separate new world');
 const d={v:1,seed:LW_CONFIG.seed,min:LW_CONFIG.minY,max:LW_CONFIG.maxY,limit:LW_CONFIG.limit,created:Date.now()};lwLobbyWrite(LW_KEY,JSON.stringify(d));LW.retry=0;lwReadWorld();lwSay(pid,'Seed locked. Preparing the all-Lucky starting plateau. No schematic needed.');
 }catch(e){LW.error=String(e.message||e);lwSay(pid,'Setup paused: '+LW.error);}}
function lwFreshPlayer(){return {v:1,seed:lwSeed,mined:0,pvp:false,mail:[],pending:null};}
function lwValidatePlayer(raw){if(raw==null)return lwFreshPlayer();if(typeof raw!=='string'||raw.length>24000)throw Error('Invalid player save');const d=JSON.parse(raw);if(!d||d.v!==1||d.seed!==lwSeed||!Number.isSafeInteger(d.mined)||d.mined<0||typeof d.pvp!=='boolean'||!Array.isArray(d.mail))throw Error('Invalid player save schema');const seen=Object.create(null);for(const t of d.mail){if(!t||typeof t.token!=='string'||!/^[-0-9]+,[-0-9]+:\d+$/.test(t.token)||!Number.isInteger(t.x)||!Number.isInteger(t.y)||!Number.isInteger(t.z)||!Number.isInteger(t.b)||t.b<0||t.b>=LW_LUCKY.length)throw Error('Invalid reward receipt');if(t.v!=null&&t.v!==1&&t.v!==5&&t.v!==6&&t.v!==8)throw Error('Bad loot style');if(t.g!=null&&(!Number.isInteger(t.g)||t.g<0||t.g>3))throw Error('Bad bundle cursor');if(t.h!=null&&t.h!==0&&t.h!==1)throw Error('Bad event flag');if(t.v===6||t.v===8){const count=lcSpec8(t).rewards.length;if((t.g||0)>count||t.v===6&&t.h===1&&(t.g||0)!==count)throw Error('Inconsistent bundle state');}const c=lwCoords(t.x,t.z);if(!lwInside(t.x,t.z)||t.y<LW_CONFIG.minY||t.y>LW_CONFIG.maxY||t.token!==c[0]+','+c[1]+':'+lwLocal(t.x,t.y,t.z)||seen[t.token])throw Error('Reward coordinate mismatch');seen[t.token]=true;}if(d.rc!=null&&(typeof d.rc!=='object'||Array.isArray(d.rc)||Object.keys(d.rc).length>8||Object.entries(d.rc).some(([k,v])=>!lcRelic6(k)||!Number.isSafeInteger(v)||v<0)))throw Error('Bad relic cooldown save');if(d.pending!==null&&(!d.pending||!Array.isArray(d.pending.c)||d.pending.c.length!==2||!d.pending.c.every(Number.isInteger)))throw Error('Invalid pending recovery');return d;}
function lwSavePlayer(pid,next){lwValidatePlayer(JSON.stringify(next));lwPlayerWrite(pid,LW_PLAYER,JSON.stringify(next));LW.players[pid].data=next;}
function lwJoin(pid){const existing=LW.players[pid];if(existing&&!existing.blocked)return;
 try{const id=lwDb(pid),data=lwValidatePlayer(lwPlayerRead(pid,LW_PLAYER));LW.players[pid]={id:id,data:data,blocked:false,spawned:false,lastSafe:null,lastMine:0,lastUse:0,retry:0,notice:0};
 lwTry(()=>lwHud(pid));api.setClientOption(pid,'touchscreenActionButton','USE');lwSay(pid,'Lucky World · Break a block. Find your way. /help','#9fe4f2');
 }catch(e){LW.players[pid]={blocked:true,retry:Date.now()+3000,notice:0};lwSay(pid,'SAVE PAUSED · '+String(e.message||e)+'. Existing data and inventory left untouched.');}}
function lwOutbox(pid,cx,cz){const s=LW.players[pid];if(!s||s.blocked)return false;const e=lwReadChunk(cx,cz),d=e.data;let changed=false;
 for(const t of d.out.filter(t=>t.db===s.id)){
  const col=Math.floor(t.i/LW_HEIGHT),x=cx*8+Math.floor(col/8),z=cz*8+col%8,y=LW_CONFIG.minY+t.i%LW_HEIGHT,b=t.b==null?lwVoxel(x,y,z):t.b;
  if(b<0)throw Error('Outbox does not match seeded terrain');if(!lwLoaded(x,y,z))return changed;
  if(lwLoaded(x,y,z)&&api.getBlock(x,y,z)===LW_LUCKY[b]){lwWrite([x,y,z],[x,y,z],'Air');if(api.getBlock(x,y,z)!=='Air')throw Error('Block removal not confirmed; outbox retained');}
  if(!s.data.mail.some(m=>m.token===t.token)){
   const next=JSON.parse(JSON.stringify(s.data));next.mail.push({token:t.token,x:x,y:y,z:z,b:b,v:t.v||1});next.mined++;lwSavePlayer(pid,next);
  }
  const copy=Object.assign({},e.data,{out:e.data.out.filter(q=>q.token!==t.token)});lwSaveChunk(copy);e.data=copy;changed=true;
 }
 return changed;
}
function lwRecover(pid){const s=LW.players[pid];if(!s||s.blocked)return;const p=s.data.pending;
 if(p){lwOutbox(pid,...p.c);const d=lwReadChunk(...p.c).data;if(!d.out.some(t=>t.db===s.id)){const next=Object.assign({},s.data,{pending:null});lwSavePlayer(pid,next);}}
}
function lwClaim(pid,quiet){const s=LW.players[pid];if(!LW.ready||!s||s.blocked)return;try{lwRecover(pid);const t=s.data.mail[0];if(t&&EXP5.opens.some(o=>o.p===pid&&o.x===t.x&&o.y===t.y&&o.z===t.z&&o.time<1.05)){if(!quiet)lwSay(pid,'Opening… your reward is already saved.');return;}if(!t){if(!quiet)lwSay(pid,'No Lucky loot waiting.');return;}
 const e=lwReadChunk(...lwCoords(t.x,t.z));if(e.data.out.some(q=>q.token===t.token)){lwOutbox(pid,e.data.cx,e.data.cz);if(e.data.out.some(q=>q.token===t.token))return;}
 const spec=lwLoot(t.x,t.y,t.z,t.b,t.v||1),receipt=lwSeed+':'+t.token;let amount=0;
 for(let i=0;i<46;i++){const item=api.getItemSlot(pid,i),a=item&&item.attributes&&item.attributes.customAttributes;if(a&&a.lwwReceipt===receipt)amount+=Number(item.amount)||1;}
 if(amount<spec.amount){const want=spec.amount-amount,n=api.giveItem(pid,spec.item,want,{customDisplayName:spec.rarity+' · '+spec.item,customDescription:'Lucky World · coordinate-stable Lucky loot.',customAttributes:{lwwReceipt:receipt}});if(n!==want){if(!quiet)lwSay(pid,'Bag full. Remaining loot is saved; free a slot and /claim.');return;}}
 const next=Object.assign({},s.data,{mail:s.data.mail.slice(1)});lwSavePlayer(pid,next);
 if(!quiet||spec.rarity==='RARE'||spec.rarity==='JACKPOT')lwSay(pid,spec.rarity+' · '+spec.amount+' '+spec.item,spec.color);
 if(spec.hazard){lwSay(pid,'WILD SURGE · volatile Lucky energy. Move!','#ffb77d');lwTry(()=>api.applyImpulse(pid,0,4,0));}
 }catch(e){lwError('loot claim',e);if(!quiet)lwSay(pid,'Claim paused; your saved receipt is retained. '+String(e.message||e));}}
function lwMine(pid,x,y,z,from,to){const s=LW.players[pid];if(!LW.ready||!s||s.blocked||!s.spawned||to!=='Air'||!Number.isInteger(y)||y<=LW_CONFIG.minY+2||y>LW_CONFIG.maxY||!lwInside(x,z))return 'preventChange';
 if(Math.hypot(x,z)<5&&y>=45&&y<=48)return 'preventChange'; // small all-Lucky safe landing core
 if(Date.now()<(s.saveRetry||0))return 'preventChange';
 try{const p=api.getPosition(pid);if(!lwValidPos(p)||Math.hypot(x+.5-p[0],y+.5-p[1]-1,z+.5-p[2])>8||!lwLoaded(x,y,z))return 'preventChange';if(!lwColumnCompleteAt(x,z)&&!lwOnLanding(x,z)){lwEnqueue(...lwCoords(x,z),-100);return 'preventChange';}
 lwRecover(pid);const e=lwReadChunk(...lwCoords(x,z)),d=e.data,i=lwLocal(x,y,z),actual=api.getBlock(x,y,z);let b=lwVoxel(x,y,z);const decor=lwDecorValue4(x,y,z,lwColumn(x,z));if(decor!==null&&actual===LW_LUCKY[decor])b=decor;if(EXP5.retro.loaded&&lwRetroSelected5(x,z)){const local=lwVoxel5(x,y,z);if(local>=0&&actual===LW_LUCKY[local])b=local;}
 if(NAT9.enabled&&natLocal9(x,z)){const n=natVoxel9(x,y,z);if(n>=0&&n<LW_LUCKY.length&&actual===LW_LUCKY[n])b=n;}if(typeof P12!=='undefined'&&(plLocal12(x,z)||lwTerrainVersion(x,z)===7)){const k=LW_LUCKY.indexOf(actual);if(k>=0)b=k;}if(b<0||b>=LW_LUCKY.length||actual!==LW_LUCKY[b]||from!==actual||lwBit(d.bits,i))return 'preventChange';
 if(s.data.pending||d.out.length>=16){g8Notice(pid,'Your previous opening is still being saved. Try again shortly.');return 'preventChange';}
 s.lastMine=Date.now();
 // Persist recovery pointer, then spatial tombstone + outbox BEFORE removing block.
 lwSavePlayer(pid,Object.assign({},s.data,{pending:{c:[d.cx,d.cz]}}));
 const token=d.cx+','+d.cz+':'+i,next=Object.assign({},d,{bits:lwSetBit(d.bits,i),out:d.out.concat([{i:i,db:s.id,token:token,b:b,v:LC8.rollVersion}])});lwSaveChunk(next);e.data=next;
 lwWrite([x,y,z],[x,y,z],'Air');if(api.getBlock(x,y,z)==='Air')lwBreakFx(pid,x,y,z,b);lwOutbox(pid,d.cx,d.cz);lwRecover(pid);lwClaim(pid,true);return 'preventChange';
 }catch(e){s.saveRetry=Date.now()+3000;lwError('mining paused',e);lwSay(pid,'Mining paused safely: '+String(e.message||e));return 'preventChange';}}
function lwReceiptHeld(pid,slot){const s=LW.players[pid];if(!s||s.blocked)return true;const q=api.getItemSlot(pid,slot),a=q&&q.attributes&&q.attributes.customAttributes;return !!(a&&a.lwwReceipt&&s.data.mail.some(t=>lwSeed+':'+t.token===a.lwwReceipt));}
function lwSetOption(pid,key,value){if(lwArgSize(value)>LW_ARG_BUDGET)value=lwSmallHud(value);lwAssertArg(value,'client option');const k=pid+'|'+key,txt=JSON.stringify(value);if(LW.ui[k]===txt)return;api.setClientOption(pid,key,value);LW.ui[k]=txt;}
// A tiny protected Lucky landing surface is usable immediately; never hold players in the sky.
function lwEnsureLanding(){if(spawnEdited25()){if(!spawnClear25())throw Error('Spawn is blocked. The owner needs to clear (0, 49, 0) and leave a floor below it.');LW.padReady=true;return true;}if(LW.padReady&&lwNativeSolid(lwNativeBlock(0,48,0))&&lwNativeBlock(0,49,0)==='Air')return true;LW.padReady=false;
 lwWrite([-3,48,-3],[3,48,3],'Lucky Block');
 lwWrite([-3,49,-3],[3,52,3],'Air');LW.writes+=2;LW.voxels+=245;
 if(LW_LUCKY.indexOf(api.getBlock(0,48,0))<0||api.getBlock(0,49,0)!=='Air')throw Error('Landing surface readback pending');
 LW.padReady=true;return true;
}
function lwOnLanding(x,z){return x>=-3&&x<4&&z>=-3&&z<4;}
function lwColumnCompleteAt(x,z){x=Math.floor(x);z=Math.floor(z);if(!lwInside(x,z))return false;
 const e=lwReadChunk(...lwCoords(x,z));if(e.data.c===64)return e.checked;
 const col=((x%8+8)%8)*8+(z%8+8)%8;
 const job=LW.job&&LW.job.key===lwCKey(e.data.cx,e.data.cz)?LW.job:null;
 // Completed foreground columns are traversable and mineable; partial edits are journaled.
 return col<Math.max(e.data.c,e.surface||0,e.fill||0)||!!(job&&col<Math.max(job.c,job.s||0));
}
function lwTravelReadyAt(x,z){return LW.padReady&&lwOnLanding(x,z)||lwTry(()=>lwColumnCompleteAt(x,z),false);}
function lwBodyReady(p){return [[-.32,-.32],[-.32,.32],[.32,-.32],[.32,.32]].every(o=>lwTravelReadyAt(p[0]+o[0],p[2]+o[1]));}
function lwNativeBlock(x,y,z){return lwTry(()=>{const b=api.getBlock(x,y,z);return typeof b==='string'&&b!=='Unloaded'?b:null;},null);}
function lwNativeSolid(b){return !!b&&b!=='Air'&&b!=='Cobweb'&&b!=='Water';}
function lwClearBody(p){const x=Math.floor(p[0]),y=Math.floor(p[1]+.05),z=Math.floor(p[2]);return lwNativeBlock(x,y,z)==='Air'&&lwNativeBlock(x,y+1,z)==='Air';}
function lwHud(pid){/* Deliberately no sidebar. Clear an earlier edition's text once. */lwSetOption(pid,'RightInfoText','');}
function lwSafeSpawn(pid){const s=LW.players[pid];if(!s||s.blocked||!LW.ready)return false;
 try{lwEnsureLanding();lwSpiderCleanup(pid);const target=[0,49,0];api.setPosition(pid,...target);lwTry(()=>api.setVelocity(pid,0,0,0));lwTry(()=>api.preventFallDamageNextGrounding(pid));
 s.spawned=true;s.lastSafe=target;s.rescueFrame=LW.frames;s.spawnRetry=0;lwEnsureKit(pid);s.kitGiven=lwAlive(pid);lwHud(pid);lwArrivalFx(pid);lwWinterApply5(pid);return true;
 }catch(e){s.spawnRetry=LW.frames+20;lwError('spawn',e);if(!s.spawnNotice||LW.frames-s.spawnNotice>200){s.spawnNotice=LW.frames||1;lwSay(pid,'Spawn repair is retrying: '+String(e.message||e)+'. /unstuck also retries it.');}return false;}
}
function lwRescue(pid,s){let target=s.lastSafe;
 if(!target||!lwBodyReady(target)||!lwClearBody(target)||!lwNativeSolid(lwNativeBlock(Math.floor(target[0]),Math.floor(target[1]-.2),Math.floor(target[2])))){lwSafeSpawn(pid);return;}
 lwSpiderCleanup(pid);api.setPosition(pid,...target);lwTry(()=>api.setVelocity(pid,0,0,0));lwTry(()=>api.preventFallDamageNextGrounding(pid));s.rescueFrame=LW.frames;
}
function lwGuardPlayers(){for(const pid of api.getPlayerIds())try{
 const s=LW.players[pid];if(!s){lwJoin(pid);continue;}if(s.blocked){if(Date.now()>=s.retry)lwJoin(pid);continue;}if(!LW.ready)continue;
 if(!s.spawned){if(LW.frames>=(s.spawnRetry||0))lwSafeSpawn(pid);continue;}
 if(!s.kitGiven&&lwAlive(pid)){lwEnsureKit(pid);s.kitGiven=true;}const p=api.getPosition(pid);if(!lwValidPos(p))continue;
 const outside=p[1]<LW_CONFIG.minY-5||Math.abs(p[0])>=LW_CONFIG.limit-2||Math.abs(p[2])>=LW_CONFIG.limit-2;
 // Native collision, not a RAM generation cursor, decides whether running is safe.
 // Missing/unloaded surfaces promote generation; they do NOT cause horizontal rollback.
 if(outside){lwRescue(pid,s);continue;}
 if(!lwBodyReady(p)){const c=lwCoords(Math.floor(p[0]),Math.floor(p[2]));lwTry(()=>lwEnqueue(c[0],c[1],-100));}
 // A generation write or a respawn must not leave the player's body inside a solid cell.
 const feet=lwNativeBlock(Math.floor(p[0]),Math.floor(p[1]+.05),Math.floor(p[2]));
 if(lwNativeSolid(feet)&&lwNativeSolid(lwNativeBlock(Math.floor(p[0]),Math.floor(p[1]+1.1),Math.floor(p[2])))){s.stuckFrames=(s.stuckFrames||0)+1;if(s.stuckFrames<12)continue;let lifted=false;for(let dy=1;dy<=5;dy++){const q=[p[0],Math.floor(p[1])+dy+.1,p[2]];if(lwClearBody(q)){api.setPosition(pid,...q);lwTry(()=>api.preventFallDamageNextGrounding(pid));s.lastSafe=q;lifted=true;break;}}if(!lifted)lwRescue(pid,s);continue;}
 s.stuckFrames=0;if(lwNativeSolid(lwNativeBlock(Math.floor(p[0]),Math.floor(p[1]-.2),Math.floor(p[2])))&&lwClearBody(p))s.lastSafe=p.slice();
 }catch(e){lwError('player guard',e);}}
function lwTick(ms){LW.frames++;LW.clock+=lwClamp(Number(ms)||50,1,200);LW.writes=0;LW.voxels=0;if(LW.frames%200===0)for(const key of Object.keys(LW.deferred))if(LW.deferred[key]<=LW.frames)delete LW.deferred[key];
 if(!LW.ready){lwReadWorld();if(!LW.ready)return;}
 // Join/spawn repair is independent of terrain completion and of generator failures.
 lwGuardPlayers();lwTry(()=>lcEventTick6());lwTry(()=>lwStoreSweepStep());lwTry(()=>lwRetireStep());lwTry(()=>lwPolishTick());
 try{if(Date.now()>=LW.genRetry){if(LW.frames%10===1)lwSchedule();lwReconcileStep();lwGenStep(Date.now());}}catch(e){LW.genRetry=Date.now()+(e.lwDeferred?0:1000);lwError('generation',e);LW.generationError=String(e.message||e);if(!e.lwDeferred&&(!LW.genNotice||LW.frames-LW.genNotice>=200)){LW.genNotice=LW.frames;for(const pid of api.getPlayerIds())if(lwOwner(pid))lwSay(pid,'Generation retry: '+LW.generationError+' · /wild status or /fix');}}
 lwTry(()=>lwExperienceTick5(lwClamp(Number(ms)||50,1,100)/1000));lwTry(()=>lwSpiderTick(lwClamp(Number(ms)||50,1,100)/1000));
 lwTry(()=>lcGameplayTick6());if(LW.frames%20===0)for(const pid of api.getPlayerIds())try{lwRecover(pid);}catch(e){lwError('player save recovery',e);}
}

function lwMenu(pid){lwSay(pid,'LUCKY WORLD · one seeded, expanding all-Lucky world.','#9fe4f2');lwSay(pid,'Eight landform biomes · floating islands · volumetric arches · caves & ravines · cliff plateaus · towers, arches, bridges, Lucky trees and deep vaults. Air stays Air. No ordinary generated stone, logs, dirt or liquids.');lwSay(pid,'Top five terrain layers and visible landmarks generate first. Underground fills in the background; finished surface blocks are mineable while deeper layers fill.');lwSay(pid,'Mine with your starter pick. Each opening reveals a visible pickup reward and themed event. No idle inventory grants. /loot explains saved pickups; /claim is manual recovery. No building/placing: this is a mining and traversal world.');lwSay(pid,'/kit · /tools · /web · /spawn · /unstuck · /claim · /where · /pvp on|off · /wild status');lwSay(pid,'Right-click or mobile USE activates held tools. Slinger uses smooth web pull: visible web flight, 15 blocks/s and momentum kept on release.');}
playerCommand=function(pid,text){const w=String(text||'').replace(/^\//,'').trim().split(/\s+/),c=(w.shift()||'').toLowerCase();
 if(c==='wild'||c==='lbstatus'){if(w[0]==='init')lwInit(pid,w);else{lwSay(pid,'WORLD '+(LW.ready?'ACTIVE':'PAUSED')+' · seed '+LW_CONFIG.seed+' · '+(LW.error||'no world error'));lwSay(pid,'Surface queue '+LW.queue.length+' · underground '+(LW.fillQueue||[]).length+' · cache '+Object.keys(LW.cache).length+'/'+LW_CONFIG.cacheCap+' · '+LW.writes+' block writes / '+LW.voxels+' voxels last frame');lwSay(pid,'Storage: compact journals + native tile seals. No per-tile lobby history.');lwSay(pid,'Landing '+(LW.padReady?'READY':'pending')+' · tile '+(LW.job?LW.job.e.data.cx+','+LW.job.e.data.cz+' '+LW.job.phase+' '+(LW.job.phase==='surface'?LW.job.s:LW.job.c)+'/64':'idle')+' · last progress '+(LW.frames-(LW.lastProgressFrame||0))+' frames ago');if(lwOwner(pid))lwSay(pid,LW.diag.join(' | ')||'No recent diagnostics.');}return true;}
 if(c==='fix'||c==='unstuck'){if(lwOwner(pid)&&c==='fix'){LW.genRetry=0;LW.retry=0;LW.padReady=false;LW.job=null;LW.fillQueue=[];LW.filling=Object.create(null);for(const key of Object.keys(LW.cache)){const e=LW.cache[key];if(e.data.c<64){e.surface=e.data.c;e.fill=e.data.c;}}LW.queue=[];LW.queued=Object.create(null);LW.deferred=Object.create(null);lwReadWorld();}const ok=lwSafeSpawn(pid);if(lwOwner(pid)&&c==='fix')lwTry(()=>lwSchedule());lwSay(pid,ok?'Moved to the Lucky landing area. Generation continues automatically.':'World/save still paused. /wild status shows the reason.');return true;}
 const s=LW.players[pid];if(!LW.ready||!s||s.blocked){lwSay(pid,'World/save not ready. /wild status');return true;}
 if(c==='weather'){EXP5.weather[pid]=w[0]!=='off';lwSay(pid,'Snow '+(EXP5.weather[pid]?'ON':'OFF'));return true;}if(c==='menu'||c==='help'){lwMenu(pid);return true;}if(c==='kit'){lwEnsureKit(pid);return true;}if(c==='claim'){lwClaim(pid,false);return true;}if(c==='spawn'){lwSafeSpawn(pid);return true;}
 if(c==='tools'){lwToolHelp(pid);return true;}if(c==='webmode'){lwSpiderPlayer(pid).mode=w[0]==='reel'?'reel':'swing';lwSay(pid,'Web Slinger mode: '+lwSpiderPlayer(pid).mode);return true;}
 if(c==='web'){lwUse(pid,'slinger');return true;}if(c==='where'||c==='lbbiome'||c==='biome'){const p=api.getPosition(pid),q=lwColumn(Math.floor(p[0]),Math.floor(p[2]));lwSay(pid,lwBiomeInfo(q).name+' · '+p.map(Math.floor).join(', ')+' · seed '+lwSeed);return true;}
 if(c==='pvp'){try{const next=Object.assign({},s.data,{pvp:w[0]==='on'});lwSavePlayer(pid,next);if(!next.pvp)lwSpiderCleanup(pid);lwSay(pid,'PvP '+(next.pvp?'ON: only with other opted-in players.':'OFF: player damage and lasso blocked.'));}catch(e){lwSay(pid,'PvP preference not saved.');}return true;}
 return false;
};
onPlayerJoin=function(pid){lwJoin(pid);if(LW.ready&&LW.players[pid]&&!LW.players[pid].blocked)lwSafeSpawn(pid);};
onPlayerLeave=function(pid){delete EXP5.weather[pid];if(EXP5.pets[pid]){lwDeleteMesh(EXP5.pets[pid].mesh);delete EXP5.pets[pid];}lwSpiderCleanup(pid);delete LW.players[pid];for(const k in LW.ui)if(k.indexOf(pid+'|')===0)delete LW.ui[k];};
onRespawnRequest=function(pid){lwSafeSpawn(pid);return [0,49,0];};
onPlayerSpawn=function(pid){if(LW.players[pid])lwSafeSpawn(pid);};
onPlayerAttemptChangeBlock=function(pid,x,y,z,from,to){if(lwOwner(pid)&&y>=160)return;return lwMine(pid,x,y,z,from,to);};
onPlayerChangeBlock=function(pid,x,y){if(lwOwner(pid)&&y>=160)return;return 'preventChange';};
onWorldAttemptChangeBlock=function(x,y,z,from,to,db){if(LW.writeDepth||y>=160&&!!api.ownerDbId&&db===api.ownerDbId)return;return 'preventChange';};
onPlayerAttemptAltAction=function(pid,x,y,z,block){if(typeof block==='string'&&block.includes('Chest'))return;if(lwReceiptHeld(pid,api.getSelectedInventorySlotI(pid)))return 'preventAction';const k=lwHeldTool(pid);if(k&&k!=='blade'&&k!=='wings'&&k!=='pick'){lwUse(pid,k);return 'preventAction';}};
onTouchscreenActionButton=function(pid,down){if(down){const k=lwHeldTool(pid);if(k&&k!=='blade'&&k!=='wings')lwUse(pid,k);}};
onPlayerClick=function(pid){const k=lwHeldTool(pid);if(k&&['slinger','shooter','impact','lasso','heal'].includes(k))lwUse(pid,k);};
onPlayerDropItem=function(pid,x,y,z,name,n,slot){if(lwReceiptHeld(pid,slot)||lwTaggedSlot(pid,slot))return 'preventDrop';};
onPlayerMoveItemOutOfInventory=function(pid,name,n,slot){if(lwReceiptHeld(pid,slot)||lwTaggedSlot(pid,slot))return 'preventChange';};
function lwInvGuard(pid,from,to){const s=LW.players[pid];if(!s||s.blocked)return 'preventChange';if(from<0||to<0||from>=46||to>=46){if(lwReceiptHeld(pid,from)||lwReceiptHeld(pid,to)||lwTaggedSlot(pid,from)||lwTaggedSlot(pid,to))return 'preventChange';}}
onPlayerMoveInvenItem=function(pid,from,start,end){return lwInvGuard(pid,from,start)||lwInvGuard(pid,from,end);};
onPlayerMoveItemIntoIdxs=function(pid,start,end,from){return lwInvGuard(pid,from,start)||lwInvGuard(pid,from,end);};
onPlayerSwapInvenSlots=function(pid,a,b){return lwInvGuard(pid,a,b);};
onPlayerMoveInvenItemWithAmt=function(pid,a,b){return lwInvGuard(pid,a,b);};
onPlayerDamagingOtherPlayer=function(a,b,n,item){if(!lwCanFight(a,b))return 'preventDamage';return lwBlade(a,b,n,item);};
onPlayerDamagingMob=function(a,b,n,item){if(!LW.players[a]||!LW.players[a].spawned)return 'preventDamage';return lwBlade(a,b,n,item);};
onMobKilledPlayer=function(m,p){lwSpiderCleanup(p);return 'keepInventory';};
onPlayerKilledOtherPlayer=function(a,b){lwSpiderCleanup(b);return 'keepInventory';};
onPlayerAttemptCraft=function(){return 'preventCraft';};
onPlayerStartChargingItem=function(pid){if(lwReceiptHeld(pid,api.getSelectedInventorySlotI(pid)))return 'preventCharge';};
onPlayerChat=function(pid,text){const name=lwTry(()=>api.getEntityName(pid),'Player');const owner=lwOwner(pid);if(!owner)return;const colors=['#ff707c','#ffa763','#ffe28a','#a3eead','#8cddff','#c5a7ff'];const content=[{str:'OWNER ',style:{color:'#ff707c',fontWeight:'bold'}}];const line=(String(name)+': '+String(text||'')).slice(0,400);for(let i=0;i<line.length;i+=7)content.push({str:line.slice(i,i+7),style:{color:colors[Math.floor(i/7)%colors.length]}});if(lwArgSize(content)>LW_ARG_BUDGET){content.length=0;content.push({str:lwTextClip('OWNER '+line,540),style:{color:'#ffe28a'}});}lwAssertArg(content,'chat');api.broadcastMessage(content);return false;};
tick=function(ms){lwTick(ms);};
doPeriodicSave=function(){for(const p of api.getPlayerIds())lwTry(()=>lwRecover(p));};
onClose=function(){for(const p of api.getPlayerIds())lwSpiderCleanup(p);lwSpiderClose();};


/* Integrated Spider-Man / arachnid kit. Adapted from the user's supplied kit
 * design, rewritten into one router with time-based physics and terrain guards.
 * The terrain is Lucky-only; TEMPORARY ability cobwebs are the sole solid exception. */
const LW_TOOLS={
 slinger:{base:'Stick',name:'Web Slinger',desc:'Click or USE fires a web. Tap again to release. /webmode swing or reel.'},
 shooter:{base:'Empty Bottle',name:'Web Shooter',desc:'Three swept web pellets; temporary slowing cobweb splatter (8s).'},
 lasso:{base:'Bone',name:'Web Lasso',desc:'Reel a visible consenting PvP player. Tap again to release.'},
 blade:{base:'Iron Sword',name:'Venom Fang',desc:'Native sword: 5 damage plus three 1-damage poison pulses. Mutual PvP only.'},
 impact:{base:'Diamond',name:'Impact Web',desc:'Two swept projectiles, 10 damage each. Mutual PvP or mobs.'},
 wings:{base:'Wood Hang Glider',name:'Web Wings',desc:'Native wood hang glider. Hold airborne; no scripted flight.'},
 heal:{base:'Moonstone Fragment',name:'Webheart Catalyst',desc:'Heal 20 now, then 3 pulses of 5. 12 second recharge.'},
 pick:{base:'Iron Pickaxe',name:'Lucky Miner',desc:'Mine Lucky terrain. Bottom seal and central landing core are protected.'}
};
const SP={players:Object.create(null),shots:[],webs:[],webLoaded:false,webRetry:0,webError:'',meshes:Object.create(null),maxMeshes:96,restore:Object.create(null),closed:false};
function lwSpiderPlayer(p){return SP.players[p]||(SP.players[p]={mode:'swing',active:null,cool:Object.create(null),heal:null,poison:null,using:0});}
function lwVAdd(a,b){return a.map((v,i)=>v+b[i]);}function lwVSub(a,b){return a.map((v,i)=>v-b[i]);}function lwVMul(a,k){return a.map(v=>v*k);}function lwDot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}function lwLen(a){return Math.hypot(...a);}function lwUnit(a){const n=lwLen(a);return n>.00001?lwVMul(a,1/n):[0,0,0];}
function lwAlive(p){return lwTry(()=>api.getHealth(p)>0&&lwValidPos(api.getPosition(p)),false);}
function lwPlayable(p){const s=LW.players[p];return !!(LW.ready&&s&&!s.blocked&&s.spawned&&lwAlive(p));}
function lwTaggedSlot(p,i){if(!Number.isInteger(i)||i<0||i>=46)return false;const q=api.getItemSlot(p,i),a=q&&q.attributes&&q.attributes.customAttributes;return !!(a&&a.lwwTool&&Object.prototype.hasOwnProperty.call(LW_TOOLS,a.lwwTool)&&q.name===LW_TOOLS[a.lwwTool].base);}
function lwHeldTool(p){return lwTry(()=>{const q=api.getItemSlot(p,api.getSelectedInventorySlotI(p)),k=q&&q.attributes&&q.attributes.customAttributes&&q.attributes.customAttributes.lwwTool;return Object.prototype.hasOwnProperty.call(LW_TOOLS,k)&&q.name===LW_TOOLS[k].base?k:null;},null);}
function lwEnsureKit(p){if(!lwPlayable(p))return;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q&&q.attributes&&q.attributes.customAttributes;if(q&&q.name==='Leather'&&a&&a.lwwTool==='climb')api.setItemSlot(p,i,'Air',0);}let missing=0;
 for(const k of Object.keys(LW_TOOLS)){const tool=LW_TOOLS[k];let found=false;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q&&q.attributes&&q.attributes.customAttributes;if(q&&q.name===tool.base&&a&&a.lwwTool===k){found=true;break;}}
 if(!found){const n=lwTry(()=>api.giveItem(p,tool.base,1,{customDisplayName:tool.name,customDescription:tool.desc,customAttributes:{lwwTool:k}}),0);if(n!==1)missing++;}}
 if(missing)lwSay(p,'Free '+missing+' bag slots, then /kit. Existing items and armour were not replaced.');
}
function lwToolHelp(p){lwSay(p,'SPIDER-MAN KIT · right-click / mobile USE. Native sword uses attack.','#a7eaff');for(const k of Object.keys(LW_TOOLS))lwSay(p,LW_TOOLS[k].name+' · '+LW_TOOLS[k].desc);lwSay(p,'No automatic armour replacement or skin removal. Tagged tools stay in your inventory; /kit only supplies missing tools.');}
function lwFace(p){return lwTry(()=>{const f=api.getPlayerFacingInfo(p),pos=api.getPosition(p);if(!f||!lwValidPos(f.dir)||lwLen(f.dir)<.1||!lwValidPos(pos))return null;return {from:lwValidPos(f.camPos)?f.camPos:lwVAdd(pos,[0,1.5,0]),dir:lwUnit(f.dir)};},null);}
function lwMesh(at,block,size,owner){if(Object.keys(SP.meshes).length>=SP.maxMeshes)return null;return lwTry(()=>{const opts={blockName:block,size:size,hideDist:90};if(owner)opts.lineToEId=owner;const id=api.attemptCreateMeshEntity('BloxdBlock',opts,'');if(id){SP.meshes[id]=true;api.setPosition(id,...at);}return id;},null);}
function lwMoveMesh(id,p){if(id)lwTry(()=>api.setPosition(id,...p));}
function lwDeleteMesh(id){if(!id)return;lwTry(()=>api.deleteMeshEntity(id));delete SP.meshes[id];}
function lwProtect(p){lwTry(()=>api.preventFallDamageNextGrounding(p));}
// DDA checks starting cell, every crossed voxel and generated/loaded status.
function lwRay(from,dir,max){if(!lwValidPos(from)||!lwValidPos(dir)||!Number.isFinite(max)||max<=0||lwLen(dir)<.9)return null;
 const c=from.map(Math.floor),step=dir.map(Math.sign),delta=dir.map(v=>v?1/Math.abs(v):Infinity),edge=dir.map((v,i)=>!v?Infinity:(v>0?c[i]+1-from[i]:from[i]-c[i])*delta[i]);
 let b=lwGet(...c);if(b===null)return {unloaded:true,dist:0};if(b!=='Air'&&b!=='Cobweb')return {cell:c.slice(),anchor:from.slice(),normal:[0,1,0],dist:0};
 for(let n=0;n<Math.ceil(max*3)+6;n++){const axis=edge[0]<=edge[1]&&edge[0]<=edge[2]?0:edge[1]<=edge[2]?1:2,t=edge[axis];if(!Number.isFinite(t)||t>max)return null;c[axis]+=step[axis];edge[axis]+=delta[axis];b=lwGet(...c);if(b===null)return {unloaded:true,dist:t};if(b!=='Air'&&b!=='Cobweb'){const normal=[0,0,0];normal[axis]=-step[axis];return {cell:c.slice(),anchor:lwVAdd(lwVAdd(from,lwVMul(dir,t)),lwVMul(normal,.07)),normal:normal,dist:t};}}
 return null;
}
function lwBodyBlocked(from,to){const dist=lwLen(lwVSub(to,from)),steps=Math.max(1,Math.ceil(dist/.20));if(steps>60)return true;
 for(let s=1;s<=steps;s++){const at=from.map((v,i)=>lwMix(v,to[i],s/steps));for(const h of [.15,.9,1.7])for(const dx of [-.27,.27])for(const dz of [-.27,.27]){const b=lwGet(Math.floor(at[0]+dx),Math.floor(at[1]+h),Math.floor(at[2]+dz));if(b===null||b!=='Air'&&b!=='Cobweb')return true;}}
 return false;
}
function lwVelocity(p,v){if(!lwValidPos(v))return;const speed=lwLen(v);if(speed>32)v=lwVMul(v,32/speed);api.setVelocity(p,...v);}
function lwDetach(p,reason){const s=SP.players[p],a=s&&s.active;if(!a)return;lwDeleteMesh(a.mesh);s.active=null;if(a.kind==='slinger'){lwProtect(p);if(reason==='blocked'||reason==='cleanup')lwTry(()=>api.setVelocity(p,0,0,0));}else if(a.kind==='lasso'&&a.victim)lwTry(()=>api.setVelocity(a.victim,0,0,0));}
function lwCanFight(a,b){const sa=LW.players[a],sb=LW.players[b];if(a===b||!lwPlayable(a)||!lwPlayable(b)||!sa.data.pvp||!sb.data.pvp)return false;const pa=api.getPosition(a),pb=api.getPosition(b);if(Math.hypot(pa[0],pa[2])<12||Math.hypot(pb[0],pb[2])<12)return false;if(lwTry(()=>api.getClientOption(b,'invincible')===true,false))return false;return true;}
function lwCanTarget(a,b){return LW.players[b]?lwCanFight(a,b):lwPlayable(a)&&lwAlive(b);}
function lwDamage(a,b,n,item,dir){if(!lwCanTarget(a,b))return false;return lwTry(()=>api.attemptApplyDamage({eId:a,hitEId:b,attemptedDmgAmt:n,withItem:item,attackDir:dir||[0,0,0],horizontalKbMultiplier:.3,verticalKbMultiplier:.2}),false)===true;}
function lwBlade(a,b,n,item){if(lwHeldTool(a)!=='blade'||item&&item!=='Iron Sword'&&item!=='Venom Fang')return;const s=lwSpiderPlayer(a);if(Date.now()-(s.cool.blade||0)<400)return 'preventDamage';s.cool.blade=Date.now();SP.restore[b]={source:a,left:3,next:Date.now()+1000};return 5;}
function lwStartSlinger(p,f){const s=lwSpiderPlayer(p),id=lwMesh(f.from,'Cobweb',.28,p);if(!id)lwSay(p,'Web visual unavailable; tether physics still active.');const hit=lwRay(f.from,f.dir,72);if(hit&&!hit.unloaded&&hit.dist>3){s.active={kind:'slinger',phase:'attached',tip:f.from.slice(),dir:f.dir,mesh:id,anchor:hit.anchor,cell:hit.cell,rope:hit.dist,age:0};lwSay(p,'WEB ATTACHED · tap to release','#b4efff');lwSwing(p,s.active,.05);}else{s.active={kind:'slinger',phase:'flight',tip:f.from.slice(),dir:f.dir,mesh:id,age:0};if(hit&&hit.unloaded)lwSay(p,'Aim at a loaded island or building; this ray reaches unloaded space.');}}
function lwSwing(p,a,dt){const pos=api.getPosition(p),anchorBlock=lwGet(...a.cell);if(anchorBlock===null||anchorBlock==='Air'||anchorBlock==='Cobweb'){lwDetach(p,'release');return;}
 const chest=lwVAdd(pos,[0,1.1,0]),offset=lwVSub(chest,a.anchor),distance=lwLen(offset),normal=lwUnit(offset),s=lwSpiderPlayer(p),first=a.age===0;a.age+=dt;
 const los=lwRay(chest,lwUnit(lwVSub(a.anchor,chest)),Math.max(0,distance-.18));if(los&&(los.unloaded||!los.cell||los.cell.some((v,i)=>v!==a.cell[i]))){lwDetach(p,'blocked');return;}
 if(a.age>18||distance>100||distance<2.6){lwDetach(p,'release');return;}
 let v=lwTry(()=>api.getVelocity(p),[0,0,0]);if(!lwValidPos(v))v=[0,0,0];
 if(first&&s.mode==='swing'&&lwLen(v)<3){const u=lwUnit(lwVSub(a.anchor,chest));v=[u[0]*8,Math.max(6,u[1]*10),u[2]*8];}
 if(s.mode==='reel'){v=lwVMul(lwUnit(lwVSub(a.anchor,chest)),15);}else{
  const face=lwFace(p);if(face){const steer=lwVSub(face.dir,lwVMul(normal,lwDot(face.dir,normal)));v=lwVAdd(v,lwVMul(steer,10*dt));}
  // Engine gravity remains enabled. Remove outward radial motion at a taut rope;
  // add inward velocity for stretch. Tangential momentum is left untouched.
  const radial=lwDot(v,normal),stretch=Math.max(0,distance-a.rope);if(distance>=a.rope-.25&&radial>0)v=lwVSub(v,lwVMul(normal,radial));
  if(stretch>0)v=lwVSub(v,lwVMul(normal,Math.min(18,stretch*10)));
 }
 const next=lwVAdd(pos,lwVMul(v,dt));if(lwBodyBlocked(pos,next)){lwDetach(p,'blocked');return;}lwVelocity(p,v);lwProtect(p);lwMoveMesh(a.mesh,a.anchor);
}
function lwTargetAlong(p,f,max,radius,playersOnly){let best=null;const wall=lwRay(f.from,f.dir,max);const reach=wall?wall.dist:max;
 const ids=api.getPlayerIds().concat(playersOnly?[]:lwTry(()=>api.getMobIds(),[]));for(const id of ids){if(id===p||!lwCanTarget(p,id))continue;const at=api.getPosition(id);if(!lwValidPos(at))continue;const chest=lwVAdd(at,[0,1,0]),v=lwVSub(chest,f.from),t=lwDot(v,f.dir);if(t<.5||t>reach||best&&t>=best.t)continue;if(lwLen(lwVSub(v,lwVMul(f.dir,t)))<=radius)best={id:id,t:t,at:chest};}return best;}
function lwLasso(p,f){const s=lwSpiderPlayer(p),target=lwTargetAlong(p,f,32,1.3,true);if(!target){lwSay(p,'Lasso needs a visible player with mutual /pvp on, outside the safe centre.');return;}const id=lwMesh(target.at,'Cobweb',.3,p);lwDetach(target.id,'cleanup');lwStopClimb(target.id);s.active={kind:'lasso',victim:target.id,mesh:id,age:0};}
function lwLassoTick(p,a,dt){if(!lwCanFight(p,a.victim)){lwDetach(p,'release');return;}a.age+=dt;const target=api.getPosition(a.victim),owner=api.getPosition(p),diff=lwVSub(owner,target),d=lwLen(diff),u=lwUnit(diff);if(d<3||d>36||a.age>2.4){lwDetach(p,'release');return;}
 const wall=lwRay(lwVAdd(target,[0,1,0]),u,Math.max(0,d-.7)),v=lwVMul(u,Math.min(20,Math.max(4,(d-3)*6)));if(wall||lwBodyBlocked(target,lwVAdd(target,lwVMul(v,dt)))){lwDetach(p,'blocked');return;}lwVelocity(a.victim,v);lwMoveMesh(a.mesh,lwVAdd(target,[0,1,0]));lwProtect(a.victim);}
function lwLoadWebs(){if(SP.webLoaded||Date.now()<SP.webRetry)return;SP.webRetry=Date.now()+3000;try{const raw=lwLobbyRead('lww_temporary_webs_r1');let a=raw==null?[]:JSON.parse(raw);if(!Array.isArray(a)||a.length>128||a.some(w=>!w||![w.x,w.y,w.z].every(Number.isInteger)||!Number.isFinite(w.until)))throw Error('Malformed temporary-web journal');SP.webs=a;SP.webLoaded=true;SP.webError='';}catch(e){SP.webError=String(e.message||e);lwError('temporary web journal',e);}}
function lwSaveWebs(next){lwLobbyWrite('lww_temporary_webs_r1',JSON.stringify(next));SP.webs=next;}
function lwSplat(hit){if(!SP.webLoaded||hit.unloaded||!hit.cell||SP.webs.length>55)return;const base=lwVAdd(hit.cell,hit.normal),spots=[];
 const a=hit.normal[0]?[0,1,0]:[1,0,0],b=hit.normal[2]?[0,1,0]:[0,0,1];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const p=lwVAdd(lwVAdd(base,lwVMul(a,i)),lwVMul(b,j));if(lwGet(...p)==='Air'&&!SP.webs.some(w=>w.x===p[0]&&w.y===p[1]&&w.z===p[2]))spots.push({x:p[0],y:p[1],z:p[2],until:Date.now()+8000});}
 if(!spots.length)return;lwSaveWebs(SP.webs.concat(spots));for(const w of spots){if(LW.writes>=LW_CONFIG.writesPerTick||LW.voxels>=LW_CONFIG.voxelsPerTick)break;lwWrite([w.x,w.y,w.z],[w.x,w.y,w.z],'Cobweb');LW.writes++;LW.voxels++;}
}
function lwWebCleanup(force){if(!SP.webLoaded)return;let changed=false;const next=[];for(const w of SP.webs){if(!force&&w.until>Date.now()){next.push(w);continue;}if(!force&&(LW.writes>=LW_CONFIG.writesPerTick||LW.voxels>=LW_CONFIG.voxelsPerTick)){next.push(w);continue;}if(!lwLoaded(w.x,w.y,w.z)){next.push(w);continue;}try{if(api.getBlock(w.x,w.y,w.z)==='Cobweb'){lwWrite([w.x,w.y,w.z],[w.x,w.y,w.z],'Air');LW.writes++;LW.voxels++;}changed=true;}catch(e){next.push(w);lwError('web expiry',e);}}
 if(changed)lwSaveWebs(next);
}
function lwShoot(p,f,kind){const count=kind==='impact'?2:3;if(SP.shots.length+count>36)return;let right=lwUnit([f.dir[2],0,-f.dir[0]]);if(lwLen(right)<.5)right=[1,0,0];
 for(let i=0;i<count;i++){const dir=lwUnit(lwVAdd(f.dir,lwVMul(right,(i-(count-1)/2)*.08))),mesh=lwMesh(f.from,kind==='impact'?'Red Wool':'Cobweb',.24,null);SP.shots.push({owner:p,tip:f.from.slice(),dir:dir,mesh:mesh,kind:kind,age:0});}
}
function lwStopClimb(p){const s=SP.players[p];if(!s||!s.climb)return;s.climb=null;lwTry(()=>api.setVelocity(p,0,0,0));lwProtect(p);}
function lwHealMax(p){const n=lwTry(()=>api.getClientOption(p,'maxHealth'),100);return Number.isFinite(n)&&n>0?n:100;}
function lwHealAmount(p,n){const hp=api.getHealth(p),amount=Math.max(0,Math.min(n,lwHealMax(p)-hp));if(!amount)return false;return api.applyHealthChange(p,Math.floor(amount))!==false;}
function lwHeal(p){const s=lwSpiderPlayer(p);if(!lwHealAmount(p,20)){lwSay(p,'Health is full; no cooldown spent.');return false;}s.heal={left:3,next:Date.now()+1000,mesh:lwMesh(lwVAdd(api.getPosition(p),[0,1.2,0]),'Potion Lucky Block',.18,null)};return true;}
function lwUse(p,k){if(!lwPlayable(p)||!Object.prototype.hasOwnProperty.call(LW_TOOLS,k))return;const s=lwSpiderPlayer(p),now=Date.now();if(now-s.using<150)return;s.using=now;
 if(k==='blade'||k==='wings'||k==='pick')return;
 if(k==='slinger'&&s.active){lwDetach(p,'release');return;}if(k==='lasso'&&s.active&&s.active.kind==='lasso'){lwDetach(p,'release');return;}
 const cooldown={slinger:500,shooter:450,lasso:700,impact:700,heal:12000}[k];if(now<(s.cool[k]||0)){lwSay(p,'Recharging · '+Math.ceil((s.cool[k]-now)/1000)+'s');return;}
 const f=lwFace(p);if(!f){lwSay(p,'Cannot read aim yet; retry, or use /web while looking at a structure.');return;}if(k==='heal'){if(lwHeal(p))s.cool[k]=now+cooldown;return;}s.cool[k]=now+cooldown;
 if(k==='slinger'){lwStopClimb(p);lwDetach(p,'release');lwStartSlinger(p,f);}else if(k==='shooter'||k==='impact')lwShoot(p,f,k);else if(k==='lasso'){lwDetach(p,'release');lwLasso(p,f);}
}
function lwSpiderStatus(p){const s=SP.players[p];if(!s)return 'Web kit ready · /tools';if(s.active)return s.active.kind==='lasso'?'LASSO · USE to release':s.active.phase==='flight'?'WEB IN FLIGHT':s.active.phase==='return'?'WEB RETRACTING':s.mode.toUpperCase()+' · '+Math.round(s.active.rope)+' block tether · USE releases';return 'Slinger: '+s.mode+' · /webmode swing|reel';}
function lwSpiderTick(dt){if(SP.closed)return;lwLoadWebs();
 try{lwWebCleanup(false);}catch(e){lwError('web journal',e);}
 for(const p of Object.keys(SP.players)){
  const s=SP.players[p];if(!lwPlayable(p)){lwSpiderCleanup(p);continue;}
  try{const a=s.active;if(a){if(a.kind==='lasso')lwLassoTick(p,a,dt);else if(a.phase==='attached')lwSwing(p,a,dt);else if(a.phase==='return'){const off=lwVSub(lwVAdd(api.getPosition(p),[0,1.2,0]),a.tip),d=lwLen(off);a.age+=dt;if(d<3||a.age>2)lwDetach(p,'release');else{a.tip=lwVAdd(a.tip,lwVMul(lwUnit(off),70*dt));lwMoveMesh(a.mesh,a.tip);}}else{
   a.age+=dt;const hit=lwRay(a.tip,a.dir,48*dt);if(hit){if(hit.unloaded){a.phase='return';a.age=0;}else if(hit.dist===0){lwDetach(p,'release');}else{const chest=lwVAdd(api.getPosition(p),[0,1.1,0]),d=lwLen(lwVSub(hit.anchor,chest));if(d<2.8){lwDetach(p,'release');}else{a.anchor=hit.anchor;a.cell=hit.cell;a.rope=d;a.age=0;a.phase='attached';lwMoveMesh(a.mesh,a.anchor);lwSay(p,'WEB ATTACHED · '+Math.round(d)+' blocks · tap to release','#b4efff');lwSwing(p,a,dt);}}}
   else{a.tip=lwVAdd(a.tip,lwVMul(a.dir,48*dt));lwMoveMesh(a.mesh,a.tip);if(a.age>2){a.phase='return';a.age=0;}}
  }}
  if(s.heal){const h=s.heal,pos=api.getPosition(p);lwMoveMesh(h.mesh,[pos[0]+Math.cos(Date.now()/150)*.6,pos[1]+1.3,pos[2]+Math.sin(Date.now()/150)*.6]);if(Date.now()>=h.next){lwHealAmount(p,5);h.left--;h.next=Date.now()+1000;if(!h.left){lwDeleteMesh(h.mesh);s.heal=null;}}}
  }catch(e){lwError('web player',e);lwSpiderCleanup(p);}
 }
 for(let i=SP.shots.length-1;i>=0;i--){const o=SP.shots[i];try{if(!lwPlayable(o.owner)){lwDeleteMesh(o.mesh);SP.shots.splice(i,1);continue;}
 const reach=60*dt,hit=lwRay(o.tip,o.dir,reach);let done=!!hit;o.age+=dt;
 if(o.kind==='impact'){const target=lwTargetAlong(o.owner,{from:o.tip,dir:o.dir},hit?hit.dist:reach,.95,false);if(target){lwDamage(o.owner,target.id,10,'Impact Web',o.dir);done=true;}}
 else if(hit&&!hit.unloaded)lwSplat(hit);
 if(done||o.age>1.6){lwDeleteMesh(o.mesh);SP.shots.splice(i,1);}else{o.tip=lwVAdd(o.tip,lwVMul(o.dir,reach));lwMoveMesh(o.mesh,o.tip);}
 }catch(e){lwDeleteMesh(o.mesh);SP.shots.splice(i,1);lwError('web projectile',e);}}
 for(const id of Object.keys(SP.restore)){const o=SP.restore[id];if(!lwCanTarget(o.source,id)){delete SP.restore[id];continue;}if(Date.now()>=o.next){lwDamage(o.source,id,1,'lwwPoison',[0,0,0]);o.left--;o.next=Date.now()+1000;if(o.left<=0)delete SP.restore[id];}}
}
function lwSpiderCleanup(p){const s=SP.players[p];if(s){lwDetach(p,'cleanup');lwStopClimb(p);if(s.heal)lwDeleteMesh(s.heal.mesh);delete SP.players[p];}
 for(const q in SP.players)if(SP.players[q].active&&SP.players[q].active.victim===p)lwDetach(q,'release');
 for(let i=SP.shots.length-1;i>=0;i--)if(SP.shots[i].owner===p){lwDeleteMesh(SP.shots[i].mesh);SP.shots.splice(i,1);}
 for(const id in SP.restore)if(id===p||SP.restore[id].source===p)delete SP.restore[id];
}
function lwSpiderClose(){SP.closed=true;for(const id in SP.meshes)lwDeleteMesh(id);lwTry(()=>lwWebCleanup(true));}


/* Native presentation, restart-safe chest initialization and local revision-5 retrofit.
 * Native APIs only. CSS / arbitrary browser scripts are NOT sent to game clients. */
MAKE4.superseded=true;
const EXP5={opens:[],lamps:[],weather:Object.create(null),pets:Object.create(null),chestCursor:0,weatherCursor:0,retro:{loaded:false,cursor:0,runs:null,index:0,done:false,wait:0}};
function lwWinterApply5(p){const w=LW_ART5.winter;for(const [k,v]of Object.entries({lightingOverride:true,ambientLightColourOverride:w.ambient,skyLightColourOverride:w.skyLight,visionMinLightColour:'#6e858d',fogColourOverride:w.fog,fogBlockDistanceOverride:w.fogDistance,heldLightColourOverride:'#ffda9b',heldLightRangeOverride:8,skyBox:{type:'earth',inclination:.35,azimuth:.25,turbidity:1.8,luminance:.75,rayleigh:1,mieCoefficient:.003,vertexTint:[135,211,218]}}))lwTry(()=>lwSetOption(p,k,v));}
function lwSound5(p,name,at,volume){lwTry(()=>api.playSound(p,name,volume||.5,1,{playerIdOrPos:at,maxHearDist:24,refDistance:4}));}
function lwOpening5(p,x,y,z,b){if(EXP5.opens.length>=24)return;const f=lwArtFamily5(b),mesh=lwMesh([x+.5,y+.5,z+.5],LW_LUCKY[b],1,null),job={p,x,y,z,b,f,mesh,time:0,stage:0,modern:!!LW.players[p]?.data.pending};EXP5.opens.push(job);lwSound5(p,'exp_collect',[x,y,z],.35);}
function lwOpeningTick5(dt){for(let i=EXP5.opens.length-1;i>=0;i--){const o=EXP5.opens[i];o.time+=dt;const t=o.time,pose=lwOpeningPose5(t),at=[o.x+.5,o.y+.5+pose.height,o.z+.5];lwMoveMesh(o.mesh,at);for(let j=0;j<(o.accents||[]).length;j++){const a=j/(o.accents.length)*Math.PI*2+t*2,r=.7;lwMoveMesh(o.accents[j],[at[0]+Math.cos(a)*r,at[1]+(lwArtTier5(o.b)>=3?.35:Math.sin(a)*.25),at[2]+Math.sin(a)*r]);}if(o.mesh)lwTry(()=>api.setEntityRotation(o.mesh,0,pose.rotation,0));if(o.mesh)lwTry(()=>api.updateMeshEntity(o.mesh,'BloxdBlock',{blockName:LW_LUCKY[o.b],size:pose.scale,hideDist:90}));if(t>=.26&&o.stage===0){o.stage=1;lwBurst4(at,hexRGB5(lwTierStyle6(o.b).accent),4+lwArtTier5(o.b)*4,.08);lwTierHalo6(o);}if(t>=.76&&o.stage===1){o.stage=2;lwTry(()=>api.playParticleEffect({presetId:(lwArtTier5(o.b)>=3?o.f.particle.replace('Small','Large'):o.f.particle),pos1:at,pos2:at}));lwSound5(o.p,o.f.sound,at,.55);if(!o.modern&&lwPlayable(o.p)&&o.f.id==='potion')lwTry(()=>api.applyEffect(o.p,['Speed','Haste','Jump Boost'][Math.floor(lwHash(o.x,o.y,o.z,2033)*3)],5000,{inbuiltLevel:Math.min(2,lwArtTier5(o.b))}));if(!o.modern&&lwPlayable(o.p)&&o.f.id==='evil')lwTry(()=>api.applyImpulse(o.p,0,4,0));if(!o.modern&&lwPlayable(o.p)&&o.f.id==='food')lwTry(()=>lwHealAmount(o.p,5+lwArtTier5(o.b)*3));if(!o.modern&&lwPlayable(o.p)&&o.f.id==='tools')lwTry(()=>api.applyEffect(o.p,'Haste',4000,{inbuiltLevel:1}));if(!o.modern&&o.f.id==='pet'){lwBurst4(at,[255,174,211],14,.14);if(EXP5.pets[o.p])lwDeleteMesh(EXP5.pets[o.p].mesh);EXP5.pets[o.p]={mesh:lwMesh(at,'Pet Lucky Block',.3,null),left:20,at:at};}}if(t>=1.05&&!o.delivered){o.delivered=true;lwTry(()=>g8Opening8(o));}if(t>=LW_ART5.opening.duration){lwDeleteMesh(o.mesh);for(const id of o.accents||[])lwDeleteMesh(id);EXP5.opens.splice(i,1);}}}
function hexRGB5(s){return [parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];}
const lwLootBefore5=lwLoot;
lwLoot=function(x,y,z,b,style){if(style===1)return lwLootBefore5(x,y,z,b);const f=lwArtFamily5(b),tier=lwArtTier5(b),h=lwHash(x,y,z,2041);let item=f.pool[Math.floor(h*f.pool.length)];if(tier>=2&&item.startsWith('Iron ')&&['tools','weapon','armour'].includes(f.id))item=item.replace('Iron ','Diamond ');if(tier>=3&&['Diamond Pickaxe','Diamond Sword'].includes(item))item=item.replace('Diamond ','Moonstone ');const stack=['Ammo','Arrow','Apple','Bread','Wheat','Watermelon Slice','Building Lucky Block','Glass','Iron Bar','Gold Bar','Diamond','Moonstone Fragment'].includes(item);return {item,amount:stack?(item==='Ammo'?12:1+Math.floor(lwHash(x,y,z,2047)*tier*3)):1,rarity:tier>=3?'JACKPOT':tier===2?'RARE':f.name.toUpperCase(),color:f.color};};
function lwChestItems5(q){const f=lwArtFamily5(q.b),a=[];for(let i=0;i<4;i++){const item=f.pool[Math.floor(lwHash(q.x,q.y+i,q.z,2053)*f.pool.length)];a.push({name:item,amount:['Ammo','Arrow','Apple','Bread','Iron Bar','Gold Bar','Diamond'].includes(item)?3+i*2:1});}return a;}
function lwChestData5(q){return {persisted:{lwwLoot5:5,chestStr:JSON.stringify(lwChestItems5(q))}};}
function lwChestInit5(q){if(!lwLoaded(q.x,q.y,q.z)||!lwCompleteAt(q.x,q.z))return false;const current=api.getBlock(q.x,q.y,q.z),raw=lwLobbyRead('lww_chest_init5'),pending=raw?JSON.parse(raw):null,ours=pending&&pending[0]===q.x&&pending[1]===q.y&&pending[2]===q.z;if(current==='Loot Chest'){const data=api.getBlockData(q.x,q.y,q.z)||{},d=data.persisted||data;if(d.lwwLoot5===5){if(ours)lwStoreRemove('lobby',null,'lww_chest_init5');return true;}if(!ours)return false;}else{if(current!=='Air'||LW.writes>=19||LW.voxels>=639)return false;if(pending&&!ours)return false;const floor=lwNativeBlock(q.x,q.y-1,q.z);if(!LW_LUCKY.includes(floor))return false;lwLobbyWrite('lww_chest_init5',JSON.stringify([q.x,q.y,q.z,q.b]));lwWrite([q.x,q.y,q.z],[q.x,q.y,q.z],'Loot Chest');LW.writes++;LW.voxels++;if(api.getBlock(q.x,q.y,q.z)!=='Loot Chest')return false;}
 const data=lwChestData5(q);lwAssertArg(data,'chest contents');api.setBlockData(q.x,q.y,q.z,data);const confirm=api.getBlockData(q.x,q.y,q.z)||{};if((confirm.persisted||confirm).lwwLoot5!==5)return false;lwStoreRemove('lobby',null,'lww_chest_init5');return true;}
onPlayerAttemptOpenChest=function(p,x,y,z){const raw=lwLobbyRead('lww_chest_init5');if(raw){const q=JSON.parse(raw);if(q[0]===x&&q[1]===y&&q[2]===z)return 'preventOpen';}};
function lwChestTick5(){if(LW.frames%20!==0)return;const pending=lwLobbyRead('lww_chest_init5');if(pending){const q=JSON.parse(pending);lwChestInit5({x:q[0],y:q[1],z:q[2],b:q[3]});return;}let sites=lwFixedChests5();for(const p of api.getPlayerIds().slice(0,2)){const at=api.getPosition(p);if(!at)continue;for(const f of lwFeatures4(Math.floor(at[0]),Math.floor(at[2])))sites.push(lwStructureChest5(f));}if(!sites.length)return;const q=sites[EXP5.chestCursor++%sites.length];lwChestInit5(q);}
function lwOutdoor5(q){for(let y=Math.floor(q[1])+2;y<=Math.floor(q[1])+18;y++){const b=lwNativeBlock(Math.floor(q[0]),y,Math.floor(q[2]));if(b==null||lwNativeSolid(b))return false;}return true;}
function lwSnow5(p,q){lwTry(()=>api.playParticleEffect({pos1:[q[0]-7,q[1]+3,q[2]-7],pos2:[q[0]+7,q[1]+7,q[2]+7],dir1:[-.08,-1,-.06],dir2:[.12,-.8,.08],texture:'square_particle',minLifeTime:4,maxLifeTime:6,minEmitPower:1.2,maxEmitPower:1.8,minSize:.045,maxSize:.10,manualEmitCount:LW_ART5.winter.snowCount,gravity:[.035,-.30,.01],colorGradients:[{timeFraction:0,minColor:[235,249,255,.85],maxColor:[255,255,255,1]},{timeFraction:1,minColor:[235,249,255,0],maxColor:[255,255,255,0]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}],blendMode:1,hideDist:40}));}
function lwLampTick5(){if(LW.frames%40!==0||EXP5.lamps.length||!api.getPlayerIds().some(p=>{const q=api.getPosition(p);return q&&Math.hypot(q[0],q[2])<50;}))return;for(const x of [-10,10])for(const z of [-10,10]){const id=lwTry(()=>api.attemptCreateMeshEntity('Box',{width:.7,height:.7,depth:.7,diffuseColor:[255,221,160],emissiveColor:[255,193,91],hideDist:80},''),null);if(id){SP.meshes[id]=true;EXP5.lamps.push(id);api.setPosition(id,x,61,z);}}}
function lwRetroSelected5(x,z){return Math.hypot(x,z)<=17||LW_ART5.islands.some(q=>Math.hypot((x-q.x)/q.r,(z-q.z)/(q.r*.82))<1)||x>=16&&x<=65&&z>=-18&&z<=8||[{x:22,z:20},{x:-25,z:-20},{x:-23,z:17}].some(q=>Math.abs(x-q.x)<=17&&Math.abs(z-q.z)<=17);}
function lwRetroRuns5(x,z,r){const old=lwColumn(x,z,r),c=lwColumn5(x,z),f=lwFeatures4(x,z),oldF=lwFeatures(x,z,r),out=[];let last=null,start=-29;for(let y=-29;y<=116;y++){let value=null;const native=api.getBlock(x,y,z),newB=lwVoxel5(x,y,z,c,f),o=lwOverlay5(x,y,z,c),mound=x>=16&&x<=42&&Math.abs(z+5)<=12&&y<=c.h&&y>old.h;const skyBuild=lwSkyBuild5(x,y,z);const spawn=lwSpawnValue4(x,y,z);if(spawn!==null)value=spawn;else if(r<=3&&y>old.h&&LW_LUCKY.includes(native)){const was=lwVoxelBefore5(x,y,z,old,oldF,r),bare=lwVoxelBefore5(x,y,z,old,[],r);if(was>=0&&was!==bare&&native===LW_LUCKY[was])value=-1;}if(o!==null||mound||skyBuild!==null||lwSkyArchitecture4(x,y,z)!==null){if(native==='Air'||LW_LUCKY.includes(native))value=newB;}if(x>=35&&x<=63&&Math.abs(z+5)<=11&&y===lwEntryY5()-19&&LW_LUCKY.includes(native))value=newB;if(value!==null&&value>=0&&native==='Air'&&lwVoxelBefore5(x,y,z,old,oldF,r)>=0)value=null;if(value!==null&&!['Air',...LW_LUCKY].includes(native))value=null;if(value!==null&&native===(value<0?'Air':LW_LUCKY[value]))value=null;if(value!==last){if(last!==null)out.push({x,z,y:start,end:y-1,b:last});start=y;last=value;}}if(last!==null)out.push({x,z,y:start,end:116,b:last});return out;}
function lwRetroTick5(){const s=EXP5.retro;if(s.done||LW.writes>12||LW.voxels>400)return;if(!s.loaded){const raw=lwLobbyRead('lww_scene5');s.cursor=raw==null?0:JSON.parse(raw);if(!Number.isInteger(s.cursor)||s.cursor<0||s.cursor>17788)throw Error('Bad scene upgrade cursor');s.loaded=true;}if(s.wait>LW.frames)return;let prepared=0,used=0,writes=0,scanned=0;while(s.cursor<17788&&prepared<2&&writes<6&&scanned++<64){const [x,z]=s.cursor<99?[16+Math.floor(s.cursor/9),-9+s.cursor%9]:lwMakeCoord4(s.cursor-99);if(!lwRetroSelected5(x,z)||s.cursor>=99&&x>=16&&x<=26&&z>=-9&&z<=-1){s.cursor++;continue;}if(!s.runs){const e=lwReadChunk(...lwCoords(x,z));if(e.data.c<64||!e.checked){lwEnqueue(e.data.cx,e.data.cz,-80);s.wait=LW.frames+10;return;}s.runs=e.data.r>=5?[]:lwRetroRuns5(x,z,e.data.r);s.index=0;prepared++;}const q=s.runs[s.index];if(q){const volume=q.end-q.y+1;if(used+volume>160||LW.voxels+volume>640)return;if(api.getPlayerIds().some(p=>{const a=api.getPosition(p);return a&&Math.abs(a[0]-x)<.9&&Math.abs(a[2]-z)<.9&&a[1]<q.end+1&&a[1]+2>q.y;}))return;lwWrite([x,q.y,z],[x,q.end,z],q.b<0?'Air':LW_LUCKY[q.b]);LW.writes++;LW.voxels+=volume;used+=volume;writes++;s.index++;continue;}s.runs=null;lwLobbyWrite('lww_scene5',JSON.stringify(s.cursor+1));s.cursor++;}if(s.cursor>=17788){lwLobbyWrite('lww_scene5','17788');s.done=true;}}
function lwExperienceTick5(dt){lwOpeningTick5(dt);for(const p of Object.keys(EXP5.pets)){const pet=EXP5.pets[p];pet.left-=dt;const at=lwTry(()=>api.getPosition(p),null);if(!lwPlayable(p)||!at||pet.left<=0){lwDeleteMesh(pet.mesh);delete EXP5.pets[p];continue;}const target=[at[0]+.9,at[1]+1.4+Math.sin(LW.clock/400)*.12,at[2]+.9];pet.at=pet.at.map((v,i)=>lwMix(v,target[i],Math.min(1,dt*4)));lwMoveMesh(pet.mesh,pet.at);}if(LW.frames%LW_ART5.winter.snowInterval===0){const emitted=[];for(let i=0,ids=api.getPlayerIds();i<Math.min(4,ids.length);i++){const p=ids[EXP5.weatherCursor++%ids.length],q=api.getPosition(p);if(EXP5.weather[p]!==false&&q&&!emitted.some(at=>Math.hypot(at[0]-q[0],at[1]-q[1],at[2]-q[2])<12)&&lwOutdoor5(q)){lwSnow5(p,q);emitted.push(q);}}}lwTry(()=>lwLampTick5());lwTry(()=>lwChestTick5());lwTry(()=>lwRetroTick5());}

// Structure reward chests stay in place when emptied; breaking them cannot reset loot.
const lwChangeBefore5=onPlayerAttemptChangeBlock;
onPlayerAttemptChangeBlock=function(p,x,y,z,from,to){if(from==='Loot Chest'){const d=lwTry(()=>api.getBlockData(x,y,z),{}),v=d?.persisted||d;if(v?.lwwLoot5===5)return 'preventChange';}return lwChangeBefore5(p,x,y,z,from,to);};

// Bounded, cosmetic opening-only rarity halos. Never replace native terrain textures.
function lwTierHalo6(o){const style=lwTierStyle6(o.b);if(style.tier<2)return;o.accents=[];for(let j=0;j<(style.tier>=3?6:4);j++){if(Object.keys(SP.meshes).length>=SP.maxMeshes)break;const color=hexRGB5(style.accent),id=lwTry(()=>api.attemptCreateMeshEntity('Box',{width:style.tier>=3?.12:.08,height:style.tier>=3?.2:.08,depth:.08,diffuseColor:color,emissiveColor:color,hideDist:45},''),null);if(id){SP.meshes[id]=true;o.accents.push(id);lwMoveMesh(id,[o.x+.5,o.y+.5,o.z+.5]);}}}


/* Gameplay v6: bundles, bounded persistent event scenes, owned native pets,
 * signature relics. Equipment appearance is native item rendering only. No external runtime. */
const GAME6={loaded:false,events:[],cursor:Object.create(null),cleanup:Object.create(null),timed:[],held:Object.create(null),cool:Object.create(null),wards:Object.create(null),drills:[],notice:Object.create(null)};
function lcEventId6(t){return 'e6_'+lwSeed+'_'+t.x+'_'+t.y+'_'+t.z;}
function lcMask6(mask,i){return !!(parseInt(mask[Math.floor(i/4)]||'0',16)&(1<<(i%4)));}
function lcSetMask6(mask,i){const k=Math.floor(i/4),a=mask.split('');a[k]=(parseInt(a[k]||'0',16)|(1<<(i%4))).toString(16);return a.join('');}
function lcReadEvents6(){if(GAME6.loaded)return;const raw=lwLobbyRead('lww_events6'),a=raw==null?[]:JSON.parse(raw);if(!Array.isArray(a)||a.length>LC6.maxEvents)throw Error('Invalid event journal');for(const e of a)if(!Array.isArray(e)||e.length!==9||typeof e[0]!=='string'||![e[1],e[2],e[3],e[4],e[6]].every(Number.isSafeInteger)||e[2]<=-28||e[2]>125||e[4]<0||e[4]>=25||typeof e[5]!=='string'||!/^([0-9a-f]*)$/.test(e[7])||typeof e[8]!=='string'||!lwInside(e[1],e[3])||lcCells6(e[5],LW_LUCKY[e[4]]).length>LC6.maxEventCells||e[7].length!==Math.ceil(lcCells6(e[5],LW_LUCKY[e[4]]).length/4))throw Error('Unsafe event journal; retained');GAME6.events=a;GAME6.loaded=true;}
function lcSaveEvents6(next){lwLobbyWrite('lww_events6',JSON.stringify(next));GAME6.events=next;}
function lcEventCells6(e){return lcCells6(e[5],LW_LUCKY[e[4]]).map(q=>[q[0]+e[1],q[1]+e[2],q[2]+e[3],q[3]]);}
function lcReserved6(x,y,z){if(!GAME6.loaded)return null;for(const e of GAME6.events){const cells=lcEventCells6(e);for(let i=0;i<cells.length;i++)if(lcMask6(e[7],i)&&cells[i][0]===x&&cells[i][1]===y&&cells[i][2]===z)return {e,i,cell:cells[i]};}return null;}
function lcOccupied6(x,y,z){return api.getPlayerIds().some(p=>{const a=api.getPosition(p);return a&&Math.abs(a[0]-(x+.5))<.85&&Math.abs(a[2]-(z+.5))<.85&&a[1]<y+1.05&&a[1]+1.9>y-.1;});}
function lcPlanScene6(p,t,o,kind){lcReadEvents6();const id=lcEventId6(t);if(GAME6.events.some(e=>e[0]===id))return true;if(GAME6.events.length>=LC6.maxEvents)return false;const pos=api.getPosition(p),face=lwFace(p);if(!pos||!face)return false;const origin=[Math.floor(pos[0]+face.dir[0]*6),Math.floor(pos[1])-1,Math.floor(pos[2]+face.dir[2]*6)];if(kind==='bridge'||kind==='steps'||kind==='waybridge'){const d=face.dir,rot=Math.abs(d[0])>Math.abs(d[2])?(d[0]>0?1:3):(d[2]>0?0:2);kind=kind+'|'+rot;origin[0]=Math.floor(pos[0])+[0,2,0,-2][rot];origin[2]=Math.floor(pos[2])+[2,0,-2,0][rot];}if(origin[1]<=-28||origin[1]>125)return false;const raw=lcCells6(kind,LW_LUCKY[t.b]);if(!raw.length||raw.length>LC6.maxEventCells)return false;let mask='0'.repeat(Math.ceil(raw.length/4)),allowed=0;for(let i=0;i<raw.length;i++){const q=raw[i],x=origin[0]+q[0],y=origin[1]+q[1],z=origin[2]+q[2];if(!lwInside(x,z)||!lwLoaded(x,y,z)||!(lwCompleteAt(x,z)||lwColumnCompleteAt(x,z)&&y>=lwColumn(x,z).h-4)||lcReserved6(x,y,z))return false;if(!EXP5.retro.done&&lwTerrainVersion(x,z)<5&&lwRetroSelected5(x,z))return false;if(api.getBlock(x,y,z)==='Air'&&lwVoxel(x,y,z)<0&&!lcOccupied6(x,y,z)){mask=lcSetMask6(mask,i);allowed++;}}if(!allowed)return false;const e=[id,...origin,t.b,kind,Date.now()+LC6.eventSeconds*1000,mask,lwDb(p)];lcSaveEvents6(GAME6.events.concat([e]));lwSay(p,o.title+' · Lucky scene nearby for '+LC6.eventSeconds+'s. It clears itself; event props do not pay mining loot.',o.color);return true;}
function lcEventWrite6(x,y,z,b){if(LW.writes>=LW_CONFIG.writesPerTick||LW.voxels>=LW_CONFIG.voxelsPerTick)return false;lwWrite([x,y,z],[x,y,z],b);LW.writes++;LW.voxels++;return api.getBlock(x,y,z)===b;}
function lcEventTick6(){lcReadEvents6();let budget=4;for(const e of GAME6.events.slice()){if(budget<=0)break;const cells=lcEventCells6(e),expired=Date.now()>=e[6],map=expired?GAME6.cleanup:GAME6.cursor;let i=map[e[0]]||0,visited=0;while(i<cells.length&&budget>0&&visited++<96){const q=cells[i];if(!lcMask6(e[7],i)){i++;continue;}if(!lwLoaded(q[0],q[1],q[2]))break;const native=api.getBlock(q[0],q[1],q[2]),data=api.getBlockData(q[0],q[1],q[2])||{},d=data.persisted||{};if(expired){if(native===q[3]&&(d.lwwEvent6===e[0]||!d.lwwEvent6)){if(lcOccupied6(q[0],q[1],q[2]))break;if(!lcEventWrite6(...q.slice(0,3),'Air'))break;budget--;}i++;continue;}
 if(native===q[3]&&d.lwwEvent6===e[0]){i++;continue;}if(native!=='Air'&&native!==q[3]){i++;continue;}if(lcOccupied6(q[0],q[1],q[2]))break;
 if(native==='Air'){if(!lcEventWrite6(...q))break;budget--;}
 const persisted={lwwEvent6:e[0]};if(q[3]==='Loot Chest'){const floor=api.getBlock(q[0],q[1]-1,q[2]);if(!LW_LUCKY.includes(floor)){i++;continue;}persisted.lwwLoot5=5;persisted.chestStr=JSON.stringify(lcBonus6(e[1],e[2],e[3],e[4]).map(r=>({name:r.item,amount:r.amount})));}
 api.setBlockData(q[0],q[1],q[2],{persisted});const confirm=api.getBlockData(q[0],q[1],q[2]);if(confirm?.persisted?.lwwEvent6!==e[0])break;i++;
 }map[e[0]]=i;if(expired&&i>=cells.length){lcSaveEvents6(GAME6.events.filter(q=>q[0]!==e[0]));delete GAME6.cursor[e[0]];delete GAME6.cleanup[e[0]];}}
}
function lcOwnedPet6(p,t,o){const db=lwDb(p),id='lww6pet_'+lwSeed+'_'+t.x+'_'+t.y+'_'+t.z+'_'+db,all=api.getMobIds();const existing=all.find(m=>lwTry(()=>api.getMobDbId(m),null)===id);
 const at=api.getPosition(p);if(!at)return false;const candidates=[[at[0]+1.5,at[1],at[2]],[at[0]-1.5,at[1],at[2]],[at[0],at[1],at[2]+1.5]],q=candidates.find(q=>lwClearBody(q)&&lwNativeSolid(lwNativeBlock(Math.floor(q[0]),Math.floor(q[1]-.2),Math.floor(q[2]))));if(!q&&!existing)return false;const m=existing||api.attemptSpawnMob(o.pet,...(q||at),{spawnerId:p,mobDbId:id,name:o.pet+' · Lucky companion',playSoundOnSpawn:true});if(!m)return false;for(const old of all)if(old!==m&&lwTry(()=>api.getMobSetting(old,'ownerDbId'),null)===db&&String(lwTry(()=>api.getMobSetting(old,'metaInfo'),'')).startsWith('lww6pet:'))api.despawnMob(old);api.setMobSetting(m,'ownerDbId',db);api.setMobSetting(m,'metaInfo','lww6pet:'+db);api.setMobSetting(m,'hostilityRadius',0);api.setMobSetting(m,'attackDamage',0);api.setMobSetting(m,'onDeathItemDrops',[]);api.setMobSetting(m,'minFollowingRadius',2);api.setMobSetting(m,'maxFollowingRadius',14);api.setMobSetting(m,'tameInfo',{tameItemName:['Apple'],probabilityOfTame:1,isSaddleable:false,supportsFriendship:false});lwSay(p,'COMPANION · '+o.pet+' is yours. One Lucky companion at a time.');return true;}
function lcEffect6(p,name,ms,level){api.applyEffect(p,name,ms,{inbuiltLevel:level||1});}
function lcTimed6(p,t,o,type){if(GAME6.timed.length>=24)return;const at=api.getPosition(p);if(!at)return;if(type==='hazard'){lwBurst4(lwVAdd(at,[0,.15,0]),[255,126,164],16,.04);}GAME6.timed.push({p,type,at:at.slice(),due:LW.clock+(type==='hazard'?2500:900),left:type==='shower'?3:1,tier:o.tier,color:o.color});}
function lcActivate6(p,t,o){const k=o.event,tier=o.tier;if(k==='none')return true;if((k==='pet'||k==='petden')&&!lcOwnedPet6(p,t,o))return false;
 if(['cache','steps','bloom','well','bastion','orchard','bridge','pavilion','cage','obelisk','ultra','feast','petden'].includes(k)){let made=false;try{made=lcPlanScene6(p,t,o,k);}catch(e){lwError('event scene deferred',e);}if(!made){if(o.version===8)g8Condensed8(p,t,o);else{lcTimed6(p,t,o,'shower');lwSay(p,o.title+' · condensed into a personal light shower; scene space is busy.',o.color);}}}

 if(k==='ambush'){const count=api.getMobIds().filter(m=>String(lwTry(()=>api.getMobSetting(m,'metaInfo'),'')).startsWith('lww6trial:')).length;if(count<LC6.maxEventMobs&&GAME6.timed.length<24){const at=api.getPosition(p),q=[at[0]+5,at[1],at[2]+3];if(lwClearBody(q)){const m=api.attemptSpawnMob('Draugr Zombie',...q,{spawnerId:p,name:'Lucky sparring echo'});if(m){api.setMobSetting(m,'onDeathItemDrops',[]);api.setMobSetting(m,'attackDamage',5);api.setMobSetting(m,'metaInfo','lww6trial:'+Date.now()+':'+lwDb(p));GAME6.timed.push({p,type:'mob',mob:m,due:LW.clock+20000,left:1,tier});}}}lcEffect6(p,'Speed',5000,1);}
 if(k==='haste')lcEffect6(p,'Haste',7000+tier*3000,Math.min(tier,3));if(k==='speed')lcEffect6(p,'Speed',6000+tier*2000,Math.min(tier,2));if(k==='jump')lcEffect6(p,'Jump Boost',6000+tier*2000,Math.min(tier,2));if(k==='brew'){const name=['Speed','Haste','Jump Boost'][Math.floor(lwHash(t.x,t.y,t.z,6263)*3)];lcEffect6(p,name,8000+tier*2000,Math.min(tier,2));}
 if(['heal','feast','cleanse','ward','well'].includes(k))lwHealAmount(p,10+tier*5);if(k==='ward')GAME6.wards[p]=LW.clock+7000+tier*1000;if(k==='cleanse'){api.removeEffect(p,'Poison');api.removeEffect(p,'Slowness');lcEffect6(p,'Speed',5000,1);}if(k==='hex'){lwSay(p,'RIFT WARNING · move away from the opening!','#ff98b3');lcEffect6(p,'Slowness',1800,1);lcTimed6(p,t,o,'hazard');}if(k==='hazard'){lwSay(p,'RIFT WARNING · move three blocks away before the pulse!','#ff98b3');lcTimed6(p,t,o,'hazard');}if(k==='shower')lcTimed6(p,t,o,'shower');return true;}
// Bundle progress is durable per item. Acknowledged parts may be used even while later
// parts wait for inventory room. Unacknowledged grants retain receipt guards.
const lcClaimBefore6=lwClaim;
lwClaim=function(p,quiet){const s=LW.players[p];if(!LW.ready||!s||s.blocked)return;try{lwRecover(p);}catch(e){lwError('bundle recovery',e);return;}const head=s.data.mail[0];if(!head||![6,8].includes(head.v))return lcClaimBefore6(p,quiet);try{lwRecover(p);let t=s.data.mail[0];if(!t||![6,8].includes(t.v))return;if(EXP5.opens.some(o=>o.p===p&&o.x===t.x&&o.y===t.y&&o.z===t.z&&o.time<1.05))return;const e=lwReadChunk(...lwCoords(t.x,t.z));if(e.data.out.some(q=>q.token===t.token))return;const o=lcSpec8(t),root=lwSeed+':'+t.token;let part=t.g||0;
 for(let turns=0;part<o.rewards.length&&turns<3;turns++){const spec=o.rewards[part];let count=0;for(let i=0;i<46;i++){const it=api.getItemSlot(p,i),a=it?.attributes?.customAttributes;if(a?.lwwReceipt===root&&a.lwwPart===part&&it.name===spec.item)count+=Number(it.amount)||1;}if(count<spec.amount){const relic=lcRelic6(spec.relic),attrs={customDisplayName:relic?relic.name:lwTierStyle6(t.b).label+' · '+spec.item,customDescription:relic?relic.description:o.title+' · Lucky family loot',customAttributes:{lwwReceipt:root,lwwPart:part,...(relic?{lwwRelic:relic.id}: {}),...(spec.enchant?{enchantmentTier:spec.enchant.tier,enchantments:{[spec.enchant.name]:spec.enchant.level}}:{})}};lwAssertArg(attrs,'bundle item attributes');api.giveItem(p,spec.item,spec.amount-count,attrs);count=0;for(let i=0;i<46;i++){const it=api.getItemSlot(p,i),a=it?.attributes?.customAttributes;if(a?.lwwReceipt===root&&a.lwwPart===part&&it.name===spec.item)count+=Number(it.amount)||1;}if(count<spec.amount){if(!quiet)lwSay(p,'Bundle saved · free inventory room, then /claim.');return;}}
 const next=JSON.parse(JSON.stringify(s.data));next.mail[0].g=part+1;lwSavePlayer(p,next);part++;t=s.data.mail[0];}
 if(part<o.rewards.length)return;if(!t.h){const pet=o.event==='pet'||o.event==='petden';if(!pet){const next=JSON.parse(JSON.stringify(s.data));next.mail[0].h=1;lwSavePlayer(p,next);}if(!lcActivate6(p,t,o)){// Native mob availability can be retried; deterministic mob DB ID prevents duplicates.
 const retry=JSON.parse(JSON.stringify(s.data));retry.mail[0].h=0;if(retry.mail.length>1)retry.mail.push(retry.mail.shift());lwSavePlayer(p,retry);if(!GAME6.notice[p]||LW.clock-GAME6.notice[p]>5000){lwSay(p,'Your companion is reserved. Stand on open solid ground and /claim.');GAME6.notice[p]=LW.clock||1;}return;}if(pet){const next=JSON.parse(JSON.stringify(s.data));next.mail[0].h=1;lwSavePlayer(p,next);}}
 const next=Object.assign({},s.data,{mail:s.data.mail.slice(1)});lwSavePlayer(p,next);lwSay(p,lwTierStyle6(t.b).label+' · '+o.title+' · '+o.rewards.map(r=>r.amount+' '+(lcRelic6(r.relic)?.name||r.item)).join(' / '),o.color);
 }catch(e){lwError('bundle claim',e);if(!quiet)lwSay(p,'Reward saved; retry /claim. '+String(e.message||e));}};
const lcReceiptBefore6=lwReceiptHeld;
lwReceiptHeld=function(p,slot){const q=api.getItemSlot(p,slot),a=q?.attributes?.customAttributes,s=LW.players[p];if(!s||s.blocked)return true;if(a&&s.data){const t=s.data.mail.find(t=>lwSeed+':'+t.token===a.lwwReceipt);if((t?.v===6||t?.v===8)&&Number.isInteger(a.lwwPart))return a.lwwPart>=(t.g||0);}return lcReceiptBefore6(p,slot);};
function lcHeldRelic6(p){const q=lwTry(()=>api.getItemSlot(p,api.getSelectedInventorySlotI(p)),null),a=q?.attributes?.customAttributes,r=lcRelic6(a?.lwwRelic);return r&&q.name===r.base?r:null;}
function lcUseRelic6(p){const r=lcHeldRelic6(p);if(!r||!lwPlayable(p))return false;if(GAME6.timed.length>=24||GAME6.drills.length>=8){lwSay(p,'Relic energy is busy; try again shortly.');return true;}if(lwReceiptHeld(p,api.getSelectedInventorySlotI(p)))return true;const cool=GAME6.cool[p]||(GAME6.cool[p]=Object.create(null));if((cool[r.id]||0)>LW.clock||(LW.players[p].data.rc?.[r.id]||0)>Date.now())return true;const face=lwFace(p),at=api.getPosition(p);if(!face||!at)return true;const aimed=lwRay(face.from,face.dir,r.id==='drill'?7:r.id==='skyhook'?55:35);if((r.id==='skyhook'||r.id==='starfall'||r.id==='drill')&&(!aimed||aimed.unloaded)){lwSay(p,'Aim at a loaded solid target.');return true;}if(r.id==='skyhook'&&(aimed.dist<4||lwBodyBlocked(at,lwVAdd(at,lwVMul(face.dir,.9)))))return true;if(r.id==='stormloom'&&!lwTargetAlong(p,face,38,1.2,false))return true;if(r.id==='riftfang'&&lwBodyBlocked(at,lwVAdd(at,lwVMul(face.dir,2))))return true;if(r.id==='drill'&&GAME6.drills.some(d=>d.p===p))return true;if(r.id==='architect'){lcReadEvents6();if(GAME6.events.length>=LC6.maxEvents)return true;}const oldRC=LW.players[p].data.rc||{},reserve=Object.assign({},LW.players[p].data,{rc:Object.assign({},oldRC,{[r.id]:Date.now()+r.cool})});try{lwSavePlayer(p,reserve);}catch(e){lwSay(p,'Relic save is busy; ability was not spent.');return true;}let spent=true;
 if(r.id==='skyhook'){const hit=lwRay(face.from,face.dir,55);if(!hit||hit.unloaded||hit.dist<4){lwSay(p,'Aim at a loaded solid surface 4–55 blocks away.');spent=false;}else if(!lwBodyBlocked(at,lwVAdd(at,lwVMul(face.dir,.9)))){lwProtect(p);lwVelocity(p,lwVMul(lwUnit(lwVSub(hit.anchor,face.from)),17));}else spent=false;}
 if(r.id==='stormloom'){const first=lwTargetAlong(p,face,38,1.2,false);if(first){lwDamage(p,first.id,10,'Stormloom',face.dir);const near=api.getPlayerIds().concat(api.getMobIds()).filter(id=>id!==first.id&&lwCanTarget(p,id)&&lwLen(lwVSub(api.getPosition(id),first.at))<6).slice(0,2);for(const id of near)lwDamage(p,id,5,'Stormloom',face.dir);lwBurst4(first.at,[135,224,255],20,.09);}else{lwSay(p,'Stormloom needs a valid visible target.');spent=false;}}
 if(r.id==='phoenix'){lwHealAmount(p,25);{api.removeEffect(p,'Poison');api.removeEffect(p,'Slowness');GAME6.timed.push({p,type:'regen',due:LW.clock+1200,left:3,tier:1,color:'#ffb7a8'});}}
 if(r.id==='aegis'){GAME6.wards[p]=LW.clock+6000;lwHealAmount(p,12);lwBurst4(lwVAdd(at,[0,1,0]),[255,218,133],20,.1);}
 if(r.id==='riftfang'){const step=lwVMul(face.dir,2),dest=lwVAdd(at,step);if(lwBodyBlocked(at,dest)){spent=false;}else{lwVelocity(p,lwVMul(face.dir,11));lwProtect(p);const target=lwTargetAlong(p,face,4,1.5,false);if(target)lwDamage(p,target.id,12,'Riftfang',face.dir);}}
 if(r.id==='starfall'){const hit=lwRay(face.from,face.dir,35);if(!hit||hit.unloaded){spent=false;}else GAME6.timed.push({p,type:'starfall',at:hit.anchor.slice(),due:LW.clock+1400,left:3,tier:3,color:'#d6b5ff'});}
 if(r.id==='drill'){if(GAME6.drills.some(d=>d.p===p)){spent=false;}else{const hit=lwRay(face.from,face.dir,7);if(!hit||hit.unloaded){spent=false;}else{const dir=face.dir,axis=Math.abs(dir[1])>.65?'y':Math.abs(dir[0])>Math.abs(dir[2])?'x':'z',cells=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)cells.push(axis==='y'?[hit.cell[0]+a,hit.cell[1],hit.cell[2]+b]:axis==='x'?[hit.cell[0],hit.cell[1]+a,hit.cell[2]+b]:[hit.cell[0]+a,hit.cell[1]+b,hit.cell[2]]);GAME6.drills.push({p,cells,next:LW.clock});}}}
 if(r.id==='architect'){const t={x:Math.floor(at[0]),y:Math.floor(at[1]),z:Math.floor(at[2]),b:5},o=lcOutcome6(t.x,t.y,t.z,5);spent=lcPlanScene6(p,t,o,'waybridge');}
 if(!spent){const refund=Object.assign({},LW.players[p].data,{rc:oldRC});lwTry(()=>lwSavePlayer(p,refund));}if(spent){cool[r.id]=LW.clock+r.cool;lwSound5(p,'exp_collect',at,.4);const h=GAME6.held[p];if(h)h.actionAt=LW.clock;}return true;}
function lcTimedTick6(){for(let i=GAME6.timed.length-1;i>=0;i--){const a=GAME6.timed[i];if(!lwPlayable(a.p)&&a.type!=='mob'){GAME6.timed.splice(i,1);continue;}if(LW.clock<a.due)continue;if(a.type==='mob'){lwTry(()=>api.despawnMob(a.mob));}else if(a.type==='regen')lwHealAmount(a.p,5);else if(a.type==='hazard'){const p=api.getPosition(a.p);lwBurst4(a.at,[239,100,137],24,.1);if(p&&lwLen(lwVSub(p,a.at))<3){const hp=api.getHealth(a.p);if(hp>1)api.applyHealthChange(a.p,-Math.min(hp-1,4+a.tier*2));lwSay(a.p,'Rift pulse · move outside the warning ring next time.');}}else if(a.type==='starfall'){lwBurst4(a.at,[201,167,255],24,.12);for(const id of api.getPlayerIds().concat(api.getMobIds()))if(lwCanTarget(a.p,id)&&lwLen(lwVSub(api.getPosition(id),a.at))<4)lwDamage(a.p,id,6,'Starfall Focus',[0,-1,0]);}else lwBurst4(lwVAdd(api.getPosition(a.p),[0,1.6,0]),hexRGB5(a.color||'#ffe29a'),16,.08);a.left--;a.due=LW.clock+900;if(a.left<=0)GAME6.timed.splice(i,1);}
 for(let i=GAME6.drills.length-1;i>=0;i--){const d=GAME6.drills[i];if(!lwPlayable(d.p)||lcHeldRelic6(d.p)?.id!=='drill'||!d.cells.length){GAME6.drills.splice(i,1);continue;}if(LW.clock>=d.next&&LW.writes<18&&LW.voxels<630){const q=d.cells.shift(),b=api.getBlock(...q);if(LW_LUCKY.includes(b))lwMine(d.p,...q,b,'Air');d.next=LW.clock+180;}}
}
// A native bone attachment is kept even when detail mesh capacity is exhausted.
// Detailed shared model parts follow the aim frame; they are not arbitrary imported GLBs.
function lcClearHeld6(p){const h=GAME6.held[p];if(!h)return;for(const id of h.ids)lwDeleteMesh(id);lwTry(()=>api.updateEntityNodeMeshAttachment(p,'ArmRightMesh',null));delete GAME6.held[p];}
function lcHeldTick6(){/* Native item rendering only; no player-attached model. */for(const p of Object.keys(GAME6.held))lcClearHeld6(p);}
function lcGameplayTick6(){lcTimedTick6();lcHeldTick6();if(LW.frames%80===0)for(const m of api.getMobIds()){const meta=String(lwTry(()=>api.getMobSetting(m,'metaInfo'),''));if(meta.startsWith('lww6trial:')&&Date.now()-Number(meta.split(':')[1])>25000)lwTry(()=>api.despawnMob(m));}/* No background inventory grants. */}
const lcAltBefore6=onPlayerAttemptAltAction,lcClickBefore6=onPlayerClick,lcTouchBefore6=onTouchscreenActionButton,lcCommandBefore6=playerCommand,lcChangeBefore6=onPlayerAttemptChangeBlock,lcOpenBefore6=onPlayerAttemptOpenChest,lcLeaveBefore6=onPlayerLeave,lcCloseBefore6=onClose,lcPvpBefore6=onPlayerDamagingOtherPlayer,lcMobBefore6=onPlayerDamagingMob;
onPlayerAttemptAltAction=function(p,x,y,z,b,...rest){if(typeof b==='string'&&b.includes('Chest'))return lcAltBefore6(p,x,y,z,b,...rest);if(lcUseRelic6(p))return 'preventAction';const h=GAME6.held[p];if(h)h.actionAt=LW.clock;return lcAltBefore6(p,x,y,z,b,...rest);};
onPlayerClick=function(p,...rest){if(lcHeldRelic6(p))return;const h=GAME6.held[p];if(h)h.actionAt=LW.clock;return lcClickBefore6(p,...rest);};
onTouchscreenActionButton=function(p,down){if(down&&lcUseRelic6(p))return;return lcTouchBefore6(p,down);};
playerCommand=function(p,cmd){const a=String(cmd).replace(/^\//,'').trim().split(/\s+/);if(a[0]==='relic'){lcUseRelic6(p);return true;}if(a[0]==='luckypool'){const b=Number(a[1]||0);if(!Number.isInteger(b)||b<0||b>=25)return true;const f=lwArtFamily5(b);lwSay(p,LW_LUCKY[b]+' · '+(LC6.families[f.id]||[]).map(q=>q[1]).join(' / '),f.color);return true;}return lcCommandBefore6(p,cmd);};
onPlayerAttemptChangeBlock=function(p,x,y,z,from,to,...rest){try{lcReadEvents6();}catch(e){lwError('event guard',e);return 'preventChange';}if(lcReserved6(x,y,z))return 'preventChange';return lcChangeBefore6(p,x,y,z,from,to,...rest);};
onPlayerAttemptOpenChest=function(p,x,y,z,...rest){try{lcReadEvents6();}catch(e){lwError('event chest guard',e);return 'preventOpen';}const reserved=lcReserved6(x,y,z);if(reserved){const d=api.getBlockData(x,y,z)?.persisted;if(Date.now()>=reserved.e[6]||d?.lwwEvent6!==reserved.e[0])return 'preventOpen';}return lcOpenBefore6(p,x,y,z,...rest);};
onPlayerLeave=function(p){lcClearHeld6(p);delete GAME6.cool[p];delete GAME6.wards[p];GAME6.drills=GAME6.drills.filter(d=>d.p!==p);return lcLeaveBefore6(p);};
onClose=function(){for(const p of Object.keys(GAME6.held))lcClearHeld6(p);return lcCloseBefore6();};
onPlayerDamagingOtherPlayer=function(a,b,n,item){const out=lcPvpBefore6(a,b,n,item);if(out==='preventDamage')return out;return (GAME6.wards[b]||0)>LW.clock?Math.max(1,Math.floor((typeof out==='number'?out:n)*.5)):out;};
onPlayerDamagingMob=function(a,b,n,item){if(lwTry(()=>api.getMobSetting(b,'ownerDbId'),null))return 'preventDamage';return lcMobBefore6(a,b,n,item);};
onMobDamagingPlayer=function(m,p,n){const meta=String(lwTry(()=>api.getMobSetting(m,'metaInfo'),''));if(meta.startsWith('lww6pet:'))return 'preventDamage';if(meta.startsWith('lww6trial:')){const owner=meta.split(':').slice(2).join(':'),pos=api.getPosition(p);if(owner!==lwDb(p)||!pos||Math.hypot(pos[0],pos[2])<12)return 'preventDamage';return Math.max(0,Math.min(n,api.getHealth(p)-1));}return (GAME6.wards[p]||0)>LW.clock?Math.max(1,Math.floor(n*.5)):undefined;};

const lcLootBefore6=lwLoot;lwLoot=function(x,y,z,b,v){if(v!==6)return lcLootBefore6(x,y,z,b,v);const o=lcOutcome6(x,y,z,b),r=o.rewards[0];return {item:r.item,amount:r.amount,rarity:lwTierStyle6(b).label,color:o.color,title:o.title};};
const lcTargetBefore6=lwCanTarget;lwCanTarget=function(a,b){if(!LW.players[b]&&lwTry(()=>api.getMobSetting(b,'ownerDbId'),null))return false;return lcTargetBefore6(a,b);};

const lcMineBefore6=lwMine;lwMine=function(p,x,y,z,from,to){try{lcReadEvents6();}catch(e){lwError('event mining guard',e);return 'preventChange';}if(lcReserved6(x,y,z))return 'preventChange';return lcMineBefore6(p,x,y,z,from,to);};

const lcUseChecked6=lcUseRelic6;lcUseRelic6=function(p){try{return lcUseChecked6(p);}catch(e){lwError('relic action',e);lwTry(()=>lwSay(p,'Relic action paused safely. /relic retries after its reserved cooldown.'));return !!lcHeldRelic6(p);}};


/* Optional texture-pack presentation. The standalone baseline stays pack-independent.
 * Native texture packs replace asset names globally, not customAttributes.
 * Four alias bases separate kit/relic appearances without changing v6 receipt RNG.
 * Enable in the separate generated Lucky_Web_Pack.js; use it with the matching ZIP. */
const LW_PACK7={enabled:false,kit:{slinger:'Gold Fragment',impact:'Iron Fragment',heal:'Golem Eye'},relic:{architect:'Moonstone'},playerCursor:0,cursor:Object.create(null)};
function lpKitMatch7(q,k){return !!(q&&Object.prototype.hasOwnProperty.call(LW_TOOLS,k)&&q.attributes?.customAttributes?.lwwTool===k&&(q.name===LW_TOOLS[k].base||q.name===(LW_PACK7.kit[k]||LW_TOOLS[k].base)));}
const lpHeldToolBefore7=lwHeldTool,lpTaggedBefore7=lwTaggedSlot,lpKitBefore7=lwEnsureKit,lpRelicBefore7=lcHeldRelic6,lpHeldBefore7=lcHeldTick6;
lwHeldTool=function(p){return lwTry(()=>{const q=api.getItemSlot(p,api.getSelectedInventorySlotI(p)),k=q?.attributes?.customAttributes?.lwwTool;return lpKitMatch7(q,k)?k:null;},null);};
lwTaggedSlot=function(p,i){if(!Number.isInteger(i)||i<0||i>=46)return false;const q=api.getItemSlot(p,i);return lpKitMatch7(q,q?.attributes?.customAttributes?.lwwTool);};
lcHeldRelic6=function(p){return lwTry(()=>{const q=api.getItemSlot(p,api.getSelectedInventorySlotI(p)),r=lcRelic6(q?.attributes?.customAttributes?.lwwRelic);return r&&(q.name===r.base||q.name===LW_PACK7.relic[r.id])?r:null;},null);};
lwEnsureKit=function(p){if(!lwPlayable(p))return;let missing=0;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i);if(q?.name==='Leather'&&q.attributes?.customAttributes?.lwwTool==='climb')api.setItemSlot(p,i,'Air',0);}for(const k of Object.keys(LW_TOOLS)){let found=false;for(let i=0;i<46;i++)if(lpKitMatch7(api.getItemSlot(p,i),k)){found=true;break;}if(found)continue;const t=LW_TOOLS[k],base=LW_PACK7.enabled?(LW_PACK7.kit[k]||t.base):t.base;const got=lwTry(()=>api.giveItem(p,base,1,{customDisplayName:t.name,customDescription:t.desc,customAttributes:{lwwTool:k,...(k==='blade'?{enchantmentTier:'Tier 3',enchantments:{Damage:2,'Attack Speed':1}}:{})}}),0);if(got!==1)missing++;}if(missing)lwSay(p,'Free '+missing+' bag slots, then /kit. Existing items and armour were not replaced.');};
function lpMigrateSlot7(p,i){const q=api.getItemSlot(p,i),a=q?.attributes?.customAttributes;if(!q||!a||lwReceiptHeld(p,i))return false;let next=null;const k=a.lwwTool,r=lcRelic6(a.lwwRelic);if(lpKitMatch7(q,k))next=LW_PACK7.kit[k]||LW_TOOLS[k].base;else if(r&&q.name===r.base)next=LW_PACK7.relic[r.id]||r.base;if(!next||next===q.name)return false;const amount=q.amount==null?1:q.amount;if(!Number.isInteger(amount)||amount<1)return false;lwAssertArg(q.attributes,'pack alias attributes');api.setItemSlot(p,i,next,amount,q.attributes);return true;}
lcHeldTick6=function(){if(!LW_PACK7.enabled)return lpHeldBefore7();for(const p of Object.keys(GAME6.held))lcClearHeld6(p);const players=api.getPlayerIds(),n=players.length,count=Math.min(4,n);for(let j=0;j<count;j++){const p=players[(LW_PACK7.playerCursor+j)%n];if(!lwPlayable(p))continue;const held=api.getSelectedInventorySlotI(p);lwTry(()=>lpMigrateSlot7(p,held));if(LW.frames%4===0){const i=LW_PACK7.cursor[p]||0;LW_PACK7.cursor[p]=(i+1)%46;if(i!==held)lwTry(()=>lpMigrateSlot7(p,i));}}LW_PACK7.playerCursor=n?(LW_PACK7.playerCursor+count)%n:0;};
const lpLeaveBefore7=onPlayerLeave;onPlayerLeave=function(p,...rest){delete LW_PACK7.cursor[p];return lpLeaveBefore7(p,...rest);};


/* Locally preserved web-behaviour baseline. The original inline source is not
 * archived here, so this is not proof of an exact-source match. Projectile/effect
 * meshes only: NO player bone mesh, skin, armour replacement or Wall Climber. */
const WEB8={speed:60,life:2,returnSpeed:240,reelSpeed:15,steer:.14,release:4,minAnchor:2.3,returns:[],splats:[],wings:Object.create(null)};
const webPlayerBefore8=lwSpiderPlayer;
lwSpiderPlayer=function(p){const existed=SP.players[p],s=webPlayerBefore8(p);if(!existed)s.mode='reel';return s;};
function webRestore8(p,a){if(!a?.airBefore)return;for(const k of Object.keys(a.airBefore)){const v=a.airBefore[k];lwTry(()=>v==null?api.setClientOptionToDefault(p,k):api.setClientOption(p,k,v));}delete a.airBefore;}
function webRestoreWings8(p){const w=WEB8.wings[p];if(!w)return;for(const k of Object.keys(w))lwTry(()=>w[k]==null?api.setClientOptionToDefault(p,k):api.setClientOption(p,k,w[k]));delete WEB8.wings[p];}
function webTakeAir8(p,a){webRestoreWings8(p);a.airBefore={};for(const k of ['airAccScale','airFrictionScale','groundFrictionScale','gravityMultiplier']){a.airBefore[k]=lwTry(()=>api.getClientOption(p,k),null);api.setClientOption(p,k,0);}}
lwDetach=function(p,reason){const s=SP.players[p],a=s?.active;if(!a)return;lwDeleteMesh(a.mesh);s.active=null;if(a.kind==='slinger'){webRestore8(p,a);if(reason==='cleanup'&&a.phase==='attached')lwTry(()=>api.setVelocity(p,0,0,0));lwProtect(p);}else if(a.kind==='lasso'&&a.victim)lwTry(()=>api.setVelocity(a.victim,0,0,0));};
lwStartSlinger=function(p,f){const s=lwSpiderPlayer(p);s.active={kind:'slinger',phase:'flight',tip:f.from.slice(),dir:f.dir.slice(),mesh:lwMesh(f.from,'Cobweb',.35,p),age:0};lwSound5(p,'bow',f.from,.23);};
function webAttach8(p,a,hit){const at=api.getPosition(p),chest=lwVAdd(at,[0,1.15,0]),off=lwVSub(hit.anchor,chest);if(lwLen(off)<WEB8.minAnchor){lwDetach(p,'release');return;}a.anchor=hit.anchor;a.cell=hit.cell;a.originDir=lwUnit(off);a.travelDir=a.originDir.slice();a.rope=lwLen(off);a.age=0;a.phase='attached';lwDeleteMesh(a.mesh);a.mesh=lwMesh(a.anchor,'Cobweb',.22,p);webTakeAir8(p,a);lwSay(p,'Web attached · tap to release','#b4efff');lwSwing(p,a,.05);}
lwSwing=function(p,a,dt){const pos=api.getPosition(p);if(!pos){lwDetach(p,'cleanup');return;}const block=lwGet(...a.cell);if(block==null||block==='Air'||block==='Cobweb'){lwDetach(p,'release');return;}if(lwLen(lwVSub(a.anchor,pos))<WEB8.release){lwDetach(p,'pass');return;}const aim=lwUnit(lwVSub(a.anchor,lwVAdd(pos,[0,1.15,0])));if(!a.originDir){a.originDir=aim.slice();a.travelDir=aim.slice();webTakeAir8(p,a);}const alpha=1-Math.pow(1-WEB8.steer,dt/.05);a.travelDir=lwUnit(lwVAdd(lwVMul(a.travelDir,1-alpha),lwVMul(aim,alpha)));if(lwDot(a.travelDir,a.originDir)<.5)a.travelDir=a.originDir.slice();a.age+=dt;lwVelocity(p,lwVMul(a.travelDir,WEB8.reelSpeed));lwProtect(p);lwMoveMesh(a.mesh,a.anchor);};
// For Lasso/drill/dash safety, ignore only cells already overlapped at origin.
lwBodyBlocked=function(from,to){const d=lwLen(lwVSub(to,from)),steps=Math.max(1,Math.ceil(d/.15));if(steps>80)return true;const heights=[.12,.9,1.68,1.84],origin=Object.create(null),seen=Object.create(null);for(const h of heights)for(const x of [-.28,.28])for(const z of [-.28,.28])origin[[Math.floor(from[0]+x),Math.floor(from[1]+h),Math.floor(from[2]+z)]]=true;
 for(let i=1;i<=steps;i++){const at=lwVAdd(from,lwVMul(lwVSub(to,from),i/steps));for(const h of heights)for(const x of [-.28,.28])for(const z of [-.28,.28]){const cell=[Math.floor(at[0]+x),Math.floor(at[1]+h),Math.floor(at[2]+z)],key=cell.join(',');if(origin[key]||seen[key]===false)continue;if(seen[key]===true)return true;const b=lwGet(...cell),solid=b==null||!['Air','Water','Cobweb'].includes(b);seen[key]=solid;if(solid)return true;}}return false;};
function webReturn8(p,a){lwSpiderPlayer(p).active=null;if(WEB8.returns.length>=30)lwDeleteMesh(WEB8.returns.shift().mesh);WEB8.returns.push({p,mesh:a.mesh,tip:a.tip.slice(),age:0});}
const webUseBefore8=lwUse;
lwUse=function(p,k){if(!lwPlayable(p))return;const s=lwSpiderPlayer(p),now=Date.now();if(now-s.using<100)return;if(k==='slinger'){s.using=now;if(s.active){lwDetach(p,'release');return;}const f=lwFace(p);if(f){webRestoreWings8(p);lwStartSlinger(p,f);}return;}
 if(k==='shooter'||k==='impact'){const gap=k==='shooter'?150:400;if(now<(s.cool[k]||0))return;const f=lwFace(p);if(!f)return;if(lwShoot(p,f,k)===false)return;s.using=now;s.cool[k]=now+gap;lwSound5(p,'bow',f.from,.45);return;}return webUseBefore8(p,k);};
lwShoot=function(p,f,kind){const count=kind==='impact'?2:3;if(SP.shots.length+count>36)return;let right=lwUnit([f.dir[2],0,-f.dir[0]]);if(lwLen(right)<.5)right=[1,0,0];if(kind==='shooter'){lwTry(()=>api.applyImpulse(p,-f.dir[0]*7,-f.dir[1]*1.4+1.5,-f.dir[2]*7));lwTry(()=>api.shakePlayerCamera(p,.25,140));}
 for(let i=0;i<count;i++){const off=(i-(count-1)/2)*(kind==='impact'?.075:.09),dir=lwUnit(lwVAdd(f.dir,[right[0]*off,off*(kind==='impact'?.35:.6),right[2]*off]));SP.shots.push({owner:p,tip:f.from.slice(),dir,mesh:lwMesh(f.from,kind==='impact'?'Red Wool':'White Wool',kind==='impact'?.42:.22,null),kind,age:0});}}
lwSplat=function(hit){if(!SP.webLoaded||hit.unloaded||!hit.cell||SP.webs.length>55)return;const base=lwVAdd(hit.cell,hit.normal),a=hit.normal[0]?[0,1,0]:[1,0,0],b=hit.normal[2]?[0,1,0]:[0,0,1],first=[],corners=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const q=lwVAdd(lwVAdd(base,lwVMul(a,i)),lwVMul(b,j));if(lwGet(...q)!=='Air'||SP.webs.some(w=>w.x===q[0]&&w.y===q[1]&&w.z===q[2])||lcReserved6(...q))continue;const w={x:q[0],y:q[1],z:q[2],until:Date.now()+2000};(i&&j?corners:first).push(w);}const all=first.concat(corners);if(!all.length)return;lwSaveWebs(SP.webs.concat(all));WEB8.splats.push({due:Date.now(),cells:first},{due:Date.now()+50,cells:corners});webSplatTick8();};
function webSplatTick8(){let budget=8;for(let i=0;i<WEB8.splats.length&&budget>0;){const wave=WEB8.splats[i];if(wave.due>Date.now()){i++;continue;}while(wave.cells.length&&budget>0&&LW.writes<20&&LW.voxels<640){const w=wave.cells.shift();if(w.until>Date.now()&&lwLoaded(w.x,w.y,w.z)&&api.getBlock(w.x,w.y,w.z)==='Air'){lwWrite([w.x,w.y,w.z],[w.x,w.y,w.z],'Cobweb');LW.writes++;LW.voxels++;budget--;}}if(!wave.cells.length)WEB8.splats.splice(i,1);else i++;}}
lwHeal=function(p){const s=lwSpiderPlayer(p);if(!lwHealAmount(p,20)){lwSay(p,'Webheart is full; no cooldown spent.');return false;}s.heal={left:3,next:Date.now()+1000};webHearts8(p);return true;};
function webWingsTick8(){const ids=api.getPlayerIds();for(const p of ids){const gliding=lwHeldTool(p)==='wings'&&lwTry(()=>api.hasEffect(p,'Gliding'),false)&&!SP.players[p]?.active;if(!gliding){webRestoreWings8(p);continue;}if(!WEB8.wings[p]){const before={speedMultiplier:lwTry(()=>api.getClientOption(p,'speedMultiplier'),null),gravityMultiplier:lwTry(()=>api.getClientOption(p,'gravityMultiplier'),null)};WEB8.wings[p]=before;api.setClientOption(p,'speedMultiplier',(typeof before.speedMultiplier==='number'?before.speedMultiplier:1)*.5);api.setClientOption(p,'gravityMultiplier',(typeof before.gravityMultiplier==='number'?before.gravityMultiplier:1)*2);}lwProtect(p);}for(const p of Object.keys(WEB8.wings))if(!ids.includes(p))webRestoreWings8(p);}
lwSpiderTick=function(dt){if(SP.closed)return;lwLoadWebs();lwTry(()=>lwWebCleanup(false));lwTry(()=>webSplatTick8());
 for(const p of Object.keys(SP.players)){const s=SP.players[p];if(!lwPlayable(p)){lwSpiderCleanup(p);continue;}try{const a=s.active;if(a){if(a.kind==='lasso')lwLassoTick(p,a,dt);else if(a.phase==='attached')lwSwing(p,a,dt);else{a.age+=dt;const reach=WEB8.speed*dt,hit=lwRay(a.tip,a.dir,reach);if(hit&&!hit.unloaded&&hit.dist>0)webAttach8(p,a,hit);else if(hit){webReturn8(p,a);}else{a.tip=lwVAdd(a.tip,lwVMul(a.dir,reach));lwMoveMesh(a.mesh,a.tip);if(a.age>=WEB8.life)webReturn8(p,a);}}}if(s.heal&&Date.now()>=s.heal.next){lwHealAmount(p,5);webHearts8(p);s.heal.left--;s.heal.next+=1000;if(!s.heal.left)s.heal=null;}}catch(e){lwError('v2 web',e);lwSpiderCleanup(p);}}
 for(let i=WEB8.returns.length-1;i>=0;i--){const r=WEB8.returns[i],pos=lwTry(()=>api.getPosition(r.p),null);r.age+=dt;const off=pos?lwVSub(lwVAdd(pos,[0,1.25,0]),r.tip):[0,0,0],d=lwLen(off);if(!pos||d<=WEB8.returnSpeed*dt||r.age>3){lwDeleteMesh(r.mesh);WEB8.returns.splice(i,1);}else{r.tip=lwVAdd(r.tip,lwVMul(off,WEB8.returnSpeed*dt/d));lwMoveMesh(r.mesh,r.tip);}}
 for(let i=SP.shots.length-1;i>=0;i--){const o=SP.shots[i];try{const reach=(o.kind==='impact'?160:180)*dt,hit=lwRay(o.tip,o.dir,reach);let done=!!hit;o.age+=dt;if(!lwPlayable(o.owner))done=true;else if(o.kind==='impact'){const target=lwTargetAlong(o.owner,{from:o.tip,dir:o.dir},hit?hit.dist:reach,.95,false);if(target){if(lwDamage(o.owner,target.id,10,'Impact Web',o.dir))lwTry(()=>api.playParticleEffect({presetId:'aura',pos1:target.at,pos2:target.at}));done=true;}}else if(hit&&!hit.unloaded)lwSplat(hit);if(done||o.age>=(o.kind==='impact'?.6:.5)){lwDeleteMesh(o.mesh);SP.shots.splice(i,1);}else{o.tip=lwVAdd(o.tip,lwVMul(o.dir,reach));lwMoveMesh(o.mesh,o.tip);}}catch(e){lwDeleteMesh(o.mesh);SP.shots.splice(i,1);lwError('v2 shot',e);}}
 for(const id of Object.keys(SP.restore)){const o=SP.restore[id];if(!lwCanTarget(o.source,id)){delete SP.restore[id];continue;}if(Date.now()>=o.next){lwDamage(o.source,id,1,'lwwPoison',[0,0,0]);o.left--;o.next+=1000;if(!o.left)delete SP.restore[id];}}lwTry(()=>webWingsTick8());};
const webCleanupBefore8=lwSpiderCleanup;lwSpiderCleanup=function(p){const s=SP.players[p];if(s?.heal?.mesh)lwDeleteMesh(s.heal.mesh);webRestoreWings8(p);for(let i=WEB8.returns.length-1;i>=0;i--)if(WEB8.returns[i].p===p){lwDeleteMesh(WEB8.returns[i].mesh);WEB8.returns.splice(i,1);}return webCleanupBefore8(p);};
const webCloseBefore8=lwSpiderClose;lwSpiderClose=function(){for(const p of Object.keys(SP.players))lwSpiderCleanup(p);for(const p of Object.keys(WEB8.wings))webRestoreWings8(p);WEB8.splats=[];return webCloseBefore8();};
lwSpiderStatus=function(p){const a=SP.players[p]?.active;return a?(a.kind==='lasso'?'LASSO · USE releases':a.phase==='attached'?'WEB PULL · 15 blocks/s · USE releases':'WEB IN FLIGHT'):'Web ready · tap to fire';};
LW_TOOLS.slinger.desc='Visible web flight, smooth 15-block/s pull; release within four blocks, keeping momentum. Tap to release.';
LW_TOOLS.shooter.desc='Three spread pellets, original recoil, two-wave temporary cobweb splatter (2s).';
LW_TOOLS.wings.desc='Native Wood Hang Glider. Speed/gravity adjustment applies only while actually Gliding (engine permitting).';
// Original 3-tick lasso flight, 22-block/s cap and 2.7-block stop distance.
lwLasso=function(p,f){let target=null;for(const id of api.getPlayerIds()){if(id===p||!lwCanFight(p,id))continue;const pos=api.getPosition(id);if(!pos)continue;const chest=lwVAdd(pos,[0,1,0]),v=lwVSub(chest,f.from),t=lwDot(v,f.dir);if(t<2||t>32||target&&t>=target.t||lwLen(lwVSub(v,lwVMul(f.dir,t)))>1.5)continue;const wall=lwRay(f.from,lwUnit(v),Math.max(0,lwLen(v)-.55));if(wall)continue;target={id,t,chest};}if(!target){lwSay(p,'Aim at a visible player with mutual /pvp on, outside spawn.');return;}lwSpiderPlayer(p).active={kind:'lasso',phase:'flight',victim:target.id,mesh:lwMesh(f.from,'Cobweb',.3,p),from:f.from.slice(),to:target.chest,flight:0,age:0,check:0};};
lwLassoTick=function(p,a,dt){if(!lwCanFight(p,a.victim)){lwDetach(p,'release');return;}if(a.phase==='flight'){a.flight+=dt;const u=Math.min(1,a.flight/.15);lwMoveMesh(a.mesh,lwVAdd(a.from,lwVMul(lwVSub(a.to,a.from),u)));if(u<1)return;lwDetach(a.victim,'cleanup');webRestoreWings8(a.victim);a.phase='attached';}const owner=api.getPosition(p),target=api.getPosition(a.victim);if(!owner||!target){lwDetach(p,'release');return;}const from=lwVAdd(target,[0,1,0]),end=lwVAdd(owner,[0,1,0]),diff=lwVSub(end,from),d=lwLen(diff),u=lwUnit(diff);a.age+=dt;a.check+=dt;lwMoveMesh(a.mesh,from);if(d<=2.7||d>36||a.age>2.4){lwDetach(p,'release');return;}if(a.check>=.15){a.check=0;if(lwRay(end,lwUnit(lwVSub(from,end)),Math.max(0,d-.6))){lwDetach(p,'blocked');return;}}const speed=Math.min(22,Math.max(4,(d-2.7)*6)),v=lwVMul(u,speed);if(lwBodyBlocked(target,lwVAdd(target,lwVMul(v,dt)))){lwDetach(p,'blocked');return;}lwVelocity(a.victim,v);lwProtect(a.victim);};

function webHearts8(p){const at=api.getPosition(p);lwTry(()=>api.playParticleEffect({texture:'heart',pos1:at,pos2:lwVAdd(at,[0,1.5,0]),dir1:[-.2,1,-.2],dir2:[.2,1,.2],minLifeTime:.6,maxLifeTime:1.2,minEmitPower:.5,maxEmitPower:1,minSize:.16,maxSize:.25,manualEmitCount:8,gravity:[0,.1,0],colorGradients:[{timeFraction:0,minColor:[255,120,150,1],maxColor:[255,200,215,1]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}],blendMode:1}));}


/* Revision 8 live fixes: visible pickup rewards, no idle inventory drip,
 * explicit legacy recovery, no player equipment meshes, teal daylight/snow. */
const FIX8={drops:Object.create(null),picking:Object.create(null),clean:Object.create(null),cleared:Object.create(null),notice:Object.create(null)};
function g8Notice(p,text){if(!FIX8.notice[p]||LW.clock-FIX8.notice[p]>1500){lwSay(p,text,'#c9eff0');FIX8.notice[p]=LW.clock||1;}}
function g8CanOpen(p,x,y,z,b){const s=LW.players[p];if(LC8.rollVersion!==8)return true;const o=lcOutcome8(x,y,z,b);let free=0;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i);if(!q||q.name==='Air')free++;}if(free<o.rewards.length){g8Notice(p,'Bag space needed: '+o.rewards.length+' free slot'+(o.rewards.length===1?'':'s')+' for this opening. The block was not spent.');return false;}if(s.data.mail.filter(t=>t.v===8).length>=8){g8Notice(p,'You have uncollected Lucky drops. Walk over them, or /claim.');return false;}return true;}
function g8RemoveMarkers(p,token){for(const id of Object.keys(FIX8.drops)){const d=FIX8.drops[id];if(d.p===p&&(!token||d.token===token)){lwTry(()=>api.deleteItemDrop(id));delete FIX8.drops[id];}}}
function g8Drop(p,t,near){if(FIX8.drops&&Object.values(FIX8.drops).some(d=>d.p===p&&d.token===t.token))return true;if(Object.keys(FIX8.drops).length>=96)return false;const o=lcSpec8(t),at=near?lwVAdd(api.getPosition(p),[0,.6,0]):[t.x+.5,t.y+1.1,t.z+.5];if(!o.rewards.length||!lwLoaded(...at.map(Math.floor)))return false;const first=o.rewards[t.g||0]||o.rewards[0],id=lwTry(()=>api.createItemDrop(...at,first.item,0,false,{customDisplayName:o.title+' · collect '+o.rewards.map(r=>r.amount+' '+(lcRelic6(r.relic)?.name||r.item)).join(' / '),customDescription:'Your Lucky opening. Walk over it to collect; /claim recovers saved loot.'},60000,null,{doPhysics:false,size:.6}),null);if(!id)return false;FIX8.drops[id]={p,token:t.token,expires:Date.now()+60000};for(const other of api.getPlayerIds())if(other!==p)lwTry(()=>api.setCantPickUpItem(other,id));return true;}
function g8Opening8(o){const s=LW.players[o.p];if(!s||s.blocked)return;const token=lwCoords(o.x,o.z).join(',')+':'+lwLocal(o.x,o.y,o.z),t=s.data.mail.find(t=>t.token===token);if(!t||t.v!==8)return;const spec=lcSpec8(t);if(!t.h){const pet=['pet','petden'].includes(spec.event);if(!pet){const d=JSON.parse(JSON.stringify(s.data));d.mail.find(q=>q.token===token).h=1;lwSavePlayer(o.p,d);}const done=lcActivate6(o.p,t,spec);if(pet&&done){const d=JSON.parse(JSON.stringify(s.data));d.mail.find(q=>q.token===token).h=1;lwSavePlayer(o.p,d);}}
 if(!g8Drop(o.p,t,false))lwSay(o.p,'Opening saved · /claim collects it when you have bag space.');else lwSay(o.p,spec.title+' · pick up '+spec.rewards.map(r=>r.amount+' '+(lcRelic6(r.relic)?.name||r.item)).join(' / '),spec.color);}
const g8ClaimBefore=lwClaim;
lwClaim=function(p,quiet){if(quiet&&!FIX8.picking[p])return;const s=LW.players[p];if(!s||s.blocked)return;const before=new Set(s.data.mail.map(t=>t.token)),modern=s.data.mail[0]?.v===8;g8ClaimBefore(p,quiet);for(const token of before)if(!s.data.mail.some(t=>t.token===token))g8RemoveMarkers(p,token);if(modern)g8CleanReceipt8(p);};
function g8CleanReceipt8(p){const s=LW.players[p];if(!s||s.blocked)return;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q?.attributes?.customAttributes;if(!a?.lwwReceipt||!String(a.lwwReceipt).startsWith(lwSeed+':')||s.data.mail.some(t=>lwSeed+':'+t.token===a.lwwReceipt))continue;const attrs=JSON.parse(JSON.stringify(q.attributes));delete attrs.customAttributes.lwwReceipt;delete attrs.customAttributes.lwwPart;if(!a.lwwRelic){delete attrs.customDisplayName;delete attrs.customDescription;}if(!Object.keys(attrs.customAttributes).length)delete attrs.customAttributes;lwTry(()=>api.setItemSlot(p,i,q.name,q.amount==null?1:q.amount,attrs));}}
const g8PickedBefore=typeof onPlayerPickedUpItem==='function'?onPlayerPickedUpItem:null;
onPlayerPickedUpItem=function(p,name,amount,id){const d=FIX8.drops[id];if(!d)return g8PickedBefore?.(p,name,amount,id);delete FIX8.drops[id];if(d.p!==p||amount!==0)return;const s=LW.players[p];if(!s||s.blocked||!s.data.mail.some(t=>t.token===d.token))return;try{const i=s.data.mail.findIndex(t=>t.token===d.token);if(i>0){const data=JSON.parse(JSON.stringify(s.data));data.mail.unshift(data.mail.splice(i,1)[0]);lwSavePlayer(p,data);}FIX8.picking[p]=true;lwClaim(p,true);if(s.data.mail.some(t=>t.token===d.token))lwSay(p,'Loot saved · free bag space, then /claim. It will not trickle into your inventory later.');}catch(e){lwError('Lucky pickup',e);}finally{delete FIX8.picking[p];}};
function g8Tick(){let expired=0;for(const id of Object.keys(FIX8.drops))if(Date.now()>FIX8.drops[id].expires&&expired++<4){lwTry(()=>api.deleteItemDrop(id));delete FIX8.drops[id];}}
const g8GameplayBefore=lcGameplayTick6;lcGameplayTick6=function(){g8GameplayBefore();g8Tick();};
// No custom player appearance in either standalone build. Pack GLBs are item assets.
lcHeldTick6=function(){for(const p of Object.keys(GAME6.held))lcClearHeld6(p);if(LW_PACK7.enabled){const ids=api.getPlayerIds(),n=ids.length,count=Math.min(4,n);for(let j=0;j<count;j++){const p=ids[(LW_PACK7.playerCursor+j)%n];if(!lwPlayable(p))continue;const selected=api.getSelectedInventorySlotI(p);lwTry(()=>lpMigrateSlot7(p,selected));if(LW.frames%4===0){const i=LW_PACK7.cursor[p]||0;LW_PACK7.cursor[p]=(i+1)%46;if(i!==selected)lwTry(()=>lpMigrateSlot7(p,i));}}LW_PACK7.playerCursor=n?(LW_PACK7.playerCursor+count)%n:0;}};
// Recognize and migrate genuine v2-tagged tools. Ordinary items stay untouched.
const g8KitBefore=lwEnsureKit;
lwEnsureKit=function(p){if(!lwPlayable(p))return;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q?.attributes,k0=a?.customAttributes?.webTool,k=k0==='damageWeb'?'impact':k0;if(k==='climb'&&q.name==='Leather'){api.setItemSlot(p,i,'Air',0);continue;}if(!k||!LW_TOOLS[k]||q.name!==LW_TOOLS[k].base||a.customDisplayName!==LW_TOOLS[k].name)continue;const attrs=JSON.parse(JSON.stringify(a));attrs.customAttributes.lwwTool=k;api.setItemSlot(p,i,q.name,q.amount==null?1:q.amount,attrs);}return g8KitBefore(p);};
const g8JoinBefore=onPlayerJoin;onPlayerJoin=function(p,...rest){const out=g8JoinBefore(p,...rest);lwTry(()=>api.updateEntityNodeMeshAttachment(p,'ArmRightMesh',null));for(const id of Object.keys(FIX8.drops))if(FIX8.drops[id].p!==p)lwTry(()=>api.setCantPickUpItem(p,id));const s=LW.players[p];if(s&&!s.blocked&&s.data.mail.length)lwSay(p,s.data.mail.length+' saved opening(s) waiting from before. Nothing is auto-claimed. /loot shows the count; /claim collects one.');return out;};
const g8LeaveBefore=onPlayerLeave;onPlayerLeave=function(p,...rest){g8RemoveMarkers(p);delete FIX8.picking[p];delete FIX8.notice[p];return g8LeaveBefore(p,...rest);};
const g8CloseBefore=onClose;onClose=function(...rest){for(const id of Object.keys(FIX8.drops))lwTry(()=>api.deleteItemDrop(id));FIX8.drops=Object.create(null);return g8CloseBefore(...rest);};
const g8CommandBefore=playerCommand;playerCommand=function(p,cmd){const a=String(cmd).replace(/^\//,'').trim().split(/\s+/),s=LW.players[p];if(a[0]==='webmode'){lwSpiderPlayer(p).mode='reel';lwSay(p,'Smooth web pull is active: 15 blocks/s; tap to release. No swing-controller override.');return true;}if(a[0]==='luckypool'){const b=Number(a[1]||0);if(Number.isInteger(b)&&b>=0&&b<25){const f=lwArtFamily5(b);lwSay(p,LW_LUCKY[b]+' · '+(f.id==='fortune'?'weapons, tools, armour, real potions, food, traversal and occasional treasure':f.id+' themed native items and events')+' · no guaranteed diamond side-pay.');}return true;}
 if(a[0]==='loot'&&s&&!s.blocked){const n=g8Remaining8(p);lwSay(p,'Blocks opened: '+n.opened+' · uncollected openings: '+n.openings+' · remaining item stacks: '+n.stacks+' ('+n.units+' item units).');lwSay(p,'Only pickup or /claim delivers saved items. /loot nearby brings up to four saved drop markers here.');if(a[1]==='nearby')for(const t of s.data.mail.filter(t=>t.v===8).slice(0,4))g8Drop(p,t,true);return true;}
 if(a[0]==='claim'&&a[1]==='all'&&s&&!s.blocked){let done=0;for(let i=0;i<4&&s.data.mail.length;i++){const n=s.data.mail.length;lwClaim(p,false);if(s.data.mail.length>=n)break;done++;}lwSay(p,'Collected '+done+' opening(s); '+s.data.mail.length+' remain saved. No background auto-claim.');return true;}return g8CommandBefore(p,cmd);};
// First-open chest upgrade only if the entire old seeded contents is untouched.
const g8OldChestItems=lwChestItems5,g8ChestInitBefore=lwChestInit5;
lwChestItems5=function(q){return lcChest8(q.x,q.y,q.z,q.b,true).rewards.map(r=>({name:r.item,amount:r.amount,...(r.enchant?{attributes:{customAttributes:{enchantmentTier:r.enchant.tier,enchantments:{[r.enchant.name]:r.enchant.level}}}}:{})}));};
lwChestData5=function(q){const items=lwChestItems5(q),theme=lcChest8(q.x,q.y,q.z,q.b,true).theme;let data={persisted:{lwwLoot5:5,lwwLoot8:8,lwwTheme8:theme,chestStr:JSON.stringify(items)}};while(lwArgSize(data)>740&&items.length>3){items.pop();data.persisted.chestStr=JSON.stringify(items);}if(lwArgSize(data)>740){for(const q of items)delete q.attributes;data.persisted.chestStr=JSON.stringify(items);}return data;};
function g8UpgradeChest(q){const d=api.getBlockData(q.x,q.y,q.z)?.persisted;if(!d||d.lwwLoot5!==5||d.lwwLoot8===8||d.lwwEvent6||d.chestStr!==JSON.stringify(g8OldChestItems(q)))return;const data=lwChestData5(q);api.setBlockData(q.x,q.y,q.z,{persisted:Object.assign({},d,data.persisted)});}
lwChestInit5=function(q){const ok=g8ChestInitBefore(q);if(ok)g8UpgradeChest(q);return ok;};
lcBonus6=function(x,y,z,b){return lcChest8(x,y,z,b,false).rewards;};
const g8OpenChestBefore=onPlayerAttemptOpenChest;onPlayerAttemptOpenChest=function(p,x,y,z,...rest){const prior=g8OpenChestBefore(p,x,y,z,...rest);if(prior)return prior;try{const sites=lwFixedChests5().concat(lwFeatures4(x,z).map(lwStructureChest5)),q=sites.find(q=>q.x===x&&q.y===y&&q.z===z);if(q)g8UpgradeChest(q);}catch(e){lwError('chest loot upgrade',e);return 'preventOpen';}};

function g8Remaining8(p){const s=LW.players[p],held=Object.create(null);for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q?.attributes?.customAttributes;if(a?.lwwReceipt){const key=a.lwwReceipt+'|'+(Number.isInteger(a.lwwPart)?a.lwwPart:'legacy')+'|'+q.name;held[key]=(held[key]||0)+(Number(q.amount)||1);}}let stacks=0,units=0;for(const t of s.data.mail){const modern=t.v===6||t.v===8,rs=modern?lcSpec8(t).rewards:[lwLoot(t.x,t.y,t.z,t.b,t.v||1)];for(let j=modern?t.g||0:0;j<rs.length;j++){const r=rs[j],key=lwSeed+':'+t.token+'|'+(modern?j:'legacy')+'|'+r.item,n=Math.max(0,r.amount-(held[key]||0));if(n){stacks++;units+=n;}}}return {opened:s.data.mined,openings:s.data.mail.length,stacks,units};}

function g8Condensed8(p,t,o){const f=o.family;let name='';if(f==='armour'){GAME6.wards[p]=LW.clock+5000;name='5s ward';}else if(f==='food'){lwHealAmount(p,12);name='restorative pulse';}else if(f==='tools'||f==='building'){lcEffect6(p,'Haste',7000,1);name='7s Haste';}else{const effect=['Speed','Haste','Jump Boost'][Math.floor(lwHash(t.x,t.y,t.z,8281)*3)];lcEffect6(p,effect,6000,1);name='6s '+effect;}lcTimed6(p,t,o,'shower');lwSay(p,'Pocket event · '+name+' (nearby scene space is busy).',o.color);}


/* Bounded authorised nearby landscape makeover. Never resets save/mined journals. */
const LIVE9={loaded:false,cursor:0,runs:null,index:0,wait:0,done:false};
function natCoord9(n){if(n<441)return [n%21-10,7+Math.floor(n/21)];n-=441;return [16+Math.floor(n/32),-19+n%32];}
const NAT9_PRIORITY=441+27*32,NAT9_TOTAL=NAT9_PRIORITY+169*169;
function natUpgradeCoord9(n){if(n<NAT9_PRIORITY)return natCoord9(n);n-=NAT9_PRIORITY;return lwMakeCoord4(n);}
function natUpgradeRuns9(x,z,e){const out=[],c=natColumn9(x,z),f=lwFeatures4(x,z);let last=null,start=15;for(let y=15;y<=120;y++){let b=null;if(y<120){const native=api.getBlock(x,y,z);if(native==null||native==='Unloaded')throw Error('Nature column unloaded');if(native==='Air'||native==='Water'||LW_LUCKY.includes(native)){b=natVoxel9(x,y,z,c,f);if(e&&lwBit(e.data.bits,lwLocal(x,y,z)))b=-1;if(native===natMaterial9(b))b=null;}}if(b!==last){if(last!==null)out.push({x,z,y:start,end:y-1,b:last});last=b;start=y;}}return out;}
function natUpgradeTick9(){if(!NAT9.enabled||!LW.ready||!api.getPlayerIds().length||LW.writes>12||LW.voxels>400||LIVE9.done||LW.frames<LIVE9.wait)return;const s=LIVE9;if(!s.loaded){const raw=lwLobbyRead('lww_nature9');s.cursor=raw==null?0:JSON.parse(raw);if(!Number.isInteger(s.cursor)||s.cursor<0||s.cursor>NAT9_TOTAL)throw Error('Bad nature progress; original retained');s.loaded=true;}let scanned=0,columns=0,writes=0,cells=0;while(s.cursor<NAT9_TOTAL&&scanned++<80&&columns<2&&writes<5){const [x,z]=natUpgradeCoord9(s.cursor);if(!natLocal9(x,z)||s.cursor>=NAT9_PRIORITY&&(Math.abs(x)<=10&&z>=7&&z<=27||x>=16&&x<=42&&z>=-19&&z<=12)){s.cursor++;continue;}if(!lwLoaded(x,40,z)||!lwLoaded(x,119,z)){s.wait=LW.frames+10;return;}if(!s.runs){const e=lwReadChunk(...lwCoords(x,z));if(e.data.c<64||!e.checked){lwEnqueue(e.data.cx,e.data.cz,-95);s.wait=LW.frames+10;return;}s.runs=natUpgradeRuns9(x,z,e);s.index=0;columns++;}const q=s.runs[s.index];if(q){const n=q.end-q.y+1;if(n+cells>180||LW.voxels+n>640)return;if(api.getPlayerIds().some(p=>{const a=api.getPosition(p);return a&&Math.abs(a[0]-x)<.95&&Math.abs(a[2]-z)<.95&&a[1]<q.end+1&&a[1]+2>q.y;})){s.wait=LW.frames+5;return;}lwWrite([x,q.y,z],[x,q.end,z],natMaterial9(q.b));LW.writes++;LW.voxels+=n;writes++;cells+=n;s.index++;continue;}lwLobbyWrite('lww_nature9',String(s.cursor+1));s.runs=null;s.cursor++;}if(s.cursor>=NAT9_TOTAL){lwLobbyWrite('lww_nature9',String(NAT9_TOTAL));s.done=true;}}
const natRetroBefore9=lwRetroTick5;lwRetroTick5=function(){if(!NAT9.enabled)return natRetroBefore9();EXP5.retro.done=true;MAKE4.superseded=true;return natUpgradeTick9();};
const natSafeSpawnBefore9=lwSafeSpawn;lwSafeSpawn=function(p){const ok=natSafeSpawnBefore9(p);if(ok&&NAT9.enabled)lwTry(()=>api.setCameraDirection(p,[0,.06,1]));return ok;};
const natMineBefore9=onPlayerAttemptChangeBlock;onPlayerAttemptChangeBlock=function(p,x,y,z,from,to){if(NAT9.enabled&&Math.abs(x)<=10&&z>=7&&z<=18&&y>=48&&y<=54)return 'preventChange';return natMineBefore9(p,x,y,z,from,to);};
const natWorldChangeBefore9=onWorldAttemptChangeBlock;onWorldAttemptChangeBlock=function(x,y,z,from,to,db){if(NAT9.enabled&&!LW.writeDepth&&(from==='Water'||to==='Water')&&y>=15&&y<=39&&natWater9(x,z))return 'preventChange';return natWorldChangeBefore9(x,y,z,from,to,db);};
const natMenuBefore9=lwMenu;lwMenu=function(p){if(!NAT9.enabled)return natMenuBefore9(p);lwSay(p,'LUCKY WORLD · native-style Lucky terrain, real water, walk-in caverns and ravines.');lwSay(p,'The ALL-TIME PLAYTIME podium is directly ahead at spawn. /top · /playtime · /nature status');lwSay(p,'Mine Lucky blocks, collect pickups; /loot · /claim · /kit · /tools · /spawn · /weather on|off. No attached equipment meshes or Wall Climber.');};
const natCommandBefore9=playerCommand;playerCommand=function(p,cmd){const a=String(cmd).replace(/^\//,'').trim().split(/\s+/);if(a[0]==='nature'){lwSay(p,'Nearby nature makeover: '+Math.floor(LIVE9.cursor/NAT9_TOTAL*100)+'% scanned'+(LIVE9.done?' · complete':' · progresses while loaded')+'. Area x -60..84, z -52..56. Saves outside that area are not remade.');return true;}return natCommandBefore9(p,cmd);};
const natFixedChestsBefore9=lwFixedChests5;lwFixedChests5=function(){const a=natFixedChestsBefore9();return NAT9.enabled?[{x:67,y:24,z:-6,b:6},...a.slice(1)]:a;};


/* All-time connected playtime in THIS saved Lucky world, not Bloxd account-wide.
 * Monotonic totals + bounded top-three archive keep offline winners, no fake scores.
 * Native Person meshes are stationary podium statues, NEVER player attachments. */
const HON9={enabled:globalThis.LWW_HONOUR9!==false,loaded:false,top:[],players:Object.create(null),statues:[],header:null,stamp:'',clock:0,retry:0,nextDraw:0,parts:['skin','hat','head','eyebrows','eyes','back','body','legs','shoes']};
function honSkin9(p){const out={};for(const part of HON9.parts){const v=lwTry(()=>api.getPlayerCosmetic(p,part),null);if(typeof v==='string'&&v.length>0&&v.length<=80)out[part]=v;}return out;}
function honValid9(q){return q&&typeof q.id==='string'&&q.id.length<=160&&typeof q.name==='string'&&q.name.length<=40&&Number.isSafeInteger(q.ms)&&q.ms>=0&&q.skin&&typeof q.skin==='object'&&!Array.isArray(q.skin)&&Object.keys(q.skin).every(k=>HON9.parts.includes(k)&&typeof q.skin[k]==='string'&&q.skin[k].length<=80);}
function honLoad9(){if(HON9.loaded)return;const raw=lwLobbyRead('lww_honour9');const a=raw==null?[]:JSON.parse(raw);if(!Array.isArray(a)||a.length>3||!a.every(honValid9)||new Set(a.map(q=>q.id)).size!==a.length)throw Error('Invalid playtime podium save; original retained');HON9.top=a;HON9.loaded=true;}
function honLoadPlayer9(p){if(HON9.players[p])return HON9.players[p];honLoad9();const id=lwDb(p),raw=lwPlayerRead(p,'lww_time9'),d=raw==null?{v:1,ms:0}:JSON.parse(raw);if(d.v!==1||!Number.isSafeInteger(d.ms)||d.ms<0)throw Error('Invalid playtime save; original retained');const archived=HON9.top.find(q=>q.id===id),skin=honSkin9(p),q={id,name:String(api.getEntityName(p)||'Player').slice(0,40),ms:Math.max(d.ms,archived?.ms||0),skin:Object.keys(skin).length?skin:archived?.skin||{},dirty:false,savedAt:HON9.clock};HON9.players[p]=q;return q;}
function honCandidates9(){const map=Object.create(null);for(const q of HON9.top.concat(Object.values(HON9.players))){const old=map[q.id];if(!old||q.ms>=old.ms)map[q.id]={id:q.id,name:q.name,ms:q.ms,skin:q.skin};}return Object.values(map).sort((a,b)=>b.ms-a.ms||a.id.localeCompare(b.id)).slice(0,3);}
function honFlush9(p){const q=HON9.players[p];if(!q)return;if(api.getPlayerIds().includes(p)){const skin=honSkin9(p);if(Object.keys(skin).length)q.skin=skin;q.name=String(api.getEntityName(p)||q.name).slice(0,40);}if(q.dirty){lwPlayerWrite(p,'lww_time9',JSON.stringify({v:1,ms:q.ms}));q.dirty=false;q.savedAt=HON9.clock;}const top=honCandidates9();lwLobbyWrite('lww_honour9',JSON.stringify(top));HON9.top=top;}
function honTime9(ms){const m=Math.floor(ms/60000),h=Math.floor(m/60);return h+'h '+String(m%60).padStart(2,'0')+'m';}
function honName9(id,title,subtitle,color){return lwTry(()=>{api.setTargetedPlayerSettingForEveryone(id,'nameTagInfo',{content:[{str:title,style:{color:color||'#fff4cf',fontWeight:'bold'}}],subtitle:[{str:subtitle,style:{color:'#d4f3ed'}}],backgroundColor:'#173c44',subtitleBackgroundColor:'#123038',minLighting:1},true);return true;},false);}

function honClear9(){for(const id of HON9.statues)lwDeleteMesh(id);HON9.statues=[];if(HON9.header)lwDeleteMesh(HON9.header);HON9.header=null;HON9.stamp='';}
function honDraw9(){const top=honCandidates9(),stamp=JSON.stringify(top.map(q=>[q.id,q.name,Math.floor(q.ms/60000),q.skin]));if(stamp===HON9.stamp&&HON9.header)return;honClear9();let complete=true;const header=lwTry(()=>api.attemptCreateMeshEntity('Box',{width:.06,height:.06,depth:.06,diffuseColor:[96,185,185],hideDist:55},'ALL-TIME PLAYTIME'),null);if(header){HON9.header=header;SP.meshes[header]=true;api.setPosition(header,0,55.3,14.5);honName9(header,'ALL-TIME PLAYTIME','THIS LUCKY WORLD · TOP 3','#ffdf84');}else complete=false;
 const podium=[{x:0,y:52,rank:0},{x:-5,y:51,rank:1},{x:5,y:50,rank:2}];for(const a of podium){const q=top[a.rank],name=q?'#'+(a.rank+1)+'  '+q.name:'#'+(a.rank+1)+'  Unclaimed',opts={size:1,pose:'standing',textures:q?.skin||{},hideDist:55};if(lwArgSize(opts)>740){complete=false;continue;}const id=lwTry(()=>api.attemptCreateMeshEntity('Person',opts,name),null);if(!id){complete=false;continue;}HON9.statues.push(id);SP.meshes[id]=true;api.setPosition(id,a.x+.5,a.y,13.5);lwTry(()=>api.setTargetedPlayerSettingForEveryone(id,'lockHeadToBody',true,true));lwTry(()=>api.setEntityRotation(id,0,Math.PI,0));honName9(id,name,q?honTime9(q.ms)+' played':'Play to take this place',a.rank===0?'#ffe18a':a.rank===1?'#e3f1f4':'#e7b18b');}HON9.stamp=complete?stamp:'';}
function honTick9(ms){if(!HON9.enabled||!LW.ready||Date.now()<HON9.retry)return;HON9.clock+=lwClamp(Number(ms)||50,1,1000);try{honLoad9();for(const p of api.getPlayerIds().slice(0,32)){if(!LW.players[p]||LW.players[p].blocked)continue;const q=honLoadPlayer9(p);q.ms+=Math.round(lwClamp(Number(ms)||50,1,1000));q.dirty=true;if(HON9.clock-q.savedAt>=30000)honFlush9(p);}if(HON9.clock>=HON9.nextDraw&&api.getPlayerIds().some(p=>{const a=api.getPosition(p);return a&&Math.hypot(a[0],a[2])<60;})){HON9.nextDraw=HON9.clock+10000;honDraw9();}}catch(e){HON9.retry=Date.now()+5000;lwError('playtime podium',e);}}
const honTickBefore9=tick;tick=function(ms){honTickBefore9(ms);honTick9(ms);};
const honJoinBefore9=onPlayerJoin;onPlayerJoin=function(p,...a){const v=honJoinBefore9(p,...a);if(HON9.enabled&&LW.ready)lwTry(()=>{honLoadPlayer9(p);HON9.nextDraw=0;});return v;};
const honLeaveBefore9=onPlayerLeave;onPlayerLeave=function(p,...a){if(HON9.enabled)try{honFlush9(p);}catch(e){lwError('playtime leave save',e);}delete HON9.players[p];return honLeaveBefore9(p,...a);};
const honCloseBefore9=onClose;onClose=function(...a){if(HON9.enabled)for(const p of Object.keys(HON9.players))lwTry(()=>honFlush9(p));honClear9();return honCloseBefore9(...a);};
const honCommandBefore9=playerCommand;playerCommand=function(p,cmd){const c=String(cmd).replace(/^\//,'').trim().split(/\s+/)[0].toLowerCase();if(c==='top'||c==='playtime'){try{honLoad9();const q=honLoadPlayer9(p);lwSay(p,'ALL-TIME PLAYTIME · this saved Lucky world (tracking starts with this build)');if(c==='playtime')lwSay(p,'Your time: '+honTime9(q.ms));for(const [i,t]of honCandidates9().entries())lwSay(p,'#'+(i+1)+' '+t.name+' · '+honTime9(t.ms));}catch(e){lwSay(p,'Playtime storage is retrying; existing scores were not reset.');}return true;}return honCommandBefore9(p,cmd);};


/* Automatic, receipt-protected delivery. Full inventories use an aggregated
 * persistent satchel. Per-frame work is scheduled; opening count has no cap. */
const REW12={bags:Object.create(null),retry:Object.create(null),cursor:0,transferCursor:0,notices:Object.create(null)};
function rwLoad12(p){if(REW12.bags[p])return REW12.bags[p];const raw=lwPlayerRead(p,'lww_satchel12'),q=raw==null?{v:1,rows:[],acks:[],serial:0,flight:null}:JSON.parse(raw);if(q.v!==1||!Array.isArray(q.rows)||!Array.isArray(q.acks)||!Number.isSafeInteger(q.serial)||q.serial<0||q.rows.some(r=>!Array.isArray(r)||typeof r[0]!=='string'||!Number.isSafeInteger(r[1])||r[1]<1||typeof r[2]!=='string')||q.acks.some(a=>typeof a!=='string')||q.flight&&(!Number.isSafeInteger(q.flight.n)||q.flight.n<1||typeof q.flight.root!=='string'||typeof q.flight.key!=='string'))throw Error('Invalid satchel save; original retained');return REW12.bags[p]=q;}
function rwSave12(p,q){lwPlayerWrite(p,'lww_satchel12',JSON.stringify(q));REW12.bags[p]=q;}
function rwAttrs12(r){const relic=lcRelic6(r.relic),attrs={};if(relic){attrs.customDisplayName=relic.name;attrs.customDescription=relic.description;attrs.customAttributes={lwwRelic:relic.id};}if(r.enchant){attrs.customAttributes=Object.assign({},attrs.customAttributes,{enchantmentTier:r.enchant.tier,enchantments:{[r.enchant.name]:r.enchant.level}});}return attrs;}
function rwSpec12(t){if(t.v===6||t.v===8)return lcSpec8(t);const r=lwLoot(t.x,t.y,t.z,t.b,t.v||1);return {title:r.item,color:r.color,event:'none',rewards:[r]};}
function rwCount12(p,root,part,item){let n=0;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q?.attributes?.customAttributes;if(q?.name===item&&a?.lwwReceipt===root&&(part==null||a.lwwPart===part))n+=Number(q.amount)||1;}return n;}
function rwClean12(p,root){for(let i=0;i<46;i++){const q=api.getItemSlot(p,i);if(q?.attributes?.customAttributes?.lwwReceipt!==root)continue;const a=JSON.parse(JSON.stringify(q.attributes));delete a.customAttributes.lwwReceipt;delete a.customAttributes.lwwPart;delete a.customAttributes.lwwBase18;if(!Object.keys(a.customAttributes).length)delete a.customAttributes;if(!q.attributes.customAttributes.lwwRelic){delete a.customDisplayName;delete a.customDescription;}api.setItemSlot(p,i,q.name,q.amount||1,a);}}
function rwDeposit12(p,r,n,ack){let b=rwLoad12(p);if(b.acks.includes(ack))return;const q=JSON.parse(JSON.stringify(b)),attrs=JSON.stringify(rwAttrs12(r)),row=q.rows.find(q=>q[0]===r.item&&q[2]===attrs);if(row){if(!Number.isSafeInteger(row[1]+n))throw Error('Satchel quantity cannot be represented safely');row[1]+=n;}else q.rows.push([r.item,n,attrs]);const pending=LW.players[p].data.mail.map(t=>lwSeed+':'+t.token+'|');q.acks=q.acks.filter(a=>pending.some(k=>a.startsWith(k))||typeof playBuildAckLive13==='function'&&playBuildAckLive13(a));q.acks.push(ack);rwSave12(p,q);}
function rwDeliver12(p){const s=LW.players[p];if(!LW.ready||!s||s.blocked||Date.now()<(REW12.retry[p]||0))return;try{lwRecover(p);let t=s.data.mail[0];if(!t)return;const e=lwReadChunk(...lwCoords(t.x,t.z));if(e.data.out.some(q=>q.token===t.token))return;const o=rwSpec12(t),root=lwSeed+':'+t.token;let part=t.g||0;
 for(;part<o.rewards.length;part++){const r=o.rewards[part],ack=root+'|'+part,bag=rwLoad12(p);if(!bag.acks.includes(ack)){let have=rwCount12(p,root,part,r.item);if(have<r.amount){const attrs=rwAttrs12(r);attrs.customAttributes=Object.assign({},attrs.customAttributes,{lwwReceipt:root,lwwPart:part});lwAssertArg(attrs,'reward attributes');liveGrant18(p,r,r.amount-have,attrs);have=rwCount12(p,root,part,r.item);}if(have<r.amount)rwDeposit12(p,r,r.amount-have,ack);}
 const next=JSON.parse(JSON.stringify(s.data));next.mail[0].g=part+1;lwSavePlayer(p,next);t=s.data.mail[0];}
 if(!t.h){const pet=['pet','petden'].includes(o.event);if(pet&&!lwTry(()=>lcActivate6(p,t,o),false)){if(s.data.mail.length>1){const rotated=JSON.parse(JSON.stringify(s.data));rotated.mail.push(rotated.mail.shift());lwSavePlayer(p,rotated);}return false;}const next=JSON.parse(JSON.stringify(s.data));next.mail[0].h=1;lwSavePlayer(p,next);if(!pet&&(t.v===6||t.v===8))lwTry(()=>lcActivate6(p,t,o));}
 lwSavePlayer(p,Object.assign({},s.data,{mail:s.data.mail.slice(1)}));g8RemoveMarkers(p,t.token);rwClean12(p,root);rwNotice16(p,t,o);return true;
 }catch(e){REW12.retry[p]=Date.now()+1000;lwError('reward delivery',e);return false;}}
function rwTransfer12(p){let b=rwLoad12(p);if(!b.rows.length&&!b.flight)return;let flight=b.flight;if(!flight){let free=false;for(let i=0;i<46;i++)if(!api.getItemSlot(p,i)||api.getItemSlot(p,i)?.name==='Air'){free=true;break;}if(!free)return;const q=JSON.parse(JSON.stringify(b)),row=q.rows[0];q.serial++;q.flight={root:'satchel:'+lwSeed+':'+q.serial,key:row[0]+'|'+row[2],n:Math.min(row[1],16),item:row[0],attrs:row[2]};rwSave12(p,q);b=q;flight=q.flight;}
 let have=rwCount12(p,flight.root,null,flight.item);if(have<flight.n){const attrs=JSON.parse(flight.attrs);attrs.customAttributes=Object.assign({},attrs.customAttributes,{lwwReceipt:flight.root});lwAssertArg(attrs,'satchel attributes');api.giveItem(p,flight.item,flight.n-have,attrs);have=rwCount12(p,flight.root,null,flight.item);}if(!have)return;
 const q=JSON.parse(JSON.stringify(b)),row=q.rows.find(r=>r[0]+'|'+r[2]===flight.key);if(!row||row[1]<have)throw Error('Satchel transfer mismatch; saved receipt retained');row[1]-=have;q.rows=q.rows.filter(r=>r[1]>0);q.flight=null;rwSave12(p,q);rwClean12(p,flight.root);
}
// Separate rotating cursors prevent a periodic cadence from repeatedly
// selecting the same subset when the player count shares a divisor with it.
function rwTick12(){const ids=api.getPlayerIds(),count=Math.min(3,ids.length);for(let j=0;j<count;j++){const p=ids[(REW12.cursor+j)%ids.length],s=LW.players[p];if(!s||s.blocked||!s.spawned)continue;try{for(let k=0;k<3&&s.data.mail.length;k++)if(!rwDeliver12(p))break;}catch(e){REW12.retry[p]=Date.now()+1000;lwError('reward retry',e);}}REW12.cursor=ids.length?(REW12.cursor+count)%ids.length:0;
 if(LW.frames%10===0){for(let j=0;j<count;j++){const p=ids[(REW12.transferCursor+j)%ids.length],s=LW.players[p];if(!s||s.blocked||!s.spawned||Date.now()<(REW12.retry[p]||0))continue;try{rwTransfer12(p);}catch(e){REW12.retry[p]=Date.now()+1000;lwError('overflow retry',e);}}REW12.transferCursor=ids.length?(REW12.transferCursor+count)%ids.length:0;}
 for(let j=0;j<count;j++){const p=ids[(REW12.cursor+j)%ids.length],notice=REW12.notices[p];if(notice?.count&&Date.now()>=notice.until){lwSay(p,notice.count+' more Lucky rewards delivered.','#d2e9dd');notice.count=0;notice.until=Date.now()+2000;}}
}
function rwNotice16(p,t,o){if(lwArtTier5(t.b)<2)return;const now=Date.now(),q=REW12.notices[p]||(REW12.notices[p]={until:0,count:0});if(now<q.until){q.count++;return;}if(q.count){lwSay(p,q.count+' more Lucky rewards delivered.','#d2e9dd');q.count=0;}lwSay(p,o.title+' · '+o.rewards.map(r=>r.amount+' '+(lcRelic6(r.relic)?.name||r.item)).join(', '),o.color);q.until=now+2000;}
// Kept as an internal compatibility entry point, never exposed as a command.
lwClaim=function(p){return rwDeliver12(p);};g8CanOpen=function(){return true;};g8Opening8=function(){};g8Drop=function(){return false;};
const rwReceiptBefore12=lwReceiptHeld;lwReceiptHeld=function(p,i){const q=api.getItemSlot(p,i),root=q?.attributes?.customAttributes?.lwwReceipt;if(root&&REW12.bags[p]?.flight?.root===root)return true;return rwReceiptBefore12(p,i);};
function rwStats12(p){const q=rwLoad12(p);return {stacks:q.rows.length,units:q.rows.reduce((n,r)=>n+r[1],0)};}

function rwSweep12(p){const s=LW.players[p];if(!s||s.blocked)return;const active=s.data.mail.map(t=>lwSeed+':'+t.token),flight=REW12.bags[p]?.flight?.root,roots=[];for(let i=0;i<46;i++){const root=api.getItemSlot(p,i)?.attributes?.customAttributes?.lwwReceipt;if(typeof root==='string'&&(root.startsWith(lwSeed+':')||root.startsWith('satchel:'+lwSeed+':'))&&!active.includes(root)&&root!==flight&&!roots.includes(root))roots.push(root);}for(const root of roots)rwClean12(p,root);}


/* Native Lucky landscape. New tiles carry their own seal; older generated
 * terrain keeps its original kernel. Only the approved nearby refresh is edited. */
const LAND12={seal:[18,24,7,1,13,20,4,10],loaded:false,cursor:0,runs:null,index:0,wait:0,done:false,skipped:false,sites:Object.create(null)};
const landSealBefore12=lwSealForRevision;lwSealForRevision=function(r){return r===7?LAND12.seal:landSealBefore12(r);};
const landReadSealBefore12=lwTileSealRevision;lwTileSealRevision=function(cx,cz){let match=true;for(let i=0;i<8;i++){const b=api.getBlock(cx*8+i,LW_CONFIG.minY,cz*8);if(!b||b==='Unloaded')return null;if(b!==LW_LUCKY[LAND12.seal[i]])match=false;}return match?7:landReadSealBefore12(cx,cz);};
const landVersionBefore12=lwTerrainVersion;lwTerrainVersion=function(x,z,r){return r===7?7:landVersionBefore12(x,z,r);};
const landRevisionBefore12=lwTerrainRevisionAt;lwTerrainRevisionAt=function(x,z){const e=LW.cache[lwCKey(...lwCoords(x,z))];return e?e.data.r||1:7;};
const landEmptyBefore12=lwEmptyChunk;lwEmptyChunk=function(cx,cz){const q=landEmptyBefore12(cx,cz);q.r=7;return q;};
function plLocal12(x,z){return x>=-72&&x<=96&&z>=-64&&z<=72;}
function plColumn12(x,z){const c=natColumn9(x,z);c.r=7;const d=Math.hypot(x,z),blend=lwSmooth(lwClamp((d-25)/33,0,1)),ridge=1-Math.abs(lwP2(x*.018+31,z*.018-22)),fold=lwP2(x*.044,z*.044)*3;let h=c.h;if(!c.water&&!c.ravine){const lift=[3,13,5,-3,8,2,18,12][c.b];h+=blend*(ridge*lift+fold);if([2,5].includes(c.b))h=lwMix(h,Math.round(h/4)*4,.65*blend);c.h=Math.floor(lwClamp(h,25,108));}if(d<24)c.h=48;else if(d<36){const t=lwSmooth((d-24)/12);c.h=Math.round(lwMix(48,c.h,t));if(c.ravine)c.ravine=Object.assign({},c.ravine,{floor:Math.round(lwMix(48,c.ravine.floor,t))});if(c.water)c.water=Object.assign({},c.water,{bed:Math.max(c.water.bed,c.h-1)});}c.island=lwIslandShape5(x,z,c);return c;}
function plSites12(x,z){const key=Math.floor(x/24)+','+Math.floor(z/24);let base=LAND12.sites[key];if(!base){base=[];const fixed=[[-34,-32,0],[45,42,1],[-51,18,5],[74,45,2],[-40,57,3],[3,-55,4],[82,-38,6]];for(const a of fixed){const c=plColumn12(a[0],a[1]);if(!c.water&&!c.ravine)base.push({x:a[0],z:a[1],y:c.h-(a[2]===2?5:0),b:a[2],rot:Math.floor(lwHash(a[0],0,a[1],12007)*4),v:7,height:19});}const gx=Math.floor(x/96),gz=Math.floor(z/96);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const X=gx+i,Z=gz+j,px=X*96+24+Math.floor(lwHash(X,0,Z,12011)*35),pz=Z*96+24+Math.floor(lwHash(X,0,Z,12013)*35);if(Math.hypot(px,pz)<112||lwHash(X,0,Z,12017)<.2)continue;const c=plColumn12(px,pz);if(c.water||c.ravine)continue;base.push({x:px,z:pz,y:c.h-(c.b===2?5:0),b:c.b,rot:Math.floor(lwHash(X,0,Z,12019)*4),v:7,height:18+Math.floor(lwHash(X,0,Z,12023)*5)});}LAND12.sites[key]=base;if(Object.keys(LAND12.sites).length>180)delete LAND12.sites[Object.keys(LAND12.sites)[0]];}return base.filter(q=>Math.abs(x-q.x)<=12&&Math.abs(z-q.z)<=12);}
function plRotate12(dx,dz,r){return r===1?[dz,-dx]:r===2?[-dx,-dz]:r===3?[-dz,dx]:[dx,dz];}
function plChest12(q){const offset=plRotate12(2,2,(4-(q.rot||0))%4);return {x:q.x+offset[0],y:q.y+(q.b===6?-3:1),z:q.z+offset[1],b:[0,13,24,6,17,4,18,12][q.b],kind:q.b,site:q};}
function plStructure12(q,x,y,z){const [dx,dz]=plRotate12(x-q.x,z-q.z,q.rot||0),a=Math.abs(dx),b=Math.abs(dz),v=y-q.y,r=Math.hypot(dx,dz),k=q.b%8,wall=[5,5,11,24,11,5,5,11][k],trim=[10,9,20,6,20,21,18,9][k];if(a>11||b>11||v< -7||v>q.height+4)return null;
 if(k===2&&dz<=-3&&dz>=-11&&a<=1){const floor=Math.max(0,Math.min(5,Math.floor((-dz-3)/2)));if(v===floor)return trim;if(v>floor&&v<=floor+3)return -1;}
 if(k===6){const ring=Math.max(a,b);if(ring>10)return null;const floor=-Math.floor((10-ring)/2);if(v===floor)return ring%2===0?wall:trim;if(v>floor&&v<=3){if(dz<=-8&&a<=1)return v===0?wall:-1;return -1;}return null;}
 if(a<=8&&b<=8&&v<=0&&v>=-4)return v===0&&(a===8||b===8)?trim:wall;
 if(v===0&&a<=10&&b<=10&&lwHash(x,0,z,12031)>.5)return wall;
 if(k===0){if(v>=1&&v<=5&&a>=3&&a<=7&&b<=4){const roof=6-Math.abs(dx-(dx<0?-5:5));if(v===roof)return trim;if(v<roof&&(b===4||a===3||a===7)&&!(dz<0&&v<=2))return wall;return -1;}if(a<=1&&b<=1&&v===1)return trim;if(v>=1&&v<=3&&a===8&&b===7)return v===3?10:wall;return v>=1&&v<=6&&a<8&&b<7?-1:null;}
 if(k===1){if(a<=5&&b<=5&&v>=1&&v<=q.height){if(a===5||b===5){if(dz===-5&&a<=1&&v<=3)return -1;if(v%6>=3&&v%6<=4&&((a===5&&b<=1)||(b===5&&a<=1)))return -1;return a===5&&b===5||v%6===0?trim:wall;}const stair=v-1,side=Math.floor(stair/6)%4,t=stair%6-3,st=plRotate12(t,-3,(4-side)%4);if(v<=q.height-2&&dx===st[0]&&dz===st[1])return wall;if(v===q.height-1){for(const level of [q.height-3,q.height-2]){const step=level-1,hatch=plRotate12(step%6-3,-3,(4-Math.floor(step/6)%4)%4);if(dx===hatch[0]&&dz===hatch[1])return -1;}return wall;}return -1;}if(v===q.height+1&&a<=6&&b<=6&&(a===6||b===6)&&((dx+dz)&1)===0)return trim;return null;}
 if(k===2){const w=8-Math.floor(Math.max(0,v)/3);if(v>=1&&v<=12&&a<=w&&b<=w){if(dz<0&&a<=1&&v<=3)return -1;if(a===w||b===w||v%3===0&&v>=6)return v%3===0?trim:wall;return -1;}return null;}
 if(k===3){if(v>=1&&v<=7&&((a===5&&b===5)||(a===0&&b===6)))return v===7?trim:wall;if(v===8&&r<=8&&r>=5)return trim;if(v>=1&&v<=5&&a<=7&&b<=7)return -1;if(v===1&&a<=1&&b<=1)return 6;return null;}
 if(k===4){if(v>=1&&v<=8&&r>=6&&r<=7){if(dz<0&&a<=1&&v<=3)return -1;if(v>=3&&v<=5&&((a<=1)||(b<=1)))return -1;return v===8?trim:wall;}if(v>=9&&v<=13){const rr=7-(v-8);if(r>=rr-1&&r<=rr)return trim;}if(v===1&&a<=1&&b<=1)return 5;if(v>=2&&v<=4&&dz===0&&dx>=-1&&dx<=3)return v===3?20:11;return v>=1&&v<=8&&r<6?-1:null;}
 if(k===5){if(v===1&&a<=7&&b<=6&&(dx%3===0)&&b!==0)return (dx+dz)&1?4:7;if(v>=1&&v<=5&&(a===7&&b===6))return v===5?trim:wall;if(v===6&&(a<=8&&b===7||b<=7&&a===8))return trim;if(v>=7&&v<=9&&b===0&&a<=10-v)return trim;return v>=1&&v<=5&&a<=6&&b<=6?-1:null;}
 // Broken skyfarer cloister, with an open front, buttresses and a traversable gallery.
 if(v>=1&&v<=8&&(a===7||b===7)&&a<=7&&b<=7){if(dz<0&&a<=2)return -1;if(v>=3&&v<=5&&(a%4<=1||b%4<=1))return -1;return v===8||a===7&&b===7?trim:wall;}if(v===4&&a<=6&&b>=5&&b<=6)return wall;if(v>=1&&v<=6&&a===5&&dz===-v)return wall;return v>=1&&v<=7&&a<7&&b<7?-1:null;
}
function plSpawn12(x,y,z){const r=Math.hypot(x,z),a=Math.abs(x),b=Math.abs(z);if(r>24)return null;if(y>=45&&y<=48){if(y<48)return 5;if(r>22)return 9;if(r>20)return 11;if(a<=1||b<=1)return 20;if(Math.abs(r-13)<.7)return 10;return (Math.floor((x+1)/5)+Math.floor((z+1)/5))%2===0?5:0;}if(y<49||y>70)return null;
 // A suspended faceted beacon leaves the entire landing body-space open.
 if(a+b+Math.abs(y-61)<=3)return y===61?9:11;
 for(const sx of [-16,16])for(const sz of [-11,11]){const d=Math.max(Math.abs(x-sx),Math.abs(z-sz));if(y===49&&d<=2)return 20;if(d<=1&&y>=50&&y<=57)return x===sx&&z===sz?11:5;if(y===58&&d<=2)return 10;if(Math.abs(x-sx)+Math.abs(z-sz)+Math.abs(y-60)<=1)return 9;}
 // Two stone-like native Lucky board surrounds, not imported models.
 if(z===19&&a>=6&&a<=15&&y>=49&&y<=56)return a===6||a===15||y===56?10:5;
 if(z>=10&&z<=12){for(const q of [{x:0,h:3,b:9},{x:-4,h:2,b:10},{x:4,h:1,b:5}])if(Math.abs(x-q.x)<=1&&y<=48+q.h)return y===48+q.h?q.b:5;}
 if(y===49&&r>=20&&r<=22&&(a+b)%5===0)return 10;
 return -1;
}
function plTrees12(x,z){return natTreeSites9(x,z).map(q=>{const c=plColumn12(q.x,q.z);return Object.assign({},q,{y:c.h,type:[1,6].includes(c.b)?'pine':q.type});}).filter(q=>!plSites12(q.x,q.z).some(s=>Math.abs(s.x-q.x)<=12&&Math.abs(s.z-q.z)<=12));}
function plBridge12(x,y,z){for(const Z of [-29,51]){const X=Math.round(-32+Math.sin(Z/27)*7+Math.sin(Z/61)*3),a=Math.abs(x-X),b=Math.abs(z-Z);if(a>12||b>2)continue;const deck=41+Math.floor(Math.max(0,a-5)/3);if(b<=1&&y===deck)return a%6===0?10:5;if(b===2&&y===deck+1)return 11;if(b===2&&a%4===0&&y===deck+2)return 10;if(a===6&&b===2&&y>=31&&y<=deck)return 5;}return null;}
function plVoxel12(x,y,z,c,features){c=c||plColumn12(x,z);if(y<-32||y>143)return -1;const spawn=plSpawn12(x,y,z);if(spawn!==null)return spawn;let b=natVoxel9(x,y,z,c.native12||(c.native12=Object.assign({},c,{r:6,trees:plTrees12(x,z)})),[]);if(y<=-30)return b;
 // Broad terraces, hanging shelves and ridgelines use the established biome palette.
 if(!c.water&&!c.ravine&&y<=c.h&&y>c.h-5&&Math.hypot(x,z)>25)b=lwMaterial4(x,y,z,c);
 const fields=features||plSites12(x,z);for(const q of fields){const k=plStructure12(q,x,y,z);if(k!==null)b=k;}
 // Extra organic chambers at depth: joined ellipsoids, not built doorways.
 if(Math.hypot(x,z)>30&&y> -27&&y<c.h-9&&!c.water){const X=Math.round(x/76),Z=Math.round(z/76),dx=x-X*76,dz=z-Z*76,cy=12+Math.floor(lwHash(X,0,Z,12041)*15),dy=y-cy;const cave=dx*dx/400+dz*dz/169+dy*dy/100<1,neck=Math.abs(dz-Math.sin(x/9)*3)<2&&Math.abs(dy)<3&&Math.abs(dx)<29;if(cave||neck)b=-1;if(cave&&y===cy-8&&Math.abs(dx)<14&&Math.abs(dz)<9)b=24;}
 const bridge=plBridge12(x,y,z);if(bridge!==null)b=bridge;return b;
}
function plRuns12(x,z,phase){const c=plColumn12(x,z),f=plSites12(x,z),a=[];let last=null,start=-32;const front=Math.min(c.h-4,c.water?c.water.bed-2:c.h-4,c.ravine?c.ravine.floor-1:c.h-4,Math.hypot(x,z)<25?45:c.h-4);for(let y=-32;y<=144;y++){let b=null;if(y<144){const sky=c.island&&y>=c.island.bottom&&y<=c.island.top-5;if(phase==='surface'&&y>=front)b=sky?-1:plVoxel12(x,y,z,c,f);if(phase==='fill'&&(y<front||sky))b=plVoxel12(x,y,z,c,f);}if(b!==last){if(last!==null)a.push({x,z,y:start,end:y-1,b:last});last=b;start=y;}}return a.reverse();}
const landColumnBefore12=lwColumn,landVoxelBefore12=lwVoxel,landFeaturesBefore12=lwFeatures,landSurfaceBefore12=lwSurfaceRuns,landFillBefore12=lwFillRuns;
lwColumn=function(x,z,r){return lwTerrainVersion(x,z,r)===7?plColumn12(x,z):landColumnBefore12(x,z,r);};
lwVoxel=function(x,y,z,c,f,r){return (c?.r||lwTerrainVersion(x,z,r))===7?plVoxel12(x,y,z,c,f):landVoxelBefore12(x,y,z,c,f,r);};
lwFeatures=function(x,z,r){return lwTerrainVersion(x,z,r)===7?plSites12(x,z):landFeaturesBefore12(x,z,r);};
lwSurfaceRuns=function(x,z,r){return lwTerrainVersion(x,z,r)===7?plRuns12(x,z,'surface'):landSurfaceBefore12(x,z,r);};
lwFillRuns=function(x,z,r){return lwTerrainVersion(x,z,r)===7?plRuns12(x,z,'fill'):landFillBefore12(x,z,r);};
// Local makeover scans nearby loaded columns fairly; an unloaded edge cannot stall spawn.
function plCoord12(i){if(i<2401){if(i===0)return [0,0];const r=Math.ceil((Math.sqrt(i+1)-1)/2),t=i-(2*r-1)**2,e=2*r,n=t%e,side=Math.floor(t/e);return side===0?[-r+n,-r]:side===1?[r,-r+n]:side===2?[r-n,r]:[-r,r-n];}i-=2401;return [i%169-72,Math.floor(i/169)-64];}
const PL12_TOTAL=2401+169*137;
function plRefreshRuns12(x,z,e){const out=[],c=plColumn12(x,z),f=plSites12(x,z),spawn=Math.hypot(x,z)<=24;let last=null,start=16;for(let y=16;y<=130;y++){let b=null;if(y<130){const native=api.getBlock(x,y,z);if(native==null||native==='Unloaded')throw Error('Refresh column unloaded');if(['Air','Water',...LW_LUCKY].includes(native)){const built=native!=='Air'&&api.getBlockData(x,y,z)?.persisted?.lwwBuild13,bit=!!built||lwBit(e.data.bits,lwLocal(x,y,z)),v=plVoxel12(x,y,z,c,f),old=typeof shPriorVoxel14==='function'?shPriorVoxel14(x,y,z,e):landVoxelBefore12(x,y,z,null,null,e.data.r);if(!bit&&(spawn||native!=='Air'||old<0))b=v;if(native===natMaterial9(b))b=null;if(b===null){}else if(b===NAT9.water&&y<31)b=null;}}if(b!==last){if(last!==null)out.push({x,z,y:start,end:y-1,b:last});last=b;start=y;}}return out;}
function plRefreshTick12(){if(!LW.ready||!api.getPlayerIds().length||LAND12.done||LW.writes>13||LW.voxels>430||LW.frames<LAND12.wait)return;if(!LAND12.loaded){const raw=lwLobbyRead('lww_land15');LAND12.cursor=raw==null?0:JSON.parse(raw);if(!Number.isInteger(LAND12.cursor)||LAND12.cursor<0||LAND12.cursor>PL12_TOTAL)throw Error('Invalid landscape cursor; original retained');LAND12.loaded=true;LAND12.skipped=true;}
 if(LAND12.cursor>=PL12_TOTAL){if(!LAND12.skipped){LAND12.done=true;return;}LAND12.cursor=0;LAND12.skipped=false;}const i=LAND12.cursor,[x,z]=plCoord12(i);if(!lwLoaded(x,-31,z)||!lwLoaded(x,48,z)||!lwLoaded(x,129,z)){LAND12.skipped=true;LAND12.cursor=i+1;return;}if(api.getBlockData(x,-31,z)?.persisted?.lwwLand12===3){LAND12.cursor=i+1;return;}const e=lwReadChunk(...lwCoords(x,z));if(e.data.c<64||!e.checked){lwEnqueue(e.data.cx,e.data.cz,-90);LAND12.skipped=true;LAND12.cursor=i+1;return;}
 if(!LAND12.runs){LAND12.runs=plRefreshRuns12(x,z,e);LAND12.index=0;}let writes=0,cells=0;while(LAND12.index<LAND12.runs.length&&writes<4){const q=LAND12.runs[LAND12.index],n=q.end-q.y+1;if(LW.voxels+n>640||cells+n>180)return;if(api.getPlayerIds().some(p=>{const a=api.getPosition(p);return a&&Math.abs(a[0]-q.x-.5)<.9&&Math.abs(a[2]-q.z-.5)<.9&&a[1]-1<q.end+1&&a[1]+1.9>q.y;})){LAND12.skipped=true;LAND12.cursor=i+1;LAND12.runs=null;LAND12.index=0;LAND12.wait=LW.frames+1;return;}let changed=false;const live=lwReadChunk(...lwCoords(q.x,q.z));for(let yy=q.y;yy<=q.end;yy++){if(!lwLoaded(q.x,yy,q.z)){changed=true;break;}const native=api.getBlock(q.x,yy,q.z),meta=api.getBlockData(q.x,yy,q.z)?.persisted;if(meta?.lwwBuild13||meta?.lwwEvent6||lwBit(live.data.bits,lwLocal(q.x,yy,q.z))||!['Air','Water',...LW_LUCKY].includes(native)){changed=true;break;}}if(changed){LAND12.skipped=true;LAND12.cursor=i+1;LAND12.runs=null;LAND12.index=0;return;}lwWrite([q.x,q.y,q.z],[q.x,q.end,q.z],natMaterial9(q.b));LW.writes++;LW.voxels+=n;writes++;cells+=n;LAND12.index++;}if(LAND12.index>=LAND12.runs.length){api.setBlockData(x,-31,z,{persisted:Object.assign({},api.getBlockData(x,-31,z)?.persisted,{lwwLand12:3})});const next=i+1;lwLobbyWrite('lww_land15',String(next>=PL12_TOTAL&&LAND12.skipped?0:next));LAND12.cursor=next;LAND12.runs=null;}}
// Superseded local migration is not run alongside this one.
lwRetroTick5=function(){EXP5.retro.done=true;LIVE9.done=true;return plRefreshTick12();};


/* Native effects and restrained UI. No textures, imported assets or attachments. */
const P12={clock:0,players:Object.create(null),lastSnow:Object.create(null),boards:[],boardStamp:'',rankLoaded:false,ranks:[[],[]],nextBoard:0,shotCursor:0,workCursor:0,saveCursor:0};
LW_PACK7.enabled=false;HON9.enabled=false;
LW_TOOLS.slinger.desc='Fire a web, pull smoothly, tap again to release. Release keeps your momentum.';
LW_TOOLS.shooter.desc='Three fast web strands. Surfaces catch a short-lived web; targets are briefly slowed.';
LW_TOOLS.impact.desc='Two impact bolts. Direct hits deal damage to mobs or consenting opponents.';
LW_TOOLS.wings.desc='Native hang glider. Jump from a height and glide.';
LW_TOOLS.blade.desc='Hits deal 5 damage and three poison pulses. Player hits require mutual PvP.';
function plFx12(at,color,count,size,texture){const opts={pos1:at.map((v,i)=>v-(i===1?.1:.3)),pos2:at.map((v,i)=>v+(i===1?.6:.3)),dir1:[-.5,.1,-.5],dir2:[.5,.7,.5],texture:texture||'glint',minLifeTime:.25,maxLifeTime:.65,minEmitPower:.3,maxEmitPower:1.1,minSize:size||.08,maxSize:(size||.08)*1.5,manualEmitCount:count||12,gravity:[0,.1,0],colorGradients:[{timeFraction:0,minColor:[...color,.8],maxColor:[...color,1]},{timeFraction:1,minColor:[...color,0],maxColor:[...color,0]}],blendMode:1,hideDist:45};lwAssertArg(opts,'particle');lwTry(()=>api.playParticleEffect(opts));}
lwOpening5=function(p,x,y,z,b){const at=[x+.5,y+.4,z+.5],s=lwTierStyle6(b),c=hexRGB5(s.accent);plFx12(at,c,8+lwArtTier5(b)*5,.065);if(lwArtTier5(b)>=2)lwTry(()=>api.playParticleEffect({presetId:'aura',pos1:at,pos2:[at[0],at[1]+.4,at[2]]}));lwSound5(p,lwArtTier5(b)>=3?'exp_levelup':'exp_collect',at,lwArtTier5(b)>=2?.4:.16);};
lwBreakFx=function(p,x,y,z,b){lwOpening5(p,x,y,z,b);};
lwOpeningTick5=function(){for(const o of EXP5.opens){lwDeleteMesh(o.mesh);for(const id of o.accents||[])lwDeleteMesh(id);}EXP5.opens=[];};lwTierHalo6=function(){};
const plActivateBefore12=lcActivate6;lcActivate6=function(p,t,o){if(['cache','steps','bloom','well','bastion','orchard','bridge','pavilion','cage','obelisk','ultra','feast'].includes(o.event)){const effect={tools:'Haste',building:'Haste',potion:'Speed'}[o.family];if(effect)lwTry(()=>lcEffect6(p,effect,5000,1));if(o.family==='food')lwHealAmount(p,8);if(o.family==='armour')GAME6.wards[p]=LW.clock+5000;return true;}return plActivateBefore12(p,t,o);};
lwSnow5=function(p,q){const opts={pos1:[q[0]-10,q[1]+5,q[2]-10],pos2:[q[0]+10,q[1]+11,q[2]+10],dir1:[-.12,-1,-.08],dir2:[.2,-.75,.12],texture:'square_particle',minLifeTime:5,maxLifeTime:7,minEmitPower:1.1,maxEmitPower:1.7,minSize:.06,maxSize:.14,manualEmitCount:48,gravity:[.06,-.22,.025],colorGradients:[{timeFraction:0,minColor:[223,245,255,.9],maxColor:[255,255,255,1]},{timeFraction:1,minColor:[223,245,255,0],maxColor:[255,255,255,0]}],blendMode:1,hideDist:48};lwAssertArg(opts,'snow');lwTry(()=>api.playParticleEffect(opts));};
LW_ART5.winter.snowCount=48;LW_ART5.winter.snowInterval=6;
lwWinterApply5=function(p){const opts={lightingOverride:true,ambientLightColourOverride:'#c5dce1',skyLightColourOverride:'#dcf5f4',visionMinLightColour:'#7e929f',fogColourOverride:'#b2d8dd',fogBlockDistanceOverride:200,heldLightColourOverride:'#ffe0ac',heldLightRangeOverride:9,skyBox:{type:'earth',inclination:.35,azimuth:.25,turbidity:1.5,luminance:.85,rayleigh:1,mieCoefficient:.003,vertexTint:[135,211,224]}};for(const k of Object.keys(opts))lwTry(()=>lwSetOption(p,k,opts[k]));};
function plComma12(n){return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function plTitle12(n){return n>=10000?'Trailblazer':n>=1000?'Pathfinder':n>=100?'Explorer':'New arrival';}
function plHud12(p){const s=LW.players[p];if(!s||s.blocked)return;const q=P12.players[p],n=s.data.mined,flash=q&&P12.clock<q.pulse,b=REW12.bags[p],overflow=b?b.rows.reduce((n,r)=>n+r[1],0):0,content=[{str:'LUCKY WORLD\n',style:{color:'#ffe29a',fontWeight:'bold',fontSize:'14px'}},{str:plTitle12(n)+'\n\n',style:{color:'#91b9c3',fontSize:'11px'}},{str:'BLOCKS MINED\n',style:{color:'#7edecb',fontSize:'11px'}},{str:plComma12(n)+(flash?'  +'+(q.gain||1):'')+'\n',style:{color:flash?'#fff0a6':'#eefaff',fontWeight:'bold',fontSize:flash?'19px':'17px'}}];if(overflow)content.push({str:'\nLoot waiting · '+plComma12(overflow)+' items',style:{color:'#c6b1ee',fontSize:'11px'}});if(q?.discovery&&P12.clock<q.discoveryUntil)content.push({str:'\n\n'+q.discovery,style:{color:'#f4c6a0',fontSize:'11px'}});lwAssertArg(content,'mining sidebar');lwSetOption(p,'RightInfoText',content);}
lwHud=plHud12;
function plRankLoad12(){if(P12.rankLoaded)return;const raw=lwLobbyRead('lww_ranks12'),data=raw==null?[[],[]]:JSON.parse(raw);if(!Array.isArray(data)||data.length!==2||data.some(a=>!Array.isArray(a)||a.length>5||a.some(r=>!Array.isArray(r)||r.length!==4||typeof r[0]!=='string'||typeof r[1]!=='string'||!Number.isSafeInteger(r[2])||r[2]<0||!Number.isSafeInteger(r[3])||r[3]<0)))throw Error('Invalid leaderboard save; original retained');const oldRaw=lwLobbyRead('lww_honour9'),old=oldRaw==null?[]:JSON.parse(oldRaw);if(!Array.isArray(old)||!old.every(honValid9))throw Error('Invalid previous playtime ranking; original retained');for(const q of old)if(!data[0].some(r=>r[0]===q.id))data[0].push([q.id,q.name,q.ms,0]);data[0].sort((a,b)=>b[2]-a[2]||a[0].localeCompare(b[0]));data[0]=data[0].slice(0,5);P12.ranks=data;HON9.top=old;HON9.loaded=true;P12.rankLoaded=true;}
function plRanks12(){plRankLoad12();const map=Object.create(null);for(const r of P12.ranks[0].concat(P12.ranks[1])){const prior=map[r[0]];map[r[0]]=prior?[r[0],r[1],Math.max(r[2],prior[2]),Math.max(r[3],prior[3])]:r.slice();}for(const p of Object.keys(P12.players)){const q=P12.players[p],s=LW.players[p],old=map[q.id];map[q.id]=[q.id,q.name,Math.max(q.ms,old?.[2]||0),Math.max(s?.data.mined||q.mined,old?.[3]||0)];}const rows=Object.values(map);return [rows.slice().sort((a,b)=>b[2]-a[2]||a[0].localeCompare(b[0])).slice(0,5),rows.slice().sort((a,b)=>b[3]-a[3]||a[0].localeCompare(b[0])).slice(0,5)];}
function plLoadPlayer12(p){if(P12.players[p])return P12.players[p];plRankLoad12();const raw=lwPlayerRead(p,'lww_time9'),time=raw==null?{v:1,ms:0}:JSON.parse(raw);if(time.v!==1||!Number.isSafeInteger(time.ms)||time.ms<0)throw Error('Invalid playtime; original retained');const archived=P12.ranks[0].concat(P12.ranks[1]).filter(q=>q[0]===lwDb(p)),best=archived.reduce((n,q)=>Math.max(n,q[2]),0),progressRaw=lwPlayerRead(p,'lww_progress12'),progress=progressRaw==null?{v:1,biomes:0,milestone:0}:JSON.parse(progressRaw);if(progress.v!==1||!Number.isInteger(progress.biomes)||progress.biomes<0||progress.biomes>255||!Number.isSafeInteger(progress.milestone)||progress.milestone<0)throw Error('Invalid exploration progress; original retained');const q={id:lwDb(p),name:String(api.getEntityName(p)||'Player').slice(0,30),ms:Math.max(time.ms,best),mined:LW.players[p]?.data.mined||0,progress,saved:P12.clock,pulse:0,gain:0,seen:Object.create(null),lastBiome:-1};P12.players[p]=q;return q;}
function plSavePlayer12(p){const q=P12.players[p];if(!q)return;let error=null;P12.ranks=plRanks12();P12.rankDirty=true;try{lwLobbyWrite('lww_ranks12',JSON.stringify(P12.ranks));P12.rankDirty=false;}catch(e){error=e;}try{lwPlayerWrite(p,'lww_time9',JSON.stringify({v:1,ms:q.ms}));lwPlayerWrite(p,'lww_progress12',JSON.stringify(q.progress));}catch(e){error=error||e;}HON9.players[p]={id:q.id,name:q.name,ms:q.ms,skin:honSkin9(p),dirty:false,savedAt:HON9.clock};try{honFlush9(p);}catch(e){error=error||e;}q.saved=P12.clock-(error?29000:0);if(error)throw error;}
function plBoardMesh12(at,title,subtitle,color,deferLabel){const id=lwTry(()=>api.attemptCreateMeshEntity('Box',{width:.04,height:.04,depth:.04,diffuseColor:[90,160,175],hideDist:64},''),null);if(!id)return null;SP.meshes[id]=true;api.setPosition(id,...at);if(!deferLabel)honName9(id,title,subtitle,color);return id;}
function plBoards12(){const ranks=plRanks12(),stamp=JSON.stringify(ranks.map((rows,j)=>rows.map(r=>[r[0],r[1],j? r[3]:Math.floor(r[2]/60000)])));if(stamp===P12.boardStamp&&P12.boards.length===3)return;for(const id of P12.boards)lwDeleteMesh(id);P12.boards=[];const header=plBoardMesh12([.5,58.3,17],'GLOBAL LEADERBOARD','PLAYTIME  /  LUCKY BLOCKS MINED','#ffe095');if(header)P12.boards.push(header);for(let j=0;j<2;j++){const lines=ranks[j].map((r,i)=>(i+1)+'. '+r[1].slice(0,15)+'   '+(j?plComma12(r[3]):honTime9(r[2]))).join('\n')||'Be the first to make your mark.';const id=plBoardMesh12([j?10.5:-10.5,53.2,17],j?'LUCKY BLOCKS MINED':'PLAYTIME',lines,j?'#93e8cf':'#a8d8ff');if(id)P12.boards.push(id);}P12.boardStamp=P12.boards.length===3?stamp:'';}
function plMilestones12(p,q){const n=LW.players[p].data.mined,thresholds=[100,1000,10000,100000,1000000];const reached=thresholds.filter(v=>v<=n).pop()||0;if(reached<=q.progress.milestone)return;const old=q.progress.milestone;q.progress.milestone=reached;try{lwPlayerWrite(p,'lww_progress12',JSON.stringify(q.progress));}catch(e){q.progress.milestone=old;throw e;}lwSay(p,plComma12(reached)+' blocks mined. '+plTitle12(n)+'.','#ffe19a');const at=api.getPosition(p);if(at)plFx12(lwVAdd(at,[0,1,0]),[255,219,126],26,.1);lwSound5(p,'exp_levelup',at,.55);}
function plDiscover12(p,q){const at=api.getPosition(p);if(!at)return;const c=plColumn12(Math.floor(at[0]),Math.floor(at[2]));if(q.lastBiome!==c.b){q.lastBiome=c.b;const mask=1<<c.b;if(!(q.progress.biomes&mask)){const old=q.progress.biomes;q.progress.biomes|=mask;try{lwPlayerWrite(p,'lww_progress12',JSON.stringify(q.progress));}catch(e){q.progress.biomes=old;throw e;}q.discovery=LW_BIOMES_V3[c.b].name;q.discoveryUntil=P12.clock+4500;lwSound5(p,'exp_collect',at,.2);}}for(const site of plSites12(Math.floor(at[0]),Math.floor(at[2]))){const id=site.x+','+site.z;if(q.seen[id]||Math.hypot(at[0]-site.x,at[2]-site.z)>13)continue;q.seen[id]=true;const known=Object.keys(q.seen);if(known.length>128)delete q.seen[known[0]];q.discovery=PL12_NAMES[site.b];q.discoveryUntil=P12.clock+5000;lwSay(p,q.discovery,'#d2e9dd');}}
function plSpawnFx12(){if(LW.frames%12!==0||!api.getPlayerIds().some(p=>{const a=api.getPosition(p);return a&&Math.hypot(a[0],a[2])<44;}))return;const t=P12.clock/1600;for(let i=0;i<2;i++){const a=t+i*Math.PI,at=[.5+Math.cos(a)*3.8,60.7+Math.sin(t*.7)*.7,.5+Math.sin(a)*3.8];plFx12(at,i?[255,214,118]:[113,231,231],4,.11);}if(LW.frames%48===0)for(const x of [-16,16])plFx12([x+.5,59,-10.5],[255,219,154],8,.08);}
const PL12_NAMES=['Wayfarer Camp','Rimewatch Tower','Sunken Treasury','Spring Shrine','Cloud Observatory','Orchard Ruins','Old Prospect','Skyfarer Cloister'];
// Keep the locally preserved shooter flight/spread/recoil, not the later
// Cobweb-mesh/muzzle-offset/direct-Slowness redesign. Impact stays separate.
lwShoot=function(p,f,kind){const count=kind==='impact'?2:3;let right=lwUnit([f.dir[2],0,-f.dir[0]]);if(lwLen(right)<.5)right=[1,0,0];while(SP.shots.filter(q=>q.owner===p).length+count>12){const i=SP.shots.findIndex(q=>q.owner===p);lwDeleteMesh(SP.shots[i].mesh);SP.shots.splice(i,1);}if(SP.shots.length+count>96)return false;if(kind==='shooter'){lwTry(()=>api.applyImpulse(p,-f.dir[0]*7,-f.dir[1]*1.4+1.5,-f.dir[2]*7));lwTry(()=>api.shakePlayerCamera(p,.25,140));}for(let i=0;i<count;i++){const n=(i-(count-1)/2)*(kind==='impact'?.075:.09),dir=lwUnit(lwVAdd(f.dir,[right[0]*n,n*(kind==='impact'?.35:.6),right[2]*n])),tip=kind==='shooter'?f.from.slice():lwVAdd(f.from,lwVMul(dir,.3));SP.shots.push({owner:p,tip,dir,mesh:lwMesh(tip,kind==='shooter'?'White Wool':'Cobweb',kind==='impact'?.32:.22,null),kind,age:0});}if(kind==='impact')plFx12(lwVAdd(f.from,lwVMul(f.dir,.65)),[255,184,165],3,.045);return true;};
function plShots12(dt){for(let i=SP.shots.length-1;i>=0;i--){const o=SP.shots[i];try{const life=o.kind==='impact'?.6:.5,speed=o.kind==='impact'?160:180,step=Math.min(Math.max(0,dt),Math.max(0,life-o.age)),reach=speed*step,wall=reach>0?lwRay(o.tip,o.dir,reach):null,target=o.kind==='impact'&&lwPlayable(o.owner)?lwTargetAlong(o.owner,{from:o.tip,dir:o.dir},wall?wall.dist:reach,.95,false):null;o.age+=Math.max(0,dt);let done=!lwPlayable(o.owner)||!!wall;if(target){lwDamage(o.owner,target.id,10,'Impact Web',o.dir);plFx12(target.at,[205,242,255],7,.07);done=true;}else if(wall&&!wall.unloaded&&o.kind==='shooter')lwSplat(wall);if(done||o.age>=life){lwDeleteMesh(o.mesh);SP.shots.splice(i,1);}else{o.tip=lwVAdd(o.tip,lwVMul(o.dir,reach));lwMoveMesh(o.mesh,o.tip);}}catch(e){lwDeleteMesh(o.mesh);SP.shots.splice(i,1);lwError('web shot',e);}}}
const plSpiderBefore12=lwSpiderTick;lwSpiderTick=function(dt){const shots=SP.shots;SP.shots=[];try{plSpiderBefore12(dt);}finally{SP.shots=shots;}plShots12(dt);};
// Native kit bases are restored without taking away saved items or armour.
function plNativeKit12(p){for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q?.attributes?.customAttributes;if(!q||!a||lwReceiptHeld(p,i))continue;const k=a.lwwTool,r=lcRelic6(a.lwwRelic);let base=null;if(k&&lpKitMatch7(q,k))base=LW_TOOLS[k].base;else if(r&&(q.name===r.base||q.name===LW_PACK7.relic[r.id]))base=r.base;if(!base)continue;const attrs=JSON.parse(JSON.stringify(q.attributes));if(k&&LW_TOOLS[k])attrs.customDescription=LW_TOOLS[k].desc;if(q.name!==base||JSON.stringify(q.attributes)!==JSON.stringify(attrs))api.setItemSlot(p,i,base,q.amount||1,attrs);}}

const plFightBefore12=lwCanFight;lwCanFight=function(a,b){const x=api.getPosition(a),z=api.getPosition(b);if(x&&Math.hypot(x[0],x[2])<26||z&&Math.hypot(z[0],z[2])<26)return false;return plFightBefore12(a,b);};
lwBiomeInfo=function(c){return (c.r>=3?LW_BIOMES_V3:LW_BIOMES)[c.b];};

lwLampTick5=function(){};
function plLandmarkFx12(){if(LW.frames%40!==0)return;const seen=[];for(const p of api.getPlayerIds().slice(0,4)){const at=api.getPosition(p);if(!at)continue;for(const q of plSites12(Math.floor(at[0]),Math.floor(at[2]))){const key=q.x+','+q.z;if(seen.includes(key))continue;seen.push(key);const top=[6,q.height+1,12,8,13,6,1,8][q.b];plFx12([q.x+.5,q.y+top+.3,q.z+.5],q.b===2?[255,217,137]:[157,226,232],5,.075);}}}


/* Chests follow their structure rather than selecting an unrelated theme.
 * Existing containers are upgraded only if every original seeded item remains. */
const chestItemsBefore12=lwChestItems5,chestInitBefore12=lwChestInit5,chestFixedBefore12=lwFixedChests5,chestStructureBefore12=lwStructureChest5;
function plChestKind12(q){if(Number.isInteger(q.kind))return q.kind;const site=plSites12(q.x,q.z).find(s=>{const c=plChest12(s);return c.x===q.x&&c.y===q.y&&c.z===q.z;});if(site)return site.b;if(q.y>=75)return 4;if(q.y<35)return 2;return ({tools:6,weapon:1,armour:1,potion:3,food:5,building:0})[lwArtFamily5(q.b).id]||0;}
function plChestLoot12(q){const k=plChestKind12(q),roll=s=>lwHash(q.x,q.y,q.z,s),tier=k===2||q.y>=75?3:2,theme=['wayfarer','armoury','treasury','shrine','skyfarer','orchard','prospector','cloister'][k],cats=[['tool','food','potion','utility'],['weapon','armour','weapon','potion'],['weapon','armour','utility','potion'],['potion','potion','utility','food'],['utility','potion','tool','food'],['food','food','potion','utility'],['tool','tool','potion','utility'],['armour','utility','potion','food']][k],rows=[],seen=new Set();
 for(let i=0;i<5;i++){let r;for(let j=0;j<12;j++){r=lcItem8(cats[(i+j)%cats.length],tier,roll,12211+i*79+j*13);if(!seen.has(r.item))break;}if(seen.has(r.item))continue;seen.add(r.item);if(['Apple','Bread','Arrow','Ammo','Watermelon Slice'].includes(r.item))r.amount=Math.max(r.amount,8+Math.floor(roll(12217+i)*9));rows.push(r);}
 if(!rows.some(r=>['Apple','Bread'].includes(r.item)))rows.push({item:k===5?'Apple':'Bread',amount:k===5?16:8});if(rows.some(r=>/Bow|Crossbow/.test(r.item))&&!seen.has('Arrow'))rows.push({item:'Arrow',amount:24});return {theme,rewards:rows.slice(0,7)};
}
lwChestItems5=function(q){return plChestLoot12(q).rewards.map((r,i)=>({name:r.item,amount:r.amount,...(r.enchant&&i===0?{attributes:{customAttributes:{enchantmentTier:r.enchant.tier,enchantments:{[r.enchant.name]:r.enchant.level}}}}:{})}));};
lwChestData5=function(q){const items=lwChestItems5(q),theme=plChestLoot12(q).theme;let data={persisted:{lwwLoot5:5,lwwLoot8:8,lwwLoot12:1,lwwTheme12:theme,chestStr:JSON.stringify(items)}};if(lwArgSize(data)>740){for(const q of items)delete q.attributes;data.persisted.chestStr=JSON.stringify(items);}while(lwArgSize(data)>740&&items.length>5){items.pop();data.persisted.chestStr=JSON.stringify(items);}lwAssertArg(data,'chest contents');return data;};
function plUpgradeChest12(q){const data=api.getBlockData(q.x,q.y,q.z)||{},d=data.persisted;if(!d||d.lwwLoot12||d.lwwEvent6)return false;const old=JSON.stringify(chestItemsBefore12(q)),older=JSON.stringify(g8OldChestItems(q));if(d.chestStr!==old&&d.chestStr!==older)return false;api.setBlockData(q.x,q.y,q.z,{persisted:Object.assign({},d,lwChestData5(q).persisted)});return true;}
lwChestInit5=function(q){const ok=chestInitBefore12(q);if(ok)plUpgradeChest12(q);return ok;};
lwStructureChest5=function(q){return q.v===7?plChest12(q):chestStructureBefore12(q);};
lwFixedChests5=function(){return chestFixedBefore12().filter(q=>Math.hypot(q.x,q.z)>25);};
lwChestTick5=function(){if(LW.frames%12!==0)return;const pending=lwLobbyRead('lww_chest_init5');if(pending){const a=JSON.parse(pending);lwChestInit5({x:a[0],y:a[1],z:a[2],b:a[3]});return;}let sites=lwFixedChests5();for(const p of api.getPlayerIds()){const at=api.getPosition(p);if(!at)continue;const x=Math.floor(at[0]),z=Math.floor(at[2]);const features=lwTerrainVersion(x,z)===7||plLocal12(x,z)?plSites12(x,z):lwFeatures4(x,z);sites=sites.concat(features.map(lwStructureChest5));}if(sites.length)lwChestInit5(sites[EXP5.chestCursor++%sites.length]);};
const chestOpenBefore12=onPlayerAttemptOpenChest;onPlayerAttemptOpenChest=function(p,x,y,z,...rest){const prior=chestOpenBefore12(p,x,y,z,...rest);if(prior)return prior;try{let sites=lwFixedChests5().concat(plSites12(x,z).map(plChest12),lwFeatures4(x,z).map(chestStructureBefore12));const q=sites.find(q=>q.x===x&&q.y===y&&q.z===z);if(q)plUpgradeChest12(q);}catch(e){lwError('chest check',e);return 'preventOpen';}};


/* One native runtime entry point. Existing world identity and reward versions
 * stay readable; no pack installation, reset, loader or admin setup is needed. */
const finalSayBefore12=lwSay;lwSay=function(p,text,color){text=String(text);if(/\/claim/i.test(text))text='Rewards arrive automatically. Extra loot drops at your feet.';text=text.replace(/\bv2\b/gi,'').replace(/\s{2,}/g,' ').trim();return finalSayBefore12(p,text,color);};
lwMenu=function(p){lwSay(p,'LUCKY WORLD','#ffe19a');lwSay(p,'Mine Lucky blocks. Find ruins, follow the rivers, and explore the caves. Rewards arrive automatically.');lwSay(p,'Your satchel keeps anything that will not fit and moves it into your inventory when space opens.');lwSay(p,'/tools · /kit · /spawn · /stats · /top · /where · /weather on|off · /pvp on|off');};
lwToolHelp=function(p){lwSay(p,'YOUR KIT · right-click or USE','#9ce6df');for(const k of Object.keys(LW_TOOLS))lwSay(p,LW_TOOLS[k].name+' — '+LW_TOOLS[k].desc);lwSay(p,'Player combat is opt-in. Relics found in rare loot use the same USE control.');};
const finalCommandBefore12=playerCommand;playerCommand=function(p,cmd){const a=String(cmd||'').replace(/^\//,'').trim().split(/\s+/),c=(a[0]||'').toLowerCase(),s=LW.players[p];if(c==='claim')return false;if(c==='top'||c==='playtime'||c==='mined'){try{const ranks=plRanks12();lwSay(p,'GLOBAL LEADERBOARD','#ffe19a');for(const j of c==='playtime'?[0]:c==='mined'?[1]:[0,1]){lwSay(p,j?'LUCKY BLOCKS MINED':'PLAYTIME',j?'#9de7cb':'#acd7ff');for(const [i,q]of ranks[j].entries())lwSay(p,(i+1)+'. '+q[1]+' — '+(j?plComma12(q[3]):honTime9(q[2])));}lwSay(p,'All recorded players in this Lucky world, including offline leaders.');}catch(e){lwError('leaderboard',e);lwSay(p,'The leaderboard is reconnecting. Saved scores are kept.');}return true;}
 if(c==='stats'||c==='loot'){if(!s||s.blocked)return true;try{const q=plLoadPlayer12(p),bag=rwStats12(p);lwSay(p,plTitle12(s.data.mined)+' · '+plComma12(s.data.mined)+' blocks mined · '+honTime9(q.ms)+' played.','#b5e8de');lwSay(p,'Biomes found: '+q.progress.biomes.toString(2).replace(/0/g,'').length+'/8'+(bag.units?' · Satchel: '+plComma12(bag.units)+' items, delivered automatically.':'.'));}catch(e){lwError('player stats',e);}return true;}
 if(c==='nature'){lwSay(p,LAND12.done?'The nearby landscape is ready.':'Nearby terrain and structures refresh automatically as their chunks load.');return true;}if(c==='webmode'){lwSpiderPlayer(p).mode='reel';lwSay(p,'Web pull ready. Tap to attach; tap again to release.');return true;}return finalCommandBefore12(p,cmd);};
const finalJoinBefore12=onPlayerJoin;onPlayerJoin=function(p,...args){const v=finalJoinBefore12(p,...args);if(LW.players[p]&&!LW.players[p].blocked)try{plLoadPlayer12(p);rwLoad12(p);plNativeKit12(p);rwSweep12(p);lwWinterApply5(p);plHud12(p);P12.nextBoard=0;}catch(e){lwError('arrival',e);}return v;};
function plStatues12(){const top=plRanks12()[0].slice(0,3),stamp=JSON.stringify(top.map(q=>[q[0],q[1],Math.floor(q[2]/60000)]));if(P12.statueStamp===stamp&&HON9.statues.length===3)return;for(const id of HON9.statues)lwDeleteMesh(id);HON9.statues=[];const podium=[{x:0,y:52},{x:-4,y:51},{x:4,y:50}];for(let i=0;i<3;i++){const q=top[i],a=podium[i],live=q&&api.getPlayerIds().find(p=>lwTry(()=>lwDb(p),null)===q[0]),old=q&&HON9.top.find(s=>s.id===q[0]),skin=live?honSkin9(live):old?.skin||{},opts={size:1,pose:'standing',textures:skin,hideDist:60};if(lwArgSize(opts)>740)continue;const id=lwTry(()=>api.attemptCreateMeshEntity('Person',opts,''),null);if(!id)continue;SP.meshes[id]=true;HON9.statues.push(id);api.setPosition(id,a.x+.5,a.y,11.5);lwTry(()=>api.setEntityRotation(id,0,Math.PI,0));honName9(id,q?(i+1)+'. '+q[1].slice(0,20):'Your place here',q?honTime9(q[2]):'Play to join the leaders',i===0?'#ffe097':'#d4eff0');}P12.statueStamp=HON9.statues.length===3?stamp:'';}
const finalTickBefore12=tick;tick=function(ms){finalTickBefore12(ms);if(!LW.ready)return;const elapsed=Math.round(lwClamp(Number(ms)||50,1,1000));P12.clock+=elapsed;rwTick12();const ids=api.getPlayerIds();
 // Cheap counters stay exact for every spawned player. Expensive care and
 // checkpoints are round-robin, so a crowded join cannot synchronize them.
 for(const p of ids){const s=LW.players[p];if(!s||s.blocked||!s.spawned)continue;try{const q=plLoadPlayer12(p);q.ms+=elapsed;if(s.data.mined!==q.mined){if(P12.clock>=(q.gainUntil||0)){q.gain=0;q.gainUntil=P12.clock+650;}q.gain+=Math.max(0,s.data.mined-q.mined);q.mined=s.data.mined;q.pulse=P12.clock+650;}}catch(e){lwError('player counters',e);}}
 for(let i=0;i<Math.min(4,ids.length);i++){const p=ids[(P12.workCursor+i)%ids.length],s=LW.players[p],q=P12.players[p];if(!s||s.blocked||!s.spawned||!q)continue;try{if(P12.clock>=(q.uiDue||0)){q.uiDue=P12.clock+500;plMilestones12(p,q);plHud12(p);}if(P12.clock>=(q.careDue||0)){q.careDue=P12.clock+2000;plDiscover12(p,q);rwSweep12(p);plNativeKit12(p);}}catch(e){lwError('player care',e);}}P12.workCursor=ids.length?(P12.workCursor+4)%ids.length:0;
 if(ids.length){const p=ids[P12.saveCursor%ids.length],q=P12.players[p];P12.saveCursor=(P12.saveCursor+1)%ids.length;if(q&&(q.requestSave||P12.clock-q.saved>=30000))try{plSavePlayer12(p);q.requestSave=false;}catch(e){lwError('player checkpoint',e);}}
 if(P12.clock>=P12.nextBoard&&ids.some(p=>{const a=api.getPosition(p);return a&&Math.hypot(a[0],a[2])<62;})){P12.nextBoard=P12.clock+10000;lwTry(()=>plBoards12());lwTry(()=>plStatues12());}lwTry(()=>plSpawnFx12());lwTry(()=>plLandmarkFx12());if(P12.rankDirty&&LW.frames%100===0)lwTry(()=>{P12.ranks=plRanks12();lwLobbyWrite('lww_ranks12',JSON.stringify(P12.ranks));P12.rankDirty=false;});};
const finalMineBefore12=onPlayerAttemptChangeBlock;onPlayerAttemptChangeBlock=function(p,x,y,z,from,to){if(Math.hypot(x,z)<=24&&y>=45&&y<=70)return 'preventChange';return finalMineBefore12(p,x,y,z,from,to);};
const finalLeaveBefore12=onPlayerLeave;onPlayerLeave=function(p,...args){try{plSavePlayer12(p);}catch(e){lwError('departure save',e);}const v=finalLeaveBefore12(p,...args);delete P12.players[p];delete REW12.bags[p];delete REW12.retry[p];delete REW12.notices[p];return v;};
const finalSaveBefore12=doPeriodicSave;doPeriodicSave=function(...args){finalSaveBefore12(...args);for(const p of api.getPlayerIds())if(P12.players[p])P12.players[p].requestSave=true;};
const finalCloseBefore12=onClose;onClose=function(...args){for(const p of Object.keys(P12.players))lwTry(()=>plSavePlayer12(p));for(const id of P12.boards)lwDeleteMesh(id);P12.boards=[];return finalCloseBefore12(...args);};


/* Native building, ordinary inventory movement, owner-authorized mob combat
 * with passive player effects disabled. No player attachments or texture pack. */
const PLAY13={serial:0,auth:Object.create(null),options:Object.create(null),notice:Object.create(null),cursor:0};
function playProtected13(x,y,z,p){return y<=LW_CONFIG.minY+2||spawnArea25(x,z)&&!lwOwner(p);}
function playBlockData13(x,y,z){const d=api.getBlockData(x,y,z)||{};return d.persisted||{};}
// One eligibility check is shared by both native attempt callbacks. Never
// depend on the player callback running before the world callback.
function playBuildReason13(p,x,y,z){
 if(![x,y,z].every(Number.isInteger)||!lwInside(x,z)||y>LW_CONFIG.maxY)return 'That position is outside this world.';
 if(playProtected13(x,y,z,p))return 'The spawn plaza and bottom seal are protected. Build outside the plaza.';
 if(!lwPlayable(p))return 'Building is waiting for your safe arrival or save recovery.';
 if(!lwLoaded(x,y,z))return 'That chunk is not loaded yet.';
 const at=api.getPosition(p);if(!at||Math.hypot(x+.5-at[0],y+.5-at[1]-1,z+.5-at[2])>8)return 'Move closer to place that block.';
 if(lwReceiptHeld(p,api.getSelectedInventorySlotI(p)))return 'That item is still being saved. Other acknowledged materials can be used.';
 lcReadEvents6();if(lcReserved6(x,y,z))return 'A Lucky event is using that space.';
 const e=lwReadChunk(...lwCoords(x,z));if(e.data.c===64&&e.checked)return '';
 if(lwColumnCompleteAt(x,z)){const c=lwColumn(x,z),front=Math.min(c.h-4,c.water?c.water.bed-2:c.h-4,c.ravine?c.ravine.floor-1:c.h-4);if(y>=front&&!(c.island&&y>=c.island.bottom&&y<=c.island.top-5))return '';}
 lwEnqueue(...lwCoords(x,z),-100);return 'This column is still generating. It has been prioritised for building.';
}
function playBuildReady13(p,x,y,z){return !playBuildReason13(p,x,y,z);}
function playBuildNotice13(p,x,y,z){if(Date.now()<(PLAY13.notice[p]||0))return;const reason=playBuildReason13(p,x,y,z);if(reason){PLAY13.notice[p]=Date.now()+2000;lwSay(p,reason,'#ffd7a0');}}
function playBuildTransition13(from,to){return typeof from==='string'&&typeof to==='string'&&from!==to&&to!=='Air'&&(from==='Air'||from.includes('Slab')&&to.includes('Slab'));}
function playSyncOptions13(p){const s=LW.players[p];if(!LW.ready||!s||s.blocked||Date.now()<(PLAY13.options[p]||0))return;for(const k of ['canChange','useInventory']){if(api.getClientOption(p,k)!==true)api.setClientOption(p,k,true);LW.ui[p+'|'+k]='true';}PLAY13.options[p]=Date.now()+2000;}
function playAuthorize13(p,x,y,z,from,to){PLAY13.auth[[x,y,z]]={db:lwDb(p),from,to,until:Date.now()+2000};}
function playBuildAckLive13(ack){if(!ack.startsWith('build13:'))return false;const a=ack.split(':'),xyz=a[1]?.split(',').map(Number);if(a.length!==3||!xyz||xyz.length!==3||!xyz.every(Number.isInteger))return true;if(!lwLoaded(...xyz))return true;return lwTry(()=>playBlockData13(...xyz).lwwBuildId13===a[2],true);}
function playBreakLucky13(p,x,y,z,from){if(!playBuildReady13(p,x,y,z)||api.getBlock(x,y,z)!==from)return 'preventChange';const d=playBlockData13(x,y,z);if(!d.lwwBuild13||!d.lwwBuildId13)return 'preventChange';const db=lwDb(p);if(d.lwwBuildBreak13&&d.lwwBuildBreak13!==db)return 'preventChange';try{const held=Object.assign({},d,{lwwBuildBreak13:db});api.setBlockData(x,y,z,{persisted:held});const ack='build13:'+x+','+y+','+z+':'+d.lwwBuildId13;rwDeposit12(p,{item:from},1,ack);lwWrite([x,y,z],[x,y,z],'Air');if(api.getBlock(x,y,z)!=='Air')throw Error('Placed block removal unconfirmed');return 'preventChange';}catch(e){lwError('building material return',e);return 'preventChange';}}
const playMineBefore13=lwMine;lwMine=function(p,x,y,z,from,to){if(to==='Air'&&LW_LUCKY.includes(from)&&playBlockData13(x,y,z).lwwBuild13)return playBreakLucky13(p,x,y,z,from);return playMineBefore13(p,x,y,z,from,to);};
const playAttemptBefore13=onPlayerAttemptChangeBlock;onPlayerAttemptChangeBlock=function(p,x,y,z,from,to,...rest){try{if(playProtected13(x,y,z,p)){if(to!=='Air')playBuildNotice13(p,x,y,z);return 'preventChange';}const d=playBlockData13(x,y,z);if(to!=='Air'){if(!playBuildReady13(p,x,y,z)){playBuildNotice13(p,x,y,z);return 'preventChange';}if(!playBuildTransition13(from,to))return 'preventChange';if(lcReserved6(x,y,z))return 'preventChange';playAuthorize13(p,x,y,z,from,to);return;}
 if(d.lwwBuild13){if(!playBuildReady13(p,x,y,z))return 'preventChange';if(LW_LUCKY.includes(from))return playBreakLucky13(p,x,y,z,from);playAuthorize13(p,x,y,z,from,to);return;}
 if(!LW_LUCKY.includes(from)&&from!=='Air'&&from!=='Water'&&from!=='Cobweb'&&from!=='Loot Chest'){if(!playBuildReady13(p,x,y,z)||lcReserved6(x,y,z))return 'preventChange';playAuthorize13(p,x,y,z,from,to);return;}
 return playAttemptBefore13(p,x,y,z,from,to,...rest);}catch(e){lwError('building check',e);return 'preventChange';}};
const playChangeBefore13=onPlayerChangeBlock;onPlayerChangeBlock=function(p,x,y,z,from,to,...rest){try{if(playProtected13(x,y,z,p))return 'preventChange';if(to!=='Air'){if(!playBuildReady13(p,x,y,z)||from!=='Air'&&!(String(from).includes('Slab')&&String(to).includes('Slab'))||lcReserved6(x,y,z))return 'preventChange';const existing=playBlockData13(x,y,z),id=Date.now().toString(36)+'-'+(++PLAY13.serial).toString(36),data={persisted:Object.assign({},existing,{lwwBuild13:lwDb(p),lwwBuildId13:id})};lwAssertArg(data,'placed block metadata');playAuthorize13(p,x,y,z,from,to);
 // Documented before-commit callback: our block is preserved while the engine
 // still performs normal inventory charges. We never give free placement items.
 let wrote=false;try{lwWrite([x,y,z],[x,y,z],to);wrote=true;api.setBlockData(x,y,z,data);}catch(e){if(wrote){try{lwWrite([x,y,z],[x,y,z],from);if(Object.keys(existing).length)api.setBlockData(x,y,z,{persisted:existing});}catch(rollback){lwError('placement metadata retry',rollback);return;}}throw e;}return;}
 const d=playBlockData13(x,y,z);if(d.lwwBuild13&&LW_LUCKY.includes(from))return playBreakLucky13(p,x,y,z,from);if(d.lwwBuild13||!LW_LUCKY.includes(from)&&!['Air','Water','Cobweb','Loot Chest'].includes(from)){if(!playBuildReady13(p,x,y,z)||lcReserved6(x,y,z))return 'preventChange';playAuthorize13(p,x,y,z,from,to);return;}return playChangeBefore13(p,x,y,z,from,to,...rest);}catch(e){lwError('building commit',e);return 'preventChange';}};
const playWorldBefore13=onWorldAttemptChangeBlock;onWorldAttemptChangeBlock=function(x,y,z,from,to,db,...rest){
 if(LW.writeDepth)return;
 const q=PLAY13.auth[[x,y,z]];
 if(q&&q.until>=Date.now()&&q.db===db&&q.to===to&&(q.from===from||from===to)&&!playProtected13(x,y,z,spawnPlayer25(db)))return;
 // Handle world-first preflight too; relative gate ordering is not specified. Resolve
 // a real online initiator and validate the CURRENT target; no null/game-code
 // exemption, no creative/free-item grants, and no Lucky-mining side effects.
 if(typeof db==='string'&&db&&api.getPlayerIds().length)try{
  const p=api.getPlayerIds().find(id=>LW.players[id]&&!LW.players[id].blocked&&lwDb(id)===db);
  if(p!=null&&api.getBlock(x,y,z)===from){
   if(!playBuildReady13(p,x,y,z)){if(to!=='Air')playBuildNotice13(p,x,y,z);return 'preventChange';}
   const ordinaryBreak=to==='Air'&&from!=='Air'&&!LW_LUCKY.includes(from)&&!['Water','Cobweb','Loot Chest'].includes(from);
   if(playBuildTransition13(from,to)||ordinaryBreak){playAuthorize13(p,x,y,z,from,to);return;}
  }
 }catch(e){lwError('world building check',e);}
 return playWorldBefore13(x,y,z,from,to,db,...rest);
};
// Only unacknowledged grants are locked. Native tools can be shifted, swapped,
// split, stored in containers or dropped just like ordinary inventory items.
function playMoveGuard13(p,start,end,from){const s=LW.players[p];if(!s||s.blocked)return 'preventChange';const a=[start,end].filter(Number.isInteger),lo=Math.max(0,Math.min(...a)),hi=Math.min(45,Math.max(...a));if(Number.isInteger(from)&&from>=0&&from<46&&lwReceiptHeld(p,from))return 'preventChange';for(let i=lo;i<=hi;i++)if(lwReceiptHeld(p,i))return 'preventChange';}
lwInvGuard=function(p,a,b){return playMoveGuard13(p,b,b,a);};
onPlayerMoveInvenItem=function(p,from,start,end){return playMoveGuard13(p,start,end,from);};
onPlayerMoveItemIntoIdxs=function(p,start,end,from){return playMoveGuard13(p,start,end,from);};
onPlayerSwapInvenSlots=function(p,a,b){return playMoveGuard13(p,b,b,a);};
onPlayerMoveInvenItemWithAmt=function(p,a,b){return playMoveGuard13(p,b,b,a);};
onPlayerMoveItemOutOfInventory=function(p,name,n,i){if(lwReceiptHeld(p,i))return 'preventChange';};
onPlayerDropItem=function(p,x,y,z,name,n,i){if(lwReceiptHeld(p,i))return 'preventDrop';};
const playTargetBefore13=lwCanTarget;lwCanTarget=function(a,b){if(!LW.players[b]){const owner=lwTry(()=>api.getMobSetting(b,'ownerDbId'),null);if(owner)return lwPlayable(a)&&lwAlive(b)&&lwTry(()=>lwDb(a)===owner,false);}return playTargetBefore13(a,b);};
onPlayerDamagingMob=function(a,b,n,item){if(!lwPlayable(a))return 'preventDamage';const owner=lwTry(()=>api.getMobSetting(b,'ownerDbId'),null);if(owner&&lwTry(()=>lwDb(a)!==owner,true))return 'preventDamage';return lcMobBefore6(a,b,n,item);};
// Compatibility entry points are inert: no passive effects or particles.
function playWeaponAura13(){return null;}
function playAuraTick13(){}
const playJoinBefore13=onPlayerJoin;onPlayerJoin=function(p,...args){delete PLAY13.options[p];const v=playJoinBefore13(p,...args);lwTry(()=>playSyncOptions13(p));return v;};
const playLeaveBefore13=onPlayerLeave;onPlayerLeave=function(p,...args){delete PLAY13.options[p];delete PLAY13.notice[p];for(const key of Object.keys(PLAY13.auth))if(PLAY13.auth[key].db===LW.players[p]?.id)delete PLAY13.auth[key];return playLeaveBefore13(p,...args);};
const playTickBefore13=tick;tick=function(ms){playTickBefore13(ms);if(!LW.ready)return;const ids=api.getPlayerIds();for(let i=0;i<Math.min(4,ids.length);i++)lwTry(()=>playSyncOptions13(ids[(PLAY13.cursor+i)%ids.length]));PLAY13.cursor=ids.length?(PLAY13.cursor+Math.min(4,ids.length))%ids.length:0;if(LW.frames%40===0)for(const key of Object.keys(PLAY13.auth))if(PLAY13.auth[key].until<Date.now())delete PLAY13.auth[key];};


/* Reduced, burst-limited active effects. No passive player emitters. Compact official particle fields only;
 * broadcast calls deliberately omit clientPredictedBy (which hides self FX). */
const FX14={calls:0,failed:0,lastError:'',mineAt:Object.create(null),mineFrame:-1,mineCount:0,presetAt:Object.create(null),snowCarry:0,testAt:Object.create(null),skipped:0,omens:[],omenSeq:0,omenCursor:0,frame:-1,budget:0};
function fxRound14(n){return Math.round(n*100)/100;}
function fxSend14(opts,snow){try{if(!opts||![opts.pos1,opts.pos2].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))throw Error('Invalid particle position');if(FX14.frame!==LW.frames){FX14.frame=LW.frames;FX14.budget=0;}if(FX14.budget>=32){FX14.skipped++;return false;}FX14.budget++;
 if(Number.isInteger(opts.manualEmitCount)){let n;if(snow){const scaled=opts.manualEmitCount*6+FX14.snowCarry;n=Math.floor(scaled/10);FX14.snowCarry=scaled%10;}else n=Math.max(1,Math.round(opts.manualEmitCount*.6));opts=Object.assign({},opts,{manualEmitCount:n});}lwAssertArg(opts,'native visual');api.playParticleEffect(opts);FX14.calls++;return true;}catch(e){FX14.failed++;FX14.lastError=String(e&&e.message||e);lwError('particles',e);return false;}}

function fxPreset14(id,at){if(!Array.isArray(at)||at.length!==3||!at.every(Number.isFinite))return false;return fxSend14({presetId:id,pos1:at.map(fxRound14),pos2:at.map(fxRound14)});}
plFx12=function(at,color,count,size,texture){if(!Array.isArray(at)||at.length!==3||!at.every(Number.isFinite)||!Array.isArray(color)||color.length!==3||!color.every(Number.isFinite))return false;const q=at.map(fxRound14),rgb=color.map(v=>Math.round(lwClamp(v,0,255))),s=fxRound14(Math.max(.09,size||.15)),opts={pos1:q,pos2:q,dir1:[-1,-.2,-1],dir2:[1,1.2,1],texture:texture||'square_particle',minLifeTime:.45,maxLifeTime:.9,minEmitPower:.35,maxEmitPower:1.25,minSize:s,maxSize:fxRound14(s*1.6),manualEmitCount:Math.min(80,Math.max(1,count||12)),gravity:[0,.15,0],colorGradients:[{timeFraction:0,minColor:[...rgb,1],maxColor:[...rgb,1]},{timeFraction:1,minColor:[...rgb,0],maxColor:[...rgb,0]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}],blendMode:1};if(fxSend14(opts))return true;return fxPreset14('aura',q);};
lwBurst4=function(at,color,count,size){return plFx12(at,color,count,Math.max(.14,size||.15),'critical_hit');};
lwOpening5=function(p,x,y,z,b){if(Date.now()<(FX14.mineAt[p]||0))return;if(FX14.mineFrame!==LW.frames){FX14.mineFrame=LW.frames;FX14.mineCount=0;}if(FX14.mineCount>=4)return;FX14.mineCount++;FX14.mineAt[p]=Date.now()+140;const at=[x+.5,y+.65,z+.5],family=lwArtFamily5(b),tier=lwArtTier5(b),color=hexRGB5(lwTierStyle6(b).accent);plFx12(at,color,22+tier*8,.15,'critical_hit');if((family.id==='evil'||tier>=2)&&Date.now()>=(FX14.presetAt[p]||0)){FX14.presetAt[p]=Date.now()+600;fxPreset14(family.id==='evil'?'purpleFirecrackerSmall':'yellowFirecrackerSmall',at);}lwSound5(p,tier>=2?'exp_levelup':'exp_collect',at,tier>=2?.35:.16);};
lwBreakFx=function(p,x,y,z,b){return lwOpening5(p,x,y,z,b);};
// Used by legacy tools too: no alternate tiny, silently failing emitters.
// Passive weapon/tool visuals have been removed.
// Native snowy daylight stays; restore the documented velocity gradient so
// all custom emitters share the same tested schema.
const snowBefore14=lwSnow5;lwSnow5=function(p,at){const q=at.map(fxRound14),opts={pos1:[q[0]-10,q[1]+5,q[2]-10],pos2:[q[0]+10,q[1]+11,q[2]+10],dir1:[-.12,-1,-.08],dir2:[.2,-.75,.12],texture:'square_particle',minLifeTime:5,maxLifeTime:7,minEmitPower:1.1,maxEmitPower:1.7,minSize:.08,maxSize:.16,manualEmitCount:48,gravity:[.06,-.22,.025],colorGradients:[{timeFraction:0,minColor:[223,245,255,.9],maxColor:[255,255,255,1]},{timeFraction:1,minColor:[223,245,255,0],maxColor:[255,255,255,0]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}],blendMode:1};fxSend14(opts,true);};
function fxOmen14(p,t,o){if(!lwPlayable(p)||FX14.omens.some(q=>q.p===p))return;const at=api.getPosition(p);FX14.omens=FX14.omens.filter(q=>q.p!==p);if(FX14.omens.length>=16){plFx12(lwVAdd(at,[0,1,0]),[240,70,139],32,.4,'scary_face');return;}const face=lwFace(p),flat=face?lwUnit([face.dir[0],0,face.dir[2]]):[0,0,1],center=lwVAdd(at,lwVMul(flat,1.7));center[1]=at[1];const id=++FX14.omenSeq;FX14.omens.push({id,p,at:center,start:P12.clock,next:0,tier:o.tier||0,last:-1});lwSay(p,'BAD OMEN — leave the violet ring before it breaks.','#ff98bf');fxPreset14('purpleFirecrackerLarge',lwVAdd(center,[0,1,0]));lwSound5(p,'exp_collect',center,.6);}
const activateBefore14=lcActivate6;lcActivate6=function(p,t,o){if(o.family==='evil'){fxOmen14(p,t,o);if(o.event==='ambush')return activateBefore14(p,t,o);return true;}return activateBefore14(p,t,o);};
function fxOmenTick14(){const all=FX14.omens.slice(),batch=[];for(let i=0;i<Math.min(2,all.length);i++)batch.push(all[(FX14.omenCursor+i)%all.length]);FX14.omenCursor=all.length?(FX14.omenCursor+2)%all.length:0;for(const q of batch){const age=P12.clock-q.start;if(!lwPlayable(q.p)){FX14.omens=FX14.omens.filter(v=>v!==q);continue;}if(age>=3000){const at=lwVAdd(q.at,[0,.45,0]);fxPreset14('purpleFirecrackerLarge',at);plFx12(at,[255,93,169],64,.32,'critical_hit');const p=api.getPosition(q.p);if(p&&Math.hypot(p[0]-q.at[0],p[2]-q.at[2])<3&&Math.abs(p[1]-q.at[1])<3){const hp=api.getHealth(q.p);if(hp>1)api.applyHealthChange(q.p,-Math.min(hp-1,5+q.tier*2));lwSay(q.p,'The omen caught you. The ring marks its reach.','#ff98bf');}FX14.omens=FX14.omens.filter(v=>v!==q);continue;}if(P12.clock<q.next)continue;q.next=P12.clock+240;const phase=Math.floor(age/1000),color=age>2000?[255,78,126]:[190,106,255];for(let k=0;k<8;k++){const a=k*Math.PI/4+age/1800;plFx12(lwVAdd(q.at,[Math.cos(a)*3,.12,Math.sin(a)*3]),color,2,.19,'square_particle');}const f=lwFace(q.p),towards=f?lwUnit(lwVSub(f.from,q.at)):[0,0,1];plFx12(lwVAdd(q.at,[towards[0]*.15,1.45,towards[2]*.15]),[230,113,255],1,1.15,'scary_face');if(q.last!==phase){q.last=phase;lwSay(q.p,String(3-phase)+'…','#ffb4d4');}}}
const commandBefore14=playerCommand;playerCommand=function(p,cmd){const c=String(cmd).replace(/^\//,'').trim().toLowerCase();if(c==='effects'||c==='fx'){if(Date.now()<(FX14.testAt[p]||0))return true;FX14.testAt[p]=Date.now()+2000;const f=lwFace(p);if(f){const a=lwVAdd(f.from,lwVMul(f.dir,2));const start=FX14.calls;plFx12(a,[255,210,99],36,.28,'critical_hit');fxPreset14('yellowFirecrackerLarge',a);lwSay(p,FX14.calls>start?'Effects test sent in front of you. If both flashes are invisible, check the client visual settings.':'The native particle API rejected the test: '+FX14.lastError,'#ffe19a');}return true;}return commandBefore14(p,cmd);};
const fxTickBefore14=tick;tick=function(ms){fxTickBefore14(ms);if(LW.ready)lwTry(()=>fxOmenTick14());};
const fxLeaveBefore14=onPlayerLeave;onPlayerLeave=function(p,...a){FX14.omens=FX14.omens.filter(q=>q.p!==p);delete FX14.mineAt[p];delete FX14.presetAt[p];delete FX14.testAt[p];return fxLeaveBefore14(p,...a);};
const fxCloseBefore14=onClose;onClose=function(...a){FX14.omens=[];return fxCloseBefore14(...a);};


/* A single authored silhouette: broken crescent, warm centre, cold shards.
 * Front is +Z from the landing. Mining podium mirrors it on the -Z side. */
const SH14={oldSpawn:plSpawn12,oldVoxel:plVoxel12,stamp:'',shards:[[-30,-16,55,12,5],[-36,9,61,16,4],[-23,29,65,11,3],[27,26,58,13,4],[34,-12,66,18,4],[10,-38,60,14,4],[-7,42,70,10,3]],statueStamp:'',boardSlots:[],statueSlots:[]};
function shPodium14(x,y,z){for(const side of [-1,1])if(Math.abs(z-side*11)<=1){for(const q of [{x:0,h:3,b:9},{x:-4,h:2,b:10},{x:4,h:1,b:11}])if(Math.abs(x-q.x)<=1&&y>=49&&y<=48+q.h)return y===48+q.h?q.b:5;}return null;}
plSpawn12=function(x,y,z){const r=Math.hypot(x,z),a=Math.abs(x),b=Math.abs(z);if(r>24)return null;if(y>=45&&y<=48){if(y<48)return 5;if(r>22)return [3,6,7,10,11,20][Math.floor((Math.atan2(z,x)+Math.PI)*3/Math.PI)%6];if(a<=1||b<=1)return 20;if(r>20)return 10;if(Math.abs(r-16)<.65&&a>3&&b>3)return 10;const sector=Math.floor((Math.atan2(z,x)+Math.PI)*3/Math.PI)%6;return r<7?5:[5,3,6,7,10,20][sector];}if(y<49||y>70)return null;const pod=shPodium14(x,y,z);if(pod!==null)return pod;
 // Off-centre fractured crescent: no repeated corner towers or checkerboard.
 const dx=x+11,dz=z+1,ring=Math.sqrt(dx*dx+Math.pow((y-54)*.9,2)),angle=Math.atan2(y-54,dx),accent=[3,6,7,10,11,20][Math.floor((angle+Math.PI)*3/Math.PI)%6];
 if(Math.abs(dz)<=1&&ring>=3.5&&ring<=4.8&&!(dx>1&&y<55)&&!(y>=58&&x<=-13&&x>=-14)){if(Math.abs(dz)===1)return accent;return ring<4.1?11:5;}
 if(x>=-14&&x<=-8&&z>=-2&&z<=0&&y>=49&&y<=50)return 5;
 // Suspended gold core, visibly cracked rather than an anonymous diamond.
 const core=Math.abs(x+11)+Math.abs(z+1)+Math.abs(y-55);if(core<=1&&!(x===-11&&y===55))return y===56?9:6;
 // The east counterweight is a low split plinth, leaving both views unobstructed.
 if(x>=14&&x<=18&&b<=2&&y<=50)return (x===16&&z===0)?11:5;
 if(x>=15&&x<=17&&b<=1&&y>=54&&y<=56&&Math.abs(x-16)+b+Math.abs(y-55)<=1)return 10;
 return -1;};
function shLandmark14(x,y,z){const r=Math.hypot(x,z);if(r<25||r>58)return null;
 for(let i=0;i<SH14.shards.length;i++){const [X,Z,H,height,width]=SH14.shards[i],dy=y-H;if(dy< -height||dy>4)continue;const drift=Math.floor(dy/6),dx=x-X-drift,dz=z-Z,a=Math.abs(dx),b=Math.abs(dz),tip=dy<0?Math.max(0,width+Math.floor(dy/3)):Math.max(0,width-dy);if(a+b<=tip){const edge=a+b===tip;return edge&&(dx===0||dz===0)||((dx+dy)%5===0&&b<=1)?11:i%3===0?10:5;}}
 // Three broken ribs grow out of the terrain rather than eight cloned pylons.
 for(const q of [[-36,-4,57],[29,16,54],[10,-39,56]]){const dx=x-q[0],dz=z-q[1],v=y-q[2],rr=Math.hypot(dx,v*.82);if(Math.abs(dz)<=1&&v>=0&&v<=19&&rr>=12&&rr<=14&&!(dx>3&&v>10)&&!(dx< -7&&v>14))return Math.abs(dz)===1?5:11;}
 return null;}
plVoxel12=function(x,y,z,c,features){const v=SH14.oldVoxel(x,y,z,c,features);if(Math.hypot(x,z)<=24)return v;const k=shLandmark14(x,y,z);return k===null?v:k;};
// Terrain refresh uses the previous kernel to distinguish genuine old mining
// holes from old sky. Journal bits and placed-block metadata still win.
function shPriorVoxel14(x,y,z,e){return e.data.r===7?SH14.oldVoxel(x,y,z):landVoxelBefore12(x,y,z,null,null,e.data.r);}
function shPersonOpts16(skin){const opts={size:1,pose:'standing',textures:Object.assign({},skin),hideDist:70};for(const part of ['back','hat','eyebrows','eyes','shoes','legs','body','head']){if(lwArgSize(opts)<=740)break;delete opts.textures[part];}return opts;}
function shEntityLive16(id){return !!id&&!!SP.meshes[id]&&!!lwTry(()=>api.getPosition(id),null);}
plBoards12=function(){const ranks=plRanks12();for(let j=0;j<2;j++){const rows=ranks[j].slice(0,5),lines=rows.map((q,i)=>(i+1)+'. '+q[1].replace(/[\r\n\t]/g,' ').slice(0,15)+'   '+(j?plComma12(q[3]):honTime9(q[2]))).join('\n')||'Your place is waiting.',subtitle=(j?'BLOCKS MINED':'PLAYTIME')+'\n'+lines,color=j?'#90efd7':'#ffe09a';let slot=SH14.boardSlots[j];if(!slot||!shEntityLive16(slot.id)){if(slot?.id)lwDeleteMesh(slot.id);const id=plBoardMesh12([.5,57,(j?-1:1)*16.5],'GLOBAL LEADERBOARD',subtitle,color,true);slot=SH14.boardSlots[j]={id,label:''};}if(slot.id&&slot.label!==subtitle){if(honName9(slot.id,'GLOBAL LEADERBOARD',subtitle,color))slot.label=subtitle;}}
 P12.boards=SH14.boardSlots.map(q=>q?.id).filter(Boolean);P12.boardStamp=JSON.stringify(ranks);};
plStatues12=function(){const ranks=plRanks12(),podium=[{x:0,y:52},{x:-4,y:51},{x:4,y:50}],online=api.getPlayerIds();for(let j=0;j<2;j++)for(let i=0;i<3;i++){const index=j*3+i,q=ranks[j][i],a=podium[i],live=q&&online.find(p=>lwTry(()=>lwDb(p),null)===q[0]),old=q&&HON9.top.find(s=>s.id===q[0]),skin=live?honSkin9(live):old?.skin||{},opts=shPersonOpts16(skin),look=JSON.stringify([q?.[0]||'',opts.textures]),title=q?(i+1)+'. '+q[1].replace(/[\r\n\t]/g,' ').slice(0,20):(i+1)+'. Your place here',subtitle=q?(j?plComma12(q[3])+' mined':honTime9(q[2])+' played'):(j?'Mine to take this place':'Play to take this place'),color=i===0?'#ffe097':j?'#a9efdb':'#d4eff0',label=title+'|'+subtitle;let slot=SH14.statueSlots[index];
 if(!slot||slot.look!==look||!shEntityLive16(slot.id)){if(slot?.id)lwDeleteMesh(slot.id);slot=SH14.statueSlots[index]={id:null,look,label:''};if(lwArgSize(opts)<=740){const id=lwTry(()=>api.attemptCreateMeshEntity('Person',opts,''),null);if(id){slot.id=id;SP.meshes[id]=true;api.setPosition(id,a.x+.5,a.y,j?-10.5:11.5);lwTry(()=>api.setEntityRotation(id,0,j?0:Math.PI,0));}}}
 if(slot.id&&slot.label!==label){if(honName9(slot.id,title,subtitle,color))slot.label=label;}}
 HON9.statues=SH14.statueSlots.map(q=>q?.id).filter(Boolean);SH14.statueStamp=JSON.stringify(ranks);};
plSpawnFx12=function(){if(LW.frames%12!==0||!api.getPlayerIds().some(p=>{const q=api.getPosition(p);return q&&Math.hypot(q[0],q[2])<52;}))return;const angle=P12.clock/1000;for(let i=0;i<2;i++){const a=angle+i*Math.PI;plFx12([-10.5+Math.cos(a)*2.2,54.5+Math.sin(a)*2.2,-.5],i?[236,158,214]:[113,224,255],9,.16,'square_particle');}};
const shLandmarkFxBefore14=plLandmarkFx12;plLandmarkFx12=function(){shLandmarkFxBefore14();if(LW.frames%24!==0)return;const at=api.getPlayerIds().map(p=>api.getPosition(p)).find(q=>q&&Math.hypot(q[0],q[2])<60);if(!at)return;const i=Math.floor(P12.clock/1200)%SH14.shards.length,[x,z,y]=SH14.shards[i];plFx12([x+.5,y+2,z+.5],[128,235,246],12,.24,'square_particle');};
// Make "front" reproducible on join and /spawn instead of depending on the
// player's previous camera heading. Looking back reveals the mining podium.
const shSpawnBefore14=lwSafeSpawn;lwSafeSpawn=function(p){const ok=shSpawnBefore14(p);if(ok)lwTry(()=>api.setCameraDirection(p,[0,0,1]));return ok;};


/* Real nonzero-quantity overflow items, not collect-only markers. The old
 * satchel format remains a durable retry buffer if the native drop limit is hit. */
const GROUND14={live:Object.create(null),liveUntil:Object.create(null),liveCursor:0,creating:null,frame:-1,created:0,notice:Object.create(null),unlock:Object.create(null),unlockCursor:0};
function groundRemember16(root,id){GROUND14.live[root]=id;if(!GROUND14.liveUntil[root])GROUND14.liveUntil[root]=Date.now()+300000;}
function groundForget16(root){delete GROUND14.live[root];delete GROUND14.liveUntil[root];}
function groundBudget14(){if(GROUND14.frame!==LW.frames){GROUND14.frame=LW.frames;GROUND14.created=0;}return GROUND14.created<4;}
const GROUND_LOCK17=Object.create(null);
function groundLockPlayer17(p,id){const row=GROUND_LOCK17[id]||(GROUND_LOCK17[id]=Object.create(null));if(row[p])return;api.setCantPickUpItem(p,id);row[p]=1;}
function groundBlock14(id){for(const p of api.getPlayerIds())groundLockPlayer17(p,id);}
function groundUnlock14(id){const row=GROUND_LOCK17[id];if(!row)return;let failed=false;for(const p of Object.keys(row)){if(!api.getPlayerIds().includes(p)){delete row[p];continue;}try{api.resetCanPickUpItem(p,id);delete row[p];}catch(e){failed=true;}}if(!Object.keys(row).length)delete GROUND_LOCK17[id];if(failed)throw Error('Some pickup unlocks are retrying');}
function groundAt14(p){const a=api.getPosition(p);if(!a||!lwPlayable(p)||!lwLoaded(...a.map(Math.floor)))return null;return [fxRound14(a[0]),fxRound14(a[1]+.6),fxRound14(a[2])];}
const groundCreatedBefore14=typeof onItemDropCreated==='function'?onItemDropCreated:null;onItemDropCreated=function(id,...args){if(GROUND14.creating){groundRemember16(GROUND14.creating,id);groundBlock14(id);}return groundCreatedBefore14?.(id,...args);};
function groundDrop14(p){const at=groundAt14(p);if(!at||!groundBudget14()||Date.now()<(REW12.retry[p]||0))return false;let b=rwLoad12(p),f=b.flight;if(f&&f.mode!=='drop14'||!f&&!b.rows.length)return false;try{if(!f){const q=JSON.parse(JSON.stringify(b)),r=q.rows[0];q.serial++;q.flight={mode:'drop14',root:'ground14:'+lwSeed+':'+lwDb(p)+':'+q.serial,key:r[0]+'|'+r[2],n:Math.min(r[1],64),item:r[0],attrs:r[2]};rwSave12(p,q);b=q;f=q.flight;}
 let id=GROUND14.live[f.root]||f.id;if(id&&!lwTry(()=>api.getItemDropName(id)===f.item&&api.getPosition(id),null)){groundForget16(f.root);id=null;}
 if(!id){GROUND14.creating=f.root;try{id=api.createItemDrop(...at,f.item,f.n,false,JSON.parse(f.attrs),300000,p,{doPhysics:true,size:.55});}finally{GROUND14.creating=null;}if(!id){const q=JSON.parse(JSON.stringify(b));q.flight=null;rwSave12(p,q);REW12.retry[p]=Date.now()+1000;return false;}GROUND14.created++;groundRemember16(f.root,id);}
 groundBlock14(id);if(f.id!==id){const q=JSON.parse(JSON.stringify(b));q.flight.id=id;q.flight.lockV=17;rwSave12(p,q);b=q;f=q.flight;}
 const q=JSON.parse(JSON.stringify(b)),r=q.rows.find(r=>r[0]+'|'+r[2]===f.key);if(!r||r[1]<f.n)throw Error('Ground reward quantity mismatch; pending escrow retained');r[1]-=f.n;q.rows=q.rows.filter(r=>r[1]>0);q.flight=null;rwSave12(p,q);groundForget16(f.root);GROUND14.unlock[id]=Date.now()+300000;groundUnlock14(id);delete GROUND14.unlock[id];if(P12.clock>=(GROUND14.notice[p]||0)){GROUND14.notice[p]=P12.clock+3500;lwSay(p,'Bag full — extra loot is on the ground.','#ffdf9e');}return true;
 }catch(e){REW12.retry[p]=Date.now()+1000;lwError('physical loot retry',e);return false;}}
const groundDepositBefore14=rwDeposit12;rwDeposit12=function(p,r,n,ack){groundDepositBefore14(p,r,n,ack);if(ack.startsWith(lwSeed+':'))groundDrop14(p);};
const groundTransferBefore14=rwTransfer12;rwTransfer12=function(p){if(Date.now()<(REW12.retry[p]||0))return;const b=rwLoad12(p);if(b.flight?.mode==='drop14')return groundDrop14(p);let free=!!b.flight;for(let i=0;!free&&i<46;i++){const q=api.getItemSlot(p,i);if(!q||q.name==='Air')free=true;}if(!free)return groundDrop14(p);
 groundTransferBefore14(p);const after=rwLoad12(p),f=after.flight;if(f&&f.mode!=='drop14'&&rwCount12(p,f.root,null,f.item)===0){const q=JSON.parse(JSON.stringify(after));q.flight=null;rwSave12(p,q);return groundDrop14(p);}};
// New players cannot pick an unacknowledged escrow drop during a save retry.
const groundJoinBefore14=onPlayerJoin;onPlayerJoin=function(p,...args){const out=groundJoinBefore14(p,...args);let f=REW12.bags[p]?.flight;if(f?.mode==='drop14'&&f.id){pubResumeGround17(p);f=REW12.bags[p]?.flight;if(f?.id&&lwTry(()=>api.getItemDropName(f.id)===f.item,false))groundRemember16(f.root,f.id);}for(const id of Object.values(GROUND14.live))lwTry(()=>groundLockPlayer17(p,id));return out;};
const groundCloseBefore14=onClose;onClose=function(...args){for(const id of Object.values(GROUND14.live))lwTry(()=>api.deleteItemDrop(id));GROUND14.live=Object.create(null);GROUND14.liveUntil=Object.create(null);return groundCloseBefore14(...args);};
// Concise help for the selected Lucky World name.
lwMenu=function(p){lwSay(p,'LUCKY WORLD','#ffe19a');lwSay(p,'Mine Lucky blocks. Follow the rivers and explore the broken skyline.');lwSay(p,'Loot goes into your bag. If it will not fit, it drops at your feet. Pick it up before it despawns.');lwSay(p,'Front podium: playtime. Rear podium: blocks mined. Build beyond the protected plaza.');lwSay(p,'/tools · /kit · /spawn · /stats · /top · /where · /weather on|off · /pvp on|off · /effects');};
const groundSayBefore14=lwSay;lwSay=function(p,text,color){text=String(text).replace(/Extra items stay in your satchel until there is room\./g,'Extra loot drops at your feet.').replace(/Satchel: ([\d,]+) items, delivered automatically\./g,'Waiting loot: $1 items; delivery retries automatically.');return groundSayBefore14(p,text,color);};

const groundTickBefore14=tick;tick=function(ms){groundTickBefore14(ms);if(LW.frames%10!==0)return;const pending=Object.keys(GROUND14.unlock);for(let i=0;i<Math.min(4,pending.length);i++){const id=pending[(GROUND14.unlockCursor+i)%pending.length];if(Date.now()>=GROUND14.unlock[id]){delete GROUND14.unlock[id];delete GROUND_LOCK17[id];continue;}lwTry(()=>{groundUnlock14(id);delete GROUND14.unlock[id];});}GROUND14.unlockCursor=pending.length?(GROUND14.unlockCursor+4)%pending.length:0;
 // Native pending drops expire after five minutes. Remove definite stale IDs
 // from RAM; the owner's saved escrow is never removed by this cleanup.
 const roots=Object.keys(GROUND14.live);for(let i=0;i<Math.min(4,roots.length);i++){const root=roots[(GROUND14.liveCursor+i)%roots.length],id=GROUND14.live[root];if(Date.now()>=(GROUND14.liveUntil[root]||Infinity)||lwTry(()=>api.getItemDropName(id)===null,false))groundForget16(root);}GROUND14.liveCursor=roots.length?(GROUND14.liveCursor+4)%roots.length:0;};
const groundLeaveBefore16=onPlayerLeave;onPlayerLeave=function(p,...args){const out=groundLeaveBefore16(p,...args);delete GROUND14.notice[p];delete GAME6.notice[p];if(LW.dbBuckets)delete LW.dbBuckets['player:'+p];LW.cleanQueue=(LW.cleanQueue||[]).filter(q=>{if(q.scope!=='player'||q.pid!==p)return true;if(LW.cleanSeen)delete LW.cleanSeen[q.scope+'|'+q.pid+'|'+q.key];return false;});return out;};


/* Publication candidate 17: no terrain, seed, loot-RNG or world-save reset.
 * Native acceptance still required. Incremental additions keep old receipts readable. */
const PUB17={version:17,input:Object.create(null),skinLoaded:false,skins:[],skinCursor:0,skinDirty:false,skinRetry:0,rows:[],skinCheck:Object.create(null),lassoNotices:Object.create(null)};

// Exactly +20% on the established web projectile, return, and attached pull.
WEB8.speed=72;WEB8.returnSpeed=288;WEB8.reelSpeed=18;
LW_TOOLS.slinger.desc='Fire a web at 72 blocks/s, pull at 18 blocks/s, tap again to release. Release keeps momentum.';
lwSpiderStatus=function(p){const a=SP.players[p]?.active;return a?(a.kind==='lasso'?'LASSO · USE releases':a.phase==='attached'?'WEB PULL · 18 blocks/s · USE releases':'WEB IN FLIGHT'):'Web ready · tap to fire';};

// Preserve the pull style, but do not let the faster scripted velocity drive
// into a newly occupied body cell. Existing origin overlaps are ignored only
// by the shared swept-body test, not by a global noclip exemption.
const pubSwingBefore17=lwSwing;
lwSwing=function(p,a,dt){const pos=api.getPosition(p);if(!lwValidPos(pos)){lwDetach(p,'cleanup');return;}const aim=lwUnit(lwVSub(a.anchor,lwVAdd(pos,[0,1.15,0]))),travel=a.travelDir||aim,alpha=1-Math.pow(1-WEB8.steer,dt/.05);let dir=lwUnit(lwVAdd(lwVMul(travel,1-alpha),lwVMul(aim,alpha)));if(a.originDir&&lwDot(dir,a.originDir)<.5)dir=a.originDir.slice();const next=lwVAdd(pos,lwVMul(dir,WEB8.reelSpeed*dt));if(lwBodyBlocked(pos,next)){lwDetach(p,'blocked');lwTry(()=>api.setVelocity(p,0,0,0));return;}return pubSwingBefore17(p,a,dt);};

// A glass bottle has a client-predicted Water interaction even when script alt
// returns preventAction. A tagged Iron Fragment has no bottle-fill action.
// Only genuine tagged old shooters migrate; ordinary empty/water bottles remain.
LW_TOOLS.shooter.base='Iron Fragment';
LW_TOOLS.shooter.desc='Web Shooter · USE fires three web strands. Non-fillable native base: Iron Fragment.';
const pubKitMatchBefore17=lpKitMatch7;
lpKitMatch7=function(q,k){if(k==='shooter'&&q?.attributes?.customAttributes?.lwwTool==='shooter'&&['Empty Bottle','Water Bottle'].includes(q.name))return true;return pubKitMatchBefore17(q,k);};
const pubKitBefore17=lwEnsureKit;
lwEnsureKit=function(p){if(!lwPlayable(p))return;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q?.attributes;if(!q||!a)continue;const tagged=a.customAttributes?.lwwTool==='shooter'||a.customAttributes?.webTool==='shooter'&&a.customDisplayName==='Web Shooter';if(tagged&&['Empty Bottle','Water Bottle'].includes(q.name)&&!lwReceiptHeld(p,i)){const attrs=JSON.parse(JSON.stringify(a));attrs.customAttributes.lwwTool='shooter';attrs.customDescription=LW_TOOLS.shooter.desc;api.setItemSlot(p,i,'Iron Fragment',q.amount||1,attrs);}}return pubKitBefore17(p);};

// Plain owner label; a single normal-colour name/message run, never rainbow.
onPlayerChat=function(p,text){if(!lwOwner(p))return;const name=String(lwTry(()=>api.getEntityName(p),'Player')).replace(/[\r\n\t]/g,' ').slice(0,40),line=lwTextClip(name+': '+String(text||''),500);const content=[{str:'[OWNER] ',style:{color:'#ffcf80',fontWeight:'bold'}},{str:line,style:{color:'#ffffff'}}];lwAssertArg(content,'owner chat');api.broadcastMessage(content);return false;};

// A targeted entity from the documented alt callback improves selection around
// camera/body offsets. The fallback uses a body segment rather than one tiny
// chest sphere. Mutual PvP, 26-block plaza, invincibility and solid walls win.
function pubLassoNotice17(p,text){if(Date.now()<(PUB17.lassoNotices[p]||0))return;PUB17.lassoNotices[p]=Date.now()+1200;lwSay(p,text,'#b8e6ed');}
function pubLassoPick17(p,f,hint){let best=null,aimed=null;for(const id of api.getPlayerIds()){if(id===p||!lwPlayable(id))continue;const pos=api.getPosition(id);if(!lwValidPos(pos))continue;let choice=null;for(const h of [.35,1,1.65]){const at=lwVAdd(pos,[0,h,0]),off=lwVSub(at,f.from),dist=lwLen(off),t=lwDot(off,f.dir),miss=lwLen(lwVSub(off,lwVMul(f.dir,t)));if(t<1||dist>32||miss>(id===hint?2.3:1.15))continue;if(!choice||miss<choice.miss)choice={id,at,dist,miss};}if(!choice)continue;if(!aimed||choice.dist<aimed.dist)aimed=choice;if(!lwCanFight(p,id))continue;const off=lwVSub(choice.at,f.from),wall=lwRay(f.from,lwUnit(off),Math.max(0,choice.dist-.45));if(wall)continue;if(!best||id===hint||choice.dist<best.dist)best=choice;}
 if(!best){const self=LW.players[p];if(!self?.data.pvp)pubLassoNotice17(p,'Lasso: enable /pvp on. Your target must also opt in.');else if(aimed&&!LW.players[aimed.id]?.data.pvp)pubLassoNotice17(p,'Lasso: that player has PvP off. Both players must use /pvp on.');else if(Math.hypot(...[api.getPosition(p)[0],api.getPosition(p)[2]])<26||aimed&&Math.hypot(api.getPosition(aimed.id)[0],api.getPosition(aimed.id)[2])<26)pubLassoNotice17(p,'Lasso: both players must be outside the protected 26-block spawn radius.');else pubLassoNotice17(p,'Lasso: aim at a consenting player within 32 blocks, with no solid wall between you.');}return best;
}
lwLasso=function(p,f,hint){const target=pubLassoPick17(p,f,hint);if(!target)return false;const s=lwSpiderPlayer(p);if(s.active)lwDetach(p,'release');s.active={kind:'lasso',phase:'flight',victim:target.id,mesh:lwMesh(f.from,'Cobweb',.3,p),from:f.from.slice(),to:target.at.slice(),flight:0,age:0,check:0};return true;};
lwLassoTick=function(p,a,dt){if(!lwCanFight(p,a.victim)){lwDetach(p,'release');return;}const owner=api.getPosition(p),target=api.getPosition(a.victim);if(!lwValidPos(owner)||!lwValidPos(target)){lwDetach(p,'release');return;}const from=lwVAdd(target,[0,1,0]),end=lwVAdd(owner,[0,1.1,0]),diff=lwVSub(end,from),d=lwLen(diff);if(d<=2.7||d>36||a.age>2.4){lwDetach(p,'release');return;}
 if(a.phase==='flight'){a.flight+=dt;a.to=from;const u=Math.min(1,a.flight/.15);lwMoveMesh(a.mesh,lwVAdd(a.from,lwVMul(lwVSub(a.to,a.from),u)));if(u<1)return;const wall=lwRay(end,lwUnit(lwVSub(from,end)),Math.max(0,d-.6));if(wall){lwDetach(p,'blocked');return;}lwDetach(a.victim,'cleanup');webRestoreWings8(a.victim);a.phase='attached';}
 a.age+=dt;a.check+=dt;lwMoveMesh(a.mesh,from);if(a.check>=.1){a.check=0;if(lwRay(end,lwUnit(lwVSub(from,end)),Math.max(0,d-.6))){lwDetach(p,'blocked');return;}}const v=lwVMul(lwUnit(diff),Math.min(22,Math.max(4,(d-2.7)*6)));if(lwBodyBlocked(target,lwVAdd(target,lwVMul(v,dt)))){lwDetach(p,'blocked');return;}lwVelocity(a.victim,v);lwProtect(a.victim);
};
// Handle lasso independently of overlapping historical cooldown routers.
function pubLassoUse17(p,hint){if(!lwPlayable(p)||lwReceiptHeld(p,api.getSelectedInventorySlotI(p)))return;const s=lwSpiderPlayer(p),now=Date.now();if(now<(PUB17.input[p]||0))return;PUB17.input[p]=now+220;if(s.active?.kind==='lasso'){lwDetach(p,'release');return;}if(now<(s.cool.lasso||0))return;const f=lwFace(p);if(f&&lwLasso(p,f,hint)){s.using=now;s.cool.lasso=now+700;lwSound5(p,'bow',f.from,.35);}}
const pubUseBefore17=lwUse;
lwUse=function(p,k){if(k==='lasso')return pubLassoUse17(p);return pubUseBefore17(p,k);};
const pubAltBefore17=onPlayerAttemptAltAction,pubClickBefore17=onPlayerClick,pubTouchBefore17=onTouchscreenActionButton;
onPlayerAttemptAltAction=function(p,x,y,z,b,target,...rest){const k=lwHeldTool(p);if(k==='shooter'){if(lwPlayable(p)&&!lwReceiptHeld(p,api.getSelectedInventorySlotI(p)))lwUse(p,k);return 'preventAction';}if(k==='lasso'){pubLassoUse17(p,target);return 'preventAction';}return pubAltBefore17(p,x,y,z,b,target,...rest);};
onPlayerClick=function(p,alt,...rest){if(lwHeldTool(p)==='lasso'){pubLassoUse17(p);return;}return pubClickBefore17(p,alt,...rest);};
onTouchscreenActionButton=function(p,down){if(lwHeldTool(p)==='lasso'){if(down)pubLassoUse17(p);return;}return pubTouchBefore17(p,down);};

// Podium appearance snapshots: both rankings, not only the playtime top three.
// No calls change a real player's skin. Missing historical cosmetics cannot be
// reconstructed from an offline DB id; collect them on that player's next visit.
HON9.parts=['skin','body','head','legs','shoes','eyes','eyebrows','hands','hat','back'];
function pubCleanSkin17(s){const out={};if(!s||typeof s!=='object'||Array.isArray(s))return out;for(const part of HON9.parts){const v=s[part];if(typeof v==='string'&&v.length>0&&v.length<=80)out[part]=v;}return out;}
function pubSkinLoad17(){if(PUB17.skinLoaded)return;const raw=lwLobbyRead('lww_podium_skins17'),rows=raw==null?[]:JSON.parse(raw);if(!Array.isArray(rows)||rows.length>6||rows.some(q=>!Array.isArray(q)||q.length!==2||typeof q[0]!=='string'||q[0].length>160||!q[1]||typeof q[1]!=='object'||Array.isArray(q[1])))throw Error('Invalid podium appearance archive; original retained');PUB17.skins=rows.map(q=>[q[0],pubCleanSkin17(q[1])]);PUB17.skinLoaded=true;}
function pubSkinFor17(q,live){if(!q)return {};pubSkinLoad17();const archived=PUB17.skins.find(a=>a[0]===q[0])?.[1]||{},old=HON9.top.find(a=>a.id===q[0])?.skin||{},online=live!=null?honSkin9(live):{};return Object.assign({},pubCleanSkin17(old),archived,pubCleanSkin17(online));}
function pubSkinSave17(){pubSkinLoad17();const ranks=plRanks12(),ids=[...new Set(ranks[0].slice(0,3).concat(ranks[1].slice(0,3)).map(q=>q[0]))],online=api.getPlayerIds(),rows=[];for(const id of ids){const p=online.find(p=>lwTry(()=>lwDb(p),null)===id),q=[id],skin=pubSkinFor17(q,p);if(Object.keys(skin).length)rows.push([id,skin]);}if(JSON.stringify(rows)!==JSON.stringify(PUB17.skins)){lwLobbyWrite('lww_podium_skins17',JSON.stringify(rows));PUB17.skins=rows;}}
shPersonOpts16=function(skin){const textures=pubCleanSkin17(skin),opts={size:1,pose:'standing',textures,hideDist:70};for(const k of ['back','hat','hands','eyebrows','eyes','shoes','legs']){if(lwArgSize(opts)<=740)break;delete textures[k];}if(lwArgSize(opts)>740){for(const k of ['head','body']){if(lwArgSize(opts)<=740)break;delete textures[k];}}return opts;};
plStatues12=function(){pubSkinLoad17();const ranks=plRanks12(),podium=[{x:0,y:52},{x:-4,y:51},{x:4,y:50}],online=api.getPlayerIds();for(let j=0;j<2;j++)for(let i=0;i<3;i++){const index=j*3+i,q=ranks[j][i],a=podium[i],live=q&&online.find(p=>lwTry(()=>lwDb(p),null)===q[0]),skin=pubSkinFor17(q,live),opts=shPersonOpts16(skin),look=JSON.stringify([q?.[0]||'',opts.textures]),title=q?(i+1)+'. '+q[1].replace(/[\r\n\t]/g,' ').slice(0,20):(i+1)+'. Your place here',subtitle=q?(j?plComma12(q[3])+' mined':honTime9(q[2])+' played'):(j?'Mine to take this place':'Play to take this place'),label=title+'|'+subtitle;let slot=SH14.statueSlots[index];if(!slot||slot.look!==look||!shEntityLive16(slot.id)){if(slot?.id)lwDeleteMesh(slot.id);slot=SH14.statueSlots[index]={id:null,look,label:''};const id=lwTry(()=>api.attemptCreateMeshEntity('Person',opts,''),null);if(id){slot.id=id;SP.meshes[id]=true;api.setPosition(id,a.x+.5,a.y,j?-10.5:11.5);lwTry(()=>api.setEntityRotation(id,0,j?0:Math.PI,0));}}if(slot.id&&slot.label!==label&&honName9(slot.id,title,subtitle,i===0?'#ffe097':j?'#a9efdb':'#d4eff0'))slot.label=label;}HON9.statues=SH14.statueSlots.map(q=>q?.id).filter(Boolean);};

// Separate native labels make genuine numbered bars. Newline rendering in a
// nameTag subtitle is not relied upon. +4 on the old Y57 heading -> Y61.
function pubBoardLabel17(id,title,colour,heading){const clean=String(title).replace(/[\r\n\t]/g,' '),opts={content:[{str:clean,style:{color:colour,fontSize:heading?'15px':'13px',fontWeight:heading?'bold':'normal'}}],backgroundColor:heading?'#193c46':'#16333f',minLighting:1};lwAssertArg(opts,'leaderboard row');return lwTry(()=>{api.setTargetedPlayerSettingForEveryone(id,'nameTagInfo',opts,true);return true;},false);}
plBoards12=function(){const ranks=plRanks12();for(let j=0;j<2;j++){const front=j?-1:1,z=front*16.5,rows=ranks[j].slice(0,5),texts=['GLOBAL LEADERBOARD',j?'LUCKY BLOCKS MINED':'PLAYTIME',...Array.from({length:5},(_,i)=>{const q=rows[i];return (i+1)+'. '+(q?q[1].replace(/[\r\n\t]/g,' ').slice(0,20)+'   '+(j?plComma12(q[3]):honTime9(q[2])):'—');})];for(let i=0;i<7;i++){const n=j*7+i,y=61-(i===0?0:i===1?.6:1.4+(i-2)*.68);let slot=PUB17.rows[n];if(!slot||!shEntityLive16(slot.id)){if(slot?.id)lwDeleteMesh(slot.id);const id=plBoardMesh12([.5,y,z],'','','',true);slot=PUB17.rows[n]={id,label:''};if(id)lwTry(()=>api.setTargetedPlayerSettingForEveryone(id,'opacity',0,true));}if(slot.id&&slot.label!==texts[i]&&pubBoardLabel17(slot.id,texts[i],i<2?'#ffe09a':j?'#a7edda':'#c3e7f3',i<2))slot.label=texts[i];}}
 P12.boards=PUB17.rows.map(q=>q?.id).filter(Boolean);SH14.boardSlots=[PUB17.rows[0],PUB17.rows[7]];P12.boardStamp=JSON.stringify(ranks);};

// Resume an in-progress, already persisted escrow without adding another bar
// to an existing native drop. V17 saves use exactly one lock/player/session.
// Old in-flight drops with unknown bar counts are replaced from their saved escrow.
const pubGroundBefore17=groundDrop14;
function pubResumeGround17(p){const b=REW12.bags[p],f=b?.flight;if(f?.mode!=='drop14'||!f.id||GROUND_LOCK17[f.id])return;if(!lwTry(()=>api.getItemDropName(f.id)===f.item,false))return;
 if(f.lockV!==17){
  // This exact saved escrow still includes the full quantity in its row. Its
  // old drop can have an unknowable number of stacked bars. Replace only this
  // known uncommitted drop; never sweep or repay acknowledged ground items.
  api.deleteItemDrop(f.id);if(api.getItemDropName(f.id)!==null)throw Error('Legacy escrow deletion unconfirmed');groundForget16(f.root);delete GROUND_LOCK17[f.id];const q=JSON.parse(JSON.stringify(b));delete q.flight.id;q.flight.lockV=17;rwSave12(p,q);return;
 }
 for(const who of api.getPlayerIds())api.resetCanPickUpItem(who,f.id);groundBlock14(f.id);
}
groundDrop14=function(p){try{rwLoad12(p);pubResumeGround17(p);}catch(e){lwError('ground lock recovery',e);return false;}return pubGroundBefore17(p);};
// The original join function only calls our balanced lock helper now. Recover
// the saved owner's pre-existing in-flight drop before it adds the session lock.
const pubJoinBefore17=onPlayerJoin;
onPlayerJoin=function(p,...a){const out=pubJoinBefore17(p,...a);if(lwPlayable(p))lwTry(()=>{lwEnsureKit(p);pubSkinLoad17();P12.nextBoard=0;});return out;};
const pubLeaveBefore17=onPlayerLeave;
onPlayerLeave=function(p,...a){lwTry(()=>pubSkinSave17());for(const id of Object.keys(GROUND_LOCK17)){const row=GROUND_LOCK17[id];if(row[p])try{api.resetCanPickUpItem(p,id);delete row[p];}catch(e){/* Retain the one known bar until unlock retry or entity expiry. */}if(!Object.keys(row).length)delete GROUND_LOCK17[id];}delete PUB17.input[p];delete PUB17.lassoNotices[p];delete PUB17.skinCheck[p];return pubLeaveBefore17(p,...a);};
const pubTickBefore17=tick;
tick=function(ms){pubTickBefore17(ms);if(!LW.ready)return;if(LW.frames%100===0&&Date.now()>=PUB17.skinRetry){try{pubSkinSave17();}catch(e){PUB17.skinRetry=Date.now()+5000;lwError('podium appearance',e);}}};
const pubCommandBefore17=playerCommand;
playerCommand=function(p,cmd){const c=String(cmd||'').replace(/^\//,'').trim().toLowerCase();if(c==='webmode'){lwSpiderPlayer(p).mode='reel';lwSay(p,'Web flight 72 blocks/s · pull 18 blocks/s · tap to release.');return true;}if(c==='publish status'&&lwOwner(p)){lwSay(p,'Publication candidate 17 · '+(LW.ready?'running':'paused')+' · pending pickup unlocks '+Object.keys(GROUND14.unlock).length+' · podium appearances '+PUB17.skins.length+'. Native multiplayer acceptance still required.');return true;}return pubCommandBefore17(p,cmd);};
const pubCloseBefore17=onClose;
onClose=function(...a){lwTry(()=>pubSkinSave17());return pubCloseBefore17(...a);};


/* Live rules 18: automatic play, always-on PvP, direct-or-ground rewards.
 * Existing seed, rewards, receipt versions and persistent scores stay readable. */
const LIVE18={ranks:[['New arrival',0],['Explorer',100],['Pathfinder',1000],['Trailblazer',10000],['Mythic',100000],['Legend',1000000]]};
function liveRank18(n){n=Math.max(0,Math.floor(n));let i=0;while(i+1<LIVE18.ranks.length&&n>=LIVE18.ranks[i+1][1])i++;const current=LIVE18.ranks[i],next=LIVE18.ranks[i+1]||null,progress=next?lwClamp((n-current[1])/(next[1]-current[1]),0,1):1;return {name:current[0],floor:current[1],next:next?.[0]||null,target:next?.[1]||null,progress,percent:Math.floor(progress*100),remaining:next?Math.max(0,next[1]-n):0};}
plTitle12=function(n){return liveRank18(n).name;};
plHud12=function(p){const s=LW.players[p];if(!s||s.blocked)return;const n=s.data.mined,r=liveRank18(n),dots=12,filled=Math.floor(r.progress*dots),bar='●'.repeat(filled)+'○'.repeat(dots-filled),content=[{str:'LUCKY WORLD\n',style:{color:'#ffe29a',fontWeight:'bold',fontSize:'14px'}},{str:r.name+'\n\n',style:{color:'#9edfd3',fontSize:'12px'}},{str:'BLOCKS MINED\n'+plComma12(n)+'\n\n',style:{color:'#edfaff',fontSize:'14px'}},{str:r.next?'NEXT · '+r.next+'\n':'HIGHEST RANK\n',style:{color:'#f2d58f',fontSize:'12px'}},{str:bar+'  '+r.percent+'%\n',style:{color:'#86dfc5',fontSize:'12px'}},{str:r.next?plComma12(r.remaining)+' more · '+plComma12(n)+' / '+plComma12(r.target):'Legend achieved',style:{color:'#a5bfce',fontSize:'11px'}}];lwAssertArg(content,'rank sidebar');lwSetOption(p,'RightInfoText',content);};
lwHud=plHud12;

// Reuse compatible resource-stack space even with all 46 slots occupied.
// Tag baseline+new amount in one native slot write. Only the added amount is a
// receipt grant, so a save retry cannot count the player's original stack as loot.
const LIVE_STACK18=new Set(['Apple','Bread','Coal','Iron Bar','Gold Bar','Diamond','Moonstone','Moonstone Fragment','Gold Coin','Arrow','Ammo','Wheat','Watermelon Slice','Gold Watermelon Slice','Carrot','Gold Carrot','Cherry','Banana','Glass','White Glass','Cyan Glass','Light Blue Glass','Building Lucky Block','Rare Building Lucky Block','Super Building Lucky Block']);
const liveCountBefore18=rwCount12;
rwCount12=function(p,root,part,item){let n=0;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q?.attributes?.customAttributes;if(q?.name===item&&a?.lwwReceipt===root&&(part==null||a.lwwPart===part)){const base=a.lwwBase18||0;if(!Number.isSafeInteger(base)||base<0||base>(Number(q.amount)||1))throw Error('Invalid stack receipt baseline');n+=(Number(q.amount)||1)-base;}}return n;};
function liveAttrsKey18(v){if(!v||typeof v!=='object')return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(liveAttrsKey18).join(',')+']';return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+liveAttrsKey18(v[k])).join(',')+'}';}
function liveGrant18(p,r,n,attrs){let left=n;if(LIVE_STACK18.has(r.item)&&!r.relic&&!r.enchant){const wanted=liveAttrsKey18(rwAttrs12(r));for(let i=0;i<46&&left>0;i++){const q=api.getItemSlot(p,i);if(q?.name!==r.item||q.attributes?.customAttributes?.lwwReceipt||!Number.isInteger(q.amount)||q.amount<1||q.amount>=999||liveAttrsKey18(q.attributes||{})!==wanted)continue;const add=Math.min(left,999-q.amount),a=JSON.parse(JSON.stringify(attrs));a.customAttributes.lwwBase18=q.amount;api.setItemSlot(p,i,r.item,q.amount+add,a);const got=api.getItemSlot(p,i);if(got?.name!==r.item||got.amount!==q.amount+add||got.attributes?.customAttributes?.lwwReceipt!==attrs.customAttributes.lwwReceipt)throw Error('Resource stack grant unconfirmed');left-=add;}}if(left>0)api.giveItem(p,r.item,left,attrs);return n-left;}

// Old overflow rows are still honoured, but never silently drip back into the
// inventory. Anything not already granted by an interrupted legacy transfer
// is sent through the same real-ground-drop escrow as newly full-bag rewards.
rwTransfer12=function(p){if(Date.now()<(REW12.retry[p]||0))return;let b=rwLoad12(p),f=b.flight;if(f&&f.mode!=='drop14'){const have=rwCount12(p,f.root,null,f.item),q=JSON.parse(JSON.stringify(b)),row=q.rows.find(r=>r[0]+'|'+r[2]===f.key);if(!row||have>f.n||have>row[1])throw Error('Legacy delivery quantity mismatch; retry retained');row[1]-=have;q.rows=q.rows.filter(r=>r[1]>0);q.flight=null;rwSave12(p,q);rwClean12(p,f.root);}return groundDrop14(p);};

// Always on means no player opt-in flag and no combat-safe plaza. The approved
// protection is for BLOCKS. Engine invincibility and valid alive targets win.
lwCanFight=function(a,b){if(a===b||!lwPlayable(a)||!lwPlayable(b))return false;return !lwTry(()=>api.getClientOption(b,'invincible')===true,false);};
LW_TOOLS.lasso.desc='USE: pull a visible player within 32 blocks; tap again to release. PvP is always on.';
LW_TOOLS.blade.desc='Native sword hit: 5 damage plus three poison pulses. PvP is always on.';
LW_TOOLS.impact.desc='Two impact bolts. Direct hits damage players or mobs. PvP is always on.';
LW_TOOLS.slinger.desc='USE fires a web at 72 blocks/s; pull at 18 blocks/s. Tap again to release.';
LW_TOOLS.pick.desc='Mine outside the protected spawn plaza and bottom safety layer.';
pubLassoNotice17=function(p,text){if(Date.now()<(PUB17.lassoNotices[p]||0))return;PUB17.lassoNotices[p]=Date.now()+1200;lwSay(p,'Lasso: aim at a visible, non-invincible player within 32 blocks, with no solid wall between you.','#b8e6ed');};

// No slash-command gameplay routes or advertised commands. Keep internal
// functions for automatic recovery; never route user command text to them.
playerCommand=function(){return true;};
lwMenu=function(){};lwToolHelp=function(){};
lwSay=function(p,text,color){text=String(text||'');if(/loot waiting|waiting loot|satchel|uncollected opening|saved opening|free .*bag slots/i.test(text))return;if(/\/\w/.test(text)){if(!/^(Generation retry|Spawn repair|SAVE PAUSED|Mining paused)/i.test(text))return;text=text.replace(/\s*·?\s*\/[a-z][\s\S]*$/i,'').trim();}text=lwTextClip(text.replace(/\bmutual PvP\b/gi,'always-on PvP'),700);if(text)lwTry(()=>api.sendMessage(p,text,{color:color||'#d9e6ef'}));};

// Basic BREAK eligibility does not consult the generation cursor. A loaded
// existing block may be broken even when its background tile is unfinished.
function liveBreakReady18(p,x,y,z,from){if(![x,y,z].every(Number.isInteger)||!lwInside(x,z)||y>LW_CONFIG.maxY||playProtected13(x,y,z,p)||!lwPlayable(p)||!lwLoaded(x,y,z)||api.getBlock(x,y,z)!==from||from==='Air')return false;const at=api.getPosition(p);return lwValidPos(at)&&Math.hypot(x+.5-at[0],y+.5-at[1]-1,z+.5-at[2])<=8;}
function liveTombstone18(x,y,z){const e=lwReadChunk(...lwCoords(x,z)),i=lwLocal(x,y,z);if(!lwBit(e.data.bits,i)){const q=Object.assign({},e.data,{bits:lwSetBit(e.data.bits,i)});lwSaveChunk(q);e.data=q;}return e;}
// Durable chest-removal bits live in protected native block metadata, not an
// ever-growing lobby key list. 176 height bits = 44 hex characters per column.
function liveChestBits18(x,z){const d=api.getBlockData(x,-31,z)?.persisted||{},bits=d.lwwBrokenChests18||'0'.repeat(44);if(!/^[0-9a-f]{44}$/.test(bits))throw Error('Invalid chest-removal marker; original retained');return {d,bits};}
function liveChestGone18(x,y,z){return lwBit(liveChestBits18(x,z).bits,y+32);}
function liveMarkChest18(x,y,z){if(!lwLoaded(x,-31,z))throw Error('Chest marker layer unloaded; try again');const {d,bits}=liveChestBits18(x,z);api.setBlockData(x,-31,z,{persisted:Object.assign({},d,{lwwBrokenChests18:lwSetBit(bits,y+32)})});if(!liveChestGone18(x,y,z))throw Error('Chest removal save unconfirmed');}
const liveWriteBefore18=lwWrite;
lwWrite=function(a,b,name){const volume=(b[0]-a[0]+1)*(b[1]-a[1]+1)*(b[2]-a[2]+1);if(!a.concat(b).every(Number.isInteger)||b.some((v,i)=>v<a[i])||volume<1||volume>360)throw Error('Block write exceeds 360-cell rectangle limit');const markers=[];if(a[1]<=-31&&b[1]>=-31){for(let x=a[0];x<=b[0];x++)for(let z=a[2];z<=b[2];z++){const d=api.getBlockData(x,-31,z)?.persisted;if(d?.lwwBrokenChests18){lwAssertArg({persisted:d},'native chest marker');markers.push([x,z,d]);}}}liveWriteBefore18(a,b,name);for(const [x,z,saved]of markers){const d=api.getBlockData(x,-31,z)?.persisted||{};if(d.lwwBrokenChests18!==saved.lwwBrokenChests18)api.setBlockData(x,-31,z,{persisted:Object.assign({},saved,d,{lwwBrokenChests18:saved.lwwBrokenChests18})});}};
const liveChestBefore18=lwChestInit5;
lwChestInit5=function(q){if(!lwLoaded(q.x,-31,q.z)||liveChestGone18(q.x,q.y,q.z))return false;return liveChestBefore18(q);};
function liveRemoveEvent18(x,y,z){lcReadEvents6();const hit=lcReserved6(x,y,z);if(!hit)return false;const list=JSON.parse(JSON.stringify(GAME6.events)),e=list.find(e=>e[0]===hit.e[0]),a=e[7].split(''),k=Math.floor(hit.i/4);a[k]=(parseInt(a[k],16)&~(1<<(hit.i%4))).toString(16);e[7]=a.join('');lcSaveEvents6(list);return true;}

// Placed Lucky material returns itself, never a new random Lucky reward.
playBreakLucky13=function(p,x,y,z,from){if(!liveBreakReady18(p,x,y,z,from))return 'preventChange';const d=playBlockData13(x,y,z);if(!d.lwwBuild13||!d.lwwBuildId13)return 'preventChange';const db=lwDb(p);if(d.lwwBuildBreak13&&d.lwwBuildBreak13!==db)return 'preventChange';try{api.setBlockData(x,y,z,{persisted:Object.assign({},d,{lwwBuildBreak13:db})});liveTombstone18(x,y,z);rwDeposit12(p,{item:from},1,'build13:'+x+','+y+','+z+':'+d.lwwBuildId13);lwWrite([x,y,z],[x,y,z],'Air');if(api.getBlock(x,y,z)!=='Air')throw Error('Placed material removal unconfirmed');return 'preventChange';}catch(e){lwError('material return',e);return 'preventChange';}};
// Same durable reward transaction as before, without the terrain-plan/cursor
// veto. Read ACTUAL Lucky type, keep coordinate tombstones/outbox protection.
lwMine=function(p,x,y,z,from,to){const s=LW.players[p];if(to!=='Air'||!s||!liveBreakReady18(p,x,y,z,from)||Date.now()<(s.saveRetry||0))return 'preventChange';try{const b=LW_LUCKY.indexOf(from);if(b<0)return 'preventChange';if(playBlockData13(x,y,z).lwwBuild13)return playBreakLucky13(p,x,y,z,from);if(lcReserved6(x,y,z)){liveRemoveEvent18(x,y,z);liveTombstone18(x,y,z);lwWrite([x,y,z],[x,y,z],'Air');return 'preventChange';}lwRecover(p);const e=lwReadChunk(...lwCoords(x,z)),d=e.data,i=lwLocal(x,y,z);if(lwBit(d.bits,i)){lwWrite([x,y,z],[x,y,z],'Air');return 'preventChange';}if(s.data.pending||d.out.length>=16)return 'preventChange';lwSavePlayer(p,Object.assign({},s.data,{pending:{c:[d.cx,d.cz]}}));const token=d.cx+','+d.cz+':'+i,q=Object.assign({},d,{bits:lwSetBit(d.bits,i),out:d.out.concat([{i,db:s.id,token,b,v:LC8.rollVersion}])});lwSaveChunk(q);e.data=q;lwWrite([x,y,z],[x,y,z],'Air');if(api.getBlock(x,y,z)==='Air')lwBreakFx(p,x,y,z,b);lwOutbox(p,d.cx,d.cz);lwRecover(p);lwClaim(p,true);return 'preventChange';}catch(e){s.saveRetry=Date.now()+1000;lwError('mining save',e);return 'preventChange';}};
const liveAttemptBefore18=onPlayerAttemptChangeBlock,liveChangeBefore18=onPlayerChangeBlock,liveWorldBefore18=onWorldAttemptChangeBlock;
onPlayerAttemptChangeBlock=function(p,x,y,z,from,to,...a){if(to!=='Air')return liveAttemptBefore18(p,x,y,z,from,to,...a);try{if(!liveBreakReady18(p,x,y,z,from))return 'preventChange';if(LW_LUCKY.includes(from))return lwMine(p,x,y,z,from,to);if(from==='Loot Chest')liveMarkChest18(x,y,z);liveTombstone18(x,y,z);liveRemoveEvent18(x,y,z);playAuthorize13(p,x,y,z,from,to);return;}catch(e){lwError('break save',e);return 'preventChange';}};
onPlayerChangeBlock=function(p,x,y,z,from,to,...a){if(to!=='Air')return liveChangeBefore18(p,x,y,z,from,to,...a);try{if(!liveBreakReady18(p,x,y,z,from))return 'preventChange';if(LW_LUCKY.includes(from))return lwMine(p,x,y,z,from,to);if(from==='Loot Chest')liveMarkChest18(x,y,z);liveTombstone18(x,y,z);playAuthorize13(p,x,y,z,from,to);return;}catch(e){lwError('break commit',e);return 'preventChange';}};
onWorldAttemptChangeBlock=function(x,y,z,from,to,db,...a){if(LW.writeDepth)return;if(to==='Air'&&typeof db==='string'){const p=api.getPlayerIds().find(p=>lwTry(()=>lwDb(p),null)===db);if(p!=null&&liveBreakReady18(p,x,y,z,from))return;}return liveWorldBefore18(x,y,z,from,to,db,...a);};

// With no kit command, retry only an unfinished arrival kit when bag space
// opens. Once supplied, dropping/storing a tool does not trigger idle refills.
LIVE18.kitPending=Object.create(null);LIVE18.kitCursor=0;
const liveKitBefore18=lwEnsureKit;
lwEnsureKit=function(p){const result=liveKitBefore18(p);if(lwPlayable(p)){const found=new Set();for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),k=q?.attributes?.customAttributes?.lwwTool;if(k&&lpKitMatch7(q,k))found.add(k);}if(Object.keys(LW_TOOLS).some(k=>!found.has(k)))LIVE18.kitPending[p]=true;else delete LIVE18.kitPending[p];}return result;};
for(const r of LC6.relics)r.description=r.description.replace('All player damage requires mutual PvP.','PvP is always on.');
const liveTickBefore18=tick;
tick=function(ms){liveTickBefore18(ms);if(!LW.ready||LW.frames%40!==0)return;const ids=api.getPlayerIds().filter(p=>LIVE18.kitPending[p]);for(let i=0;i<Math.min(2,ids.length);i++)lwTry(()=>lwEnsureKit(ids[(LIVE18.kitCursor+i)%ids.length]));LIVE18.kitCursor=ids.length?(LIVE18.kitCursor+2)%ids.length:0;};
const liveLeaveBefore18=onPlayerLeave;
onPlayerLeave=function(p,...a){delete LIVE18.kitPending[p];return liveLeaveBefore18(p,...a);};


/* Large, compact native leaderboard labels. Existing game rules unchanged.
 * Cleanup is limited to verified legacy-label anchors and original styles.
 * Unknown entities/labels are never removed merely for being near spawn. */
const BOARD19={scans:0,lastScan:-1000,fonts:{heading:60,category:52,row:52},rowStep:1.04};
function boardText19(v){if(typeof v==='string')return v;if(Array.isArray(v))return v.map(q=>q?.str||'').join('');return '';}
function boardLegacyAnchor19(pos){if(!lwValidPos(pos))return false;const [x,y,z]=pos,near=(a,b)=>Math.abs(a-b)<.025;
 if(near(x,.5)&&near(Math.abs(z),16.5)&&[61,60.4,59.6,58.92,58.24,57.56,56.88,57,60.45,59.82,59.30,58.78,58.26,57.74,64.26,63.16,61.90,60.86].some(v=>near(y,v)))return true;
 if(near(x,.5)&&near(y,58.3)&&near(z,17))return true;
 if(near(Math.abs(x),10.5)&&near(y,53.2)&&near(z,17))return true;
 return near(x,0)&&near(y,55.3)&&near(z,14.5);}
function boardLegacyTag19(tag){if(!tag||typeof tag!=='object')return false;const title=boardText19(tag.content).trim(),subtitle=boardText19(tag.subtitle).trim(),runs=Array.isArray(tag.content)?tag.content:[],style=runs[0]?.style||{};
 if(tag.minLighting!==1)return false;
 if(['#12343f','#173b49'].includes(tag.backgroundColor))return /^(GLOBAL LEADERBOARD|PLAYTIME|LUCKY BLOCKS MINED|[1-5]\.\s+.+)$/.test(title)&&['26px','30px','52px','60px'].includes(style.fontSize)&&style.fontWeight==='bold';
 if(['#193c46','#16333f'].includes(tag.backgroundColor))return /^(GLOBAL LEADERBOARD|PLAYTIME|LUCKY BLOCKS MINED|[1-5]\.\s+.+)$/.test(title)&&['13px','15px'].includes(style.fontSize);
 if(tag.backgroundColor!=='#173c44'||tag.subtitleBackgroundColor!=='#123038'||style.fontWeight!=='bold')return false;
 if(title==='GLOBAL LEADERBOARD')return /^(PLAYTIME|BLOCKS MINED|PLAYTIME  \/  LUCKY BLOCKS MINED)(?:$|\n)/.test(subtitle);
 if(title==='ALL-TIME PLAYTIME')return subtitle==='THIS LUCKY WORLD · TOP 3';
 return ['PLAYTIME','LUCKY BLOCKS MINED'].includes(title)&&(/^[1-5]\. /.test(subtitle)||subtitle==='Be the first to make your mark.');}
function boardLegacyScan19(){if(BOARD19.scans>=12||LW.frames-BOARD19.lastScan<40)return;const viewer=api.getPlayerIds()[0];if(viewer==null)return;BOARD19.lastScan=LW.frames;const ids=lwTry(()=>api.getEntitiesInRect([-12,53,-18],[12,66,18]),null);if(!Array.isArray(ids))return;BOARD19.scans++;
 const current=new Set(P12.boards.concat(HON9.statues)),living=new Set(api.getPlayerIds().concat(lwTry(()=>api.getMobIds(),[])));let removed=0;
 for(const id of ids.slice(0,128)){if(removed>=16)break;if(current.has(id)||living.has(id)||!boardLegacyAnchor19(lwTry(()=>api.getPosition(id),null)))continue;
 const tag=lwTry(()=>api.getOtherEntitySetting(viewer,id,'nameTagInfo'),null);if(!boardLegacyTag19(tag))continue;
 try{api.deleteMeshEntity(id);delete SP.meshes[id];removed++;}catch(e){lwError('legacy board cleanup',e);}}}
// Two compact stacks. Keep the lowest row at Y57.74; grow upwards to avoid the podium people.
// Ranking text is deliberately bold and twice the previous 30/26px version.
function boardLabel19(id,title,colour,kind){const font=kind===0?BOARD19.fonts.heading:kind===1?BOARD19.fonts.category:BOARD19.fonts.row,opts={content:[{str:String(title).replace(/[\r\n\t]/g,' '),style:{color:colour,fontSize:font+'px',fontWeight:'bold'}}],backgroundColor:kind<2?'#12343f':'#173b49',minLighting:1};lwAssertArg(opts,'large leaderboard row');return lwTry(()=>{api.setTargetedPlayerSettingForEveryone(id,'nameTagInfo',opts,true);return true;},false);}
plBoards12=function(){boardLegacyScan19();const ranks=plRanks12();for(let j=0;j<2;j++){const z=(j?-1:1)*16.5,rows=ranks[j].slice(0,5),texts=['GLOBAL LEADERBOARD',j?'LUCKY BLOCKS MINED':'PLAYTIME',...Array.from({length:5},(_,i)=>{const q=rows[i];return (i+1)+'. '+(q?q[1].replace(/[\r\n\t]/g,' ').slice(0,20)+'   '+(j?plComma12(q[3]):honTime9(q[2])):'—');})];for(let i=0;i<7;i++){const n=j*7+i,y=64.26-(i===0?0:i===1?1.10:2.36+(i-2)*BOARD19.rowStep);let slot=PUB17.rows[n];if(!slot||!shEntityLive16(slot.id)){if(slot?.id)lwDeleteMesh(slot.id);const id=plBoardMesh12([.5,y,z],'','','',true);slot=PUB17.rows[n]={id,label:''};if(id)lwTry(()=>api.setTargetedPlayerSettingForEveryone(id,'opacity',0,true));}if(slot.id&&slot.label!==texts[i]&&boardLabel19(slot.id,texts[i],i<2?'#ffe09a':j?'#abf2d9':'#d6f1ff',i))slot.label=texts[i];}}
 P12.boards=PUB17.rows.map(q=>q?.id).filter(Boolean);SH14.boardSlots=[PUB17.rows[0],PUB17.rows[7]];P12.boardStamp=JSON.stringify(ranks);};
const boardTickBefore19=tick;
tick=function(ms){boardTickBefore19(ms);if(LW.ready&&LW.frames%40===0)lwTry(()=>boardLegacyScan19());};


/* Native life-state check, including living creative players whose numeric
 * health need not be positive. Never promote an unspawned/blocked save. */
const buildAliveBefore20=lwAlive;
lwAlive=function(p){return lwTry(()=>{if(!lwValidPos(api.getPosition(p)))return false;if(typeof api.isAlive==='function')return api.isAlive(p)===true;return buildAliveBefore20(p);},false);};
const buildReasonBefore20=playBuildReason13;
playBuildReason13=function(p,x,y,z){const reason=buildReasonBefore20(p,x,y,z);if(reason!=='Building is waiting for your safe arrival or save recovery.')return reason;
 if(!LW.ready)return 'Building paused: world startup is still retrying.';
 const s=LW.players[p];if(!s)return 'Building paused: player save has not loaded yet. Automatic retry is active.';
 if(s.blocked)return 'Building paused: your save could not be read safely. Automatic retry is active; your inventory is untouched.';
 if(!s.spawned)return 'Building paused: arrival repair has not completed. Automatic retry is active.';
 if(!lwAlive(p))return 'Building paused: the engine has not confirmed you are alive. Finish respawning and try again.';
 return reason;
};


/* Reference-inspired rank card: white title, red rectangular meter,
 * inline count, blue subtitle. Styled text only; no HTML/unsupported UI APIs.
 * The native right-info panel supplies its own background and placement. */
function rankCard21(n){const r=liveRank18(n),segments=20,filled=Math.floor(r.progress*segments),text=[
 {str:'✦ '+r.name.toUpperCase()+' ✦\n',style:{color:'#f1f3f8',fontSize:'18px',fontWeight:'bold'}},
 {str:'〔',style:{color:'#8793a6'}},
 {str:'█'.repeat(filled),style:{color:'#db392b'}},
 {str:'█'.repeat(segments-filled),style:{color:'#384254'}},
 {str:'〕 '+plComma12(n)+(r.next?' / '+plComma12(r.target):' mined')+'\n',style:{color:'#f1f3f8',fontWeight:'bold'}},
 {str:(r.next?'NEXT · '+r.next:'HIGHEST RANK')+' · '+r.percent+'%\n'+(r.next?plComma12(r.remaining)+' more block'+(r.remaining===1?'':'s'):'Legend achieved'),style:{color:'#a8d5f1',fontSize:'12px'}}
 ];lwAssertArg(text,'rank progress card');return text;}
plHud12=function(p){const s=LW.players[p];if(!s||s.blocked)return;lwSetOption(p,'RightInfoText',rankCard21(s.data.mined));};
lwHud=plHud12;


/* Unified mined-total ranks: native chat prefixes, G-list tags, overhead names
 * and the reference-style HUD. No extra save fields or score migration. */
const RANKS22=[
 ['Rookie',0,'#bdc8d8'],['Prospector',50,'#8cdb87'],
 ['Treasure Hunter',150,'#66d9df'],['Lucky Breaker',500,'#74aaff'],
 ['Fortune Seeker',1000,'#bd98ff'],['Fortune Hunter',2000,'#d8a0ee'],
 ['Fortune Master',10000,'#ffd16d'],['Lucky Champion',50000,'#ffae72'],
 ['Mythic Miner',100000,'#f195d0'],['Lucky Elite',500000,'#ff8ca4'],
 ['Luck Legend',1000000,'#ff7867']
];
LIVE18.ranks=RANKS22.map(q=>[q[0],q[1]]);
const rankMathBefore22=liveRank18;
liveRank18=function(n){const r=rankMathBefore22(n),i=RANKS22.findIndex(q=>q[0]===r.name);return Object.assign(r,{colour:RANKS22[i][2],index:i});};
const RANK22={stamps:Object.create(null),cursor:0};
function rankTags22(p,r){const tags=[];if(lwOwner(p))tags.push([{str:'[OWNER]',style:{color:'#ffcf80',fontWeight:'bold'}}]);if(r)tags.push([{str:'['+r.name+']',style:{color:r.colour,fontWeight:'bold'}}]);return tags;}
function rankState22(p){const s=LW.players[p];if(!LW.ready||!s||s.blocked||!s.data||!Number.isSafeInteger(s.data.mined)||s.data.mined<0)return null;return liveRank18(s.data.mined);}
function rankSync22(p){const r=rankState22(p);if(!r)return;const name=String(api.getEntityName(p)||'Player').replace(/[\r\n\t]/g,' ').slice(0,40),owner=lwOwner(p),stamp=JSON.stringify([r.index,name,owner]);if(RANK22.stamps[p]===stamp)return;
 const tags=rankTags22(p,r),content=[{str:name,style:{color:'#ffffff',fontSize:'72px',fontWeight:'bold'}}],subtitle=[];
 if(owner)subtitle.push({str:'[OWNER] · ',style:{color:'#ffcf80',fontSize:'42px',fontWeight:'bold'}});
 subtitle.push({str:r.name,style:{color:r.colour,fontSize:'48px'}});
 const info={content,subtitle,backgroundColor:'#00000000',subtitleBackgroundColor:'#00000000',minLighting:1};lwAssertArg(tags,'G leaderboard rank tags');lwAssertArg(info,'player rank nametag');
 api.setTargetedPlayerSettingForEveryone(p,'lobbyLeaderboardTags',tags,true);
 api.setTargetedPlayerSettingForEveryone(p,'nameTagInfo',info,true);
 RANK22.stamps[p]=stamp;
}
// Let the engine broadcast the original chat: preserve its name, channels,
// ignore/report behaviour and message content instead of manually rebroadcasting.
onPlayerChat=function(p,text,channel){const r=rankState22(p);return rankTags22(p,r);};
const rankCardBefore22=rankCard21;
rankCard21=function(n){const t=rankCardBefore22(n),r=liveRank18(n);t[0].style.color=r.colour;if(!r.next)t[5].str='HIGHEST RANK · 100%\n'+r.name+' achieved';lwAssertArg(t,'unified rank card');return t;};
const rankHudBefore22=plHud12;
plHud12=function(p){rankHudBefore22(p);lwTry(()=>rankSync22(p));};
lwHud=plHud12;
// Announcements use the same new thresholds. Existing milestone high-water
// marks stay valid and prevent old awards from replaying after this update.
plMilestones12=function(p,q){const s=LW.players[p];if(!s||s.blocked)return;const n=s.data.mined,reached=liveRank18(n).floor;if(reached<=q.progress.milestone)return;const old=q.progress.milestone;q.progress.milestone=reached;
 try{lwPlayerWrite(p,'lww_progress12',JSON.stringify(q.progress));}catch(e){q.progress.milestone=old;throw e;}
 const r=liveRank18(n);lwSay(p,'RANK UP · '+r.name+' · '+plComma12(n)+' blocks mined.',r.colour);lwTry(()=>rankSync22(p));const at=api.getPosition(p);if(at)plFx12(lwVAdd(at,[0,1,0]),[255,219,126],26,.1);lwSound5(p,'exp_levelup',at,.55);
};
const rankJoinBefore22=onPlayerJoin;
onPlayerJoin=function(p,...args){delete RANK22.stamps[p];const v=rankJoinBefore22(p,...args);lwTry(()=>rankSync22(p));return v;};
const rankLeaveBefore22=onPlayerLeave;
onPlayerLeave=function(p,...args){delete RANK22.stamps[p];return rankLeaveBefore22(p,...args);};
const rankTickBefore22=tick;
tick=function(ms){rankTickBefore22(ms);if(!LW.ready||LW.frames%10!==0)return;const ids=api.getPlayerIds();for(let i=0;i<Math.min(4,ids.length);i++)lwTry(()=>rankSync22(ids[(RANK22.cursor+i)%ids.length]));RANK22.cursor=ids.length?(RANK22.cursor+4)%ids.length:0;};


/* Human-facing copy, Lucky World sidebar and the single /ui convenience toggle.
 * The toggle is session-local and affects RightInfoText only, never chat/tags.
 * Stable tool/relic IDs, bases, gameplay and receipt fields are unchanged. */
const UI23={hidden:Object.create(null)};
function title23(){const chunks=['Lu','ck','y ','Wor','ld\n\n'],colours=['#ffe082','#ffc277','#f3a6bc','#b9a4ed','#83dce6'];return chunks.map((str,i)=>({str,style:{color:colours[i],fontWeight:'bold',fontSize:'28px'}}));}
rankCard21=function(n){const r=liveRank18(n),filled=Math.floor(r.progress*16),t=title23();t.push(
 {str:'Rank: '+r.name+'\n\n[',style:{color:r.colour}},
 {str:'█'.repeat(filled),style:{color:'#db392b'}},
 {str:'█'.repeat(16-filled),style:{color:'#384254'}},
 {str:'] '+plComma12(n)+(r.next?' / '+plComma12(r.target):' mined')+'\n\n'+(r.next?'Next: '+r.next+' · '+r.percent+'%\n'+plComma12(r.remaining)+' more block'+(r.remaining===1?'':'s'): 'Top rank · 100%')+'\n\n/ui to hide UI',style:{color:'#a8d5f1'}}
 );lwAssertArg(t,'Lucky World sidebar');return t;};
plHud12=function(p){lwTry(()=>rankSync22(p));if(UI23.hidden[p]){lwSetOption(p,'RightInfoText','');return;}const s=LW.players[p];if(s&&!s.blocked)lwSetOption(p,'RightInfoText',rankCard21(s.data.mined));};
lwHud=plHud12;
const uiCommandBefore23=playerCommand;
playerCommand=function(p,text,...args){if(String(text||'').trim().replace(/^\//,'').toLowerCase()==='ui'){UI23.hidden[p]=!UI23.hidden[p];if(UI23.hidden[p])lwSetOption(p,'RightInfoText','');else plHud12(p);lwSay(p,UI23.hidden[p]?'Sidebar hidden. /ui to show it.':'Sidebar shown. /ui to hide it.');return true;}return uiCommandBefore23(p,text,...args);};
const TOOL_COPY23={
 slinger:['Web Slinger','Use to grab a block and pull yourself over. Use again to let go.'],
 shooter:['Web Shooter','Use to fire three webs. They slow targets and leave webs on walls.'],
 lasso:['Web Lasso','Use to pull a player towards you. Use again to let go. Range: 32 blocks.'],
 blade:['Venom Blade','Swing to deal 5 damage, followed by 3 poison damage.'],
 impact:['Web Blast','Use to fire two blasts at a player or mob.'],
 wings:['Web Wings','Jump from a high spot and hold to glide.'],
 heal:['Web Heal','Use to heal 20 health, then 15 more over 3 seconds. Cooldown: 12 seconds.'],
 pick:['Lucky Pickaxe',"Break Lucky blocks for loot. Spawn and the bottom layer can't be broken."]
};
for(const k of Object.keys(TOOL_COPY23)){LW_TOOLS[k].name=TOOL_COPY23[k][0];LW_TOOLS[k].desc=TOOL_COPY23[k][1];}
const RELIC_COPY23={
 skyhook:'Use to grab a block and pull yourself forward. Range: 55 blocks.',
 stormloom:'Use on a target to hit it with lightning. It can jump to two nearby targets.',
 drill:'Use to mine a 3 by 3 area in front of you.',
 aegis:'Use to take less damage for 6 seconds and heal a little. Hold it to use it.',
 phoenix:'Use to heal and remove Poison and Slowness. More healing follows.',
 riftfang:'Use to dash forward and hit a nearby target.',
 starfall:'Use to call down three hits on the spot you aim at. Blocks stay intact.',
 architect:'Use to make a temporary bridge in front of you.'
};
for(const r of LC6.relics)if(RELIC_COPY23[r.id])r.description=RELIC_COPY23[r.id];
// Accept both labels if the engine supplies a custom weapon name in its callback.
const uiBladeBefore23=lwBlade;
lwBlade=function(a,b,n,item){return uiBladeBefore23(a,b,n,item==='Venom Blade'?'Venom Fang':item);};
const uiKitBefore23=plNativeKit12;
plNativeKit12=function(p){uiKitBefore23(p);const s=LW.players[p];if(!s||s.blocked)return;for(let i=0;i<46;i++){const q=api.getItemSlot(p,i),a=q?.attributes?.customAttributes;if(!q||!a||lwReceiptHeld(p,i))continue;const k=a.lwwTool,r=lcRelic6(a.lwwRelic),tool=k&&LW_TOOLS[k]&&lpKitMatch7(q,k)?LW_TOOLS[k]:null;if(!tool&&!(r&&q.name===r.base))continue;
 const attrs=JSON.parse(JSON.stringify(q.attributes));attrs.customDisplayName=(tool||r).name;attrs.customDescription=tool?tool.desc:r.description;if(JSON.stringify(attrs)!==JSON.stringify(q.attributes)){lwAssertArg(attrs,'updated gear description');api.setItemSlot(p,i,q.name,q.amount||1,attrs);}}
};
// Rewrite only script-authored loot titles at the start of a message (or after
// its tier label). Do not edit saved roll definitions, item IDs or player chat.
const EVENT_COPY23={
 fortune:['Supplies','Hidden cache','Stepping stones','Crystal cluster','Wild animals','Wishing well','Loot shower'],
 rare:['Rare supplies','Stairway','Crystal cluster','Wishing well','Loot shower'],
 super:['Supply drop','Stepping stones','Loot shower','Tower','Wishing well'],
 tools:['Tools','Haste boost','Mining supplies','Tool chest','Stairway'],
 weapon:['Weapons','Speed boost','Enemy wave','Weapon chest','Target range'],
 armour:['Armour','Defence boost','Shelter','Armour chest','Healing'],
 food:['Food','Feast','Orchard','Food chest','Speed boost'],
 building:['Building supplies','Bridge','Shelter','Scaffolding','Supply chest'],
 potion:['Potions','Potion fountain','Jump boost','Effects cleared','Potion chest'],
 pet:['New pet','New pet','New pet','Pet shelter','Pet treats'],
 evil:['Cursed chest','Watch out','Trap chest','Ambush','Cursed tower'],
 gun:['Guns','Ammo chest','Speed boost','Shelter','Signal flare'],
 ultra:['Skyhook Spindle','Stormloom','Strata Splitter','Dawn Aegis','Phoenix Heart','Riftfang','Starfall Focus','Waymaker']
};
const TITLES23=Object.create(null);for(const family of Object.keys(EVENT_COPY23)){const rows=LC6.families[family]||[];for(let i=0;i<rows.length;i++)TITLES23[rows[i][1]]=EVENT_COPY23[family][i];}
const TEXT23={
 'Web attached · tap to release':'Attached. Tap again to let go.',
 'WEB ATTACHED · tap to release':'Attached. Tap again to let go.',
 'Webheart is full; no cooldown spent.':"You're already at full health.",
 'Health is full; no cooldown spent.':"You're already at full health.",
 'Cannot read aim yet; try again.':'Try aiming again.',
 'Cannot read aim yet; retry, or use /web while looking at a structure.':'Try aiming at a block again.',
 'Web visual unavailable; tether physics still active.':"The web isn't showing, but it still works.",
 'Aim at a loaded island or building; this ray reaches unloaded space.':'Aim at something closer.',
 'Relic energy is busy; try again shortly.':'Too much going on right now. Try again in a moment.',
 'Aim at a loaded solid target.':'Aim at a block you can see.',
 'Aim at a loaded solid surface 4–55 blocks away.':'Aim at a block between 4 and 55 blocks away.',
 'Relic save is busy; ability was not spent.':"Couldn't save that use. Try again; it hasn't used your cooldown.",
 'Stormloom needs a valid visible target.':'Aim at a player or mob you can see.',
 'RIFT WARNING · move away from the opening!':'Move away from the opening!',
 'RIFT WARNING · move three blocks away before the pulse!':'Step back at least 3 blocks!',
 'Rift pulse · move outside the warning ring next time.':'Stay outside the ring next time.',
 'BAD OMEN — leave the violet ring before it breaks.':'Get out of the purple ring!',
 'The omen caught you. The ring marks its reach.':'The purple ring caught you.',
 'Bag full — extra loot is on the ground.':"Your bag's full. The extra loot is on the ground.",
 'That position is outside this world.':"You can't build there.",
 'The spawn plaza and bottom seal are protected. Build outside the plaza.':'Spawn and the bottom layer are protected. Build outside spawn.',
 'That chunk is not loaded yet.':"That area hasn't loaded yet. Give it a moment.",
 'Move closer to place that block.':'Move a little closer.',
 'That item is still being saved. Other acknowledged materials can be used.':"That item's still saving. Try a different stack for now.",
 'A Lucky event is using that space.':"There's an event there. Try another spot.",
 'This column is still generating. It has been prioritised for building.':"That bit of the world is still loading. It's next in line.",
 'Building paused: world startup is still retrying.':"The world's still loading. Try again in a moment.",
 'Building paused: player save has not loaded yet. Automatic retry is active.':"Your save's still loading. It'll try again on its own.",
 'Building paused: your save could not be read safely. Automatic retry is active; your inventory is untouched.':"Couldn't load your save. Retrying; your items haven't been changed.",
 'Building paused: arrival repair has not completed. Automatic retry is active.':"Still getting spawn ready for you. Give it a moment.",
 'Building paused: the engine has not confirmed you are alive. Finish respawning and try again.':'Finish respawning, then try building again.',
 'Opening… your reward is already saved.':'Opening...',
 'The leaderboard is reconnecting. Saved scores are kept.':"Couldn't load the leaderboard. Your scores are still saved.",
 'Player combat is opt-in. Relics found in rare loot use the same USE control.':'PvP is always on. Use rare gear the same way as your tools.'
};
function plainText23(text){if(Object.prototype.hasOwnProperty.call(TEXT23,text))return TEXT23[text];if(/^SAVE PAUSED/.test(text))return "Couldn't load your save. Retrying; your items haven't been changed.";
 if(/^Generation retry/.test(text))return 'World loading hit a snag. Retrying.';
 if(/^Spawn repair/.test(text))return "Couldn't get you to spawn yet. Retrying.";
 if(/^Mining paused/.test(text))return "Couldn't save that break. Try again in a moment.";
 if(/^Lasso:/.test(text))return 'Aim at a player within 32 blocks. Make sure nothing is in the way.';
 if(/^Recharging · /.test(text))return 'Wait '+text.slice('Recharging · '.length)+'.';
 if(/^COMPANION · /.test(text))return text.replace(/^COMPANION · /,'New pet: ').replace(' is yours. One Lucky companion at a time.',' is yours. You can keep one pet at a time.');
 if(/^Pocket event · /.test(text))return text.replace(/^Pocket event · /,'Nearby: ').replace(' (nearby scene space is busy).','').replace('5s ward','5 seconds of defence').replace('restorative pulse','Healing');
 if(/^RANK UP · /.test(text))return text.replace(/^RANK UP · /,'New rank: ').replace(' · ',' — ');
 if(/^\d+ more Lucky rewards delivered\.$/.test(text))return text.replace('more Lucky rewards delivered.','more drops.');
 const parts=text.split(' · ');for(let i=0;i<Math.min(2,parts.length);i++)if(TITLES23[parts[i]])parts[i]=TITLES23[parts[i]];return parts.join(' · ')
 .replace(/ · Lucky scene nearby for (\d+)s\. It clears itself; event props do not pay mining loot\./,' nearby for $1 seconds. These blocks do not give loot.')
 .replace(/ · condensed into a personal light shower; scene space is busy\./,' drops nearby.')
 .replace(/WEB ATTACHED · \d+ blocks · tap to release/,'Attached. Tap again to let go.');}
lwSay=function(p,text,color){text=String(text||'');if(/loot waiting|waiting loot|satchel|uncollected opening|saved opening|free .*bag slots/i.test(text))return;
 if(Object.prototype.hasOwnProperty.call(TEXT23,text))text=TEXT23[text];
 const ui=/^Sidebar (hidden|shown)\. \/ui to (show|hide) it\.$/.test(text);
 if(!ui&&/\/\w/.test(text)){if(!/^(Generation retry|Spawn repair|SAVE PAUSED|Mining paused)/i.test(text))return;text=text.replace(/\s*·?\s*\/[a-z][\s\S]*$/i,'').trim();}
 if(/^(SAVE PAUSED|Generation retry|Spawn repair|Mining paused)/.test(text))lwError('notice',text);
 text=lwTextClip(plainText23(text),700);if(text)lwTry(()=>api.sendMessage(p,text,{color:color||'#d9e6ef'}));};
lwMenu=function(){};lwToolHelp=function(){};
lwSpiderStatus=function(p){const a=SP.players[p]?.active;if(!a)return 'Web ready';if(a.kind==='lasso')return 'Pulling player. Use again to let go.';return a.phase==='attached'?'Attached. Use again to let go.':a.phase==='flight'?'Firing web...':'Pulling web back...';};
const uiJoinBefore23=onPlayerJoin;
onPlayerJoin=function(p,...args){delete UI23.hidden[p];const v=uiJoinBefore23(p,...args);lwTry(()=>plNativeKit12(p));lwTry(()=>plHud12(p));return v;};
const uiLeaveBefore23=onPlayerLeave;
onPlayerLeave=function(p,...args){delete UI23.hidden[p];return uiLeaveBefore23(p,...args);};


/* Owner-only spawn editing, exact arrival coordinate, and non-destructive
 * landing checks after an edit. Owner identity is the engine ownerDbId only. */
const SPAWN25={point:[0,49,0],pending:Object.create(null),cursor:0};
function spawnArea25(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x,z)<=24;}
function spawnPlayer25(db){if(typeof db!=='string'||!db)return null;return api.getPlayerIds().find(p=>lwTry(()=>lwDb(p),null)===db)??null;}
function spawnEdited25(){if(!lwLoaded(0,-31,0))throw Error('Spawn marker is not loaded yet');return api.getBlockData(0,-31,0)?.persisted?.lwwSpawnEdited25===1;}
function spawnMark25(){if(spawnEdited25())return;const d=api.getBlockData(0,-31,0)?.persisted||{},persisted=Object.assign({},d,{lwwSpawnEdited25:1});lwAssertArg({persisted},'owner spawn edit marker');api.setBlockData(0,-31,0,{persisted});if(!spawnEdited25())throw Error('Spawn edit marker was not saved');}
function spawnClear25(){for(const x of [-1,0])for(const z of [-1,0]){if(!lwLoaded(x,48,z)||!lwLoaded(x,50,z)||!lwNativeSolid(lwNativeBlock(x,48,z))||lwNativeBlock(x,49,z)!=='Air'||lwNativeBlock(x,50,z)!=='Air')return false;}return true;}
// Preserve the small native metadata marker through bottom-layer generation,
// alongside the existing chest-removal journal. No new lobby/player DB keys.
const spawnWriteBefore25=lwWrite;
lwWrite=function(a,b,name){let saved=null;if(a[0]<=0&&b[0]>=0&&a[2]<=0&&b[2]>=0&&a[1]<=-31&&b[1]>=-31){const d=api.getBlockData(0,-31,0)?.persisted;if(d?.lwwSpawnEdited25===1)saved=Object.assign({},d);}
 const v=spawnWriteBefore25(a,b,name);if(saved&&api.getBlockData(0,-31,0)?.persisted?.lwwSpawnEdited25!==1){const d=api.getBlockData(0,-31,0)?.persisted||{};api.setBlockData(0,-31,0,{persisted:Object.assign({},saved,d,{lwwSpawnEdited25:1})});if(!spawnEdited25())throw Error('Spawn edit marker restore failed');}return v;};
// Editing authored spawn Lucky blocks is not a loot/rank farm. Placed Lucky
// materials still use the existing one-material return, not a random reroll.
const spawnMineBefore25=lwMine;
lwMine=function(p,x,y,z,from,to){if(to!=='Air'||!spawnArea25(x,z)||!lwOwner(p))return spawnMineBefore25(p,x,y,z,from,to);
 if(!liveBreakReady18(p,x,y,z,from))return 'preventChange';try{spawnMark25();if(playBlockData13(x,y,z).lwwBuild13)return spawnMineBefore25(p,x,y,z,from,to);liveRemoveEvent18(x,y,z);liveTombstone18(x,y,z);lwWrite([x,y,z],[x,y,z],'Air');return 'preventChange';}catch(e){lwError('owner spawn edit',e);lwSay(p,"Couldn't save that spawn edit. Try again in a moment.");return 'preventChange';}};
const spawnAttemptBefore25=onPlayerAttemptChangeBlock;
onPlayerAttemptChangeBlock=function(p,x,y,z,from,to,...args){if(spawnArea25(x,z)){if(!lwOwner(p)){lwTry(()=>playBuildNotice13(p,x,y,z));return 'preventChange';}if(to==='Air'&&liveBreakReady18(p,x,y,z,from))try{spawnMark25();}catch(e){lwError('owner spawn edit',e);return 'preventChange';}}
 return spawnAttemptBefore25(p,x,y,z,from,to,...args);};
const spawnChangeBefore25=onPlayerChangeBlock;
onPlayerChangeBlock=function(p,x,y,z,from,to,...args){if(spawnArea25(x,z)){if(!lwOwner(p))return 'preventChange';try{if(to==='Air'){if(!liveBreakReady18(p,x,y,z,from))return 'preventChange';}else if(!playBuildReady13(p,x,y,z)||!playBuildTransition13(from,to))return 'preventChange';spawnMark25();}catch(e){lwError('owner spawn commit',e);return 'preventChange';}}
 return spawnChangeBefore25(p,x,y,z,from,to,...args);};
const spawnWorldBefore25=onWorldAttemptChangeBlock;
onWorldAttemptChangeBlock=function(x,y,z,from,to,db,...args){if(!LW.writeDepth&&spawnArea25(x,z)){const p=spawnPlayer25(db);if(p==null||!lwOwner(p)||!LW.players[p]||LW.players[p].blocked)return 'preventChange';}return spawnWorldBefore25(x,y,z,from,to,db,...args);};
const spawnSayBefore25=lwSay;
lwSay=function(p,text,colour){if(String(text).includes('Spawn is blocked.'))text='Spawn is blocked. The owner needs to clear space at (0, 49, 0) and leave a floor below it.';return spawnSayBefore25(p,text,colour);};
// If the owner blocks the exact arrival point, wait rather than erase their
// work or respawn someone inside it. Complete the pending native respawn once
// the owner has made that coordinate safe again.
onRespawnRequest=function(p){if(lwSafeSpawn(p))return SPAWN25.point.slice();if(LW.players[p])LW.players[p].spawned=false;SPAWN25.pending[p]=true;return true;};
const spawnLeaveBefore25=onPlayerLeave;
onPlayerLeave=function(p,...args){delete SPAWN25.pending[p];return spawnLeaveBefore25(p,...args);};
const spawnTickBefore25=tick;
tick=function(ms){spawnTickBefore25(ms);if(!LW.ready||LW.frames%20!==0)return;const ids=Object.keys(SPAWN25.pending);for(let i=0;i<Math.min(2,ids.length);i++){const p=ids[(SPAWN25.cursor+i)%ids.length];if(!api.getPlayerIds().includes(p)){delete SPAWN25.pending[p];continue;}const s=LW.players[p];if(!s||s.blocked)continue;lwTry(()=>{if(!spawnClear25())return;api.forceRespawn(p,SPAWN25.point.slice());if(lwSafeSpawn(p))delete SPAWN25.pending[p];});}SPAWN25.cursor=ids.length?(SPAWN25.cursor+2)%ids.length:0;};
// Keep the player-facing pick/protection wording accurate for the exception.
TOOL_COPY23.pick[1]='Break Lucky blocks for loot. Only the owner can edit spawn. The bottom layer stays protected.';
LW_TOOLS.pick.desc=TOOL_COPY23.pick[1];
TEXT23['The spawn plaza and bottom seal are protected. Build outside the plaza.']='Only the owner can edit spawn. The bottom layer is protected.';


/* Owner spawn Lucky editing must not cancel an otherwise accepted native
 * request. Validate in attempts; save/remove in the documented before-commit
 * callback, and return preventDrop rather than preventChange on success. */
function spawnLuckyEdit26(p,x,z,from,to){return to==='Air'&&spawnArea25(x,z)&&lwOwner(p)&&LW_LUCKY.includes(from);}
function spawnBreakReason26(p,x,y,z,from){if(![x,y,z].every(Number.isInteger)||!lwInside(x,z)||y>LW_CONFIG.maxY)return "You can't edit that spot.";if(y<=LW_CONFIG.minY+2)return 'The bottom layer is protected.';const s=LW.players[p];if(!LW.ready||!s||s.blocked)return "Your save isn't ready. Give it a moment.";if(!lwPlayable(p))return 'Finish joining or respawning, then try again.';if(!lwLoaded(x,y,z))return "That block hasn't loaded yet.";const a=api.getPosition(p);if(!lwValidPos(a)||Math.hypot(x+.5-a[0],y+.5-a[1]-1,z+.5-a[2])>8)return 'Move a little closer.';if(api.getBlock(x,y,z)!==from)return 'That block changed. Try again.';if(lwReceiptHeld(p,api.getSelectedInventorySlotI(p)))return "That item's still saving. Try a different slot.";return '';}
const SPAWN_BREAK26={notice:Object.create(null)};
function spawnBreakNotice26(p,text){if(!text||Date.now()<(SPAWN_BREAK26.notice[p]||0))return;SPAWN_BREAK26.notice[p]=Date.now()+2000;lwSay(p,text,'#ffd7a0');}
const spawnBreakAttemptBefore26=onPlayerAttemptChangeBlock;
onPlayerAttemptChangeBlock=function(p,x,y,z,from,to,...args){if(!spawnLuckyEdit26(p,x,z,from,to))return spawnBreakAttemptBefore26(p,x,y,z,from,to,...args);try{const reason=spawnBreakReason26(p,x,y,z,from);if(reason){spawnBreakNotice26(p,reason);return 'preventChange';}playAuthorize13(p,x,y,z,from,to);return;}catch(e){lwError('spawn break validation',e);spawnBreakNotice26(p,"Couldn't check that edit. Try again.");return 'preventChange';}};
const spawnBreakCommitBefore26=onPlayerChangeBlock;
onPlayerChangeBlock=function(p,x,y,z,from,to,...args){if(!spawnLuckyEdit26(p,x,z,from,to))return spawnBreakCommitBefore26(p,x,y,z,from,to,...args);try{const reason=spawnBreakReason26(p,x,y,z,from);if(reason){spawnBreakNotice26(p,reason);return 'preventChange';}
 spawnMark25();playAuthorize13(p,x,y,z,from,to);
 if(playBlockData13(x,y,z).lwwBuild13){playBreakLucky13(p,x,y,z,from);if(api.getBlock(x,y,z)!=='Air'){spawnBreakNotice26(p,"Couldn't finish that block's saved return. Try again.");return 'preventChange';}}
 else{liveRemoveEvent18(x,y,z);liveTombstone18(x,y,z);lwWrite([x,y,z],[x,y,z],'Air');if(api.getBlock(x,y,z)!=='Air')throw Error('Spawn block removal unconfirmed');}
 return 'preventDrop';
 }catch(e){lwError('spawn break commit',e);spawnBreakNotice26(p,"Couldn't save that edit. The break was stopped; try again.");return 'preventChange';}};
const spawnBreakLeaveBefore26=onPlayerLeave;
onPlayerLeave=function(p,...args){delete SPAWN_BREAK26.notice[p];return spawnBreakLeaveBefore26(p,...args);};


// Resume the matching Lucky save, or initialize a genuinely empty separate Lucky lobby.
lwReadWorld();
for(const pid of api.getPlayerIds())onPlayerJoin(pid);



