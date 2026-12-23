/* ============ shared: stars & confetti ============ */
var got = {};
function confetti(x,y){
  var ems=['🎉','⭐','✨','🎈','💫'];
  for(var i=0;i<7;i++){
    var s=document.createElement('span');s.className='conf';s.textContent=ems[i%ems.length];
    s.style.left=(x+(Math.random()*120-60))+'px';s.style.top=(y+(Math.random()*40-20))+'px';
    document.body.appendChild(s);(function(el){setTimeout(function(){el.remove();},1200);})(s);
  }
}
function updateStars(){
  var n=Object.keys(got).length;
  var box=document.getElementById('starBox');
  box.textContent='⭐ '+n+' / 8 big ideas';box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');
  var msg=document.getElementById('finaleMsg');
  if(n===8){msg.textContent='⭐ ALL EIGHT IDEAS COLLECTED: you officially know how AI works from first principles! ⭐';}
  else if(n>0){msg.textContent=n+' of 8 ideas collected. Keep going!';}
}
Array.prototype.forEach.call(document.querySelectorAll('[data-got]'),function(btn){
  btn.addEventListener('click',function(e){
    var k=btn.getAttribute('data-got');
    if(got[k])return;
    got[k]=true;btn.classList.add('done');btn.textContent='Idea '+k+' collected! ⭐';
    var m=document.querySelector('[data-map="'+k+'"]');if(m)m.classList.add('done');
    var r=btn.getBoundingClientRect();confetti(r.left+r.width/2,r.top);
    updateStars();
  });
});

/* ============ Step 1: pattern game ============ */
(function(){
  var patterns=[
    {seq:['🔴','🔵','🔴','🔵','🔴'],ans:'🔵',opts:['🔵','🔴','🟡']},
    {seq:['🐟','🐟','🐙','🐟','🐟'],ans:'🐙',opts:['🐟','🐙','🦀']},
    {seq:['⬛','⬜','⬜','⬛','⬜'],ans:'⬜',opts:['⬛','⬜','🟥']},
    {seq:['🌑','🌓','🌕','🌑','🌓'],ans:'🌕',opts:['🌑','🌕','🌓']},
    {seq:['1','2','4','8'],ans:'16',opts:['16','12','10']},
    {seq:['🍎','🍎','🍌','🍎','🍎'],ans:'🍌',opts:['🍎','🍌','🥝']},
    {seq:['⭐','💫','💫','⭐','💫'],ans:'💫',opts:['⭐','💫','✨']}
  ];
  var cur=0,solved=0,seqEl=document.getElementById('patSeq'),opsEl=document.getElementById('patOps'),
      fb=document.getElementById('patFb'),score=document.getElementById('patScore');
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function render(){
    var p=patterns[cur];
    seqEl.innerHTML='';fb.textContent='';fb.className='fb';
    p.seq.forEach(function(e){var s=document.createElement('span');s.textContent=e;seqEl.appendChild(s);});
    var q=document.createElement('span');q.className='q';q.textContent='?';seqEl.appendChild(q);
    opsEl.innerHTML='';
    shuffle(p.opts.slice()).forEach(function(o){
      var b=document.createElement('button');b.textContent=o;
      b.addEventListener('click',function(){
        if(o===p.ans){b.classList.add('good');fb.textContent='✅ Yes! You used the past to predict the future, exactly what AI does.';fb.className='fb ok';solved++;score.textContent='Solved: '+solved;q.textContent=o;}
        else{b.classList.add('bad');fb.textContent='🤔 Not quite. Look again at what repeats.';fb.className='fb no';}
      });
      opsEl.appendChild(b);
    });
  }
  document.getElementById('patNew').addEventListener('click',function(){cur=(cur+1)%patterns.length;render();});
  render();
})();

/* ============ Step 2: pixel painter ============ */
(function(){
  var N=5,grid=document.getElementById('pixGrid'),nums=document.getElementById('numGrid'),cells=[],labels=[];
  for(var i=0;i<N*N;i++){
    var c=document.createElement('div');c.className='cell';grid.appendChild(c);cells.push(c);
    var s=document.createElement('span');s.textContent='0';nums.appendChild(s);labels.push(s);
    (function(idx){cells[idx].addEventListener('click',function(){toggle(idx);});})(i);
  }
  function toggle(i){cells[i].classList.toggle('on');sync(i);}
  function sync(i){var on=cells[i].classList.contains('on');labels[i].textContent=on?'1':'0';labels[i].className=on?'on':'';}
  document.getElementById('pixClear').addEventListener('click',function(){cells.forEach(function(c,i){c.classList.remove('on');sync(i);});});
  document.getElementById('pixHeart').addEventListener('click',function(){
    var heart=[0,1,0,1,0, 1,1,1,1,1, 1,1,1,1,1, 0,1,1,1,0, 0,0,1,0,0];
    cells.forEach(function(c,i){c.classList.toggle('on',heart[i]===1);sync(i);});
  });
})();

/* ============ Step 3: word encoder ============ */
(function(){
  var words=[
    {w:'cat 🐱',v:[8,7,2],hint:'furry pet: high "animal", high "cuddly"'},
    {w:'dog 🐶',v:[8,8,2],hint:'furry pet, numbers close to cat!'},
    {w:'tiger 🐯',v:[9,3,2],hint:'animal but not cuddly. See the middle number drop'},
    {w:'banana 🍌',v:[1,2,9],hint:'not an animal at all, totally different list'},
    {w:'apple 🍎',v:[1,1,9],hint:'fruit, numbers close to banana!'}
  ];
  var chips=document.getElementById('wChips'),code=document.getElementById('wCode');
  words.forEach(function(o){
    var b=document.createElement('button');b.className='wchip';b.textContent=o.w;
    b.addEventListener('click',function(){
      Array.prototype.forEach.call(chips.children,function(x){x.classList.remove('sel');});
      b.classList.add('sel');
      code.innerHTML=o.w+' → <span class="lit">[ '+o.v.join(', ')+' ]</span><br><small style="font-weight:400">'+o.hint+'</small>';
    });
    chips.appendChild(b);
  });
})();

/* ============ Step 4: mixing machine ============ */
(function(){
  var ids=['Sweet','Crunch','WSweet','WCrunch'];
  function val(id){return parseFloat(document.getElementById('r'+id).value);}
  function upd(){
    ids.forEach(function(id){document.getElementById('o'+id).textContent=document.getElementById('r'+id).value;});
    var s=val('Sweet'),c=val('Crunch'),ws=val('WSweet'),wc=val('WCrunch');
    var score=s*ws+c*wc;
    document.getElementById('mixFormula').innerHTML=
      '<span class="f1">'+s+'</span> × <span class="f2">'+ws+'</span> + <span class="f1">'+c+'</span> × <span class="f2">'+wc+'</span> = <span class="fr">'+score+'</span>';
    var pct=Math.max(0,Math.min(100,(score+30)/60*100));
    document.getElementById('mixFill').style.width=pct+'%';
    document.getElementById('mixVal').textContent='yum score: '+score;
    var v=document.getElementById('mixVerdict');
    if(score>=15){v.textContent='😍 Robo LOVES it!';}
    else if(score>=5){v.textContent='😋 Robo likes it.';}
    else if(score>=-5){v.textContent='😐 Robo shrugs.';}
    else{v.textContent='🤢 Robo says no thanks!';}
  }
  ids.forEach(function(id){document.getElementById('r'+id).addEventListener('input',upd);});
  upd();
})();

/* ============ Step 5: gate ============ */
(function(){
  function upd(){
    var s=parseFloat(document.getElementById('rSig').value),t=parseFloat(document.getElementById('rThr').value);
    document.getElementById('oSig').textContent=s;document.getElementById('oThr').textContent=t;
    var on=s>=t,lamp=document.getElementById('lamp');
    lamp.classList.toggle('on',on);
    document.getElementById('gateRead').textContent= on ? ('score '+s+' ≥ gate '+t+' → signal PASSES ✅') : ('score '+s+' < gate '+t+' → signal blocked 🚫');
  }
  document.getElementById('rSig').addEventListener('input',upd);
  document.getElementById('rThr').addEventListener('input',upd);
  upd();
})();

/* ============ Step 6: learner ============ */
(function(){
  var w=1.0,x=3,target=12,timer=null,steps=0;
  var gW=document.getElementById('gW'),gG=document.getElementById('gGuess'),
      fill=document.getElementById('errFill'),lab=document.getElementById('errLab'),log=document.getElementById('learnLog');
  function render(msg){
    var guess=w*x,err=target-guess;
    gW.textContent=w.toFixed(2);gG.textContent=guess.toFixed(1);
    var pct=Math.min(100,Math.abs(err)/9*100);
    fill.style.width=pct+'%';
    lab.textContent='mistake size: '+Math.abs(err).toFixed(2)+(Math.abs(err)<0.05?' · PERFECT! 🎉':'');
    if(msg)log.innerHTML=msg;
  }
  function step(){
    var guess=w*x,err=target-guess;
    if(Math.abs(err)<0.05){render('🎉 Learned it! The secret number was <b>4</b>, found in '+steps+' nudges, never told the answer.');stop();return;}
    var nudge=0.1*err*x/3; /* gentle learning rate */
    w+=nudge;steps++;
    render('Step '+steps+': guess was '+guess.toFixed(1)+', answer is 12 → mistake '+err.toFixed(1)+' → nudge weight by '+(nudge>=0?'+':'')+nudge.toFixed(2));
  }
  function stop(){if(timer){clearInterval(timer);timer=null;document.getElementById('learnAuto').textContent='Keep learning ▶';}}
  document.getElementById('learnStep').addEventListener('click',function(){stop();step();});
  document.getElementById('learnAuto').addEventListener('click',function(){
    if(timer){stop();return;}
    this.textContent='Pause ⏸';var self=this;
    timer=setInterval(function(){step();},550);
  });
  document.getElementById('learnReset').addEventListener('click',function(){stop();w=1;steps=0;render('Reset! Press "Learn a little" to start nudging.');});
  render();
})();

/* ============ Step 7: chance spinner ============ */
(function(){
  var tally={apple:0,banana:0,kiwi:0},total=0;
  var res=document.getElementById('spinRes'),tal=document.getElementById('spinTally');
  function spin(){
    var r=Math.random(),pick= r<0.6?'apple': r<0.9?'banana':'kiwi';
    tally[pick]++;total++;
    return pick==='apple'?'🍎':pick==='banana'?'🍌':'🥝';
  }
  function show(){
    if(total===0){tal.textContent='No spins yet.';return;}
    function line(k,e){var pct=Math.round(tally[k]/total*100);return e+' '+k+': '+tally[k]+' ('+pct+'%)';}
    var note;
    if(total<15){note='only '+total+' spin'+(total===1?'':'s')+' so far: still surprise territory, anything can happen!';}
    else if(total<60){note=total+' spins: squint and you can start to see the 60 / 30 / 10 pattern forming…';}
    else{note=total+' spins: look how close the tally sits to 60 / 30 / 10. The pattern showed up, just like it always does!';}
    tal.innerHTML=line('apple','🍎')+' · '+line('banana','🍌')+' · '+line('kiwi','🥝')+'<br>'+note;
  }
  document.getElementById('spin1').addEventListener('click',function(){res.textContent=spin();res.classList.remove('pop');void res.offsetWidth;res.classList.add('pop');show();});
  document.getElementById('spin20').addEventListener('click',function(){var out='';for(var i=0;i<20;i++)out+=spin();res.textContent=out.slice(0,40);show();});
  document.getElementById('spinReset').addEventListener('click',function(){tally={apple:0,banana:0,kiwi:0};total=0;res.textContent='';show();});
})();

/* ============ Step 8: sentence builder ============ */
(function(){
  var model={
    'START':[['The',60],['A',30],['My',10]],
    'The':[['robot',50],['dragon',30],['cat',20]],
    'A':[['robot',40],['dragon',35],['cat',25]],
    'My':[['robot',45],['cat',35],['dragon',20]],
    'robot':[['danced',40],['sang',35],['slept',25]],
    'dragon':[['flew',50],['sang',30],['slept',20]],
    'cat':[['slept',55],['danced',25],['sang',20]],
    'danced':[['happily.',60],['all day.',40]],
    'sang':[['loudly.',55],['all day.',45]],
    'flew':[['to the moon.',65],['happily.',35]],
    'slept':[['all day.',70],['happily.',30]]
  };
  var sent=[],box=document.getElementById('sentBox'),nb=document.getElementById('nextBox');
  function lastKey(){return sent.length===0?'START':sent[sent.length-1];}
  function done(){var l=lastKey();return l!=='START' && !model[l];}
  function render(){
    box.innerHTML= sent.length===0 ? '<span style="color:#9DA2BE">…press a word below to begin</span>'
      : sent.map(function(w,i){return i===sent.length-1?'<span class="cur">'+w+'</span>':w;}).join(' ');
    nb.innerHTML='';
    document.getElementById('sentAuto').disabled=done();
    if(done()){
      var d=document.createElement('div');d.style.cssText='font-family:Plus Jakarta Sans,sans-serif;font-weight:600;color:var(--good)';
      d.textContent='🎉 Sentence complete! You just generated text exactly the way a chatbot does.';nb.appendChild(d);return;
    }
    (model[lastKey()]||[]).forEach(function(pair){
      var b=document.createElement('button');b.className='nextbtn';
      b.innerHTML='<span class="w">'+pair[0]+'</span><span class="p"><i style="width:'+pair[1]+'%"></i></span><span class="pct">'+pair[1]+'% likely</span>';
      b.addEventListener('click',function(){sent.push(pair[0]);render();});
      nb.appendChild(b);
    });
  }
  function sample(opts){
    var r=Math.random()*100,acc=0;
    for(var i=0;i<opts.length;i++){acc+=opts[i][1];if(r<=acc)return opts[i][0];}
    return opts[opts.length-1][0];
  }
  document.getElementById('sentReset').addEventListener('click',function(){sent=[];render();});
  document.getElementById('sentAuto').addEventListener('click',function(){
    var guard=0;
    (function tick(){
      if(done()||guard++>10){render();return;}
      sent.push(sample(model[lastKey()]));render();setTimeout(tick,420);
    })();
  });
  render();
})();
