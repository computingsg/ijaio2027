function copyCode(btn){
  var code = btn.closest('.codewrap').querySelector('code').innerText;
  if(navigator.clipboard){ navigator.clipboard.writeText(code); }
  var old = btn.textContent; btn.textContent='Copied!'; setTimeout(function(){btn.textContent=old;},1400);
}
function reveal(id){ var e=document.getElementById(id); e.style.display=(e.style.display==='block'?'none':'block'); }
window.addEventListener('scroll', function(){
  var h=document.documentElement, sc=h.scrollTop/(h.scrollHeight-h.clientHeight)*100;
  var rp=document.getElementById('rp'); if(rp) rp.style.width=sc+'%';
});
