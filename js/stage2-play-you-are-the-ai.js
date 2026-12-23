/* Each round: features (values), options, answer index, reveal emoji + why */
const ITEMS=[
  {names:['legs','can fly (0/1)','lives in water (0/1)','size (1-10)'], vals:[4,0,0,3],
   opts:['Cat','Duck','Goldfish'], ans:0, e:'🐱',
   why:'4 legs, no flying, no water, small: the numbers point to a cat.'},
  {names:['legs','can fly (0/1)','lives in water (0/1)','size (1-10)'], vals:[2,1,1,4],
   opts:['Rabbit','Duck','Horse'], ans:1, e:'🦆',
   why:'2 legs, flies AND swims: only the duck matches all the numbers.'},
  {names:['wheels','carries people (0/1)','flies (0/1)','speed (1-10)'], vals:[0,1,0,2],
   opts:['Boat','Bicycle','Plane'], ans:0, e:'⛵',
   why:'Zero wheels but carries people, slow: a boat. Tricky without names, right?'},
  {names:['round (0/1)','edible (0/1)','grows on trees (0/1)','size (1-10)'], vals:[1,1,1,2],
   opts:['Apple','Football','Pumpkin'], ans:0, e:'🍎',
   why:'Round, edible, from a tree, small → apple. A football is round but you can’t eat it!'},
];
/* Part 1: rounds 0-1 numbers only. Part 2: rounds 2-3 with names */
let round=0, score=0, done=false;
function labelled(){ return round>=2; }
function render(){
  const it=ITEMS[round];
  document.getElementById('phase').textContent = labelled()? 'Part 2 · numbers WITH feature names' : 'Part 1 · numbers only, just like a real model';
  document.getElementById('qtitle').textContent='Round '+(round+1)+' of '+ITEMS.length+': what is this?';
  document.getElementById('feats').innerHTML = it.vals.map((v,i)=>
    '<div class="feat"><div class="k">'+(labelled()? it.names[i] : 'FEATURE '+String.fromCharCode(65+i))+'</div><div class="v">'+v+'</div></div>').join('');
  document.getElementById('opts').innerHTML = it.opts.map((o,i)=>
    '<button class="opt" id="o'+i+'" onclick="pick('+i+')">'+o+'</button>').join('');
  document.getElementById('reveal').innerHTML='';
  document.getElementById('nextrow').style.display='none';
  updScore();
}
function pick(i){
  const it=ITEMS[round];
  document.querySelectorAll('.opt').forEach(b=>b.disabled=true);
  document.getElementById('o'+it.ans).classList.add('right');
  if(i===it.ans){ score++; } else { document.getElementById('o'+i).classList.add('wrong'); }
  document.getElementById('reveal').innerHTML='<span class="big">'+it.e+'</span>'+(i===it.ans?'✔ Correct! ':'✘ It was '+it.opts[it.ans]+'. ')+it.why;
  document.getElementById('nextrow').style.display='flex';
  updScore();
}
function next(){
  round++;
  if(round>=ITEMS.length){ finish(); return; }
  render();
}
function finish(){
  done=true;
  document.getElementById('phase').textContent='finished';
  document.getElementById('qtitle').textContent='You scored '+score+' / '+ITEMS.length+'!';
  document.getElementById('feats').innerHTML='<div class="feat" style="min-width:220px"><div class="k">WHAT YOU JUST FELT</div><div class="v" style="font-size:18px">Being a model 🤖</div></div>';
  document.getElementById('opts').innerHTML='';
  document.getElementById('reveal').innerHTML='A model never “sees” a duck; it sees <b>[2, 1, 1, 4]</b>. It can still guess well, but only because humans picked useful features and gave it good examples. No pictures. No understanding. <b>Just numbers.</b>';
  document.getElementById('nextrow').innerHTML='<button class="btn" onclick="restart()">🔁 Play again</button>';
  document.getElementById('nextrow').style.display='flex';
  updScore();
}
function restart(){ round=0; score=0; done=false;
  document.getElementById('nextrow').innerHTML='<button class="btn violet" onclick="next()">Next ➜</button>';
  render(); }
function updScore(){ document.getElementById('score').textContent= done? '' : 'score: '+score; }
render();
