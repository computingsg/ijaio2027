const G=12, CELL=264/G;
const pad=document.getElementById('pad'), ctx=pad.getContext('2d');
let drawing=false, data=[[],[]];
ctx.lineWidth=14; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='#2A200E';
function pos(e){ const r=pad.getBoundingClientRect(); const t=e.touches?e.touches[0]:e;
  return [(t.clientX-r.left)*pad.width/r.width,(t.clientY-r.top)*pad.height/r.height]; }
function start(e){ drawing=true; const [x,y]=pos(e); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+.1,y+.1); ctx.stroke(); e.preventDefault(); }
function move(e){ if(!drawing)return; const [x,y]=pos(e); ctx.lineTo(x,y); ctx.stroke(); e.preventDefault(); }
function end(){ drawing=false; }
pad.addEventListener('pointerdown',start); pad.addEventListener('pointermove',move);
window.addEventListener('pointerup',end);
function clearPad(){ ctx.clearRect(0,0,264,264); setResult(''); document.getElementById('conf').innerHTML=''; }
function vec(){
  const img=ctx.getImageData(0,0,264,264).data, v=new Array(G*G).fill(0);
  for(let y=0;y<264;y++)for(let x=0;x<264;x++){
    if(img[(y*264+x)*4+3]>40) v[Math.floor(y/CELL)*G+Math.floor(x/CELL)]++;
  }
  const m=Math.max(1,...v); return v.map(n=>n/m);
}
function isEmpty(v){ return v.every(n=>n===0); }
function addTo(c){
  const v=vec();
  if(isEmpty(v)){ setResult('✏️ Draw something first!'); return; }
  data[c].push(v); drawThumb(c,v); clearPad(); refresh();
}
function drawThumb(c,v){
  const t=document.createElement('canvas'); t.width=36; t.height=36;
  const tc=t.getContext('2d'); tc.fillStyle='#986204';
  v.forEach((n,i)=>{ if(n>0){ tc.globalAlpha=.35+.65*n; tc.fillRect((i%G)*3,Math.floor(i/G)*3,3,3);} });
  t.title='tap to remove';
  t.onclick=()=>{ const host=t.parentNode; const idx=[...host.children].indexOf(t); data[c].splice(idx,1); t.remove(); refresh(); };
  document.getElementById(c===0?'thumbsA':'thumbsB').appendChild(t);
}
function centroid(list){ const c=new Array(G*G).fill(0);
  list.forEach(v=>v.forEach((n,i)=>c[i]+=n)); return c.map(n=>n/list.length); }
function sim(a,b){ let dot=0,na=0,nb=0;
  for(let i=0;i<a.length;i++){ dot+=a[i]*b[i]; na+=a[i]*a[i]; nb+=b[i]*b[i]; }
  return (na&&nb)? dot/Math.sqrt(na*nb) : 0; }
function guess(){
  const v=vec();
  if(isEmpty(v)){ setResult('✏️ Draw something first!'); return; }
  if(data[0].length<1||data[1].length<1){ setResult('🍼 Train me first. I have no examples!'); return; }
  const names=[nameOf(0),nameOf(1)];
  const s=[sim(v,centroid(data[0])),sim(v,centroid(data[1]))];
  const tot=s[0]+s[1]||1, p=[s[0]/tot,s[1]/tot];
  const w=p[0]>=p[1]?0:1;
  setResult('🤖 I think it’s… <b>'+names[w]+'</b>'+(Math.abs(p[0]-p[1])<.08?' (but I’m really not sure!)':'!'));
  document.getElementById('conf').innerHTML=names.map((n,i)=>
    '<div class="confrow"><div class="lab">'+n+'</div><div class="track"><div class="fill" style="width:'+Math.round(p[i]*100)+'%">'+Math.round(p[i]*100)+'%</div></div></div>').join('');
  if(data[0].length<3||data[1].length<3)
    document.getElementById('tip').innerHTML='💡 Fewer than 3 examples per class makes me wobbly. Add more doodles and guess again!';
}
function nameOf(c){ return document.getElementById(c===0?'nameA':'nameB').value.trim()||(c===0?'class A':'class B'); }
function setResult(h){ document.getElementById('result').innerHTML=h; }
function refresh(){
  document.getElementById('cntA').textContent=data[0].length+' example'+(data[0].length===1?'':'s');
  document.getElementById('cntB').textContent=data[1].length+' example'+(data[1].length===1?'':'s');
}
refresh();
