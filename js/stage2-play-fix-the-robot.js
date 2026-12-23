/* ---------- Level definitions ---------- */
const L1={
  hint:'Robo learned "cat vs dog" from the dataset below. Look at its test results: something in the training data taught it WRONG. Tap a training card to flip its label.',
  dsHint:'Tap a card to flip its label between CAT and DOG. Find the mislabelled ones!',
  data:[
    {e:'🐱',true_g:'cat',label:'cat'},{e:'🐶',true_g:'dog',label:'dog'},
    {e:'🐈',true_g:'cat',label:'cat'},{e:'🐕',true_g:'dog',label:'cat'},
    {e:'🐈‍⬛',true_g:'cat',label:'cat'},{e:'🦮',true_g:'dog',label:'dog'},
    {e:'🐩',true_g:'dog',label:'cat'},{e:'🐱',true_g:'cat',label:'cat'},
  ],
  tests:[{e:'🐶',want:'dog'},{e:'🐩',want:'dog'},{e:'🐱',want:'cat'},{e:'🐕',want:'dog'}],
  lesson:'💡 Robo copies its data. Two dogs were labelled "cat", so Robo learned that some dogs ARE cats. Fixing the <b>labels</b>, not the robot, fixes the answers. Data quality beats clever code!',
};
const L2={
  hint:'Robo learned "cat" only from photos of ORANGE cats. Now look who fails the tests… Fix it by ADDING variety from the photo drawer.',
  dsHint:'This dataset is one-sided (skewed): every cat is orange! You can\'t flip labels here; you need MORE VARIED examples.',
  data:[
    {e:'🐱',true_g:'cat',label:'cat',locked:true},{e:'🐱',true_g:'cat',label:'cat',locked:true},
    {e:'🐱',true_g:'cat',label:'cat',locked:true},{e:'🐶',true_g:'dog',label:'dog',locked:true},
    {e:'🐕',true_g:'dog',label:'dog',locked:true},{e:'🦮',true_g:'dog',label:'dog',locked:true},
  ],
  drawer:[
    {e:'🐈‍⬛',g:'cat',helps:true,n:'black cat'},{e:'🐱',g:'cat',helps:false,n:'another orange cat'},
    {e:'🐈',g:'cat',helps:true,n:'grey tabby'},{e:'🐶',g:'dog',helps:false,n:'another dog'},
    {e:'😺',g:'cat',helps:true,n:'white cat'},{e:'🐱',g:'cat',helps:false,n:'orange cat again'},
  ],
  tests:[{e:'🐱',want:'cat'},{e:'🐈‍⬛',want:'cat'},{e:'🐈',want:'cat'},{e:'🐶',want:'dog'}],
  lesson:'💡 Nothing was mislabelled. The data was <b>one-sided</b>. Robo had never seen a black or grey cat, so it failed on them. Adding more orange cats doesn\'t help; only <b>variety</b> does. This is why skewed data makes unfair AI!',
};
let level=0, D=null, added=[], solvedFlags=[false,false];
function setLevel(l){
  level=l; added=[];
  D = l===0? JSON.parse(JSON.stringify(L1)) : JSON.parse(JSON.stringify(L2));
  document.getElementById('lt0').classList.toggle('on',l===0);
  document.getElementById('lt1').classList.toggle('on',l===1);
  document.getElementById('testHint').textContent=D.hint;
  document.getElementById('dsHint').textContent=D.dsHint;
  document.getElementById('lesson').textContent='Fix the data, press Retrain, and the lesson appears here.';
  document.getElementById('drawerWrap').style.display= l===1?'block':'none';
  document.getElementById('fb').textContent='';
  renderData(); if(l===1) renderDrawer();
  runTests(false);
}
function renderData(){
  document.getElementById('dataset').innerHTML=D.data.map((d,i)=>{
    const fixed = !d.locked && d.label===d.true_g && d.was_flipped;
    return '<div class="ex'+(fixed?' fixed':'')+(d.added?' added':'')+'" onclick="flip('+i+')"><div class="em">'+d.e+'</div><div class="lab">'+d.label.toUpperCase()+'</div></div>';
  }).join('');
}
function flip(i){
  const d=D.data[i];
  if(d.locked||d.added) return;
  d.label = d.label==='cat'?'dog':'cat';
  d.was_flipped = true;
  renderData();
}
function renderDrawer(){
  document.getElementById('drawer').innerHTML=D.drawer.map((p,i)=>
    added.includes(i)? '' :
    '<div class="ex" onclick="addPhoto('+i+')"><div class="em">'+p.e+'</div><div class="lab">'+p.n+'</div></div>'
  ).join('');
}
function addPhoto(i){
  if(added.includes(i)) return;
  added.push(i);
  const p=D.drawer[i];
  D.data.push({e:p.e,true_g:p.g,label:p.g,locked:true,added:true,helps:p.helps});
  renderData(); renderDrawer();
}
function solved(){
  if(level===0) return D.data.every(d=>d.label===d.true_g);
  const helpCount=D.data.filter(d=>d.added&&d.helps).length;
  return helpCount>=2;
}
function runTests(afterRetrain){
  const ok=solved();
  document.getElementById('tests').innerHTML=D.tests.map(t=>{
    let pass;
    if(level===0){
      /* mislabelled dogs poison the "dog" concept: cat tests pass, dog tests fail */
      const mislabeled=!D.data.every(d=>d.label===d.true_g);
      pass = !mislabeled || t.want==='cat';
    } else {
      /* skew: common looks pass; unusual cats need >=2 varied examples added */
      const helpCount=D.data.filter(d=>d.added&&d.helps).length;
      pass = (t.e==='🐱'||t.e==='🐶')? true : helpCount>=2;
    }
    const guess= pass? t.want : (t.want==='cat'?'dog':'cat');
    return '<div class="test '+(pass?'ok':'bad')+'"><div class="em">'+t.e+'</div><div class="g">Robo says: “'+guess+'”</div><div class="v">'+(pass?'✔ PASS':'✘ FAIL')+'</div></div>';
  }).join('');
  const fb=document.getElementById('fb');
  if(!afterRetrain){ fb.textContent=''; return; }
  if(ok){
    fb.className='fb ok'; fb.textContent='🎉 All tests pass! You fixed Robo by fixing its DATA.';
    document.getElementById('lesson').innerHTML=D.lesson;
    solvedFlags[level]=true;
    document.getElementById('lt'+level).classList.add('done');
  } else {
    fb.className='fb no';
    fb.textContent= level===0? '🤔 Still failing. Compare each card\'s picture with its label: every card must be labelled truthfully.' :
      '🤔 Still failing on unusual cats. Hint: adding more ORANGE cats or more dogs won\'t help. Add cats that look DIFFERENT.';
  }
}
function retrain(){ runTests(true); }
setLevel(0);
