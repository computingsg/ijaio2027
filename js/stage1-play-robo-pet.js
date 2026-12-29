const FOODS=[
  {e:'🍎',n:'apple',g:'fruit'},{e:'🐶',n:'dog',g:'animal'},{e:'🍌',n:'banana',g:'fruit'},
  {e:'🐱',n:'cat',g:'animal'},{e:'🍇',n:'grapes',g:'fruit'},{e:'🐰',n:'rabbit',g:'animal'},
  {e:'🍊',n:'orange',g:'fruit'},{e:'🐟',n:'fish',g:'animal'},{e:'🍓',n:'strawberry',g:'fruit'},
  {e:'🐸',n:'frog',g:'animal'},{e:'🍉',n:'watermelon',g:'fruit'},{e:'🦆',n:'duck',g:'animal'},
];
const KEY='ijaio-stage1-robopet';
const FEEDS_PER_DAY=6;
let S=load();
/* "Pretend it's tomorrow" lasts until the page closes and is never saved, so it cannot hide a real new day */
let demoDays=0;
function load(){
  try{ const s=JSON.parse(localStorage.getItem(KEY)); if(s&&typeof s.fruit==='number') return s; }catch(e){}
  return {fruit:0,animal:0,confused:0,days:[],today:'',fedToday:0};
}
function save(){ localStorage.setItem(KEY,JSON.stringify(S)); }
function dayStr(){ return new Date().toISOString().slice(0,10); }
function checkDay(){
  const d=dayStr();
  if(S.today!==d){ S.today=d; S.fedToday=0; if(!S.days.includes(d)) S.days.push(d); save(); }
}
function totalEx(){ return S.fruit+S.animal; }
/* how much practice Chirp has had: a game score, not how often it is right */
function practice(){ return Math.max(0,Math.min(95, totalEx()*6 - S.confused*8)); }
function stageInfo(){
  const t=totalEx();
  if(t===0) return ['🥚','A mystery egg…'];
  if(t<4)  return ['🐣','Baby Chirp, just hatched!'];
  if(t<9)  return ['🤖','Little Chirp, learning fast!'];
  if(t<15) return ['🤖✨','Clever Chirp, getting sharp!'];
  return ['🤖🏅','Super Chirp, example expert!'];
}
let currentFood=null;
function newFood(){ currentFood=FOODS[Math.floor(Math.random()*FOODS.length)];
  document.getElementById('food').textContent=currentFood.e;
  document.getElementById('foodname').textContent='a '+currentFood.n;
}
function feed(label){
  checkDay();
  if(S.fedToday>=FEEDS_PER_DAY) return;
  const fb=document.getElementById('feedFb');
  if(label===currentFood.g){
    S[label]++; S.fedToday++;
    fb.className='fb ok'; fb.textContent='😋 Yum! Chirp learned: '+currentFood.n+' = '+label+'!';
    say('Mmm, a '+currentFood.n+'! Now I know one more '+label+'.');
  } else {
    S.confused++; S.fedToday++;
    fb.className='fb no'; fb.textContent='😵 Oh no! That was wrong. Now Chirp is muddled.';
    say('Wait… a '+currentFood.n+' is a '+label+'? I feel a bit muddled…');
  }
  save(); refresh(); newFood();
}
function quiz(){
  checkDay();
  const item=FOODS[Math.floor(Math.random()*FOODS.length)];
  document.getElementById('quizFood').textContent=item.e;
  const fb=document.getElementById('quizFb');
  const known=S[item.g];
  const p=Math.max(.25,Math.min(.95,.25+known*.11-S.confused*.08));
  const correct=Math.random()<p;
  const guess=correct?item.g:(item.g==='fruit'?'animal':'fruit');
  if(correct){ fb.className='fb ok'; fb.textContent='🎉 Chirp says: "'+item.n+' is a '+guess.toUpperCase()+'!" Correct!'; }
  else{
    fb.className='fb no';
    fb.textContent='🤔 Chirp says: "'+item.n+' is a '+guess.toUpperCase()+'?" Not right. '+(known<4?'Feed Chirp more!':'Clever pets make mistakes too!');
  }
}
function say(t){ document.getElementById('speech').textContent=t; }
function pretendTomorrow(){
  checkDay(); demoDays++; S.fedToday=0; save(); refresh();
  say('A pretend new day! More pictures, please!');
}
function resetPet(){ if(confirm('Start over with a new egg? Chirp will forget everything.')){ localStorage.removeItem(KEY); S=load(); demoDays=0; checkDay(); refresh(); say('Feed me pictures! That is how I learn.'); } }
function refresh(){
  const [emo,st]=stageInfo();
  document.getElementById('pet').textContent=emo;
  document.getElementById('stage').textContent=st;
  const pct=Math.round(practice());
  document.getElementById('meterPct').textContent=pct+'%';
  document.getElementById('meterFill').style.width=pct+'%';
  document.getElementById('cFruit').textContent='🍎 fruit examples: '+S.fruit;
  document.getElementById('cAnimal').textContent='🐾 animal examples: '+S.animal;
  document.getElementById('cDays').textContent='📅 days trained: '+(S.days.length+demoDays);
  const full=S.fedToday>=FEEDS_PER_DAY;
  document.getElementById('fullNote').style.display=full?'block':'none';
  document.getElementById('btnFruit').disabled=full;
  document.getElementById('btnAnimal').disabled=full;
}
checkDay(); newFood(); refresh();
