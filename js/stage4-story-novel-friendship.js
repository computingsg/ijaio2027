// reading progress bar
const rp = document.getElementById('rp');
window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const p = h.scrollTop / (h.scrollHeight - h.clientHeight);
  rp.style.width = (p * 100) + '%';
}, { passive: true });

// checkpoint answers
function answer(fbId, ok, msg){
  const fb = document.getElementById(fbId);
  fb.textContent = (ok ? '✔ ' : '✘ ') + msg;
  fb.className = 'fb ' + (ok ? 'good' : 'bad');
}

// story choices: both paths converge
function choice(outId, msg){
  const out = document.getElementById(outId);
  out.textContent = msg;
  out.style.display = 'block';
}

// copy code
function copyCode(btn, preId){
  const txt = document.getElementById(preId).innerText;
  navigator.clipboard.writeText(txt).then(() => {
    const old = btn.textContent; btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 1400);
  });
}
