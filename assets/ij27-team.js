/* Team Labs: small simulations of AI agents that work together (the 2027 focus).
   Each page sets window.TEAM_STAGE before it loads this file. No data leaves the page. */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (list) => {
    const l = list.slice();
    for (let i = l.length - 1; i > 0; i--) {
      const j = int(0, i);
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  const round = (x, d) => Number(x.toFixed(d === undefined ? 2 : d));
  const solved = new Set();
  let total = 4;

  function star(id) {
    solved.add(id);
    document.getElementById('stars').textContent = '⭐ ' + solved.size + ' of ' + total;
  }
  function say(card, ok, html) {
    const fb = card.querySelector('.fb');
    fb.className = 'fb ' + (ok === null ? '' : ok ? 'ok' : 'no');
    fb.innerHTML = (ok === null ? '' : ok ? '✓ ' : '✗ ') + html;
  }
  const row = (cls) => $(`<div class="${cls || 'row'}"></div>`);
  const button = (text, cls, fn) => {
    const b = $(`<button type="button" class="${cls}">${text}</button>`);
    b.addEventListener('click', () => fn(b));
    return b;
  };
  /* share: the answer is a probability, so 78% means 0.78. Any other answer may not have a % sign. */
  const read = (s, share) => {
    const t = String(s).trim().replace(/,/g, '.').replace(/\s+/g, '');
    const m = t.match(/^(-?\d*\.?\d+)(%?)$/);
    if (!m || (m[2] && !share)) {
      return null;
    }
    return m[2] ? Number(m[1]) / 100 : Number(m[1]);
  };

  /* choices with a note for each: opts = [[text, note, right]] */
  function choose(card, box, opts, then) {
    const r = row('stack');
    opts.forEach(([text, note, right]) => {
      r.append(button(text, 'opt', (b) => {
        b.classList.add(right ? 'good' : 'bad');
        b.disabled = true;
        if (right) {
          r.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        }
        say(card, !!right, note);
        if (right && then) {
          then();
        }
      }));
    });
    box.append(r);
    return r;
  }

  /* a typed number: slips = [[value, note]] */
  function typed(card, box, q, then) {
    const id = 'n' + Math.random().toString(36).slice(2, 8);
    const f = $(`<form class="row"><label class="num" for="${id}">${q.label}<input type="text" id="${id}" inputmode="decimal" autocomplete="off"></label>${q.unit ? `<span>${q.unit}</span>` : ''}<button class="btn" type="submit">Check</button></form>`);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = f.querySelector('input').value;
      const v = read(text, q.share);
      if (v === null) {
        say(card, false, /\d\s*%$/.test(text.trim()) ? 'This answer is not a percentage, so leave out the % sign.' : 'Type a number, such as 12 or 0.5.');
        return;
      }
      if (Math.abs(v - q.key) <= (q.tol || 0) + 1e-9) {
        say(card, true, q.why);
        if (then) {
          then();
        }
        return;
      }
      const s = (q.slips || []).find((x) => Math.abs(v - x[0]) <= (q.tol || 0) + 1e-9);
      say(card, false, s ? s[1] : q.hint);
    });
    box.append(f);
    return f;
  }

  function dots(list) {
    const d = row('dots');
    d.setAttribute('role', 'img');
    const n = (k) => list.filter((x) => x === k).length;
    d.setAttribute('aria-label', `${n('g')} right, ${n('b')} wrong${n('f') ? ', ' + n('f') + ' right but sent back' : ''}`);
    list.forEach((k) => d.append($(`<i class="${k}"></i>`)));
    return d;
  }
  const legend = (extra) => $(`<div class="legend"><span><i class="g"></i>right</span><span><i class="b"></i>wrong</span>${extra ? '<span><i class="f"></i>right, but sent back</span>' : ''}</div>`);
  const table = (head, rows) => $(`<div class="scroll"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="${r.cls || ''}">${(r.cells || r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
  const bot = (em, name, text) => $(`<div class="bot"><div class="em" aria-hidden="true">${em}</div><b>${name}</b><span>${text}</span></div>`);
  const crew = (...bots) => {
    const c = row('crew');
    bots.forEach((b) => c.append(b));
    return c;
  };

  /* a card: start(box, card, done) draws a fresh round */
  function activity(id, chip, title, prompt, start) {
    const card = $(`<section class="card" aria-label="${title}"><span class="chip">${chip}</span><h2 class="ctitle">${title}</h2><p class="cprompt">${prompt}</p><div class="play"></div><div class="fb" role="status"></div><div class="row"></div></section>`);
    const go = () => {
      const box = card.querySelector('.play');
      box.replaceChildren();
      say(card, null, '');
      start(box, card, () => star(id));
    };
    card.lastElementChild.append(button('🔄 Try another', 'btn ghost', go));
    document.getElementById('team').append(card);
    go();
  }

  /* cases to sort into two answers, with a reason for each */
  function sortCases(box, card, done, cases, yes, no) {
    let left = cases.length;
    let slips = 0;
    const grid = row('cases');
    box.append(grid);
    cases.forEach(([text, right, why]) => {
      const r = $(`<div class="bot case"><span>${text}</span></div>`);
      const b = row();
      [[yes, true], [no, false]].forEach(([label, v]) => b.append(button(label, 'mini', (x) => {
        const ok = v === right;
        x.classList.add(ok ? 'good' : 'bad');
        x.disabled = true;
        if (!ok) {
          slips++;
          say(card, false, why);
          return;
        }
        b.querySelectorAll('button').forEach((y) => { y.disabled = true; });
        r.classList.add('ok');
        left--;
        say(card, true, why);
        if (!left) {
          say(card, true, why + (slips ? ' All sorted.' : ' All sorted, with no slips!'));
          done();
        }
      })));
      r.append(b);
      grid.append(r);
    });
  }

  const STAGES = {};

  /* ---------- Stage 1: Spot looks, Grab picks up ---------- */
  STAGES[1] = () => {
    const COL = { red: ['#E5484D', '#A8262B'], blue: ['#3B6FE0', '#2149A5'] };
    const drawToy = (t) => {
      const s = t.size === 'big' ? 62 : 34;
      const o = (72 - s) / 2;
      const [c, e] = COL[t.col];
      const shape = t.kind === 'ball'
        ? `<circle cx="36" cy="36" r="${s / 2}" fill="${c}" stroke="${e}" stroke-width="3"/><circle cx="${36 - s / 6}" cy="${36 - s / 6}" r="${s / 9}" fill="#fff" opacity=".6"/>`
        : `<rect x="${o}" y="${o}" width="${s}" height="${s}" rx="7" fill="${c}" stroke="${e}" stroke-width="3"/><rect x="${o + 6}" y="${o + 6}" width="${s - 12}" height="6" rx="3" fill="#fff" opacity=".5"/>`;
      return `<svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">${shape}</svg>`;
    };
    const name = (t) => `${t.size} ${t.col} ${t.kind}`;

    activity('t1', 'T1 · Who does what', '👀 🦾 Who does this job?', 'Spot can see, but it has no arms. Grab can pick things up, but it can’t see. Tap the robot for each job.', (box, card, done) => {
      const jobs = [
        ['Find where the ball is.', true, 'Spot can see, so Spot finds the ball.'],
        ['Say what colour the box is.', true, 'You need eyes for that. Spot can see.'],
        ['See if the floor is wet.', true, 'Spot can see the floor.'],
        ['Lift the teddy.', false, 'You need an arm for that. Grab has one.'],
        ['Put the book on the shelf.', false, 'Grab can hold the book and move it.'],
        ['Carry the toy car.', false, 'Grab can carry things.'],
      ];
      const see = shuffle(jobs.filter((j) => j[1])).slice(0, 2);
      const lift = shuffle(jobs.filter((j) => !j[1])).slice(0, 2);
      sortCases(box, card, done, shuffle(see.concat(lift)), '👀 Spot', '🦾 Grab');
    });

    activity('t2', 'T2 · What gets passed on', '✉️ Write the note', 'Grab can’t see the toys. It only knows your note. Tap the words to make a note, so that Grab takes the toy with the gold ring.', (box, card, done) => {
      const all = [];
      ['big', 'small'].forEach((size) => ['red', 'blue'].forEach((col) => ['ball', 'box'].forEach((kind) => all.push({ size, col, kind }))));
      const want = pick(all);
      const others = shuffle(all.filter((t) => t !== want));
      const near = others.filter((t) => (t.size !== want.size) + (t.col !== want.col) + (t.kind !== want.kind) === 1);
      const toys = shuffle([want].concat(near));
      const strip = row('toys');
      toys.forEach((t) => {
        const el = $(`<div class="toy ${t === want ? 'want' : ''}" role="img" aria-label="${name(t)}${t === want ? ', with the gold ring' : ''}">${drawToy(t)}</div>`);
        t.el = el;
        strip.append(el);
      });
      const note = {};
      const memo = $('<div class="memo" aria-live="polite">The note is empty.</div>');
      const words = row();
      const show = () => {
        const w = ['size', 'col', 'kind'].map((k) => note[k]).filter(Boolean);
        memo.textContent = w.length ? 'The note says: ' + w.join(' ') : 'The note is empty.';
      };
      [['size', ['big', 'small']], ['col', ['red', 'blue']], ['kind', ['ball', 'box']]].forEach(([k, l]) => l.forEach((w) => {
        const wb = button(w, 'mini', (b) => {
        const off = note[k] === w;
        note[k] = off ? undefined : w;
        words.querySelectorAll(`[data-k="${k}"]`).forEach((x) => x.classList.remove('sel'));
        if (!off) {
          b.classList.add('sel');
        }
        show();
      });
        wb.setAttribute('data-k', k);
        words.append(wb);
      }));
      const send = button('✉️ Send the note to Grab', 'btn', () => {
        toys.forEach((t) => t.el.classList.remove('got', 'oops'));
        const fits = toys.filter((t) => ['size', 'col', 'kind'].every((k) => !note[k] || note[k] === t[k]));
        if (!fits.length) {
          say(card, false, 'No toy fits that note, so Grab takes nothing. Look at the gold ring again.');
          return;
        }
        if (fits.length === 1 && fits[0] === want) {
          want.el.classList.add('got');
          say(card, true, `Grab took the ${name(want)}. Only one toy fits your note.`);
          done();
          return;
        }
        const got = fits.find((t) => t !== want) || fits[0];
        got.el.classList.add('oops');
        say(card, false, fits.length > 1 ? `${fits.length} toys fit that note. Grab took the ${name(got)}. Add one more word.` : `Grab took the ${name(got)}. Look at the gold ring again.`);
      });
      box.append(strip, memo, words, send);
    });

    activity('t3', 'T3 · Who checks', '🔍 Where should Checker look?', 'Spot counts the apples and writes a note. Checker makes sure that the note is right.', (box, card, done) => {
      const n = int(3, 7);
      const said = n + pick([-1, 1]);
      box.append($(`<div class="toys" role="img" aria-label="${n} apples in a basket" style="font-size:34px;letter-spacing:4px">🧺 ${'🍎'.repeat(n)}</div>`));
      box.append(crew(bot('👀', 'Spot', `<div class="memo">I count ${said} apples.</div>`), bot('🔍', 'Checker', 'Where should I look?')));
      choose(card, box, [
        ['Look at the note again', `The note still says ${said}. Checker says “${said} is right”, but it is wrong!`, false],
        ['Ask Spot to say it again', `Spot says ${said} again. The mistake is still there.`, false],
        ['Count the apples in the basket', `Checker counts ${n}. The note said ${said}, so Checker found the mistake.`, true],
      ], done);
    });

    activity('t4', 'T4 · Who decides', '🧑 Robots, or a person?', 'Robots can do small jobs. If the job can’t be undone, or someone may be sad or hurt, ask a person.', (box, card, done) => {
      const cases = [
        ['Put the blocks in the toy box.', true, 'You can take the blocks out again. The robots can do it.'],
        ['Put the pencils in the cup.', true, 'It is a small job, and it is easy to undo.'],
        ['Put the books in a row.', true, 'If it is wrong, you can move them again.'],
        ['Throw away an old drawing.', false, 'Someone may love it. You can’t get it back, so ask.'],
        ['Open the front door for a visitor.', false, 'The robots don’t know if it is safe. Ask a grown-up.'],
        ['Give a snack to a new friend.', false, 'Some food makes some people ill. Ask a grown-up.'],
      ];
      const c = shuffle(cases.slice(0, 3)).slice(0, 2).concat(shuffle(cases.slice(3)).slice(0, 2));
      sortCases(box, card, done, shuffle(c), '🤖 Robots can do it', '🧑 Ask a person');
    });
  };

  /* ---------- Stage 2: the poster team ---------- */
  STAGES[2] = () => {
    activity('t1', 'T1 · Who does what', '🧩 Put the team in order', 'Four helpers make a poster for a school event. Each one needs something from another helper. Tap them in an order that works.', (box, card, done) => {
      const team = [
        { em: '🔎', n: 'Finder', t: 'Finds the day, time and place.', needs: [] },
        { em: '✍️', n: 'Writer', t: 'Turns the facts into two lines.', needs: ['Finder'] },
        { em: '🎨', n: 'Artist', t: 'Puts the Writer’s lines on a picture.', needs: ['Writer'] },
        { em: '✅', n: 'Checker', t: 'Compares the finished poster with the school’s page.', needs: ['Artist'] },
      ];
      const made = [];
      const c = crew();
      shuffle(team).forEach((h) => {
        const el = bot(h.em, h.n, h.t);
        const b = button('Start ' + h.n, 'mini', () => {
          const miss = h.needs.find((x) => !made.includes(x));
          if (miss) {
            say(card, false, `${h.n} has nothing to work with. It is waiting for ${miss}.`);
            return;
          }
          made.push(h.n);
          b.disabled = true;
          el.classList.add('ok');
          b.textContent = 'Step ' + made.length;
          if (made.length === team.length) {
            say(card, true, 'The poster is ready. Each helper had what it needed before it started.');
            done();
          } else {
            say(card, true, `${h.n} is done and passes its work on.`);
          }
        });
        el.append($('<div style="height:8px"></div>'), b);
        c.append(el);
      });
      box.append(c);
    });

    activity('t2', 'T2 · What gets passed on', '✉️ Find where the mistake began', 'Each helper reads only the note from the helper before it. The poster is wrong. Tap the first note that has a mistake.', (box, card, done) => {
      const E = pick([['Science fair', 'Friday', '3 p.m.', 'hall'], ['Book swap', 'Tuesday', '1 p.m.', 'library'], ['Music show', 'Thursday', '5 p.m.', 'garden']]);
      const field = pick([1, 2, 3]);
      const wrong = { 1: ['Monday', 'Sunday'], 2: ['2 p.m.', '6 p.m.'], 3: ['gym', 'art room'] }[field];
      const at = int(0, 3);
      const names = [['🔎', 'Finder'], ['✍️', 'Writer'], ['🎨', 'Artist'], ['🖨️', 'Printer']];
      box.append($(`<div class="memo" style="margin-bottom:12px"><b>The school’s page:</b> ${E[0]}, ${E[1]}, ${E[2]}, in the ${E[3]}</div>`));
      const c = crew();
      const bad = pick(wrong);
      names.forEach(([em, n], i) => {
        const v = E.slice();
        if (i >= at) {
          v[field] = bad;
        }
        const el = bot(em, n, `<div class="memo">${v[0]}, ${v[1]}, ${v[2]}, ${v[3]}</div>`);
        el.append($('<div style="height:8px"></div>'), button('It began here', 'mini', (b) => {
          b.disabled = true;
          if (i === at) {
            el.classList.add('no');
            b.classList.add('good');
            c.querySelectorAll('button').forEach((x) => { x.disabled = true; });
            const after = 3 - at;
            say(card, true, `${n} wrote “${bad}”. ${after ? (after === 1 ? 'The next helper' : `The next ${after} helpers`) + ' copied it, so ' + (after === 1 ? 'it was' : 'they were') + ' wrong too.' : 'All the notes before it were right.'}`);
            done();
          } else {
            b.classList.add('bad');
            say(card, false, i < at ? `${n}’s note matches the school’s page. Look at a later note.` : `${n}’s note is wrong, but it only copied. Look at an earlier note.`);
          }
        }));
        c.append(el);
      });
      box.append(c);
    });

    activity('t3', 'T3 · Who checks', '🔍 What does a checker catch?', 'The team made 20 posters. Some have mistakes. Choose how the Checker works, and watch what it catches.', (box, card, done) => {
      const f = int(2, 5);
      const w = int(1, 3);
      box.append($(`<p class="cprompt"><b>${f}</b> posters are wrong because the Finder got a fact wrong. <b>${w}</b> ${w === 1 ? 'poster is' : 'posters are'} wrong because the Writer copied the Finder’s note wrongly.</p>`));
      const out = row('play2');
      const kinds = [
        ['Compare the poster with the Finder’s note', w, `It finds the ${w} copying ${w === 1 ? 'mistake' : 'mistakes'}. It can’t see the Finder’s ${f} mistakes, because the note itself is wrong.`],
        ['Compare the poster with the school’s own page', f + w, `It finds all ${f + w} mistakes, because it looks at the real facts.`],
        ['Ask the Writer, “Are you sure?”', 0, 'The Writer says yes every time. That is not a check.'],
      ];
      const seen = new Set();
      const r = row('stack');
      kinds.forEach(([t, caught, why], i) => r.append(button(t, 'mini', (b) => {
        r.querySelectorAll('button').forEach((x) => x.classList.remove('sel'));
        b.classList.add('sel');
        seen.add(i);
        out.replaceChildren(dots(Array(20 - (f + w - caught)).fill('g').concat(Array(f + w - caught).fill('b'))), legend());
        say(card, null, why);
        if (seen.size === 3 && !q.isConnected) {
          box.append(q);
        }
      })));
      box.append(r, out);
      const q = row('');
      q.append($('<p class="cprompt"><b>Now decide.</b> The Checker compares each poster with the Finder’s note. How many wrong posters get past it?</p>'));
      typed(card, q, {
        label: 'Wrong posters:', key: f, why: `The Finder’s ${f} mistakes get past, because the poster and the note agree.`,
        slips: [[w, `That is how many it catches. How many get past?`], [f + w, 'It does catch the copying mistakes.'], [0, 'A checker that reads the same wrong note can’t see the mistake in it.']], hint: 'Count the mistakes that are already in the Finder’s note.',
      }, done);
    });

    activity('t4', 'T4 · Who decides', '🧑 Who has the last word?', 'The team may act alone if the step is small and easy to undo. If not, a person decides.', (box, card, done) => {
      const cases = [
        ['Choose a blue border for the poster.', true, 'It is small, and you can change it in a second.'],
        ['Move the title to the top.', true, 'It is easy to undo.'],
        ['Fix “Tusday” to “Tuesday”.', true, 'It is a spelling fix, and anyone can check it.'],
        ['Send the poster to 400 families.', false, 'You can’t take back 400 messages. A person should look first.'],
        ['Use a photo of a pupil.', false, 'The pupil and their family must say yes. A person has to ask them.'],
        ['Change the time of the event.', false, 'That changes everyone’s plans. The team can’t decide it.'],
      ];
      const c = shuffle(cases.slice(0, 3)).slice(0, 2).concat(shuffle(cases.slice(3)).slice(0, 2));
      sortCases(box, card, done, shuffle(c), '🤖 The team can do it', '🧑 A person decides');
    });
  };

  /* ---------- Stage 3: numbers of a team ---------- */
  STAGES[3] = () => {
    activity('t1', 'T1 · Who does what', '⏱️ One agent, or two?', 'Two agents can work at the same time, but only on jobs that don’t wait for each other.', (box, card, done) => {
      const a = int(5, 12);
      let b = int(4, 11);
      if (b === a) {
        b++;
      }
      const c = int(2, 5);
      box.append(table(['Job', 'Minutes', 'Can start when'], [['Search the library', a, 'at once'], ['Search the news', b, 'at once'], ['Write the summary', c, 'both searches are done']]));
      box.append($(`<p class="cprompt">One agent does every job in turn, so it needs ${a + b + c} minutes. Now two agents do the two searches at the same time.</p>`));
      typed(card, box, {
        label: 'Time for two agents:', unit: 'minutes', key: Math.max(a, b) + c, why: `The summary waits for the slower search: ${Math.max(a, b)} + ${c} = ${Math.max(a, b) + c} minutes. The team saves ${Math.min(a, b)} minutes, not half the time.`,
        slips: [[a + b + c, 'That is the time for one agent.'], [(a + b + c) / 2, 'Two agents don’t halve the time, because the summary has to wait.'], [Math.min(a, b) + c, 'The summary can’t start until the slower search is done.'], [Math.max(a, b), 'You still need the summary.']],
        hint: 'Find when both searches are done, then add the summary.',
      }, done);
    });

    activity('t2', 'T2 · What gets passed on', '🎲 Mistakes add up', 'Agent 1 reads a page and writes a note. Agent 2 answers from the note. The answer is right only if both steps are right.', (box, card, done) => {
      const p = pick([70, 80, 90]);
      const q = pick([60, 70, 80, 90].filter((x) => x !== p));
      const key = p * q / 100;
      box.append(crew(bot('📖', 'Agent 1', `Right ${p} times in 100`), bot('✍️', 'Agent 2', `Right ${q} times in 100, if the note is right`)));
      typed(card, box, {
        label: 'Out of 100 questions, about how many answers are right?', key, why: `${p / 100} × ${q / 100} = ${round(key / 100)}, so about ${key} in 100. The team is less reliable than either agent. Run it to see.`,
        slips: [[(p + q) / 2, 'That is the average. Both steps have to be right, so it is lower.'], [Math.min(p, q), 'The other agent makes mistakes too.'], [p + q - 100, 'Some wrong notes and wrong answers fall on the same question, so don’t subtract both.']],
        hint: `Take ${q}% of the ${p} good notes.`,
      }, () => {
        done();
        const out = row('play2');
        const run = button('▶ Run 100 questions', 'btn', () => {
          const l = Array.from({ length: 100 }, () => (Math.random() * 100 < p && Math.random() * 100 < q ? 'g' : 'b'));
          l.sort((x, y) => (x < y ? 1 : -1));
          const n = l.filter((x) => x === 'g').length;
          out.replaceChildren(dots(l), legend(), $(`<p class="cprompt">This run: ${n} right. Chance moves it up and down around ${key}.</p>`));
        });
        box.append(run, out);
      });
    });

    activity('t3', 'T3 · Who checks', '🔍 What gets past the checker?', 'A checker is an agent too, so it can miss things and it can blame good work.', (box, card, done) => {
      const wrong = pick([10, 20, 30, 40]);
      const c = pick([60, 70, 80, 90]);
      const f = pick([10, 20]);
      const key = wrong * (100 - c) / 100;
      const sent = (100 - wrong) * f / 100;
      box.append($(`<p class="cprompt">A team writes 100 answers, and <b>${wrong}</b> are wrong. The checker catches <b>${c}%</b> of the wrong answers. It also sends back <b>${f}%</b> of the right ones by mistake.</p>`));
      typed(card, box, {
        label: 'How many wrong answers get past?', key, why: `${100 - c}% of ${wrong} is ${key}. It also sends back ${sent} good answers.`,
        slips: [[wrong * c / 100, 'That is how many it catches.'], [100 - c, `Only ${wrong} answers are wrong, not all 100.`], [sent, 'Those are good answers that it sends back.']], hint: `Find the part of the ${wrong} wrong answers that the checker misses.`,
      }, () => {
        done();
        const g = 100 - wrong - sent;
        box.append(dots(Array(g).fill('g').concat(Array(sent).fill('f'), Array(key).fill('b'), Array(wrong - key).fill(''))), legend(true), $(`<p class="cprompt">The ${wrong - key} grey dots are wrong answers that the checker stopped. <b>Change one thing:</b> if the checker reads the same wrong note as the writer, it catches almost none of them.</p>`));
      });
    });

    activity('t4', 'T4 · Who decides', '🧑 When should the team ask?', 'The agents give each answer a confidence score. Answers below your limit go to a person, who puts them right. The person has time for only four.', (box, card, done) => {
      const scores = shuffle([95, 92, 88, 84, 79, 73, 68, 61, 55, 48]).sort((x, y) => y - x);
      const low = shuffle([6, 7, 8, 9]).slice(0, 2);
      const high = pick([1, 2, 3]);
      const cases = scores.map((s, i) => ({ s, bad: low.includes(i) || i === high }));
      const id = 'r' + Math.random().toString(36).slice(2, 8);
      const lab = $(`<label for="${id}" style="font-weight:600">Ask a person below: <output>50</output>%</label>`);
      const sl = $(`<input type="range" id="${id}" min="40" max="100" step="5" value="50">`);
      const out = row('play2');
      const draw = () => {
        const t = Number(sl.value);
        lab.querySelector('output').textContent = t;
        const asked = cases.filter((c) => c.s < t);
        out.replaceChildren(table(['Answer', 'Confidence', 'Goes to'], cases.map((c, i) => ({ cls: c.s < t ? 'person' : '', cells: [i + 1, c.s + '%', c.s < t ? '🧑 a person' : '🤖 sent as it is'] }))), $(`<p class="cprompt">${asked.length} of 4 checks used.</p>`));
      };
      sl.addEventListener('input', draw);
      box.append(lab, sl, out, button('Send the answers', 'btn', () => {
        const t = Number(sl.value);
        const asked = cases.filter((c) => c.s < t);
        const past = cases.filter((c) => c.s >= t && c.bad);
        if (asked.length > 4) {
          say(card, false, `That is ${asked.length} answers. The person has time for four.`);
          return;
        }
        const need = cases.filter((c, i) => low.includes(i) && c.s >= t).length;
        if (need) {
          say(card, false, `${past.length} wrong answers were sent. Move the limit so that the person sees more of the unsure ones.`);
          return;
        }
        say(card, true, `The person fixed 2 wrong answers. One got past at ${cases[high].s}% confidence. An agent can be sure and wrong, so a limit on confidence is not enough by itself.`);
        done();
      }));
      draw();
    });
  };

  /* ---------- Stage 4: design choices ---------- */
  const code = (lines) => $(`<pre tabindex="0"><code>${lines.map((l) => l
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/("[^"]*")|\b(\d+(?:\.\d+)?)\b|\b(for|in|if|else|def|return|print|while|and|not)\b/g, (m, s, n, k) => (s ? `<span class="s">${s}</span>` : n ? `<span class="n">${n}</span>` : `<span class="k">${k}</span>`))).join('\n')}</code></pre>`);

  function team3(p) {
    return p * p * p + 3 * p * p * (1 - p);
  }

  STAGES[4] = () => {
    activity('t1', 'T1 · Who does what', '🕸️ How many conversations?', 'Agents can all talk to each other, or they can talk through one coordinator. Move the slider, then answer.', (box, card, done) => {
      const id = 'r' + Math.random().toString(36).slice(2, 8);
      const lab = $(`<label for="${id}" style="font-weight:600">Agents: <output>4</output></label>`);
      const sl = $(`<input type="range" id="${id}" min="3" max="7" value="4">`);
      const out = row('play2');
      const draw = () => {
        const n = Number(sl.value);
        lab.querySelector('output').textContent = n;
        const pt = (cx, i, m, r) => [cx + r * Math.sin(2 * Math.PI * i / m), 105 - r * Math.cos(2 * Math.PI * i / m)];
        let a = '';
        let b = '';
        const all = Array.from({ length: n }, (_, i) => pt(150, i, n, 72));
        all.forEach((u, i) => all.slice(i + 1).forEach((v) => { a += `<line x1="${u[0]}" y1="${u[1]}" x2="${v[0]}" y2="${v[1]}" stroke="#8E9BE8" stroke-width="2.5"/>`; }));
        all.forEach((u) => { a += `<circle cx="${u[0]}" cy="${u[1]}" r="13" fill="#3C53C7"/>`; });
        const hub = Array.from({ length: n - 1 }, (_, i) => pt(470, i, n - 1, 72));
        hub.forEach((u) => { b += `<line x1="470" y1="105" x2="${u[0]}" y2="${u[1]}" stroke="#8E9BE8" stroke-width="2.5"/>`; });
        hub.forEach((u) => { b += `<circle cx="${u[0]}" cy="${u[1]}" r="13" fill="#3C53C7"/>`; });
        b += '<circle cx="470" cy="105" r="17" fill="#B86E00"/>';
        out.replaceChildren($(`<svg class="plot" viewBox="0 0 620 235" role="img" aria-label="${n} agents: ${n * (n - 1) / 2} links if everyone talks to everyone, ${n - 1} links through a coordinator">${a}${b}<text x="150" y="222" text-anchor="middle">Everyone: ${n * (n - 1) / 2} links</text><text x="470" y="222" text-anchor="middle">Coordinator: ${n - 1} links</text></svg>`));
      };
      sl.addEventListener('input', draw);
      box.append(lab, sl, out);
      draw();
      const m = int(9, 14);
      box.append($(`<p class="cprompt"><b>${m} agents</b> all talk to each other. Every pair is one link.</p>`));
      typed(card, box, {
        label: 'Links:', key: m * (m - 1) / 2, why: `Each of the ${m} agents has ${m - 1} links, and every link is shared by two agents: ${m} × ${m - 1} ÷ 2 = ${m * (m - 1) / 2}. A coordinator needs only ${m - 1}, but if it fails, the whole team stops.`,
        slips: [[m * (m - 1), 'You counted every link twice.'], [m - 1, 'That is with a coordinator.'], [m * m, 'An agent does not talk to itself, and each link is shared.']], hint: `Each agent has ${m - 1} links. Each link belongs to two agents.`,
      }, done);
    });

    activity('t2', 'T2 · What gets passed on', '📉 Lost in the handoffs', 'Each time agents retell a finding in their own words, a detail may get lost. A shared record is written once and read by everyone.', (box, card, done) => {
      const k = pick([0.9, 0.8]);
      const h = int(2, 3);
      const key = Math.pow(k, h) * 100;
      const n = 100;
      box.append($(`<p class="cprompt">One finding has 100 details. Each handoff keeps about <b>${k * 100}%</b> of what arrives. The finding goes through <b>${h} handoffs</b>.</p>`));
      typed(card, box, {
        label: 'About how many details are left?', key: round(key, 1), tol: 0.5, why: `${Array(h).fill(k).join(' × ')} = ${round(key / 100, 3)}, so about ${round(key, 0)} of 100. With a shared record, each agent reads all 100.`,
        slips: [[100 - h * (100 - k * 100), 'Each handoff keeps a share of what is left, not of the first 100.'], [k * 100, 'That is after one handoff.']], hint: 'Multiply by the share that is kept, once for each handoff.',
      }, () => {
        done();
        const out = row('play2');
        box.append(button('▶ Pass it on', 'btn', () => {
          let left = Array(n).fill(true);
          const rows = [['Start', n]];
          for (let i = 1; i <= h; i++) {
            left = left.map((x) => x && Math.random() < k);
            rows.push(['After handoff ' + i, left.filter(Boolean).length]);
          }
          out.replaceChildren(table(['Point', 'Details left'], rows), dots(left.map((x) => (x ? 'g' : '')).sort((a, b) => (a < b ? 1 : -1))));
        }), out);
      });
    });

    activity('t3', 'T3 · Who checks', '🗳️ Three agents vote', 'Three agents answer the same yes or no question, and the majority wins. Does a vote make the team more reliable?', (box, card, done) => {
      const p = pick([0.6, 0.7, 0.8, 0.9]);
      const key = team3(p);
      box.append($(`<p class="cprompt">Each agent is right with probability <b>${p}</b>. They work independently, from different sources.</p>`));
      typed(card, box, {
        label: 'Probability that the majority is right:', share: true, key: round(key, 3), tol: 0.006, why: `All three right: ${p}³ = ${round(p * p * p, 3)}. Exactly two right: 3 × ${p}² × ${round(1 - p)} = ${round(3 * p * p * (1 - p), 3)}. Together: ${round(key, 3)}.`,
        slips: [[round(p * p * p, 3), 'That is all three right. Two right are enough.'], [round(3 * p * p * (1 - p), 3), 'Add the case where all three are right.'], [p, 'That is one agent alone.'], [round(p * p * p + p * p * (1 - p), 3), 'There are three ways to have exactly one agent wrong.']], hint: 'Add two cases: all three right, and exactly two right.',
      }, () => {
        done();
        const out = row('play2');
        const run = (same) => {
          let one = 0;
          let vote = 0;
          for (let i = 0; i < 2000; i++) {
            const r = Math.random() < p;
            const a = [r, same ? r : Math.random() < p, same ? r : Math.random() < p];
            one += a[0] ? 1 : 0;
            vote += a.filter(Boolean).length >= 2 ? 1 : 0;
          }
          out.replaceChildren(table(['2,000 questions', 'Right'], [['One agent', round(one / 20, 1) + '%'], ['Vote of three', round(vote / 20, 1) + '%']]), $(`<p class="cprompt">${same ? 'They all read the same source, so they are right together and wrong together. The vote adds nothing.' : 'Their mistakes fall on different questions, so the vote covers for one wrong agent.'}</p>`));
        };
        const r = row();
        r.append(button('▶ Different sources', 'btn', () => run(false)), button('▶ The same source', 'btn', () => run(true)));
        box.append(r, out);
      });
    });

    activity('t4', 'T4 · Who decides', '⚖️ Give the team a boundary', 'A team of agents helps a clinic with its messages. Decide what it may do alone. Think about harm, and whether the step can be undone.', (box, card, done) => {
      const cases = [
        ['Sort new messages into “appointment”, “bill” and “other”.', true, 'A wrong label is easy to fix, and staff still read the message.'],
        ['Draft a reply that a nurse reads before it is sent.', true, 'The nurse decides. The draft can’t reach a patient alone.'],
        ['Suggest three free appointment times.', true, 'The patient chooses, and nothing is booked yet.'],
        ['Tell a patient to stop taking a medicine.', false, 'It can cause serious harm, and no clinician has checked it.'],
        ['Delete messages that look like duplicates.', false, 'Two messages can look the same and be from two people. A deletion can’t be undone.'],
        ['Send test results as soon as the summary agent and the checking agent agree.', false, 'Both agents read the same report, so they can agree and be wrong. A clinician should approve it.'],
      ];
      const c = shuffle(cases.slice(0, 3)).slice(0, 2).concat(shuffle(cases.slice(3)).slice(0, 2));
      sortCases(box, card, done, shuffle(c), '🤖 The team may act', '🧑 A person must approve');
    });
  };

  /* ---------- Stage 5: is the team worth it? ---------- */
  STAGES[5] = () => {
    activity('t1', 'T1 · Who does what', '💰 Is a team worth its cost?', 'A team of agents makes fewer errors, but it costs more to run. Which one is cheaper depends on what an error costs.', (box, card, done) => {
      const [c1, e1, c2, e2] = pick([[2, 0.3, 5, 0.1], [1, 0.25, 4, 0.1], [3, 0.2, 7, 0.1], [2, 0.4, 8, 0.1]]);
      const key = (c2 - c1) / (e1 - e2);
      box.append(table(['Design', 'Cost to run, per case', 'Probability of an error'], [['One agent', c1, e1], ['Team of three', c2, e2]]));
      box.append($('<p class="cprompt">Total expected cost = cost to run + probability of an error × cost of one error.</p>'));
      typed(card, box, {
        label: 'At what error cost do the two designs cost the same?', key, tol: 0.05, why: `${c1} + ${e1}E = ${c2} + ${e2}E gives E = ${c2 - c1} ÷ ${round(e1 - e2)} = ${round(key)}. Above that, the team is cheaper.`,
        slips: [[c2 - c1, `That is the extra running cost. Divide it by the drop in errors, ${round(e1 - e2)}.`], [round((c2 - c1) * (e1 - e2)), 'Divide by the drop in errors, don’t multiply.']], hint: 'Set the two expected costs equal and solve for the cost of an error.',
      }, () => {
        done();
        const X = (x) => 60 + x * 520 / 40;
        const Y = (y) => 210 - y * 180 / 20;
        const line = (c, e, col) => `<line x1="${X(0)}" y1="${Y(c)}" x2="${X(40)}" y2="${Y(c + e * 40)}" stroke="${col}" stroke-width="4"/>`;
        box.append($(`<svg class="plot" viewBox="0 0 620 250" role="img" aria-label="Two lines of expected cost. They cross at an error cost of ${round(key)}."><line x1="60" y1="210" x2="585" y2="210" stroke="#8A8FAE"/><line x1="60" y1="20" x2="60" y2="210" stroke="#8A8FAE"/>${line(c1, e1, '#B3246B')}${line(c2, e2, '#471DA8')}<line x1="${X(key)}" y1="${Y(c1 + e1 * key)}" x2="${X(key)}" y2="210" stroke="#3C405B" stroke-dasharray="5 5"/><circle cx="${X(key)}" cy="${Y(c1 + e1 * key)}" r="6" fill="#3C405B"/><text x="${X(key)}" y="228" text-anchor="middle">${round(key)}</text><text x="585" y="228" text-anchor="end">Cost of one error</text><text x="70" y="26">Expected cost per case</text><text x="${X(40)}" y="${Y(c1 + e1 * 40) - 10}" text-anchor="end">One agent</text><text x="${X(40)}" y="${Y(c2 + e2 * 40) + 20}" text-anchor="end">Team</text></svg>`));
      });
    });

    activity('t2', 'T2 · What gets passed on', '🐍 Trace the shared record', 'Two agents write to one shared dictionary. The order of the writes decides what the next agent reads.', (box, card, done) => {
      const s0 = int(10, 30);
      const a = int(2, 6);
      const b = int(3, 8);
      const safe = Math.random() < 0.5;
      const lines = safe
        ? [`record = {"seats": ${s0}}`, 'a = record["seats"]', `record["seats"] = a - ${a}`, 'b = record["seats"]', `record["seats"] = b - ${b}`, 'print(record["seats"])']
        : [`record = {"seats": ${s0}}`, 'a = record["seats"]', 'b = record["seats"]', `record["seats"] = a - ${a}`, `record["seats"] = b - ${b}`, 'print(record["seats"])'];
      box.append($(`<p class="cprompt">Agent A books ${a} seats and Agent B books ${b}.</p>`), code(lines));
      const key = safe ? s0 - a - b : s0 - b;
      typed(card, box, {
        label: 'Printed value:', key, why: safe ? `B reads the record after A has written ${s0 - a}, so both bookings count: ${s0} − ${a} − ${b} = ${key}.` : `Both agents read ${s0} before either one wrote. B’s write replaces A’s, so A’s ${a} seats are lost. This is called a lost update.`,
        slips: safe ? [[s0 - b, 'B reads after A has written, so A’s booking counts too.'], [s0 - a, 'B’s booking comes off as well.'], [s0, 'Both agents write to the record.']] : [[s0 - a - b, 'Look at when B reads. A has not written yet.'], [s0 - a, 'B writes last.'], [s0, 'Both agents write to the record.']],
        hint: 'Write down a, b and the record after each line.',
      }, done);
    });

    activity('t3', 'T3 · Who checks', '🔗 When votes are not independent', 'Three agents vote. Sometimes they all rely on the same document, and then they give the same answer.', (box, card, done) => {
      const p = pick([0.7, 0.8]);
      const s = pick([0.25, 0.5, 0.75]);
      const m = team3(p);
      const key = s * p + (1 - s) * m;
      box.append($(`<p class="cprompt">Each agent is right with probability <b>${p}</b>. With independent work, the majority is right with probability <b>${round(m, 3)}</b>. In a share <b>${s}</b> of the cases, all three rely on the same document, so the vote is only as good as one agent.</p>`));
      typed(card, box, {
        label: 'Probability that the vote is right:', share: true, key: round(key, 3), tol: 0.006, why: `${s} × ${p} + ${round(1 - s)} × ${round(m, 3)} = ${round(key, 3)}.`,
        slips: [[round((1 - s) * m, 3), 'The shared cases can be right too.'], [round((p + m) / 2, 3), 'Weight the two cases by how often they happen.'], [round(s * m + (1 - s) * p, 3), 'You swapped the weights.'], [round(m, 3), 'That is with no shared cases.']].filter((x) => Math.abs(x[0] - key) > 0.008), hint: 'Find the weighted average of the two cases.',
      }, () => {
        done();
        const id = 'r' + Math.random().toString(36).slice(2, 8);
        const lab = $(`<label for="${id}" style="font-weight:600">Share of cases with one shared source: <output>${s}</output></label>`);
        const sl = $(`<input type="range" id="${id}" min="0" max="1" step="0.05" value="${s}">`);
        const out = row('play2');
        const draw = () => {
          const v = Number(sl.value);
          lab.querySelector('output').textContent = v;
          out.replaceChildren(table(['Vote of three', 'One agent', 'Gain from voting'], [[round(v * p + (1 - v) * m, 3), p, round((1 - v) * (m - p), 3)]]));
        };
        sl.addEventListener('input', draw);
        box.append(lab, sl, out);
        draw();
      });
    });

    activity('t4', 'T4 · Who decides', '🎚️ Set the limit for a human check', 'A person can check any case, at a cost of 1. A wrong decision that nobody checks costs 8. Choose the limit with the lowest total cost.', (box, card, done) => {
      const base = [97, 94, 91, 87, 83, 78, 74, 69, 63, 58, 52, 45];
      const wrong = new Set(shuffle([7, 8, 9, 10, 11]).slice(0, 3).concat(pick([4, 5]), Math.random() < 0.5 ? [1] : []));
      const cases = base.map((s, i) => ({ s, bad: wrong.has(i) }));
      const cost = (t) => {
        const c = cases.filter((x) => x.s < t).length;
        const e = cases.filter((x) => x.s >= t && x.bad).length;
        return { c, e, sum: c + 8 * e };
      };
      const T = [];
      for (let t = 40; t <= 100; t += 5) {
        T.push(t);
      }
      const best = Math.min(...T.map((t) => cost(t).sum));
      const tried = [];
      const id = 'r' + Math.random().toString(36).slice(2, 8);
      const lab = $(`<label for="${id}" style="font-weight:600">A person checks every case below: <output>40</output></label>`);
      const sl = $(`<input type="range" id="${id}" min="40" max="100" step="5" value="40">`);
      sl.addEventListener('input', () => { lab.querySelector('output').textContent = sl.value; });
      const out = row('play2');
      box.append($(`<p class="cprompt">These 12 past cases have confidence scores ${base.join(', ')}. The people who reviewed them found ${wrong.size} wrong decisions.</p>`), lab, sl, button('Work out the cost', 'btn', () => {
        const t = Number(sl.value);
        const r = cost(t);
        if (!tried.includes(t)) {
          tried.push(t);
          tried.sort((x, y) => x - y);
        }
        out.replaceChildren(table(['Limit', 'Checks', 'Missed errors', 'Total cost'], tried.map((x) => { const y = cost(x); return { cls: x === t ? 'person' : '', cells: [x, y.c, y.e, `${y.c} + 8 × ${y.e} = ${y.sum}`] }; })));
        if (r.sum === best) {
          say(card, true, `${best} is the lowest total cost for these cases. ${r.e ? 'One confident error still gets past, and catching it would cost more than it saves.' : 'No errors get past.'} You chose the limit on past cases, so test it on new ones.`);
          done();
        } else {
          say(card, false, `Total cost ${r.sum}. ${tried.length < 3 ? 'Try other limits and compare.' : 'A lower total is possible. Look at how each step changes the checks and the missed errors.'}`);
        }
      }), out);
    });
  };

  function start() {
    const n = window.TEAM_STAGE;
    STAGES[n]();
    total = document.querySelectorAll('#team .card').length;
    document.getElementById('stars').textContent = '⭐ 0 of ' + total;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
