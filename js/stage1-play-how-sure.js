/* clue 1 fits 2-3 options; clue 2 narrows; clue 3 decides */
const ROUNDS=[
  {clues:['I have four legs.','I love chasing balls.','I say WOOF!'],
   opts:[['🐱','cat'],['🐶','dog'],['🦆','duck']], ans:1},
  {clues:['I am yellow.','I love swimming.','I say QUACK!'],
   opts:[['🍌','banana'],['☀️','sun'],['🦆','duck']], ans:2},
  {clues:['I am round.','You can eat me.','I grow on trees.'],
   opts:[['⚽','ball'],['🍊','orange'],['🌕','moon']], ans:1},
  {clues:['I am very big.','I live in the sea.','I blow water into the air!'],
   opts:[['🐘','elephant'],['🏠','house'],['🐋','whale']], ans:2},
];
let r=0, shown=1, stars=0, picked=null, locked=false;
function render(){
  const R=ROUNDS[r];
  document.getElementById('rnum').textContent=r+1;
  document.getElementById('clues').innerHTML=R.clues.map((c,i)=>
    i<shown? '<div class="clue">🔎 Clue '+(i+1)+': '+c+'</div>'
           : '<div class="clue mystery">🔒 Clue '+(i+1)+': ???</div>').join('');
  document.getElementById('opts').innerHTML=R.opts.map((o,i)=>
    '<button class="opt'+(picked===i?' sel':'')+'" id="o'+i+'" onclick="pick('+i+')"><span class="em">'+o[0]+'</span>'+o[1]+'</button>').join('');
  document.getElementById('confbox').style.display= picked!==null&&!locked? 'block':'none';
  document.getElementById('moreBtn').disabled= shown>=R.clues.length;
  document.getElementById('moreBtn').textContent= shown>=R.clues.length? '🔎 No more clues. Time to decide!' : '🔎 Show me another clue';
}
function pick(i){ if(locked) return; picked=i; render(); }
function moreClue(){ if(shown<ROUNDS[r].clues.length){ shown++; picked=null; render(); } }
function lockIn(bet){
  if(picked===null||locked) return;
  locked=true;
  const R=ROUNDS[r], right=picked===R.ans;
  document.querySelectorAll('.opt').forEach(b=>b.onclick=null);
  document.getElementById('o'+R.ans).classList.add('right');
  if(!right) document.getElementById('o'+picked).classList.add('wrong');
  const fb=document.getElementById('fb');
  if(right){
    stars+=bet;
    if(bet===3&&shown===1){ fb.className='fb warn';
      fb.textContent='🎉 Right! But that was lucky. One clue is not much.'; }
    else if(bet===3&&shown===R.clues.length){ fb.className='fb ok';
      fb.textContent='🌟 Perfect! You had lots of clues, so you could be sure.'; }
    else { fb.className='fb ok';
      fb.textContent='✔ Correct! You won '+bet+'⭐.'; }
  } else {
    const lost=Math.min(bet,stars);
    stars-=lost;
    fb.className='fb no';
    fb.textContent='✘ It was the '+R.opts[R.ans][1]+'! '+(lost?'You lost '+lost+'⭐.':'You had no stars to lose.')+(shown===1?' Next time, get more clues first!':' That was tricky!');
  }
  document.getElementById('stars').textContent=stars;
  document.getElementById('confbox').style.display='none';
  const nr=document.getElementById('nextrow');
  nr.style.display='flex';
  nr.innerHTML= r<ROUNDS.length-1? '<button class="btn violet" onclick="next()">Next mystery ➜</button>'
    : '<button class="btn violet" onclick="finish()">See my result 🏁</button>';
  document.getElementById('note').textContent='';
  render(); /* re-render keeps highlights via classes below */
  document.getElementById('o'+R.ans).classList.add('right');
  if(!right) document.getElementById('o'+picked).classList.add('wrong');
  document.querySelectorAll('.opt').forEach(b=>b.onclick=null);
}
function next(){ r++; shown=1; picked=null; locked=false;
  document.getElementById('fb').className='fb'; document.getElementById('nextrow').style.display='none';
  document.getElementById('note').textContent='Right wins stars. Wrong loses stars.';
  render(); }
function finish(){
  document.getElementById('title').textContent='🏁 You finished with '+stars+'⭐!';
  document.getElementById('clues').innerHTML='<div class="clue">🤖 A good robot says <b>how sure</b> it is. More clues help it be more sure.</div><div class="clue">💡 Does a computer sound very sure? Still say: "Let\'s check!"</div>';
  document.getElementById('opts').innerHTML='';
  document.getElementById('fb').className='fb';
  document.getElementById('nextrow').innerHTML='<button class="btn violet" onclick="location.reload()">🔁 Play again</button>';
  document.getElementById('note').textContent='';
}
render();
