/* ---------- Step 1: vectors ---------- */
(function(){
  var B={x:3,y:1};
  function upd(){
    var ax=parseFloat(document.getElementById('rAx').value),ay=parseFloat(document.getElementById('rAy').value);
    document.getElementById('oAx').textContent=ax;document.getElementById('oAy').textContent=ay;
    var cx=130,cy=130,s=25;
    var la=document.getElementById('vecA');
    la.setAttribute('x2',cx+ax*s);la.setAttribute('y2',cy-ay*s);
    var lab=document.getElementById('vecALab');
    lab.setAttribute('x',cx+ax*s+6);lab.setAttribute('y',cy-ay*s-6);
    var dot=ax*B.x+ay*B.y;
    var mag=Math.sqrt(ax*ax+ay*ay).toFixed(2);
    document.getElementById('vecRead').innerHTML=
      'a = [<span class="hi">'+ax+'</span>, <span class="hi">'+ay+'</span>] &nbsp; |a| = '+mag+
      '<br>a·b = '+ax+'×3 + '+ay+'×1 = <span class="hi3">'+dot.toFixed(1)+'</span>';
    var fb=document.getElementById('vecFb');
    if(dot>6){fb.textContent='Large positive dot product; a and b point the same way: “similar”.';fb.className='fb ok';}
    else if(dot<-2){fb.textContent='Negative dot product; they point opposite ways: “opposites”.';fb.className='fb no';}
    else{fb.textContent='Near zero: the vectors are unrelated (roughly perpendicular).';fb.className='fb';}
  }
  document.getElementById('rAx').addEventListener('input',upd);
  document.getElementById('rAy').addEventListener('input',upd);
  upd();
})();

/* ---------- Step 2: matmul explorer ---------- */
(function(){
  var A=[[1,2],[3,4]],Bm=[[2,0],[1,2]];
  var elA=document.getElementById('matA'),elB=document.getElementById('matB'),elC=document.getElementById('matC');
  var inA=[],inB=[],outC=[];
  function mkInputs(el,M,store,cls){
    for(var r=0;r<2;r++)for(var c=0;c<2;c++){
      var inp=document.createElement('input');inp.type='number';inp.value=M[r][c];inp.dataset.r=r;inp.dataset.c=c;inp.setAttribute('aria-label','Matrix value, row '+(r+1)+', column '+(c+1));
      inp.addEventListener('input',recalc);el.appendChild(inp);store.push(inp);
    }
  }
  mkInputs(elA,A,inA);mkInputs(elB,Bm,inB);
  for(var i=0;i<4;i++){
    var d=document.createElement('div');d.className='cellr';d.dataset.i=i;
    d.addEventListener('click',function(){explain(parseInt(this.dataset.i,10));});
    elC.appendChild(d);outC.push(d);
  }
  function val(store,r,c){return parseFloat(store[r*2+c].value)||0;}
  function recalc(){
    for(var r=0;r<2;r++)for(var c=0;c<2;c++){
      var v=val(inA,r,0)*val(inB,0,c)+val(inA,r,1)*val(inB,1,c);
      outC[r*2+c].textContent=v;
    }
  }
  function explain(i){
    var r=Math.floor(i/2),c=i%2;
    inA.forEach(function(x){x.classList.remove('hlA');});
    inB.forEach(function(x){x.classList.remove('hlB');});
    outC.forEach(function(x){x.classList.remove('hl');});
    outC[i].classList.add('hl');
    inA[r*2].classList.add('hlA');inA[r*2+1].classList.add('hlA');
    inB[c].classList.add('hlB');inB[2+c].classList.add('hlB');
    var a1=val(inA,r,0),a2=val(inA,r,1),b1=val(inB,0,c),b2=val(inB,1,c);
    document.getElementById('matRead').innerHTML=
      'Answer row '+(r+1)+', column '+(c+1)+' = (<span class="hi2">row '+(r+1)+' of A</span>) · (<span class="hi3">column '+(c+1)+' of B</span>)'+
      '<br>= '+a1+'×'+b1+' + '+a2+'×'+b2+' = <span class="hi">'+(a1*b1+a2*b2)+'</span>: one dot product, exactly Step 1.';
  }
  recalc();
})();

/* ---------- Step 3: neuron ---------- */
(function(){
  var act='relu';
  var fns={
    relu:function(z){return Math.max(0,z);},
    sigmoid:function(z){return 1/(1+Math.exp(-z));},
    tanh:function(z){return Math.tanh(z);}
  };
  var names={relu:'ReLU',sigmoid:'Sigmoid',tanh:'Tanh'};
  function scaleY(y){ // map function output to svg y; range shown -1.5..3
    return 120-y*55;
  }
  function draw(){
    var x=parseFloat(document.getElementById('rNx').value),
        w=parseFloat(document.getElementById('rNw').value),
        b=parseFloat(document.getElementById('rNb').value);
    document.getElementById('oNx').textContent=x;
    document.getElementById('oNw').textContent=w;
    document.getElementById('oNb').textContent=b;
    var f=fns[act],d='';
    for(var px=20;px<=290;px+=3){
      var z=(px-150)/28; // -4.6..5
      var y=scaleY(f(z));
      d+=(px===20?'M':'L')+px+','+Math.max(10,Math.min(230,y));
    }
    document.getElementById('neuCurve').setAttribute('d',d);
    var z=w*x+b,out=f(z);
    var dotX=Math.max(20,Math.min(290,150+z*28));
    var dot=document.getElementById('neuDot');
    dot.setAttribute('cx',dotX);dot.setAttribute('cy',Math.max(10,Math.min(230,scaleY(out))));
    document.getElementById('neuRead').innerHTML=
      'z = w·x + b = '+w+'×'+x+' + '+b+' = <span class="hi">'+z.toFixed(2)+'</span>'+
      '<br>output = '+names[act]+'(z) = <span class="hi2">'+out.toFixed(3)+'</span>';
  }
  ['rNx','rNw','rNb'].forEach(function(id){document.getElementById(id).addEventListener('input',draw);});
  Array.prototype.forEach.call(document.querySelectorAll('.actbtn'),function(b){
    b.addEventListener('click',function(){
      act=b.dataset.act;
      Array.prototype.forEach.call(document.querySelectorAll('.actbtn'),function(x){x.classList.add('ghost');});
      b.classList.remove('ghost');
      draw();
    });
  });
  draw();
})();

/* ---------- Step 4: forward pass ---------- */
(function(){
  var W1=[[1,-1],[0.5,1],[-1,2]],W2=[[1,1,-1],[0,2,1]];
  var svg=document.getElementById('netSvg');
  var pos={in:[[45,80],[45,160]],hid:[[170,50],[170,120],[170,190]],out:[[295,85],[295,155]]};
  var lines=[],nodes={in:[],hid:[],out:[]},texts={in:[],hid:[],out:[]};
  function mk(tag,attrs){var e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(var k in attrs)e.setAttribute(k,attrs[k]);svg.appendChild(e);return e;}
  // edges
  pos.in.forEach(function(p1,i){pos.hid.forEach(function(p2,j){lines.push(mk('line',{x1:p1[0],y1:p1[1],x2:p2[0],y2:p2[1],stroke:'#D3D5E2','stroke-width':1.5}));});});
  pos.hid.forEach(function(p1,j){pos.out.forEach(function(p2,k){lines.push(mk('line',{x1:p1[0],y1:p1[1],x2:p2[0],y2:p2[1],stroke:'#D3D5E2','stroke-width':1.5}));});});
  function mkNodes(key,color){
    pos[key].forEach(function(p){
      nodes[key].push(mk('circle',{cx:p[0],cy:p[1],r:20,fill:'#FFFFFF',stroke:color,'stroke-width':2.5,class:'net-node'}));
      texts[key].push(mk('text',{x:p[0],y:p[1]+4,'text-anchor':'middle','font-size':'11','font-weight':'bold',fill:'#0E1123'}));
    });
  }
  mkNodes('in','#C23346');mkNodes('hid','#0C6D5A');mkNodes('out','#3F57D0');
  mk('text',{x:45,y:225,'text-anchor':'middle','font-size':'10',fill:'#6C7192'}).textContent='inputs';
  mk('text',{x:170,y:225,'text-anchor':'middle','font-size':'10',fill:'#6C7192'}).textContent='hidden (ReLU)';
  mk('text',{x:295,y:225,'text-anchor':'middle','font-size':'10',fill:'#6C7192'}).textContent='outputs';
  function upd(){
    var x=[parseFloat(document.getElementById('rL1').value),parseFloat(document.getElementById('rL2').value)];
    document.getElementById('oL1').textContent=x[0];document.getElementById('oL2').textContent=x[1];
    var h=W1.map(function(row){return Math.max(0,row[0]*x[0]+row[1]*x[1]);});
    var y=W2.map(function(row){return row[0]*h[0]+row[1]*h[1]+row[2]*h[2];});
    texts.in.forEach(function(t,i){t.textContent=x[i];});
    texts.hid.forEach(function(t,i){t.textContent=h[i].toFixed(1);});
    texts.out.forEach(function(t,i){t.textContent=y[i].toFixed(1);});
    nodes.hid.forEach(function(n,i){n.setAttribute('fill',h[i]>0?'#E6FAF6':'#F7F1E6');});
    document.getElementById('netRead').innerHTML=
      'hidden = ReLU(W₁·x) = [<span class="hi2">'+h.map(function(v){return v.toFixed(1);}).join(', ')+'</span>]'+
      '<br>output = W₂·hidden = [<span class="hi">'+y.map(function(v){return v.toFixed(1);}).join(', ')+'</span>]'+
      '<br>Grey hidden nodes are “off”: ReLU blocked them.';
  }
  document.getElementById('rL1').addEventListener('input',upd);
  document.getElementById('rL2').addEventListener('input',upd);
  upd();
})();

/* ---------- Step 5: gradient descent ---------- */
(function(){
  var w=8,timer=null,steps=0;
  function loss(w){return (w-3)*(w-3)+1;}
  function px(w){return 30+ (w+1)/9*290;}      // w in [-1,8] → x 30..320
  function py(l){return 195-(l/28)*175;}        // loss 0..28 → y
  var d='';
  for(var wi=-1;wi<=8.01;wi+=0.15){d+=(d===''?'M':'L')+px(wi).toFixed(1)+','+py(loss(wi)).toFixed(1);}
  document.getElementById('gdCurve').setAttribute('d',d);
  function render(msg){
    var b=document.getElementById('gdBall');
    var cw=Math.max(-1,Math.min(8,w));
    b.setAttribute('cx',px(cw));b.setAttribute('cy',py(Math.min(28,loss(w))));
    document.getElementById('gdRead').innerHTML=
      'w = <span class="hi">'+w.toFixed(3)+'</span> &nbsp; loss = <span class="hi3">'+loss(w).toFixed(3)+'</span> &nbsp; steps: '+steps+
      (msg?'<br>'+msg:'');
  }
  function step(){
    var lr=parseFloat(document.getElementById('rLr').value);
    var grad=2*(w-3);
    var nw=w-lr*grad;steps++;
    var msg='gradient = 2(w−3) = '+grad.toFixed(2)+' → step '+(lr*grad>=0?'−':'+')+Math.abs(lr*grad).toFixed(2);
    w=nw;
    if(Math.abs(w)>50){msg='💥 Diverged! The steps were bigger than the valley. Lower the learning rate and reset.';stop();w=8;steps=0;}
    if(Math.abs(w-3)<0.005){msg='🎉 Converged: w ≈ 3, the bottom of the valley, found in '+steps+' steps.';stop();}
    render(msg);
  }
  function stop(){if(timer){clearInterval(timer);timer=null;document.getElementById('gdRun').textContent='Auto-run ▶';}}
  document.getElementById('rLr').addEventListener('input',function(){document.getElementById('oLr').textContent=this.value;});
  document.getElementById('gdStep').addEventListener('click',function(){stop();step();});
  document.getElementById('gdRun').addEventListener('click',function(){
    if(timer){stop();return;}
    this.textContent='Pause ⏸';timer=setInterval(step,450);
  });
  document.getElementById('gdReset').addEventListener('click',function(){stop();w=8;steps=0;render('Reset.');});
  render();
})();

/* ---------- Step 6: embeddings map ---------- */
(function(){
  var words=[
    {w:'cat',x:70,y:70,v:[8,7,1,0]},{w:'dog',x:105,y:55,v:[8,8,1,0]},{w:'tiger',x:60,y:120,v:[9,2,1,0]},
    {w:'puppy',x:130,y:80,v:[7,9,1,0]},
    {w:'apple',x:265,y:70,v:[0,1,9,3]},{w:'banana',x:295,y:100,v:[0,1,9,4]},{w:'mango',x:250,y:115,v:[0,1,8,5]},
    {w:'run',x:120,y:215,v:[2,3,0,9]},{w:'jump',x:80,y:230,v:[2,2,0,9]},{w:'eat',x:185,y:200,v:[3,2,4,8]},
    {w:'happy',x:290,y:210,v:[1,6,2,6]},{w:'sad',x:320,y:235,v:[1,5,2,5]}
  ];
  var svg=document.getElementById('embSvg'),sel=[];
  var lineEl=document.createElementNS('http://www.w3.org/2000/svg','line');
  lineEl.setAttribute('stroke','#7A8EF0');lineEl.setAttribute('stroke-width','2');lineEl.setAttribute('stroke-dasharray','5 4');lineEl.setAttribute('opacity','0');
  svg.appendChild(lineEl);
  words.forEach(function(o,i){
    var g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.style.cursor='pointer';
    var c=document.createElementNS('http://www.w3.org/2000/svg','circle');
    c.setAttribute('cx',o.x);c.setAttribute('cy',o.y);c.setAttribute('r',7);
    c.setAttribute('fill','#16C4A1');c.setAttribute('stroke','#FFFFFF');c.setAttribute('stroke-width','2');
    var t=document.createElementNS('http://www.w3.org/2000/svg','text');
    t.setAttribute('x',o.x);t.setAttribute('y',o.y-13);t.setAttribute('text-anchor','middle');
    t.setAttribute('font-size','12');t.setAttribute('font-weight','bold');t.setAttribute('fill','#0E1123');
    t.textContent=o.w;
    g.appendChild(c);g.appendChild(t);svg.appendChild(g);
    g.addEventListener('click',function(){pick(i,c);});
    o.circle=c;
  });
  function cosine(a,b){
    var dot=0,ma=0,mb=0;
    for(var i=0;i<a.length;i++){dot+=a[i]*b[i];ma+=a[i]*a[i];mb+=b[i]*b[i];}
    return dot/(Math.sqrt(ma)*Math.sqrt(mb));
  }
  function pick(i,c){
    if(sel.length===2){sel.forEach(function(s){words[s].circle.setAttribute('fill','#16C4A1');words[s].circle.setAttribute('r',7);});sel=[];lineEl.setAttribute('opacity','0');}
    sel.push(i);
    c.setAttribute('fill','#7A8EF0');c.setAttribute('r',9);
    var read=document.getElementById('embRead'),fb=document.getElementById('embFb');
    if(sel.length===1){read.innerHTML='First word: <span class="hi">'+words[i].w+'</span> = ['+words[i].v.join(', ')+']<br>now tap a second word…';fb.textContent='';}
    else{
      var a=words[sel[0]],b=words[sel[1]];
      lineEl.setAttribute('x1',a.x);lineEl.setAttribute('y1',a.y);lineEl.setAttribute('x2',b.x);lineEl.setAttribute('y2',b.y);lineEl.setAttribute('opacity','1');
      var cs=cosine(a.v,b.v);
      read.innerHTML='<span class="hi">'+a.w+'</span> = ['+a.v.join(', ')+']<br><span class="hi">'+b.w+'</span> = ['+b.v.join(', ')+']<br>cosine similarity = <span class="hi3">'+cs.toFixed(3)+'</span>';
      fb.className='fb '+(cs>0.8?'ok':'');
      fb.textContent= cs>0.85 ? 'Very similar: the model treats these as near-synonyms in this space.' :
                      cs>0.5  ? 'Somewhat related, sharing some meaning dimensions.' :
                                'Distant: these live in different parts of meaning-space.';
    }
  }
})();

/* ---------- Step 7: attention ---------- */
(function(){
  var toks=['the','robot','ate','the','red','apple','because','it','was','hungry'];
  /* toy 3-d vectors chosen so 'it' attends mostly to robot, colours to nouns etc. */
  var V={
    'the':[1,0,0],'robot':[6,3,1],'ate':[2,5,1],'red':[1,1,6],'apple':[4,1,5],
    'because':[1,2,0],'it':[6,3,1],'was':[1,3,0],'hungry':[3,6,1]
  };
  var row=document.getElementById('attToks'),bars=document.getElementById('attBars');
  var focus=7;
  toks.forEach(function(w,i){
    var b=document.createElement('button');b.className='tok';b.textContent=w;b.dataset.i=i;
    b.addEventListener('click',function(){focus=i;render();});
    row.appendChild(b);
  });
  document.getElementById('rSharp').addEventListener('input',function(){document.getElementById('oSharp').textContent=parseFloat(this.value).toFixed(1);render();});
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
  function render(){
    var sharp=parseFloat(document.getElementById('rSharp').value);
    Array.prototype.forEach.call(row.children,function(b,i){b.classList.toggle('q',i===focus);});
    var q=V[toks[focus]];
    var scores=toks.map(function(w,i){return i===focus?-1e9:dot(q,V[w])/6*sharp;});
    var mx=Math.max.apply(null,scores);
    var exps=scores.map(function(s){return Math.exp(s-mx);});
    var sum=exps.reduce(function(a,b){return a+b;},0);
    var ws=exps.map(function(e){return e/sum;});
    /* build bars for top 6 */
    var order=toks.map(function(w,i){return i;}).filter(function(i){return i!==focus;})
      .sort(function(a,b){return ws[b]-ws[a];}).slice(0,6);
    bars.innerHTML='';
    order.forEach(function(i){
      var pct=(ws[i]*100);
      var div=document.createElement('div');div.className='abar';
      div.innerHTML='<span class="lab">'+toks[i]+'</span><div class="track"><div class="fill" style="width:'+Math.max(6,pct)+'%">'+pct.toFixed(0)+'%</div></div>';
      bars.appendChild(div);
    });
    document.getElementById('attFb').innerHTML='Focus word: <b>'+toks[focus]+'</b>. The bars show how much of each other word it mixes into its new, context-aware self.';
  }
  render();
})();

/* ---------- Step 8: pipeline ---------- */
(function(){
  var msgs=[
    '<b>Tokenise.</b> “the cat sat on the” → pieces: [the] [cat] [sat] [on] [the] → IDs: [11, 302, 87, 45, 11]. Just a dictionary lookup, no maths yet.',
    '<b>Embed.</b> Each ID grabs its learned vector from a giant table (Step 6). Our prompt is now a 5-row matrix of numbers, food for Step 2.',
    '<b>Attend.</b> Every token scores every other token and rebuilds itself as a weighted mix (Step 7). “sat” now knows its subject is “cat”.',
    '<b>Think.</b> Each enriched vector runs through a small two-layer network with ReLU (Steps 3–4): the block\'s pattern-crunching muscle.',
    '<b>Repeat ×N.</b> Attend→Think is one block. Real models stack 30–100 identical blocks; each pass deepens what every token “understands”.',
    '<b>Score.</b> One final matrix turns the last token\'s vector into a score for every word in the vocabulary. Softmax → probabilities → Step 9 samples “mat” … and the loop restarts.'
  ];
  var cur=-1;
  var stages=document.querySelectorAll('.pstage');
  function render(){
    Array.prototype.forEach.call(stages,function(s,i){s.classList.toggle('lit',i<=cur);});
    document.getElementById('pipeMsg').innerHTML= cur<0 ? 'Press <b>Next step</b> to push the prompt through the machine.' : msgs[cur];
    document.getElementById('pipeNext').textContent= cur>=msgs.length-1 ? 'Done. Restart?' : 'Next step →';
  }
  document.getElementById('pipeNext').addEventListener('click',function(){cur= cur>=msgs.length-1 ? -1 : cur+1;render();});
  document.getElementById('pipeReset').addEventListener('click',function(){cur=-1;render();});
  render();
})();

/* ---------- Step 9: generation ---------- */
(function(){
  var vocab=['flew','slept','roared','sang','sneezed'];
  var scores=[3.0,2.2,1.8,1.0,0.2];
  var barsEl=document.getElementById('genBars'),out=document.getElementById('genOut');
  var story=[];
  function probs(){
    var T=parseFloat(document.getElementById('rTemp').value);
    var mx=Math.max.apply(null,scores);
    var e=scores.map(function(s){return Math.exp((s-mx)/T);});
    var sum=e.reduce(function(a,b){return a+b;},0);
    return e.map(function(x){return x/sum;});
  }
  function render(){
    document.getElementById('oTemp').textContent=parseFloat(document.getElementById('rTemp').value).toFixed(1);
    var p=probs();
    barsEl.innerHTML='';
    vocab.forEach(function(w,i){
      var div=document.createElement('div');div.className='lbar';
      div.innerHTML='<span class="lab">'+w+'</span><div class="track"><div class="fill" style="width:'+Math.max(5,p[i]*100)+'%">'+(p[i]*100).toFixed(0)+'%</div></div>';
      barsEl.appendChild(div);
    });
    out.innerHTML= story.length===0 ? '<span style="color:#9599B3">the dragon …</span>'
      : 'the dragon '+story.map(function(w,i){return i===story.length-1?'<span class="new">'+w+'</span>':w;}).join(', ');
  }
  function sample(){
    var p=probs(),r=Math.random(),acc=0;
    for(var i=0;i<p.length;i++){acc+=p[i];if(r<=acc)return vocab[i];}
    return vocab[vocab.length-1];
  }
  document.getElementById('rTemp').addEventListener('input',render);
  document.getElementById('genOne').addEventListener('click',function(){story.push(sample());render();});
  document.getElementById('genTen').addEventListener('click',function(){for(var i=0;i<10;i++)story.push(sample());render();});
  document.getElementById('genClear').addEventListener('click',function(){story=[];render();});
  render();
})();
