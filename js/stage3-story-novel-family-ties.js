function copyCode(btn){
  var code = btn.closest('.codewrap').querySelector('code').innerText;
  if(navigator.clipboard){ navigator.clipboard.writeText(code); }
  var old = btn.textContent; btn.textContent='Copied!'; setTimeout(function(){btn.textContent=old;},1400);
}
function answer(fbId, ok, okMsg, badMsg){
  var fb=document.getElementById(fbId);
  fb.className='fb '+(ok?'good':'bad');
  fb.textContent=(ok?'✔ ':'✘ ')+(ok?okMsg:badMsg);
}
function choose(fbId, msg){
  var fb=document.getElementById(fbId);
  fb.className='fb warm';
  fb.textContent='✦ '+msg;
}
window.addEventListener('scroll', function(){
  var h=document.documentElement, sc=h.scrollTop/(h.scrollHeight-h.clientHeight)*100;
  var rp=document.getElementById('rp'); if(rp) rp.style.width=sc+'%';
});
