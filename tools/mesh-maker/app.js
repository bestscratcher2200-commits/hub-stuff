(() => {
  'use strict';
  const {defaults, normalizePart, validateProject, generate, MAX_PARTS} = window.MeshMaker;
  let parts = [defaults()], yaw = -0.65, pitch = 0.45, zoom = 60, drag = null;
  const $ = id => document.getElementById(id), canvas = $('preview'), ctx = canvas.getContext('2d');
  function status(text) { $('status').textContent = text; }
  function renderParts() {
    $('parts').replaceChildren();
    parts.forEach((part, i) => {
      const card = document.createElement('div'); card.className = 'part';
      const head = document.createElement('div'); head.className = 'part-head';
      const title = document.createElement('strong'); title.textContent = `Box ${i + 1}`;
      const del = document.createElement('button'); del.textContent = 'Remove'; del.disabled = parts.length === 1; del.onclick = () => { parts.splice(i, 1); renderParts(); draw(); };
      head.append(title, del); card.append(head);
      const fields = document.createElement('div'); fields.className = 'fields';
      for (const key of ['x','y','z','width','height','depth','color']) {
        const label = document.createElement('label'); label.textContent = key[0].toUpperCase() + key.slice(1);
        const input = document.createElement('input'); input.type = key === 'color' ? 'color' : 'number';
        if (key !== 'color') { input.step = '0.1'; input.min = ['width','height','depth'].includes(key) ? '0.01' : '-100'; input.max = '100'; }
        input.value = part[key]; input.setAttribute('aria-label', `Box ${i + 1} ${key}`);
        input.addEventListener('change', () => {
          try { const value = key === 'color' ? input.value : (input.value.trim() === '' ? NaN : Number(input.value)); const updated = normalizePart({...parts[i], [key]: value}); parts[i] = updated; status(''); draw(); }
          catch (error) { input.value = parts[i][key]; status(error.message); }
        });
        label.append(input); fields.append(label);
      }
      card.append(fields); $('parts').append(card);
    });
  }
  function project(x,y,z,w,h) { const a = x*Math.cos(yaw)-z*Math.sin(yaw), b = x*Math.sin(yaw)+z*Math.cos(yaw); return [w/2+a*zoom,h*.62-(y*Math.cos(pitch)-b*Math.sin(pitch))*zoom,b*Math.cos(pitch)+y*Math.sin(pitch)]; }
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
    ctx.strokeStyle = '#263851'; ctx.lineWidth = 1;
    for (let i=-10;i<=10;i++) for (const line of [[[i,0,-10],[i,0,10]],[[-10,0,i],[10,0,i]]]) { const a=project(...line[0],w,h),b=project(...line[1],w,h); ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke(); }
    const faces=[]; const indexes=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
    parts.forEach(p => { const vertices=[]; for(let x of [-1,1]) for(let y of [-1,1]) for(let z of [-1,1]) vertices.push(project(p.x+x*p.width/2,p.y+y*p.height/2,p.z+z*p.depth/2,w,h));
      indexes.forEach((face,j) => { const pts=face.map(i=>vertices[i]); faces.push({pts,depth:pts.reduce((s,v)=>s+v[2],0)/4,color:p.color, shade:[.65,.85,.72,1,.78,.9][j]}); }); });
    faces.sort((a,b)=>a.depth-b.depth).forEach(f=>{ctx.beginPath();f.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.fillStyle=`rgba(0,0,0,${1-f.shade})`;ctx.fill();ctx.strokeStyle='#192238';ctx.stroke();});
  }
  $('add').onclick=()=>{if(parts.length>=MAX_PARTS){status('Maximum number of parts reached.');return;} parts.push({...defaults(),x:parts.length});renderParts();draw();};
  $('export').onclick=()=>{try{$('code').value=generate(parts);status('Code generated. Compatibility is not yet verified in-game.');}catch(e){status(e.message);}};
  $('copy').onclick=async()=>{if(!$('code').value){status('Generate code first.');return;} try{await navigator.clipboard.writeText($('code').value);status('Copied to clipboard.');}catch{ $('code').focus();$('code').select();status('Select and copy the code manually.'); }};
  $('save').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,parts},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mesh-project.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  $('open').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>1_000_000)throw Error('Project exceeds 1 MB.');parts=validateProject(JSON.parse(await file.text()));renderParts();draw();status('Project loaded.');}catch(err){status('Could not open project: '+err.message);}e.target.value='';};
  $('reset-view').onclick=()=>{yaw=-.65;pitch=.45;zoom=60;draw();};
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.01;pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag.y)*.01));drag={x:e.clientX,y:e.clientY};draw();});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(10,Math.min(200,zoom*Math.exp(-e.deltaY*.001)));draw();},{passive:false});
  window.addEventListener('resize',draw);renderParts();draw();
})();
