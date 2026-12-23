/* ---------- Toy A: Silly Story Dial ---------- */
/* word pools ordered from most likely to most surprising */
const POOLS=[
  ['The',['The','A','One','Yesterday a','Suddenly a']],
  ['animal',['cat','dog','bunny','dinosaur','robot','banana']],
  ['action',['sleeps','plays','jumps','sings','flies','dances backwards']],
  ['place',['at home.','in the garden.','at school.','on the moon.','inside a teapot.','under a rainbow.']],
];
function pickIdx(t,n){
  /* t 0..1 : 0 always index 0; 1 uniform-random */
  if(Math.random()>t) return 0;
  return Math.floor(Math.random()*n);
}
function spin(){
  const t=document.getElementById('dial').value/100;
  const host=document.getElementById('story'); host.innerHTML='';
  POOLS.forEach(([_,pool])=>{
    const i=pickIdx(t,pool.length);
    const w=document.createElement('span');
    w.className='word'+(i>1?' hot':''); w.textContent=pool[i];
    host.appendChild(w);
  });
  const note=document.getElementById('dialNote');
  if(t<.15) note.textContent='Sensible: the same safe words each time.';
  else if(t<.6) note.textContent='In the middle: a few surprises!';
  else note.textContent='Silly: lots of surprises! It may not make sense.';
}
/* ---------- Toy B: More Examples ---------- */
const TESTS=[{e:'🐱',cat:true},{e:'🐈',cat:true},{e:'🐶',cat:false},{e:'🐈‍⬛',cat:true},{e:'🦊',cat:false},{e:'🐰',cat:false}];
function retrain(){
  const n=+document.getElementById('exSlider').value;
  const acc=Math.min(95,15+n*4);
  document.getElementById('album').innerHTML=Array.from('🐱'.repeat(n)).map(c=>'<span>'+c+'</span>').join('');
  const f=document.getElementById('accFill'); f.style.width=acc+'%'; f.textContent=acc+'%';
  /* deterministic: first k of 6 correct so sliding feels stable */
  const k=Math.round(6*acc/100);
  document.getElementById('guesses').innerHTML=TESTS.map((tst,i)=>{
    const right=i<k;
    const guessCat= right? tst.cat : !tst.cat;
    return '<div class="guess '+(right?'right':'wrong')+'"><div class="em">'+tst.e+'</div><div>'+(guessCat?'“cat!”':'“not cat”')+'</div><div class="verdict">'+(right?'✔ right':'✘ wrong')+'</div></div>';
  }).join('');
  const note=document.getElementById('exNote');
  if(n<4) note.textContent='With only '+n+' photo'+(n>1?'s':'')+', Robo gets lots wrong.';
  else if(n<12) note.textContent='Better! More photos help Robo learn.';
  else note.textContent='Lots of photos make good guesses. But AI can still be wrong!';
}
spin(); retrain();
