function tap(button, right) {
  const card = button.closest('.picbody');
  const fb = card.querySelector('.fb');
  card.querySelectorAll('.choice').forEach((b) => b.classList.remove('bad'));
  button.classList.add(right ? 'good' : 'bad');
  if (right) {
    fb.className = 'fb';
    fb.textContent = '⭐ ' + fb.dataset.yes;
    card.querySelectorAll('.choice').forEach((b) => { b.disabled = true; });
  } else {
    fb.className = 'fb no';
    fb.textContent = 'Not ' + button.lastChild.textContent + '. Try again!';
  }
}
