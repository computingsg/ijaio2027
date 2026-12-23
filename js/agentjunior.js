/* ---------- LESSON 2: sorting game ---------- */
const POOL=[
  {t:"What is 5 + 3?",a:"think"},
  {t:"Weather in Nairobi right now?",a:"tool"},
  {t:"What colour is the sky?",a:"think"},
  {t:"How many library books today?",a:"tool"},
  {t:"Tell me a short story",a:"think"},
  {t:"What time is it in Tokyo now?",a:"tool"},
];
let selected=null, placedCount=0, mistakes=0;
const pool=document.getElementById('chipPool');
const help=document.getElementById('sortHelp');
POOL.forEach((q,i)=>{
  const c=document.createElement('button');
  c.className='chip';c.textContent=q.t;c.dataset.ans=q.a;c.dataset.i=i;
  c.onclick=()=>{ if(c.classList.contains('placed'))return;
    document.querySelectorAll('.chip.selected').forEach(x=>x.classList.remove('selected'));
    selected=c;c.classList.add('selected');help.textContent='Now tap a box: 🧠 thinking or 🛠️ tool';};
  pool.appendChild(c);
});
document.querySelectorAll('.zone').forEach(z=>{
  z.onclick=()=>{
    if(!selected)return;
    const want=z.dataset.zone, got=selected.dataset.ans;
    if(want===got){
      selected.classList.remove('selected');selected.classList.add('placed','correct');
      z.querySelector('.chips').appendChild(selected);
      selected=null;placedCount++;help.textContent='Yes! 🎉 Pick another question.';
      if(placedCount===POOL.length)help.textContent='All sorted! You did it! 🏅';
    }else{
      selected.classList.add('wrong');
      const bad=selected;setTimeout(()=>bad.classList.remove('wrong'),350);
      mistakes++;updateStars();help.textContent='Oops, try the other box! 💪';
    }
  };
});
function updateStars(){
  const stars=document.querySelectorAll('#stars .star');
  const left=Math.max(0,stars.length-mistakes);
  stars.forEach((s,i)=>s.classList.toggle('on',i<left));
}
updateStars();

/* ---------- LESSON 4: agent loop animation ---------- */
const LOOP_Q=[
  {tool:"🌡️ Weather Tool",input:"Cairo",result:"28°C",answer:"It's 28°C and sunny in Cairo today! ☀️"},
  {tool:"🧮 Calculator",input:"12 × 8",result:"96",answer:"12 × 8 = 96. Nice maths! 🔢"},
  {tool:"📚 Library Finder",input:"dinosaurs",result:"3 books",answer:"I found 3 great dinosaur books for you! 🦕"},
];
let chosenQ=0;
document.querySelectorAll('.qpick').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.qpick').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');chosenQ=+b.dataset.q;
});
function buildLoop(container, q){
  const steps=[
    {cls:'',n:1,b:'You ask a question',s:'Robo reads it carefully 👀'},
    {cls:'',n:2,b:'Robo thinks',s:'“Do I need a tool for this?” 🤔'},
    {cls:'tool',n:3,b:'Robo picks a tool',s:'Choosing: '+q.tool},
    {cls:'tool',n:4,b:'Robo uses the tool',s:'Input: “'+q.input+'” → got: '+q.result},
    {cls:'answer',n:5,b:'Robo answers you',s:'And remembers the chat 🧠'},
  ];
  container.innerHTML='';
  return steps.map(st=>{
    const d=document.createElement('div');
    d.className='step '+st.cls;
    d.innerHTML='<div class="num">'+st.n+'</div><div><b>'+st.b+'</b><small>'+st.s+'</small></div>';
    container.appendChild(d);return d;
  });
}
function runSteps(container, bubble, textEl, q){
  const els=buildLoop(container,q);
  bubble.classList.remove('show');
  els.forEach((el,i)=>setTimeout(()=>el.classList.add('show'), i*650));
  setTimeout(()=>{textEl.textContent=q.answer;bubble.classList.add('show');}, els.length*650+250);
}
document.getElementById('runLoop').onclick=()=>{
  runSteps(document.getElementById('loopSteps'),
           document.getElementById('loopAnswer'),
           document.getElementById('answerText'), LOOP_Q[chosenQ]);
};

/* ---------- LESSON 6: try-it weather ---------- */
const TEMPS={Nairobi:"24°C 🌤️",Mumbai:"31°C ☀️",Toronto:"18°C ⛅",Sydney:"22°C 🌈"};
let chosenCity="Nairobi";
document.querySelectorAll('.qpick2').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.qpick2').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');chosenCity=b.dataset.c;
});
document.getElementById('askRobo').onclick=()=>{
  const q={tool:"🌡️ Weather Tool",input:chosenCity,result:TEMPS[chosenCity],
           answer:"The weather in "+chosenCity+" is "+TEMPS[chosenCity]+" right now!"};
  runSteps(document.getElementById('trySteps'),
           document.getElementById('tryAnswer'),
           document.getElementById('tryText'), q);
};

/* ---------- LESSON 7: quiz ---------- */
const QUIZ=[
  {q:"What is an AI agent?",opts:["A helper that can use tools","A kind of pencil","A video game"],c:0,
   yay:"Yes! An agent is a smart helper that uses tools. 🎉",nope:"Not quite. An agent USES tools to help you."},
  {q:"Robo doesn't know today's weather. What should it use?",opts:["Its memory","A weather tool","A song"],c:1,
   yay:"Correct! Fresh facts need a tool. 🌡️",nope:"Today's weather changes, so Robo needs a TOOL."},
  {q:"In the agent loop, who uses the tool and then answers you?",opts:["You do","Robo the agent","Nobody"],c:1,
   yay:"That's it! The agent uses the tool, then answers. 🔁",nope:"It's the agent: it uses the tool, then tells you."},
];
let quizScore=0, answered=new Set();
const quizBox=document.getElementById('quiz');
QUIZ.forEach((item,qi)=>{
  const wrap=document.createElement('div');wrap.className='q';
  wrap.innerHTML='<div class="qq">'+(qi+1)+'. '+item.q+'</div>';
  const opts=document.createElement('div');opts.className='opts';
  const fb=document.createElement('div');fb.className='fb';
  item.opts.forEach((o,oi)=>{
    const btn=document.createElement('button');btn.className='opt';btn.textContent=o;
    btn.onclick=()=>{
      if(answered.has(qi))return;
      if(oi===item.c){
        btn.classList.add('correct');answered.add(qi);quizScore++;
        document.getElementById('quizScore').textContent=quizScore;
        fb.className='fb show yay';fb.textContent='✅ '+item.yay;
        [...opts.children].forEach(b=>b.disabled=true);
      }else{
        btn.classList.add('wrong');btn.disabled=true;
        fb.className='fb show nope';fb.textContent='❌ '+item.nope+' Try again!';
      }
    };
    opts.appendChild(btn);
  });
  wrap.appendChild(opts);wrap.appendChild(fb);quizBox.appendChild(wrap);
});
