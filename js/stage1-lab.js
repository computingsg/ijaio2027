let stars=0;
function addStar(){stars++;document.getElementById('stars').textContent='⭐ '+stars;}
function confetti(x,y){const e=['⭐','🎉','✨','🌟','💛'];for(let i=0;i<8;i++){const s=document.createElement('div');s.className='conf';s.textContent=e[i%e.length];s.style.left=(x+(Math.random()*80-40))+'px';s.style.top=y+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),1100);}}
function celebrate(el){const r=el.getBoundingClientRect();confetti(r.left+r.width/2,r.top);}
function showTab(t){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));document.getElementById('consol').classList.toggle('hide',t!=='consol');document.getElementById('integ').classList.toggle('hide',t!=='integ');}
const pick=a=>a[Math.floor(Math.random()*a.length)], shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
/* ---------- progress tracker ---------- */
const CONSOL_TOTAL=6;const consolDone=new Set();
function markDone(id){if(consolDone.has(id))return;consolDone.add(id);updateConsol();}
function updateConsol(){const n=consolDone.size;const bar=document.getElementById('consolBar');if(bar)bar.style.width=(n/CONSOL_TOTAL*100)+'%';const m=document.getElementById('consolMsg');if(m)m.textContent=n+' of '+CONSOL_TOTAL+' activities solved';
  if(n>=CONSOL_TOTAL){const d=document.getElementById('consolDone');if(d&&d.classList.contains('hide')){d.classList.remove('hide');d.innerHTML='🌟 Amazing! You won every game. Now tap <b>Teach Robo</b>.';confetti(window.innerWidth/2,110);}}}

/* ---------- 1. Is it AI? (sort) ---------- */
const AI_ITEMS=[
 ['🖼️','photo-to-art app',true,'It makes a new picture.'],
 ['🏷️','photo labeller',true,'It learned from lots of photos.'],
 ['🗣️','voice helper',true,'It learned to understand speech.'],
 ['📺','recommend videos',true,'It learns what you like.'],
 ['🧮','calculator',false,'It does the same sums every time. It never learns.'],
 ['💡','push-button lamp',false,'It just turns on. It never learns.'],
 ['⏰','wind-up clock',false,'It just turns its wheels. It never learns.'],
 ['🔦','torch',false,'It just shines. It never learns.'],
 ['🚪','sliding door',false,'It follows one rule. It never learns.']
];
function initSort(){const fb=document.getElementById('aiFb');fb.textContent='';fb.className='fb';
  const items=shuffle(AI_ITEMS).slice(0,3);const picks=[];
  const wrap=document.getElementById('aiSort');wrap.innerHTML='';
  document.getElementById('aiSubmit').disabled=false;
  items.forEach((it,idx)=>{const box=document.createElement('div');box.className='itembox';
    box.innerHTML=`<div class="item"><span class="em">${it[0]}</span><span>${it[1]}</span><span class="opts"><button class="mini" data-c="1">🤖 AI</button><button class="mini" data-c="0">🔌 Not AI</button></span></div><div class="why hide"></div>`;
    const btns=box.querySelectorAll('.mini');
    btns.forEach(btn=>btn.onclick=()=>{if(box.dataset.locked)return;picks[idx]=(btn.dataset.c==='1');btns.forEach(x=>x.classList.remove('sel'));btn.classList.add('sel');});
    wrap.appendChild(box);});
  window._ai={items,picks,wrap,fb};
}
function submitSort(){const st=window._ai;if(!st)return;const items=st.items,picks=st.picks,wrap=st.wrap,fb=st.fb;
  if(picks.length<items.length||picks.includes(undefined)){fb.className='fb no';fb.textContent='Pick an answer for all 3 first!';return;}
  let correct=0;
  [...wrap.children].forEach((box,idx)=>{box.dataset.locked=1;const it=items[idx];const chosen=picks[idx];const right=(chosen===it[2]);
    const btns=box.querySelectorAll('.mini');const sel=[...btns].find(b=>(b.dataset.c==='1')===chosen);
    sel.classList.remove('sel');sel.classList.add(right?'good':'bad');if(right)correct++;
    const why=box.querySelector('.why');why.classList.remove('hide');why.classList.add(right?'ok':'no');
    why.innerHTML=(right?'✓ ':'✗ ')+(it[2]?'<b>AI.</b> ':'<b>Not AI.</b> ')+it[3];});
  document.getElementById('aiSubmit').disabled=true;
  if(correct===items.length){fb.className='fb ok';fb.textContent='Perfect! '+correct+'/'+items.length+' 🎉';addStar();celebrate(wrap);markDone('sort');}
  else{fb.className='fb no';fb.textContent='You got '+correct+'/'+items.length+'. Tap Try another.';}
}

/* ---------- 2. Secret code (decode) ---------- */
const WORDS=['CAT','DOG','SUN','HAT','BED','HIT','BUS','PEN','CUP','FOX','JAM','KEY','BAT','MUD','LOG','NET','RUG','TOP'];
function n(L){return L.charCodeAt(0)-64;}
let codeLevel=1;
function setCodeLevel(l){codeLevel=l;initCode();}
function initCode(){const word=pick(WORDS);const fb=document.getElementById('codeFb');fb.textContent='';fb.className='fb';
  const shift=codeLevel===3?1+Math.floor(Math.random()*6):0;
  const enc=L=>n(L)+shift;
  const nums=word.split('').map(enc).join(' - ');
  const area=document.getElementById('codeArea');
  const lvls=[[1,'Easy'],[2,'Medium'],[3,'Hard']];
  const bar='<div class="lvlbar">'+lvls.map(([v,t])=>`<button class="lvl${codeLevel===v?' on':''}" onclick="setCodeLevel(${v})">Level ${v} · ${t}</button>`).join('')+'</div>';
  const alpha='<div class="alpha">'+'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c=>`<span>${c}</span>`).join('')+'</div>';
  let head='',ex='';
  if(codeLevel===1){const letters=[...new Set(word.split(''))];const keyStr=letters.map(L=>`${L}=${n(L)}`).join('&nbsp;&nbsp; ');head=`<div class="key">Key: ${keyStr}</div>`;}
  else if(codeLevel===2){head=`<div class="key">A=1, B=2, C=3. Count along the letters.${alpha}</div>`;}
  else{do{ex=pick(WORDS);}while(ex===word);const exN=ex.split('').map(enc).join('-');head=`<div class="key">Clue: <b>${exN} = ${ex}</b>. Every number has a secret extra bit added. Find the extra bit first.${alpha}</div>`;}
  area.innerHTML=bar+head+`<div class="nums">${nums}</div><div class="boxes" id="boxes"></div>`;
  const bx=document.getElementById('boxes');
  let wrong=0;
  word.split('').forEach((L,i)=>{const inp=document.createElement('input');inp.maxLength=1;
    inp.oninput=()=>{inp.value=inp.value.toUpperCase().replace(/[^A-Z]/g,'');const ok=inp.value===L;inp.className=inp.value?(ok?'good':'bad'):'';if(inp.value&&i<word.length-1&&ok)bx.children[i+1].focus();check();};
    inp.setAttribute('aria-label','Letter '+(i+1)+' of '+word.length);inp.setAttribute('autocapitalize','characters');bx.appendChild(inp);});
  function check(){const got=[...bx.children].map(c=>c.value).join('');if(got.length<word.length)return;
    if(got===word){fb.className='fb ok';fb.textContent='Yes! '+nums+' spells '+word+' ⭐';addStar();celebrate(area);markDone('code');return;}
    wrong++;fb.className='fb no';
    if(codeLevel===3){
      if(wrong===1)fb.textContent='Not yet. Look at the clue. How much was added?';
      else if(wrong===2)fb.textContent=`Hint: ${ex[0]} is letter ${n(ex[0])}, but its code is ${enc(ex[0])}. How much was added?`;
      else fb.textContent=`Hint: take ${shift} away from each number. Then count along the letters.`;
    } else {
      fb.textContent='Not yet. Count along the letters: A, B, C.';
    }
  }
}

/* ---------- 3. Floor robot (trace) ---------- */
let robot={};
function initRobot(){const N=8;const start=1+Math.floor(Math.random()*3);
  let moves=[],pos=start;for(let k=0;k<3;k++){let step;let tries=0;do{step=pick([2,-1,3,-2,1]);tries++;}while((pos+step<1||pos+step>N)&&tries<20);if(pos+step<1||pos+step>N)step=1;pos+=step;moves.push(step);}
  robot={N,start,moves,final:pos};
  const fb=document.getElementById('robotFb');fb.textContent='';fb.className='fb';
  const area=document.getElementById('robotArea');
  area.innerHTML=`<div class="track" id="track"></div><div class="moves" id="mv"></div><div class="row" style="justify-content:center;gap:8px"><span style="font-size:14px">Which square?</span><input class="predict" id="pred" maxlength="2" inputmode="numeric" aria-label="Which square will the robot stop on?"></div>`;
  drawTrack(start);
  document.getElementById('mv').innerHTML=moves.map(m=>`<span class="move">${m>0?'▶ +'+m:'◀ '+m}</span>`).join('');
}
function drawTrack(p){const t=document.getElementById('track');t.innerHTML='';t.setAttribute('role','img');t.setAttribute('aria-label','Robot on square '+p+' of '+robot.N);for(let i=1;i<=robot.N;i++){const s=document.createElement('div');s.className='sq'+(i===p?' bot':'');s.innerHTML=i===p?'<span class="r">🤖</span>':i;t.appendChild(s);}}
document.getElementById('runBtn').onclick=()=>{const fb=document.getElementById('robotFb');const pred=parseInt(document.getElementById('pred').value);
  let p=robot.start,i=0;const iv=setInterval(()=>{if(i>=robot.moves.length){clearInterval(iv);const sq=document.querySelectorAll('#track .sq')[p-1];if(sq)sq.classList.add('pop');
    if(pred===robot.final){fb.className='fb ok';fb.textContent='Bang on, square '+robot.final+'! ⭐';addStar();celebrate(document.getElementById('track'));markDone('robot');}else{fb.className='fb no';fb.textContent=(pred?'You said '+pred+'. ':'')+'It landed on square '+robot.final+'. Trace it again!';}return;}
    p+=robot.moves[i];i++;drawTrack(p);},480);};

/* ---------- 4. Guess the next (predict) ---------- */
const PSETS=[
 ['🍎 What will Tom pick next?',[['🍎','apple',5],['🍌','banana',4],['🍇','grapes',2]]],
 ['🐾 Which pet will come next?',[['🐶','dog',4],['🐱','cat',6],['🐰','rabbit',3]]],
 ['🌤️ What will the weather be?',[['☀️','sunny',6],['🌧️','rainy',4],['☁️','cloudy',3]]],
 ['🍪 Which snack will come next?',[['🍪','cookie',5],['🥕','carrot',4],['🍌','banana',2]]]
];
function initPredict(){const [q,opts]=pick(PSETS);const max=Math.max(...opts.map(o=>o[2]));
  const winner=opts.find(o=>o[2]===max);
  const fb=document.getElementById('predictFb');fb.textContent='';fb.className='fb';
  const area=document.getElementById('predictArea');
  let hist=[];opts.forEach(o=>{for(let k=0;k<o[2];k++)hist.push(o[0]);});hist=shuffle(hist);
  const names=hist.map(e=>opts.find(o=>o[0]===e)[1]).join(', ');const strip='<div class="hist" role="img" aria-label="What the app saw: '+names+'">'+hist.map(e=>`<span>${e}</span>`).join('')+'</div>';
  area.innerHTML=`${strip}<div style="font-weight:600;font-size:14.5px;margin:12px 0 8px">${q}</div><div class="choices" id="predChoices"></div>`;
  const cw=document.getElementById('predChoices');
  shuffle(opts).forEach(o=>{const b=document.createElement('button');b.className='choice';b.dataset.name=o[1];b.innerHTML=`<span style="font-size:24px">${o[0]}</span><span>${o[1]}</span>`;
    b.onclick=()=>{if(area.dataset.done)return;area.dataset.done=1;const right=(o[2]===max);
      b.classList.add(right?'cgood':'cbad');
      if(!right)[...cw.children].forEach(btn=>{if(btn.dataset.name===winner[1])btn.classList.add('cgood');});
      const t=document.createElement('div');t.className='tally';t.innerHTML='How many of each: '+opts.map(x=>`${x[0]} ${'▪'.repeat(x[2])} ${x[2]}`).join('&nbsp;&nbsp; ');area.appendChild(t);
      if(right){fb.className='fb ok';fb.textContent=`Yes! It saw ${winner[1]} the most: ${max} times ⭐`;addStar();celebrate(area);markDone('predict');}
      else{fb.className='fb no';fb.textContent=`Not quite. It saw ${winner[1]} the most: ${max} times.`;}};
    cw.appendChild(b);});
  area.dataset.done='';
}

/* ---------- 5. Pixel painter ---------- */
let pixTarget=[];
function initPix(){do{pixTarget=Array.from({length:9},()=>Math.random()<.5?1:0);}while(pixTarget.every(v=>v===0));
  const fb=document.getElementById('pixFb');fb.textContent='';fb.className='fb';
  const tstr=pixTarget.slice(0,3).join('')+' / '+pixTarget.slice(3,6).join('')+' / '+pixTarget.slice(6,9).join('');
  const area=document.getElementById('pixArea');
  area.innerHTML=`<div style="font-size:13.5px;margin-bottom:6px">The code:</div><div class="code" style="font-size:18px">${tstr}</div><div style="font-size:13.5px;margin:12px 0 6px">Paint here:</div><div class="pix" id="pix"></div>`;
  const g=document.getElementById('pix');for(let i=0;i<9;i++){const c=document.createElement('div');c.className='cell';const name=()=>{const on=c.classList.contains('on');c.setAttribute('aria-label','Row '+(Math.floor(i/3)+1)+', square '+(i%3+1)+', '+(on?'black':'white'));};c.onclick=()=>{c.classList.toggle('on');name();};name();g.appendChild(c);}
}
function curPix(){return [...document.querySelectorAll('#pix .cell')].map(c=>c.classList.contains('on')?1:0);}
function showCode(){const v=curPix();document.getElementById('pcode').textContent=v.slice(0,3).join('')+' / '+v.slice(3,6).join('')+' / '+v.slice(6,9).join('');}
function checkPix(){const fb=document.getElementById('pixFb');const v=curPix();if(v.join('')===pixTarget.join('')){fb.className='fb ok';fb.textContent='Yes! You turned numbers into a picture ⭐';addStar();celebrate(document.getElementById('pix'));markDone('pix');}else{fb.className='fb no';fb.textContent='Not yet. 1 is black. 0 is white. Look again.';}}

/* ---------- INTEGRATION: Teach Robo a Mood Detector (one connected system) ---------- */
const J=document.getElementById('journey');
let lab={};
function startLab(){
  const happyShape=pick(['round','spiky']);const grumpyShape=happyShape==='round'?'spiky':'round';
  const train=shuffle([{shape:'round',color:'orange'},{shape:'round',color:'purple'},{shape:'spiky',color:'orange'},{shape:'spiky',color:'purple'}]);
  lab={happyShape,grumpyShape,train,labels:[null,null,null,null],rule:null,stage:1,featShown:null,predShown:null,test:null};
  renderLab();
}
function monHTML(m,big){return `<span class="mon ${m.shape} ${m.color}${big?' big':''}"><i></i><i></i></span>`;}
function moodTag(m){return m==='happy'?'🙂 happy':'😠 grumpy';}
function setMood(i,mood){lab.labels[i]=mood;renderLab();}
function shapeMood(shape){const a=lab.train.map((m,i)=>m.shape===shape?lab.labels[i]:null).filter(Boolean);return a.length&&a.every(x=>x===a[0])?a[0]:null;}
function teachRobo(){const r=shapeMood('round'),s=shapeMood('spiky');const fb=document.getElementById('labFb');
  if(!r||!s||r===s){fb.className='fb no';fb.textContent='Robo is confused! Make '+lab.happyShape+' ones happy and '+lab.grumpyShape+' ones grumpy.';return;}
  lab.rule={round:r,spiky:s};lab.stage=1.5;addStar();renderLab();}
function guessFeat(f){lab.featShown=f;renderLab();}
function toPattern(){lab.stage=2;renderLab();}
function toStage3(){lab.stage=3;renderLab();}
function predMood(m){lab.predShown=m;renderLab();}
function toStage4(){lab.stage=4;renderLab();}
function labChoice(ok,btn){if(ok){btn.classList.add('cgood');lab.stage=5;addStar();renderLab();}else{btn.classList.add('cbad');setTimeout(()=>btn.classList.remove('cbad'),550);}}
function prog(p){return `<div class="prog"><i style="width:${p}%"></i></div>`;}
function renderLab(){
  if(lab.stage===1){
    const ready=lab.labels.every(Boolean);
    const cards=lab.train.map((m,i)=>`<div class="trainrow">${monHTML(m)}<span style="font-size:13px;color:#52577A">${m.color==='orange'?'an':'a'} ${m.color} ${m.shape} monster</span><span class="moodbtns"><button class="mini ${lab.labels[i]==='happy'?'selh':''}" onclick="setMood(${i},'happy')">🙂 Happy</button><button class="mini ${lab.labels[i]==='grumpy'?'selg':''}" onclick="setMood(${i},'grumpy')">😠 Grumpy</button></span></div>`).join('');
    J.innerHTML=prog(15)+`<div class="step"><h3>Step 1 · You teach Robo 🤖</h3><p class="cprompt">A <b>${lab.happyShape}</b> monster is <b>happy</b>. A <b>${lab.grumpyShape}</b> monster is <b>grumpy</b>. Show Robo!</p>${cards}<div class="fb" id="labFb"></div><button class="btn" ${ready?'':'disabled'} onclick="teachRobo()">Teach Robo →</button></div>`;
  } else if(lab.stage===1.5){
    J.innerHTML=prog(30)+`<div class="step"><div class="robobox"><span class="rob">🎉</span><span><b>You taught Robo!</b> It found a rule from your examples.</span></div><button class="btn" onclick="toPattern()">Next →</button></div>`;
    const r=J.getBoundingClientRect();confetti(r.left+r.width/2,r.top+50);
  } else if(lab.stage===2){
    const hs=lab.rule.round==='happy'?'round':'spiky',gs=hs==='round'?'spiky':'round';
    const byc=c=>lab.train.map((m,i)=>m.color===c?lab.labels[i]:null).filter(Boolean).map(moodTag).join(' and ');
    let body;
    if(!lab.featShown){
      body=`<p class="cprompt">What helped Robo guess: <b>shape</b> or <b>colour</b>?</p><div class="row"><button class="choice" onclick="guessFeat('shape')">⬤ ★ Shape</button><button class="choice" onclick="guessFeat('color')">🟠 🟣 Colour</button></div>`;
    } else {
      const correct=lab.featShown==='shape';
      body=`<div class="robobox"><span class="rob">🤖</span><span>${correct?'Yes! I used <b>shape</b>.':'Not this time. I used <b>shape</b>.'} The <b>${hs}</b> ones were happy. The <b>${gs}</b> ones were grumpy. Colour did not help me.</span></div><button class="btn" onclick="toStage3()">See Robo predict →</button>`;
    }
    J.innerHTML=prog(45)+`<div class="step"><h3>Step 2 · Robo finds the pattern</h3>${body}</div>`;
  } else if(lab.stage===3){
    if(!lab.test)lab.test={shape:pick(['round','spiky']),color:'green'};
    const t=lab.test,robo=lab.rule[t.shape];
    let body;
    if(!lab.predShown){
      body=`<p class="cprompt">A new green monster! What will Robo guess?</p><div style="text-align:center;margin:10px 0">${monHTML(t,true)}<div style="font-size:13px;color:#52577A;margin-top:4px">a ${t.color} ${t.shape} monster</div></div><div class="row" style="justify-content:center"><button class="choice" onclick="predMood('happy')">🙂 Happy</button><button class="choice" onclick="predMood('grumpy')">😠 Grumpy</button></div>`;
    } else {
      const right=lab.predShown===robo;
      body=`<div style="text-align:center;margin:10px 0">${monHTML(t,true)}</div><div class="robobox"><span class="rob">🤖</span><span>${right?'You are right! ':'Look again. '}It is <b>${t.shape}</b>, so I guess <b>${moodTag(robo)}</b>.</span></div><button class="btn" onclick="toStage4()">One last test →</button>`;
    }
    J.innerHTML=prog(72)+`<div class="step"><h3>Step 3 · Robo predicts the unseen</h3>${body}</div>`;
  } else if(lab.stage===4){
    const t={shape:'gem',color:pick(['orange','purple','green'])};
    J.innerHTML=prog(90)+`<div class="step"><h3>Step 4 · When Robo is not sure</h3><p class="cprompt">A <b>new shape</b>! Robo has never seen it. What should Robo do?</p><div style="text-align:center;margin:10px 0">${monHTML(t,true)}</div><div class="row" id="r4" style="flex-direction:column"></div></div>`;
    const opts=shuffle([['🙂 Just say happy',false],['🤔 Ask a person',true],['🎲 Make it up',false]]);
    const r4=document.getElementById('r4');
    opts.forEach(o=>{const b=document.createElement('button');b.className='choice';b.style.width='100%';b.textContent=o[0];b.onclick=()=>labChoice(o[1],b);r4.appendChild(b);});
  } else {
    J.innerHTML=`<div class="done"><div class="big">🤖🎉</div><h3>You built a real little AI!</h3><p>Robo <b>learned</b> from you. It made a <b>guess</b>. And it <b>asked</b> when it was not sure.</p><button class="btn" onclick="startLab()">Build another Robo</button></div>`;
    const r=J.getBoundingClientRect();confetti(r.left+r.width/2,r.top+60);
  }
}

/* ---------- 6. Keep it Private (responsibility) ---------- */
const PRIV_ITEMS=[
 ['🎨','your favourite colour',true,'A fun fact. OK to share.'],
 ['🏠','your home address',false,'It tells strangers where you live.'],
 ['🎮','your favourite game',true,'A fun fact. OK to share.'],
 ['🏫','your school name',false,'It tells strangers where to find you.'],
 ['🤳','a photo of your face',false,'Ask a grown-up you trust first.'],
 ['🐶','your pet\'s name',true,'A fun fact. But never use it as a password!'],
 ['🔑','your password',false,'Never share a password.'],
 ['🦋','your favourite animal',true,'A fun fact. OK to share.']
];
function initPriv(){const fb=document.getElementById('privFb');fb.textContent='';fb.className='fb';
  const items=shuffle(PRIV_ITEMS).slice(0,3);const picks=[];
  const wrap=document.getElementById('privArea');wrap.innerHTML='';
  document.getElementById('privSubmit').disabled=false;
  items.forEach((it,idx)=>{const box=document.createElement('div');box.className='itembox';
    box.innerHTML=`<div class="item"><span class="em">${it[0]}</span><span>${it[1]}</span><span class="opts"><button class="mini" data-c="1">🟢 OK to share</button><button class="mini" data-c="0">🔒 Private</button></span></div><div class="why hide"></div>`;
    const btns=box.querySelectorAll('.mini');
    btns.forEach(btn=>btn.onclick=()=>{if(box.dataset.locked)return;picks[idx]=(btn.dataset.c==='1');btns.forEach(x=>x.classList.remove('sel'));btn.classList.add('sel');});
    wrap.appendChild(box);});
  window._priv={items,picks,wrap,fb};
}
function submitPriv(){const st=window._priv;if(!st)return;const items=st.items,picks=st.picks,wrap=st.wrap,fb=st.fb;
  if(picks.length<items.length||picks.includes(undefined)){fb.className='fb no';fb.textContent='Pick an answer for all 3 first!';return;}
  let correct=0;
  [...wrap.children].forEach((box,idx)=>{box.dataset.locked=1;const it=items[idx];const chosen=picks[idx];const right=(chosen===it[2]);
    const btns=box.querySelectorAll('.mini');const sel=[...btns].find(b=>(b.dataset.c==='1')===chosen);
    sel.classList.remove('sel');sel.classList.add(right?'good':'bad');if(right)correct++;
    const why=box.querySelector('.why');why.classList.remove('hide');why.classList.add(right?'ok':'no');
    why.innerHTML=(right?'✓ ':'✗ ')+(it[2]?'<b>OK to share.</b> ':'<b>Private.</b> ')+it[3];});
  document.getElementById('privSubmit').disabled=true;
  if(correct===items.length){fb.className='fb ok';fb.textContent='Perfect! '+correct+'/'+items.length+' 🎉';addStar();celebrate(wrap);markDone('privacy');}
  else{fb.className='fb no';fb.textContent='You got '+correct+'/'+items.length+'. Tap Try another.';}
}

initSort();initCode();initRobot();initPredict();initPix();initPriv();startLab();updateConsol();
