/* ----- CODE TABS ----- */
document.querySelectorAll('.codetab[data-target]').forEach(tab=>{
  tab.onclick=()=>{
    const group=tab.closest('.codecard');
    group.querySelectorAll('.codetab').forEach(t=>t.classList.remove('active'));
    group.querySelectorAll('pre').forEach(p=>p.classList.add('hidden'));
    tab.classList.add('active');
    group.querySelector('#'+tab.dataset.target).classList.remove('hidden');
  };
});
/* ----- COPY ----- */
document.querySelectorAll('.copybtn').forEach(b=>{
  b.onclick=()=>{
    const txt=document.getElementById(b.dataset.copy).innerText;
    navigator.clipboard.writeText(txt).then(()=>{const o=b.textContent;b.textContent='Copied ✓';setTimeout(()=>b.textContent=o,1200);});
  };
});
/* ----- SCHEMA TOGGLE ----- */
document.querySelectorAll('.toggle button').forEach(btn=>{
  btn.onclick=()=>{
    document.querySelectorAll('.toggle button').forEach(b=>b.classList.remove('on'));
    btn.classList.add('on');
    const hand=btn.dataset.sc==='hand';
    document.getElementById('scHand').style.display=hand?'':'none';
    document.getElementById('scPyd').style.display=hand?'none':'';
  };
});
/* ----- SEQUENCE VISUALIZER ----- */
const seqMsgs=[...document.querySelectorAll('#seqList .msg')];
const insights=[
  "Step 1: You send a question. It enters the message list as a <b>user</b> message.",
  "Step 2: The model replies with a <b>tool call</b>, not text. It's only a request.",
  "Step 3: Your application looks up and runs the function. The model never executes it.",
  "Step 4: The result is added back as a <b>tool</b> message, tagged with the call id.",
  "Step 5: Now the model writes the real answer. Done!",
];
let seqI=0;
const seqCounter=document.getElementById('seqCounter');
const seqInsight=document.getElementById('seqInsight');
document.getElementById('seqStep').onclick=()=>{
  if(seqI>=seqMsgs.length)return;
  seqMsgs[seqI].classList.add('show');
  seqInsight.innerHTML=insights[seqI];
  seqI++; seqCounter.textContent='Step '+seqI+' / 5';
};
document.getElementById('seqReset').onclick=()=>{
  seqMsgs.forEach(m=>m.classList.remove('show'));
  seqI=0;seqCounter.textContent='Step 0 / 5';seqInsight.innerHTML='&nbsp;';
};

/* ----- CONSOLE SIM ----- */
const TEMPS={Cairo:"28",Mumbai:"31","São Paulo":"26",Lagos:"30",Toronto:"18",Jakarta:"32"};
let city="Cairo";
document.querySelectorAll('#cityPick button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#cityPick button').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');city=b.dataset.c;document.getElementById('cityLabel').textContent=city;
});
function typeLines(el, lines){
  el.innerHTML='';let i=0;
  (function next(){
    if(i>=lines.length)return;
    const div=document.createElement('div');div.innerHTML=lines[i];el.appendChild(div);
    i++;setTimeout(next,650);
  })();
}
document.getElementById('runConsole').onclick=()=>{
  const t=TEMPS[city];
  typeLines(document.getElementById('consoleBody'),[
    '<span class="pl">&gt;&gt;&gt;</span> agent("What is the temperature in '+city+'?")',
    '<span class="tc">↳ tool call</span>  get_temperature(city="'+city+'")',
    '<span class="res">↳ executing</span> get_temperature  →  returns "'+t+'"',
    '<span class="res">↳ tool result</span> sent back to the model',
    '<span class="fin">The current temperature in '+city+' is '+t+'°C.</span>',
  ]);
};

/* ----- QUIZ ----- */
const QUIZ=[
  {q:"When the model asks for a tool, who actually runs it?",
   opts:["The model runs it inside the provider","Your application runs the function","It runs on its own, with no code at all"],c:1,
   ex:"The model only sends a tool call (a request). Your app finds the matching function, runs it, and sends the result back."},
  {q:"What helps the model pick the right tool and inputs?",
   opts:["Clear names and descriptions in the schema","Listing every tool in alphabetical order","Choosing the largest, most expensive model"],c:0,
   ex:"The model reads the names and descriptions to choose a tool and fill its inputs. Clearer descriptions mean better tool calls."},
  {q:"What makes the agent loop stop?",
   opts:["After exactly one tool call has been made","When a fixed time limit eventually runs out","When the model's reply has no tool call"],c:2,
   ex:"The loop repeats until the model replies with no tool call. That reply is the final answer; there's no fixed time or one-call rule."},
  {q:"How is the inside message list different from the on-screen chat?",
   opts:["It is exactly the same as the visible chat","It also keeps the system prompt and tool steps","It keeps only the user's own questions"],c:1,
   ex:"The inside list also holds the system prompt, the model's tool calls, and the tool results, not just the two visible turns."},
  {q:"Your agent has a tool that can send emails. What's the most responsible design?",
   opts:["Let it send to anyone instantly, to save time","Let it send first, then tell the user afterwards","Show the draft and let the user approve it"],c:2,
   ex:"Keep a person in control. For actions that affect others, the agent should pause and ask before acting, not act first and explain later."},
];
let score=0;const answered=new Set();const quizBox=document.getElementById('quiz');
QUIZ.forEach((item,qi)=>{
  const wrap=document.createElement('div');wrap.className='q';
  wrap.innerHTML='<div class="qq">'+(qi+1)+'. '+item.q+'</div>';
  const opts=document.createElement('div');opts.className='opts';
  const fb=document.createElement('div');fb.className='fb';
  item.opts.forEach((o,oi)=>{
    const btn=document.createElement('button');btn.className='opt';btn.textContent=o;
    btn.onclick=()=>{
      if(answered.has(qi))return;answered.add(qi);
      [...opts.children].forEach(b=>b.disabled=true);
      if(oi===item.c){btn.classList.add('correct');score++;document.getElementById('quizScore').textContent=score;
        fb.className='fb show yay';fb.innerHTML='✓ Correct. '+item.ex;}
      else{btn.classList.add('wrong');opts.children[item.c].classList.add('correct');
        fb.className='fb show nope';fb.innerHTML='✗ Not quite. '+item.ex;}
    };
    opts.appendChild(btn);
  });
  wrap.appendChild(opts);wrap.appendChild(fb);quizBox.appendChild(wrap);
});
