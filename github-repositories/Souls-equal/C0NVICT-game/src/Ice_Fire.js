import { trackDragonKill } from "./quest.js";

const DRAGON_DEFAULTS={name:"Dragon",arenaRadius:30,flyHeight:16,activateRadius:45,leashRadius:90,hp:800,hpPerPlayer:300,respawnMinutes:10,scale:1.6,speed:.45,updateEvery:1,reward:3e3,coinKey:"bj_coins",startCoins:1e3,damage:{breath:6,dive:18,fireball:12,roar:4,spin:14,land:24,stomp:6,heatwave:10,flame:4,draco:16,icicle:15,icebeam:14,icetick:2,thunder:22,electro:18},attacks:{breath:3,dive:2,fireballs:2,roar:1,spin:1,land:2},hitCooldownMs:350,reach:7,colors:{},pivotBottom:!0,yawOffset:0,yawSign:1,pitchSign:-1,rollSign:-1,rotOrder:"YXZ",debug:!1,detail:1,moves:["heatwave","flamethrower","draco"],moveWeight:2,drops:[{item:"Sanguine Shard",min:5,max:12},{item:"Empty Fuel Cell",name:"Fire Dragon Egg",min:1,max:1,chance:.1}]},DRAGON_AUTO={enabled:!1,firstMinutes:5,everyMinutes:20,minPlayers:1,spread:12,noSpawnNear:[],announce:!0,settings:{}},DRAGON_RANGED={mult:1,bow:9,crossbow:12,bullet:6,explosive:25,magic:10,throwable:4,guns:{"AK-47":[6,3],M16:[6,3],MP40:[5,2],"TAR-21":[6,3],M1911:[7,0],"One Shot Pistol":[20,0],"Double Barrel":[14,0],AWP:[30,0],Deagle:[12,0],"Striker-12":[12,0],VSR:[25,0],DMR:[14,0],Minigun:[4,1],FMR:[8,3],SKAR:[8,3],"Block-19":[6,3],"Mini Izu":[5,2]},gunRange:80,pad:.4},DRAGON_COLORS={body:[30,30,36],shade:[18,18,22],membrane:[120,14,20],spine:[14,14,18],horn:[236,226,200],eye:[80,200,255],crystal:[255,140,60],eyeRage:[255,250,230],fireball:[255,120,20],belly:[228,170,96],bellyShade:[190,128,70],fang:[248,244,232],claw:[34,28,26],nostril:[255,120,30],brow:[60,6,12],cheek:[66,8,14]},DRAGON_ARENAS=[],DRAGON_RIDE={riders:[],summoners:[],name:"Dragon rider",scale:1.2,colors:{body:[30,30,36],shade:[18,18,22],membrane:[120,14,20],eye:[80,200,255]},walkSpeed:.32,maxSpeed:1.1,startThrottle:.3,throttleUp:.015,turnRate:.08,breathDamage:4,fireballDamage:10,fireballCooldownMs:700,breathMaxTicks:80,despawnSeconds:30,pvp:!0,showControls:!0,control:"free",velThreshold:1,velJump:3,strafeSpeed:.3,tpEvery:3,tpThreshold:.03,freeBoost:4,climbSpeed:9,freeLead:.1,smoothA:.35,smoothB:.06,freeClientOptions:{}};let dr=null,D=DRAGON_DEFAULTS,S=D.scale,DC=DRAGON_COLORS,tickNo=0,nextId=1;const dragons=[],lastHit=new Map,riding=new Map;function use(t){dr=t,D=t.cfg,S=D.scale,DC=t.colors}function withInst(t,r){const e=dr;use(t);try{return r()}finally{e?use(e):dr=null}}function merge(t,r){const e={};for(const r in t)e[r]=t[r];for(const o in r||{}){const a=r[o];e[o]=a&&"object"==typeof a&&!Array.isArray(a)&&t[o]&&"object"==typeof t[o]&&!Array.isArray(t[o])?merge(t[o],a):a}return e}const now=()=>Date.now(),players=()=>{try{return api.getPlayerIds()}catch(t){return[]}},posOf=t=>{try{return api.getPosition(t)}catch(t){return null}},dist=(t,r)=>Math.hypot(t[0]-r[0],t[1]-r[1],t[2]-r[2]),distXZ=(t,r)=>Math.hypot(t[0]-r[0],t[2]-r[2]),rnd=(t,r)=>t+Math.random()*(r-t),say=(t,r,e)=>{try{api.sendMessage(t,r,{color:e||"#ff7744"})}catch(t){}},sound=(t,r,e,o)=>{try{api.broadcastSound(r,e,o,{playerIdOrPos:t,maxHearDist:80})}catch(t){}},hurt=(t,r,k)=>{"breath"===k&&(r=armorBreath(t,r));try{api.applyHealthChange(t,-Math.max(1,Math.round(r)))}catch(t){}},push=(t,r,e,o)=>{try{api.applyImpulse(t,r,e,o)}catch(t){}},shake=(t,r,e)=>{try{api.shakePlayerCamera(t,r,e)}catch(t){}},fx=(t,r,e)=>{if(dr&&dr.cfg&&/Firecracker/.test(t)){if("ice"===dr.cfg.variant){iceBurst(r,e);return}if("storm"===dr.cfg.variant){sparkBurst(r,e);return}}try{api.playParticleEffect({presetId:t,pos1:[r[0]-e,r[1]-e,r[2]-e],pos2:[r[0]+e,r[1]+e,r[2]+e]})}catch(t){}};function nearPlayers(t,r){const e=[];for(const o of players()){const a=posOf(o);a&&dist(a,t)<=r&&e.push([o,a])}return e}function inArena(){const t=dr.center,r=[];for(const e of players()){const o=posOf(e);o&&distXZ(o,t)<=D.leashRadius&&r.push([e,o])}return r}function basis(t,r){const e=Math.sin(t),o=Math.cos(t),a=Math.sin(r),n=Math.cos(r);return{f:[e*n,a,o*n],r:[o,0,-e],u:[-e*a,n,-o*a]}}function at(t,r,e,o,a){return[t[0]+r.r[0]*e+r.u[0]*o+r.f[0]*a,t[1]+r.r[1]*e+r.u[1]*o+r.f[1]*a,t[2]+r.r[2]*e+r.u[2]*o+r.f[2]*a]}function box(t,r,e,o,a){const n={width:t*S,height:r*S,depth:e*S,diffuseColor:o};a&&(n.emissiveColor=a);let d=null;try{d=api.attemptCreateMeshEntity("Box",n,"")}catch(t){}if(null==d)return null;meshUsed++;return{id:d,h:r*S}}const tint=(c,k)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k))));
const HORN_PTS_ICE=[[.26,.32,-.15],[.4,.72,-.3],[.5,1.12,-.5],[.5,1.5,-.85]];
const HORN_BRANCH_ICE=[[1,[.78,.98,.1]],[2,[.92,1.5,-.25]]];
const ICE_COLORS={body:[188,216,238],shade:[118,158,208],membrane:[118,186,232],spine:[96,138,196],horn:[226,246,255],eye:[110,255,255],eyeRage:[255,255,255],fireball:[110,215,255],belly:[242,249,255],bellyShade:[200,222,242],fang:[255,255,255],claw:[88,118,160],nostril:[140,230,255],brow:[88,124,176],cheek:[96,136,186],crystal:[150,236,255]};
const DRAGON_ICE={variant:"ice",name:"Frost Dragon",moves:["icicle","icebeam","draco"],drops:[{item:"Spectral Shard",min:5,max:12},{item:"Empty Fuel Cell",name:"Frost Dragon Egg",min:1,max:1,chance:.1}],scale:1.8,hp:900,hpPerPlayer:320,speed:.42,damage:{breath:5,dive:20,fireball:13,roar:5,spin:15,land:26,stomp:7},attacks:{breath:3,dive:1,fireballs:3,roar:2,spin:1,land:2},colors:ICE_COLORS};
const HORN_PTS_STORM=[[.25,.28,-.2],[.32,.4,-.7],[.36,.4,-1.3],[.3,.26,-1.9]];
const HORN_BRANCH_STORM=[[0,[.1,.98,-.35]],[1,[.62,.78,-.92]]];
const STORM_COLORS={body:[46,42,102],shade:[26,22,64],membrane:[84,72,172],spine:[130,230,255],horn:[222,228,255],eye:[255,240,90],eyeRage:[255,255,255],fireball:[150,215,255],belly:[150,140,225],bellyShade:[108,98,190],fang:[255,255,255],claw:[22,20,44],nostril:[160,235,255],brow:[30,26,70],cheek:[36,32,84],crystal:[120,236,255]};
const DRAGON_STORM={variant:"storm",name:"Storm Dragon",moves:["thunder","electro","draco"],drops:[{item:"Voltite Dust",min:5,max:12},{item:"Empty Fuel Cell",name:"Storm Dragon Egg",min:1,max:1,chance:.1}],scale:1.7,hp:800,hpPerPlayer:300,speed:.52,damage:{breath:5,dive:19,fireball:15,roar:5,spin:14,land:22,stomp:6},attacks:{breath:2,dive:3,fireballs:4,roar:1,spin:1,land:1},colors:STORM_COLORS};
const DRAGON_VARIANTS={ice:DRAGON_ICE,storm:DRAGON_STORM};
function cfgFor(o){const v=o&&o.variant&&DRAGON_VARIANTS[o.variant];return merge(merge(DRAGON_DEFAULTS,v||{}),o||{})}
function rideCfg(vr){const v=vr&&DRAGON_VARIANTS[vr];const rc=merge({},DRAGON_RIDE);if(v)delete rc.colors;return merge(merge(DRAGON_DEFAULTS,v||{}),rc)}
const chilled=new Map;
function chill(p,ms,m){if(riding.has(p))return;chilled.set(p,now()+(ms||3000));try{api.setClientOption(p,"speedMultiplier",m===undefined?.45:m)}catch(t){}}
function shock(p){shake(p,.9,500);chill(p,1200,.55)}
function hitFx(p){const v=dr&&dr.cfg&&dr.cfg.variant;if("ice"===v)chill(p);else if("storm"===v)shock(p)}
function coneGrad(){const v=dr.cfg.variant;if("ice"===v)return[{timeFraction:0,minColor:[230,250,255,1],maxColor:[130,220,255,1]},{timeFraction:1,minColor:[60,120,200,.2],maxColor:[30,70,140,0]}];if("storm"===v)return[{timeFraction:0,minColor:[255,255,220,1],maxColor:[150,225,255,1]},{timeFraction:1,minColor:[110,120,255,.2],maxColor:[70,60,200,0]}];return[{timeFraction:0,minColor:[255,230,120,1],maxColor:[255,160,40,1]},{timeFraction:1,minColor:[120,20,0,.2],maxColor:[60,10,0,0]}]}
function sparkBurst(r,e){try{api.playParticleEffect({texture:"square_particle",pos1:[r[0]-e,r[1]-e*.3,r[2]-e],pos2:[r[0]+e,r[1]+e,r[2]+e],dir1:[-1,-.2,-1],dir2:[1,1.2,1],minLifeTime:.2,maxLifeTime:.5,minEmitPower:5,maxEmitPower:11,minSize:.1,maxSize:.28,manualEmitCount:Math.round(20*e)+10,gravity:[0,-1,0],blendMode:1,colorGradients:[{timeFraction:0,minColor:[255,255,230,1],maxColor:[160,230,255,1]},{timeFraction:1,minColor:[110,140,255,0],maxColor:[80,90,255,0]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1},{timeFraction:1,factor:.15,factor2:.3}]})}catch(t){}}
function stormSpark(p){try{api.playParticleEffect({texture:"square_particle",pos1:[p[0]-.5,p[1]-.5,p[2]-.5],pos2:[p[0]+.5,p[1]+.5,p[2]+.5],dir1:[-1,-1,-1],dir2:[1,1,1],minLifeTime:.15,maxLifeTime:.35,minEmitPower:1,maxEmitPower:4,minSize:.08,maxSize:.2,manualEmitCount:4,gravity:[0,0,0],blendMode:1,colorGradients:[{timeFraction:0,minColor:[255,255,210,1],maxColor:[150,230,255,1]},{timeFraction:1,minColor:[90,140,255,0],maxColor:[60,90,255,0]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]})}catch(t){}}
function lightningFx(to){let x=to[0],z=to[2];for(let i=0;i<9;i++){const y=to[1]+i*3.2,nx=i<8?to[0]+rnd(-1.6,1.6):x,nz=i<8?to[2]+rnd(-1.6,1.6):z;try{api.playParticleEffect({texture:"square_particle",pos1:[x-.12,y,z-.12],pos2:[nx+.12,y+3.2,nz+.12],dir1:[0,0,0],dir2:[0,0,0],minLifeTime:.25,maxLifeTime:.4,minEmitPower:0,maxEmitPower:.4,minSize:.35,maxSize:.6,manualEmitCount:16,gravity:[0,0,0],blendMode:1,colorGradients:[{timeFraction:0,minColor:[255,255,235,1],maxColor:[170,228,255,1]},{timeFraction:1,minColor:[120,160,255,0],maxColor:[90,130,255,0]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]})}catch(t){}x=nx;z=nz}sparkBurst(to,3);sound(to,"cannonFire",1,1.5)}
function chillTick(){const n=now();for(const[p,t]of chilled)if(n>=t){chilled.delete(p);if(!riding.has(p))try{api.setClientOptionToDefault(p,"speedMultiplier")}catch(t){}}}
function iceBurst(r,e){try{api.playParticleEffect({texture:"square_particle",pos1:[r[0]-e,r[1]-e*.3,r[2]-e],pos2:[r[0]+e,r[1]+e,r[2]+e],dir1:[-1,.4,-1],dir2:[1,1.4,1],minLifeTime:.4,maxLifeTime:.9,minEmitPower:3,maxEmitPower:7,minSize:.15,maxSize:.4,manualEmitCount:Math.round(18*e)+8,gravity:[0,-3,0],blendMode:1,colorGradients:[{timeFraction:0,minColor:[235,250,255,1],maxColor:[140,225,255,1]},{timeFraction:1,minColor:[80,150,220,0],maxColor:[60,110,200,0]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1},{timeFraction:1,factor:.2,factor2:.4}]})}catch(t){}}
const NECK_W=[.76,.68,.6,.53,.47],NECK_H=[.72,.64,.56,.5,.44],NECK_L=[.5,.46,.42,.4,.36];
const TAIL_W=[.64,.55,.47,.4,.33,.27,.21,.16],TAIL_H=[.56,.48,.42,.36,.3,.25,.2,.15],TAIL_L=.54;
const HORN_PTS=[[.26,.3,-.2],[.34,.52,-.58],[.4,.66,-1.04],[.36,.62,-1.5]],HORN_T=[.17,.13,.09];
const WING_ARM=1.25,WING_FORE=1.35,WING_FINGER=[2.3,2.35,2.05,1.6],WING_FAN=[0,.4,.8,1.15];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm3=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mid3=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];

function aimAt(part,center,dir,upHint){
 if(part===null||part===undefined)return;
 const d=norm3(dir);
 const hz=Math.hypot(d[0],d[2]);
 const yaw=hz>1e-5?Math.atan2(d[0],d[2]):dr.yaw;
 const pitch=Math.asin(Math.max(-1,Math.min(1,d[1])));
 let roll=0;
 if(upHint){
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  const u0=[-sy*sp,cp,-cy*sp],r0=[cy,0,-sy];
  const n=norm3(upHint);
  roll=Math.atan2(-dot3(n,r0),dot3(n,u0));
 }
 place(part,center,yaw,pitch,roll);
}

function aim(part,a,b,upHint){
 aimAt(part,mid3(a,b),sub3(b,a),upHint);
}

const MESH_LIMIT=385;
let meshUsed=0;

function discardBody(t){
 for(const x of allParts(t)){
  try{api.deleteMeshEntity(x.id)}catch(e){}
  meshUsed--;
 }
}
function park(part){
 if(part===null||part===undefined)return;
 if(!part.parked){
  part.parked=true;
  part.lp=null;
  part.lr=null;
  try{api.setPosition(part.id,0,-400,0)}catch(e){}
 }
}

function makeBody(){
 const t={};
 const v=D.variant,ice=v==="ice",storm=v==="storm";
 const bk=D.baby||0;
 const HP=ice?HORN_PTS_ICE:storm?HORN_PTS_STORM:HORN_PTS;
 const hs=1+.85*bk,hk=1-.45*bk,ek=1+1.2*bk,bw=1+.3*bk;
 const nk=(storm?1.15:1)*(1-.5*bk),tk=(storm?1.12:1)*(1-.4*bk),wk=(storm?1.12:1)*(1-.4*bk);
 const cap=D.meshCap||94;
 let used=0,fail=false;
 const sh=k=>tint(DC.body,k);
 const cb=(w,h,d,c,e)=>{
  const b=box(w,h,d,c,e);
  if(b===null)fail=true;else used++;
  return b;
 };
 const O=(w,h,d,c,e)=>{
  if(D.detail<=0||used>=cap)return null;
  const b=box(w,h,d,c,e);
  if(b!==null)used++;
  return b;
 };
 const glow=(w,h,d)=>O(w,h,d,DC.crystal,DC.crystal);
 const cry=(w,h,d)=>O(w,h,d,DC.crystal,tint(DC.crystal,.55));
 const pair=f=>[f(0),f(1)];

 t.chest=cb((storm?1.02:1.2)*bw,storm?.95:1.05,storm?1.45:1.4,DC.body);
 if(t.chest===null)return null;
 t.mid=cb((storm?.86:1.02)*bw,storm?.82:.92,storm?1.25:1.2,sh(.92));
 t.hip=cb((storm?.74:.9)*bw,storm?.72:.82,storm?1.2:1.15,DC.shade);
 t.spines=storm?[cb(.08,.7,.34,DC.crystal,DC.crystal),cb(.08,.62,.3,DC.crystal,DC.crystal),cb(.08,.52,.28,DC.crystal,DC.crystal)]:ice?[cb(.18,.8,.18,DC.crystal,tint(DC.crystal,.55)),cb(.16,.66,.16,DC.crystal,tint(DC.crystal,.55)),cb(.14,.52,.14,DC.crystal,tint(DC.crystal,.55))]:[cb(.1,.42,.5,DC.spine),cb(.1,.36,.46,DC.spine),cb(.1,.3,.4,DC.spine)];
 t.neck=[];
 for(let i=0;i<5;i++)t.neck.push(cb(NECK_W[i]*(storm?.88:1)*bw,NECK_H[i]*(storm?.9:1),NECK_L[i]*nk*1.18,i%2?sh(.9):DC.body));
 t.head=cb((storm?.68:.8)*hs,(storm?.5:.56)*hs,.82*hs,DC.body);
 t.snout=cb((storm?.42:.52)*hs,(storm?.26:.3)*hs,(storm?.88:.72)*hs,sh(1.06));
 t.jaw=cb((storm?.38:.46)*hs,.12*hs,(storm?1.08:.95)*hs,DC.shade);
 t.eyes=[cb(.08*ek*hs,.12*ek*hs,.22*ek*hs,DC.eye,DC.eye),cb(.08*ek*hs,.12*ek*hs,.22*ek*hs,DC.eye,DC.eye)];
 t.horns=[[],[]];
 for(let s=0;s<2;s++)for(let i=0;i<3;i++){
  const a=HP[i],b=HP[i+1];
  const len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*hk*hs*1.12;
  t.horns[s].push(cb(HORN_T[i]*hk*hs,HORN_T[i]*hk*hs,len,DC.horn));
 }
 t.tail=[];
 for(let i=0;i<8;i++)t.tail.push(cb(TAIL_W[i]*(storm?.85:1)*bw,TAIL_H[i]*(storm?.9:1),TAIL_L*tk*1.2,i%2?DC.shade:DC.body));
 t.tip=storm?cb(.14,.14,.95,DC.crystal,DC.crystal):ice?cb(.22,.95,.22,DC.crystal,tint(DC.crystal,.55)):cb(.55,.07,.7,tint(DC.body,.7));
 t.wings=[];
 for(let s=0;s<2;s++){
  const w={fingers:[],gaps:[],claw:null,icicles:[null,null,null,null]};
  w.arm=cb(.28*bw,.26*bw,WING_ARM*wk*1.08,sh(1.1));
  w.fore=cb(.22*bw,.2*bw,WING_FORE*wk*1.08,sh(1.15));
  for(let k=0;k<4;k++)w.fingers.push(storm?cb(.1,.1,WING_FINGER[k]*wk*1.04,DC.crystal,DC.crystal):cb(.13,.13,WING_FINGER[k]*wk*1.04,tint(DC.body,.75)));
  for(let k=0;k<3;k++){
   const avg=(WING_FINGER[k]+WING_FINGER[k+1])/2*wk;
   w.gaps.push(cb(.55-.06*k,.05,avg*.68,tint(DC.membrane,1+.12*k)));
  }
  w.root=cb(1.25*wk,.05,2.1*wk,tint(DC.membrane,.85));
  t.wings.push(w);
 }
 t.legs=[cb(.36*bw,.42,.74,sh(1.02)),cb(.36*bw,.42,.74,sh(1.02))];
 t.shins=[cb(.26*bw,.26,.62,DC.shade),cb(.26*bw,.26,.62,DC.shade)];
 t.arms=[cb(.3*bw,.32,.68,DC.body),cb(.3*bw,.32,.68,DC.body)];
 t.forearms=[cb(.22*bw,.22,.6,DC.shade),cb(.22*bw,.22,.6,DC.shade)];
 t.paws=[cb(.3,.15,.52,DC.shade),cb(.3,.15,.52,DC.shade),cb(.28,.15,.46,DC.shade),cb(.28,.15,.46,DC.shade)];

 t.tip2=null;t.tipSpike=null;t.hump=null;t.chestCrystal=null;
 t.bellies=[null,null,null];
 t.haunch=[null,null];
 t.neckSpines=[null,null,null,null,null];
 t.brows=[null,null];t.nostrils=[null,null];t.fangsUp=[null,null];t.fangsLow=[null,null];t.ears=[null,null];
 t.tailSpines=[null,null,null,null,null,null,null,null];
 t.veinTorso=[null,null,null];t.veinNeck=[null,null,null,null,null];t.veinTail=[null,null,null,null,null,null];
 t.pauldrons=[null,null];t.hornBranch=[null,null,null,null];t.mane=[null,null,null];

 const mk={
  tipExtra(){
   t.tip2=storm?glow(.12,.12,.75):ice?cry(.18,.7,.18):O(.55,.07,.4,tint(DC.body,.5));
   t.tipSpike=storm?glow(.12,.12,.75):ice?cry(.16,.6,.16):O(.12,.12,.6,DC.horn);
  },
  neckSpines(){for(let i=0;i<5;i++)t.neckSpines[i]=storm?glow(.07,.4-.04*i,.26):ice?cry(.12,.46-.05*i,.12):O(.08,.3-.035*i,.34,DC.spine)},
  fangs(){
   for(let i=0;i<2;i++){t.fangsUp[i]=O(.07*hs,.28*hs,.07*hs,DC.fang);t.fangsLow[i]=O(.06*hs,.22*hs,.06*hs,DC.fang)}
  },
  veinTorso(){for(let i=0;i<3;i++)t.veinTorso[i]=glow(.07,.04,1.2)},
  veinNeck(){for(let i=0;i<5;i++)t.veinNeck[i]=glow(.07,.04,NECK_L[i]*nk*1.1)},
  veinTail(){for(let i=0;i<5;i++)t.veinTail[i]=glow(.06,.04,TAIL_L*tk*1.1)},
  chestCrystal(){t.chestCrystal=ice?cry(.28,.55,.28):glow(.34,.34,.22)},
  hornBranch(){for(let i=0;i<4;i++)t.hornBranch[i]=ice?O(.1,.1,.55,DC.horn):glow(.07,.07,.7)},
  pauldrons(){for(let i=0;i<2;i++)t.pauldrons[i]=ice?cry(.3,.72,.3):O(.07,.6,.55,DC.membrane)},
  mane(){for(let i=0;i<3;i++)t.mane[i]=cry(.1,.42,.1)},
  tailSpines(){for(let i=0;i<8;i+=2)t.tailSpines[i]=storm?glow(.07,.34-.03*i,.3):ice?cry(.1,.4-.03*i,.1):O(.07,.3-.02*i,.4-.03*i,DC.spine)},
  icicles(){for(const w of t.wings){w.icicles[0]=ice?O(.09,.09,.75,DC.horn):null;w.icicles[2]=ice?O(.09,.09,.75,DC.horn):null}},
  stormProngs(){for(const w of t.wings){w.icicles[1]=glow(.08,.08,.8);w.icicles[3]=glow(.08,.08,.8)}},
  bellies(){
   t.bellies[0]=O(.84,.12,1.25,DC.belly);t.bellies[1]=O(.72,.1,1.1,DC.bellyShade);t.bellies[2]=O(.62,.1,1,DC.belly);
  },
  hump(){t.hump=O(.95,.3,.9,DC.shade)},
  haunch(){for(let i=0;i<2;i++)t.haunch[i]=O(.4,.7,.85,sh(1.04))},
  brows(){for(let i=0;i<2;i++)t.brows[i]=O(.26*hs,.11*hs,.52*hs,DC.brow)},
  ears(){for(let i=0;i<2;i++)t.ears[i]=storm?O(.04,.5*hs,.95*hs,DC.membrane):O(.05,.42*hs,.42*hs,DC.membrane)},
  wingClaw(){for(const w of t.wings)w.claw=O(.1,.1,.42,DC.horn)},
  nostrils(){for(let i=0;i<2;i++)t.nostrils[i]=O(.1*hs,.1*hs,.06*hs,DC.nostril,DC.nostril)}
 };
 const order=storm?["tipExtra","stormProngs","neckSpines","veinTorso","veinNeck","veinTail","chestCrystal","hornBranch","fangs","pauldrons","tailSpines","bellies","hump","haunch","brows","ears","wingClaw","nostrils"]:ice?["tipExtra","neckSpines","fangs","hornBranch","pauldrons","chestCrystal","mane","tailSpines","icicles","bellies","haunch","hump","brows","ears","wingClaw","nostrils"]:["tipExtra","neckSpines","fangs","tailSpines","bellies","hump","haunch","brows","ears","wingClaw","nostrils"];
 for(const k of order)mk[k]();
 t.fail=fail;
 t.used=used;
 return t;
}

function allParts(t){
 const list=[t.chest,t.mid,t.hip,t.hump,t.head,t.snout,t.jaw,t.tip,t.tip2,t.tipSpike,t.chestCrystal,...t.spines,...t.bellies,...t.haunch,...t.neck,...t.neckSpines,...t.veinTorso,...t.veinNeck,...t.veinTail,...t.eyes,...t.brows,...t.nostrils,...t.fangsUp,...t.fangsLow,...t.ears,...t.horns[0],...t.horns[1],...t.hornBranch,...t.pauldrons,...t.mane,...t.tail,...t.tailSpines,...t.legs,...t.shins,...t.arms,...t.forearms,...t.paws];
 for(const w of t.wings)list.push(w.arm,w.fore,w.root,w.claw,...w.fingers,...w.gaps,...w.icicles);
 return list.filter(x=>x!==null&&x!==undefined);
}

function pose(){
 const parts=dr.parts,tick=tickNo,e=S,w=wingUpdate();
 const ice=dr.cfg.variant==="ice",storm=dr.cfg.variant==="storm";
 const bk=dr.cfg.baby||0;
 const HP=ice?HORN_PTS_ICE:storm?HORN_PTS_STORM:HORN_PTS;
 const BR=ice?HORN_BRANCH_ICE:storm?HORN_BRANCH_STORM:[];
 const cr=ice?.7:0;
 const hs=1+.85*bk,hk=1-.45*bk,eh=e*hs,ehh=e*hs*hk;
 const nk=(storm?1.15:1)*(1-.5*bk),tk=(storm?1.12:1)*(1-.4*bk),wk=(storm?1.12:1)*(1-.4*bk);
 const sparkPts=[];
 const base=[dr.pos[0],dr.pos[1]-.16*w.s0*e*w.amp,dr.pos[2]];
 const yaw=dr.yaw,pitch=dr.pitch;
 let dyaw=yaw-(dr.prevYaw===undefined?yaw:dr.prevYaw);
 while(dyaw>Math.PI)dyaw-=2*Math.PI;
 while(dyaw<-Math.PI)dyaw+=2*Math.PI;
 dr.prevYaw=yaw;
 dr.bend=.85*(dr.bend||0)+.15*Math.max(-.4,Math.min(.4,6*dyaw));
 const bend=dr.bend+.03*Math.sin(.1*tick);
 const yawF=yaw+.5*bend,yawB=yaw-.5*bend;
 const bM=basis(yaw,pitch),bF=basis(yawF,pitch),bB=basis(yawB,pitch);
 const chestPos=at(base,bF,0,.05*e,1.1*e);
 const hipPos=at(base,bB,0,-.03*e,-1.05*e);
 const airTarget=dr.grounded?0:1;
 dr.airA=(dr.airA===undefined?airTarget:dr.airA)+.15*(airTarget-(dr.airA===undefined?airTarget:dr.airA));
 const air=dr.airA;

 place(parts.chest,chestPos,yawF,pitch);
 place(parts.mid,base,yaw,pitch);
 place(parts.hip,hipPos,yawB,pitch);
 place(parts.hump,at(chestPos,bF,0,.56*e,-.05*e),yawF,pitch+.08);
 place(parts.spines[0],at(chestPos,bF,0,.7*e,-.2*e),yawF+(storm?.4:0),pitch+.25,cr);
 place(parts.veinTorso[0],at(chestPos,bF,0,.5*e,0),yawF,pitch);
 place(parts.veinTorso[1],at(base,bM,0,.43*e,0),yaw,pitch);
 place(parts.veinTorso[2],at(hipPos,bB,0,.38*e,0),yawB,pitch);
 place(parts.spines[1],at(base,bM,0,.56*e,-.1*e),yaw+(storm?-.4:0),pitch+.25,cr);
 place(parts.spines[2],at(hipPos,bB,0,.48*e,-.1*e),yawB+(storm?.4:0),pitch+.25,cr);
 place(parts.bellies[0],at(chestPos,bF,0,-.5*e,0),yawF,pitch);
 place(parts.bellies[1],at(base,bM,0,-.46*e,0),yaw,pitch);
 place(parts.bellies[2],at(hipPos,bB,0,-.42*e,0),yawB,pitch);
 if(storm){
  place(parts.chestCrystal,at(chestPos,bF,0,-.1*e,.74*e),yawF,pitch);
  for(let i=0;i<2;i++){const s=i?1:-1;place(parts.pauldrons[i],at(chestPos,bF,s*.5*e,.5*e,-.15*e),yawF+s*.5,pitch+.25,s*.5)}
 }else{
  place(parts.chestCrystal,at(chestPos,bF,0,-.05*e,.78*e),yawF,pitch+1.2,.4);
  for(let i=0;i<2;i++){const s=i?1:-1;place(parts.pauldrons[i],at(chestPos,bF,s*.66*e,.5*e,.15*e),yawF+s*.3,pitch,s*.6)}
 }

 let g=at(chestPos,bF,0,.3*e,.55*e);
 let ny=yawF;
 const lookDelta=dr.lookYaw-yawF,lookP=dr.lookPitch;
 for(let i=0;i<5;i++){
  ny=yawF+lookDelta*(i+1)/5;
  const np=pitch+.5+(lookP-.5)*(i+1)/5+.04*Math.sin(.08*tick+i*.7);
  const nb=basis(ny,np);
  const step=mul(nb.f,NECK_L[i]*nk*e);
  const seg=add(g,mul(step,.5));
  place(parts.neck[i],seg,ny,np);
  place(parts.neckSpines[i],at(seg,nb,0,(NECK_H[i]/2+.08)*e,0),ny+(storm?(i%2?.4:-.4):0),np+.3,cr);
  place(parts.veinNeck[i],at(seg,nb,0,(NECK_H[i]*(storm?.45:.5)+.02)*e,0),ny,np);
  g=add(g,step);
 }

 const headPitch=pitch+.6*lookP;
 const hb=basis(ny,headPitch);
 const headPos=at(g,hb,0,.04*eh,.4*eh);
 place(parts.head,headPos,ny,headPitch);
 const snoutPos=at(headPos,hb,0,-.06*eh,(storm?.76:.68)*eh);
 place(parts.snout,snoutPos,ny,headPitch-.04);
 const jawPitch=headPitch-.5*dr.jaw;
 const jawBase=at(headPos,hb,0,-.27*eh,-.1*eh);
 const jb=basis(ny,jawPitch);
 const jawPos=at(jawBase,jb,0,0,(storm?.58:.52)*eh);
 place(parts.jaw,jawPos,ny,jawPitch);
 dr.headPos=headPos;
 dr.headDir=hb.f;
 dr.mouth=at(snoutPos,hb,0,-.12*eh,(storm?.62:.55)*eh);
 for(let i=0;i<2;i++){
  const s=i?1:-1;
  place(parts.eyes[i],at(headPos,hb,s*(storm?.35:.41)*eh,.1*eh,.22*eh),ny,headPitch);
  place(parts.brows[i],at(headPos,hb,s*.3*eh,.3*eh,.18*eh),ny+s*.22,headPitch);
  place(parts.nostrils[i],at(snoutPos,hb,s*.14*eh,.1*eh,.37*eh),ny,headPitch);
  place(parts.fangsUp[i],at(snoutPos,hb,s*.2*eh,-.3*eh,.3*eh),ny,headPitch);
  place(parts.fangsLow[i],at(jawPos,jb,s*.16*eh,.16*eh,.36*eh),ny,jawPitch);
  place(parts.ears[i],at(headPos,hb,s*(storm?.4:.46)*eh,.1*eh,storm?-.55*eh:-.42*eh),ny+s*(storm?.4:.7),headPitch+.1);
  for(let k=0;k<3;k++){
   const a=HP[k],b=HP[k+1];
   const pa=at(headPos,hb,s*a[0]*ehh,a[1]*ehh,a[2]*ehh),pb=at(headPos,hb,s*b[0]*ehh,b[1]*ehh,b[2]*ehh);
   aim(parts.horns[i][k],pa,pb);
  }
  for(let k=0;k<BR.length;k++){
   const src=HP[BR[k][0]],dst=BR[k][1];
   aim(parts.hornBranch[i*2+k],at(headPos,hb,s*src[0]*ehh,src[1]*ehh,src[2]*ehh),at(headPos,hb,s*dst[0]*ehh,dst[1]*ehh,dst[2]*ehh));
  }
 }
 for(let k=0;k<3;k++)place(parts.mane[k],at(jawPos,jb,0,-.26*eh,(.38-.3*k)*eh),ny,jawPitch,.5);

 g=at(hipPos,bB,0,0,-.5*e);
 let ty=yawB;
 let tailDir=null;
 for(let i=0;i<8;i++){
  ty=yawB-.6*bend*(i+1)/4+.16*Math.sin(.12*tick-.45*i)*(i+1)/4+dr.tailSwing*(i+1)/8;
  const tp=pitch-.04*i;
  const tb=basis(ty,tp);
  const step=mul(tb.f,-TAIL_L*tk*e);
  const seg=add(g,mul(step,.5));
  place(parts.tail[i],seg,ty,tp);
  place(parts.tailSpines[i],at(seg,tb,0,(TAIL_H[i]*(storm?.45:.5)+.06)*e,0),ty+(storm?(i%2?.4:-.4):0),tp+.25,cr);
  if(i<5)place(parts.veinTail[i],at(seg,tb,0,(TAIL_H[i]*(storm?.45:.5)+.02)*e,0),ty,tp);
  g=add(g,step);
  tailDir=tb;
 }
 dr.tailEnd=g;
 const tipPos=add(g,mul(tailDir.f,-.35*e));
 if(storm){
  const back=mul(tailDir.f,-1);
  place(parts.tip,add(g,mul(back,.45*e)),ty,pitch);
  place(parts.tip2,add(add(g,mul(back,.35*e)),mul(tailDir.r,.14*e)),ty+.55,pitch);
  place(parts.tipSpike,add(add(g,mul(back,.35*e)),mul(tailDir.r,-.14*e)),ty-.55,pitch);
 }else if(ice){
  place(parts.tip,add(g,[0,.45*e,0]),ty,pitch,.3);
  place(parts.tip2,add(g,mul(tailDir.f,-.4*e)),ty+.5,pitch+.9,.4);
  place(parts.tipSpike,add(g,mul(tailDir.f,-.8*e)),ty,pitch+1.2,.2);
 }else{
  place(parts.tip,tipPos,ty+Math.PI/4,0);
  place(parts.tip2,tipPos,ty-Math.PI/4,0);
  place(parts.tipSpike,add(g,mul(tailDir.f,-.85*e)),ty,pitch-.3);
 }

 const foldAmt=Math.max(dr.backFold||0,dr.wing.fold||0);
 const fanScale=1-.72*Math.min(1,foldAmt);
 const hideMem=foldAmt>.5;
 const offs=[-.1,.05,-.05];
 for(let side=0;side<2;side++){
  const sg=side?1:-1,wing=parts.wings[side];
  const dirOf=(roll,sweep)=>rotv([sg,0,0],pitch,yawF+sg*sweep,sg*roll);
  const S0=at(chestPos,bF,.5*sg*e,.45*e,.1*e);
  const d0=dirOf(w.ang[0],offs[0]+w.sweep[0]);
  const El=add(S0,mul(d0,WING_ARM*wk*e));
  const d1=dirOf(w.ang[1],offs[1]+w.sweep[1]);
  const Wr=add(El,mul(d1,WING_FORE*wk*e));
  aim(wing.arm,S0,El);
  aim(wing.fore,El,Wr);
  const tips=[],dirs=[];
  const baseSweep=offs[2]+w.sweep[2];
  for(let k=0;k<4;k++){
   const roll=w.ang[2]+(w.ang[2]-w.ang[1])*.28*k;
   const dk=dirOf(roll,baseSweep+WING_FAN[k]*fanScale);
   dirs.push(dk);
   const tip=add(Wr,mul(dk,WING_FINGER[k]*wk*e));
   tips.push(tip);
   aim(wing.fingers[k],Wr,tip);
   if(storm)aim(wing.icicles[k],tip,add(tip,mul(dk,.8*e)));
   else aim(wing.icicles[k],tip,add(tip,[dk[0]*.15*e,-.7*e,dk[2]*.15*e]));
  }
  if(hideMem){
   for(const gp of wing.gaps)park(gp);
   park(wing.root);
  }else{
   for(let k=0;k<3;k++){
    const avg=(WING_FINGER[k]+WING_FINGER[k+1])/2*wk;
    const md=norm3(add(dirs[k],dirs[k+1]));
    const nrm=cross3(dirs[k],dirs[k+1]);
    aimAt(wing.gaps[k],add(Wr,mul(md,avg*.67*e)),md,nrm);
   }
   const B0=at(base,bM,.5*sg*e,.15*e,-.75*e);
   const inner=mid3(S0,B0),outer=mid3(Wr,tips[3]);
   const axis=sub3(outer,inner);
   aimAt(wing.root,mid3(inner,outer),axis,cross3(axis,sub3(S0,B0)));
  }
  sparkPts.push(tips[3]);
  aimAt(wing.claw,add(Wr,mul(bF.f,.2*e)),add(mul(bF.f,.8),[0,.3,0]),null);
 }

 for(let i=0;i<2;i++){
  const o=i?1:-1;
  const ph=dr.grounded?dr.step+i*Math.PI:0;
  const sw=Math.sin(ph),lift=dr.grounded?.22*Math.max(0,Math.cos(ph)):0;
  const J=at(hipPos,bB,.52*o*e,-.2*e,0);
  place(parts.haunch[i],at(hipPos,bB,.52*o*e,-.05*e,.05*e),yawB,pitch-.25);
  const K=at(J,bB,.04*o*e,(-.5+.2*air+lift*.5)*e,(.25+.2*sw+.2*air)*e);
  const A=at(K,bB,0,(-.4+.28*air+lift*.4)*e,(-.28-.2*sw-.5*air)*e);
  aim(parts.legs[i],J,K);
  aim(parts.shins[i],K,A);
  place(parts.paws[i],at(A,bB,0,-.03*e,.2*e),yawB,pitch-.35*air);
 }
 for(let i=0;i<2;i++){
  const o=i?1:-1;
  const ph=dr.grounded?dr.step+(1-i)*Math.PI:0;
  const sw=Math.sin(ph),lift=dr.grounded?.2*Math.max(0,Math.cos(ph)):0;
  const Sh=at(chestPos,bF,.5*o*e,-.32*e,.15*e);
  const El=at(Sh,bF,.06*o*e,(-.42+.2*air+lift*.5)*e,(-.22-.1*sw-.35*air)*e);
  const Wr=at(El,bF,0,(-.4+.25*air+lift*.4)*e,(.2+.2*sw+.45*air)*e);
  aim(parts.arms[i],Sh,El);
  aim(parts.forearms[i],El,Wr);
  place(parts.paws[2+i],at(Wr,bF,0,-.03*e,.2*e),yawF,pitch-.3*air);
 }
 if(storm&&tick%3===0){
  sparkPts.push(headPos,dr.tailEnd,base);
  stormSpark(sparkPts[Math.floor(Math.random()*sparkPts.length)]);
 }
}

function dropLoot(p){
 const list=D.drops||[];
 const g=groundBelow(p[0],p[1]+2,p[2],40);
 const y=(g===null?dr.center[1]:g)+.6;
 let top=null,best=-1;
 for(const[k,v]of dr.dmgBy)if(v>best){best=v;top=k}
 let count=0;
 for(const e of list){
  if(Math.random()>(e.chance===undefined?1:e.chance))continue;
  const n=e.min+Math.floor(Math.random()*(e.max-e.min+1));
  if(n<=0)continue;
  const attrs=e.name?{customDisplayName:e.name}:undefined;
  const x=p[0]+rnd(-1.5,1.5),z=p[2]+rnd(-1.5,1.5);
  try{
   api.createItemDrop(x,y,z,e.item,n,false,attrs);
   count++;
  }catch(err){
   if(top!==null)try{api.giveItem(top,e.item,n,attrs);count++}catch(err2){}
  }
 }
 if(count>0)for(const[pl]of inArena())say(pl,D.name+" dropped its loot!","#ffd24a");

 if (top !== null && typeof trackDragonKill === "function") {
     trackDragonKill(top, D.name);
 }
}
const fA=(c,a)=>[c[0],c[1],c[2],a];
const fCount=v=>Math.max(1,Math.round(v));
const fRand=(a,b)=>a+Math.random()*(b-a);
const fBox=(c,rx,ry,rz)=>({pos1:[c[0]-rx,c[1]-ry,c[2]-rz],pos2:[c[0]+rx,c[1]+ry,c[2]+rz]});
const fDirBox=(a,b)=>({dir1:[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2])],dir2:[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.max(a[2],b[2])]});
const fColor=(life,delay,stops)=>{
 const f=delay/life,out=[];
 if(delay>0){
  const first=stops[0];
  out.push({timeFraction:0,minColor:fA(first[1],0),maxColor:fA(first[2]||first[1],0)});
  out.push({timeFraction:Math.max(.0001,f-.002),minColor:fA(first[1],0),maxColor:fA(first[2]||first[1],0)});
 }
 for(const s of stops)out.push({timeFraction:f+s[0]*(1-f),minColor:s[1],maxColor:s[2]||s[1]});
 return out;
};
const fSpeed=(life,delay,curve)=>{
 const f=delay/life,out=[];
 if(delay>0){
  out.push({timeFraction:0,factor:0,factor2:0});
  out.push({timeFraction:Math.max(.0001,f-.002),factor:0,factor2:0});
 }
 for(const c of curve)out.push({timeFraction:f+c[0]*(1-f),factor:c[1],factor2:c[1]});
 return out;
};
const fEmit=o=>{
 try{api.playParticleEffect(Object.assign({blendMode:1,hideDist:120,gravity:[0,0,0],dir1:[0,0,0],dir2:[0,0,0]},o))}catch(t){}
};
const fEmitC=o=>{
 const opts=Object.assign({blendMode:1,hideDist:120,gravity:[0,0,0],dir1:[0,0,0],dir2:[0,0,0]},o);
 const grads=opts.velocityGradients||[];
 const waiting=grads.length>1&&grads[0].factor===0&&grads[1].factor===0;
 if(waiting&&opts.gravity[1]!==0){
  const wait=grads[1].timeFraction*opts.maxLifeTime;
  const lo=[0,0,0],hi=[0,0,0];
  for(let k=0;k<3;k++){
   const c=[opts.dir1[k]*opts.minEmitPower,opts.dir1[k]*opts.maxEmitPower,opts.dir2[k]*opts.minEmitPower,opts.dir2[k]*opts.maxEmitPower];
   lo[k]=Math.min(c[0],c[1],c[2],c[3]);
   hi[k]=Math.max(c[0],c[1],c[2],c[3]);
  }
  lo[1]-=opts.gravity[1]*wait;
  hi[1]-=opts.gravity[1]*wait;
  opts.dir1=lo;
  opts.dir2=hi;
  opts.minEmitPower=1;
  opts.maxEmitPower=1;
 }
 try{api.playParticleEffect(opts)}catch(t){}
};

const mvK=()=>Math.max(1,S/1.25);
function mvGround(p){
 const g=groundBelow(p[0],p[1]+3,p[2],30);
 return[p[0],g===null?p[1]:g,p[2]];
}
function mvRayLen(o,d,max){
 for(let s=1;s<=max*2;s++){
  const l=s*.5;
  if(solid(o[0]+d[0]*l,o[1]+d[1]*l,o[2]+d[2]*l))return Math.max(2,l);
 }
 return max;
}
function mvSegDist(p,a,b){
 const ab=sub3(b,a),ap=sub3(p,a);
 const l2=dot3(ab,ab)||1;
 const t=Math.max(0,Math.min(1,dot3(ap,ab)/l2));
 return Math.hypot(a[0]+ab[0]*t-p[0],a[1]+ab[1]*t-p[1],a[2]+ab[2]*t-p[2]);
}
function mvInCone(M,d,P,hHalf,vHalf,range){
 const rel=sub3(P,M),l=Math.hypot(rel[0],rel[1],rel[2]);
 if(l>range)return false;
 const hd=Math.hypot(rel[0],rel[2]),hz=Math.hypot(d[0],d[2]);
 if(hd<1.5)return true;
 let da=Math.atan2(rel[0],rel[2])-Math.atan2(d[0],d[2]);
 while(da>Math.PI)da-=2*Math.PI;
 while(da<-Math.PI)da+=2*Math.PI;
 if(Math.abs(da)>hHalf)return false;
 return Math.abs(Math.atan2(rel[1],hd)-Math.atan2(d[1],hz))<=vHalf;
}
function mvStatus(p,kind){
 if(kind==="chill")chill(p,2500,.45);
 else if(kind==="shock")shock(p);
}
function mvPush(p,pp,from,kb,up){
 const dx=pp[0]-from[0],dz=pp[2]-from[2],l=Math.hypot(dx,dz)||1;
 push(p,dx/l*kb,up,dz/l*kb);
}
function mvVictims(){
 const out=[];
 if(dr.mode==="pet"){
  for(const b of dragons){
   if(b.mode!=="boss"||b.dead||b.state==="dying"||b.state==="intro")continue;
   const pad=2.5*b.cfg.scale,pts=[b.pos];
   if(b.headPos)pts.push(b.headPos);
   if(b.tailEnd)pts.push(b.tailEnd);
   for(const pt of pts)out.push({kind:"boss",key:"b"+b.id,inst:b,pos:pt,c:pt,pad});
  }
  let n=0;
  for(const id of petMobList()){
   if(n>=14)break;
   if(!petHostile(id))continue;
   let mp=null;
   try{mp=api.getPosition(id)}catch(e){}
   if(!mp||dist(mp,dr.pos)>34)continue;
   out.push({kind:"mob",key:"m"+id,id,pos:mp,c:[mp[0],mp[1]+1,mp[2]],pad:.8});
   n++;
  }
  return out;
 }
 for(const p of players()){
  const pp=posOf(p);
  if(pp)out.push({kind:"player",key:"p"+p,id:p,pos:pp,c:[pp[0],pp[1]+1,pp[2]],pad:0});
 }
 for(const d of dragons){
  if(d.mode==="pet"&&!d.dead&&d.hp>0)out.push({kind:"pet",key:"d"+d.id,inst:d,pos:d.pos,c:d.pos,pad:d.cfg.scale});
 }
 return out;
}
function mvDamage(v,dmg,done,o){
 if(done){
  if(done.has(v.key))return false;
  done.add(v.key);
 }
 o=o||{};
 if(dr.mode==="pet")dmg*=petMoveMult();
 if(v.kind==="player"){
  hurt(v.id,dmg,o.kind);
  if(o.kb)push(v.id,o.kb[0],o.kb[1],o.kb[2]);
  if(o.st)mvStatus(v.id,o.st);
 }else if(v.kind==="boss"){
  const owner=dr.owner;
  withInst(v.inst,()=>hitBy(owner,dmg,true));
 }else if(v.kind==="mob"){
  mobHurt(v.id,dmg,dr.mode==="pet"?dr.owner:undefined);
 }else if(v.kind==="pet"){
  petDamage(v.inst,dmg);
 }
 return true;
}
function mvZone(h){
 const done=new Set;
 for(const v of mvVictims()){
  const dy=Math.abs(v.c[1]-h.pos[1]);
  if(Math.hypot(v.c[0]-h.pos[0],v.c[2]-h.pos[2])<=h.r+v.pad&&dy<=h.r+1.5+v.pad){
   const dx=v.c[0]-h.pos[0],dz=v.c[2]-h.pos[2],l=Math.hypot(dx,dz)||1;
   mvDamage(v,h.dmg,done,{kb:[dx/l*h.kb,h.up,dz/l*h.kb],st:h.st});
  }
 }
}

function fxHeatwave(M,d,K){
 const WIND=.28,rays=9;
 const hz=Math.hypot(d[0],d[2])||1,fx=d[0]/hz,fz=d[2]/hz,sl=Math.max(-1.2,Math.min(1.2,d[1]/hz));
 const baseAng=Math.atan2(fz,fx);
 const CR=[255,55,25],OR=[255,130,35],GO=[255,210,90],DR=[160,25,15];
 fEmit(Object.assign({texture:"generic_2",minLifeTime:WIND+.15,maxLifeTime:WIND+.15,minEmitPower:2,maxEmitPower:4,minSize:.45*K,maxSize:.75*K,manualEmitCount:14,dir1:[-1,.1,-1],dir2:[1,.4,1],colorGradients:[{timeFraction:0,minColor:fA(GO,.9),maxColor:fA(OR,.9)},{timeFraction:1,minColor:fA(CR,0),maxColor:fA(DR,0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox(M,.2,.15,.2)));
 for(let w=0;w<2;w++){
  const delay=WIND+w*.18,life=delay+.95;
  for(let i=0;i<rays;i++){
   const spread=(i/(rays-1)-.5)*1.15,a=baseAng+spread,dx=Math.cos(a),dz=Math.sin(a),waveY=Math.sin(i*1.3+w)*.14;
   fEmit(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:12*K,maxEmitPower:17*K,minSize:.65*K,maxSize:1.25*K,manualEmitCount:5,gravity:[0,2.2,0],dir1:[dx-.08,sl+waveY-.05,dz-.08],dir2:[dx+.08,sl+waveY+.18,dz+.08],colorGradients:fColor(life,delay,[[0,fA(GO,.85),fA(OR,.85)],[.45,fA(CR,.75),fA(OR,.75)],[1,fA(DR,0),fA(CR,0)]]),velocityGradients:fSpeed(life,delay,[[0,1],[1,.35]])},fBox(M,.15,.2,.15)));
   fEmit(Object.assign({texture:"drift",minLifeTime:life+.25,maxLifeTime:life+.25,minEmitPower:10*K,maxEmitPower:15*K,minSize:.7*K,maxSize:1.35*K,manualEmitCount:3,gravity:[0,3,0],dir1:[dx-.1,sl-.05,dz-.1],dir2:[dx+.1,sl+.22,dz+.1],colorGradients:fColor(life+.25,delay,[[0,fA(OR,.5),fA(CR,.5)],[1,fA(DR,0),fA(CR,0)]]),velocityGradients:fSpeed(life+.25,delay,[[0,1],[1,.25]])},fBox([M[0],M[1]-.3,M[2]],.2,.15,.2)));
   fEmit(Object.assign({texture:"square_particle",minLifeTime:life+.2,maxLifeTime:life+.2,minEmitPower:11*K,maxEmitPower:18*K,minSize:.1*K,maxSize:.22*K,manualEmitCount:4,gravity:[0,3.5,0],dir1:[dx-.12,sl-.05,dz-.12],dir2:[dx+.12,sl+.3,dz+.12],colorGradients:fColor(life+.2,delay,[[0,fA(GO,.95),fA(OR,.95)],[1,fA(CR,0),fA(DR,0)]]),velocityGradients:fSpeed(life+.2,delay,[[0,1],[1,.5]])},fBox(M,.25,.3,.25)));
  }
 }
}

function fxFlame(M,d,K){
 const BATCHES=11,GAP=.16;
 const hz=Math.hypot(d[0],d[2])||1,fx=d[0]/hz,fz=d[2]/hz,sl=Math.max(-1.2,Math.min(1.2,d[1]/hz));
 const COL={white:[255,245,190],yellow:[255,205,80],orange:[255,130,30],red:[210,50,15],smoke:[70,64,62]};
 const glowLife=BATCHES*GAP+.9;
 fEmitC(Object.assign({texture:"generic_2",minLifeTime:glowLife,maxLifeTime:glowLife,minEmitPower:0,maxEmitPower:.05,minSize:1*K,maxSize:1.4*K,manualEmitCount:4,colorGradients:[{timeFraction:0,minColor:fA(COL.orange,0),maxColor:fA(COL.yellow,0)},{timeFraction:.08,minColor:fA(COL.orange,.6),maxColor:fA(COL.yellow,.6)},{timeFraction:.8,minColor:fA(COL.orange,.55),maxColor:fA(COL.yellow,.55)},{timeFraction:1,minColor:fA(COL.red,0),maxColor:fA(COL.orange,0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox(M,.1,.1,.1)));
 for(let b=0;b<BATCHES;b++){
  const delay=.1+b*GAP,life=delay+.8,motion=fSpeed(life,delay,[[0,1],[1,.35]]);
  fEmitC(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:6*K,maxEmitPower:14*K,minSize:.5*K,maxSize:.9*K,manualEmitCount:55,gravity:[0,1.5,0],colorGradients:fColor(life,delay,[[0,fA(COL.white,.95),fA(COL.yellow,.95)],[.3,fA(COL.orange,.9),fA(COL.yellow,.9)],[.7,fA(COL.red,.6),fA(COL.orange,.6)],[1,fA(COL.smoke,0),fA(COL.red,0)]]),velocityGradients:motion},fDirBox([fx-.16,sl+.02,fz-.16],[fx+.16,sl+.14,fz+.16]),fBox(M,.1,.1,.1)));
  fEmitC(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:8*K,maxEmitPower:15*K,minSize:.3*K,maxSize:.5*K,manualEmitCount:25,colorGradients:fColor(life,delay,[[0,fA(COL.white,.95),fA([255,252,220],.95)],[.5,fA(COL.yellow,.9),fA(COL.white,.9)],[1,fA(COL.orange,0),fA(COL.yellow,0)]]),velocityGradients:motion},fDirBox([fx-.07,sl,fz-.07],[fx+.07,sl+.07,fz+.07]),fBox(M,.06,.06,.06)));
  fEmitC(Object.assign({texture:"square_particle",minLifeTime:life,maxLifeTime:life,minEmitPower:5*K,maxEmitPower:12*K,minSize:.07*K,maxSize:.15*K,manualEmitCount:20,gravity:[0,-4,0],colorGradients:fColor(life,delay,[[0,fA(COL.yellow,.95),fA(COL.white,.95)],[1,fA(COL.orange,0),fA(COL.red,0)]]),velocityGradients:motion},fDirBox([fx-.32,sl,fz-.32],[fx+.32,sl+.3,fz+.32]),fBox(M,.1,.1,.1)));
 }
 for(let s=0;s<2;s++){
  const delay=.5+s*.7,life=delay+1.4;
  fEmitC(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:.6,maxEmitPower:1.4,minSize:1*K,maxSize:1.6*K,manualEmitCount:12,colorGradients:fColor(life,delay,[[0,fA(COL.smoke,0),fA([95,88,85],0)],[.25,fA(COL.smoke,.4),fA([95,88,85],.4)],[1,fA(COL.smoke,0),fA([95,88,85],0)]]),velocityGradients:fSpeed(life,delay,[[0,1],[1,.3]])},fDirBox([-.2,.4,-.2],[.2,1,.2]),fBox([M[0]+d[0]*5*K,M[1]+d[1]*5*K,M[2]+d[2]*5*K],1.2*K,.3,1.2*K)));
 }
}

function fxDraco(M,T,fx,fz,n,K,reg){
 const CHARGE=.9,FALL=.75,GAP=.13,HEIGHT=30,BACK=12,RADIUS=6;
 const PURPLE=[150,90,255],BLUE=[90,170,255],GOLD=[255,200,90],ORANGE=[255,120,40];
 const orb=10;
 for(let w=0;w<2;w++){
  const delay=w*.3,life=delay+.7;
  for(let i=0;i<orb;i++){
   const y=1-(i/(orb-1))*2,r=Math.sqrt(1-y*y),th=i*2.399963+w*1.1;
   const pt=[M[0]+Math.cos(th)*r*1.6*K,M[1]+y*1.6*K,M[2]+Math.sin(th)*r*1.6*K];
   const d=[M[0]-pt[0],M[1]-pt[1],M[2]-pt[2]],dl=Math.hypot(d[0],d[1],d[2]);
   fEmit(Object.assign({texture:"glint",minLifeTime:life,maxLifeTime:life,minEmitPower:(dl/.7)*.95,maxEmitPower:(dl/.7)*1.05,minSize:.12*K,maxSize:.22*K,manualEmitCount:6,dir1:[d[0]/dl-.03,d[1]/dl-.03,d[2]/dl-.03],dir2:[d[0]/dl+.03,d[1]/dl+.03,d[2]/dl+.03],colorGradients:fColor(life,delay,[[0,fA(BLUE,.9),fA(PURPLE,.9)],[.8,fA(BLUE,.9),fA(PURPLE,.9)],[1,fA(BLUE,0),fA(PURPLE,0)]]),velocityGradients:fSpeed(life,delay,[[0,1],[1,1]])},fBox(pt,.05,.05,.05)));
  }
 }
 fEmit(Object.assign({texture:"generic_2",minLifeTime:CHARGE+.2,maxLifeTime:CHARGE+.2,minEmitPower:0,maxEmitPower:.1,minSize:.8*K,maxSize:1.2*K,manualEmitCount:5,dir1:[-.1,-.1,-.1],dir2:[.1,.1,.1],colorGradients:[{timeFraction:0,minColor:fA(PURPLE,0),maxColor:fA(BLUE,0)},{timeFraction:.5,minColor:fA(PURPLE,.8),maxColor:fA([230,220,255],.8)},{timeFraction:1,minColor:fA(PURPLE,0),maxColor:fA(BLUE,0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox(M,.1,.1,.1)));
 const colLife=CHARGE*.5+.5;
 fEmit(Object.assign({texture:"generic_2",minLifeTime:colLife,maxLifeTime:colLife,minEmitPower:18,maxEmitPower:26,minSize:.3*K,maxSize:.5*K,manualEmitCount:40,dir1:[-.02,1,-.02],dir2:[.02,1,.02],colorGradients:fColor(colLife,CHARGE*.5,[[0,fA([190,130,255],.85),fA([140,190,255],.85)],[1,fA([190,130,255],0),fA([140,190,255],0)]]),velocityGradients:fSpeed(colLife,CHARGE*.5,[[0,1],[1,1]])},fBox([M[0],M[1]+.2,M[2]],.12,.1,.12)));
 for(let i=0;i<n;i++){
  const ang=Math.random()*Math.PI*2,rad=RADIUS*Math.sqrt(Math.random());
  const P=[T[0]+Math.cos(ang)*rad,T[1]+.1,T[2]+Math.sin(ang)*rad];
  const Sp=[P[0]-fx*BACK+fRand(-3,3),P[1]+HEIGHT,P[2]-fz*BACK+fRand(-3,3)];
  const d=CHARGE+.05+i*GAP*fRand(.8,1.2);
  const v=[P[0]-Sp[0],P[1]-Sp[1],P[2]-Sp[2]],dist3=Math.hypot(v[0],v[1],v[2]);
  const u=[v[0]/dist3,v[1]/dist3,v[2]/dist3],p0=dist3/FALL,life=d+FALL+.12,spread=.012;
  const dirs={dir1:[u[0]-spread,u[1]-spread,u[2]-spread],dir2:[u[0]+spread,u[1]+spread,u[2]+spread]};
  const fade=(c1,c2,a0)=>fColor(life,d,[[0,fA(c1,a0),fA(c2,a0)],[.9,fA(c1,a0),fA(c2,a0)],[1,fA(c1,0),fA(c2,0)]]);
  const vel=fSpeed(life,d,[[0,1],[1,1]]);
  fEmit(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:p0*.98,maxEmitPower:p0*1.02,minSize:.9,maxSize:1.3,manualEmitCount:4,colorGradients:fade(GOLD,ORANGE,.95),velocityGradients:vel},dirs,fBox(Sp,.15,.15,.15)));
  fEmit(Object.assign({texture:"glint",minLifeTime:life,maxLifeTime:life,minEmitPower:p0*.98,maxEmitPower:p0*1.02,minSize:.5,maxSize:.8,manualEmitCount:3,colorGradients:fade([220,230,255],[255,255,255],.95),velocityGradients:vel},dirs,fBox(Sp,.15,.15,.15)));
  fEmit(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:p0*.45,maxEmitPower:p0*.97,minSize:.35,maxSize:.7,manualEmitCount:36,colorGradients:fade(PURPLE,[255,110,60],.8),velocityGradients:vel},dirs,fBox(Sp,.15,.15,.15)));
  const hit=d+FALL,hl=hit+1;
  fEmit(Object.assign({texture:"generic_2",minLifeTime:hl,maxLifeTime:hl,minEmitPower:3,maxEmitPower:7,minSize:.35,maxSize:.8,manualEmitCount:24,gravity:[0,-10,0],dir1:[-.25,.9,-.25],dir2:[.25,1.8,.25],colorGradients:fColor(hl,hit,[[0,fA([255,190,80],.95),fA([255,140,50],.95)],[.5,fA([255,100,30],.8),fA([255,70,20],.8)],[1,fA([120,30,15],0),fA([160,40,20],0)]]),velocityGradients:fSpeed(hl,hit,[[0,1],[1,1]])},fBox(P,.2,.05,.2)));
  fEmit(Object.assign({texture:"square_particle",minLifeTime:hl,maxLifeTime:hl,minEmitPower:3,maxEmitPower:8,minSize:.08,maxSize:.18,manualEmitCount:30,gravity:[0,-10,0],dir1:[-1,.2,-1],dir2:[1,1,1],colorGradients:fColor(hl,hit,[[0,fA([255,225,130],.95),fA([255,190,80],.95)],[1,fA([255,120,40],0),fA([255,150,60],0)]]),velocityGradients:fSpeed(hl,hit,[[0,1],[1,1]])},fBox(P,.2,.05,.2)));
  const rl=hit+.45;
  fEmit(Object.assign({texture:"square_particle",minLifeTime:rl,maxLifeTime:rl,minEmitPower:7,maxEmitPower:9,minSize:.25,maxSize:.4,manualEmitCount:36,dir1:[-1,0,-1],dir2:[1,.02,1],colorGradients:fColor(rl,hit,[[0,fA([255,150,70],.8),fA([200,140,255],.8)],[1,fA([255,90,30],0),fA([160,100,255],0)]]),velocityGradients:fSpeed(rl,hit,[[0,1],[1,.3]])},fBox(P,.15,.03,.15)));
  fEmit(Object.assign({texture:"glint",minLifeTime:hl,maxLifeTime:hl,minEmitPower:3,maxEmitPower:7,minSize:.12,maxSize:.25,manualEmitCount:10,gravity:[0,-6,0],dir1:[-1,.3,-1],dir2:[1,1.2,1],colorGradients:fColor(hl,hit,[[0,fA(BLUE,.95),fA(PURPLE,.95)],[1,fA(BLUE,0),fA(PURPLE,0)]]),velocityGradients:fSpeed(hl,hit,[[0,1],[1,1]])},fBox(P,.2,.05,.2)));
  reg(P,hit);
 }
}

function fxIcicle(M,T,fx,fz,n,K,reg){
 const HEIGHT=16,AREA=4.5,FALL=.5,CH=1,GAP=.15,LEN=2.6;
 const COL={white:[245,252,255],cyan:[170,230,255],blue:[110,180,245],deep:[70,130,220]};
 const sky=[T[0],T[1]+HEIGHT,T[2]];
 fEmitC(Object.assign({texture:"square_particle",minLifeTime:.9,maxLifeTime:.9,minEmitPower:4,maxEmitPower:6,minSize:.12*K,maxSize:.25*K,manualEmitCount:50,colorGradients:[{timeFraction:0,minColor:fA(COL.white,.9),maxColor:fA(COL.cyan,.9)},{timeFraction:1,minColor:fA(COL.blue,0),maxColor:fA(COL.cyan,0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:.2}]},fDirBox([-1,0,-1],[1,.03,1]),fBox(M,.3,.1,.3)));
 fEmitC(Object.assign({texture:"generic_2",minLifeTime:CH+.3,maxLifeTime:CH+.3,minEmitPower:.5,maxEmitPower:1.5,minSize:.9*K,maxSize:1.5*K,manualEmitCount:10,colorGradients:[{timeFraction:0,minColor:fA(COL.white,0),maxColor:fA(COL.cyan,0)},{timeFraction:.25,minColor:fA(COL.white,.35),maxColor:fA(COL.cyan,.35)},{timeFraction:1,minColor:fA(COL.white,0),maxColor:fA(COL.cyan,0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:.4}]},fDirBox([-1,.1,-1],[1,.4,1]),fBox(M,.6,.1,.6)));
 for(let k=0;k<3;k++){
  const delay=k*.25,life=CH+.2+n*GAP;
  fEmitC(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:0,maxEmitPower:.1,minSize:1.6+k*.9,maxSize:2.4+k*1.2,manualEmitCount:4,colorGradients:fColor(life,delay,[[0,fA(COL.cyan,.35),fA(COL.white,.35)],[.8,fA(COL.blue,.4),fA(COL.cyan,.4)],[1,fA(COL.blue,0),fA(COL.cyan,0)]]),velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox(sky,AREA*.8,.5,AREA*.8)));
 }
 const sparkLife=CH+.4;
 fEmitC(Object.assign({texture:"glint",minLifeTime:sparkLife,maxLifeTime:sparkLife,minEmitPower:1,maxEmitPower:3,minSize:.12,maxSize:.26,manualEmitCount:40,colorGradients:[{timeFraction:0,minColor:fA(COL.white,0),maxColor:fA(COL.cyan,0)},{timeFraction:.25,minColor:fA(COL.white,.95),maxColor:fA(COL.cyan,.95)},{timeFraction:1,minColor:fA(COL.white,0),maxColor:fA(COL.cyan,0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:.3}]},fDirBox([-.5,-.3,-.5],[.5,.5,.5]),fBox(sky,AREA,1.5,AREA)));
 for(let i=0;i<n;i++){
  const angle=Math.random()*Math.PI*2,radius=AREA*Math.sqrt(Math.random());
  const land=[T[0]+Math.cos(angle)*radius,T[1]+.1,T[2]+Math.sin(angle)*radius];
  const start=[land[0]-fx*2+fRand(-1,1),land[1]+HEIGHT,land[2]-fz*2+fRand(-1,1)];
  const delay=CH+.05+i*GAP*fRand(.8,1.2);
  const vec=[land[0]-start[0],land[1]-start[1],land[2]-start[2]],dist3=Math.hypot(vec[0],vec[1],vec[2]);
  const unit=[vec[0]/dist3,vec[1]/dist3,vec[2]/dist3],speed=dist3/FALL,life=delay+FALL+.02;
  const dirs=fDirBox([unit[0]-.006,unit[1]-.006,unit[2]-.006],[unit[0]+.006,unit[1]+.006,unit[2]+.006]);
  const motion=fSpeed(life,delay,[[0,1],[1,1]]);
  const fade=(c1,c2,a0)=>fColor(life,delay,[[0,fA(c1,a0),fA(c2,a0)],[.92,fA(c1,a0),fA(c2,a0)],[1,fA(c1,0),fA(c2,0)]]);
  const along=t=>[start[0]-unit[0]*t,start[1]-unit[1]*t,start[2]-unit[2]*t];
  const sections=[{t:0,size:[.16,.26],n:3,c1:COL.white,c2:COL.white},{t:LEN*.3,size:[.3,.42],n:4,c1:COL.white,c2:COL.cyan},{t:LEN*.62,size:[.45,.6],n:4,c1:COL.cyan,c2:COL.blue},{t:LEN*.95,size:[.6,.78],n:4,c1:COL.blue,c2:COL.cyan}];
  for(const sec of sections){
   fEmitC(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:speed*.99,maxEmitPower:speed*1.01,minSize:sec.size[0],maxSize:sec.size[1],manualEmitCount:sec.n,colorGradients:fade(sec.c1,sec.c2,.95),velocityGradients:motion},dirs,fBox(along(sec.t),.06,.06,.06)));
  }
  fEmitC(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:speed*.99,maxEmitPower:speed*1.01,minSize:1,maxSize:1.5,manualEmitCount:3,colorGradients:fade(COL.cyan,COL.blue,.22),velocityGradients:motion},dirs,fBox(along(LEN*.5),.1,.1,.1)));
  const hit=delay+FALL,hl=hit+.9;
  fEmitC(Object.assign({texture:"square_particle",minLifeTime:hl,maxLifeTime:hl,minEmitPower:4,maxEmitPower:9,minSize:.08,maxSize:.2,manualEmitCount:36,gravity:[0,-10,0],colorGradients:fColor(hl,hit,[[0,fA(COL.white,.95),fA(COL.cyan,.95)],[1,fA(COL.blue,0),fA(COL.cyan,0)]]),velocityGradients:fSpeed(hl,hit,[[0,1],[1,1]])},fDirBox([-1,.2,-1],[1,1.3,1]),fBox(land,.25,.05,.25)));
  fEmitC(Object.assign({texture:"glint",minLifeTime:hl,maxLifeTime:hl,minEmitPower:3,maxEmitPower:7,minSize:.14,maxSize:.28,manualEmitCount:14,gravity:[0,-4,0],colorGradients:fColor(hl,hit,[[0,fA(COL.white,.95),fA(COL.cyan,.95)],[1,fA(COL.cyan,0),fA(COL.white,0)]]),velocityGradients:fSpeed(hl,hit,[[0,1],[1,.6]])},fDirBox([-1,.1,-1],[1,1.2,1]),fBox(land,.25,.1,.25)));
  const rl=hit+.45;
  fEmitC(Object.assign({texture:"square_particle",minLifeTime:rl,maxLifeTime:rl,minEmitPower:6,maxEmitPower:8,minSize:.2,maxSize:.35,manualEmitCount:30,colorGradients:fColor(rl,hit,[[0,fA(COL.cyan,.75),fA(COL.white,.75)],[1,fA(COL.blue,0),fA(COL.cyan,0)]]),velocityGradients:fSpeed(rl,hit,[[0,1],[1,.3]])},fDirBox([-1,0,-1],[1,.02,1]),fBox(land,.15,.03,.15)));
  const ml=hit+1.4;
  fEmitC(Object.assign({texture:"generic_2",minLifeTime:ml,maxLifeTime:ml,minEmitPower:.6,maxEmitPower:1.6,minSize:.8,maxSize:1.4,manualEmitCount:5,colorGradients:fColor(ml,hit,[[0,fA(COL.white,.45),fA(COL.cyan,.45)],[1,fA(COL.white,0),fA(COL.cyan,0)]]),velocityGradients:fSpeed(ml,hit,[[0,1],[1,.3]])},fDirBox([-.4,.2,-.4],[.4,.8,.4]),fBox(land,.4,.1,.4)));
  const spikeLife=hit+1.5;
  const spikes=[{y:.35,size:[.5,.7],n:4},{y:.95,size:[.32,.45],n:3},{y:1.5,size:[.16,.26],n:3}];
  for(const sp of spikes){
   fEmitC(Object.assign({texture:"generic_2",minLifeTime:spikeLife,maxLifeTime:spikeLife,minEmitPower:0,maxEmitPower:.05,minSize:sp.size[0],maxSize:sp.size[1],manualEmitCount:sp.n,colorGradients:fColor(spikeLife,hit,[[0,fA(COL.white,.95),fA(COL.cyan,.95)],[.7,fA(COL.cyan,.9),fA(COL.blue,.9)],[1,fA(COL.blue,0),fA(COL.cyan,0)]]),velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox([land[0],land[1]+sp.y,land[2]],.07,.07,.07)));
  }
  reg(land,hit);
 }
}

function fxThunder(T,WARN,K){
 const SKY=26,BOLT_LIFE=.55;
 const top=[T[0]+fRand(-1,1),T[1]+SKY,T[2]+fRand(-1,1)];
 const cloudLife=WARN+.9;
 for(let k=0;k<2;k++){
  fEmit(Object.assign({texture:"generic_2",minLifeTime:cloudLife,maxLifeTime:cloudLife,minEmitPower:.2,maxEmitPower:.6,minSize:3,maxSize:5.5,manualEmitCount:8,dir1:[-.1,0,-.1],dir2:[.1,.02,.1],colorGradients:[{timeFraction:0,minColor:fA([60,64,85],0),maxColor:fA([95,100,125],0)},{timeFraction:.2,minColor:fA([60,64,85],.55),maxColor:fA([95,100,125],.55)},{timeFraction:.85,minColor:fA([60,64,85],.5),maxColor:fA([95,100,125],.5)},{timeFraction:1,minColor:fA([60,64,85],0),maxColor:fA([95,100,125],0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox([T[0],T[1]+SKY+3,T[2]],5,.6,5)));
 }
 const path=[top],n=10;
 for(let i=1;i<n;i++){
  const t=i/n,a=1.4*(1-t)+.15;
  path.push([top[0]+(T[0]-top[0])*t+fRand(-a,a),top[1]+(T[1]-top[1])*t+fRand(-.4,.4),top[2]+(T[2]-top[2])*t+fRand(-a,a)]);
 }
 path.push(T);
 const lines=[];
 for(let i=0;i<path.length-1;i++)lines.push([path[i],path[i+1],1]);
 for(let b=0;b<3;b++){
  const k=2+Math.floor(Math.random()*6),ang=Math.random()*Math.PI*2;
  let cur=path[k];
  for(let s=0;s<4;s++){
   const next=[cur[0]+Math.cos(ang)*1.3+fRand(-.5,.5),cur[1]-1.5+fRand(-.4,.4),cur[2]+Math.sin(ang)*1.3+fRand(-.5,.5)];
   lines.push([cur,next,.6]);
   cur=next;
  }
 }
 const life=BOLT_LIFE+WARN;
 const flicker=(c1,c2,a0)=>fColor(life,WARN,[[0,fA(c1,a0),fA(c2,a0)],[.12,fA(c1,a0*.4),fA(c2,a0*.4)],[.24,fA(c1,a0),fA(c2,a0)],[.4,fA(c1,a0*.5),fA(c2,a0*.5)],[.55,fA(c1,a0*.9),fA(c2,a0*.9)],[1,fA(c1,0),fA(c2,0)]]);
 const still=[{timeFraction:0,factor:1,factor2:1}];
 for(const ln of lines){
  const a=ln[0],b=ln[1],w=ln[2],len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),subs=Math.max(1,Math.round(len/1));
  fEmit(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:0,maxEmitPower:.05,minSize:1.4*w,maxSize:2*w,manualEmitCount:5,colorGradients:flicker([140,200,255],[220,240,255],.6),velocityGradients:still},fBox([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],Math.abs(b[0]-a[0])/2+.1,Math.abs(b[1]-a[1])/2+.1,Math.abs(b[2]-a[2])/2+.1)));
  for(let s=0;s<subs;s++){
   const t=(s+.5)/subs,m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
   fEmit(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:0,maxEmitPower:.05,minSize:.35*w,maxSize:.6*w,manualEmitCount:8,colorGradients:flicker([255,255,220],[255,255,255],1),velocityGradients:still},fBox(m,.08,.08,.08)));
  }
 }
 const gl=WARN+.5;
 fEmit(Object.assign({texture:"glint",minLifeTime:gl,maxLifeTime:gl,minEmitPower:5,maxEmitPower:10,minSize:.2,maxSize:.4,manualEmitCount:60,gravity:[0,-9,0],dir1:[-1,.1,-1],dir2:[1,1.2,1],colorGradients:fColor(gl,WARN,[[0,fA([255,255,200],1),fA([200,225,255],1)],[1,fA([255,230,120],0),fA([160,200,255],0)]]),velocityGradients:fSpeed(gl,WARN,[[0,1],[1,1]])},fBox(T,.2,.05,.2)));
 const flashLife=WARN+.15;
 fEmit(Object.assign({texture:"generic_2",minLifeTime:flashLife,maxLifeTime:flashLife,minEmitPower:0,maxEmitPower:0,minSize:4,maxSize:6,manualEmitCount:3,colorGradients:[{timeFraction:0,minColor:[255,255,255,.9],maxColor:[200,230,255,.9]},{timeFraction:1,minColor:[255,255,255,0],maxColor:[200,230,255,0]}],velocityGradients:still},fBox(T,.5,.5,.5)));
 const rl=WARN+.35;
 fEmit(Object.assign({texture:"square_particle",minLifeTime:rl,maxLifeTime:rl,minEmitPower:8,maxEmitPower:10,minSize:.25,maxSize:.5,manualEmitCount:50,dir1:[-1,0,-1],dir2:[1,.02,1],colorGradients:fColor(rl,WARN,[[0,fA([255,255,180],1),fA([200,225,255],1)],[1,fA([255,230,120],0),fA([160,200,255],0)]]),velocityGradients:fSpeed(rl,WARN,[[0,1],[1,.3]])},fBox(T,.15,.03,.15)));
 const fl=WARN+.3;
 fEmit(Object.assign({texture:"generic_2",minLifeTime:fl,maxLifeTime:fl,minEmitPower:0,maxEmitPower:.1,minSize:2.5,maxSize:4,manualEmitCount:5,dir1:[-.1,0,-.1],dir2:[.1,.1,.1],colorGradients:fColor(fl,WARN,[[0,fA([255,255,220],1),fA([220,235,255],1)],[1,fA([255,255,220],0),fA([220,235,255],0)]]),velocityGradients:still},fBox([T[0],T[1]+.4,T[2]],.4,.2,.4)));
 const sl=WARN+.2+1.2;
 fEmit(Object.assign({texture:"generic_2",minLifeTime:sl,maxLifeTime:sl,minEmitPower:.5,maxEmitPower:1.2,minSize:1.2,maxSize:2.2,manualEmitCount:12,dir1:[-.3,.5,-.3],dir2:[.3,1,.3],colorGradients:fColor(sl,WARN+.2,[[0,fA([80,80,90],0),fA([110,110,120],0)],[.25,fA([80,80,90],.45),fA([110,110,120],.45)],[1,fA([70,70,80],0),fA([100,100,110],0)]]),velocityGradients:fSpeed(sl,WARN+.2,[[0,1],[1,.3]])},fBox(T,.5,.2,.5)));
}

function mvBasis(d){
 let right=cross3(d,[0,1,0]);
 if(Math.hypot(right[0],right[1],right[2])<.01)right=[1,0,0];
 right=norm3(right);
 return[right,cross3(right,d)];
}

function fxElectro(M,d,len,K){
 const CHARGE=.85;
 const E_BLUE=[45,165,255],CYAN=[120,245,255],WHITE=[245,252,255],VOLT=[255,235,90];
 const [right,up]=mvBasis(d);
 const ringPts=14;
 for(let w=0;w<2;w++){
  const delay=w*.28,life=delay+.52,rad=(1.4-w*.25)*K;
  for(let i=0;i<ringPts;i++){
   const a=(i/ringPts)*Math.PI*2+w*.4,ca=Math.cos(a),sa=Math.sin(a);
   const pt=[M[0]+right[0]*ca*rad+up[0]*sa*rad,M[1]+right[1]*ca*rad+up[1]*sa*rad,M[2]+right[2]*ca*rad+up[2]*sa*rad];
   const v=[M[0]-pt[0],M[1]-pt[1],M[2]-pt[2]],dl=Math.max(.01,Math.hypot(v[0],v[1],v[2]));
   fEmit(Object.assign({texture:"glint",minLifeTime:life,maxLifeTime:life,minEmitPower:(dl/.52)*.95,maxEmitPower:(dl/.52)*1.05,minSize:.16*K,maxSize:.28*K,manualEmitCount:4,dir1:[v[0]/dl-.03,v[1]/dl-.03,v[2]/dl-.03],dir2:[v[0]/dl+.03,v[1]/dl+.03,v[2]/dl+.03],colorGradients:fColor(life,delay,[[0,fA(CYAN,.95),fA(VOLT,.95)],[.8,fA(E_BLUE,.95),fA(WHITE,.95)],[1,fA(E_BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(life,delay,[[0,1],[1,1]])},fBox(pt,.04,.04,.04)));
  }
 }
 fEmit(Object.assign({texture:"generic_2",minLifeTime:CHARGE+.18,maxLifeTime:CHARGE+.18,minEmitPower:0,maxEmitPower:.08,minSize:.75*K,maxSize:1.35*K,manualEmitCount:8,dir1:[-.05,-.05,-.05],dir2:[.05,.05,.05],colorGradients:[{timeFraction:0,minColor:fA(E_BLUE,.15),maxColor:fA(CYAN,.15)},{timeFraction:.72,minColor:fA(CYAN,1),maxColor:fA(WHITE,1)},{timeFraction:1,minColor:fA(WHITE,0),maxColor:fA(E_BLUE,0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox(M,.06,.06,.06)));
 const beamFly=.16,beamLife=CHARGE+beamFly+.35,beamSpeed=len/beamFly;
 fEmit(Object.assign({texture:"generic_2",minLifeTime:beamLife,maxLifeTime:beamLife,minEmitPower:beamSpeed*.95,maxEmitPower:beamSpeed*1.05,minSize:.7*K,maxSize:1.05*K,manualEmitCount:26,dir1:[d[0]-.015,d[1]-.015,d[2]-.015],dir2:[d[0]+.015,d[1]+.015,d[2]+.015],colorGradients:fColor(beamLife,CHARGE,[[0,fA(WHITE,1),fA(CYAN,1)],[.75,fA(CYAN,.95),fA(E_BLUE,.95)],[1,fA(E_BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(beamLife,CHARGE,[[0,1],[1,.15]])},fBox(M,.08,.08,.08)));
 const segs=Math.max(14,Math.round(len*1.5));
 for(let i=0;i<=segs;i++){
  const frac=i/segs,segPos=[M[0]+d[0]*len*frac,M[1]+d[1]*len*frac,M[2]+d[2]*len*frac],segDelay=CHARGE+frac*.08,segLife=segDelay+.45;
  fEmit(Object.assign({texture:"generic_2",minLifeTime:segLife,maxLifeTime:segLife,minEmitPower:.05,maxEmitPower:.25,minSize:.48*K,maxSize:.72*K,manualEmitCount:3,dir1:[-.2,-.2,-.2],dir2:[.2,.2,.2],colorGradients:fColor(segLife,segDelay,[[0,fA(WHITE,1),fA(CYAN,1)],[.65,fA(CYAN,.9),fA(E_BLUE,.9)],[1,fA(E_BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(segLife,segDelay,[[0,1],[1,.2]])},fBox(segPos,.06,.06,.06)));
  fEmit(Object.assign({texture:"generic_2",minLifeTime:segLife,maxLifeTime:segLife,minEmitPower:.35,maxEmitPower:.95,minSize:.85*K,maxSize:1.25*K,manualEmitCount:2,dir1:[-.45,-.45,-.45],dir2:[.45,.45,.45],colorGradients:fColor(segLife,segDelay,[[0,fA(E_BLUE,.7),fA(CYAN,.7)],[1,fA(E_BLUE,0),fA(VOLT,0)]]),velocityGradients:fSpeed(segLife,segDelay,[[0,1],[1,.25]])},fBox(segPos,.1,.1,.1)));
  if(i%2===0)fEmit(Object.assign({texture:"glint",minLifeTime:segLife,maxLifeTime:segLife,minEmitPower:2.5,maxEmitPower:5.5,minSize:.16*K,maxSize:.3*K,manualEmitCount:3,dir1:[-1,-1,-1],dir2:[1,1,1],colorGradients:fColor(segLife,segDelay,[[0,fA(VOLT,1),fA(CYAN,1)],[1,fA(E_BLUE,0),fA(WHITE,0)]]),velocityGradients:fSpeed(segLife,segDelay,[[0,1],[1,.4]])},fBox(segPos,.16,.16,.16)));
 }
 const shockDists=[2.5*K,6.5*K];
 for(let s=0;s<shockDists.length;s++){
  const sd=shockDists[s];
  if(len>sd){
   const sp=[M[0]+d[0]*sd,M[1]+d[1]*sd,M[2]+d[2]*sd],sDelay=CHARGE+.04+s*.05,sLife=sDelay+.38;
   for(let i=0;i<12;i++){
    const a=(i/12)*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
    const o=[right[0]*ca+up[0]*sa,right[1]*ca+up[1]*sa,right[2]*ca+up[2]*sa];
    fEmit(Object.assign({texture:"glint",minLifeTime:sLife,maxLifeTime:sLife,minEmitPower:3.5,maxEmitPower:4.5,minSize:.18*K,maxSize:.28*K,manualEmitCount:2,dir1:[o[0]-.05,o[1]-.05,o[2]-.05],dir2:[o[0]+.05,o[1]+.05,o[2]+.05],colorGradients:fColor(sLife,sDelay,[[0,fA(CYAN,.95),fA(WHITE,.95)],[1,fA(E_BLUE,0),fA(VOLT,0)]]),velocityGradients:fSpeed(sLife,sDelay,[[0,1],[1,.25]])},fBox(sp,.05,.05,.05)));
   }
  }
 }
 const T=[M[0]+d[0]*len,M[1]+d[1]*len,M[2]+d[2]*len],hitDelay=CHARGE+.1,hitLife=hitDelay+.65;
 fEmit(Object.assign({texture:"generic_2",minLifeTime:hitLife,maxLifeTime:hitLife,minEmitPower:3.5,maxEmitPower:8.5,minSize:.65*K,maxSize:1.2*K,manualEmitCount:24,dir1:[-1,-1,-1],dir2:[1,1,1],colorGradients:fColor(hitLife,hitDelay,[[0,fA(WHITE,1),fA(CYAN,1)],[.45,fA(E_BLUE,.9),fA(VOLT,.9)],[1,fA(E_BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(hitLife,hitDelay,[[0,1],[1,.2]])},fBox(T,.2,.2,.2)));
 fEmit(Object.assign({texture:"square_particle",minLifeTime:hitLife,maxLifeTime:hitLife,minEmitPower:5,maxEmitPower:11,minSize:.14,maxSize:.26,manualEmitCount:28,gravity:[0,-10,0],dir1:[-1,.1,-1],dir2:[1,1.2,1],colorGradients:fColor(hitLife,hitDelay,[[0,fA(VOLT,1),fA(CYAN,1)],[1,fA(E_BLUE,0),fA(VOLT,0)]]),velocityGradients:fSpeed(hitLife,hitDelay,[[0,1],[1,.8]])},fBox(T,.2,.2,.2)));
}

function fxIceBeam(M,d,len,K){
 const CH=.8,BEAM=.9;
 const WHITE=[245,252,255],CYAN=[170,230,255],BLUE=[110,180,245],DEEP=[70,130,220];
 const [right,up]=mvBasis(d);
 for(let w=0;w<2;w++){
  const delay=w*.25,life=delay+.5,rad=(1.7-w*.3)*K;
  for(let i=0;i<12;i++){
   const a=(i/12)*Math.PI*2+w*.5,ca=Math.cos(a),sa=Math.sin(a);
   const pt=[M[0]+(right[0]*ca+up[0]*sa)*rad,M[1]+(right[1]*ca+up[1]*sa)*rad,M[2]+(right[2]*ca+up[2]*sa)*rad];
   const v=[M[0]-pt[0],M[1]-pt[1],M[2]-pt[2]],dl=Math.max(.01,Math.hypot(v[0],v[1],v[2]));
   fEmitC(Object.assign({texture:"glint",minLifeTime:life,maxLifeTime:life,minEmitPower:(dl/.5)*.95,maxEmitPower:(dl/.5)*1.05,minSize:.16*K,maxSize:.3*K,manualEmitCount:4,dir1:[v[0]/dl-.03,v[1]/dl-.03,v[2]/dl-.03],dir2:[v[0]/dl+.03,v[1]/dl+.03,v[2]/dl+.03],colorGradients:fColor(life,delay,[[0,fA(WHITE,.95),fA(CYAN,.95)],[.8,fA(CYAN,.9),fA(BLUE,.9)],[1,fA(BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(life,delay,[[0,1],[1,1]])},fBox(pt,.04,.04,.04)));
  }
 }
 fEmitC(Object.assign({texture:"generic_2",minLifeTime:CH+.2,maxLifeTime:CH+.2,minEmitPower:0,maxEmitPower:.08,minSize:.8*K,maxSize:1.4*K,manualEmitCount:8,dir1:[-.05,-.05,-.05],dir2:[.05,.05,.05],colorGradients:[{timeFraction:0,minColor:fA(BLUE,.1),maxColor:fA(CYAN,.1)},{timeFraction:.75,minColor:fA(CYAN,.95),maxColor:fA(WHITE,.95)},{timeFraction:1,minColor:fA(WHITE,0),maxColor:fA(BLUE,0)}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox(M,.06,.06,.06)));
 const segs=Math.max(10,Math.round(len/1.1));
 for(let i=0;i<=segs;i++){
  const frac=i/segs,pos=[M[0]+d[0]*len*frac,M[1]+d[1]*len*frac,M[2]+d[2]*len*frac],delay=CH+frac*.08,life=delay+BEAM;
  fEmitC(Object.assign({texture:"generic_2",minLifeTime:life,maxLifeTime:life,minEmitPower:0,maxEmitPower:.05,minSize:.8*K,maxSize:1.2*K,manualEmitCount:3,colorGradients:fColor(life,delay,[[0,fA(WHITE,.9),fA(CYAN,.9)],[.2,fA(CYAN,.6),fA(WHITE,.7)],[.5,fA(CYAN,.8),fA(BLUE,.8)],[.8,fA(BLUE,.55),fA(CYAN,.55)],[1,fA(DEEP,0),fA(BLUE,0)]]),velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox(pos,.08,.08,.08)));
  if(i%2===0)fEmitC(Object.assign({texture:"square_particle",minLifeTime:life,maxLifeTime:life,minEmitPower:.5,maxEmitPower:2,minSize:.1*K,maxSize:.2*K,manualEmitCount:3,dir1:[-1,-1,-1],dir2:[1,1,1],colorGradients:fColor(life,delay,[[0,fA(WHITE,.95),fA(CYAN,.95)],[1,fA(BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(life,delay,[[0,1],[1,.3]])},fBox(pos,.3*K,.3*K,.3*K)));
 }
 for(let b=0;b<6;b++){
  const delay=CH+.04+b*.14,life=delay+.45,sp=len/.4;
  fEmitC(Object.assign({texture:"square_particle",minLifeTime:life,maxLifeTime:life,minEmitPower:sp*.95,maxEmitPower:sp*1.05,minSize:.12*K,maxSize:.26*K,manualEmitCount:16,dir1:[d[0]-.03,d[1]-.03,d[2]-.03],dir2:[d[0]+.03,d[1]+.03,d[2]+.03],colorGradients:fColor(life,delay,[[0,fA(WHITE,.95),fA(CYAN,.95)],[.8,fA(CYAN,.8),fA(BLUE,.8)],[1,fA(BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(life,delay,[[0,1],[1,.9]])},fBox(M,.1,.1,.1)));
 }
 const helix=16;
 for(let k=0;k<helix;k++){
  const s=(k/helix)*len,ph=k*1.15;
  for(let h=0;h<2;h++){
   const a=ph+h*Math.PI,off=[right[0]*Math.cos(a)+up[0]*Math.sin(a),right[1]*Math.cos(a)+up[1]*Math.sin(a),right[2]*Math.cos(a)+up[2]*Math.sin(a)];
   const pos=[M[0]+d[0]*s+off[0]*.95*K,M[1]+d[1]*s+off[1]*.95*K,M[2]+d[2]*s+off[2]*.95*K];
   const delay=CH+(k/helix)*.1,life=delay+BEAM*.9;
   fEmitC(Object.assign({texture:"glint",minLifeTime:life,maxLifeTime:life,minEmitPower:0,maxEmitPower:.05,minSize:.25*K,maxSize:.4*K,manualEmitCount:2,colorGradients:fColor(life,delay,[[0,fA(WHITE,.95),fA(CYAN,.95)],[.8,fA(CYAN,.8),fA(WHITE,.8)],[1,fA(BLUE,0),fA(CYAN,0)]]),velocityGradients:[{timeFraction:0,factor:1,factor2:1}]},fBox(pos,.04,.04,.04)));
  }
 }
 const T=[M[0]+d[0]*len,M[1]+d[1]*len,M[2]+d[2]*len],hd=CH+.1,hl=hd+1;
 fEmitC(Object.assign({texture:"square_particle",minLifeTime:hl,maxLifeTime:hl,minEmitPower:4,maxEmitPower:10,minSize:.1*K,maxSize:.24*K,manualEmitCount:40,gravity:[0,-8,0],dir1:[-1,.1,-1],dir2:[1,1.3,1],colorGradients:fColor(hl,hd,[[0,fA(WHITE,.95),fA(CYAN,.95)],[1,fA(BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(hl,hd,[[0,1],[1,1]])},fBox(T,.3,.2,.3)));
 fEmitC(Object.assign({texture:"generic_2",minLifeTime:hl+.6,maxLifeTime:hl+.6,minEmitPower:.5,maxEmitPower:1.5,minSize:1*K,maxSize:1.8*K,manualEmitCount:8,colorGradients:fColor(hl+.6,hd,[[0,fA(WHITE,.5),fA(CYAN,.5)],[1,fA(WHITE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(hl+.6,hd,[[0,1],[1,.3]])},fDirBox([-.5,.2,-.5],[.5,.8,.5]),fBox(T,.4,.2,.4)));
 fEmitC(Object.assign({texture:"square_particle",minLifeTime:hl,maxLifeTime:hl,minEmitPower:6,maxEmitPower:8,minSize:.2,maxSize:.35,manualEmitCount:34,colorGradients:fColor(hl,hd,[[0,fA(CYAN,.8),fA(WHITE,.8)],[1,fA(BLUE,0),fA(CYAN,0)]]),velocityGradients:fSpeed(hl,hd,[[0,1],[1,.3]])},fDirBox([-1,0,-1],[1,.02,1]),fBox(T,.15,.03,.15)));
}

const MOVE_TICK=.15;
const MOVES={
 heatwave:{label:"Heatwave",col:"#ff8833",aimed:true,stand:9,hover:3,charge:.3,
  cast(mv,tg){
   const K=mvK(),M=dr.mouth.slice(),d=norm3([tg[0]-M[0],tg[1]+1-M[1],tg[2]-M[2]]);
   mv.M=M;mv.d=d;mv.K=K;mv.seen=[{},{}];mv.dur=1.7;
   fxHeatwave(M,d,K);
  },
  run(mv,el){
   for(let w=0;w<2;w++){
    const tau=el-(.28+w*.18);
    if(tau<=0||tau>1.05)continue;
    const front=14.5*mv.K*(tau-.3421*tau*tau);
    for(const v of mvVictims()){
     if(mv.seen[w][v.key])continue;
     if(mvInCone(mv.M,mv.d,v.c,.72,.5,front+.8+v.pad)){
      mv.seen[w][v.key]=1;
      mvDamage(v,D.damage.heatwave,null,{kind:"breath",kb:[mv.d[0]*7,5,mv.d[2]*7]});
     }
    }
   }
  }},
 flamethrower:{label:"Flamethrower",col:"#ff6a22",aimed:true,stand:8,hover:3,charge:.15,
  cast(mv,tg){
   const K=mvK(),M=dr.mouth.slice(),d=norm3([tg[0]-M[0],tg[1]+1-M[1],tg[2]-M[2]]);
   mv.M=M;mv.d=d;mv.K=K;mv.lt=0;mv.dur=2.9;
   fxFlame(M,d,K);
  },
  run(mv,el){
   if(el<.25||el>2.5||el-mv.lt<.2)return;
   mv.lt=el;
   const done=new Set;
   for(const v of mvVictims()){
    if(mvInCone(mv.M,mv.d,v.c,.3,.34,7.5*mv.K+v.pad))mvDamage(v,D.damage.flame,done,{kind:"breath",kb:[mv.d[0]*2.5,1.5,mv.d[2]*2.5]});
   }
  }},
 draco:{label:"Draco Meteor",col:"#aa66ff",aimed:false,charge:.95,
  cast(mv,tg){
   const K=mvK(),M=dr.mouth.slice(),T=mvGround(tg),n=dr.rage?12:8;
   const hz=Math.hypot(T[0]-M[0],T[2]-M[2])||1,fx=(T[0]-M[0])/hz,fz=(T[2]-M[2])/hz;
   let last=0;
   fxDraco(M,T,fx,fz,n,K,(P,t)=>{
    mv.hits.push({t,pos:P,r:3.8,dmg:D.damage.draco,kb:10,up:7});
    if(t>last)last=t;
   });
   mv.dur=last+1.1;
  },
  run(){}},
 icicle:{label:"Icicle Crash",col:"#99ddff",aimed:false,charge:1,
  cast(mv,tg){
   const K=mvK(),M=dr.mouth.slice(),T=mvGround(tg),n=dr.rage?8:5;
   const hz=Math.hypot(T[0]-M[0],T[2]-M[2])||1,fx=(T[0]-M[0])/hz,fz=(T[2]-M[2])/hz;
   let last=0;
   fxIcicle(M,T,fx,fz,n,K,(P,t)=>{
    mv.hits.push({t,pos:P,r:3,dmg:D.damage.icicle,kb:6,up:6,st:"chill"});
    if(t>last)last=t;
   });
   mv.dur=last+1.2;
  },
  run(){}},
 icebeam:{label:"Ice Beam",col:"#88eeff",aimed:true,stand:12,hover:2,charge:.85,
  cast(mv,tg){
   const K=mvK(),M=dr.mouth.slice(),d=norm3([tg[0]-M[0],tg[1]+1-M[1],tg[2]-M[2]]);
   const len=mvRayLen(M,d,22*K);
   mv.M=M;mv.d=d;mv.len=len;mv.lt=0;mv.first=false;mv.dur=2;
   fxIceBeam(M,d,len,K);
  },
  run(mv,el){
   if(el<.85||el>1.7||el-mv.lt<MOVE_TICK)return;
   mv.lt=el;
   const end=[mv.M[0]+mv.d[0]*mv.len,mv.M[1]+mv.d[1]*mv.len,mv.M[2]+mv.d[2]*mv.len];
   const done=new Set;
   for(const v of mvVictims()){
    if(mvSegDist(v.c,mv.M,end)<=1.6+v.pad){
     mvDamage(v,mv.first?D.damage.icetick:D.damage.icebeam,done,{kind:"breath",kb:mv.first?null:[mv.d[0]*5,3,mv.d[2]*5],st:"chill"});
    }
   }
   mv.first=true;
  }},
 thunder:{label:"Thunder",col:"#ffee66",aimed:false,charge:.6,
  cast(mv,tg){
   const K=mvK(),n=dr.rage?4:3;
   let last=0;
   for(let i=0;i<n;i++){
    const warn=.9+i*.35;
    let T=mvGround(tg);
    if(i>0){
     const a=Math.random()*Math.PI*2,r=3+Math.random()*4;
     T=mvGround([tg[0]+Math.cos(a)*r,tg[1],tg[2]+Math.sin(a)*r]);
    }
    fxThunder(T,warn,K);
    mv.hits.push({t:warn,pos:T,r:3.3,dmg:D.damage.thunder,kb:6,up:8,st:"shock"});
    if(warn>last)last=warn;
   }
   mv.dur=last+1.2;
  },
  run(){}},
 electro:{label:"Electro Shot",col:"#66ddff",aimed:true,stand:12,hover:2,charge:.9,
  cast(mv,tg){
   const K=mvK(),M=dr.mouth.slice(),d=norm3([tg[0]-M[0],tg[1]+1-M[1],tg[2]-M[2]]);
   const len=mvRayLen(M,d,18*K);
   mv.M=M;mv.d=d;mv.len=len;mv.shot=false;mv.dur=1.6;
   fxElectro(M,d,len,K);
  },
  run(mv,el){
   if(mv.shot||el<.9)return;
   mv.shot=true;
   const end=[mv.M[0]+mv.d[0]*mv.len,mv.M[1]+mv.d[1]*mv.len,mv.M[2]+mv.d[2]*mv.len];
   const done=new Set;
   for(const v of mvVictims()){
    if(mvSegDist(v.c,mv.M,end)<=1.8+v.pad)mvDamage(v,D.damage.electro,done,{kb:[mv.d[0]*9,4,mv.d[2]*9],st:"shock"});
   }
  }}
};

function isMove(s){return Object.prototype.hasOwnProperty.call(MOVES,s)}
function moveWeights(){
 const m=D.moves||[];
 return m.filter(k=>MOVES[k]).map(k=>[k,D.moveWeight||2]);
}

function moveWings(r){
 const mv=dr.mv;
 if(!mv||mv.phase==="aim")return{amp:.62,rate:.078*r,dih:.08,sweep:-.05,fold:0};
 const def=MOVES[dr.state];
 if((mv.el||0)<(def.charge||.5))return{amp:.8,rate:.1*r,dih:.1,sweep:-.06,fold:0};
 return def.aimed?{amp:.42,rate:.056*r,dih:.18,sweep:-.12,fold:0}:{amp:.58,rate:.064*r,dih:.32,sweep:-.08,fold:0};
}

function moveThink(target){
 const def=MOVES[dr.state],c=dr.center;
 if(dr.mode==="pet")dr.grounded=false;
 if(!dr.mv){
  dr.mv={phase:"aim",hits:[],start:0,dur:3,tgt:null,el:0,rec:0};
  const pet=dr.mode==="pet";
  for(const[p]of(pet?[[dr.owner]]:inArena()))say(p,(pet?"Your dragon":D.name)+" used "+def.label+"!",def.col);
 }
 const mv=dr.mv;
 dr.pos[1]+=Math.cos(tickNo*.17)*.09*S;
 dr.tailSwing=(mv.phase==="aim"?.22:.5)*Math.sin(tickNo*.13);
 if(mv.phase==="aim"){
  if(!target)return setState(dr.mode==="pet"?"pet":"circle");
  let ready=false;
  const pt=def.aimed?-.04:.3;
  if(def.aimed){
   const ax=dr.pos[0]-target[0],az=dr.pos[2]-target[2],al=Math.hypot(ax,az)||1;
   steer([target[0]+ax/al*def.stand,Math.max(c[1]+5,target[1]+def.hover),target[2]+az/al*def.stand],1.3*D.speed,.14);
   dr.yaw=turnTo(dr.yaw,Math.atan2(target[0]-dr.pos[0],target[2]-dr.pos[2]),.1);
   lookAt(target);
   dr.jaw+=.2*(.6-dr.jaw);
   const M=dr.mouth,hd=dr.headDir;
   if(M&&hd&&dr.t>=14){
    const w=norm3([target[0]-M[0],target[1]+1-M[1],target[2]-M[2]]);
    ready=dot3(hd,w)>.96&&distXZ(dr.pos,target)<=def.stand+3;
   }
  }else{
   steer([dr.pos[0],Math.max(dr.pos[1],c[1]+D.flyHeight+6),dr.pos[2]],.5*D.speed,.08);
   dr.yaw=turnTo(dr.yaw,Math.atan2(target[0]-dr.pos[0],target[2]-dr.pos[2]),.05);
   lookAhead();
   dr.lookPitch+=.15*(.45-dr.lookPitch);
   dr.jaw+=.15*(.4-dr.jaw);
   ready=dr.t>=18&&!!dr.mouth;
  }
  dr.pitch+=.15*(pt-dr.pitch);
  if((ready||dr.t>110)&&dr.mouth){
   mv.phase="run";
   mv.start=now();
   mv.tgt=target.slice();
   mv.rec=def.aimed?8:0;
   def.cast(mv,target);
   sound(dr.pos,"bearRoar",1,.5);
   for(const[p]of nearPlayers(dr.pos,45))shake(p,def.aimed?.45:.7,500);
  }
  return;
 }
 steer(dr.pos.slice(),0,.05);
 const el=(now()-mv.start)/1000,ch=def.charge||.5;
 mv.el=el;
 let pt;
 if(el<ch)pt=def.aimed?.34:.2;
 else pt=def.aimed?-.26*(1-Math.min(1,(el-ch)/.6)):.05;
 dr.pitch+=.2*(pt+.05*Math.sin(tickNo*.21)-dr.pitch);
 if(!def.aimed)dr.yaw+=Math.cos(tickNo*.08)*.012;
 if(mv.rec>0){
  const k=mv.rec/8;
  dr.pos=[dr.pos[0]-Math.sin(dr.yaw)*.22*k,dr.pos[1],dr.pos[2]-Math.cos(dr.yaw)*.22*k];
  mv.rec--;
 }
 if(def.aimed)lookAt(mv.tgt);
 else{
  lookAhead();
  dr.lookPitch+=.15*((el<ch?.5:.15)-dr.lookPitch);
 }
 dr.jaw+=.25*((el<ch?.55:1)-dr.jaw);
 def.run(mv,el);
 for(const h of mv.hits){
  if(h.done||el<h.t)continue;
  h.done=true;
  mvZone(h);
 }
 if(el>mv.dur)setState(dr.mode==="pet"?"pet":"recover");
}

let moveErr=false;
function safeMove(target){
 try{moveThink(target)}
 catch(err){
  if(!moveErr){
   moveErr=true;
   try{api.log("Dragon move error: "+(err&&err.message?err.message:err))}catch(x){}
  }
  setState(dr.mode==="pet"?"pet":"recover");
 }
}

const REST_CFG={firstMs:30000,minMs:40000,maxMs:60000,durMs:9000,rageDurMs:7000};

function restDue(){
 if(dr.nextRest===undefined)dr.nextRest=now()+REST_CFG.firstMs;
 if(now()<dr.nextRest)return false;
 dr.nextRest=now()+REST_CFG.minMs+Math.random()*(REST_CFG.maxMs-REST_CFG.minMs);
 return true;
}
function restWings(){
 const r=dr.rest;
 if(r&&r.phase==="rest")return{amp:.05,rate:.02,dih:-.2,sweep:.7,fold:.85};
 return{amp:.72,rate:.09,dih:.05,sweep:-.05,fold:0};
}
function restThink(target){
 const c=dr.center;
 if(!dr.rest){
  const tp=target||c,ax=dr.pos[0]-tp[0],az=dr.pos[2]-tp[2],al=Math.hypot(ax,az)||1;
  const lx=tp[0]+ax/al*8,lz=tp[2]+az/al*8,g=mvGround([lx,tp[1]+4,lz]);
  dr.rest={phase:"descend",land:[lx,g[1]+1.23*S,lz],start:0,t0:0,sweepAt:0};
  for(const[p]of inArena())say(p,D.name+" is exhausted and lands! Attack it now!","#88ddff");
 }
 const r=dr.rest;
 if(r.phase==="descend"){
  const s=steer(r.land,2.2*D.speed,.18);
  dr.pitch+=.2*(-.3-dr.pitch);
  lookAhead();
  if(s<1||dr.t>90){
   dr.pos=r.land.slice();
   dr.pitch=0;
   dr.grounded=true;
   dr.step=0;
   fx("stomp",[dr.pos[0],r.land[1]-1.23*S,dr.pos[2]],4);
   sound(dr.pos,"cannonFire",1,.4);
   for(const[p]of nearPlayers(dr.pos,45))shake(p,.9,900);
   r.phase="rest";
   r.start=now();
   r.sweepAt=now()+2500;
  }
  return;
 }
 if(r.phase==="rest"){
  dr.grounded=true;
  dr.pos[1]=r.land[1];
  if(target)lookAt(target);else lookAhead();
  dr.pitch+=.15*(0-dr.pitch);
  dr.jaw=.25+.2*Math.sin(tickNo*.25);
  dr.tailSwing=.3*Math.sin(tickNo*.1);
  if(now()>=r.sweepAt){
   r.sweepAt=now()+3000;
   for(const[p,pp]of nearPlayers(dr.pos,6)){
    const dx=pp[0]-dr.pos[0],dz=pp[2]-dr.pos[2],l=Math.hypot(dx,dz)||1;
    hurt(p,D.damage.stomp);
    push(p,dx/l*9,5,dz/l*9);
   }
   fx("stomp",[dr.pos[0],r.land[1]-1.23*S,dr.pos[2]],3);
  }
  if(now()-r.start>(dr.rage?REST_CFG.rageDurMs:REST_CFG.durMs)){
   r.phase="takeoff";
   r.t0=dr.t;
   dr.grounded=false;
   sound(dr.pos,"bearRoar",1,.55);
  }
  return;
 }
 dr.pos=[dr.pos[0],dr.pos[1]+.35,dr.pos[2]];
 dr.pitch+=.1*(.4-dr.pitch);
 if(dr.t-r.t0>40){
  dr.rest=null;
  setState("circle");
 }
}
let restErr=false;
function restSafe(target){
 try{restThink(target)}
 catch(err){
  if(!restErr){
   restErr=true;
   try{api.log("Dragon rest error: "+(err&&err.message?err.message:err))}catch(x){}
  }
  dr.rest=null;
  dr.grounded=false;
  setState("recover");
 }
}
const PET_CFG={
 hatchNaturalMin:20,
 hatchMachineMin:10,
 eggItem:"Empty Fuel Cell",
 wandItem:"Stick",
 wandName:"Dragon Wand",
 modes:["follow","sit","attack"],
 attackDmg:[2,4,7,11,16],
 attackCd:[2400,2000,1600,1300,1000],
 maxHp:[60,100,160,240,340],
 foodHeal:[.15,.4,.8],
 hunt:{followRadius:14,attackRadius:30,exclude:["NPC"],filter:null},
 movesUnlocked:[0,1,2,3,3],
 moveCd:[0,16000,13000,10000,8000],
 moveDmgMult:1.5,
 stageDmg:[.35,.5,.7,.9,1.1],
 types:{
  fire:{variant:null,label:"Fire",egg:"Fire Dragon Egg",mineral:"Sanguine Shard",foods:[["Northern Wolffish",1,2],["Lavawake Slopefish",3,5],["Scorched Sunfish",8,12]]},
  ice:{variant:"ice",label:"Frost",egg:"Frost Dragon Egg",mineral:"Spectral Shard",foods:[["Hatchetfish",1,2],["Glacial Lanternfish",3,5],["Glacial Silverfish",8,12]]},
  storm:{variant:"storm",label:"Storm",egg:"Storm Dragon Egg",mineral:"Voltite Dust",foods:[["Deepwater Lanternfish",1,2],["Pearlescent Moonfish",3,5],["Crowned Flame Angelfish",8,12]]}
 },
 stages:[
  {name:"Hatchling",scale:.4,need:0,baby:1,cap:64},
  {name:"Juvenile",scale:.65,need:10,baby:.75,cap:70},
  {name:"Teen",scale:.95,need:30,baby:.5,cap:82},
  {name:"Adult",scale:1.3,need:70,baby:.25,cap:90},
  {name:"Elder",scale:1.6,need:140,baby:0,cap:94}
 ],
 chef:{skin:"chef",idleSec:180,hideRange:9,category:"Dragon Food"}
};

let petData=null;
let petRecallSkip=0;
const mobReg=new Map;
const petShop=new Map,petChefs=[],petFail=new Map,petJoin=new Map,petHit=new Map,petWarned=new Map;

function petLoad(){
 if(petData)return petData;
 try{petData=JSON.parse(api.getLobbyDbValue("dragonPets")||"{}")}catch(e){petData={}}
 if(!petData||typeof petData!=="object")petData={};
 return petData;
}
function petKey(p){
 let k=null;
 try{k=api.getPlayerDbId(p)}catch(e){}
 if(!k)try{k=api.getEntityName(p)}catch(e){}
 return String(k||p);
}
function pdbGet(p,k){
 let v=null;
 try{v=api.getPlayerDbValue(p,k)}catch(e){}
 if(v===null||v===undefined)try{v=api.getDBValue(p,k)}catch(e){}
 return v;
}
function pdbSet(p,k,v){
 try{api.setPlayerDbValue(p,k,v);return}catch(e){}
 try{api.setDBValue(p,k,v)}catch(e){}
}
function petRec(p){
 const d=petLoad(),k=petKey(p);
 if(d[k])return d[k];
 const pv=pdbGet(p,"dragonPet");
 if(pv){
  try{
   const o=typeof pv==="string"?JSON.parse(pv):pv;
   if(o&&typeof o==="object"){d[k]=o;return o}
  }catch(e){}
 }
 return null;
}
function petEnsureRec(p){
 const r=petRec(p);
 if(r)return r;
 const d=petLoad(),k=petKey(p);
 d[k]={t:null,s:0,g:0,m:"follow",inc:null};
 return d[k];
}
function petSaveFor(p){
 try{api.setLobbyDbValue("dragonPets",JSON.stringify(petLoad()))}catch(e){}
 const r=petRec(p);
 if(r)pdbSet(p,"dragonPet",JSON.stringify(r));
}
function petOf(p){
 for(const d of dragons)if(d.mode==="pet"&&d.owner===p&&!d.dead)return d;
 return null;
}
function petMsg(p,text,color){
 say(p,text,color||"#88ffaa");
 try{api.sendFlyingMiddleMessage(p,[text],150)}catch(e){}
}
function petEggType(name){
 for(const k in PET_CFG.types)if(PET_CFG.types[k].egg===name)return k;
 return null;
}
function petFindEgg(p){
 for(let i=0;i<60;i++){
  let s=null;
  try{s=api.getItemSlot(p,i)}catch(e){}
  if(!s||s.name!==PET_CFG.eggItem)continue;
  const ty=petEggType(s.attributes&&s.attributes.customDisplayName);
  if(ty)return{idx:i,type:ty,slot:s};
 }
 return null;
}
function petTakeEgg(p,f){
 const s=f.slot;
 try{
  if((s.amount||1)>1)api.setItemSlot(p,f.idx,s.name,s.amount-1,s.attributes);
  else api.setItemSlot(p,f.idx,"Air",1);
 }catch(e){}
}
function petHeld(p){
 try{
  const i=api.getSelectedInventorySlotI(p),s=api.getItemSlot(p,i);
  if(s)return s;
 }catch(e){}
 try{return api.getHeldItem(p)}catch(e){}
 return null;
}
function petMoveMult(){return PET_CFG.moveDmgMult*PET_CFG.stageDmg[dr.stageIdx||0]}
function petDamage(inst,dmg){
 if(inst.hp===undefined)return;
 inst.hp-=dmg;
 fx("redFirecrackerSmall",inst.headPos||inst.pos,1);
}
function petTag(){
 const ratio=Math.max(0,dr.hp/dr.maxHp),n=12,f=Math.round(ratio*n);
 let owner="";
 try{owner=api.getEntityName(dr.owner)}catch(e){}
 try{
  api.setTargetedPlayerSettingForEveryone(dr.parts.head.id,"nameTagInfo",{
   content:[{str:dr.cfg.name,style:{color:"orange",fontWeight:"bold"}}],
   subtitle:[
    {str:"Owned by "+owner+"\n",style:{color:"white",fontSize:"0.8em"}},
    {str:"█".repeat(f)+"░".repeat(n-f)+" "+Math.max(0,Math.floor(dr.hp))+" HP",style:{color:ratio>.4?"lime":"red"}}
   ],
   backgroundColor:"rgba(0,0,0,0.6)"
  },true);
 }catch(e){}
}
function petIsWand(s){
 return !!s&&s.name===PET_CFG.wandItem&&!!s.attributes&&s.attributes.customDisplayName===PET_CFG.wandName;
}
function petHasWand(p){
 for(let i=0;i<60;i++){
  let s=null;
  try{s=api.getItemSlot(p,i)}catch(e){}
  if(petIsWand(s))return true;
 }
 return false;
}
function petGiveWand(p){
 const attrs={customDisplayName:PET_CFG.wandName,customDescription:"Right-click to switch: Follow / Sit / Attack"};
 let n=0;
 try{n=api.giveItem(p,PET_CFG.wandItem,1,attrs)}catch(e){}
 if(!n){
  const pp=posOf(p);
  if(pp)try{api.createItemDrop(pp[0],pp[1]+.5,pp[2],PET_CFG.wandItem,1,false,attrs)}catch(e){}
 }
}
function petWandRequest(p){
 const rec=petRec(p);
 if(!rec||!rec.t){petMsg(p,"You have no dragon yet.","#ff8888");return}
 if(petHasWand(p)){petMsg(p,"You already have a Dragon Wand.","#ffcc66");return}
 petGiveWand(p);
 petMsg(p,"You received a Dragon Wand.","#88ddff");
}

function petResetRequest(p){
 petDespawn(p);
 const d=petLoad();
 delete d[petKey(p)];
 try{api.setLobbyDbValue("dragonPets",JSON.stringify(d))}catch(e){}
 pdbSet(p,"dragonPet","");
 for(let i=0;i<60;i++){
  let s=null;
  try{s=api.getItemSlot(p,i)}catch(e){}
  if(petIsWand(s))try{api.setItemSlot(p,i,"Air",1)}catch(e){}
 }
 petFail.delete(p);
 petJoin.delete(p);
 petMsg(p,"Your dragon data was reset. You can hatch a new egg now.","#ffcc66");
}

function petIncubate(p,minutes,via){
 const rec=petEnsureRec(p);
 if(rec.t){petMsg(p,"You already have a dragon.","#ff8888");return false}
 if(rec.inc){
  const left=Math.max(1,Math.ceil((rec.inc.at-now())/60000));
  petMsg(p,"Your egg is already incubating ("+left+" min left).","#ffcc66");
  return false;
 }
 const f=petFindEgg(p);
 if(!f){petMsg(p,"You need a Dragon Egg in your inventory.","#ff8888");return false}
 petTakeEgg(p,f);
 rec.inc={t:f.type,at:now()+minutes*60000,via:via};
 petSaveFor(p);
 petMsg(p,"Your "+PET_CFG.types[f.type].label+" Dragon Egg is incubating. It will hatch in "+minutes+" minutes.");
 return true;
}
function incubateRequest(p){petIncubate(p,PET_CFG.hatchMachineMin,"machine")}

function petHatch(p,rec){
 const ty=PET_CFG.types[rec.inc.t];
 rec.t=rec.inc.t;rec.s=0;rec.g=0;rec.m="follow";rec.inc=null;
 petSaveFor(p);
 petGiveWand(p);
 petMsg(p,"Your "+ty.label+" Dragon has hatched! It is following you now.","#ffd24a");
 say(p,"Use the Dragon Wand (right-click) to switch Follow / Sit / Attack. Lost it? Type !wand","#88ddff");
 petSpawn(p);
}

function petSpawn(p){
 const rec=petRec(p);
 if(!rec||!rec.t||rec.rc)return null;
 const old=petOf(p);
 if(old)return old;
 const ty=PET_CFG.types[rec.t],st=PET_CFG.stages[rec.s],pp=posOf(p);
 if(!pp)return null;
 const o={scale:st.scale,baby:st.baby,meshCap:st.cap,name:ty.label+" Dragon ("+st.name+")",updateEvery:2};
 if(ty.variant)o.variant=ty.variant;
 const cfg=cfgFor(o);
 const gy=groundBelow(pp[0]+2,pp[1]+3,pp[2],10);
 const pos=[pp[0]+2,(gy===null?pp[1]:gy)+1.23*st.scale,pp[2]];
 const d=createDragon(cfg,"pet",pp.slice(),pos,{owner:p,petMode:rec.m,stageIdx:rec.s,state:"pet",grounded:gy!==null,step:0,idleSince:now(),yaw:0,hp:PET_CFG.maxHp[rec.s],maxHp:PET_CFG.maxHp[rec.s],nextMove:now()+5000});
 if(!d){
  petFail.set(p,now()+15000);
  if(now()>(petWarned.get(p)||0)){
   petWarned.set(p,now()+120000);
   say(p,"Your dragon cannot appear yet: the world has no free mesh space. It will retry automatically.","#ffaa55");
  }
 }else{
  d.prevYaw=d.yaw;
  fx("orangeFirecrackerLarge",pos,1.5);
  withInst(d,()=>petTag());
 }
 return d;
}
function petDespawn(p){
 const d=petOf(p);
 if(d)withInst(d,()=>removeBody());
}

function petSettle(H){
 const g=groundBelow(dr.pos[0],dr.pos[1]+1,dr.pos[2],25);
 if(g===null){dr.pos[1]-=.2;return}
 const ty=g+H;
 if(dr.pos[1]>ty+.05){
  dr.pos[1]-=Math.min(.35,dr.pos[1]-ty);
  dr.grounded=false;
 }else{
  dr.pos[1]=ty;
  dr.grounded=true;
 }
}

function onWorldSpawnMob(mobId,mobType){
 mobReg.set(mobId,{type:mobType});
}
function onMobDespawned(mobId){
 mobReg.delete(mobId);
}
function mobHurt(id,dmg,credit){
 const n=-Math.max(1,Math.round(dmg));
 try{api.applyHealthChange(id,n,credit);return}catch(e){}
 try{api.applyHealthChange(id,n)}catch(e){}
}
function petMobList(){
 const ids=new Set(mobReg.keys());
 try{
  const l=api.getMobIds&&api.getMobIds();
  if(l)for(const id of l)ids.add(id);
 }catch(e){}
 return ids;
}
function petHostile(id){
 const r=mobReg.get(id),type=r?r.type:null,h=PET_CFG.hunt;
 if(type&&h.exclude.indexOf(type)>=0)return false;
 if(h.filter&&!h.filter(id,type))return false;
 let hp=null;
 try{hp=api.getHealth(id)}catch(e){}
 if(hp!==null&&hp!==undefined&&hp<=0)return false;
 return true;
}
function petResolve(ref){
 if(ref.kind==="boss"){
  const b=ref.inst;
  if(b.dead||b.state==="dying"||b.state==="intro")return null;
  return{kind:"boss",inst:b,pos:b.pos};
 }
 let mp=null;
 try{mp=api.getPosition(ref.id)}catch(e){}
 if(!mp||!petHostile(ref.id))return null;
 return{kind:"mob",id:ref.id,pos:mp};
}
function petPick(){
 const op=posOf(dr.owner);
 if(!op)return null;
 const attackMode=dr.petMode==="attack";
 const h=petHit.get(dr.owner);
 if(h&&now()-h.at<8000){
  const t=petResolve({kind:"mob",id:h.id});
  if(t)return{kind:"mob",id:h.id};
 }
 if(attackMode){
  let best=null,bd=1e9;
  for(const b of dragons){
   if(b.mode!=="boss"||b.dead||b.state==="dying"||b.state==="intro")continue;
   const dd=dist(b.pos,dr.pos);
   if(dd<bd&&dd<80){bd=dd;best=b}
  }
  if(best)return{kind:"boss",inst:best};
 }
 const R=attackMode?PET_CFG.hunt.attackRadius:PET_CFG.hunt.followRadius;
 let bestId=null,bd=1e9;
 for(const id of petMobList()){
  if(!petHostile(id))continue;
  let mp=null;
  try{mp=api.getPosition(id)}catch(e){}
  if(!mp)continue;
  const dOwner=dist(mp,op);
  if(dOwner>R||dist(mp,dr.pos)>R+12)continue;
  if(dOwner<bd){bd=dOwner;bestId=id}
 }
 return bestId===null?null:{kind:"mob",id:bestId};
}
function petFindTarget(){
 if(dr.tgRef&&tickNo-(dr.tgTick||0)<8){
  const t=petResolve(dr.tgRef);
  if(t)return t;
 }
 dr.tgRef=petPick();
 dr.tgTick=tickNo;
 return dr.tgRef?petResolve(dr.tgRef):null;
}
function petStrike(tg){
 const M=dr.mouth;
 if(!M)return;
 const d=norm3([tg.pos[0]-M[0],tg.pos[1]+1-M[1],tg.pos[2]-M[2]]);
 const k=Math.max(.5,S/1.2);
 try{
  api.playParticleEffect({texture:"generic_2",pos1:[M[0]-.2,M[1]-.2,M[2]-.2],pos2:[M[0]+.2,M[1]+.2,M[2]+.2],dir1:[d[0]-.12,d[1]-.12,d[2]-.12],dir2:[d[0]+.12,d[1]+.12,d[2]+.12],minLifeTime:.35,maxLifeTime:.6,minEmitPower:16,maxEmitPower:24,minSize:.3*k,maxSize:.7*k,manualEmitCount:36,gravity:[0,1,0],blendMode:1,hideDist:120,colorGradients:coneGrad(),velocityGradients:[{timeFraction:0,factor:1,factor2:1},{timeFraction:1,factor:.3,factor2:.5}]});
 }catch(e){}
 const dmg=PET_CFG.attackDmg[dr.stageIdx||0];
 if(tg.kind==="boss")withInst(tg.inst,()=>hitBy(dr.owner,dmg,true));
 else mobHurt(tg.id,dmg,dr.owner);
 fx("redFirecrackerSmall",[tg.pos[0],tg.pos[1]+1,tg.pos[2]],1);
 sound(dr.pos,"fireBurn",.8,1.2);
 dr.jaw=1;
}

function petThink(){
 const o=dr.owner,op=posOf(o);
 if(!op){removeBody();return}
 if(dr.hp===undefined){dr.maxHp=PET_CFG.maxHp[dr.stageIdx||0];dr.hp=dr.maxHp}
 if(dr.hp<=0){
  petMsg(o,"Your dragon fainted! It will recover in a moment.","#ff9999");
  petFail.set(o,now()+45000);
  removeBody();
  return;
 }
 dr.t++;
 dr.vy=.8*dr.vy+.2*(dr.pos[1]-(dr.lastY===undefined?dr.pos[1]:dr.lastY));
 dr.lastY=dr.pos[1];
 if(tickNo%20===0&&dr.hp<dr.maxHp)dr.hp=Math.min(dr.maxHp,dr.hp+dr.maxHp*.03);
 if(tickNo%10===dr.id%10)petTag();
 dr.center=op.slice();
 if(isMove(dr.state)){
  const mt=petFindTarget();
  safeMove(mt?mt.pos:null);
  return;
 }
 dr.jaw*=.88;
 dr.tailSwing=.12*Math.sin(tickNo*.06);
 const H=1.23*S;
 const mode=PET_CFG.modes.indexOf(dr.petMode)>=0?dr.petMode:"follow";
 let dx=op[0]-dr.pos[0],dz=op[2]-dr.pos[2],d=Math.hypot(dx,dz);
 if(d>70||Math.abs(op[1]-dr.pos[1])>40){
  dr.pos=[op[0]+2,op[1]+H,op[2]];
  dr.grounded=false;
  dx=op[0]-dr.pos[0];dz=op[2]-dr.pos[2];d=Math.hypot(dx,dz);
 }
 const want=2.4+S*1.4;
 if(mode==="sit"){
  petSettle(H);
  lookAt(op);
  dr.yaw=turnTo(dr.yaw,Math.atan2(dx,dz),.04);
  dr.pitch+=.1*(0-dr.pitch);
  return;
 }
 if(mode!=="sit"){
  const tg=petFindTarget();
  if(tg){
   dr.grounded=false;
   dr.orbit=(dr.orbit||0)+.03;
   const r=8+S*2;
   steer([tg.pos[0]+Math.cos(dr.orbit)*r,tg.pos[1]+4+S*1.5,tg.pos[2]+Math.sin(dr.orbit)*r],.55,.14);
   lookAt(tg.pos);
   if(now()>=(dr.nextMove||0)&&dist(dr.pos,tg.pos)<26){
    const n=PET_CFG.movesUnlocked[dr.stageIdx||0],list=(D.moves||[]).slice(0,n).filter(k=>MOVES[k]);
    if(list.length){
     dr.nextMove=now()+PET_CFG.moveCd[dr.stageIdx||0];
     setState(list[Math.floor(Math.random()*list.length)]);
     return;
    }
   }
   if(now()>=(dr.nextAtk||0)&&dist(dr.pos,tg.pos)<24){
    petStrike(tg);
    dr.nextAtk=now()+PET_CFG.attackCd[dr.stageIdx||0];
   }
   return;
  }
 }
 if(dr.grounded){
  let walked=false;
  if(d>want){
   const sp=Math.min(.36,.08+(d-want)*.05);
   const nx=dr.pos[0]+dx/d*sp,nz=dr.pos[2]+dz/d*sp,feet=dr.pos[1]-H;
   const g=groundBelow(nx,feet+2.2,nz,8);
   if(g!==null&&g-feet<=1.2&&g-feet>=-3){
    dr.pos=[nx,g+H-.05*Math.abs(Math.sin(dr.step))*S,nz];
    dr.step+=sp*2.2/Math.max(.6,S);
    dr.yaw=turnTo(dr.yaw,Math.atan2(dx,dz),.12);
    walked=true;
   }else dr.grounded=false;
  }
  if(op[1]-(dr.pos[1]-H)>2.5)dr.grounded=false;
  dr.pitch+=.15*(0-dr.pitch);
  if(walked)lookAhead();else lookAt(op);
  return;
 }
 const gy=groundBelow(op[0],op[1]+2,op[2],10);
 const landY=(gy===null?op[1]:gy)+H;
 const tx=d>.1?op[0]-dx/d*want*.8:op[0],tz=d>.1?op[2]-dz/d*want*.8:op[2];
 const near=d<want+3;
 steer([tx,near?landY:op[1]+3+S,tz],.5,.12);
 lookAt(op);
 if(near&&Math.abs(dr.pos[1]-landY)<.5){
  dr.grounded=true;
  dr.pos[1]=landY;
 }
}

function petRecallToggle(p){
 const rec=petRec(p);
 if(!rec||!rec.t){petMsg(p,"You have no dragon yet.","#ff8888");return true}
 if(rec.rc){
  rec.rc=false;
  petSaveFor(p);
  petFail.delete(p);
  petSpawn(p);
  petMsg(p,"Your dragon was summoned.","#88ddff");
 }else{
  rec.rc=true;
  petSaveFor(p);
  petDespawn(p);
  petMsg(p,"Your dragon was recalled.","#88ddff");
 }
 return true;
}

function petWand(p){
 const rec=petRec(p);
 if(!rec||!rec.t){petMsg(p,"You have no dragon yet.","#ff8888");return true}
 if(rec.rc){petMsg(p,"Your dragon is recalled. Sneak + right-click to summon it.","#ffcc66");return true}
 const i=PET_CFG.modes.indexOf(rec.m),next=PET_CFG.modes[(i+1)%PET_CFG.modes.length];
 rec.m=next;
 petSaveFor(p);
 const d=petOf(p);
 if(d)d.petMode=next;
 petMsg(p,"Dragon mode: "+next.charAt(0).toUpperCase()+next.slice(1),"#88ddff");
 return true;
}

function petFeed(p,rec,food,idx){
 const d=petOf(p);
 if(!d)return false;
 let hit=false;
 withInst(d,()=>{hit=rayHits(p)});
 dr=null;
 if(!hit)return false;
 const last=PET_CFG.stages.length-1;
 const needHeal=d.hp<d.maxHp-.5;
 if(rec.s>=last&&!needHeal){petMsg(p,"Your dragon is fully grown and healthy.","#ffcc66");return true}
 try{api.removeItemName(p,food[0],1)}catch(e){}
 d.jaw=1;
 fx("orangeFirecrackerSmall",d.headPos||d.pos,1);
 sound(d.pos,"bearRoar",.5,1.6);
 let msg="Yum!";
 let grew=false;
 if(rec.s<last){
  rec.g+=food[1];
  while(rec.s<last&&rec.g>=PET_CFG.stages[rec.s+1].need){rec.s++;grew=true}
  const need=rec.s<last?PET_CFG.stages[rec.s+1].need:rec.g;
  msg+=" Growth +"+food[1]+" ("+rec.g+"/"+need+")";
  petSaveFor(p);
 }
 let ratio=d.hp/d.maxHp;
 if(needHeal){
  const add=d.maxHp*PET_CFG.foodHeal[idx||0];
  d.hp=Math.min(d.maxHp,d.hp+add);
  ratio=d.hp/d.maxHp;
  msg+=" Healed +"+Math.round(add)+" HP";
  fx("orangeFirecrackerSmall",d.headPos||d.pos,1.5);
 }
 petMsg(p,msg);
 if(grew){
  petDespawn(p);
  const nd=petSpawn(p);
  if(nd)nd.hp=Math.max(1,nd.maxHp*ratio);
  petMsg(p,"Your dragon grew into a "+PET_CFG.stages[rec.s].name+"!","#ffd24a");
 }else{
  withInst(d,()=>petTag());
 }
 return true;
}

function chefRequest(p,pos){
 const base=pos||posOf(p);
 if(!base)return;
 for(const c of petChefs){
  if(Math.hypot(c.pos[0]-base[0],c.pos[2]-base[2])<2){
   c.until=now()+PET_CFG.chef.idleSec*1000;
   petMsg(p,"The Dragon Chef is here. Right-click him to buy food.","#ffcc66");
   return;
  }
 }
 let id=null;
 try{
  id=api.attemptCreateMeshEntity("Person",{size:1,textures:{head:PET_CFG.chef.skin,body:PET_CFG.chef.skin}});
 }catch(e){}
 if(id===null||id===undefined){petMsg(p,"Failed to spawn the chef (no free mesh space).","#ff8888");return}
 try{api.setPosition(id,base[0],base[1],base[2])}catch(e){}
 petChefs.push({id,pos:base.slice(),until:now()+PET_CFG.chef.idleSec*1000});
 petMsg(p,"The Dragon Chef appeared. Right-click him to buy food.","#ffcc66");
}
function chefOpen(p,c){
 const rec=petRec(p);
 if(!rec||!rec.t){
  try{api.setClientOption(p,"dialogue",{line:"Come back when you have a dragon to feed!",speakerName:"Shopkeeper",voice:"regular"})}catch(e){}
  petMsg(p,"Chef: You don't have a dragon yet.","#ffcc66");
  return;
 }
 const ty=PET_CFG.types[rec.t],cat=PET_CFG.chef.category;
 c.until=now()+PET_CFG.chef.idleSec*1000;
 for(let i=0;i<ty.foods.length;i++){
  const f=ty.foods[i];
  try{
   api.createShopItemForPlayer(p,cat,"food"+i,{image:f[0],customTitle:f[0],description:"Feeds your dragon: +"+f[1]+" growth\nPrice: "+f[2]+" "+ty.mineral,buyButtonText:"Buy ("+f[2]+" "+ty.mineral+")",canBuy:true,hidden:false,sortPriority:10-i});
  }catch(e){}
 }
 try{api.configureShopCategoryForPlayer(p,cat,{customTitle:"Dragon Chef",description:"Hold the food and right-click your dragon to feed it.",autoSelectCategory:true})}catch(e){}
 try{api.openShop(p,false,cat)}catch(e){}
 try{api.setClientOption(p,"dialogue",{line:"Welcome to my shop!",speakerName:"Shopkeeper",voice:"regular"})}catch(e){}
 petShop.set(p,{chef:c.id,since:now(),items:ty.foods.map((f,i)=>[cat,"food"+i])});
}
function chefHide(p){
 const s=petShop.get(p);
 if(!s)return;
 petShop.delete(p);
 for(const it of s.items){
  try{api.updateShopItemForPlayer(p,it[0],it[1],{hidden:true,canBuy:false})}catch(e){}
 }
 if(now()-s.since<45000)try{api.openShop(p,true)}catch(e){}
}
function chefClick(p,id){
 for(const c of petChefs)if(c.id===id){chefOpen(p,c);return true}
 return false;
}
function chefAlt(p){
 if(!petChefs.length)return false;
 let f=null;
 try{f=api.getPlayerFacingInfo(p)}catch(e){}
 if(!f||!f.camPos||!f.dir)return false;
 const dir=norm3(f.dir);
 for(const c of petChefs){
  const rel=sub3([c.pos[0],c.pos[1]+1,c.pos[2]],f.camPos),t=dot3(rel,dir);
  if(t<0||t>7)continue;
  if(Math.hypot(rel[0]-dir[0]*t,rel[1]-dir[1]*t,rel[2]-dir[2]*t)<=1.3){chefOpen(p,c);return true}
 }
 return false;
}
function chefDeleteRequest(p,pos,all){
 const base=pos||posOf(p);
 let n=0;
 for(let i=petChefs.length-1;i>=0;i--){
  const c=petChefs[i];
  if(all||(base&&Math.hypot(c.pos[0]-base[0],c.pos[2]-base[2])<=6)){
   chefRemove(i);
   n++;
  }
 }
 for(const[pl,s]of petShop){
  if(s.chef!==undefined&&!petChefs.find(x=>x.id===s.chef))chefHide(pl);
 }
 petMsg(p,n>0?"Removed "+n+" Dragon Chef NPC.":"No Dragon Chef found within 6 blocks.",n>0?"#88ff88":"#ffaa55");
}
function chefRemove(i){
 const c=petChefs[i];
 try{api.deleteMeshEntity(c.id)}catch(e){}
 petChefs.splice(i,1);
}

function onPlayerBoughtShopItem(p,cat,key){
 if(forgeBought(p,cat,key))return true;
 if(cat!==PET_CFG.chef.category)return false;
 const rec=petRec(p);
 if(!rec||!rec.t)return true;
 const ty=PET_CFG.types[rec.t],i=parseInt(String(key).replace("food",""),10),f=ty.foods[i];
 if(!f)return true;
 let have=0;
 try{have=api.getInventoryItemAmount(p,ty.mineral)}catch(e){}
 if(have>=f[2]||have<0){
  try{
   if(have>=0)api.removeItemName(p,ty.mineral,f[2]);
   api.giveItem(p,f[0],1);
   api.sendOverShopInfo(p,"Bought "+f[0]+" for "+f[2]+" "+ty.mineral);
   api.setClientOption(p,"dialogue",{line:"Enjoy the meal!",speakerName:"Shopkeeper",voice:"regular"});
  }catch(e){}
 }else{
  try{api.sendOverShopInfo(p,"Not enough "+ty.mineral+" ("+have+"/"+f[2]+")")}catch(e){}
 }
 return true;
}

function petAlt(p){
 if(chefAlt(p))return true;
 const held=petHeld(p);
 if(!held||!held.name)return false;
 const attr=held.attributes||{};
 if(petIsWand(held)){
  let crouch=false;
  try{crouch=!!api.isPlayerCrouching(p)}catch(e){}
  return crouch?petRecallToggle(p):petWand(p);
 }
 if(held.name===PET_CFG.eggItem&&petEggType(attr.customDisplayName)){
  petIncubate(p,PET_CFG.hatchNaturalMin,"natural");
  return true;
 }
 const rec=petRec(p);
 if(rec&&rec.t){
  const foods=PET_CFG.types[rec.t].foods;
  for(let i=0;i<foods.length;i++)if(foods[i][0]===held.name)return petFeed(p,rec,foods[i],i);
 }
 return false;
}
function petChat(p,msg){
 const m=String(msg||"").trim().toLowerCase();
 if(m==="!wand"||m==="!dragon wand"){petWandRequest(p);return true}
 if(m==="!dragon recall"||m==="!dragon summon"){return petRecallToggle(p)}
 if(m==="!dragon call"||m==="!dragon"){
  const rec=petRec(p);
  if(!rec||!rec.t){petMsg(p,"You have no dragon yet.","#ff8888");return true}
  rec.rc=false;
  petSaveFor(p);
  petDespawn(p);
  petFail.delete(p);
  petSpawn(p);
  petMsg(p,"Your dragon came back to you.","#88ddff");
  return true;
 }
 return false;
}

function onPlayerAltAction(p){
 if(skelAlt(p))return;
 if(petAlt(p))return;
 onPlayerAltActionBase(p);
}
function onPlayerClick(p,alt,x,y,z,b,eid){
 if(!alt&&eid!==undefined&&eid!==null&&chefClick(p,eid))return;
 return onPlayerClickBase(p,alt,x,y,z,b,eid);
}
function onPlayerDamagingMeshEntity(p,id){
 if(chefClick(p,id))return;
 onPlayerDamagingMeshEntityBase(p,id);
}
function onPlayerChat(p,msg){
 if(petChat(p,msg))return false;
 return onPlayerChatBase(p,msg);
}
function onPlayerDamagingMob(p,mobId){
 petHit.set(p,{id:mobId,at:now()});
}
function onMobDamagingPlayer(mobId,p){
 petHit.set(p,{id:mobId,at:now()});
 armorOnHit(p,mobId,true);
}
function onPlayerJoin(p){
 petJoin.set(p,now()+90000);
 petFail.delete(p);
 const rec=petRec(p);
 if(rec&&rec.t)petSpawn(p);
}
function onPlayerLeave(p){
 petShop.delete(p);
 petJoin.delete(p);
 petHit.delete(p);
 onPlayerLeaveBase(p);
}

function petTick(){
 skelTick();
 if(tickNo%10===3){
  for(const[p,s]of petShop){
   const pp=posOf(p);
   let ap=s.pos||null;
   if(!ap){
    const c=petChefs.find(x=>x.id===s.chef);
    if(c)ap=c.pos;
   }
   if(!pp||!ap||Math.hypot(pp[0]-ap[0],pp[1]-ap[1],pp[2]-ap[2])>PET_CFG.chef.hideRange)chefHide(p);
  }
  for(const c of petChefs){
   let best=null,bd=12;
   for(const p of players()){
    const pp=posOf(p);
    if(!pp)continue;
    const dd=Math.hypot(pp[0]-c.pos[0],pp[2]-c.pos[2]);
    if(dd<bd){bd=dd;best=pp}
   }
   if(best)try{api.setEntityRotation(c.id,0,Math.atan2(best[0]-c.pos[0],best[2]-c.pos[2]),0)}catch(e){}
  }
 }
 if(tickNo%20===7){
  for(let i=petChefs.length-1;i>=0;i--)if(now()>petChefs[i].until)chefRemove(i);
 }
 const fast=petJoin.size>0&&tickNo%10===5;
 if(tickNo%20===11||fast){
  const n=now();
  for(const p of players()){
   const rec=petRec(p);
   if(!rec)continue;
   if(rec.inc&&n>=rec.inc.at){petHatch(p,rec);continue}
   if(rec.t&&!petOf(p)&&n>=(petFail.get(p)||0))petSpawn(p);
  }
  for(const[p,until]of petJoin)if(n>until||petOf(p))petJoin.delete(p);
 }
}

let petTickErr=false;
function petTickSafe(){
 try{petTick()}
 catch(err){
  if(!petTickErr){
   petTickErr=true;
   try{api.log("Dragon pet error: "+(err&&err.message?err.message:err))}catch(x){}
  }
 }
}
const ARMOR_CFG={
 parts:[
  {key:"helmet",label:"Helmet",slot:46,mineral:10,blood:1},
  {key:"chestplate",label:"Chestplate",slot:47,mineral:16,blood:2},
  {key:"gauntlets",label:"Gauntlets",slot:48,mineral:8,blood:1},
  {key:"leggings",label:"Leggings",slot:49,mineral:14,blood:2},
  {key:"boots",label:"Boots",slot:50,mineral:8,blood:1}
 ],
 sets:{
  fire:{prefix:"Sanguine",cat:"Sanguine Armor",mineral:"Sanguine Shard",blood:{item:"Heat Resistance Potion",name:"Fire Dragon Blood"},info:"Greatly reduces dragon breath damage. Attackers are knocked back."},
  ice:{prefix:"Spectral",cat:"Spectral Armor",mineral:"Spectral Shard",blood:{item:"Speed Potion II",name:"Frost Dragon Blood"},info:"Slows whoever attacks you, with a chance to freeze them for 5s."},
  storm:{prefix:"Cursemetal",cat:"Cursemetal Armor",mineral:"Voltite Dust",blood:{item:"Slowness Potion",name:"Storm Dragon Blood"},info:"When you are hit, 30% chance a lightning bolt strikes the attacker for 100 damage."}
 },
 fire:{breathReduce:.8,kbH:12,kbV:6},
 ice:{slowMs:3000,slowMult:.5,freezeChance:.25,freezeMs:5000},
 storm:{chance:.3,damage:100,cooldownMs:1500}
};
const armorCd=new Map;

function armorFrac(p,key){
 const st=ARMOR_CFG.sets[key];
 let n=0;
 for(const pt of ARMOR_CFG.parts){
  let s=null;
  try{s=api.getItemSlot(p,pt.slot)}catch(e){}
  if(s&&s.name===st.prefix+" "+pt.label)n++;
 }
 return n/ARMOR_CFG.parts.length;
}
function armorBreath(p,r){
 const f=armorFrac(p,"fire");
 return f>0?r*(1-ARMOR_CFG.fire.breathReduce*f):r;
}
function armorReady(p,key,ms){
 const k=key+":"+p,n=now();
 if(n<(armorCd.get(k)||0))return false;
 armorCd.set(k,n+ms);
 return true;
}
function armorOnHit(victim,attacker,isMob){
 let vp=null,ap=null;
 try{vp=api.getPosition(victim)}catch(e){}
 try{ap=api.getPosition(attacker)}catch(e){}
 if(!vp||!ap)return;
 const ff=armorFrac(victim,"fire");
 if(ff>0&&armorReady(victim,"fire",400)){
  const dx=ap[0]-vp[0],dz=ap[2]-vp[2],l=Math.hypot(dx,dz)||1,c=ARMOR_CFG.fire;
  try{api.applyImpulse(attacker,dx/l*c.kbH*ff,c.kbV*ff,dz/l*c.kbH*ff)}catch(e){}
  fx("orangeFirecrackerSmall",[vp[0],vp[1]+1,vp[2]],1);
 }
 const fi=armorFrac(victim,"ice");
 if(fi>0&&armorReady(victim,"ice",600)){
  const c=ARMOR_CFG.ice;
  if(!isMob){
   if(Math.random()<c.freezeChance*fi){
    chill(attacker,c.freezeMs,0);
    iceBurst([ap[0],ap[1]+1,ap[2]],2);
    petMsg(attacker,"You are frozen!","#99ddff");
    petMsg(victim,"You froze your attacker!","#99ddff");
   }else{
    chill(attacker,c.slowMs,c.slowMult);
   }
  }else if(Math.random()<c.freezeChance*fi){
   try{api.applyEffect(attacker,"Slowness",c.freezeMs,{inbuiltLevel:6})}catch(e){}
   iceBurst([ap[0],ap[1]+1,ap[2]],2);
  }else{
   try{api.applyEffect(attacker,"Slowness",c.slowMs,{inbuiltLevel:2})}catch(e){}
  }
 }
 const fs=armorFrac(victim,"storm");
 if(fs>0&&armorReady(victim,"storm",ARMOR_CFG.storm.cooldownMs)){
  const c=ARMOR_CFG.storm;
  if(Math.random()<c.chance*fs){
   lightningFx([ap[0],ap[1],ap[2]]);
   if(isMob)mobHurt(attacker,c.damage,victim);
   else{
    hurt(attacker,c.damage);
    shock(attacker);
   }
  }
 }
}
function onPlayerDamagingOtherPlayer(attacker,victim){
 armorOnHit(victim,attacker,false);
}

function countCustom(p,item,name){
 let n=0;
 for(let i=0;i<60;i++){
  let s=null;
  try{s=api.getItemSlot(p,i)}catch(e){}
  if(s&&s.name===item&&s.attributes&&s.attributes.customDisplayName===name)n+=s.amount||1;
 }
 return n;
}
function removeCustom(p,item,name,n){
 for(let i=0;i<60&&n>0;i++){
  let s=null;
  try{s=api.getItemSlot(p,i)}catch(e){}
  if(!s||s.name!==item||!s.attributes||s.attributes.customDisplayName!==name)continue;
  const take=Math.min(n,s.amount||1);
  try{
   if((s.amount||1)>take)api.setItemSlot(p,i,s.name,s.amount-take,s.attributes);
   else api.setItemSlot(p,i,"Air",1);
  }catch(e){}
  n-=take;
 }
}

function forgeRequest(p,pos){
 const anchor=pos||posOf(p);
 if(!anchor)return;
 const items=[];
 for(const k of Object.keys(ARMOR_CFG.sets)){
  const st=ARMOR_CFG.sets[k];
  for(let i=0;i<ARMOR_CFG.parts.length;i++){
   const pt=ARMOR_CFG.parts[i];
   try{
    api.createShopItemForPlayer(p,st.cat,pt.key,{image:st.prefix+" "+pt.label,customTitle:"Dragon "+pt.label+" ("+st.prefix+")",description:"Cost: "+pt.mineral+" "+st.mineral+" + "+pt.blood+" "+st.blood.name+"\n"+st.info,buyButtonText:"Craft",canBuy:true,hidden:false,sortPriority:10-i});
   }catch(e){}
   items.push([st.cat,pt.key]);
  }
  try{api.configureShopCategoryForPlayer(p,st.cat,{customTitle:st.prefix+" Armor",description:st.info,autoSelectCategory:k==="fire"})}catch(e){}
 }
 try{api.openShop(p,false,ARMOR_CFG.sets.fire.cat)}catch(e){}
 petShop.set(p,{pos:anchor.slice(),since:now(),items});
}
function forgeBought(p,cat,key){
 let set=null;
 for(const k in ARMOR_CFG.sets)if(ARMOR_CFG.sets[k].cat===cat)set=ARMOR_CFG.sets[k];
 if(!set)return false;
 const pt=ARMOR_CFG.parts.find(x=>x.key===key);
 if(!pt)return true;
 let have=0;
 try{have=api.getInventoryItemAmount(p,set.mineral)}catch(e){}
 const blood=countCustom(p,set.blood.item,set.blood.name);
 if(have>=0&&have<pt.mineral){
  try{api.sendOverShopInfo(p,"Not enough "+set.mineral+" ("+have+"/"+pt.mineral+")")}catch(e){}
  return true;
 }
 if(blood<pt.blood){
  try{api.sendOverShopInfo(p,"Not enough "+set.blood.name+" ("+blood+"/"+pt.blood+")")}catch(e){}
  return true;
 }
 try{
  if(have>=0)api.removeItemName(p,set.mineral,pt.mineral);
  removeCustom(p,set.blood.item,set.blood.name,pt.blood);
  api.giveItem(p,set.prefix+" "+pt.label,1,{customDisplayName:"Dragon "+pt.label});
  api.sendOverShopInfo(p,"Crafted "+set.prefix+" "+pt.label);
 }catch(e){}
 return true;
}
const SKEL_CFG={
 usesMin:3,
 usesMax:5,
 maxSkeletons:2,
 mineralMin:4,
 mineralMax:8,
 lifeMs:600000,
 bottle:"Empty Bottle",
 blood:{
  fire:{item:"Heat Resistance Potion",name:"Fire Dragon Blood",label:"Fire"},
  ice:{item:"Speed Potion II",name:"Frost Dragon Blood",label:"Frost"},
  storm:{item:"Slowness Potion",name:"Storm Dragon Blood",label:"Storm"}
 }
};
const skeletons=[];

function skelSpawn(pos){
 const type=dr.cfg.variant==="ice"?"ice":dr.cfg.variant==="storm"?"storm":"fire";
 const e=S;
 while(skeletons.length>=SKEL_CFG.maxSkeletons)skelRemove(0);
 if(meshUsed+50>MESH_LIMIT)return;
 const g=groundBelow(pos[0],pos[1]+3,pos[2],60);
 const o=[pos[0],g===null?dr.center[1]:g,pos[2]];
 const b=basis(dr.yaw,0);
 const BONE=[234,228,210],SHADE=[206,198,178];
 const parts=[];
 const P=(r,u,f)=>at(o,b,r*e,u*e,f*e);
 const mk=(a,c,w,h,col)=>{
  const len=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])||.2;
  const x=box(w,h,len*1.08/e,col);
  if(x){parts.push(x);aim(x,a,c)}
  return x;
 };
 const spine=[];
 for(let i=0;i<15;i++){
  const z=1.7-i*.5,x=i>6?Math.sin((i-6)*.55)*.55:0,u=.32-i*.012;
  spine.push(P(x,Math.max(.12,u),z));
 }
 for(let i=0;i<14;i++){
  const t=1-i/16;
  mk(spine[i],spine[i+1],.34*t+.07,.3*t+.07,i%2?SHADE:BONE);
 }
 for(let i=0;i<5;i++){
  const z=1.2-i*.45;
  for(const s of[-1,1]){
   mk(P(s*.12,.5,z),P(s*.95,.16,z+.12),.12,.12,BONE);
  }
 }
 mk(P(0,.45,2.0),P(0,.45,2.7),.75,.55,BONE);
 mk(P(0,.4,2.7),P(0,.34,3.45),.5,.3,BONE);
 mk(P(0,.12,2.5),P(0,.12,3.4),.42,.1,SHADE);
 for(const s of[-1,1])mk(P(s*.3,.7,2.2),P(s*.45,.95,1.4),.12,.12,BONE);
 for(const s of[-1,1]){
  for(const zz of[1,-.9]){
   const a=P(s*.6,.35,zz),m=P(s*1.05,.14,zz-.55),c=P(s*1.25,.1,zz+.1);
   mk(a,m,.2,.2,SHADE);
   mk(m,c,.14,.14,BONE);
  }
 }
 for(const s of[-1,1]){
  const sh=P(s*.5,.42,.9),el=P(s*2.4,.2,.3),wr=P(s*4,.14,-.4);
  mk(sh,el,.24,.2,BONE);
  mk(el,wr,.18,.16,SHADE);
  for(const f of[P(s*5.6,.12,-1.2),P(s*5.2,.12,-2.2),P(s*4.5,.12,-3.2)])mk(wr,f,.12,.12,BONE);
 }
 const spheres=[[P(0,.6,2.6),1.6*e],[P(0,.6,.6),2*e],[P(0,.5,-1),1.8*e],[P(0,.4,-3),1.4*e]];
 const uses=SKEL_CFG.usesMin+Math.floor(Math.random()*(SKEL_CFG.usesMax-SKEL_CFG.usesMin+1));
 skeletons.push({parts,spheres,type,uses,until:now()+SKEL_CFG.lifeMs,pos:o});
 fx("stomp",o,4);
 for(const[p]of inArena())say(p,"A dragon skeleton remains! Use an Empty Bottle on it to collect dragon blood.","#ffe9a8");
}
function skelDropMinerals(s,collector){
 const item=PET_CFG.types[s.type].mineral;
 const n=SKEL_CFG.mineralMin+Math.floor(Math.random()*(SKEL_CFG.mineralMax-SKEL_CFG.mineralMin+1));
 try{
  api.createItemDrop(s.pos[0]+rnd(-1,1),s.pos[1]+.6,s.pos[2]+rnd(-1,1),item,n,false);
 }catch(e){
  if(collector)try{api.giveItem(collector,item,n)}catch(e2){}
 }
 petMsg(collector,"The skeleton crumbled into "+n+" "+item+".","#ffe9a8");
}
function skelRemove(i,collector){
 const s=skeletons[i];
 if(collector!==undefined)skelDropMinerals(s,collector);
 for(const x of s.parts){
  try{api.deleteMeshEntity(x.id)}catch(e){}
  meshUsed--;
 }
 fx("stomp",s.pos,3);
 skeletons.splice(i,1);
}
function skelRayHit(p){
 let f=null;
 try{f=api.getPlayerFacingInfo(p)}catch(e){}
 if(!f||!f.camPos||!f.dir)return -1;
 const dir=norm3(f.dir);
 for(let i=0;i<skeletons.length;i++){
  for(const sp of skeletons[i].spheres){
   const rel=sub3(sp[0],f.camPos),t=dot3(rel,dir);
   if(t<0||t>8)continue;
   if(Math.hypot(rel[0]-dir[0]*t,rel[1]-dir[1]*t,rel[2]-dir[2]*t)<=sp[1])return i;
  }
 }
 return -1;
}
function skelAlt(p){
 if(!skeletons.length)return false;
 const i=skelRayHit(p);
 if(i<0)return false;
 const held=petHeld(p);
 if(!held||held.name!==SKEL_CFG.bottle){
  say(p,"Hold an Empty Bottle and right-click the skeleton to collect dragon blood.","#ffe9a8");
  return false;
 }
 const s=skeletons[i],bl=SKEL_CFG.blood[s.type];
 try{api.removeItemName(p,SKEL_CFG.bottle,1)}catch(e){}
 try{api.giveItem(p,bl.item,1,{customDisplayName:bl.name})}catch(e){}
 s.uses--;
 fx("redFirecrackerSmall",[s.pos[0],s.pos[1]+1,s.pos[2]],1);
 petMsg(p,"Collected "+bl.name+" ("+Math.max(0,s.uses)+" left)","#ff9999");
 if(s.uses<=0)skelRemove(i,p);
 return true;
}
function skelTick(){
 if(tickNo%20!==9)return;
 const n=now();
 for(let i=skeletons.length-1;i>=0;i--)if(n>skeletons[i].until)skelRemove(i);
}
function partIds(t){return allParts(t).map(t=>t.id)}function mRx(t){const r=Math.cos(t),e=Math.sin(t);return[[1,0,0],[0,r,-e],[0,e,r]]}function mRy(t){const r=Math.cos(t),e=Math.sin(t);return[[r,0,e],[0,1,0],[-e,0,r]]}function mRz(t){const r=Math.cos(t),e=Math.sin(t);return[[r,-e,0],[e,r,0],[0,0,1]]}function mMul(t,r){const e=[[0,0,0],[0,0,0],[0,0,0]];for(let o=0;o<3;o++)for(let a=0;a<3;a++)e[o][a]=t[o][0]*r[0][a]+t[o][1]*r[1][a]+t[o][2]*r[2][a];return e}function decompose(t,r){const e={X:0,Y:1,Z:2},o=e[r[0]],a=e[r[1]],n=e[r[2]],d=0===o&&1===a||1===o&&2===a||2===o&&0===a?1:-1,s=Math.asin(Math.max(-1,Math.min(1,d*t[o][n]))),i=Math.atan2(-d*t[a][n],t[n][n]),l=Math.atan2(-d*t[o][a],t[o][o]),c=[0,0,0];return c[o]=i,c[a]=s,c[n]=l,c}function place(t,r,e,o,a){if(null===t||void 0===t)return;t.parked=!1;o=o||0,a=a||0;const n=mMul(mMul(mRy(e),mRx(-o)),mRz(a));let d=r[0],s=r[1],i=r[2];if(D.pivotBottom){const r=t.h/2;d-=n[0][1]*r,s-=n[1][1]*r,i-=n[2][1]*r}const l="YXZ"===D.rotOrder?[-o,e,a]:decompose(n,D.rotOrder);{const lp=t.lp;if(!lp||Math.abs(lp[0]-d)>.012||Math.abs(lp[1]-s)>.012||Math.abs(lp[2]-i)>.012){t.lp=[d,s,i];try{api.setPosition(t.id,d,s,i)}catch(x){}}const nr=[l[0]*D.pitchSign,l[1]*D.yawSign+D.yawOffset,l[2]*D.rollSign],lr=t.lr;if(!lr||Math.abs(lr[0]-nr[0])>.01||Math.abs(lr[1]-nr[1])>.01||Math.abs(lr[2]-nr[2])>.01){t.lr=nr;try{api.setEntityRotation(t.id,nr[0],nr[1],nr[2])}catch(x){}}}D.debug&&mark(r)}let markN=0;function mark(t){const r=dr.marks;let e=r[markN];if(void 0===e){e=null;try{e=api.attemptCreateMeshEntity("Box",{width:.15,height:.15,depth:.15,diffuseColor:[255,210,40],emissiveColor:[255,210,40]},"")}catch(t){}r.push(e)}if(markN++,null!=e)try{api.setPosition(e,t[0],t[1]-(D.pivotBottom?.075:0),t[2])}catch(t){}}function rotv(t,r,e,o){let a,n,d=t[0],s=t[1],i=t[2];return a=Math.cos(o),n=Math.sin(o),[d,s]=[a*d-n*s,n*d+a*s],a=Math.cos(-r),n=Math.sin(-r),[s,i]=[a*s-n*i,n*s+a*i],a=Math.cos(e),n=Math.sin(e),[d,i]=[a*d+n*i,-n*d+a*i],[d,s,i]}const add=(t,r)=>[t[0]+r[0],t[1]+r[1],t[2]+r[2]],mul=(t,r)=>[t[0]*r,t[1]*r,t[2]*r];function wingTarget(){const t=dr.state,r=dr.rage?1.25:1;if("debug"===t)return{amp:.5,rate:0,dih:.1,sweep:0,fold:0};if("ride"===t)return dr.grounded?{amp:.06,rate:.03,dih:0,sweep:0,fold:0}:dr.pitch<-.3&&dr.spd>.6?{amp:.03,rate:.01,dih:.35,sweep:.9,fold:.8}:dr.spd<.2||dr.vyb>.1?{amp:.6,rate:.075,dih:.05,sweep:-.05,fold:0}:dr.spd>.8&&dr.pitch<.15?{amp:.12,rate:.03,dih:.15,sweep:.35,fold:0}:{amp:.42,rate:.05+.02*dr.spd,dih:.1,sweep:.05,fold:0};if("dying"===t)return{amp:.12,rate:.02,dih:-.35,sweep:.25,fold:.5};if("dive"===t&&dr.diveGoal)return{amp:.02,rate:.01,dih:.4,sweep:1,fold:.85};if("dive"===t)return{amp:.6,rate:.075*r,dih:.05,sweep:.05,fold:0};if("land"===t){if("slam"===dr.landPhase)return{amp:0,rate:.01,dih:.55,sweep:-.1,fold:0};if("walk"===dr.landPhase)return{amp:.06,rate:.03,dih:-.3,sweep:.75,fold:.85};if("takeoff"===dr.landPhase)return{amp:.75,rate:.08,dih:.1,sweep:-.05,fold:0}}if("rest"===t)return restWings();if(isMove(t))return moveWings(r);if("breath"===t||"roar"===t||"spin"===t)return{amp:.55,rate:.07*r,dih:.05,sweep:-.08,fold:0};const e=dr.vy>.05;return!e&&!dr.rage&&tickNo%200>120?{amp:.04,rate:.015,dih:.2,sweep:.12,fold:0}:{amp:e?.55:.42,rate:(e?.06:.048)*r,dih:.1,sweep:0,fold:0}}function stroke(t){if((t=(t%1+1)%1)<.42)return{s:Math.cos(Math.PI*t/.42),up:0};const r=(t-.42)/.58;return{s:-Math.cos(Math.PI*r),up:Math.sin(Math.PI*r)}}function wingUpdate(){const t=wingTarget(),r=dr.wing;for(const e in t)r[e]+=.08*(t[e]-r[e]);dr.wphase=(dr.wphase+r.rate)%1;const e=[0,1,2].map(t=>stroke(dr.wphase-.07*t)),o=[],a=[],n=[0,.55,.95];for(let t=0;t<3;t++){const d=Math.max(r.fold,e[t].up*Math.min(1,r.amp/.5)*.8);o.push(r.dih*(1+.35*t)+r.amp*e[t].s*(.8+.2*t)-d*n[t]),a.push(r.sweep*(.5+.5*t)+.3*d*t)}dr.backFold=(dr.backFold||0)+.1*((dr.grounded?1:0)-(dr.backFold||0));const d=dr.backFold;if(d>.001){const t=[.85+.04*Math.sin(.05*tickNo),-.55,-.35],r=[.75,1.55,1.75];for(let e=0;e<3;e++)o[e]+=(t[e]-o[e])*d,a[e]+=(r[e]-a[e])*d}return{ang:o,sweep:a,s0:e[0].s*(1-d),amp:r.amp*(1-d)}}
function createDragon(t,r,e,o,a){const n={id:nextId++,cfg:t,colors:merge(DRAGON_COLORS,t.colors||{}),mode:r,center:e,marks:[],hpShown:new Set},d=dr;use(n);let s=meshUsed+(t.meshCap||94)>MESH_LIMIT?null:makeBody();if(s&&s.fail){discardBody(s);s=null}return s?(Object.assign(n,{parts:s,pos:o.slice(),yaw:0,pitch:0,lookYaw:0,lookPitch:0,jaw:0,wphase:0,wing:{amp:.5,rate:.05,dih:.1,sweep:0,fold:0},vy:0,tailSwing:0,hp:1,maxHp:1,rage:!1,state:"ride"===r?"ride":"intro",t:0,target:null,orbit:0,last:"",dmgBy:new Map,noOne:0,fireballs:[]},a||{}),dragons.push(n),d?use(d):dr=null,n):(d?use(d):dr=null,api.log("Failed to create mesh (maximum limit exceeded?)"),null)}function spawnBoss(t,r,e){if(bossAlive())return null;const o=createDragon(t,"boss",r,[r[0],r[1]+t.flyHeight+30,r[2]-t.arenaRadius],{slot:e||null});return o?(withInst(o,()=>{const t=Math.max(1,inArena().length);dr.hp=dr.maxHp=D.hp+D.hpPerPlayer*t;for(const[t]of inArena())shake(t,.5,1500);sound(dr.pos,"bearRoar",1,.45)}),o):null}function removeBody(){if(!dr)return;dr.rider&&dismount(dr.rider,!0);for(const t of partIds(dr.parts)){try{api.deleteMeshEntity(t)}catch(t){}meshUsed--}for(const t of dr.fireballs)if(null!==t.id)try{api.deleteMeshEntity(t.id)}catch(t){}for(const t of dr.marks)if(null!=t)try{api.deleteMeshEntity(t)}catch(t){}dr.marks=[];for(const t of dr.hpShown)try{api.setClientOption(t,"middleTextTop","")}catch(t){}dr.hpShown.clear(),dr.dead=!0;const t=dragons.indexOf(dr);t>=0&&dragons.splice(t,1),dr.slot&&(dr.slot.inst=null)}function steer(t,r,e){const o=dr.pos,a=t[0]-o[0],n=t[1]-o[1],d=t[2]-o[2],s=Math.hypot(a,n,d),i=Math.min(r*(dr.rage?1.35:1),s);s>.01&&(dr.pos=[o[0]+a/s*i,o[1]+n/s*i,o[2]+d/s*i]);const l=Math.atan2(a,d);return Math.hypot(a,d)>.3&&(dr.yaw=turnTo(dr.yaw,l,e||.08)),dr.pitch+=.1*((s>.01?Math.max(-.6,Math.min(.5,.6*Math.atan2(n,Math.hypot(a,d)))):0)-dr.pitch),s}function turnTo(t,r,e){let o=r-t;for(;o>Math.PI;)o-=2*Math.PI;for(;o<-Math.PI;)o+=2*Math.PI;return t+Math.max(-e,Math.min(e,o))}function lookAt(t){const r=dr.headPos||dr.pos,e=t[0]-r[0],o=t[1]+1-r[1],a=t[2]-r[2];dr.lookYaw=turnTo(dr.lookYaw,Math.atan2(e,a),.12);const n=Math.atan2(o,Math.hypot(e,a));dr.lookPitch+=.2*(Math.max(-.65,Math.min(.5,n))-dr.lookPitch);const d=turnTo(dr.yaw,dr.lookYaw,99)-dr.yaw;Math.abs(d)>.9&&(dr.lookYaw=dr.yaw+.9*Math.sign(d))}function lookAhead(){dr.lookYaw=turnTo(dr.lookYaw,dr.yaw,.1),dr.lookPitch+=.1*(-.1-dr.lookPitch)}function pickTarget(){const t=inArena();return t.length?t[Math.floor(Math.random()*t.length)][0]:null}function nextAttack(){if(restDue())return"rest";const t=dr.target&&posOf(dr.target),r=t&&distXZ(t,dr.pos)<12,e=D.attacks,o=[["breath",e.breath],["dive",e.dive],["fireballs",e.fireballs],["roar",e.roar],["spin",e.spin?r?e.spin+2:e.spin:0],["land",e.land?dr.rage?e.land+1:e.land:0],...moveWeights()];let a=0;for(const t of o)t[0]!==dr.last&&(a+=t[1]);if(a<=0)return"breath";let n=Math.random()*a;for(const t of o)if(t[0]!==dr.last&&(n-=t[1],n<0))return t[0];return"breath"}function setState(t){"land"===dr.state&&"land"!==t&&(dr.grounded=!1,dr.landPhase=null),dr.state=t,dr.t=0,dr.mv=null,dr.rest=null}function fireCone(t){const r=dr.mouth,e=dr.headDir;if(!r||!e)return;try{api.playParticleEffect({texture:"generic_2",pos1:[r[0]-.3,r[1]-.3,r[2]-.3],pos2:[r[0]+.3,r[1]+.3,r[2]+.3],dir1:[e[0]-.25,e[1]-.25,e[2]-.25],dir2:[e[0]+.25,e[1]+.25,e[2]+.25],minLifeTime:.5,maxLifeTime:.9,minEmitPower:12,maxEmitPower:18,minSize:.5,maxSize:1.2,manualEmitCount:30,gravity:[0,2,0],blendMode:1,colorGradients:coneGrad(),velocityGradients:[{timeFraction:0,factor:1,factor2:1},{timeFraction:1,factor:.3,factor2:.5}]})}catch(t){}if(!t)return;const o=t=>{const o=[t[0]-r[0],t[1]-r[1],t[2]-r[2]],a=Math.hypot(o[0],o[1],o[2])||1;return a<16&&(o[0]*e[0]+o[1]*e[1]+o[2]*e[2])/a>Math.cos(.38)};if("ride"!==dr.mode||D.pvp)for(const[a,n]of nearPlayers(r,16))a!==dr.rider&&o([n[0],n[1]+1,n[2]])&&(hurt(a,t,"breath"),push(a,2*e[0],1,2*e[2]),hitFx(a));if("ride"===dr.mode){const r=dr.rider;for(const e of dragons.slice())"boss"===e.mode&&!e.dead&&(o(e.pos)||e.headPos&&o(e.headPos))&&withInst(e,()=>hitBy(r,t))}}function dropFireball(t,r){const e=dr.mouth||dr.pos;let o=null;try{o=api.attemptCreateMeshEntity("Box",{width:.9,height:.9,depth:.9,diffuseColor:DC.fireball,emissiveColor:DC.fireball},"")}catch(t){}const a=r?Math.max(4,Math.round(dist(e,t)/1.6)):"storm"===dr.cfg.variant?18:30;dr.fireballs.push({id:void 0===o?null:o,from:e.slice(),to:t,t:0,dur:a,straight:!!r})}function stepFireballs(){for(let t=dr.fireballs.length-1;t>=0;t--){const r=dr.fireballs[t];r.t++;const e=r.t/r.dur,o=r.from[0]+(r.to[0]-r.from[0])*e,a=r.from[2]+(r.to[2]-r.from[2])*e,n=r.from[1]+(r.to[1]-r.from[1])*e+(r.straight?0:4*Math.sin(e*Math.PI));if(null!==r.id)try{api.setPosition(r.id,o,n,a),api.setEntityRotation(r.id,.3*r.t,.2*r.t,0)}catch(t){}if(!r.straight&&r.t%5==0)try{api.playParticleEffect({texture:"square_particle",pos1:[r.to[0]-1.5,r.to[1]+.1,r.to[2]-1.5],pos2:[r.to[0]+1.5,r.to[1]+.2,r.to[2]+1.5],dir1:[0,1,0],dir2:[0,1.5,0],minLifeTime:.3,maxLifeTime:.5,minEmitPower:1,maxEmitPower:2,minSize:.2,maxSize:.3,manualEmitCount:12,gravity:[0,0,0],blendMode:1,colorGradients:[{timeFraction:0,minColor:[255,40,20,1],maxColor:[255,90,30,1]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1}]})}catch(t){}if(r.t>=r.dur){if(null!==r.id)try{api.deleteMeshEntity(r.id)}catch(t){}fx("orangeFirecrackerLarge",r.to,1.5),sound(r.to,"cannonFire",.8,.8),"storm"===dr.cfg.variant&&lightningFx(r.to);const e="ride"===dr.mode?D.fireballDamage:D.damage.fireball;if("ride"!==dr.mode||D.pvp)for(const[t,o]of nearPlayers(r.to,3.5))t!==dr.rider&&(hurt(t,e),push(t,2*(o[0]-r.to[0]),4,2*(o[2]-r.to[2])),hitFx(t));if("ride"===dr.mode){const t=dr.rider||dr.owner;for(const o of dragons.slice())"boss"===o.mode&&!o.dead&&dist(o.pos,r.to)<4*o.cfg.scale&&withInst(o,()=>hitBy(t,e))}dr.fireballs.splice(t,1)}}}function think(){const t=dr.center,r=t[1];dr.t++,dr.vy=.8*dr.vy+.2*(dr.pos[1]-(void 0===dr.lastY?dr.pos[1]:dr.lastY)),dr.lastY=dr.pos[1],dr.jaw+=.15*("breath"===dr.state&&dr.t>20||"roar"===dr.state?1:0)-.15*dr.jaw,"spin"!==dr.state&&(dr.tailSwing*=.9);const e=dr.target&&posOf(dr.target);if("intro"===dr.state)(steer([t[0],r+D.flyHeight,t[2]-.5*D.arenaRadius],D.speed)<1||dr.t>200)&&(dr.target=pickTarget(),setState("circle")),lookAhead();else if("circle"===dr.state){if(dr.orbit+=dr.rage?.022:.016,steer([t[0]+Math.cos(dr.orbit)*D.arenaRadius,r+D.flyHeight+2*Math.sin(3*dr.orbit),t[2]+Math.sin(dr.orbit)*D.arenaRadius],D.speed),e?lookAt(e):lookAhead(),dr.t>(dr.rage?rnd(40,70):rnd(80,120))&&(dr.target=pickTarget(),dr.target)){const t=nextAttack();dr.last=t,setState(t)}}else if("breath"===dr.state){if(!e)return setState("circle");const t=[dr.pos[0]-e[0],0,dr.pos[2]-e[2]],o=Math.hypot(t[0],t[2])||1;if(steer([e[0]+t[0]/o*9,Math.max(r+5,e[1]+5),e[2]+t[2]/o*9],.8*D.speed,.12),dr.yaw=turnTo(dr.yaw,Math.atan2(e[0]-dr.pos[0],e[2]-dr.pos[2]),.1),dr.rage&&dr.t>25){const t=.7*Math.sin(.08*(dr.t-25));lookAt([e[0]+Math.cos(dr.yaw)*t*8,e[1],e[2]-Math.sin(dr.yaw)*t*8])}else lookAt(e);15===dr.t&&sound(dr.pos,"dogGrowl",1,.4),dr.t>25&&dr.t%2==0&&(fireCone(dr.t%6==0?D.damage.breath:0),dr.t%10==0&&sound(dr.mouth,"fireBurn",1,.8)),dr.t>(dr.rage?95:75)&&setState("circle")}else if("dive"===dr.state)if(dr.diveGoal){const t=steer(dr.diveGoal,3.2*D.speed,.3);if(dr.pitch=-.6,dr.lookPitch=-.6,t<1.5||dr.t>60){const t=dr.diveGoal;fx("stomp",t,3),fx("orangeFirecrackerLarge",t,2),sound(t,"cannonFire",1,.5);for(const[r,e]of nearPlayers(t,7)){const o=1-dist(e,t)/7;hurt(r,D.damage.dive*(.4+.6*o));const a=e[0]-t[0],n=e[2]-t[2],d=Math.hypot(a,n)||1;push(r,a/d*12*o+1,6,n/d*12*o),shake(r,.8,800)}dr.diveGoal=null,setState("recover")}}else{if(!e)return setState("circle");const t=[e[0],r+D.flyHeight+14,e[2]];steer(t,1.2*D.speed,.1),lookAt(e),1===dr.t&&sound(dr.pos,"bearRoar",1,.6),(dr.t>50||Math.abs(dr.pos[1]-t[1])<2)&&(dr.diveGoal=[e[0],Math.max(r+1,e[1]),e[2]],dr.t=0)}else if("recover"===dr.state)steer([dr.pos[0],r+D.flyHeight,dr.pos[2]],.7*D.speed,.05),lookAhead(),dr.t>40&&setState("circle");else if("fireballs"===dr.state){dr.orbit+=.02,steer([t[0]+Math.cos(dr.orbit)*D.arenaRadius*.6,r+D.flyHeight+6,t[2]+Math.sin(dr.orbit)*D.arenaRadius*.6],D.speed);const e=dr.rage?8:14;if(dr.t%e===0&&dr.t<=100){const t=inArena();if(t.length){const r=t[Math.floor(Math.random()*t.length)][1],e=dr.rage?3:2;lookAt(r),dropFireball([r[0]+rnd(-e,e),r[1],r[2]+rnd(-e,e)]),sound(dr.pos,"fireBurn",.8,1.3)}}dr.t>130&&setState("circle")}else if("roar"===dr.state){if(e&&lookAt(e),steer([dr.pos[0],dr.pos[1],dr.pos[2]],0,.05),20===dr.t){sound(dr.pos,"bearRoar",1,.35),sound(dr.pos,"gorillaRoar1",1,.5);for(const[t]of nearPlayers(dr.pos,40))shake(t,.7,1500);for(const[t,r]of nearPlayers(dr.pos,14)){const e=r[0]-dr.pos[0],o=r[2]-dr.pos[2],a=Math.hypot(e,o)||1;hurt(t,D.damage.roar),push(t,e/a*14,7,o/a*14),hitFx(t)}fx("redFirecrackerLarge",dr.headPos||dr.pos,2)}dr.t>50&&setState("circle")}else if("spin"===dr.state){if(!e)return setState("circle");if(dr.t<40)steer([e[0]+3,Math.max(r+2.5,e[1]+2),e[2]+3],1.3*D.speed,.12),lookAt(e);else if(dr.t<70){const t=(dr.t-40)/30;if(dr.yaw+=2*Math.PI/30,dr.tailSwing=1*Math.sin(t*Math.PI),dr.t%3==0&&dr.tailEnd)for(const[t,r]of nearPlayers(dr.pos,4.5*S+2)){if(r[1]>dr.pos[1]+3)continue;const e=r[0]-dr.pos[0],o=r[2]-dr.pos[2],a=Math.hypot(e,o)||1;dr.spinHit||(dr.spinHit=new Set),dr.spinHit.has(t)||(dr.spinHit.add(t),hurt(t,D.damage.spin),push(t,e/a*15,5,o/a*15))}41===dr.t&&sound(dr.pos,"dogGrowl",1,.5)}else dr.spinHit=null,setState("recover")}else if("land"===dr.state){dr.landPhase||(dr.landPhase="rise",dr.landGround=e?e[1]:r);const t=dr.landGround,o=t+1.23*S;if("rise"===dr.landPhase){if(!e)return dr.landPhase=null,setState("circle");if(steer([e[0],t+D.flyHeight+10,e[2]],1.2*D.speed,.1),lookAt(e),1===dr.t&&sound(dr.pos,"bearRoar",1,.5),dr.t>45){const t=dr.pos[0]-e[0],r=dr.pos[2]-e[2],a=Math.hypot(t,r)||1;dr.landAt=[e[0]+t/a*9,o,e[2]+r/a*9],dr.landPhase="slam",dr.t=0}}else if("slam"===dr.landPhase){const r=dr.landAt,e=steer(r,2.6*D.speed,.2);if(dr.pitch=-.35,dr.lookPitch=-.4,dr.t%3==0&&fx("orangeFirecrackerSmall",[dr.pos[0],dr.pos[1]+1,dr.pos[2]],1),e<.8||dr.t>50){dr.pos=r.slice(),dr.pitch=0,dr.grounded=!0;const e=[r[0],t,r[2]];fx("stomp",e,4);for(let r=0;r<8;r++)fx(r%2?"orangeFirecrackerLarge":"redFirecrackerLarge",[e[0]+5*Math.cos(.785*r),t+.5,e[2]+5*Math.sin(.785*r)],1.5);try{api.playParticleEffect({texture:"square_particle",pos1:[e[0]-1,t+.2,e[2]-1],pos2:[e[0]+1,t+.6,e[2]+1],dir1:[-1,.1,-1],dir2:[1,.4,1],minLifeTime:.6,maxLifeTime:1.2,minEmitPower:14,maxEmitPower:20,minSize:.4,maxSize:.9,manualEmitCount:120,gravity:[0,-2,0],blendMode:1,colorGradients:[{timeFraction:0,minColor:[160,140,120,1],maxColor:[255,140,60,1]},{timeFraction:1,minColor:[80,70,60,0],maxColor:[120,60,30,0]}],velocityGradients:[{timeFraction:0,factor:1,factor2:1},{timeFraction:1,factor:.1,factor2:.2}]})}catch(t){}sound(e,"cannonFire",1,.35),sound(e,"bearRoar",1,.4);for(const[t]of nearPlayers(e,45))shake(t,1,1500);for(const[t,r]of nearPlayers(e,9)){const o=1-Math.min(1,distXZ(r,e)/9);hurt(t,D.damage.land*(.3+.7*o));const a=r[0]-e[0],n=r[2]-e[2],d=Math.hypot(a,n)||1;push(t,a/d*18*o+a/d*4,9*o+3,n/d*18*o+n/d*4)}dr.landPhase="walk",dr.t=0,dr.step=0}}else if("walk"===dr.landPhase){const r=e?[e[0],o,e[2]]:dr.pos,a=r[0]-dr.pos[0],n=r[2]-dr.pos[2],d=Math.hypot(a,n);dr.yaw=turnTo(dr.yaw,Math.atan2(a,n),.035);const s=d>5?.11*(dr.rage?1.3:1):0;if(s&&(dr.pos=[dr.pos[0]+Math.sin(dr.yaw)*s,o,dr.pos[2]+Math.cos(dr.yaw)*s],dr.step+=.16*(dr.rage?1.3:1)),dr.pos[1]=o-.05*Math.abs(Math.sin(dr.step))*S,dr.pitch+=.2*(0-dr.pitch),e&&lookAt(e),s&&Math.floor(dr.step/Math.PI)!==dr.lastStep){dr.lastStep=Math.floor(dr.step/Math.PI),sound(dr.pos,"stone",1,.5);for(const[r,e]of nearPlayers([dr.pos[0],t,dr.pos[2]],14))shake(r,.25,250),distXZ(e,dr.pos)<2.5*S&&(hurt(r,D.damage.stomp),push(r,3*(e[0]-dr.pos[0]),4,3*(e[2]-dr.pos[2])));fx("stomp",[dr.pos[0],t,dr.pos[2]],1)}dr.t>15&&dr.t%2==0&&(fireCone(dr.t%6==0?D.damage.breath:0),dr.t%10==0&&sound(dr.mouth,"fireBurn",1,.7)),dr.t>(dr.rage?150:115)&&(dr.landPhase="takeoff",dr.t=0,dr.grounded=!1,sound(dr.pos,"bearRoar",1,.55))}else dr.pos=[dr.pos[0],dr.pos[1]+.35,dr.pos[2]],dr.pitch+=.1*(.4-dr.pitch),dr.t%6==0&&fx("stomp",[dr.pos[0],t,dr.pos[2]],2),dr.t>40&&(dr.landPhase=null,setState("circle"))}else if("rest"===dr.state)restSafe(e);else if(isMove(dr.state))safeMove(e);else"dying"===dr.state&&(dr.pos=[dr.pos[0],dr.pos[1]-.12,dr.pos[2]],dr.yaw+=.08,dr.pitch=Math.min(.6,dr.pitch+.01),dr.t%6==0&&fx(dr.t%12?"orangeFirecrackerSmall":"redFirecrackerSmall",[dr.pos[0]+rnd(-2,2),dr.pos[1]+rnd(-1,2),dr.pos[2]+rnd(-2,2)],1),(dr.t>100||dr.pos[1]<r+1)&&finishDeath())}function hitBy(t,r,e){if(!dr||"boss"!==dr.mode||"dying"===dr.state||"intro"===dr.state)return;let o;if(r)o=Math.round(r);else{const r=now();if(r-(lastHit.get(t)||0)<D.hitCooldownMs)return;lastHit.set(t,r);let e="";try{const r=api.getHeldItem(t);e=r?r.name:""}catch(t){}o=3,/Sword/.test(e)?o=8:/Axe/.test(e)?o=7:/Pickaxe|Spade|Hoe/.test(e)&&(o=4),/Diamond|Moonstone/.test(e)?o*=1.6:/Gold|Iron/.test(e)&&(o*=1.25),o=Math.round(o*(.85+.3*Math.random()))}if("rest"===dr.state&&(o=Math.round(1.3*o)),dr.hp-=o,dr.dmgBy.set(t,(dr.dmgBy.get(t)||0)+o),fx("redFirecrackerSmall",dr.headPos&&Math.random()<.3?dr.headPos:dr.pos,1),Math.random()<.3&&sound(dr.pos,"wraithHurt",.7,.5),!r||e)try{api.sendFlyingMiddleMessage(t,["-"+o],150)}catch(t){}if(!dr.rage&&dr.hp<=dr.maxHp/2){dr.rage=!0;for(const t of dr.parts.eyes)if(null!==t)try{api.updateMeshEntity(t.id,"Box",{width:.08*S,height:.12*S,depth:.22*S,diffuseColor:DC.eyeRage,emissiveColor:DC.eyeRage})}catch(t){}for(const[t]of inArena())say(t,D.name+"second form","#ff2222"),shake(t,.6,1200);sound(dr.pos,"bearRoar",1,.3),setState("roar")}if(dr.hp<=0){dr.hp=0,dr.grounded=!1,setState("dying");for(const[t]of inArena())say(t,D.name+" goes the dragon!","#ffaa33")}}function finishDeath(){const t=dr.pos;dropLoot(t);for(let r=0;r<6;r++)fx(r%2?"orangeFirecrackerLarge":"redFirecrackerLarge",[t[0]+rnd(-4,4),t[1]+rnd(0,4),t[2]+rnd(-4,4)],2);sound(t,"cannonFire",1,.4);let r=0;for(const t of dr.dmgBy.values())r+=t;for(const[t,r]of dr.dmgBy)try{api.queueMiddleTextUpper(t,[{str:"Dragon Slain!",style:{color:"#ffd700",fontWeight:"bold"}}],3e3)}catch(t){}const e=dr.slot;removeBody(),skelSpawn(t),e&&(e.respawnAt=now()+6e4*D.respawnMinutes)}function rayHits(t){if(!dr)return!1;let r;try{r=api.getPlayerFacingInfo(t)}catch(t){return!1}if(!r||!r.camPos||!r.dir)return!1;const e=r.camPos,o=Math.hypot(r.dir[0],r.dir[1],r.dir[2])||1,a=[r.dir[0]/o,r.dir[1]/o,r.dir[2]/o];return segHits(e,[e[0]+a[0]*D.reach,e[1]+a[1]*D.reach,e[2]+a[2]*D.reach],0)}function bodySpheres(){const t=basis(dr.yaw,dr.pitch);return[[dr.pos,.9*S],[dr.headPos,.8*S],[at(dr.pos,t,0,0,1.1*S),.85*S],[at(dr.pos,t,0,0,-1.05*S),.75*S],[at(dr.pos,t,0,.7*S,2.3*S),.55*S],[at(dr.pos,t,0,0,-2.6*S),.5*S],[dr.tailEnd,.45*S],[at(dr.pos,t,2.2*S,.3*S,0),.9*S],[at(dr.pos,t,-2.2*S,.3*S,0),.9*S]]}function segHits(t,r,e){const o=[r[0]-t[0],r[1]-t[1],r[2]-t[2]],a=Math.hypot(o[0],o[1],o[2]);for(const[r,n]of bodySpheres()){if(!r)continue;const d=n+(e||0);let s=0;a>1e-6&&(s=Math.max(0,Math.min(a,((r[0]-t[0])*o[0]+(r[1]-t[1])*o[1]+(r[2]-t[2])*o[2])/a)));const i=a>1e-6?s/a:0,l=t[0]+o[0]*i-r[0],c=t[1]+o[1]*i-r[1],h=t[2]+o[2]*i-r[2];if(l*l+c*c+h*h<=d*d)return!0}return!1}function showHp(){const t=new Set;if(dr){const r=Math.max(0,dr.hp/dr.maxHp),e=20,o=Math.round(r*e),a=[{str:D.name+(dr.rage?"🔥":" "),style:{color:dr.rage?"#ff3333":"#ff9944",fontWeight:"bold"}},{str:"█".repeat(o),style:{color:"#ff3333"}},{str:"█".repeat(e-o),style:{color:"#442222"}},{str:" "+Math.ceil(dr.hp)+"/"+dr.maxHp,style:{color:"#ffffff"}}];for(const[r]of inArena()){t.add(r);try{api.setClientOption(r,"middleTextTop",a)}catch(t){}}}for(const r of dr.hpShown)if(!t.has(r))try{api.setClientOption(r,"middleTextTop","")}catch(t){}dr.hpShown.clear();for(const r of t)dr.hpShown.add(r)}const solid=(t,r,e)=>{try{return!!api.getBlockSolidity(Math.floor(t),Math.floor(r),Math.floor(e))}catch(t){return!1}};function groundBelow(t,r,e,o){for(let a=0;a<=o;a++)if(solid(t,r-a,e))return Math.floor(r-a)+1;return null}
function rideSpawn(t,vr){if(riding.has(t))return riding.get(t);for(const r of dragons)if("ride"===r.mode&&r.owner===t)return mount(t,r),r;const r=posOf(t);if(!r)return null;let e=0,o=1;try{const r=api.getPlayerFacingInfo(t),a=Math.hypot(r.dir[0],r.dir[2]);a>.01&&(e=r.dir[0]/a,o=r.dir[2]/a)}catch(t){}const a=rideCfg(vr),n=r[0]+5*e,d=r[2]+5*o,s=groundBelow(n,r[1]+2,d,6),i=[n,(null===s?r[1]:s)+1.23*a.scale,d],l=createDragon(a,"ride",r.slice(),i,{owner:t,rider:null,spd:0,vyb:0,grounded:null!==s,step:0,idleSince:now(),yaw:Math.atan2(e,o)});return l?(l.prevYaw=l.yaw,fx("orangeFirecrackerLarge",i,2),sound(i,"bearRoar",1,.8),mount(t,l),l):(say(t,"Failed to create mesh (maximum limit exceeded?)","#ff8888"),null)}function mount(t,r){if(!r.rider&&!riding.has(t)){r.rider=t,riding.set(t,r);try{api.setPlayerPose(t,"riding")}catch(t){}say(t,"free"===DRAGON_RIDE.control?"Mount! Movement keys: Move in that direction (gains speed the longer you move) / Look up to ascend, look down to descend / Right-click on the ground: Take off / Sneak: Descend (keep sneaking on the ground to dismount) / Left-click: Breath / Right-click in mid-air: Fireball":"Mount! Forward key: Move forward (gains speed the longer you hold it) / Back key: Brake / Left/Right keys: Strafe / Right-click on the ground: Take off / Sneak: Brake and descend (keep sneaking on the ground to dismount) / Left-click: Breath / Right-click in mid-air: Fireball","#88ddff")}}function dismount(t,r){const e=riding.get(t);riding.delete(t),e&&(e.optsOn&&freeOptsOff(t),e.optsOn=!1,e.free=null,e.seatSet=null,e.tpPrev=null,e.lastPos=null,e.thr=0,e.tpFrom=null,e.carryGiven=null,e.rider=null,e.breathing=!1,e.idleSince=now(),e.crouchT=0);try{api.setPlayerPose(t,"standing")}catch(t){}try{api.preventFallDamageNextGrounding(t)}catch(t){}try{api.setClientOption(t,"middleTextLower","")}catch(t){}if(e&&!r){const r=basis(e.yaw,0),o=at(e.pos,r,1.8*e.cfg.scale,0,0);try{api.setPosition(t,o[0],o[1],o[2])}catch(t){}say(t,"Dismounted from the dragon. Right-click to ride again (Despawns in "+e.cfg.despawnSeconds+" seconds)","#88ddff")}}function rideThink(){const t=D;dr.t++,dr.jaw+=.2*((dr.breathing?1:0)-dr.jaw),dr.tailSwing*=.9;const r=dr.rider;if(!r){if(dr.spd=0,!dr.grounded){const t=groundBelow(dr.pos[0],dr.pos[1]-1.23*S,dr.pos[2],1);null!==t?(dr.pos[1]=t+1.23*S,dr.grounded=!0):dr.pos[1]-=.2}return dr.pitch*=.9,void(now()-dr.idleSince>1e3*t.despawnSeconds&&(fx("orangeFirecrackerLarge",dr.pos,2),removeBody()))}const e=posOf(r);if(!e)return void dismount(r,!0);let o=null;try{o=api.getPlayerFacingInfo(r)}catch(t){}const a=o&&Math.hypot(o.dir[0],o.dir[1],o.dir[2])||1,n=o?[o.dir[0]/a,o.dir[1]/a,o.dir[2]/a]:basis(dr.yaw,0).f,d=Math.atan2(n[0],n[2]),s=Math.asin(Math.max(-1,Math.min(1,n[1])));let i=!1;try{i=!!api.isPlayerCrouching(r)}catch(t){}const l="tp"===t.control,c="vel"===t.control;let h=0;if(c){let e=null;try{e=api.getVelocity(r)}catch(t){}if(Array.isArray(e)&&Number.isFinite(e[0])&&Number.isFinite(e[2])){const r=Math.hypot(e[0],e[2]);if(dr.inSpd=r,r>t.velThreshold){const t=(e[0]*Math.sin(d)+e[2]*Math.cos(d))/r,o=(e[0]*Math.cos(d)-e[2]*Math.sin(d))/r;dr.inDir=[e[0]/r,e[2]/r],dr.inHold=2,dr.inF=t,dr.inS=o}Number.isFinite(e[1])&&e[1]>t.velJump&&(dr.jumpReq=!0)}(dr.inHold||0)>0?(dr.inHold--,dr.inF>.4&&(dr.fwdHold=1),dr.inF<-.4&&(dr.backHold=1),dr.sideV=Math.abs(dr.inS)>.4?Math.sign(dr.inS):0):dr.sideV=0}else if(l){if(dr.tpPrev&&!dr.tpJust){const t=dr.carry||[0,0,0],r=e[0]-dr.tpPrev[0]-t[0],o=e[2]-dr.tpPrev[2]-t[2];Math.hypot(r,o)<1.5&&(h=r*Math.sin(d)+o*Math.cos(d))}dr.tpJust=!1,dr.tpPrev=e.slice(),h>t.tpThreshold&&(dr.fwdHold=t.tpEvery+3)}else if(dr.seatSet){const t=e[0]-dr.seatSet[0],r=e[2]-dr.seatSet[2];h=t*Math.sin(d)+r*Math.cos(d),h>.004&&(dr.fwdHold=1)}const p=(dr.fwdHold||0)>0;p&&dr.fwdHold--;const u=(dr.backHold||0)>0;u&&dr.backHold--;const f=!!dr.sideV;dr.fwdSeen=p,dr.thr=dr.thr||0,p?dr.thr=Math.min(1,Math.max(dr.thr,t.startThrottle)+t.throttleUp):dr.grounded&&(dr.thr=Math.max(0,dr.thr-.1)),(i||u)&&(dr.thr=Math.max(0,dr.thr-.04));const m=dr.thr;if(dr.level=m,"free"===t.control){if(rideFree(r,e,d,s,i,m),!dr.rider)return;if(rideCommon(d,s),t.showControls&&dr.t%4==0){const t=dr.free||{},e=(dr.grounded?"Ground":"Air")+"  Speed "+(t.hs||0).toFixed(1)+"/s  Pitch "+Math.round(57.3*s)+"°  Move Key "+(t.moving?"○":"-")+"  Vert "+(t.vySent||0)+(i?"  Sneak":"")+(dr.grounded?"  R-Click to Fly":"");try{api.setClientOption(r,"middleTextLower",e)}catch(t){}}return}let g=m*t.maxSpeed;i&&(g=0),dr.spd+=Math.max(-.05,Math.min(.03,g-dr.spd)),dr.yaw=turnTo(dr.yaw,d,dr.grounded?.06:t.turnRate);const y=dr.jumpReq;if(dr.jumpReq=!1,dr.grounded){const e=p||u||f,o=(e?1:0)*t.walkSpeed*(i?0:1);e&&(dr.walkDir=c&&dr.inDir?dr.inDir:[Math.sin(dr.yaw),Math.cos(dr.yaw)]);const a=dr.walkDir||[Math.sin(dr.yaw),Math.cos(dr.yaw)];dr.walk=(dr.walk||0)+Math.max(-.05,Math.min(.03,o-(dr.walk||0)));const n=dr.walk;dr.spd=Math.min(dr.spd,.3);const d=p&&dr.walk>.05&&s>.6||dr.takeoffReq;if(dr.takeoffReq=!1,n){const t=dr.pos[0]+a[0]*n,r=dr.pos[2]+a[1]*n,e=dr.pos[1]-1.23*S,o=groundBelow(t,e+1.5,r,3);null!==o&&o-e<=1.05&&!solid(t+1.5*a[0]*S,o+1.2*S,r+1.5*a[1]*S)?(dr.pos=[t,o+1.23*S-.05*Math.abs(Math.sin(dr.step))*S,r],dr.step+=1.2*n):null===o&&(dr.pos=[t,dr.pos[1],r],dr.grounded=!1)}if(dr.pitch+=.2*(0-dr.pitch),(y||d)&&(dr.grounded=!1,dr.vyb=.75,dr.climbT=25,dr.spd=Math.max(dr.spd,.3),dr.walk=0,fx("stomp",[dr.pos[0],dr.pos[1]-1.23*S,dr.pos[2]],2),sound(dr.pos,"bearRoar",.8,.9)),i){if(dr.crouchT=(dr.crouchT||0)+1,dr.crouchT>20)return void dismount(r)}else dr.crouchT=0}else{dr.crouchT=0,y&&(dr.vyb=Math.min(.9,dr.vyb+.45),sound(dr.pos,"wood",.4,.5)),dr.climbT>0&&(dr.climbT--,dr.vyb=Math.max(dr.vyb,.25));const r=i?-.5:Math.max(-.75,Math.min(.7,s));dr.pitch+=.12*(.85*r-dr.pitch);const e=basis(dr.yaw,r).f,o=dr.spd<.05?.02*Math.sin(.15*dr.t):0,a=basis(dr.yaw,0).r,n=(dr.sideV||0)*t.strafeSpeed;let d=[dr.pos[0]+e[0]*dr.spd+a[0]*n,dr.pos[1]+e[1]*dr.spd+dr.vyb+o-(i?.15:0),dr.pos[2]+e[2]*dr.spd+a[2]*n];dr.vyb*=.88,(solid(d[0]+1.5*e[0]*S,d[1],d[2]+1.5*e[2]*S)||solid(d[0],d[1],d[2]))&&(d=[dr.pos[0],dr.pos[1]+Math.max(0,dr.vyb),dr.pos[2]],dr.spd*=.3);const l=d[1]-1.23*S;if(d[1]<=dr.pos[1]&&solid(d[0],l-.05,d[2])){const t=Math.floor(l-.05)+1;d[1]=t+1.23*S,dr.grounded=!0,dr.spd=Math.min(dr.spd,.1),dr.vyb=0,fx("stomp",[d[0],t,d[2]],2),sound(d,"stone",1,.5)}dr.pos=d}rideCommon(d,s);const M=basis(dr.yaw,dr.pitch),b=at(dr.pos,M,0,.72*S,.3*S),w=dr.lastPos||dr.pos,k=[dr.pos[0]-w[0],dr.pos[1]-w[1],dr.pos[2]-w[2]];if(dr.lastPos=dr.pos.slice(),l){if(dr.optsOn||(freeOptsOn(r),dr.optsOn=!0,dr.seatSet=null),dr.tpN=(dr.tpN||0)+1,dr.tpN>=t.tpEvery||!dr.seatSet){const t=dr.carryGiven,o=dr.tpN;if(dr.tpFrom&&t&&o>0){const r=Math.hypot(t[0],t[1],t[2]);if(r>.05){const a=((e[0]-dr.tpFrom[0])*t[0]+(e[1]-dr.tpFrom[1])*t[1]+(e[2]-dr.tpFrom[2])*t[2])/r,n=Math.max(0,Math.min(1,a/(r*o)));dr.honor=.7*(void 0===dr.honor?1:dr.honor)+.3*n}}dr.tpN=0;try{api.setPosition(r,b[0],b[1],b[2])}catch(t){}try{api.setVelocity(r,20*k[0],20*k[1],20*k[2])}catch(t){}dr.tpJust=!0,dr.tpFrom=b,dr.carryGiven=k}const o=void 0===dr.honor?1:dr.honor,a=dr.carryGiven||[0,0,0];dr.carry=[a[0]*o,a[1]*o,a[2]*o]}else{try{api.setPosition(r,b[0],b[1],b[2])}catch(t){}try{api.setVelocity(r,0,0,0)}catch(t){}}if(dr.seatSet=b,t.showControls&&dr.t%4==0){const t=(dr.grounded?"Ground":"Air")+"  Speed "+(20*(dr.grounded?dr.walk:dr.spd)).toFixed(1)+"/s  Pitch "+Math.round(57.3*s)+"°  Key "+(p?"F":"")+(u?"B":"")+(dr.sideV?dr.sideV>0?"R":"L":"")+(p||u||dr.sideV?"":"-")+(c?" ("+(dr.inSpd||0).toFixed(1)+")":"")+(i?"  Sneak":"")+(dr.grounded?"  R-Click to Fly":"");try{api.setClientOption(r,"middleTextLower",t)}catch(t){}}}function rideCommon(t,r){const e=D;dr.lookYaw=turnTo(dr.lookYaw,t,.2);const o=turnTo(dr.yaw,dr.lookYaw,99)-dr.yaw;Math.abs(o)>.9&&(dr.lookYaw=dr.yaw+.9*Math.sign(o)),dr.lookPitch+=.25*(Math.max(-.65,Math.min(.5,r))-dr.lookPitch),dr.breathing&&(dr.breathT=(dr.breathT||0)+1,dr.breathT>e.breathMaxTicks?dr.breathing=!1:dr.breathT%2==0&&(fireCone(dr.breathT%6==0?e.breathDamage:0),dr.breathT%10==0&&sound(dr.mouth||dr.pos,"fireBurn",.9,.9)))}const FREE_OPTS=["gravityMultiplier","fallDamage","speedMultiplier"];function freeOptsOn(t){const r={gravityMultiplier:0,fallDamage:!1},e=DRAGON_RIDE.freeClientOptions||{};for(const t in e)r[t]=e[t];try{api.setClientOptions(t,r)}catch(e){for(const e in r)try{api.setClientOption(t,e,r[e])}catch(t){}}}function freeOptsOff(t){const r=FREE_OPTS.concat(Object.keys(DRAGON_RIDE.freeClientOptions||{}));for(const e of r)try{api.setClientOptionToDefault(t,e)}catch(t){}}function rideFree(t,r,e,o,a,n){const d=D,s=1.23*S,i=.72*S,l=.3*S;if(!dr.free){const r=at(dr.pos,basis(dr.yaw,0),0,i,l);try{api.setPosition(t,r[0],r[1],r[2])}catch(t){}try{api.setVelocity(t,0,0,0)}catch(t){}return freeOptsOn(t),dr.optsOn=!0,void(dr.free={prev:r,vySent:0,since:0,mult:-1,boost:0,jumpSeen:0,hs:0,moving:!1})}const c=dr.free,h=!c.prev||r[0]!==c.prev[0]||r[1]!==c.prev[1]||r[2]!==c.prev[2];c.prev=r.slice(),c.stale=h?0:(c.stale||0)+1,(!c.est||Math.hypot(r[0]-c.est[0],r[1]-c.est[1],r[2]-c.est[2])>12)&&(c.est=r.slice(),c.ev=[0,0,0]);for(let t=0;t<3;t++){const e=c.est[t]+.05*c.ev[t];if(h||c.stale>6){const o=r[t]-e;c.est[t]=e+d.smoothA*o,c.ev[t]+=d.smoothB*o/.05}else c.est[t]=e}if(c.stale>6)for(let t=0;t<3;t++)c.ev[t]*=.5;const p=c.ev.slice(),u=Math.hypot(p[0],p[2]);c.hs=u,c.moving=u>.8,c.moving?dr.thr=Math.min(1,Math.max(dr.thr||0,d.startThrottle)+d.throttleUp):dr.thr=Math.max(0,(dr.thr||0)-.05);const f=Math.round(10*(1+dr.thr*d.freeBoost))/10;if(f!==c.mult){c.mult=f;try{api.setClientOption(t,"speedMultiplier",f)}catch(t){}}const m=dr.jumpReq||dr.takeoffReq;dr.jumpReq=!1,dr.takeoffReq=!1,m?c.jumpSeen=15:c.jumpSeen>0&&c.jumpSeen--;let g=p[1],y=null;try{const r=api.getVelocity(t);Array.isArray(r)&&Number.isFinite(r[0])&&Number.isFinite(r[1])&&Number.isFinite(r[2])&&(y=r,0===r[1]&&0!==p[1]||(g=r[1]))}catch(t){}let M=0;const b=groundBelow(r[0],r[1]+.2,r[2],Math.ceil(s+i)+2),w=null===b?null:b+s+i;if(dr.grounded){if(null===w)dr.grounded=!1;else{const t=w-r[1];M=Math.abs(t)<.3?0:Math.max(-4,Math.min(4,2*t))}if((m||c.moving&&o>.6)&&(dr.grounded=!1,c.boost=22,c.boostAge=0,c.holdY=null,fx("stomp",[dr.pos[0],dr.pos[1]-s,dr.pos[2]],2),sound(dr.pos,"bearRoar",.8,.9)),a){if(dr.crouchT=(dr.crouchT||0)+1,dr.crouchT>20)return void dismount(t)}else dr.crouchT=0}if(!dr.grounded){if(dr.crouchT=0,m&&(c.boost=Math.max(c.boost,10),c.boostAge=0),c.moving)M=u*Math.tan(Math.max(-.9,Math.min(.9,o))),c.holdY=null;else if(!a&&c.boost<=0){(null===c.holdY||void 0===c.holdY)&&Math.abs(g)<1&&(c.holdY=r[1]);const t=null===c.holdY||void 0===c.holdY?0:c.holdY-r[1];M=Math.abs(t)<.4?0:Math.max(-2,Math.min(2,t))}else c.holdY=null;c.boost>0&&(c.boostAge=(c.boostAge||0)+1,(g>2||c.boostAge>80)&&c.boost--,M=Math.max(M,d.climbSpeed)),a&&(M=-d.climbSpeed),M=Math.max(1.5*-d.climbSpeed,Math.min(1.5*d.climbSpeed,M)),null!==w&&M<0&&(M=Math.max(M,2*-(r[1]-w)-.3)),null!==w&&M<=.5&&r[1]-w<.3&&c.boost<=0&&(dr.grounded=!0,fx("stomp",[r[0],b,r[2]],2),sound(r,"stone",1,.5))}const k=g;dr.vyDbg=k;const x=Math.round(2*M)/2;if(c.since=(c.since||0)+1,x!==c.vySent||0===x&&Math.abs(k)>1.5&&c.since>10){let r=null;try{r=api.getVelocity(t)}catch(t){}const e=Array.isArray(r)&&Number.isFinite(r[0])?r[0]:p[0],o=Array.isArray(r)&&Number.isFinite(r[2])?r[2]:p[2];try{api.setVelocity(t,e,x,o)}catch(t){}c.vySent=x,c.since=0}dr.yaw=turnTo(dr.yaw,e,dr.grounded?.15:1.5*d.turnRate);const v=dr.grounded?0:Math.max(-.6,Math.min(.6,.8*Math.atan2(p[1],Math.max(u,2))));dr.pitch+=.15*(v-dr.pitch);const P=at([0,0,0],basis(dr.yaw,dr.pitch),0,i,l),A=d.freeLead||0;dr.pos=[c.est[0]-P[0]+c.ev[0]*A,c.est[1]-P[1],c.est[2]-P[2]+c.ev[2]*A],dr.spd=u/20,dr.vyb=Math.max(0,M/20),dr.grounded?(dr.walk=u/20,dr.step+=1.2*Math.min(u/20,.4)):dr.walk=0}function rideFireball(t){const r=riding.get(t);if(!r)return;if(r.grounded)return void(r.takeoffReq=!0);const e=now();e-(r.lastFb||0)<r.cfg.fireballCooldownMs||(r.lastFb=e,withInst(r,()=>{let r=null;try{r=api.getPlayerFacingInfo(t)}catch(t){}if(!r)return;const e=Math.hypot(r.dir[0],r.dir[1],r.dir[2])||1,o=[r.dir[0]/e,r.dir[1]/e,r.dir[2]/e],a=dr.mouth||dr.pos;let n=[a[0]+50*o[0],a[1]+50*o[1],a[2]+50*o[2]];for(let t=2;t<=50;t++){const r=[a[0]+o[0]*t,a[1]+o[1]*t,a[2]+o[2]*t];if(solid(r[0],r[1],r[2])){n=r;break}}dr.jaw=1,dropFireball(n,!0),sound(a,"fireBurn",1,1.2)}))}function summon(t){const r=(t=t||{}).pos;if(!r)return null;const e={};for(const r in t)"pos"!==r&&(e[r]=t[r]);const o=spawnBoss(cfgFor(e),r,null);return o?o.id:null}function readRequests(){let t=null;try{t=api.getLobbyDbValue("dragonRequests")}catch(t){}if(!t||"[]"===t)return;try{api.setLobbyDbValue("dragonRequests","[]")}catch(t){}let r=[];try{r=JSON.parse(t)}catch(t){}for(const t of r)t&&t.by&&("delchef"===t.type?chefDeleteRequest(t.by,t.pos,t.all):"forge"===t.type?forgeRequest(t.by,t.pos):"resetpet"===t.type?petResetRequest(t.by):"wand"===t.type?petWandRequest(t.by):"incubate"===t.type?incubateRequest(t.by):"chef"===t.type?chefRequest(t.by,t.pos):"ride"===t.type?rideSpawn(t.by,t.variant):"spawn"===t.type&&(bossAlive()?say(t.by,"A dragon is already on the map. Defeat it before summoning another.","#ffaa55"):null===summon(Object.assign({},t.opts||{},{pos:t.pos}))&&say(t.by,"Failed to create mesh (maximum limit exceeded?)","#ff8888")))}const arenaSlots=DRAGON_ARENAS.map(t=>({cfg:cfgFor(t),center:t.center,respawnAt:0,inst:null})),autoSlot={auto:!0,respawnAt:0,inst:null};let autoNext=null;function autoTick(){const t=DRAGON_AUTO;if(!t.enabled)return;if(null===autoNext&&(autoNext=now()+6e4*t.firstMinutes),autoSlot.inst&&!autoSlot.inst.dead)return;if(autoSlot.inst=null,now()<autoNext)return;const r=players().filter(r=>{const e=posOf(r);return e&&!riding.has(r)&&!(t.noSpawnNear||[]).some(t=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2])<=t[3])});if(players().length<t.minPlayers||!r.length)return void(autoNext=now()+6e4);const e=r[Math.floor(Math.random()*r.length)],o=posOf(e),a=Math.random()*Math.PI*2,n=Math.random()*(t.spread||0),d=o[0]+Math.cos(a)*n,s=o[2]+Math.sin(a)*n,i=groundBelow(d,o[1]+20,s,60),l=[d,null===i?o[1]:i,s],c=spawnBoss(cfgFor(t.settings||{}),l,autoSlot);if(autoNext=now()+6e4*t.everyMinutes,c){if(autoSlot.inst=c,t.announce){let t="Someone";try{t=api.getEntityName(e)||t}catch(t){}for(const r of players())say(r,"⚠ "+c.cfg.name+" flew in near "+t+" ("+Math.round(l[0])+", "+Math.round(l[1])+", "+Math.round(l[2])+")!","#ff5533")}}else autoNext=now()+6e4}function tick(){if(tickNo++,petTickSafe(),tickNo%10==5&&chillTick(),tickNo%20==0&&readRequests(),tickNo%40==20&&autoTick(),bossAlive()&&ammoTick(),(shots.size||gunQueue.length)&&rangedTick(),tickNo%40==0)for(const t of arenaSlots){if(t.inst||now()<t.respawnAt)continue;const r=t.center;let e=!1;for(const o of players()){const a=posOf(o);if(a&&Math.hypot(a[0]-r[0],a[1]-r[1],a[2]-r[2])<=t.cfg.activateRadius){e=!0;break}}e&&(t.inst=spawnBoss(t.cfg,r,t),t.inst||(t.respawnAt=now()+6e4))}for(const t of dragons.slice())if(!t.dead){if(use(t),"ride"===t.mode)rideThink();else if("pet"===t.mode)petThink();else{if(D.debug){const t=dr.center;dr.pos=[t[0],t[1]+8,t[2]],dr.yaw=.6,dr.pitch=.15,dr.lookYaw=.9,dr.lookPitch=.3,dr.wphase=.75,dr.wing={amp:.5,rate:0,dih:.1,sweep:0,fold:0},dr.state="debug",tickNo%20==0&&(markN=0,pose());continue}think()}if(!t.dead&&(dr.fireballs.length&&stepFireballs(),tickNo%D.updateEvery===0&&pose(),"boss"===t.mode&&(tickNo%10==0&&showHp(),tickNo%20==0&&"dying"!==dr.state)))if(inArena().length)dr.noOne=0;else if(++dr.noOne>30){const t=dr.slot;removeBody(),t&&(t.respawnAt=now()+3e4)}}dr=null}function bossHit(t,r){for(const e of dragons.slice()){if("boss"!==e.mode||e.dead)continue;let o=!1;if(withInst(e,()=>{(null!=r&&partIds(dr.parts).indexOf(r)>=0||rayHits(t))&&(o=!0,hitBy(t))}),o)return!0}return!1}const shots=new Map,lastBow=new Map,lastThrow=new Map,gunQueue=[],bossAlive=()=>dragons.some(t=>"boss"===t.mode&&!t.dead);function rangedDamage(t,r){const e=DRAGON_RANGED;let o=e.throwable;if(/Arrow/.test(r)){const r=lastBow.get(t),a=r&&now()-r.t<1500?r.item:"";o=/Crossbow/.test(a)?e.crossbow:e.bow,/Diamond/.test(a)?o*=1.6:/Gold/.test(a)?o*=1.35:/Iron/.test(a)?o*=1.2:/Stone/.test(a)&&(o*=1.1),r&&!/Crossbow/.test(a)&&(o*=Math.max(.35,Math.min(1,(r.dur||0)/1e3)))}else/Bullet|Pellet/.test(r)?o=e.bullet:/RPG|Grenade|Bomb/.test(r)?o=e.explosive:/Fireball|Iceball|Orb/.test(r)&&(o=e.magic);return Math.max(1,Math.round(o*e.mult*(.9+.2*Math.random())))}function gunInfo(t){const r=DRAGON_RANGED.guns;for(const e in r)if(0===t.indexOf(e)){const t=r[e];return Array.isArray(t)?{dmg:t[0],every:t[1]||0,key:e}:{dmg:t,every:0,key:e}}return null}function gunDamage(t){const r=gunInfo(t);return r?r.dmg:0}function queueGunShot(t,r,e){let o=null;try{o=api.getPlayerFacingInfo(t)}catch(t){}if(!o||!o.camPos||!o.dir)return;const a=Math.hypot(o.dir[0],o.dir[1],o.dir[2])||1;gunQueue.push({pid:t,t:now(),due:tickNo+("ammo"===e?0:3),src:e,c:o.camPos.slice(),d:[o.dir[0]/a,o.dir[1]/a,o.dir[2]/a],dmg:Math.max(1,Math.round(r*DRAGON_RANGED.mult))})}const ammo=new Map,ammoKnown=new Map,lastAmmoShot=new Map,holding=new Map;function readShots(t){const r=t&&t.attributes;return r?Number.isFinite(r.shotsLeft)?r.shotsLeft:r.customAttributes&&Number.isFinite(r.customAttributes.shotsLeft)?r.customAttributes.shotsLeft:null:null}function ammoTick(){for(const t of players()){if(riding.has(t)){ammo.delete(t);continue}let r=-1,e=null;try{r=api.getSelectedInventorySlotI(t),e=api.getItemSlot(t,r)}catch(t){}const o=e&&e.name?String(e.name):"",a=o?gunInfo(o):null;if(!a){ammo.delete(t);continue}const n=readShots(e),d=ammo.get(t);if(null!==n&&d&&d.slot===r&&d.name===o&&null!==d.shots&&n<d.shots){const r=Math.min(10,d.shots-n);ammoKnown.set(t,o),lastAmmoShot.set(t,now());for(let e=0;e<r;e++)queueGunShot(t,a.dmg,"ammo")}ammo.set(t,{slot:r,name:o,shots:n})}for(const[t,r]of holding)ammoKnown.get(t)!==r.item?tickNo>=r.next&&(r.next=tickNo+r.every,queueGunShot(t,r.dmg,"hold")):holding.delete(t)}function rangedHit(t,r,e){for(const o of dragons.slice()){if("boss"!==o.mode||o.dead)continue;let a=!1;if(withInst(o,()=>{e(o)&&(a=!0,hitBy(t,r,!0),fx("redFirecrackerSmall",dr.pos,1))}),dr=null,a)return!0}return!1}function rangedTick(){const t=now();for(const[r,e]of shots){let o=null;try{o=api.getPosition(r)}catch(t){}if(!o||t-e.born>8e3){shots.delete(r);continue}const a=e.prev||o;if(e.prev=o.slice(),rangedHit(e.pid,e.dmg,()=>segHits(a,o,DRAGON_RANGED.pad))){shots.delete(r);try{api.deleteMeshEntity(r)}catch(t){}}}for(let t=gunQueue.length-1;t>=0;t--){const r=gunQueue[t];r.due>tickNo||(gunQueue.splice(t,1),(lastThrow.get(r.pid)||0)>=r.t||"ammo"!==r.src&&(lastAmmoShot.get(r.pid)||0)>=r.t-100||rangedHit(r.pid,r.dmg,()=>segHits(r.c,[r.c[0]+r.d[0]*DRAGON_RANGED.gunRange,r.c[1]+r.d[1]*DRAGON_RANGED.gunRange,r.c[2]+r.d[2]*DRAGON_RANGED.gunRange],.2)))}}function onPlayerFinishChargingItem(t,r,e,o){r&&lastBow.set(t,{item:String(e||""),dur:+o||0,t:now()})}function onPlayerUsedThrowable(t,r,e){if(lastThrow.set(t,now()),!bossAlive()||null==e||riding.has(t))return;let o=null;try{o=api.getPosition(e)}catch(t){}if(!o)try{o=api.getPlayerFacingInfo(t).camPos}catch(t){}shots.set(e,{pid:t,name:String(r||""),prev:o?o.slice():null,born:now(),dmg:rangedDamage(t,String(r||""))})}function onPlayerClickBase(t,r,e,o,a,n,d){if(r)return;const s=riding.get(t);if(s)return s.breathing=!0,void(s.breathT=0);if(bossHit(t,d))return;if(!bossAlive())return;let i="";try{const r=api.getHeldItem(t);i=r?r.name:""}catch(t){}const l=gunInfo(i);l&&ammoKnown.get(t)!==i&&(queueGunShot(t,l.dmg,"click"),l.every>0&&holding.set(t,{item:i,dmg:l.dmg,every:l.every,next:tickNo+l.every}))}function onPlayerClickUp(t,r){r||holding.delete(t);const e=riding.get(t);e&&!r&&(e.breathing=!1)}function onPlayerAltActionBase(t){if(riding.has(t))rideFireball(t);else for(const r of dragons){if("ride"!==r.mode||r.rider||r.dead)continue;let e=!1;if(withInst(r,()=>{e=rayHits(t)}),dr=null,e)return void mount(t,r)}}function onPlayerChatBase(t,r){const e=String(r||"").trim();if(0!==e.indexOf("!dragon"))return;const o=e.split(/\s+/);if("lead"===o[1]){const t=parseFloat(o[2]);if(Number.isFinite(t)&&t>=0&&t<=2){DRAGON_RIDE.freeLead=t;for(const r of dragons)"ride"===r.mode&&(r.cfg.freeLead=t)}return!1}if("smooth"===o[1]){const t=parseFloat(o[2]);if(Number.isFinite(t)&&t>0&&t<=1){DRAGON_RIDE.smoothA=t;for(const r of dragons)"ride"===r.mode&&(r.cfg.smoothA=t)}return!1}return!1}function onPlayerJump(t){const r=riding.get(t);r&&(r.jumpReq=!0)}function onPlayerDamagingMeshEntityBase(t,r){bossHit(t,r)}function onPlayerLeaveBase(t){lastHit.delete(t),riding.has(t)&&dismount(t,!0);for(const r of dragons.slice())r.hpShown.delete(t),("ride"===r.mode||"pet"===r.mode)&&r.owner===t&&withInst(r,()=>removeBody());dr=null}function onClose(){for(const t of dragons.slice())withInst(t,()=>removeBody());dr=null}

export {
 tick as dragonTick,
 onPlayerClick as dragonOnPlayerClick,
 onPlayerAltAction as dragonOnPlayerAltAction,
 onPlayerDamagingMeshEntity as dragonOnPlayerDamagingMeshEntity,
 onPlayerChat as dragonOnPlayerChat,
 onPlayerJoin as dragonOnPlayerJoin,
 onPlayerLeave as dragonOnPlayerLeave,
 onPlayerDamagingMob as dragonOnPlayerDamagingMob,
 onMobDamagingPlayer as dragonOnMobDamagingPlayer,
 onPlayerDamagingOtherPlayer as dragonOnPlayerDamagingOtherPlayer,
 onPlayerBoughtShopItem as dragonOnShopBought,
 onWorldSpawnMob as dragonOnWorldSpawnMob,
 onMobDespawned as dragonOnMobDespawned,
 onPlayerClickUp as dragonOnPlayerClickUp,
 onPlayerJump as dragonOnPlayerJump,
 onPlayerUsedThrowable as dragonOnPlayerUsedThrowable,
 onPlayerFinishChargingItem as dragonOnPlayerFinishChargingItem,
 onClose as dragonOnClose
};
