function el(id){ return document.getElementById(id); }
function copyCode(btn){
  var code = btn.closest('.codewrap').querySelector('code').innerText;
  if(navigator.clipboard){ navigator.clipboard.writeText(code); }
  var old = btn.textContent; btn.textContent='Copied!'; setTimeout(function(){ btn.textContent=old; },1400);
}
window.addEventListener('scroll', function(){
  var h=document.documentElement, sc=h.scrollTop/(h.scrollHeight-h.clientHeight)*100;
  var rp=el('rp'); if(rp) rp.style.width=sc+'%';
});

/* ---- embeddings ---- */
/* toy 5-number vectors: [animal, machine, person, royal, gender (minus = male, plus = female)] */
var VEC = {
  cat:[9,0,0,0,0], kitten:[8,0,1,0,0], dog:[7,0,4,0,0], car:[0,9,1,0,0],
  king:[0,0,6,7,-4], queen:[0,0,6,8,3], man:[0,0,8,0,-4], woman:[0,0,8,0,4],
  nurse:[0,0,8,0,3], engineer:[0,3,8,0,-2]
};
function dot(a,b){ var s=0; for(var i=0;i<a.length;i++) s+=a[i]*b[i]; return s; }
function norm(a){ return Math.sqrt(dot(a,a)); }
function cos(a,b){ return dot(a,b)/(norm(a)*norm(b)); }
function fillSelect(id, sel){ var o=''; for(var w in VEC){ o+='<option'+(w===sel?' selected':'')+'>'+w+'</option>'; } el(id).innerHTML=o; }
function updCos(){
  var a=el('wA').value, b=el('wB').value, c=cos(VEC[a],VEC[b]);
  el('cosVal').textContent=c.toFixed(3);
  el('cosBar').style.width=Math.max(0,c*100)+'%';
  var n = c>0.9 ? 'very close in meaning' : (c>0.6 ? 'somewhat related' : 'barely related');
  el('cosNote').textContent='cos('+a+', '+b+') = '+c.toFixed(3)+': '+n+'.';
}
function solveAnalogy(){
  var v=[]; for(var i=0;i<VEC.king.length;i++) v[i]=VEC.king[i]-VEC.man[i]+VEC.woman[i];
  var best='', bc=-2;
  for(var w in VEC){ if(w==='king'||w==='man'||w==='woman') continue; var c=cos(v,VEC[w]); if(c>bc){ bc=c; best=w; } }
  el('analogyOut').textContent='= '+best+'  (cos '+bc.toFixed(3)+')';
}
function showBias(){
  var nw=cos(VEC.nurse,VEC.woman), nm=cos(VEC.nurse,VEC.man);
  var em=cos(VEC.engineer,VEC.man), ew=cos(VEC.engineer,VEC.woman);
  el('biasOut').innerHTML='cos(nurse, woman) = <b>'+nw.toFixed(3)+'</b> &nbsp;·&nbsp; cos(nurse, man) = '+nm.toFixed(3)+
    '<br>cos(engineer, man) = <b>'+em.toFixed(3)+'</b> &nbsp;·&nbsp; cos(engineer, woman) = '+ew.toFixed(3);
}

/* ---- neuron ---- */
function updNeuron(){
  var w1=+el('nW1').value, w2=+el('nW2').value, b=+el('nB').value;
  el('nW1v').textContent=w1.toFixed(1); el('nW2v').textContent=w2.toFixed(1); el('nBv').textContent=b.toFixed(1);
  var z=w1*0.9 + w2*0.7 + b, p=1/(1+Math.exp(-z));
  el('nZ').textContent=z.toFixed(2); el('nP').textContent=p.toFixed(2);
  el('nDec').textContent = p>=0.5 ? 'RIPE ✓' : 'unripe';
  el('nBar').style.width=(p*100).toFixed(0)+'%';
}

/* ---- evaluation ---- */
var MAIL=[{s:0.95,y:1},{s:0.88,y:1},{s:0.80,y:1},{s:0.72,y:0},{s:0.65,y:1},{s:0.55,y:0},
          {s:0.48,y:1},{s:0.40,y:0},{s:0.33,y:0},{s:0.25,y:1},{s:0.15,y:0},{s:0.07,y:0}];
function updEval(){
  var t=+el('th').value; el('thV').textContent=t.toFixed(2);
  var TP=0,FP=0,FN=0,TN=0;
  for(var i=0;i<MAIL.length;i++){ var m=MAIL[i], pred=m.s>=t;
    if(pred&&m.y) TP++; else if(pred&&!m.y) FP++; else if(!pred&&m.y) FN++; else TN++; }
  el('cTP').textContent=TP; el('cFP').textContent=FP; el('cFN').textContent=FN; el('cTN').textContent=TN;
  var prec=(TP+FP)?TP/(TP+FP):0, rec=(TP+FN)?TP/(TP+FN):0, acc=(TP+TN)/MAIL.length;
  el('mPrec').textContent=prec.toFixed(2); el('mRec').textContent=rec.toFixed(2); el('mAcc').textContent=acc.toFixed(2);
}

/* ---- phase checkpoint ---- */
var CK_KEY = 1;   // correct answer: fine-tuning
var CK_FB = [
  'Pretraining is the first pass over huge <b>general</b> data; this model has already had it. Continuing on a focused dataset is something else.',
  'Further training a pretrained model on a smaller, focused dataset (weights updating again) is <b>fine-tuning</b>.',
  'Inference never updates the weights; it only <b>uses</b> them. Here the hospital is still training on new data.'
];
function ckAnswer(i){
  var right = (i === CK_KEY);
  el('ckOut').innerHTML = (right
    ? '<b style="color:var(--ok)">✓ Correct.</b> '
    : '<b style="color:var(--bad)">✗ Not quite.</b> ') + CK_FB[i];
}

/* ---- temperature ---- */
var TOK=[['mat',3.0],['floor',2.0],['sofa',1.5],['roof',0.5],['banana',-1.0]];
function updTemp(){
  var T=+el('temp').value; el('tV').textContent=T.toFixed(1);
  var mx=-1e9, i; for(i=0;i<TOK.length;i++){ var z=TOK[i][1]/T; if(z>mx) mx=z; }
  var e=[], sum=0; for(i=0;i<TOK.length;i++){ var v=Math.exp(TOK[i][1]/T-mx); e.push(v); sum+=v; }
  var html=''; for(i=0;i<TOK.length;i++){ var p=e[i]/sum;
    html+='<div class="probrow"><span class="tok">'+TOK[i][0]+'</span><span class="pbar"><span style="width:'+(p*100).toFixed(0)+'%"></span></span><span class="pv">'+(p*100).toFixed(0)+'%</span></div>'; }
  el('probBars').innerHTML=html;
  el('tNote').textContent = T<0.7 ? 'Low temperature: the top token dominates. Safe but repetitive.'
    : (T>1.3 ? 'High temperature: the distribution flattens. Creative, but riskier.' : 'Around T = 1: a balanced mix.');
}

/* ---- transformer stepper ---- */
var TF=[
 {t:'1 · Tokenise', v:'"The cat sat on the ___"  ->  [The][cat][sat][on][the]', x:'Text is split into tokens; each maps to an ID number.'},
 {t:'2 · Embed', v:'[cat]  ->  [0.21, -0.44, 0.90, ...]', x:'Each token ID becomes a vector (embedding) in meaning-space.'},
 {t:'3 · Attention', v:'weights while choosing next word:  cat 0.5 · sat 0.3 · the 0.1', x:'Every position weighs the others; relevant words get more attention.'},
 {t:'4 · Probabilities', v:'mat 0.55 · floor 0.20 · sofa 0.15 · roof 0.07 · banana 0.03', x:'The model outputs a probability for every token in the vocabulary.'},
 {t:'5 · Sample', v:'temperature dial  ->  pick "mat"', x:'We sample from those probabilities; temperature sets the risk.'}
];
var tfI=0;
function tfRender(){
  var s=''; for(var i=0;i<TF.length;i++) s+='<span class="st'+(i===tfI?' on':'')+'">'+TF[i].t+'</span>';
  el('tfSteps').innerHTML=s; el('tfTitle').textContent=TF[tfI].t; el('tfViz').textContent=TF[tfI].v; el('tfText').textContent=TF[tfI].x;
}
function tfNext(){ tfI=(tfI+1)%TF.length; tfRender(); }
function tfPrev(){ tfI=(tfI-1+TF.length)%TF.length; tfRender(); }

/* ---- agent stepper ---- */
var AG=[
 {t:'Goal', v:'"What is 15% of $240?"', x:'The user hands the agent a goal.'},
 {t:'Plan', v:'model: "exact arithmetic; I should use a tool, not guess."', x:'It reasons about what to do next.'},
 {t:'Act', v:'call: calculator("0.15 * 240")', x:'It invokes a tool instead of hallucinating a number.'},
 {t:'Observe', v:'tool returns  ->  36.0', x:'It reads the result and stores it in memory.'},
 {t:'Answer', v:'"15% of $240 is $36."', x:'Goal met, so it replies. If not, it loops and re-plans.'}
];
var agI=0;
function agRender(){
  var s=''; for(var i=0;i<AG.length;i++) s+='<span class="st'+(i===agI?' on':'')+'">'+AG[i].t+'</span>';
  el('agSteps').innerHTML=s; el('agTitle').textContent=AG[agI].t; el('agViz').textContent=AG[agI].v; el('agText').textContent=AG[agI].x;
}
function agNext(){ agI=(agI+1)%AG.length; agRender(); }
function agPrev(){ agI=(agI-1+AG.length)%AG.length; agRender(); }

/* ---- fairness audit ---- */
function runAudit(){
  var rows=[['Overall accuracy',0.90,'var(--violet)'],['Group A · recall',0.94,'var(--ok)'],['Group B · recall',0.71,'var(--bad)']];
  var h=''; for(var i=0;i<rows.length;i++){
    h+='<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600"><span>'+rows[i][0]+'</span><span class="num">'+rows[i][1].toFixed(2)+'</span></div>'+
       '<div class="bar"><div class="barfill" style="width:'+(rows[i][1]*100)+'%;background:'+rows[i][2]+'"></div></div></div>';
  }
  h+='<p class="labnote" style="color:var(--coral)"><b>Group B is being failed.</b> The 90% headline hid a 23-point recall gap: real people wrongly denied. This is why you audit per group.</p>';
  el('auditOut').innerHTML=h;
}

/* ---- init ---- */
function init(){
  fillSelect('wA','cat'); fillSelect('wB','kitten');
  el('wA').onchange=updCos; el('wB').onchange=updCos; updCos(); showBias();
  el('nW1').oninput=updNeuron; el('nW2').oninput=updNeuron; el('nB').oninput=updNeuron; updNeuron();
  el('th').oninput=updEval; updEval();
  el('temp').oninput=updTemp; updTemp();
  tfRender(); agRender();
}
init();
