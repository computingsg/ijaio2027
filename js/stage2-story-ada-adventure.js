/* ================= LOOT (every card maps to a Stage 2 outcome) ================= */
const LOOT = {
  know_embed:{kind:'I know',cls:'know',ico:'📍',text:'Words become numbers, and similar things get similar numbers.'},
  can_group:{kind:'I can',cls:'can',ico:'🗂️',text:'I can group things by the features they share.'},
  can_fair:{kind:'I can',cls:'can',ico:'⚖️',text:'I can check whether the examples are fair or leave things out.'},
  care_detective:{kind:'I care',cls:'care',ico:'🔎',text:'I am a data detective: I check the data behind AI.'},

  know_rulesdata:{kind:'I know',cls:'know',ico:'🔀',text:'Some tasks follow fixed rules; others are learned from data.'},
  can_train:{kind:'I can',cls:'can',ico:'🎯',text:'I can train a model by refining a rule and trying again.'},
  know_reward:{kind:'I know',cls:'know',ico:'🏆',text:'AI can learn from rewards, by trial and error.'},
  care_improve:{kind:'I care',cls:'care',ico:'🔁',text:'I improve by trying, checking and adjusting.'},

  know_nextword:{kind:'I know',cls:'know',ico:'🔮',text:'A chatbot writes by predicting a likely next word.'},
  can_prompt:{kind:'I can',cls:'can',ico:'✍️',text:'I can write a clear prompt: role, instruction and example.'},
  can_improve2:{kind:'I can',cls:'can',ico:'🔧',text:'I can improve a prompt after seeing the result.'},
  care_iterate:{kind:'I care',cls:'care',ico:'🚀',text:'I try, check and make it better.'},

  know_loop2:{kind:'I know',cls:'know',ico:'🔄',text:'A helper works as a loop: perceive → decide → act.'},
  can_arch:{kind:'I can',cls:'can',ico:'🧩',text:'I can sketch a system: input → model → output → user.'},
  can_fix:{kind:'I can',cls:'can',ico:'🛠️',text:'I can name a likely failure and a fix.'},
  care_design:{kind:'I care',cls:'care',ico:'💡',text:'I design for real people and plan for problems.'},

  know_halluc:{kind:'I know',cls:'know',ico:'🌫️',text:"AI can 'hallucinate': sound sure but be wrong."},
  can_crosscheck:{kind:'I can',cls:'can',ico:'✅',text:'I cross-check AI claims against a trusted source.'},
  can_ack:{kind:'I can',cls:'can',ico:'🙌',text:'I honestly say when AI helped me.'},
  know_energy:{kind:'I know',cls:'know',ico:'⚡',text:'Running AI uses real energy and water.'},
  care_responsible:{kind:'I care',cls:'care',ico:'🌍',text:"I check, I'm honest, and I care about AI's impact."},
};

/* ================= LANDS ================= */
const LANDS = [
  { name:'Codes & Numbers', icon:'📍', badge:'🧠 Data Detective', pos:[17,11], scenes:[
    {type:'say', sprite:'🤖🔢', title:'Land 1 · Codes & Numbers',
      text:'Ada is older now! This time the machines turn <b>words</b> into numbers, and words that mean similar things get <b>similar</b> numbers.',
      say:'Ada is older now! The machines turn words into numbers, and words that mean similar things get similar numbers.', btn:'Explore ➜'},
    {type:'choose', title:'📍 Meaning as Numbers', prompt:'“Cat” and “kitten” mean almost the same. Which pair should get the CLOSEST numbers?',
      options:[{t:'🐱 cat & 🐈 kitten',correct:true},{t:'🐱 cat & 🚗 car',correct:false},{t:'🐱 cat & 🌈 rainbow',correct:false}],
      collect:['know_embed'], say:'Cat and kitten mean almost the same. Which pair should get the closest numbers?'},
    {type:'sort', title:'🗂️ Group by a Feature', prompt:'Tap an animal, then a basket. Group them by a shared feature: has wings, or no wings.',
      items:[{e:'🦋',l:'butterfly',g:'wings'},{e:'🐦',l:'bird',g:'wings'},{e:'🐘',l:'elephant',g:'no'},{e:'🐍',l:'snake',g:'no'},{e:'🐝',l:'bee',g:'wings'},{e:'🐢',l:'turtle',g:'no'}],
      bins:[{g:'wings',label:'🪽 Has wings'},{g:'no',label:'🚫 No wings'}], collect:['can_group'],
      say:'Group the animals by a shared feature: has wings, or no wings.'},
    {type:'choose', title:'⚖️ Is the Data Fair?', prompt:'Ada trained a fruit-spotter but only showed it RED apples. A green apple appears and it fails. What went wrong?',
      visual:'🍎🍎🍎 … 🍏❓', options:[{t:'⚖️ The examples were not fair: they left green ones out',correct:true},{t:'✨ The green apple is fake',correct:false}],
      collect:['can_fair'], say:'Ada only showed it red apples. A green apple appears and it fails. What went wrong?'},
    {type:'say', sprite:'🔎📍', title:'Data Detective!',
      text:'You checked whether the <b>data was fair</b>. That is how you stop AI from being unfair. Great detective work!',
      say:'You checked whether the data was fair. That is how you stop AI from being unfair. Great detective work!',
      collect:['care_detective'], finish:true},
  ]},

  { name:'Learning Meadow', icon:'🌱', badge:'🌟 Model Trainer', pos:[25,39], scenes:[
    {type:'say', sprite:'🌱🤖', title:'Land 2 · Learning Meadow',
      text:'Some tasks follow <b>fixed rules</b>. Others the machine <b>learns from data</b>, by seeing lots of examples.',
      say:'Some tasks follow fixed rules. Others the machine learns from data, by seeing lots of examples.', btn:'Begin ➜'},
    {type:'choose', title:'🔀 Rule or Learned?', prompt:'Which one is better LEARNED from many examples, not written as a fixed rule?',
      options:[{t:'🐱🐶 Telling cats from dogs in photos',correct:true},{t:'➕ Working out 2 + 2',correct:false}],
      collect:['know_rulesdata'], say:'Which is better learned from examples, not a fixed rule? Telling cats from dogs, or working out two plus two?'},
    {type:'choose', title:'🎯 Train the Sorter', prompt:'Ada’s ripeness-sorter says “ripe if spotty enough.” It labels one banana wrong. What should she do?',
      options:[{t:'🎯 Adjust the rule and test it again',correct:true},{t:'🙈 Leave it wrong',correct:false}],
      collect:['can_train'], say:'The ripeness sorter labelled a banana wrong. What should Ada do?'},
    {type:'choose', title:'🏆 Learn from Rewards', prompt:'A robot mouse gets a treat each time it reaches the cheese. After many tries it learns the path. It learned from…',
      visual:'🐭 → 🧀', options:[{t:'🏆 Rewards, by trial and error',correct:true},{t:'📕 A rulebook someone wrote',correct:false}],
      collect:['know_reward'], say:'A robot mouse gets a treat when it reaches the cheese. After many tries it learns the path. It learned from what?'},
    {type:'say', sprite:'🔁🌟', title:'Model Trainer!',
      text:'You improved the model by <b>trying, checking and adjusting</b>, exactly how machines learn from data.',
      say:'You improved the model by trying, checking and adjusting, exactly how machines learn from data.',
      collect:['care_improve'], finish:true},
  ]},

  { name:'Making Workshop', icon:'🎨', badge:'✍️ Prompt Master', pos:[41,63], scenes:[
    {type:'say', sprite:'🎨🤖', title:'Land 3 · Making Workshop',
      text:'Generative AI makes new things by <b>predicting</b>. A chatbot writes by guessing a likely <b>next word</b>, again and again.',
      say:'Generative AI makes new things by predicting. A chatbot writes by guessing a likely next word, again and again.', btn:'Create ➜'},
    {type:'choose', title:'🔮 Guess the Next Word', prompt:'“The cat sat on the ___.” What is the most likely next word?',
      visual:'🐱🪑', options:[{t:'🟩 mat',correct:true},{t:'🚁 helicopter',correct:false},{t:'📅 Tuesday',correct:false}],
      collect:['know_nextword'], say:'The cat sat on the blank. What is the most likely next word?'},
    {type:'choose', title:'✍️ Write a Clear Prompt', prompt:'Which prompt will get a BETTER picture of a dragon?',
      options:[{t:'“A friendly green dragon reading a book, cartoon style”',correct:true},{t:'“dragon”',correct:false}],
      collect:['can_prompt'], say:'Which prompt will get a better picture of a dragon?'},
    {type:'choose', title:'🔧 Improve It', prompt:'Your first dragon came out too dark. How do you IMPROVE the prompt?',
      options:[{t:'🔧 Add “bright and colourful” and try again',correct:true},{t:'🔁 Type the exact same words again',correct:false}],
      collect:['can_improve2'], say:'Your first dragon came out too dark. How do you improve the prompt?'},
    {type:'say', sprite:'🚀✍️', title:'Prompt Master!',
      text:'You <b>wrote, checked and improved</b>. That is how makers get great results from generative AI.',
      say:'You wrote, checked and improved. That is how makers get great results from generative AI.',
      collect:['care_iterate'], finish:true},
  ]},

  { name:'Helper Harbour', icon:'⚓', badge:'🛠️ System Designer', pos:[72,61], scenes:[
    {type:'say', sprite:'⚓🤖', title:'Land 4 · Helper Harbour',
      text:'Helpers work in a loop: <b>perceive → decide → act</b>. Now you will design a system and spot how it might fail.',
      say:'Helpers work in a loop: perceive, decide, act. Now you will design a system and spot how it might fail.', btn:'Design ➜'},
    {type:'order', title:'🔄 The Helper Loop', prompt:'Put the self-watering plant pot in order:',
      steps:[{e:'👀',label:'Perceive: the soil is dry'},{e:'🧠',label:'Decide: it needs water'},{e:'💧',label:'Act: pump the water'}], collect:['know_loop2'],
      say:'Put the self-watering plant pot in order: perceive the dry soil, decide it needs water, act and pump the water.'},
    {type:'choose', title:'🧩 Sketch the System', prompt:'A homework helper. Which is the right flow of its parts?',
      options:[{t:'📝 Question in → AI thinks → answer out → you check',correct:true},{t:'🙃 Answer out → question in',correct:false}],
      collect:['can_arch'], say:'A homework helper. Which is the right flow of its parts?'},
    {type:'choose', title:'🛠️ Find the Failure', prompt:'Ada’s reminder-bot never reminds her. What is a good fix?',
      options:[{t:'🛠️ Check it can sense the time, then test it',correct:true},{t:'🎨 Add more colourful buttons',correct:false}],
      collect:['can_fix'], say:'Ada’s reminder-bot never reminds her. What is a good fix?'},
    {type:'say', sprite:'💡🛠️', title:'System Designer!',
      text:'You designed for <b>real people</b> and planned for <b>failure</b>. That is real engineering.',
      say:'You designed for real people and planned for failure. That is real engineering.',
      collect:['care_design'], finish:true},
  ]},

  { name:"Guardian's Grove", icon:'🌳', badge:'🛡️ Trusty Guardian', pos:[40,89], scenes:[
    {type:'say', sprite:'🌳🦉', title:"Land 5 · Guardian's Grove",
      text:'AI can sound very sure and still be <b>wrong</b>. When it makes something up, we call it a <b>hallucination</b>.',
      say:'AI can sound very sure and still be wrong. When it makes something up, we call it a hallucination.', btn:'Listen ➜'},
    {type:'choose', title:'🌫️ Sure but Wrong', prompt:'A chatbot says very confidently: “Sharks are mammals.” What might be happening?',
      options:[{t:'🌫️ It could be hallucinating: sure-sounding but wrong',correct:true},{t:'✅ Chatbots are always right',correct:false}],
      collect:['know_halluc'], say:'A chatbot says very confidently: sharks are mammals. What might be happening?'},
    {type:'choose', title:'✅ Cross-Check It', prompt:'How should Ada check that shark fact?',
      options:[{t:'📚 Look it up in a trusted source',correct:true},{t:'🤷 Just believe the chatbot',correct:false}],
      collect:['can_crosscheck'], say:'How should Ada check that shark fact?'},
    {type:'choose', title:'🙌 Be Honest', prompt:'Ada used an AI to help write a poem. The honest thing to do is…',
      options:[{t:'🙌 Say that the AI helped',correct:true},{t:'🤫 Pretend she wrote it all alone',correct:false}],
      collect:['can_ack'], say:'Ada used an AI to help write a poem. The honest thing to do is what?'},
    {type:'choose', title:'⚡ The Real-World Cost', prompt:'Using AI is not free for the planet. What does running it use?',
      options:[{t:'⚡ Real energy and water',correct:true},{t:'☁️ Nothing at all',correct:false}],
      collect:['know_energy'], say:'Using AI is not free for the planet. What does running it use?'},
    {type:'say', sprite:'🌍🦉', title:'Trusty Guardian!',
      text:'You checked facts, stayed <b>honest</b>, and remembered AI has a <b>real-world cost</b>. The owl is very proud!',
      say:'You checked facts, stayed honest, and remembered AI has a real-world cost. The owl is very proud!',
      collect:['care_responsible'], finish:true},
  ]},
];

/* ================= state ================= */
const state = { sound:true, collected:[], landsDone:[], land:0, scene:0 };
const cur = ()=>LANDS[state.land].scenes[state.scene];

/* ================= helpers ================= */
const $ = s => document.querySelector(s);
function show(id){ document.querySelectorAll('.screen').forEach(e=>e.classList.remove('on')); $('#'+id).classList.add('on'); window.scrollTo(0,0); }
function speak(t){ if(!state.sound||!window.speechSynthesis) return; const c=String(t).replace(/[*_]/g,'').replace(/\s+/g,' ').trim();
  speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(c); u.rate=.95; u.pitch=1.15; speechSynthesis.speak(u); }
/* show a hint on screen as well as reading it aloud, for children who have the sound off or cannot hear it */
function tell(t){ let h=$('#hint'); if(!h){ h=document.createElement('div'); h.id='hint'; h.className='hint'; h.setAttribute('role','status'); const sc=document.querySelector('#sceneHost .scene'); if(!sc) return; sc.appendChild(h); } h.textContent=''; requestAnimationFrame(()=>{ h.textContent='💡 '+t; }); speak(t); }
function clearHint(){ const h=$('#hint'); if(h) h.textContent=''; }
function toggleSound(){ state.sound=!state.sound; $('#soundBtn').textContent=state.sound?'🔊':'🔈'; if(!state.sound&&window.speechSynthesis)speechSynthesis.cancel(); }
function collectAll(keys){ (keys||[]).forEach(k=>{ if(!state.collected.includes(k)){ state.collected.push(k); } }); $('#bagCount').textContent=state.collected.length; bump(); }
function bump(){ const b=$('#bagBtn'); b.style.transform='scale(1.25)'; setTimeout(()=>b.style.transform='',220); }
function reSpeak(el){ speak(el.textContent); }

/* ================= map ================= */
function startMap(){ $('#topbar').style.display='flex'; buildNodes(); show('s-map'); refreshMap(); speak('Welcome to the Map of Five Lands! Tap the glowing land to begin.'); }
function buildNodes(){
  $('#nodes').innerHTML = LANDS.map((L,i)=>`<div class="node" id="nd${i}" style="left:${L.pos[0]}%;top:${L.pos[1]}%" onclick="clickNode(${i})">
    <div class="disc pic" style="background-image:url(assets/art/land${i+1}.jpg)">${L.icon}<span class="lock" style="display:none">🔒</span></div>
    <div class="lbl">${i+1} · ${L.name}</div></div>`).join('');
}
function unlocked(i){ return i===0 || state.landsDone.includes(i-1); }
function refreshMap(){
  LANDS.forEach((L,i)=>{ const n=$('#nd'+i); n.classList.remove('locked','open','done');
    const lock=n.querySelector('.lock');
    if(state.landsDone.includes(i)){ n.classList.add('done'); lock.style.display='none';
      if(!n.querySelector('.stamp')){ const s=document.createElement('span'); s.className='stamp'; s.textContent='⭐'; n.querySelector('.disc').appendChild(s);} }
    else if(unlocked(i)){ n.classList.add('open'); lock.style.display='none'; }
    else { n.classList.add('locked'); lock.style.display='block'; }
  });
  let target = LANDS.findIndex((L,i)=>unlocked(i)&&!state.landsDone.includes(i));
  if(target<0) target = LANDS.length-1;
  const t=LANDS[target]; const m=$('#adaMark'); m.style.left=t.pos[0]+'%'; m.style.top=t.pos[1]+'%';
}
function clickNode(i){
  if(!unlocked(i)){ $('#mapMsg').textContent='🔒 Finish the land before it to unlock this one!'; speak('That land is locked. Finish the land before it first!'); return; }
  startLand(i);
}

/* ================= land / scene engine ================= */
function startLand(i){ state.land=i; state.scene=0; show('s-land'); renderScene(); }
function renderScene(){
  const sc=cur(); const total=LANDS[state.land].scenes.length;
  $('#prog').style.width=Math.round((state.scene/total)*100)+'%';
  const R={say:renderSay, choose:renderChoose, sort:renderSort, order:renderOrder, decode:renderDecode};
  $('#sceneHost').innerHTML = R[sc.type](sc);
  if(sc.type==='sort') initSort();
  if(sc.type==='order') initOrder();
  if(sc.type==='decode') initDecode();
  setTimeout(()=>speak(sc.say),250);
}
function advance(){ state.scene++; if(state.scene<LANDS[state.land].scenes.length) renderScene(); }
function sceneWin(){
  const host=document.createElement('div'); host.className='done-note';
  host.innerHTML=`<div class="say">🎉 Nice work!</div><div class="row"><button class="btn green" onclick="collectAndNext()">Keep going ➜</button></div>`;
  $('#sceneHost').appendChild(host); host.scrollIntoView({behavior:'smooth',block:'center'});
}
function collectAndNext(){ collectAll(cur().collect); if(cur().finish){ finishLand(); } else advance(); }

const LAND_ALT=['Ada and Ida meet the robot at a stone gate with a colourful lock', 'Ada shows cat pictures to a robot puppy in a flower meadow', 'The robot paints a baby dragon while Ada and Ida watch', 'Helper robots water plants and carry boxes at a sunny harbour', 'A wise owl talks to Ada beside a locked treasure chest'];
function renderSay(sc){
  const n=state.land+1;
  const pic=(state.scene===0||sc.finish)?`<img class="landpic" src="assets/art/land${n}.jpg" width="1280" height="720" alt="${LAND_ALT[state.land]}">`:`<div class="sprite">${sc.sprite||''}</div>`;
  return `<div class="scene">${pic}<h2>${sc.title||''}</h2>
    <div class="say" onclick="reSpeak(this)">${sc.text||''}</div>
    <div class="row"><button class="btn violet" onclick="collectAndNext()">${sc.btn||'Next ➜'}</button></div></div>`;
}
function renderChoose(sc){
  const vis = sc.visual?`<div class="visual">${sc.visual}</div>`:'';
  const order = sc.options.map((_,i)=>i); shuffle(order);
  const opts = order.map(i=>({o:sc.options[i],i})).map(({o,i})=>`<button class="opt" id="opt${i}" onclick="chooseOpt(${i})">${o.t}</button>`).join('');
  return `<div class="scene"><h2>${sc.title||''}</h2><div class="say" onclick="reSpeak(this)">${sc.prompt||''}</div>${vis}
    <div style="margin-top:12px">${opts}</div></div>`;
}
function chooseOpt(i){
  const sc=cur(); const o=sc.options[i]; const el=$('#opt'+i);
  if(o.correct){ clearHint(); el.classList.add('right'); document.querySelectorAll('.opt').forEach(b=>b.disabled=true); speak('Yes! Well done!'); sceneWin(); }
  else { el.classList.add('wrong'); tell('Not quite. Try again!'); setTimeout(()=>el.classList.remove('wrong'),400); }
}
let sel=null, sorted=0;
function renderSort(sc){
  const items=sc.items.map((it,i)=>`<div class="critter" id="cr${i}" data-g="${it.g}" onclick="pick(${i})"><span class="ce">${it.e}</span><span class="cl">${it.l||''}</span></div>`).join('');
  const bins=sc.bins.map(b=>`<div class="basket" id="bk-${b.g}" onclick="drop('${b.g}')"><b>${b.label}</b><div class="hold"></div></div>`).join('');
  return `<div class="scene"><h2>${sc.title||''}</h2><div class="say" onclick="reSpeak(this)">${sc.prompt||''}</div>
    <div class="critters">${items}</div><div class="baskets">${bins}</div></div>`;
}
function initSort(){ sel=null; sorted=0; }
function pick(i){ const el=$('#cr'+i); if(el.classList.contains('gone'))return;
  document.querySelectorAll('.critter').forEach(c=>c.classList.remove('sel')); el.classList.add('sel'); sel=i; }
function drop(g){ const sc=cur(); if(sel===null){ tell('First tap a card, then tap a box.'); return; }
  const el=$('#cr'+sel); const ok=el.dataset.g===g; const bk=$('#bk-'+g);
  if(ok){ clearHint(); bk.querySelector('.hold').textContent+=el.querySelector('.ce').textContent; el.classList.add('gone'); sel=null; sorted++;
    bk.classList.add('pulse'); setTimeout(()=>bk.classList.remove('pulse'),400);
    if(sorted>=sc.items.length){ speak('All sorted!'); sceneWin(); } }
  else { el.classList.remove('sel'); tell('Hmm, look again! Try the other box.'); }
}
let orderNext=0, orderShuf=[];
function renderOrder(sc){
  orderShuf = sc.steps.map((s,i)=>({e:s.e,label:s.label,i})); shuffle(orderShuf);
  const chips=orderShuf.map(s=>`<div class="stepchip" id="st${s.i}" onclick="tapStep(${s.i})"><span class="se">${s.e}</span>${s.label}</div>`).join('');
  const slots=sc.steps.map((_,i)=>`<div class="slot" id="sl${i}"></div>`).join('');
  return `<div class="scene"><h2>${sc.title||''}</h2><div class="say" onclick="reSpeak(this)">${sc.prompt||''}</div>
    <div class="slots">${slots}</div><div class="steps">${chips}</div></div>`;
}
function initOrder(){ orderNext=0; }
function tapStep(i){ const sc=cur();
  const want=sc.steps[orderNext], got=sc.steps[i]; const picked=$('#st'+i);
  if(!want||picked.classList.contains('picked')) return;
  if(got.e===want.e&&got.label===want.label){ clearHint(); const chip=picked; chip.classList.add('picked'); chip.setAttribute('aria-disabled','true');
    $('#sl'+orderNext).textContent=sc.steps[i].e; orderNext++; speak(sc.steps[i].label);
    if(orderNext>=sc.steps.length){ speak('Perfect order!'); sceneWin(); } }
  else { const chip=$('#st'+i); chip.classList.add('wrong'); setTimeout(()=>chip.classList.remove('wrong'),400); tell(orderNext===0?'Which one comes first? Try again!':'Not yet. What comes next?'); }
}
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const tmp=a[i]; a[i]=a[j]; a[j]=tmp; } }
let revealed=0;
function renderDecode(sc){
  const nums=sc.word.split('').map(c=>c.charCodeAt(0)-64);
  const tiles=nums.map((n,i)=>`<div class="numtile" id="nt${i}" onclick="revealTile(${i},${n},'${sc.word[i]}')"><div class="n">${n}</div><div class="l"></div></div>`).join('');
  let strip=''; for(let i=1;i<=26;i++) strip+=`<div class="cell" id="c${i}"><span>${i}</span><span class="cl">${String.fromCharCode(64+i)}</span></div>`;
  return `<div class="scene"><h2>${sc.title||''}</h2><div class="say" onclick="reSpeak(this)">Tap each number to find its letter and spell the secret word.</div>
    <div class="row">${tiles}</div><div class="strip">${strip}</div></div>`;
}
function initDecode(){ revealed=0; }
function revealTile(i,n,letter){ const t=$('#nt'+i); if(t.classList.contains('done'))return;
  t.classList.add('done'); t.querySelector('.l').textContent=letter;
  const c=$('#c'+n); if(c){ c.classList.add('hi'); setTimeout(()=>c.classList.remove('hi'),900); }
  speak(n+' is '+letter); revealed++;
  if(revealed>=cur().word.length) setTimeout(()=>{ speak('You spelled '+cur().word.split('').join(' ')+'! The gate opens!'); sceneWin(); },500);
}

/* ================= finish ================= */
function finishLand(){
  if(!state.landsDone.includes(state.land)) state.landsDone.push(state.land);
  $('#prog').style.width='100%'; confettiBurst();
  const L=LANDS[state.land]; const allDone = state.landsDone.length===LANDS.length;
  if(allDone){
    $('#sceneHost').innerHTML=`<div class="scene"><div class="medal">🏆</div><h2>You did it, Advanced AI Explorer!</h2>
      <div class="say" style="border-color:#FDE4BA">Ada and Ida finished all five lands, and your backpack is full of treasures! You now know how clever machines work.</div>
      <div class="row"><button class="btn teal" onclick="openBag()">🎒 See all my treasures</button><button class="btn violet" onclick="location.href='stage2-story-ada-map.html'">📜 See your journey map</button><button class="btn ghost" onclick="backToMap()">🗺️ Map</button></div>
      <p style="font-weight:500;color:#505576;margin-top:14px">You've mastered all five lands of Stage 2. Amazing work, explorer! 🌟</p></div>`;
    speak('You did it, Advanced AI Explorer! Ada and Ida finished all five lands and your backpack is full of treasures!');
  } else {
    $('#sceneHost').innerHTML=`<div class="scene"><div class="medal">${L.badge.split(' ')[0]}</div><h2>${L.name} Complete!</h2>
      <div class="say" style="border-color:#FDE4BA">You earned the <b>${L.badge}</b> badge!</div>
      <div class="row"><button class="btn teal" onclick="openBag()">🎒 Treasures</button><button class="btn" onclick="backToMap()">🗺️ Next land ➜</button></div></div>`;
    speak(L.name+' complete! You earned the '+L.badge.replace(/[^\w\s]/g,'')+' badge!');
  }
}
function backToMap(){ show('s-map'); refreshMap();
  const next=LANDS.findIndex((L,i)=>unlocked(i)&&!state.landsDone.includes(i));
  $('#mapMsg').textContent = next<0 ? '🏆 All five lands complete. You are an Advanced AI Explorer!' : '⭐ Great job! Tap the next glowing land.';
}

/* ================= backpack ================= */
function openBag(){ const host=$('#bagCards');
  if(state.collected.length===0) host.innerHTML='<div class="empty">Your backpack is empty. Go collect some treasures! 🌟</div>';
  else host.innerHTML=state.collected.map(k=>{const L=LOOT[k];return `<div class="lootcard ${L.cls}"><div class="ico">${L.ico}</div><div class="kind">${L.kind}…</div><div>${L.text}</div></div>`;}).join('');
  $('#bag').classList.add('on');
}
function closeBag(){ $('#bag').classList.remove('on'); }

/* ================= confetti ================= */
function confettiBurst(){ const bits=['🎉','⭐','✨','🏅','🌟','💛'];
  for(let i=0;i<28;i++){ const s=document.createElement('div'); s.className='confetti'; s.textContent=bits[i%bits.length];
    s.style.left=Math.random()*100+'vw'; s.style.animationDuration=(1.6+Math.random()*1.4)+'s'; s.style.fontSize=(16+Math.random()*18)+'px';
    document.body.appendChild(s); setTimeout(()=>s.remove(),3200); } }
