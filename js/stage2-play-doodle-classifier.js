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
function clearPad(){ ctx.clearRect(0,0,264,264); setResult(''); document.getElementById('conf').replaceChildren(); }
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
  const b=document.createElement('button'); b.type='button'; b.append(t);
  b.addEventListener('click',()=>{
    const host=b.parentNode, idx=[...host.children].indexOf(b);
    data[c].splice(idx,1); b.remove(); refresh();
    (host.children[idx]||host.lastElementChild||document.getElementById(c===0?'nameA':'nameB')).focus();
  });
  document.getElementById(c===0?'thumbsA':'thumbsB').appendChild(b);
}
function centroid(list){ const c=new Array(G*G).fill(0);
  list.forEach(v=>v.forEach((n,i)=>c[i]+=n)); return c.map(n=>n/list.length); }
function sim(a,b){ let dot=0,na=0,nb=0;
  for(let i=0;i<a.length;i++){ dot+=a[i]*b[i]; na+=a[i]*a[i]; nb+=b[i]*b[i]; }
  return (na&&nb)? dot/Math.sqrt(na*nb) : 0; }
const FAR=10;    /* below this score for both groups, the drawing looks like neither */
const CLOSE=4;   /* scores this near to each other are a tie */
const UNSURE=12; /* a small lead */
function guess(){
  const v=vec();
  if(isEmpty(v)){ setResult('✏️ Draw something first!'); return; }
  if(data[0].length<1||data[1].length<1){ setResult('🍼 Train me first. I have no examples!'); return; }
  const names=[nameOf(0),nameOf(1)];
  const s=[0,1].map(c=>Math.round(sim(v,centroid(data[c]))*100));
  const lead=Math.abs(s[0]-s[1]), w=s[0]>s[1]?0:1;
  if(Math.max(...s)<FAR) setResult('🤷 Neither looks close. Add an example like this one, then try again.');
  else if(lead<CLOSE) setResult('🤔 I can’t decide. It looks as much like ',names[0],' as ',names[1],'.');
  else setResult('🤖 I think it’s… ',names[w],lead<UNSURE?' (but I’m not very sure)':'!');
  showScores(names,s);
  if(data[0].length<3||data[1].length<3)
    document.getElementById('tip').textContent='💡 Fewer than 3 examples in a class makes me wobbly. Add more doodles and guess again!';
}
/* a match score says how much two drawings overlap, from 0 to 100 */
function showScores(names,s){
  const host=document.getElementById('conf');
  host.replaceChildren(...names.map((n,i)=>{
    const row=make('div','confrow'), track=make('div','track'), fill=make('div','fill');
    fill.style.width=s[i]+'%';
    track.append(fill);
    row.append(make('div','lab',n),track,make('div','num',String(s[i])));
    return row;
  }),make('p','hint','Match scores, from 0 to 100. They show how much the drawings overlap. They are not the chance of being right.'));
}
function make(tag,cls,text){ const e=document.createElement(tag); e.className=cls; if(text!==undefined) e.textContent=text; return e; }

/* Ready-made doodles, for anyone who can't draw with a mouse or a finger. Each one comes out a little different. */
const READY={
  sun(x,y,r){
    circle(x,y,r);
    for(let k=0;k<8;k++){ const a=k*Math.PI/4; line([x+Math.cos(a)*r*1.4,y+Math.sin(a)*r*1.4],[x+Math.cos(a)*r*1.9,y+Math.sin(a)*r*1.9]); }
  },
  house(x,y,r){
    line([x-r,y-r*.2],[x-r,y+r*1.4],[x+r,y+r*1.4],[x+r,y-r*.2],[x-r,y-r*.2],[x,y-r*1.4],[x+r,y-r*.2]);
  },
  fish(x,y,r){
    ctx.beginPath(); ctx.ellipse(x-r*.3,y,r*1.2,r*.7,0,0,Math.PI*2); ctx.stroke();
    line([x+r*.9,y],[x+r*1.7,y-r*.7],[x+r*1.7,y+r*.7],[x+r*.9,y]);
  },
};
const SIZE={sun:44,house:62,fish:50};
function circle(x,y,r){ ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke(); }
function line(...pts){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p)); ctx.stroke(); }
function ready(kind){
  const shake=n=>(Math.random()*2-1)*n;
  clearPad();
  READY[kind](132+shake(12),132+shake(12),SIZE[kind]+shake(6));
  setResult('✏️ Here is a '+kind+'. Add it to a class, or ask for a guess.');
}
document.querySelectorAll('[data-ready]').forEach(b=>b.addEventListener('click',()=>ready(b.dataset.ready)));

function nameOf(c){ return document.getElementById(c===0?'nameA':'nameB').value.trim()||(c===0?'class A':'class B'); }
function setResult(...parts){ document.getElementById('result').textContent=parts.join(''); }
function refresh(){
  document.getElementById('cntA').textContent=data[0].length+' example'+(data[0].length===1?'':'s');
  document.getElementById('cntB').textContent=data[1].length+' example'+(data[1].length===1?'':'s');
  ['thumbsA','thumbsB'].forEach((id,c)=>[...document.getElementById(id).children].forEach((b,i)=>{
    b.setAttribute('aria-label','Remove '+nameOf(c)+' example '+(i+1)); b.title='tap to remove';
  }));
}
refresh();
