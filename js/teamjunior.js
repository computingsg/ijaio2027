/* ---------- tap a picture or a sentence ---------- */
document.querySelectorAll('.picopts').forEach((group) => {
  const fb = group.nextElementSibling;
  const buttons = [...group.querySelectorAll('.choice')];
  buttons.forEach((b) => {
    b.addEventListener('click', () => {
      const right = b.dataset.ok === '1';
      buttons.forEach((x) => x.classList.remove('bad'));
      b.classList.add(right ? 'good' : 'bad');
      fb.className = 'fb show ' + (right ? 'yay' : 'nope');
      fb.textContent = (right ? '⭐ ' : '🤔 ') + b.dataset.say;
      if (right) {
        buttons.forEach((x) => {
          x.disabled = true;
        });
      }
    });
  });
});

/* ---------- how fast is a team? ---------- */
const PLANS = {
  1: {
    lanes: [[['wash', 0, 3], ['pack', 3, 2], ['rug', 5, 4]]],
    say: '1 helper: 3 + 2 + 4 = 9 minutes.',
  },
  2: {
    lanes: [[['wash', 0, 3], ['pack', 3, 2]], [['rug', 0, 4]]],
    say: '2 helpers: 5 minutes. The team is done when the last job is done.',
  },
  3: {
    lanes: [[['wash', 0, 3]], [['rug', 0, 4]], [['pack', 3, 2]]],
    say: '3 helpers: 5 minutes. The third helper must wait 3 minutes before it can pack.',
  },
};
function drawLanes(n) {
  const box = document.getElementById('lanes');
  box.innerHTML = '';
  PLANS[n].lanes.forEach((jobs, i) => {
    const lane = document.createElement('div');
    lane.className = 'lane';
    lane.innerHTML = '<span>Helper ' + (i + 1) + '</span><div class="road"></div>';
    jobs.forEach(([kind, from, long]) => {
      const job = document.createElement('div');
      job.className = 'job ' + kind;
      job.style.left = (from / 9) * 100 + '%';
      job.style.width = (long / 9) * 100 + '%';
      job.textContent = long + ' min';
      lane.lastChild.appendChild(job);
    });
    box.appendChild(lane);
  });
  document.getElementById('laneSay').textContent = PLANS[n].say;
}
document.querySelectorAll('#crew button').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#crew button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    drawLanes(b.dataset.n);
  });
});
drawLanes(1);

/* ---------- ask a person, or not? ---------- */
const CASES = [
  ['Fold the blanket again.', true, 'It is easy to undo, and nobody is hurt.'],
  ['Buy a new tent.', false, 'It costs money, so a person must say yes.'],
  ['Put Ada’s address on a sign.', false, 'Where Ada lives is private.'],
  ['Write the packing list again, in a new order.', true, 'Nothing is lost, and you can change it back.'],
  ['Pick wild berries for lunch.', false, 'Some berries can make you ill.'],
];
CASES.forEach(([text, alone, why]) => {
  const card = document.createElement('div');
  card.className = 'sortcase';
  card.innerHTML = '<p></p><div class="pickrow"></div><div class="fb"></div>';
  card.firstChild.textContent = text;
  const fb = card.lastChild;
  [['🤖 The team can do it', true], ['🧑 Ask a person', false]].forEach(([label, value]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => {
      const right = value === alone;
      b.className = right ? 'good' : 'bad';
      fb.className = 'fb show ' + (right ? 'yay' : 'nope');
      fb.textContent = right ? '⭐ Yes! ' + why : '🤔 Try the four questions in the rule again.';
      if (right) {
        card.querySelectorAll('button').forEach((x) => {
          x.disabled = true;
        });
      }
    });
    card.querySelector('.pickrow').appendChild(b);
  });
  document.getElementById('sorts').appendChild(card);
});

/* ---------- quiz ---------- */
const QUIZ = [
  {
    q: 'One robot fills the watering can. One robot waters the plants. Who goes first?',
    o: ['the robot that waters', 'both at the same time', 'the robot that fills the can'],
    a: 2,
    yes: 'Yes! The can must be full first.',
    no: 'You can’t water plants with an empty can.',
  },
  {
    q: 'Mia asks for 2 blue hats. The first note says 2 blue hats. The second note says 2 red hats. The third note says 2 red hats. Where did it go wrong?',
    o: ['the first note', 'the second note', 'the third note'],
    a: 1,
    yes: 'Yes! Blue changed to red in the second note.',
    no: 'Find the first note that says red.',
  },
  {
    q: 'A note says: the window is shut. What is the best way to check?',
    o: ['look at the window', 'read the note again', 'ask who wrote the note'],
    a: 0,
    yes: 'Yes! Look at the real thing.',
    no: 'That gives you the same words again. What could you look at?',
  },
  {
    stage: 2,
    q: 'Is a bigger team always faster?',
    o: ['yes, always', 'no, some jobs must wait', 'no, robots get tired'],
    a: 1,
    yes: 'Yes! A new helper can’t start a job that has to wait.',
    no: 'Think of the apples. Could a third helper pack them before they were clean?',
  },
  {
    q: 'The robots want to give away Mia’s old bike. What should they do?',
    o: ['let the robots vote', 'give it away today', 'ask Mia first'],
    a: 2,
    yes: 'Yes! It is Mia’s bike, and she may not get it back.',
    no: 'Whose bike is it? Can they get it back later?',
  },
];
let score = 0;
QUIZ.forEach((item) => {
  const wrap = document.createElement('div');
  wrap.className = 'q step show';
  if (item.stage) {
    wrap.dataset.stage = item.stage;
  }
  wrap.innerHTML = '<h3 class="qq"><span class="no"></span> <span></span></h3><div class="opts"></div><div class="fb"></div>';
  wrap.querySelector('.qq span:last-child').textContent = item.q;
  const fb = wrap.lastChild;
  let tries = 0;
  item.o.forEach((text, j) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt';
    b.textContent = text;
    b.addEventListener('click', () => {
      const right = j === item.a;
      tries += 1;
      b.classList.add(right ? 'correct' : 'wrong');
      b.disabled = true;
      fb.className = 'fb show ' + (right ? 'yay' : 'nope');
      fb.textContent = right ? '⭐ ' + item.yes : '🤔 ' + item.no;
      if (right) {
        wrap.querySelectorAll('.opt').forEach((x) => {
          x.disabled = true;
        });
        if (tries === 1) {
          score += 1;
          document.getElementById('quizScore').textContent = score;
        }
      }
    });
    wrap.querySelector('.opts').appendChild(b);
  });
  document.getElementById('quiz').appendChild(wrap);
});

/* ---------- Stage 1 or Stage 2 ---------- */
function chooseStage(n) {
  document.querySelectorAll('.stagepick button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.stage === String(n)));
  });
  document.querySelectorAll('.more, .q[data-stage]').forEach((el) => {
    el.hidden = Number(el.dataset.stage) > n;
  });
  const shown = [...document.querySelectorAll('#quiz .q')].filter((q) => !q.hidden);
  shown.forEach((q, i) => {
    q.querySelector('.no').textContent = i + 1 + '.';
  });
  document.getElementById('quizTotal').textContent = shown.length;
}
document.querySelectorAll('.stagepick button').forEach((b) => {
  b.addEventListener('click', () => chooseStage(Number(b.dataset.stage)));
});
chooseStage(new URLSearchParams(location.search).get('stage') === '2' ? 2 : 1);
