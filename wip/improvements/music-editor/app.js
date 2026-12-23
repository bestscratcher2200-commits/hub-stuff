const COLORS=['#89966f','#75918a','#9b879f','#b08e72','#75889b','#ad7e7c','#92936c','#82829a'];
let SOUNDS=[['bass','Bass · note'],['bassattack','Bass pluck · note'],['bd','Kick · note'],['bigDrumSwish1','Big drum swish · note'],['bigDrumSwish2','Big drum swish · note'],['bigDrumSwish3','Big drum swish · note'],['drumSwish1','Drum swish · note'],['drumSwish2','Drum swish · note'],['harp_pling','Harp · note'],['hat','Hi-hat · note'],['levelup','Level up · note'],['lowDrum1','Low drum · note'],['lowDrum2','Low drum · note'],['lowDrum3','Low drum · note'],['snare','Snare · note'],['sonarBeep','Beep · note'],['trumpetFlare','Trumpet flare · note'],['trumpetNote1','Trumpet · note'],['trumpetNote2','Trumpet · note'],['trumpetNote3','Trumpet · note']];
// Fetch Bloxd's current authoritative catalog; keep the studio useful offline with the core note bank above.
async function loadOfficialSoundCatalog(){try{const response=await fetch('https://bloxd.io/docs/sounds.md');if(!response.ok)throw Error('catalog unavailable');const md=await response.text();const soundSection=md.split(/^## Music/m)[0];const seen=new Set(SOUNDS.map(x=>x[0]));const entries=[];let category='sound';for(const line of soundSection.split(/\r?\n/)){const heading=line.match(/^####\s+(.+)/);if(heading){category=heading[1];continue}const matches=line.matchAll(/`([^`]+)`/g);for(const m of matches){const name=m[1];if(!seen.has(name)&&/^[A-Za-z0-9_ -]+$/.test(name)){seen.add(name);entries.push([name,`${name} · ${category}`])}}}if(entries.length){SOUNDS=[...SOUNDS,...entries];soundPicker();$('#soundCount').textContent=SOUNDS.length;$('#soundStatus').textContent=`${SOUNDS.length} official sounds · catalog synced`;}}catch(e){$('#soundStatus').textContent='All 20 Bloxd note sounds · full catalog link below';}}
const KEYS=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];const scales={Major:[0,2,4,5,7,9,11],Minor:[0,2,3,5,7,8,10],Pentatonic:[0,2,4,7,9]};
let tracks=[{name:'Lead',sound:'harp_pling',steps:[0,4,7,10,12,14],muted:false},{name:'Bass',sound:'bass',steps:[0,6,8,14],muted:false},{name:'Soft pluck',sound:'bassattack',steps:[3,11],muted:false},{name:'Percussion',sound:'hat',steps:[2,6,10,14],muted:false},{name:'Snare',sound:'snare',steps:[4,12],muted:false},{name:'Top line',sound:'trumpetNote1',steps:[2,6,10,14],muted:false}],selected=0,stepCount=16,keyIndex=0,scale='Major',playing=false,loop=true,step=0,timer=null,audio=null,playOrigin=0;
const $=s=>document.querySelector(s);const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function draw(){$('#sequencer').style.minWidth=(130+stepCount*32)+'px';const ts=$('#tracks');ts.innerHTML=tracks.map((t,i)=>`<div class="track ${i===selected?'selected':''}" data-track="${i}" style="--color:${COLORS[i%COLORS.length]}"><i class="track-dot"></i><span class="track-name">${esc(t.name)}</span><span class="track-sound">${esc(t.sound)}</span><button class="mute" data-mute="${i}" title="Mute">${t.muted?'◌':'◉'}</button></div>`).join('');const bar=$('#barNums');bar.innerHTML=`<span>1</span><span>2</span><span>3</span><span>4</span>`;$('#sequencer').innerHTML=tracks.map((t,ti)=>`<div class="seq-row"><div class="row-label" style="--color:${COLORS[ti%COLORS.length]}"><i></i>${esc(t.name)} ${t.muted?'<small style="color:#777">· muted</small>':''}</div><div class="steps" style="grid-template-columns:repeat(${stepCount},minmax(26px,1fr))">${Array.from({length:stepCount},(_,i)=>`<button class="step ${t.steps.includes(i)?'on':''} ${playing&&step===i?'playhead':''}" data-row="${ti}" data-step="${i}" style="--color:${COLORS[ti%COLORS.length]}" aria-label="${esc(t.name)} step ${i+1}"></button>`).join('')}</div></div>`).join('');$('#soundCount').textContent=SOUNDS.length}
function soundPicker(){let q=$('#soundSearch').value.toLowerCase();$('#soundList').innerHTML=SOUNDS.filter(x=>(x[0]+x[1]).toLowerCase().includes(q)).map(([s,n])=>`<div class="sound-item" data-sound="${esc(s)}">${esc(n)}<small>${esc(s)}</small></div>`).join('')||'<div class="sound-item">No sounds found</div>'}
function toast(msg){let t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1900)}
function ctx(){if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();return audio}
function preview(t,stepNum=0,velocity=1){let c=ctx(),now=c.currentTime,vol=(+$('#volume').value/100)*.12*velocity;if(t.sound==='hat'||t.sound==='snare'||t.sound==='bd'){let n=Math.floor(c.sampleRate*(t.sound==='bd'?.14:.09)),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);let src=c.createBufferSource();src.buffer=b;let f=c.createBiquadFilter();f.type=t.sound==='bd'?'lowpass':'highpass';f.frequency.value=t.sound==='bd'?140:6500;let g=c.createGain();g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.001,now+.1);src.connect(f).connect(g).connect(c.destination);src.start();return}let osc=c.createOscillator(),g=c.createGain();osc.type=t.sound==='bass'||t.sound==='bassattack'?'triangle':'sine';osc.frequency.value=440*Math.pow(2,(60-69)/12)*rateFor(stepNum);g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.001,now+.22);osc.connect(g).connect(c.destination);osc.start();osc.stop(now+.24)}
function play(){if(playing){pause();return}playing=true;step=0;playOrigin=performance.now();$('#play').textContent='Ⅱ';draw();const advance=()=>{if(!playing)return;let interval=60000/(+$('#bpm').value||110)/4,elapsed=performance.now()-playOrigin;step=Math.floor(elapsed/interval)%stepCount;if(!loop&&elapsed>interval*stepCount){pause();return}let target=playOrigin+Math.floor(elapsed/interval)*interval;if(Math.abs(target-(window.lastScheduled||0))>interval/2){window.lastScheduled=target;tracks.forEach(t=>{if(!t.muted&&t.steps.includes(step))preview(t,step)})}$('#barReadout').textContent=`BAR ${String(Math.floor(step/4)+1).padStart(2,'0')}`;$('#beatReadout').textContent=`STEP ${String(step+1).padStart(2,'0')}`;draw();timer=requestAnimationFrame(advance)};window.lastScheduled=0;advance()}
function pause(){playing=false;cancelAnimationFrame(timer);$('#play').textContent='▶';draw()}
function rateFor(stepNum){let degrees=scales[scale],note=degrees[(stepNum+keyIndex)%degrees.length];let midi=60+keyIndex+note;return Math.max(.5,Math.min(4,Math.pow(2,(midi-60)/12)))}
function exportCode(){let bpm=Math.max(40,Math.min(240,+$('#bpm').value||110)),vol=(+$('#volume').value/100).toFixed(2);let hits=[];tracks.forEach((t,ti)=>{if(t.muted)return;t.steps.forEach(s=>hits.push({at:s*60000/bpm/4,sound:t.sound,rate:rateFor(s)}))});hits.sort((a,b)=>a.at-b.at);let events=hits.map(h=>`  { t: ${Math.round(h.at)}, s: ${JSON.stringify(h.sound)}, r: ${h.rate.toFixed(3)} },`).join('\n');let code=`// Blockwave · Bloxd.io World Code
// Official sound API: api.broadcastSound(soundName, volume, rate)
// Paste into World Code (F8). /run starts or restarts the loop; /stop pauses it.
const BW_BPM = ${bpm};
const BW_BAR_MS = 60000 / BW_BPM / 4 * ${stepCount};
const BW_VOLUME = ${vol};
const BW_EVENTS = [\n${events}\n];
let bwRunning = false;
let bwStart = 0;
let bwNext = 0;
let bwLast = -1;

function bwStartLoop() {
  bwStart = api.now();
  bwNext = 0;
  bwLast = -1;
  bwRunning = true;
}

function onPlayerJoin(playerId) {
  // Start the shared arrangement so every player in the world hears it.
  if (!bwRunning) bwStartLoop();
}

function playerCommand(playerId, command) {
  if (typeof command !== "string") return;
  const cmd = command.trim().toLowerCase().replace(/^\\//, "");
  if (cmd === "run") { bwStartLoop(); return true; }
  if (cmd === "stop") { bwRunning = false; return true; }
}

function tick() {
  if (!bwRunning || BW_EVENTS.length === 0) return;
  const elapsed = api.now() - bwStart;
  const bar = Math.floor(elapsed / BW_BAR_MS);
  const inBar = elapsed % BW_BAR_MS;
  // Emit each event once when the shared clock crosses its position.
  if (bar !== bwLast) { bwLast = bar; bwNext = 0; }
  while (bwNext < BW_EVENTS.length && inBar >= BW_EVENTS[bwNext].t) {
    const note = BW_EVENTS[bwNext++];
    api.broadcastSound(note.s, BW_VOLUME, note.r);
  }
}`;$('#codeOut').textContent=code;$('#modal').classList.remove('hidden')}
$('#tracks').addEventListener('click',e=>{let mute=e.target.closest('[data-mute]');if(mute){let i=+mute.dataset.mute;tracks[i].muted=!tracks[i].muted;draw();return}let row=e.target.closest('[data-track]');if(row){selected=+row.dataset.track;draw()}});$('#addTrack').onclick=()=>{const sound=SOUNDS.find(x=>x[0]==='harp_pling')?.[0]||'harp_pling';tracks.push({name:`Lane ${tracks.length+1}`,sound,steps:[],muted:false});selected=tracks.length-1;draw();toast('New empty note lane added')};
$('#sequencer').addEventListener('click',e=>{let b=e.target.closest('.step');if(!b)return;let t=tracks[+b.dataset.row],s=+b.dataset.step;if(t.steps.includes(s))t.steps=t.steps.filter(x=>x!==s);else{t.steps.push(s);preview(t,s)}draw()});$('#soundSearch').addEventListener('input',soundPicker);$('#soundList').addEventListener('click',e=>{let it=e.target.closest('[data-sound]');if(!it)return;tracks[selected].sound=it.dataset.sound;let d=SOUNDS.find(x=>x[0]===it.dataset.sound);tracks[selected].name=d[1];draw();toast(`${d[1]} assigned to lane`)});
$('#play').onclick=play;$('#stop').onclick=pause;$('#loopBtn').onclick=()=>{$('#loopBtn').classList.toggle('active');loop=!loop};$('#clearBtn').onclick=()=>{tracks.forEach(t=>t.steps=[]);draw();toast('Pattern cleared')};$('#moreSteps').onclick=()=>{if(stepCount<32){stepCount+=4;draw()}};$('#lessSteps').onclick=()=>{if(stepCount>8){stepCount-=4;tracks.forEach(t=>t.steps=t.steps.filter(x=>x<stepCount));draw()}};$('#bpm').onchange=()=>{$('#bpm').value=Math.max(40,Math.min(240,+$('#bpm').value||110))};$('#volume').oninput=e=>$('#volText').textContent=e.target.value+'%';$('#duration').onchange=e=>$('#lenText').textContent=e.target.value+' step'+(e.target.value==='1'?'':'s');$('#swing').oninput=e=>$('#swingVal').textContent=e.target.value+'%';$('#keys').innerHTML=KEYS.map((k,i)=>`<button class="${i===0?'active':''}" data-key="${i}">${k}</button>`).join('');$('#keys').onclick=e=>{let b=e.target.closest('[data-key]');if(!b)return;keyIndex=+b.dataset.key;$('#keys').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));$('#scaleText').textContent=KEYS[keyIndex]+' '+scale};$('#randomize').onclick=()=>{tracks.forEach((t,i)=>{t.steps=Array.from({length:stepCount},(_,s)=>s).filter(s=>Math.random()<(i===0?.28:.18))});draw();toast('A fresh pattern, just for you')};$('#exportBtn').onclick=exportCode;$('#closeModal').onclick=()=>$('#modal').classList.add('hidden');$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').classList.add('hidden')};$('#copyCode').onclick=async()=>{try{await navigator.clipboard.writeText($('#codeOut').textContent);toast('World code copied')}catch{toast('Select and copy the code above')}};$('#downloadCode').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#codeOut').textContent],{type:'text/javascript'}));a.download='blockwave-world-code.js';a.click();URL.revokeObjectURL(a.href)};$('#rename').onclick=()=>{let n=prompt('Name your loop',$('#songName').textContent);if(n)$('#songName').textContent=n};$('#help').onclick=()=>{alert('Make music: click the grid to place notes. Select a lane, then pick its Bloxd sound. Hit play to preview, and Export world code when ready. In Bloxd, press F8, paste the JavaScript into World Code and save. Use /run to restart or /stop to pause. The export uses broadcastSound so the whole world can hear it.')};document.addEventListener('keydown',e=>{if(e.code==='Space'&&!['INPUT','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();play()}});soundPicker();draw();loadOfficialSoundCatalog();