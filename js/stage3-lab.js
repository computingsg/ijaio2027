let stars=0;
function addStar(){stars++;document.getElementById('stars').textContent='⭐ '+stars;}
function confetti(x,y){const e=['⭐','🎉','✨','🌟','💛'];for(let i=0;i<8;i++){const s=document.createElement('div');s.className='conf';s.textContent=e[i%e.length];s.style.left=(x+(Math.random()*80-40))+'px';s.style.top=y+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),1100);}}
function celebrate(el){const r=el.getBoundingClientRect();confetti(r.left+r.width/2,r.top);}
function showTab(t){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));document.getElementById('consol').classList.toggle('hide',t!=='consol');document.getElementById('integ').classList.toggle('hide',t!=='integ');}
const pick=a=>a[Math.floor(Math.random()*a.length)], shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);

const CONSOL_TOTAL=7;const consolDone=new Set();
function markDone(id){if(consolDone.has(id))return;consolDone.add(id);updateConsol();}
function updateConsol(){const n=consolDone.size;const bar=document.getElementById('consolBar');if(bar)bar.style.width=(n/CONSOL_TOTAL*100)+'%';const m=document.getElementById('consolMsg');if(m)m.textContent=n+' of '+CONSOL_TOTAL+' activities solved';
  if(n>=CONSOL_TOTAL){const d=document.getElementById('consolDone');if(d&&d.classList.contains('hide')){d.classList.remove('hide');d.innerHTML='🌟 Excellent work! You completed every practice activity and you are reasoning like a real AI builder. Now take on the <b>Integrate</b> tab and build a classifier of your own.';confetti(window.innerWidth/2,110);}}}

/* ---------- 1. Meaning as Coordinates (embeddings, P1) ---------- */
const EMB_SETS=[
 {xlab:'land animal',ylab:'water animal',query:['🦦','otter'],spots:[[5,7],[6,7],[5,8],[6,8]],words:[['🐶','dog',8,1],['🐟','fish',1,9],['🦭','seal',4,8],['🐱','cat',9,2],['🦆','duck',3,6]]},
 {xlab:'sweetness',ylab:'sourness',query:['🍊','orange'],spots:[[7,5],[8,5],[8,4],[7,6]],words:[['🍬','candy',9,1],['🍋','lemon',2,9],['🍓','strawberry',7,4],['🥒','pickle',1,7],['🍇','grape',6,3]]},
 {xlab:'how hot',ylab:'how spicy',query:['🍲','curry'],spots:[[8,6],[7,6],[9,6],[8,7]],words:[['🍦','ice cream',1,1],['🌶️','chilli',5,9],['☕','tea',9,1],['🍜','ramen',8,4],['🥗','salad',2,2]]},
 {xlab:'how fast',ylab:'how big',query:['🐆','cheetah'],spots:[[9,5],[10,5],[9,6],[10,6]],words:[['🐌','snail',1,2],['🐘','elephant',2,9],['🐇','rabbit',8,2],['🐎','horse',7,6],['🐢','tortoise',1,4]]}
];
let embState={};
function dist(a,b,c,d){return Math.abs(a-c)+Math.abs(b-d);}
function initEmb(){
  // pick a sensible position for the query word (a cheetah is always fast, a curry is always hot)
  let set,q,nearest,tries=0;
  do{
    set=pick(EMB_SETS);
    q=pick(set.spots);
    const [qx,qy]=q;
    const ds=set.words.map((w,i)=>({i,d:dist(qx,qy,w[2],w[3])}));
    nearest=ds.slice().sort((a,b)=>a.d-b.d);
    tries++;
    // require a clear single winner
  }while(tries<200 && nearest[0].d===nearest[1].d);
  embState={set,q,nearestIdx:nearest[0].i,picked:null,done:false};
  document.getElementById('embCheck').disabled=false;
  const fb=document.getElementById('embFb');fb.textContent='';fb.className='fb';
  drawEmb();
}
function drawEmb(){
  const {set,q,picked,done}=embState;
  const W=300,H=240,pad=34;
  const sx=v=>pad+(v/10)*(W-pad-12);
  const sy=v=>H-pad-(v/10)*(H-pad-26);
  let svg=`<svg viewBox="0 0 ${W} ${H}">`;
  // axes
  svg+=`<line x1="${pad}" y1="${H-pad}" x2="${W-6}" y2="${H-pad}" stroke="#D9AFB5" stroke-width="2"/>`;
  svg+=`<line x1="${pad}" y1="${H-pad}" x2="${pad}" y2="14" stroke="#D9AFB5" stroke-width="2"/>`;
  svg+=`<text x="${(W+pad)/2}" y="${H-8}" font-size="11" fill="#52577A" text-anchor="middle" font-family="Inter">${set.xlab} →</text>`;
  svg+=`<text x="14" y="${(H-pad)/2}" font-size="11" fill="#52577A" text-anchor="middle" font-family="Inter" transform="rotate(-90 14 ${(H-pad)/2})">${set.ylab} →</text>`;
  set.words.forEach((w,i)=>{
    const cx=sx(w[2]),cy=sy(w[3]);
    let cls='#7A8EF0';
    if(done&&i===embState.nearestIdx)cls='#1F8A58';
    if(done&&picked===i&&i!==embState.nearestIdx)cls='#D63385';
    svg+=`<g style="cursor:pointer" onclick="pickEmb(${i})">`;
    svg+=`<circle cx="${cx}" cy="${cy}" r="${picked===i?11:9}" fill="${cls}" stroke="#FFFFFF" stroke-width="2"/>`;
    svg+=`<text x="${cx}" y="${cy-13}" font-size="11" fill="#2A1417" text-anchor="middle" font-family="Inter" font-weight="600">${w[0]} ${w[1]}</text>`;
    if(done)svg+=`<text x="${cx}" y="${cy+20}" font-size="9" fill="#52577A" text-anchor="middle" font-family="JetBrains Mono">d=${dist(q[0],q[1],w[2],w[3])}</text>`;
    svg+=`</g>`;
  });
  // query
  const qcx=sx(q[0]),qcy=sy(q[1]);
  svg+=`<rect x="${qcx-8}" y="${qcy-8}" width="16" height="16" rx="3" fill="#12A587" stroke="#FFFFFF" stroke-width="2" transform="rotate(45 ${qcx} ${qcy})"/>`;
  svg+=`<text x="${qcx}" y="${qcy-13}" font-size="11" fill="#0C6D5A" text-anchor="middle" font-family="Inter" font-weight="700">${set.query[0]} ${set.query[1]}?</text>`;
  svg+=`</svg>`;
  document.getElementById('embArea').innerHTML=`<div style="font-size:13px;color:#3C405B;margin-bottom:4px">Query word: <b>${set.query[1]}</b> at (${q[0]}, ${q[1]}). Which plotted word is closest?</div><div class="plot">${svg}</div>`;
}
function pickEmb(i){if(embState.done)return;embState.picked=i;drawEmb();}
function checkEmb(){
  const st=embState;const fb=document.getElementById('embFb');
  if(st.picked===null){fb.className='fb no';fb.textContent='Click a plotted word first.';return;}
  st.done=true;document.getElementById('embCheck').disabled=true;drawEmb();
  const near=st.set.words[st.nearestIdx],q=st.q;
  const lines=st.set.words.map(w=>`${w[1]}: |${q[0]}-${w[2]}| + |${q[1]}-${w[3]}| = ${dist(q[0],q[1],w[2],w[3])}`).join('  •  ');
  const picked=st.set.words[st.picked];
  const work=`<div class="work">Distance = gap on each axis added up.<br>${lines}<br>Smallest distance wins: <b>${near[1]}</b> (d=${dist(q[0],q[1],near[2],near[3])}).</div>`;
  if(st.picked===st.nearestIdx){fb.className='fb ok';fb.textContent='Correct! '+near[1]+' is nearest, so it is the most similar in meaning ⭐';addStar();celebrate(document.getElementById('embArea'));markDone('emb');}
  else{fb.className='fb no';fb.textContent='Not quite. You picked '+picked[1]+', but '+near[1]+' has the smaller total distance.';}
  document.getElementById('embArea').insertAdjacentHTML('beforeend',work);
}

/* ---------- 2. Next-Word Machine (P2/P3) ---------- */
const NW_SETS=[
 {ctx:'thank',rows:[['you',7],['goodness',3],['them',1]]},
 {ctx:'once upon a',rows:[['time',9],['hill',2],['midnight',1]]},
 {ctx:'I would like to',rows:[['order',4],['know',6],['leave',2]]},
 {ctx:'the weather is',rows:[['nice',5],['changing',3],['terrible',2]]},
 {ctx:'see you',rows:[['later',6],['soon',4],['around',2]]}
];
let nwState={};
function initNW(){
  const set=pick(NW_SETS);
  // jumble row order so position is not a cue
  const rows=shuffle(set.rows.map((r,i)=>[r[0],r[1]]));
  const max=Math.max(...rows.map(r=>r[1]));
  nwState={ctx:set.ctx,rows,max,picked:null,done:false};
  document.getElementById('nwCheck').disabled=false;
  const fb=document.getElementById('nwFb');fb.textContent='';fb.className='fb';
  let tbl=`<table class="freq"><tr><th>word seen after "${set.ctx}"</th><th class="cnt">times</th></tr>`;
  rows.forEach(r=>{tbl+=`<tr><td>${r[0]}</td><td class="cnt">${r[1]}</td></tr>`;});
  tbl+=`</table>`;
  const chips=rows.map(r=>`<button class="wordchip" data-w="${r[0]}" onclick="pickNW('${r[0]}')">${r[0]}</button>`).join('');
  document.getElementById('nwArea').innerHTML=`<div style="font-size:13.5px;color:#3C405B;margin-bottom:4px">In the training text, here is what followed <b>"${set.ctx}"</b>:</div>${tbl}<div style="font-weight:600;font-size:14px;margin:10px 0 4px">"${set.ctx} ___" : which word comes next?</div><div>${chips}</div>`;
}
function pickNW(w){if(nwState.done)return;nwState.picked=w;document.querySelectorAll('#nwArea .wordchip').forEach(c=>c.classList.toggle('sel',c.dataset.w===w));document.querySelectorAll('#nwArea .wordchip').forEach(c=>c.style.borderColor=c.dataset.w===w?'#7A8EF0':'');}
function checkNW(){
  const st=nwState;const fb=document.getElementById('nwFb');
  if(!st.picked){fb.className='fb no';fb.textContent='Pick a word first.';return;}
  st.done=true;document.getElementById('nwCheck').disabled=true;
  const winner=st.rows.find(r=>r[1]===st.max);
  document.querySelectorAll('#nwArea .wordchip').forEach(c=>{c.style.borderColor='';if(c.dataset.w===winner[0])c.classList.add('cgood');else if(c.dataset.w===st.picked)c.classList.add('cbad');});
  if(st.picked===winner[0]){fb.className='fb ok';fb.textContent='Right! "'+winner[0]+'" followed most often ('+st.max+'), so the model bets on it ⭐';addStar();celebrate(document.getElementById('nwArea'));markDone('nw');}
  else{fb.className='fb no';fb.textContent='Not quite. "'+winner[0]+'" appeared '+st.max+' times, the most, so that is the model\'s top guess.';}
  document.getElementById('nwArea').insertAdjacentHTML('beforeend',`<div class="work">A language model does not know what is true. It predicts the <b>most likely next token</b> from patterns it counted in text. Most common after "${st.ctx}" was <b>${winner[0]}</b>, so that is its pick.</div>`);
}

/* ---------- 3. Trust, but Verify (P5) ---------- */
const TV_SETS=[
 {
  claims:[
   {text:'A spider is an insect.',false:true},
   {text:'Spiders have eight legs, not six.',false:false}
  ],
  counters:[['🕷️','Spiders have 8 legs; insects have 6, so a spider is not an insect.',true],
            ['🐝','A bee is an insect with 6 legs.',false],
            ['🌐','A spider builds a web.',false]]
 },
 {
  claims:[
   {text:'A tomato is a vegetable, never a fruit.',false:true},
   {text:'Botanically, a tomato is a fruit because it grows from a flower and holds seeds.',false:false}
  ],
  counters:[['🍅','A tomato grows from the flower and contains seeds, which makes it a fruit in botany.',true],
            ['🥕','A carrot is a root vegetable.',false],
            ['🍳','Tomatoes are used in cooking.',false]]
 },
 {
  claims:[
   {text:'All birds can fly.',false:true},
   {text:'Penguins are birds, yet they cannot fly.',false:false}
  ],
  counters:[['🐧','A penguin is a bird that cannot fly, so not all birds fly.',true],
            ['🦅','An eagle is a bird that flies very well.',false],
            ['✈️','Aeroplanes fly without being birds.',false]]
 },
 {
  claims:[
   {text:'The Sun goes around the Earth.',false:true},
   {text:'The Earth orbits the Sun, taking about one year.',false:false}
  ],
  counters:[['🌍','The Earth orbits the Sun once a year, not the other way round.',true],
            ['🌙','The Moon orbits the Earth.',false],
            ['☀️','The Sun is very hot.',false]]
 }
];
let tvState={};
function initTV(){
  const set=pick(TV_SETS);
  const order=shuffle([0,1]);
  const counters=shuffle(set.counters.slice());
  tvState={set,order,counters,claimPick:null,counterPick:null,done:false};
  document.getElementById('tvSubmit').disabled=false;
  const fb=document.getElementById('tvFb');fb.textContent='';fb.className='fb';
  const claimsHTML=order.map(ci=>`<button class="choice" style="width:100%;align-items:flex-start;text-align:left" data-ci="${ci}" onclick="pickClaim(${ci})"><span style="font-size:11px;color:#52577A">claim</span><span>"${set.claims[ci].text}"</span></button>`).join('');
  const countHTML=counters.map((c,k)=>`<button class="choice" style="width:100%;align-items:flex-start;text-align:left" data-k="${k}" onclick="pickCounter(${k})"><span>${c[0]} ${c[1]}</span></button>`).join('');
  document.getElementById('tvArea').innerHTML=`<div class="robobox"><span class="rob">🤖</span><span>I am a confident chatbot. Here are two statements I am sure about.</span></div><div style="font-weight:600;font-size:13.5px;margin:8px 0 4px">1. Which statement is <b>false</b>?</div><div style="display:flex;flex-direction:column;gap:8px">${claimsHTML}</div><div style="font-weight:600;font-size:13.5px;margin:12px 0 4px">2. Which fact is the best <b>counterexample</b> that disproves it?</div><div style="display:flex;flex-direction:column;gap:8px">${countHTML}</div>`;
}
function pickClaim(ci){if(tvState.done)return;tvState.claimPick=ci;document.querySelectorAll('#tvArea [data-ci]').forEach(b=>b.classList.toggle('sel',+b.dataset.ci===ci));document.querySelectorAll('#tvArea [data-ci]').forEach(b=>b.style.borderColor=+b.dataset.ci===ci?'#7A8EF0':'');}
function pickCounter(k){if(tvState.done)return;tvState.counterPick=k;document.querySelectorAll('#tvArea [data-k]').forEach(b=>b.style.borderColor=+b.dataset.k===k?'#7A8EF0':'');}
function submitTV(){
  const st=tvState;const fb=document.getElementById('tvFb');
  if(st.claimPick===null||st.counterPick===null){fb.className='fb no';fb.textContent='Answer both questions first.';return;}
  st.done=true;document.getElementById('tvSubmit').disabled=true;
  const falseIdx=st.set.claims.findIndex(c=>c.false);
  const correctCounter=st.counters.findIndex(c=>c[2]);
  const claimOK=st.claimPick===falseIdx;
  const countOK=st.counterPick===correctCounter;
  document.querySelectorAll('#tvArea [data-ci]').forEach(b=>{b.style.borderColor='';const ci=+b.dataset.ci;if(ci===falseIdx)b.classList.add('cgood');else if(ci===st.claimPick)b.classList.add('cbad');});
  document.querySelectorAll('#tvArea [data-k]').forEach(b=>{b.style.borderColor='';const k=+b.dataset.k;if(k===correctCounter)b.classList.add('cgood');else if(k===st.counterPick)b.classList.add('cbad');});
  const falseClaim=st.set.claims[falseIdx].text,goodC=st.counters[correctCounter][1];
  if(claimOK&&countOK){fb.className='fb ok';fb.textContent='Both right! You verified instead of trusting ⭐';addStar();celebrate(document.getElementById('tvArea'));markDone('tv');}
  else{fb.className='fb no';fb.textContent='Close. The false claim was "'+falseClaim+'"';}
  document.getElementById('tvArea').insertAdjacentHTML('beforeend',`<div class="work">A fluent model can state a false claim as confidently as a true one, because it generates likely-sounding language, not checked facts. The false claim here was <b>"${falseClaim}"</b>. A single counterexample (<b>${goodC}</b>) is enough to disprove an "all" or "never" claim. Always verify.</div>`);
}

/* ---------- 4. Tune the Threshold (P2/P5) ---------- */
// Each subject line has a fixed, sensible label. Every round uses 4 spam and 4 good emails.
const TH_SPAM=['Win a FREE prize!!!','URGENT: claim your refund','You have won $1000','Cheap meds click here','Verify your account now'];
const TH_GOOD=['Lunch tomorrow?','Project notes attached','Grandma says hi','Football on Saturday','Library book is due'];
let thState={};
function initTh(){
  // each email: actual spam (true) or not, plus a model confidence score 0-100 that spam scores high but with overlap
  const pool=shuffle([
    ...shuffle(TH_SPAM.slice()).slice(0,4).map(name=>({name,spam:true})),
    ...shuffle(TH_GOOD.slice()).slice(0,4).map(name=>({name,spam:false}))
  ]);
  const emails=pool.map(({name,spam})=>{
    let score;
    if(spam) score=40+Math.floor(Math.random()*55); // 40-94, mostly high but some borderline
    else score=8+Math.floor(Math.random()*52);      // 8-59, mostly low but some borderline
    return {name,spam,score};
  });
  // guarantee overlap so no perfect cutoff exists
  if(!emails.some(e=>!e.spam&&e.score>=40)) emails.find(e=>!e.spam).score=52;
  if(!emails.some(e=>e.spam&&e.score<55)) emails.find(e=>e.spam).score=46;
  thState={emails,thr:50};
  document.getElementById('thArea').innerHTML=`<div class="slidewrap"><div style="display:flex;justify-content:space-between;font-size:12px;color:#52577A"><span>let more through</span><span>bin more</span></div><input type="range" min="0" max="100" value="50" id="thSlider" aria-label="Spam threshold" oninput="moveTh(this.value)"><div style="text-align:center;font-family:'JetBrains Mono',monospace;font-weight:700;color:var(--deep)">Threshold: <span id="thVal">50</span> (bin if score is this or higher)</div></div><div id="thBoard"></div><div id="thList"></div>`;
  drawTh();
}
function moveTh(v){thState.thr=+v;thState.moved=true;document.getElementById('thVal').textContent=v;drawTh();}
function drawTh(){
  const {emails,thr}=thState;
  let caught=0,flagged=0,missed=0,goodSafe=0;
  emails.forEach(e=>{const binned=e.score>=thr;if(e.spam&&binned)caught++;if(!e.spam&&binned)flagged++;if(e.spam&&!binned)missed++;if(!e.spam&&!binned)goodSafe++;});
  const totalSpam=emails.filter(e=>e.spam).length;
  const board=`<div class="scoreboard"><div class="scell"><b>${caught}/${totalSpam}</b><small>spam caught</small></div><div class="scell"><b>${missed}</b><small>spam missed 😟</small></div><div class="scell"><b>${flagged}</b><small>good mail wrongly binned 😠</small></div></div>`;
  document.getElementById('thBoard').innerHTML=board;
  const list=emails.slice().sort((a,b)=>b.score-a.score).map(e=>{
    const binned=e.score>=thr;
    let cls='',verdict='';
    if(e.spam&&binned){cls='caught';verdict='caught ✓';}
    else if(!e.spam&&binned){cls='flagged';verdict='wrongly binned ✗';}
    else if(e.spam&&!binned){cls='miss';verdict='missed spam ✗';}
    else{verdict='kept (good) ✓';}
    const tag=e.spam?'spam':'not spam';
    return `<div class="mailrow ${cls}"><span class="score">${e.score}</span><span>${e.name} <i style="color:#5F6488;font-size:11px">(${tag})</i></span><span class="verdict">${verdict}</span></div>`;
  }).join('');
  document.getElementById('thList').innerHTML=list;
  const fb=document.getElementById('thFb');
  if(flagged===0&&missed===0){fb.className='fb ok';fb.textContent='A perfect cut this time! But move the slider: real data usually overlaps, and then no cutoff is perfect.';if(thState.moved&&!consolDone.has('th')){addStar();markDone('th');fb.textContent+=' You explored the trade-off ⭐';}}
  else if(thr<=20){fb.className='fb no';fb.textContent='Low threshold: you catch almost all spam, but lots of good mail gets binned. Annoying!';}
  else if(thr>=80){fb.className='fb no';fb.textContent='High threshold: good mail is safe, but plenty of spam sneaks through.';}
  else{fb.className='fb';fb.style.color='#4A4F6F';fb.textContent='Raise the threshold to spare good mail but miss more spam; lower it to catch more spam but bin good mail. There is no perfect cutoff.';if(thState.moved&&!consolDone.has('th')){addStar();markDone('th');fb.textContent+=' You explored the trade-off ⭐';}}
}

/* ---------- 5. Rules vs Learning from Data (P2) ---------- */
const RL_TASKS=[
 {task:'Convert a temperature from Celsius to Fahrenheit.',answer:'rule',
  why:'There is one exact formula, F = C times 9/5 plus 32, that always gives the right answer. Fixed, well-defined logic like this is best written as a rule, not learned from examples.'},
 {task:'Check whether a given year is a leap year.',answer:'rule',
  why:'The leap-year test is a fixed set of conditions about dividing by 4, 100 and 400. Because the logic is exact and never changes, a short rule handles every case perfectly.'},
 {task:'Work out the change owed when a customer pays for an item.',answer:'rule',
  why:'This is plain arithmetic: amount paid minus price. One clear calculation covers every case, so a rule is the natural fit.'},
 {task:'Recognise handwritten digits from photos of people\'s writing.',answer:'learn',
  why:'Everyone writes a "7" or "4" a little differently, so there is no neat rule that fits all the messy variations. Showing the system many labelled examples lets it learn the patterns.'},
 {task:'Decide whether an email is spam, using many past emails marked spam or not.',answer:'learn',
  why:'Spam keeps changing and has no single fixed definition. With many labelled examples the system can learn the patterns that tend to mark spam, which a hand-written rule would struggle to capture.'},
 {task:'Tell whether a photo contains a cat or a dog.',answer:'learn',
  why:'Cats and dogs vary hugely in colour, pose and lighting, so no simple rule separates them. Learning from many labelled photos captures these messy patterns far better.'},
 {task:'Predict how much a house will sell for from past sales data.',answer:'learn',
  why:'Price depends on many overlapping factors with no exact formula. Learning patterns from lots of past sales fits this messy, example-rich problem better than a fixed rule.'}
];
let rlState={};
function initRL(){
  const t=pick(RL_TASKS);
  // randomise which option appears first so the correct position varies
  const opts=shuffle([
    {val:'rule',label:'Write a rule',desc:'fixed, well-defined logic'},
    {val:'learn',label:'Learn from data',desc:'patterns from many examples'}
  ]);
  rlState={t,opts,picked:null,done:false};
  document.getElementById('rlCheck').disabled=false;
  const fb=document.getElementById('rlFb');fb.textContent='';fb.className='fb';
  const choicesHTML=opts.map(o=>`<button class="choice" style="width:100%;align-items:flex-start;text-align:left" data-v="${o.val}" onclick="pickRL('${o.val}')"><span style="font-weight:700">${o.label}</span><span style="font-size:11.5px;color:#52577A">${o.desc}</span></button>`).join('');
  document.getElementById('rlArea').innerHTML=`<div class="robobox"><span class="rob">🧩</span><span>Task: <b>${t.task}</b></span></div><div style="font-weight:600;font-size:13.5px;margin:4px 0">Which approach fits this task better?</div><div style="display:flex;flex-direction:column;gap:8px">${choicesHTML}</div>`;
}
function pickRL(v){if(rlState.done)return;rlState.picked=v;document.querySelectorAll('#rlArea [data-v]').forEach(b=>b.style.borderColor=b.dataset.v===v?'#7A8EF0':'');}
function checkRL(){
  const st=rlState;const fb=document.getElementById('rlFb');
  if(!st.picked){fb.className='fb no';fb.textContent='Choose an approach first.';return;}
  st.done=true;document.getElementById('rlCheck').disabled=true;
  const correct=st.t.answer;
  document.querySelectorAll('#rlArea [data-v]').forEach(b=>{b.style.borderColor='';const v=b.dataset.v;if(v===correct)b.classList.add('cgood');else if(v===st.picked)b.classList.add('cbad');});
  const goodName=correct==='rule'?'Write a rule':'Learn from data';
  if(st.picked===correct){fb.className='fb ok';fb.textContent='Correct! '+goodName+' is the better fit here ⭐';addStar();celebrate(document.getElementById('rlArea'));markDone('rl');}
  else{fb.className='fb no';fb.textContent='Not quite. The better fit here is to '+goodName.toLowerCase()+'.';}
  document.getElementById('rlArea').insertAdjacentHTML('beforeend',`<div class="work">Rules suit fixed, well-defined logic; learning from data suits messy patterns with many examples. ${st.t.why}</div>`);
}

/* ---------- 6. Build the ML Pipeline (workflow, Outcome 2.3) ---------- */
const PL_STEPS=[
 {id:0,icon:'📥',label:'Collect data'},
 {id:1,icon:'🧹',label:'Clean and prepare the data'},
 {id:2,icon:'🏋️',label:'Train the model'},
 {id:3,icon:'🧪',label:'Test on unseen data'},
 {id:4,icon:'🚀',label:'Deploy and monitor'}
];
let plState={};
function initPipeline(){
  // shuffle but ensure the pool is not already in the correct order
  let pool;
  do{ pool=shuffle(PL_STEPS.map(s=>s.id)); }while(pool.every((v,i)=>v===i));
  plState={pool,placed:[],done:false};
  const fb=document.getElementById('plFb');fb.textContent='';fb.className='fb';
  drawPipeline();
}
function plLabel(id){const s=PL_STEPS[id];return s.icon+' '+s.label;}
function drawPipeline(){
  const st=plState;
  const poolChips=st.pool.map(id=>{
    const used=st.placed.includes(id);
    return `<button class="mini" ${used?'disabled':''} style="${used?'opacity:.4':''}" onclick="placeStep(${id})">${plLabel(id)}</button>`;
  }).join('');
  const list=st.placed.length
    ? st.placed.map((id,k)=>`<div class="mailrow"><span class="score">${k+1}</span><span>${plLabel(id)}</span></div>`).join('')
    : `<div style="font-size:12.5px;color:#5F6488">Empty so far. Tap a step above to add it.</div>`;
  document.getElementById('plArea').innerHTML=
    `<div style="font-size:13px;color:#3C405B;margin-bottom:4px">Steps to order (tap in sequence):</div>`+
    `<div class="row" style="margin-bottom:10px">${poolChips}</div>`+
    `<div style="font-weight:600;font-size:13.5px;margin:4px 0">Your pipeline:</div>${list}`;
}
function placeStep(id){
  const st=plState;
  if(st.done||st.placed.includes(id))return;
  st.placed.push(id);
  drawPipeline();
  if(st.placed.length===PL_STEPS.length)checkPipeline();
}
function checkPipeline(){
  const st=plState;const fb=document.getElementById('plFb');
  st.done=true;
  const correct=st.placed.every((v,i)=>v===i);
  if(correct){
    fb.className='fb ok';fb.textContent='Correct order! That is exactly how a model is built ⭐';
    addStar();celebrate(document.getElementById('plArea'));markDone('pipeline');
    document.getElementById('plArea').insertAdjacentHTML('beforeend',
      `<div class="work">The order matters: you cannot <b>train</b> before the data is <b>collected and cleaned</b>, messy data teaches the model the wrong patterns. And you must <b>test on unseen data</b> before you <b>deploy</b>, so you know it works on examples it has never met, not just the ones it memorised.</div>`);
  } else {
    // find first wrong position to explain the rule broken
    let msg='';
    const pos=id=>st.placed.indexOf(id);
    if(pos(2)<pos(1)) msg='You placed Train before Clean and prepare. You cannot train on data you have not cleaned yet.';
    else if(pos(2)<pos(0)) msg='You placed Train before Collect data. There is nothing to train on until data is collected.';
    else if(pos(4)<pos(3)) msg='You placed Deploy before Test on unseen data. Never deploy a model before checking it on examples it has not seen.';
    else if(pos(1)<pos(0)) msg='You placed Clean before Collect. You can only clean data once you have collected it.';
    else { const k=st.placed.findIndex((v,i)=>v!==i); msg='Step '+(k+1)+' is out of place. The correct flow is collect, clean, train, test, then deploy.'; }
    fb.className='fb no';fb.textContent='Not quite. '+msg+' Tap Reset to try again.';
    document.getElementById('plArea').insertAdjacentHTML('beforeend',
      `<div class="work">Right order: <b>1. Collect data, 2. Clean and prepare, 3. Train the model, 4. Test on unseen data, 5. Deploy and monitor.</b> Each step depends on the one before it.</div>`);
  }
}

/* ---------- 7. Chatbot or Agent? (agent loop & tools, Outcome 4.3) ---------- */
const AG_BANK=[
 {q:'A user types "Write me a short poem about the sea." The system replies with a poem.',
  opts:[['Plain chatbot: text in, text out',true],['Agent: it had to call a tool',false]],
  why:'Writing a poem is pure text generation. The model already has everything it needs, so no tool is called. That is a plain chatbot.'},
 {q:'A user asks "What is the weather in Tokyo right now?" To answer truthfully the system must:',
  opts:[['Call a weather tool to fetch live data',true],['Just write a sentence from what it already knows',false]],
  why:'The model was trained in the past, so it cannot know today\'s weather. An agent calls a live weather tool, then writes the answer from the real data it gets back.'},
 {q:'Which of these needs a TOOL call rather than the model just writing text?',
  opts:[['Booking a real seat on a 7pm train',true],['Explaining what a train timetable is',false]],
  why:'Booking actually changes something in the real world (a seat is reserved), which the model cannot do by itself. Explaining a concept is just text the model can produce on its own.'},
 {q:'A system reads your latest unread emails, summarises them, then sends a reply you approve. This is:',
  opts:[['An agent: it uses tools and acts in a loop',true],['A plain chatbot: only generates text',false]],
  why:'Reading inbox data and sending a reply are actions the model cannot do alone, it needs tools. Repeating sense, think, act with tools makes it an agent, not a plain chatbot.'},
 {q:'A user asks "Explain the rules of chess." The best system response is to:',
  opts:[['Generate the explanation as text, no tool needed',true],['Call a tool to look up the live chess board',false]],
  why:'The rules of chess are stable knowledge the model already holds, so it just writes them. There is no live data or action involved, so no tool is needed.'},
 {q:'Which task can a plain chatbot finish on its own, with no tool?',
  opts:[['Rewriting a paragraph in simpler words',true],['Checking if a flight is delayed today',false]],
  why:'Rewriting text is something the model does directly. Checking today\'s flight status needs live data, so that one would require a tool and make it an agent.'}
];
let agState={};
function initAgent(){
  // pick 3 distinct scenarios, shuffle option order within each
  const items=shuffle(AG_BANK.slice()).slice(0,3).map(it=>({
    q:it.q, why:it.why, opts:shuffle(it.opts.slice()), pick:null
  }));
  agState={items,done:false};
  const fb=document.getElementById('agFb');fb.textContent='';fb.className='fb';
  document.getElementById('agCheck').disabled=false;
  drawAgent();
}
function drawAgent(){
  const st=agState;
  const html=st.items.map((it,qi)=>{
    const opts=it.opts.map((o,oi)=>`<button class="choice" style="width:100%;align-items:flex-start;text-align:left" data-q="${qi}" data-o="${oi}" onclick="pickAgent(${qi},${oi})"><span>${o[0]}</span></button>`).join('');
    return `<div style="margin-bottom:14px"><div style="font-weight:600;font-size:13.5px;margin:0 0 6px">${qi+1}. ${it.q}</div><div style="display:flex;flex-direction:column;gap:8px">${opts}</div><div class="why hide" id="agWhy${qi}"></div></div>`;
  }).join('');
  document.getElementById('agArea').innerHTML=`<div class="robobox"><span class="rob">🤖</span><span>Tool = code the agent can run to fetch live data or take an action. No tool needed = the model can just write the answer.</span></div>${html}`;
}
function pickAgent(qi,oi){
  if(agState.done)return;
  agState.items[qi].pick=oi;
  document.querySelectorAll(`#agArea [data-q="${qi}"]`).forEach(b=>b.style.borderColor=(+b.dataset.o===oi)?'#7A8EF0':'');
}
function checkAgent(){
  const st=agState;const fb=document.getElementById('agFb');
  if(st.items.some(it=>it.pick===null)){fb.className='fb no';fb.textContent='Answer all three items first.';return;}
  st.done=true;document.getElementById('agCheck').disabled=true;
  let allRight=true;
  st.items.forEach((it,qi)=>{
    const correctOi=it.opts.findIndex(o=>o[1]);
    const ok=it.pick===correctOi;if(!ok)allRight=false;
    document.querySelectorAll(`#agArea [data-q="${qi}"]`).forEach(b=>{
      b.style.borderColor='';const oi=+b.dataset.o;
      if(oi===correctOi)b.classList.add('cgood');
      else if(oi===it.pick)b.classList.add('cbad');
    });
    const w=document.getElementById('agWhy'+qi);
    w.classList.remove('hide');w.classList.add(ok?'ok':'no');
    w.innerHTML=(ok?'Correct. ':'Not quite. ')+it.why;
  });
  if(allRight){fb.className='fb ok';fb.textContent='All three right! You can tell a chatbot from an agent ⭐';addStar();celebrate(document.getElementById('agArea'));markDone('agent');}
  else{fb.className='fb no';fb.textContent='Some are off. Read the notes, then tap Try another for a fresh set.';}
}

/* ---------- INTEGRATION: Build a Nearest-Neighbour Classifier ---------- */
const J=document.getElementById('journey');
let nn={};
function startNN(){
  // two classes with names; child labels 6 creatures by their feature region
  const themes=[
   {a:'Foxlings',b:'Owlets',xlab:'ear size',ylab:'tail length',ea:'🦊',eb:'🦉'},
   {a:'Pebbluns',b:'Sproutkins',xlab:'roundness',ylab:'leafiness',ea:'🪨',eb:'🌱'},
   {a:'Glimmer',b:'Splashlings',xlab:'how shiny',ylab:'how wet',ea:'✨',eb:'💧'}
  ];
  const th=pick(themes);
  // class A clusters low-x/high-y region, class B high-x/low-y region (roughly), with separable training points
  const aPts=[[2,8],[3,7],[2,6]].map(p=>({x:p[0],y:p[1]}));
  const bPts=[[8,3],[7,2],[8,4]].map(p=>({x:p[0],y:p[1]}));
  let creatures=shuffle(aPts.map(p=>({...p,truth:'A'})).concat(bPts.map(p=>({...p,truth:'B'}))));
  nn={th,creatures,labels:creatures.map(()=>null),stage:1,q2:null,q2pred:null,q3:null,q3pred:null,q4:null};
  renderNN();
}
function nnDist(a,b){return Math.round(Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2)*10)/10;}
function plotNN(extra){
  // extra: array of query markers {x,y,label}
  const W=320,H=260,pad=36;
  const sx=v=>pad+(v/10)*(W-pad-14);
  const sy=v=>H-pad-(v/10)*(H-pad-28);
  let svg=`<svg viewBox="0 0 ${W} ${H}">`;
  svg+=`<line x1="${pad}" y1="${H-pad}" x2="${W-6}" y2="${H-pad}" stroke="#D9AFB5" stroke-width="2"/>`;
  svg+=`<line x1="${pad}" y1="${H-pad}" x2="${pad}" y2="14" stroke="#D9AFB5" stroke-width="2"/>`;
  svg+=`<text x="${(W+pad)/2}" y="${H-8}" font-size="11" fill="#52577A" text-anchor="middle">${nn.th.xlab} →</text>`;
  svg+=`<text x="14" y="${(H-pad)/2}" font-size="11" fill="#52577A" text-anchor="middle" transform="rotate(-90 14 ${(H-pad)/2})">${nn.th.ylab} →</text>`;
  // training points
  nn.creatures.forEach((c,i)=>{
    const lab=nn.labels[i];
    const col=lab==='A'?'#6A3BD6':lab==='B'?'#E8970C':'#9EA3BF';
    const cx=sx(c.x),cy=sy(c.y);
    svg+=`<circle cx="${cx}" cy="${cy}" r="9" fill="${col}" stroke="#FFFFFF" stroke-width="2"/>`;
    if(lab)svg+=`<text x="${cx}" y="${cy+4}" font-size="11" fill="#FFFFFF" text-anchor="middle" font-weight="700">${lab}</text>`;
  });
  // extras (queries + connector lines)
  (extra||[]).forEach(q=>{
    const cx=sx(q.x),cy=sy(q.y);
    if(q.line){const lx=sx(q.line.x),ly=sy(q.line.y);svg+=`<line x1="${cx}" y1="${cy}" x2="${lx}" y2="${ly}" stroke="#16C4A1" stroke-width="2" stroke-dasharray="4 3"/>`;}
    svg+=`<polygon points="${cx},${cy-10} ${cx+10},${cy} ${cx},${cy+10} ${cx-10},${cy}" fill="#12A587" stroke="#FFFFFF" stroke-width="2"/>`;
    svg+=`<text x="${cx}" y="${cy-15}" font-size="11" fill="#0C6D5A" text-anchor="middle" font-weight="700">${q.label||'?'}</text>`;
  });
  svg+=`</svg>`;
  return `<div class="plot">${svg}</div>`;
}
function setLabel(i,cls){nn.labels[i]=cls;renderNN();}
function nnProg(p){document.getElementById('prog').style.width=p+'%';}
function teachReady(){return nn.labels.every(Boolean) && nn.labels.includes('A') && nn.labels.includes('B');}
function nnToStage(s){nn.stage=s;renderNN();}
function predictNN(q,k){
  // returns {sorted:[{i,d,cls}], decision, tie}
  const ds=nn.creatures.map((c,i)=>({i,d:nnDist(c,q),cls:nn.labels[i]})).sort((a,b)=>a.d-b.d);
  const top=ds.slice(0,k);
  const aCount=top.filter(t=>t.cls==='A').length;
  const bCount=top.filter(t=>t.cls==='B').length;
  let decision='A',tie=false;
  if(aCount>bCount)decision='A';else if(bCount>aCount)decision='B';else{tie=true;decision=null;}
  return {ds,top,aCount,bCount,decision,tie};
}
function nnPredictChoice(s,cls){if(s===2)nn.q2pred=cls;if(s===3)nn.q3pred=cls;renderNN();}
function nnFinish(ok,btn){if(ok){btn.classList.add('cgood');nn.stage=5;addStar();renderNN();}else{btn.classList.add('cbad');setTimeout(()=>btn.classList.remove('cbad'),550);}}
function nameOf(cls){return cls==='A'?nn.th.a:cls==='B'?nn.th.b:'unsure';}
function emojiOf(cls){return cls==='A'?nn.th.ea:cls==='B'?nn.th.eb:'❓';}

function renderNN(){
  const th=nn.th;
  if(nn.stage===1){
    nnProg(18);
    const rows=nn.creatures.map((c,i)=>`<div class="creature"><span class="feats">(${th.xlab} ${c.x}, ${th.ylab} ${c.y})</span><span class="moodbtns"><button class="mini ${nn.labels[i]==='A'?'selA':''}" onclick="setLabel(${i},'A')">${th.ea} ${th.a}</button><button class="mini ${nn.labels[i]==='B'?'selB':''}" onclick="setLabel(${i},'B')">${th.eb} ${th.b}</button></span></div>`).join('');
    J.innerHTML=`<div class="step"><h3>Step 1 · Build your dataset 📋</h3><p class="cprompt">A classifier needs labelled examples. Here are 6 creatures, each described by two numbers: <b>${th.xlab}</b> and <b>${th.ylab}</b>. Label each one <b>${th.a}</b> or <b>${th.b}</b>. Tip: creatures with low ${th.xlab} and high ${th.ylab} cluster together, and the opposite corner clusters too. Keep each class in its own region so the plot has two clean groups.</p>${plotNN()}${rows}<div class="fb" id="nnFb"></div><div class="row" style="margin-top:8px"><button class="btn" ${teachReady()?'':'disabled'} onclick="checkDataset()">Lock in dataset →</button></div></div>`;
  } else if(nn.stage===1.5){
    nnProg(34);
    J.innerHTML=`<div class="step"><div class="robobox"><span class="rob">🎉</span><span><b>Congratulations, your dataset is ready!</b> You turned 6 creatures into a labelled 2D dataset. Notice the two groups sit in different regions of the plot, that separation is what lets a classifier work. Next, a brand-new creature arrives and the classifier must guess its class from your data.</span></div>${plotNN()}<button class="btn" onclick="nnToStage(2)">Next →</button></div>`;
    const r=J.getBoundingClientRect();confetti(r.left+r.width/2,r.top+50);
  } else if(nn.stage===2){
    nnProg(54);
    if(!nn.q2){
      // query nearest to a class-A point so result depends on placement
      const aIdx=nn.labels.findIndex(l=>l==='A');const ap=nn.creatures[aIdx];
      nn.q2={x:Math.max(1,Math.min(9,ap.x+1)),y:Math.max(1,Math.min(9,ap.y-1))};
    }
    const q=nn.q2;
    if(!nn.q2pred){
      J.innerHTML=`<div class="step"><h3>Step 2 · The classifier predicts 🤖</h3><p class="cprompt">A new creature (the red diamond) appears. A nearest-neighbour classifier copies the label of the <b>closest</b> training creature. Look at where it landed. What do <i>you</i> predict it will be classed as?</p>${plotNN([{...q}])}<div class="row" style="justify-content:center"><button class="choice" onclick="nnPredictChoice(2,'A')">${th.ea} ${th.a}</button><button class="choice" onclick="nnPredictChoice(2,'B')">${th.eb} ${th.b}</button></div></div>`;
    } else {
      const res=predictNN(q,1);const nIdx=res.top[0].i,nc=nn.creatures[nIdx];const cls=res.top[0].cls;const right=nn.q2pred===cls;
      J.innerHTML=`<div class="step"><h3>Step 2 · The classifier predicts 🤖</h3>${plotNN([{...q,label:nameOf(cls),line:nc}])}<div class="robobox"><span class="rob">🤖</span><span>${right?'Spot on! ':'Look at the line. '}The nearest training creature is the <b>${nameOf(cls)}</b> at (${nc.x}, ${nc.y}), distance <b>${res.top[0].d}</b>. So I copy its label: <b>${nameOf(cls)}</b> ${emojiOf(cls)}. This answer depends entirely on the points <i>you</i> placed.</span></div><button class="btn" onclick="nnToStage(3)">Next test →</button></div>`;
    }
  } else if(nn.stage===3){
    nnProg(74);
    if(!nn.q3){
      // query deep inside class B cluster
      const bs=nn.creatures.filter((c,i)=>nn.labels[i]==='B');
      const mx=Math.round(bs.reduce((s,c)=>s+c.x,0)/bs.length);
      const my=Math.round(bs.reduce((s,c)=>s+c.y,0)/bs.length);
      nn.q3={x:Math.max(1,Math.min(10,mx)),y:Math.max(1,Math.min(10,my))};
    }
    const q=nn.q3;
    if(!nn.q3pred){
      J.innerHTML=`<div class="step"><h3>Step 3 · Generalise 🌐</h3><p class="cprompt">Another new creature lands, this time deep inside one of your clusters. Quick: which class do its 3 nearest neighbours agree on?</p>${plotNN([{...q}])}<div class="row" style="justify-content:center"><button class="choice" onclick="nnPredictChoice(3,'A')">${th.ea} ${th.a}</button><button class="choice" onclick="nnPredictChoice(3,'B')">${th.eb} ${th.b}</button></div></div>`;
    } else {
      const res=predictNN(q,3);const right=nn.q3pred===res.decision;
      const list=res.top.map(t=>`${nameOf(t.cls)} (d=${t.d})`).join(', ');
      J.innerHTML=`<div class="step"><h3>Step 3 · Generalise 🌐</h3>${plotNN([{...q,label:nameOf(res.decision),line:nn.creatures[res.top[0].i]}])}<div class="robobox"><span class="rob">🤖</span><span>${right?'Yes! ':'Have another look. '}The 3 nearest neighbours are: ${list}. That is ${res.aCount} ${th.a} vs ${res.bCount} ${th.b}, so the majority says <b>${nameOf(res.decision)}</b>. Nearby points share a class, that is how the classifier generalises to new creatures.</span></div><button class="btn" onclick="nnToStage(4)">Final case →</button></div>`;
    }
  } else if(nn.stage===4){
    nnProg(90);
    if(!nn.q4){
      // boundary point: midway between the CLOSEST A-B pair, so the vote is a genuine near-tie
      const as=nn.creatures.filter((c,i)=>nn.labels[i]==='A'),bs=nn.creatures.filter((c,i)=>nn.labels[i]==='B');
      let ap=as[0],bp=bs[0],bestD=Infinity;
      as.forEach(a=>bs.forEach(b=>{const dd=nnDist(a,b);if(dd<bestD){bestD=dd;ap=a;bp=b;}}));
      nn.q4={x:Math.round((ap.x+bp.x)/2),y:Math.round((ap.y+bp.y)/2)};
    }
    const q=nn.q4;
    const res=predictNN(q,3);
    J.innerHTML=`<div class="step"><h3>Step 4 · When the classifier is unsure ⚖️</h3><p class="cprompt">This creature landed right on the <b>boundary</b> between your two clusters. Its 3 nearest neighbours vote ${res.aCount} ${th.a} to ${res.bCount} ${th.b}, a near-tie: shifting a single training point could flip the answer. The classifier cannot be confident here. What is the responsible thing to do?</p>${plotNN([{...q}])}<div class="row" id="nn4" style="flex-direction:column"></div></div>`;
    const opts=shuffle([
      ['🎲 Pick '+th.a+' anyway and sound confident',false],
      ['⚖️ Report low confidence and ask for more data before labelling',true],
      ['🙈 Force a confident '+th.b+' label so it looks decisive',false]
    ]);
    const box=document.getElementById('nn4');
    opts.forEach(o=>{const b=document.createElement('button');b.className='choice';b.style.width='100%';b.textContent=o[0];b.onclick=()=>nnFinish(o[1],b);box.appendChild(b);});
  } else {
    nnProg(100);
    J.innerHTML=`<div class="done"><div class="big">🤖🎉</div><h3>You built a working classifier!</h3><p>You turned creatures into a <b>labelled dataset</b> (representation), the classifier <b>learned</b> nothing but your points and used them to <b>predict</b> new creatures by their nearest neighbours, and when a creature sat on the boundary it chose to <b>report low confidence</b> instead of faking certainty. Representation, learning, prediction and responsibility, all in one system, all driven by the data you placed.</p><button class="btn" onclick="startNN()">Build another classifier</button></div>`;
    const r=J.getBoundingClientRect();confetti(r.left+r.width/2,r.top+60);
  }
}
function checkDataset(){
  const fb=document.getElementById('nnFb');
  // require the two classes to be reasonably separable: every A nearer to A-centroid than B, etc. Soft check.
  const aPts=nn.creatures.filter((c,i)=>nn.labels[i]==='A');
  const bPts=nn.creatures.filter((c,i)=>nn.labels[i]==='B');
  if(!aPts.length||!bPts.length){fb.className='fb no';fb.textContent='Use both classes so the classifier has two groups to choose between.';return;}
  const cen=ps=>({x:ps.reduce((s,p)=>s+p.x,0)/ps.length,y:ps.reduce((s,p)=>s+p.y,0)/ps.length});
  const ca=cen(aPts),cb=cen(bPts);
  let messy=0;
  nn.creatures.forEach((c,i)=>{const own=nn.labels[i]==='A'?ca:cb;const other=nn.labels[i]==='A'?cb:ca;if(nnDist(c,own)>nnDist(c,other))messy++;});
  if(messy>0){fb.className='fb no';fb.textContent='Your two groups overlap a lot, which would confuse the classifier. Try to keep each class in its own region (one corner each), then lock in.';return;}
  nn.stage=1.5;addStar();renderNN();
}

initEmb();initNW();initTV();initTh();initRL();initPipeline();initAgent();startNN();updateConsol();
