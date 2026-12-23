/* Each step: candidate words with counts "from the training stories". The top count continues the sentence.
   Keep an even number of rounds, so that each player picks first equally often. */
const ROUNDS=[
  { start:'The hungry dragon', steps:[
    {cands:[['ate',48],['flew',31],['sang',6],['slept',15]]},
    {cands:[['a mountain of',12],['ten crunchy',26],['the whole',41],['one tiny',21]]},
    {cands:[['tacos.',19],['knights.',9],['birthday cake.',52],['homework.',20]]},
  ]},
  { start:'My robot teacher', steps:[
    {cands:[['explains',44],['forgets',12],['dances',9],['repeats',35]]},
    {cands:[['every lesson',47],['the answers',28],['my name',17],['a joke',8]]},
    {cands:[['twice.',36],['backwards.',14],['very slowly.',42],['in song.',8]]},
  ]},
  { start:'On the moon, astronauts', steps:[
    {cands:[['float',51],['bounce',33],['nap',7],['race',9]]},
    {cands:[['above the',38],['around the',30],['inside the',22],['under the',10]]},
    {cands:[['crater.',45],['flag.',25],['spaceship.',24],['cheese.',6]]},
  ]},
  { start:'Every morning, the cat', steps:[
    {cands:[['waits',29],['sleeps',42],['reads',5],['jumps',24]]},
    {cands:[['under the',18],['behind the',14],['on the',56],['over the',12]]},
    {cands:[['roof.',21],['warm sofa.',47],['newspaper.',25],['piano.',7]]},
  ]},
];
let round=0, step=0, scores=[0,0], first=0, picks=[null,null], picking=0, sentenceWords=[];
function startRound(){
  step=0; sentenceWords=[ROUNDS[round].start];
  nextStep();
}
function nextStep(){
  picks=[null,null]; picking=first;
  renderSentence(true); renderCands(); renderTurn();
  document.getElementById('controls').innerHTML='';
}
function renderSentence(cursor){
  document.getElementById('sentence').innerHTML=sentenceWords.join(' ')+(cursor?' <span class="cursor">▮</span>':'');
}
function renderTurn(){
  document.getElementById('ps0').classList.toggle('turn',picking===0&&picks[0]===null);
  document.getElementById('ps1').classList.toggle('turn',picking===1&&picks[1]===null);
  const msg= picks[first]===null? (first===0?'🔴 Player 1':'🔵 Player 2')+' picks first: which word did the model see most often?'
    : (first===0?'🔵 Player 2':'🔴 Player 1')+', your turn: pick a DIFFERENT word.';
  document.getElementById('turnmsg').textContent=msg;
}
function renderCands(revealed){
  const cs=ROUNDS[round].steps[step].cands;
  const max=Math.max(...cs.map(c=>c[1]));
  document.getElementById('cands').innerHTML=cs.map((c,i)=>{
    const pickedBy = picks[0]===i? 0 : (picks[1]===i? 1 : null);
    const cls='cand'+(pickedBy===0?' p1':pickedBy===1?' p2':'');
    const tag= pickedBy===null? '' : (pickedBy===0?'🔴 P1':'🔵 P2');
    const w=revealed? Math.round(c[1]/max*100) : 0;
    return '<div class="'+cls+'" onclick="pick('+i+')"><div class="w">'+c[0]+'</div><div class="tag">'+tag+'</div>'+
      '<div class="track"><div class="fill" style="width:'+w+'%">'+(revealed?c[1]:'')+'</div></div></div>';
  }).join('');
}
function pick(i){
  if(picks[picking]!==null) return;              /* both picked already */
  if(picks[0]===i||picks[1]===i) return;         /* word taken */
  picks[picking]=i;
  const other=1-picking;
  if(picks[other]===null){ picking=other; renderCands(); renderTurn(); }
  else reveal();
}
function reveal(){
  const cs=ROUNDS[round].steps[step].cands;
  renderCands(true);
  scores[0]+= picks[0]!==null? cs[picks[0]][1] : 0;
  scores[1]+= picks[1]!==null? cs[picks[1]][1] : 0;
  updScores();
  const top=cs.reduce((a,b)=>a[1]>=b[1]?a:b);
  sentenceWords.push(top[0]);
  renderSentence(false);
  const p0=cs[picks[0]][1], p1=cs[picks[1]][1];
  document.getElementById('turnmsg').textContent =
    p0===p1? 'A tie this turn: both words were equally common!' :
    (p0>p1?'🔴 Player 1':'🔵 Player 2')+' matched the data better! The model continues with “'+top[0]+'”.';
  const lastStep = step>=ROUNDS[round].steps.length-1;
  document.getElementById('controls').innerHTML='<button class="btn" onclick="'+(lastStep?'endRound()':'advance()')+'">'+(lastStep?'Finish sentence 🏁':'Next word ➜')+'</button>';
  document.getElementById('ps0').classList.remove('turn'); document.getElementById('ps1').classList.remove('turn');
}
function advance(){ step++; nextStep(); }
function endRound(){
  first=1-first; round++;
  if(round>=ROUNDS.length){
    const w= scores[0]===scores[1]? 'It’s a tie!' : (scores[0]>scores[1]?'🔴 Player 1 wins!':'🔵 Player 2 wins!');
    document.getElementById('turnmsg').textContent='🏆 '+w;
    document.getElementById('cands').innerHTML='';
    document.getElementById('lesson').innerHTML='🧠 <b>What just happened:</b> our game chose the most common ending every time. A chatbot can give several endings a chance and pick one of them, so its answer can change. It learns from far more than simple counts, but it is still predicting what comes next. A popular answer can still be wrong. Which fact would <i>you</i> check?';
    document.getElementById('controls').innerHTML='<button class="btn" onclick="restart()">🔁 Rematch</button>';
    return;
  }
  document.getElementById('lesson').textContent='New sentence! '+(first===0?'Player 1':'Player 2')+' picks first this time.';
  startRound();
}
function restart(){ round=0; scores=[0,0]; first=0; updScores(); startRound(); }
function updScores(){ document.getElementById('pt0').textContent=scores[0]; document.getElementById('pt1').textContent=scores[1]; }
startRound();
