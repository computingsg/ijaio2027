// reading progress bar
var rp = document.getElementById('rp');
window.addEventListener('scroll', function(){
  var h = document.documentElement;
  var p = h.scrollTop / (h.scrollHeight - h.clientHeight);
  rp.style.width = (p * 100) + '%';
}, {passive:true});

// checkpoint feedback
function answer(fbId, ok, msg){
  var fb = document.getElementById(fbId);
  fb.className = 'fb ' + (ok ? 'good' : 'bad');
  fb.textContent = (ok ? '✔ ' : '✘ ') + msg;
}

// story choices: reveal the chosen path, hide the buttons
function pick(boxId, rowId){
  document.getElementById(boxId).style.display = 'block';
  document.getElementById(rowId).style.display = 'none';
}

// copy code blocks
function copyCode(btn){
  var pre = btn.closest('.codewrap').querySelector('pre');
  var txt = pre.innerText;
  function done(){ var o = btn.textContent; btn.textContent = 'Copied!'; setTimeout(function(){ btn.textContent = o; }, 1400); }
  if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(done); }
  else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done(); }
}
