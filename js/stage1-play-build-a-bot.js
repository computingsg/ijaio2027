const MISSIONS=[
  {
    title:'Mission 1 · 🌱 Water Rosie the plant',
    story:'Rosie needs water when her soil is dry. Pick one part in each box.',
    slots:[
      {name:'👀 SENSE: what should the bot watch?', opts:['Soil: is it dry?','The colour of the wall','Loud sounds in the room']},
      {name:'🦾 ACT: what should the bot do?', opts:['Pour a little water','Sing a loud song','Paint the flower pot']},
    ],
    check(s){
      const L=[['🌞','Day 1: soil is wet. Bot checks… and waits. Good bots don\'t act for no reason!']];
      if(s[0]!==0){
        L.push(['🤖', s[0]===1?'Day 2: bot stares at the wall. "Lovely colour!" Meanwhile…':'Day 2: bot listens for sounds. All quiet. Meanwhile…']);
        L.push(['🥀','Day 3: the soil dried out and nobody noticed. Rosie droops!']);
        return {pass:false, lines:L, msg:'❌ Your bot looked at the wrong thing. What tells it Rosie is thirsty?'};
      }
      L.push(['📟','Day 2: soil turns dry. The sensor beeps!']);
      if(s[1]!==0){
        L.push(['🤖', s[1]===1?'Bot ACTS: sings its loudest robot song! 🎵':'Bot ACTS: paints the pot a lovely blue! 🖌️']);
        L.push(['🥀','The soil is still dry… Rosie droops!']);
        return {pass:false, lines:L, msg:'❌ Your bot saw the dry soil. But that did not help Rosie!'};
      }
      L.push(['💧','Bot ACTS: pours just a little water.']);
      L.push(['🌸','Day 3: Rosie blooms! Mission complete!']);
      return {pass:true, lines:L, msg:'✅ Your bot sensed, then acted. Well done!'};
    }
  },
  {
    title:'Mission 2 · 🐱 Feed Momo the cat',
    story:'Momo needs food, but not too much. Pick one part in each box.',
    slots:[
      {name:'👀 SENSE: what should the bot watch?', opts:['The food bowl','The TV','The front door']},
      {name:'🧠 THINK: when should it act?', opts:['Only when the bowl is empty','ALL the time, just in case','Never: cats can wait']},
      {name:'🦾 ACT: what should the bot do?', opts:['Drop one scoop of food','Open the front door']},
    ],
    check(s){
      if(s[0]!==0) return {pass:false, lines:[
        ['🤖', s[0]===1?'Bot watches the TV. Ooh, a cooking show!':'Bot watches the front door. Nobody comes…'],
        ['😾','Momo\'s bowl sits empty all day. Angry meowing!']],
        msg:'❌ Look at the bowl! It shows when Momo needs food.'};
      if(s[2]!==0) return {pass:false, lines:[
        ['📟','The bowl is empty. Sensor beeps!'],
        ['🚪','Bot ACTS: opens the front door?!'],
        ['🙀','Momo runs outside. That is NOT dinner!']],
        msg:'❌ Momo needs food, not an open door!'};
      if(s[1]===1) return {pass:false, lines:[
        ['🍖','Bot drops food… and more… and MORE…'],
        ['⛰️','A food mountain! Momo hides behind the sofa.'],
        ['🤢','Too much of a good thing is a BAD thing.']],
        msg:'❌ Too much food! When should the bot stop?'};
      if(s[1]===2) return {pass:false, lines:[
        ['📟','The bowl is empty. Sensor beeps!'],
        ['🤖','Bot THINKS: "Never act." Bot does nothing.'],
        ['😿','Poor hungry Momo…']],
        msg:'❌ The bot never helped. Try again!'};
      return {pass:true, lines:[
        ['📟','Bowl empty. Sensor beeps!'],
        ['🧠','THINK: bowl is empty → time to act. ✔'],
        ['🍖','One scoop drops. Nom nom nom.'],
        ['😻','Momo purrs. Perfect portion, perfect timing!']],
        msg:'✅ Right time and right amount. That is a good rule!'};
    }
  },
  {
    title:'Mission 3 · 💡 The clever night light',
    story:'Turn on when it is dark AND someone is there. Pick the best rule.',
    slots:[
      {name:'🧠 THINK: when should the light turn on?', opts:['When it is dark AND someone is there','Whenever it is dark','Whenever someone is there']},
    ],
    check(s){
      const T=[
        {d:'🌙 Test 1 · Dark room, NOBODY inside', dark:true, person:false, want:false},
        {d:'🌙 Test 2 · Dark room, Mia walks in', dark:true, person:true, want:true},
        {d:'☀️ Test 3 · Sunny room, Mia inside', dark:false, person:true, want:false},
      ];
      const rule=[
        (t)=>t.dark&&t.person, (t)=>t.dark, (t)=>t.person ][s[0]];
      const L=[]; let allOk=true;
      T.forEach(t=>{
        const on=rule(t), ok=on===t.want;
        if(!ok) allOk=false;
        L.push([ok?'✅':'❌', t.d+' → light '+(on?'ON':'OFF')+' '+(ok?'(right!)':(t.want?'(should be ON!)':'(should be OFF: '+(t.person?'it\'s daytime!':'nobody is there, wasted power!')+')'))]);
      });
      return {pass:allOk, lines:L, msg: allOk?
        '✅ Brilliant! Your bot checked two things: dark AND someone there.':
        '❌ Almost! Which rule checks two things?'};
    }
  },
];
let mi=0, sel=[], done=[false,false,false];
function renderTabs(){
  document.getElementById('mtabs').innerHTML=MISSIONS.map((m,i)=>{
    const locked=i>0&&!done[i-1];
    return '<button class="mtab'+(i===mi?' on':'')+(locked?' locked':'')+(done[i]?' done':'')+'" onclick="setMission('+i+')">Mission '+(i+1)+'</button>';
  }).join('');
}
function setMission(i){
  if(i>0&&!done[i-1]) return;
  mi=i; sel=new Array(MISSIONS[i].slots.length).fill(null);
  const m=MISSIONS[i];
  document.getElementById('mtitle').textContent=m.title;
  document.getElementById('mstory').textContent=m.story;
  document.getElementById('slots').innerHTML=m.slots.map((sl,si)=>
    '<div class="slot"><div class="sname">'+sl.name+'</div>'+
    sl.opts.map((o,oi)=>'<button class="part" id="p'+si+'_'+oi+'" onclick="choose('+si+','+oi+')">'+o+'</button>').join('')+'</div>').join('');
  document.getElementById('sim').style.display='none'; document.getElementById('sim').innerHTML='';
  document.getElementById('verdict').className='verdict';
  document.getElementById('runBtn').disabled=true;
  renderTabs();
}
function choose(si,oi){
  sel[si]=oi;
  MISSIONS[mi].slots[si].opts.forEach((_,k)=>document.getElementById('p'+si+'_'+k).classList.toggle('sel',k===oi));
  document.getElementById('runBtn').disabled=sel.some(v=>v===null);
}
function run(){
  const r=MISSIONS[mi].check(sel);
  const sim=document.getElementById('sim');
  sim.style.display='block';
  sim.innerHTML=r.lines.map(l=>'<div class="simline"><span class="em">'+l[0]+'</span><span>'+l[1]+'</span></div>').join('');
  const v=document.getElementById('verdict'); v.className='verdict';
  [...sim.children].forEach((el,i)=>setTimeout(()=>el.classList.add('show'), 300+i*800));
  setTimeout(()=>{
    v.className='verdict '+(r.pass?'pass':'fail'); v.textContent=r.msg;
    if(r.pass){ done[mi]=true; renderTabs();
      if(mi<MISSIONS.length-1) v.textContent+=' Mission '+(mi+2)+' unlocked!';
      else v.textContent+=' 🏆 You finished the whole workshop!';
    }
  }, 300+r.lines.length*800);
}
setMission(0);
