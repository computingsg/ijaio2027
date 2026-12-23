// reading progress bar
addEventListener('scroll',()=>{
  const h=document.documentElement;
  document.getElementById('rp').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';
});

// copy a code block
function copyCode(btn){
  const pre=btn.closest('.codewrap').querySelector('pre');
  navigator.clipboard.writeText(pre.innerText).then(()=>{
    const t=btn.textContent; btn.textContent='copied!';
    setTimeout(()=>btn.textContent=t,1400);
  });
}

// checkpoint answer: mark feedback span good/bad
function answer(fbId, ok, okMsg, badMsg){
  const fb=document.getElementById(fbId);
  fb.className='fb '+(ok?'good':'bad');
  fb.textContent=(ok?'✔ ':'✘ ')+(ok?okMsg:badMsg);
}
