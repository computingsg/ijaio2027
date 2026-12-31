/* Section B tasks for the problem sets.
   Each task has four parts: work it out, find the problem, make your own, choose with care.
   Closed questions are marked by the page. Open answers can be drawn or written, and are
   marked with a short checklist. Answers stay in this browser tab only.

   In task text: `x` is code, x~1~ is a subscript and **x** is bold. */
(function () {
  'use strict';

  var PENS = [
    ['Black', '#2A1417'], ['Red', '#D3263C'], ['Orange', '#E8860C'],
    ['Green', '#1F8A58'], ['Blue', '#2C62D6'], ['Purple', '#7A3FC4']
  ];
  var WIDTH = 800;
  var HEIGHT = 440;

  /* The words around the tasks change with the reader's age. */
  function voice(stage) {
    if (stage === 1) {
      return {
        levels: ['Not yet', 'Nearly', 'Yes'],
        mark: 'Mark it together',
        how: 'Read each line with a grown-up. Choose the one that fits. You can make your answer better and mark it again.',
        open: '💬 You can also tell a grown-up. They can write down your words. Spelling and neat drawing do not matter.',
        left: ' so far. Now mark the rest together.',
        yours: 'marked together'
      };
    }
    if (stage === 2) {
      return {
        levels: ['Not yet', 'Nearly', 'Yes'],
        mark: 'Mark it together',
        how: 'Read each line with a partner, teacher or parent. Choose the one that fits. Then try to make your answer better.',
        open: '💬 You can draw, write, or say your answer while someone writes it down. Spelling and neat drawing do not matter.',
        left: ' so far. Now mark the rest together.',
        yours: 'marked together'
      };
    }
    return {
      levels: ['Not yet', 'Partly', 'Fully'],
      mark: 'Mark your answer',
      how: 'Choose the line that fits your answer best. Then swap with a partner or ask a teacher to check. You can improve your answer and mark it again.',
      open: 'Notes, sketches and full sentences all count. Marks are for ideas and reasons, not for spelling or drawing.',
      left: ' so far. Now mark the rest yourself.',
      yours: 'marked by you'
    };
  }

  function escapeHtml(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function rich(text) {
    var node = document.createElement('span');
    node.innerHTML = escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/~([^~]+)~/g, '<sub>$1</sub>')
      .replace(/\^([^^]+)\^/g, '<sup>$1</sup>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    return node;
  }

  function plain(text) {
    return String(text).replace(/<[^>]+>/g, ' ').replace(/[`~]|\*\*/g, '');
  }

  var NO_PERCENT = 'This answer is not a percentage, so leave out the % sign.';

  /* What a typed answer stands for: 'percent' (36 means 36%), 'share' (0.21 or 21%), or '' for any other number. */
  function kindOf(q) {
    return q.unit === '%' ? 'percent' : (q.share ? 'share' : '');
  }

  /* Reads "3/4", "0.75", "0,75", "75%" and "−2". Gives every value that the text can mean for that kind of answer.
     A % sign is only read once, and only where a percentage makes sense: 6% is not 6 things, and 0.36% is not 36%.
     Spaces are fine around / and before %, but "1 2" is not 12. */
  function readNumber(text, kind) {
    var t = String(text).trim().replace(/[−–]/g, '-').replace(/\s*\/\s*/g, '/').replace(/\s+%$/, '%').replace(/^([+-])\s+/, '$1');
    var percent = /%$/.test(t);
    t = t.replace(/%$/, '').replace(/^\+/, '').replace(/^(-?\d*),(\d+)$/, '$1.$2');
    var f = t.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/);
    var n = NaN;
    if (f && Number(f[2]) !== 0) {
      n = Number(f[1]) / Number(f[2]);
    } else if (/^-?(\d+\.?\d*|\.\d+)$/.test(t)) {
      n = Number(t);
    }
    if (isNaN(n)) {
      return [];
    }
    if (percent) {
      return kind === 'percent' ? [n] : (kind === 'share' ? [n / 100] : []);
    }
    return kind === 'percent' && Math.abs(n) <= 1 ? [n, n * 100] : [n];
  }

  /* Commas or spaces go between the numbers. With semicolons, a comma is a decimal comma: "0,875; 0,6". */
  function readList(text, kind) {
    return String(text).replace(/[\[\]()]/g, ' ').replace(/\s+%/g, '%').replace(/\s*\/\s*/g, '/').trim().split(/;/.test(text) ? /\s*;\s*/ : /\s*,\s*|\s+/).filter(Boolean).map(function (t) {
      return readNumber(t, kind);
    });
  }

  /* true when the only thing wrong with the text is a % sign that does not belong there */
  function strayPercent(q, text) {
    return !kindOf(q) && /%/.test(text || '') && canRead(q, String(text).replace(/%/g, ''));
  }

  /* tol = how far off is still right, only for answers such as 1/3 that never end as a decimal. dp is for a question that asks for that many decimal places: the answer is right when
     it rounds to the same number as the exact value, so 0.923, 0.9231 and 12/13 all match, and 0.929 does not. */
  function near(values, target, tol, dp) {
    if (dp !== undefined) {
      return values.some(function (v) { return roundTo(v, dp) === roundTo(target, dp); });
    }
    return values.some(function (v) { return Math.abs(v - target) <= (tol || 0) + 1e-9; });
  }

  /* half goes away from zero; the tiny extra stops 0.0005 from being stored just under the half */
  function roundTo(v, dp) {
    var size = Math.round(Math.abs(v) * Math.pow(10, dp) + 1e-7);
    return v < 0 && size ? -size : size;
  }

  function isTyped(q) {
    return q.num !== undefined || q.nums !== undefined;
  }

  function canRead(q, text) {
    if (q.num !== undefined) {
      return readNumber(text || '', kindOf(q)).length > 0;
    }
    var list = readList(text || '', kindOf(q));
    return list.length === q.nums.length && list.every(function (v) { return v.length > 0; });
  }

  function isRight(q, given) {
    if (q.num !== undefined) {
      return near(readNumber(given, kindOf(q)), q.num, q.tol, q.dp);
    }
    if (q.nums !== undefined) {
      return canRead(q, given) && readList(given, kindOf(q)).every(function (v, i) { return near(v, q.nums[i], q.tol, q.dp); });
    }
    return given === q.a;
  }

  function answerText(q) {
    if (q.show) {
      return q.show;
    }
    if (q.num !== undefined) {
      return String(q.num);
    }
    return q.nums ? '[' + q.nums.join(', ') + ']' : q.o[q.a];
  }

  /* el('p.big', {title: 'x'}, [child, 'text']) */
  /* scrolls to a question or heading, and moves the keyboard there too */
  function show(node) {
    node.tabIndex = -1;
    node.focus({ preventScroll: true });
    node.scrollIntoView();
  }

  function el(spec, attrs, children) {
    var bits = spec.split('.');
    var node = document.createElement(bits[0]);
    if (bits.length > 1) {
      node.className = bits.slice(1).join(' ');
    }
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'on') {
        Object.keys(attrs.on).forEach(function (type) {
          node.addEventListener(type, attrs.on[type]);
        });
      } else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) {
        node.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
      }
    });
    (children || []).forEach(function (c) {
      if (c) {
        node.append(c);
      }
    });
    return node;
  }

  function button(label, name, click, spec) {
    return el(spec || 'button.tb-btn', { type: 'button', 'aria-label': name, on: { click: click } }, [label]);
  }

  function plural(n) {
    return n + (n === 1 ? ' mark' : ' marks');
  }

  function sum(list) {
    return list.reduce(function (a, b) { return a + b; }, 0);
  }

  /* ---------- the drawing pad ---------- */

  function drawingPad(name, ops, changed) {
    var canvas = el('canvas.tb-canvas', { width: WIDTH, height: HEIGHT, role: 'img', 'aria-label': 'Drawing pad for ' + name });
    var ctx = canvas.getContext('2d');
    var tool = 'pen';
    var colour = PENS[0][1];
    var current = null;
    var held = null;
    var tools = [];

    function wordBox(o) {
      ctx.font = '700 28px Inter, system-ui, sans-serif';
      return { left: o.x - 6, top: o.y - 28, right: o.x + ctx.measureText(o.word).width + 6, bottom: o.y + 12 };
    }

    function paint() {
      var from = 0;
      ops.forEach(function (o, i) {
        if (o.t === 'clear') {
          from = i + 1;
        }
      });
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ops.slice(from).forEach(function (o) {
        if (o.t !== 'line') {
          return;
        }
        ctx.strokeStyle = o.c;
        ctx.lineWidth = o.w;
        ctx.beginPath();
        ctx.moveTo(o.p[0], o.p[1]);
        if (o.p.length === 2) {
          ctx.lineTo(o.p[0] + 0.1, o.p[1]);
        }
        for (var i = 2; i < o.p.length; i += 2) {
          ctx.lineTo(o.p[i], o.p[i + 1]);
        }
        ctx.stroke();
      });
      /* words go on last, so the rubber never cuts one in half */
      ops.slice(from).forEach(function (o) {
        if (o.t === 'word') {
          ctx.font = '700 28px Inter, system-ui, sans-serif';
          ctx.lineWidth = 6;
          ctx.strokeStyle = '#FFFFFF';
          ctx.strokeText(o.word, o.x, o.y);
          ctx.fillStyle = o.c;
          ctx.fillText(o.word, o.x, o.y);
        }
      });
      canvas.setAttribute('aria-label', 'Drawing pad for ' + name + (ops.length > from ? ', with a drawing on it' : ', empty'));
    }

    function spot(e) {
      var r = canvas.getBoundingClientRect();
      return [Math.round((e.clientX - r.left) * WIDTH / r.width), Math.round((e.clientY - r.top) * HEIGHT / r.height)];
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (e.button) {
        return;
      }
      e.preventDefault();
      var p = spot(e);
      if (tool === 'word') {
        for (var i = ops.length - 1; i >= 0 && ops[i].t !== 'clear'; i -= 1) {
          if (ops[i].t === 'word') {
            var b = wordBox(ops[i]);
            if (p[0] >= b.left && p[0] <= b.right && p[1] >= b.top && p[1] <= b.bottom) {
              held = { o: ops[i], dx: p[0] - ops[i].x, dy: p[1] - ops[i].y };
              break;
            }
          }
        }
        if (!held) {
          return;
        }
      } else {
        current = { t: 'line', c: tool === 'rubber' ? '#FFFFFF' : colour, w: tool === 'rubber' ? 34 : 6, p: p };
        ops.push(current);
        paint();
      }
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) {
        /* the pointer has already gone: the next move is ignored */
      }
    });

    canvas.addEventListener('pointermove', function (e) {
      var p = spot(e);
      if (held) {
        held.o.x = Math.max(4, Math.min(WIDTH - 40, p[0] - held.dx));
        held.o.y = Math.max(30, Math.min(HEIGHT - 12, p[1] - held.dy));
        paint();
      } else if (current) {
        current.p.push(p[0], p[1]);
        paint();
      }
    });

    function lift() {
      if (current || held) {
        current = null;
        held = null;
        changed();
      }
    }
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);

    function choose(next, pen) {
      tool = next;
      colour = pen || colour;
      canvas.classList.toggle('is-word', tool === 'word');
      wordRow.hidden = tool !== 'word';
      tools.forEach(function (t) {
        t.node.setAttribute('aria-pressed', String(t.tool === tool && (t.tool !== 'pen' || t.pen === colour)));
      });
    }

    function addTool(id, pen, node) {
      tools.push({ tool: id, pen: pen, node: node });
      return node;
    }

    var wordInput = el('input.tb-line', {
      type: 'text', maxlength: 24, placeholder: 'Type a word', 'aria-label': 'Word to put on the drawing',
      on: {
        keydown: function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            putWord();
          }
        }
      }
    });

    function putWord() {
      var word = wordInput.value.trim();
      if (!word) {
        wordInput.focus();
        return;
      }
      var count = ops.filter(function (o) { return o.t === 'word'; }).length;
      ops.push({ t: 'word', word: word, c: colour, x: 24 + Math.floor(count / 9) % 3 * 260, y: 44 + count % 9 * 44 });
      wordInput.value = '';
      paint();
      changed();
    }

    var wordRow = el('div.tb-wordrow', { hidden: true }, [
      wordInput,
      button('Put it on', null, putWord),
      el('span.tb-tip', null, ['Then drag the word to where you want it.'])
    ]);

    var bar = el('div.tb-tools', { role: 'group', 'aria-label': 'Drawing tools for ' + name }, PENS.map(function (p) {
      var b = button('', p[0] + ' pen', function () { choose('pen', p[1]); }, 'button.tb-pen');
      b.style.setProperty('--pen', p[1]);
      return addTool('pen', p[1], b);
    }).concat([
      addTool('rubber', null, button('🧽 Rubber', 'Rubber', function () { choose('rubber'); }, 'button.tb-tool')),
      addTool('word', null, button('🔤 Add a word', 'Add a word', function () { choose('word'); wordInput.focus(); }, 'button.tb-tool')),
      button('↩ Undo', 'Undo', function () {
        ops.pop();
        paint();
        changed();
      }, 'button.tb-tool'),
      button('🗑 Clear', 'Clear the drawing', function () {
        ops.push({ t: 'clear' });
        paint();
        changed();
      }, 'button.tb-tool')
    ]));

    choose('pen');
    paint();
    return el('div.tb-pad', null, [bar, wordRow, canvas]);
  }

  /* ---------- the tasks ---------- */

  function mount(host, tasks, options) {
    var key = 'ij27-tasks2-' + options.id;
    var state = load();
    var totals = [];
    var finalScore = el('b');
    var finalSplit = el('span.tb-split');
    var say = voice(options.stage);
    var word = options.word || 'Task';
    var set = options.set || 'Section B';
    var canListen = Boolean(window.ijRead);

    host.classList.toggle('is-older', options.stage > 2);
    if (options.deep) {
      host.style.setProperty('--deep', options.deep);
      host.style.setProperty('--line', options.line);
    }

    function listen(name, words) {
      return canListen ? button('🔊 Listen', 'Listen to ' + name, function () { window.ijRead(words()); }, 'button.tb-listen') : null;
    }

    function load() {
      var saved = null;
      try {
        saved = JSON.parse(sessionStorage.getItem(key));
      } catch (e) {
        saved = null;
      }
      return saved && saved.parts ? saved : { parts: {} };
    }

    function save() {
      try {
        sessionStorage.setItem(key, JSON.stringify(state));
      } catch (e) {
        /* storage is off or full: the answers still work until the page closes */
      }
    }

    function memory(id) {
      if (!state.parts[id]) {
        state.parts[id] = { picks: {}, text: {}, levels: {}, slips: {}, stamps: [], ops: [], checked: false };
      }
      return state.parts[id];
    }

    /* A stamp row repeats when a block of 2, 3 or 4 stamps comes round again and again. */
    function judgeStamps(build, row) {
      var kinds = new Set(row).size;
      var repeats = kinds > 1 && [2, 3, 4].some(function (n) {
        return row.every(function (s, i) { return s === row[i % n]; });
      });
      var own = kinds > 1 && row.join() !== build.avoid.join();
      return [
        { ok: repeats, text: repeats ? 'Your pattern repeats.' : 'Your pattern does not repeat yet. Try a block of 2, 3 or 4 stamps, then use it again.' },
        { ok: own, text: own ? 'It is your own pattern.' : (kinds > 1 ? 'This is the robot’s pattern. Try your own.' : 'Use two or more different stamps.') }
      ];
    }

    function criteria(part, mem) {
      var list = (part.criteria || []).slice();
      if (part.choice && mem.picks.choice === part.choice.options.length) {
        list.unshift(Object.assign({ key: 'own' }, part.choice.own));
      }
      return list;
    }

    /* page: marks the page gave. self: marks the reader gave. left: marks still to be given by the reader. */
    function split(part, mem) {
      var got = { page: 0, self: 0, left: 0 };
      if (!mem.checked) {
        return got;
      }
      (part.questions || []).forEach(function (q, i) {
        if (isRight(q, mem.picks[i])) {
          got.page += 2;
        } else if (isTyped(q) && mem.slips[i]) {
          got.self += 1;
        }
      });
      if (part.build) {
        got.page += sum(judgeStamps(part.build, mem.stamps).map(function (r) { return r.ok ? 2 : 0; }));
      }
      if (part.choice && part.choice.options[mem.picks.choice]) {
        got.page += part.choice.options[mem.picks.choice].pts;
      }
      criteria(part, mem).forEach(function (c) {
        if (mem.levels[c.key] === undefined) {
          got.left += 2;
        } else {
          got.self += mem.levels[c.key];
        }
      });
      return got;
    }

    function score(part, mem) {
      var got = split(part, mem);
      return got.page + got.self;
    }

    function refreshTotals() {
      var got = { page: 0, self: 0, left: 0 };
      tasks.forEach(function (task, t) {
        var n = 0;
        task.parts.forEach(function (part, p) {
          var one = split(part, memory(t + '-' + p));
          n += one.page + one.self;
          Object.keys(got).forEach(function (k) { got[k] += one[k]; });
        });
        totals[t].textContent = n + ' / ' + task.marks;
      });
      finalScore.textContent = got.page + got.self + ' / ' + sum(tasks.map(function (t) { return t.marks; }));
      finalSplit.textContent = got.page + ' marked by the page · ' + got.self + ' ' + say.yours + (got.left ? ' · ' + got.left + ' still to mark' : '');
    }

    function radios(name, labels, chosen, locked, pick) {
      return labels.map(function (label, i) {
        return el('label.tb-opt', null, [
          el('input', { type: 'radio', name: name, checked: chosen === i, disabled: locked, on: { change: function () { pick(i); } } }),
          typeof label === 'string' ? rich(label) : label
        ]);
      });
    }

    function verdict(ok, text) {
      return el('p.tb-verdict.' + (ok ? 'is-yes' : 'is-no'), null, [el('b', null, [ok ? '✓ Yes. ' : '✗ Not this time. ']), rich(text)]);
    }

    function drawPart(task, t, part, p) {
      var id = t + '-' + p;
      var mem = memory(id);
      var letter = 'abcd'[p];
      var name = word + ' ' + (t + 1) + ' part ' + letter;
      var box = el('section.tb-part', { 'aria-label': name });

      function redraw(focus) {
        var next = drawPart(task, t, part, p);
        box.replaceWith(next);
        refreshTotals();
        if (focus) {
          var target = next.querySelector(focus);
          if (target) {
            target.focus();
          }
        }
      }

      function pick(slot) {
        return function (i) {
          mem.picks[slot] = i;
          warn.textContent = '';
          save();
        };
      }

      function missing() {
        var list = part.questions || [];
        if (list.some(function (q, i) { return mem.picks[i] === undefined || mem.picks[i] === ''; })) {
          return list.length > 1 ? 'Answer each one first.' : 'Choose an answer first.';
        }
        var odd = list.findIndex(function (q, i) { return isTyped(q) && !canRead(q, mem.picks[i]); });
        if (odd >= 0) {
          return 'Check answer ' + (odd + 1) + '. ' + (strayPercent(list[odd], mem.picks[odd]) ? NO_PERCENT : list[odd].nums
            ? 'It needs ' + list[odd].nums.length + ' numbers with commas between them, like 0.5, 2.'
            : 'It needs a number, like 0.5 or 3/4.');
        }
        if (part.build && mem.stamps.length < part.build.length) {
          return 'Fill all ' + part.build.length + ' boxes first.';
        }
        if (part.choice && mem.picks.choice === undefined) {
          return 'Choose what to do first.';
        }
        return '';
      }

      function spoken() {
        var words = ['Part ' + letter + '. ' + part.kind + '. ' + (part.say || plain(part.text))];
        (part.questions || []).forEach(function (q) {
          words.push(plain(q.q) + '. ' + (q.o || []).map(function (o) { return plain(o).replace(/\.$/, ''); }).join(', or ') + '.');
          if (mem.checked) {
            words.push('The answer is ' + plain(answerText(q)) + '. ' + plain(q.why));
          }
        });
        if (part.choice) {
          words.push(part.choice.q + ' ' + part.choice.options.map(function (o) { return o.text; }).join(', or ') + ', or my own idea.');
        }
        if (part.goals) {
          words.push('To get the marks. ' + part.goals.join('. ') + '.');
        }
        return words.join(' ').replace(/\?\./g, '?').replace(/\.\./g, '.');
      }

      box.append(el('div.tb-parthead', null, [
        el('h4', null, [el('span.tb-letter', null, [letter]), el('span', { 'aria-hidden': 'true' }, [part.icon + ' ']), part.kind]),
        el('span.tb-lo', null, (part.lo || []).map(function (x) { return el('span', null, [x]); })),
        el('span.tb-marks', null, [mem.checked ? score(part, mem) + ' / ' + part.marks : plural(part.marks)])
      ]));
      if (canListen) {
        box.append(listen(name, spoken));
      }

      var text = el('div.tb-text');
      text.innerHTML = part.text;
      box.append(part.pic
        ? el('div.tb-top', null, [el('img.tb-scene', { src: 'assets/art/tasks/' + part.pic + '.jpg', alt: '', width: 440, height: 440, loading: 'lazy' }), text])
        : text);

      if (part.goals) {
        box.append(el('div.tb-goals', null, [
          el('b', null, ['To get the marks']),
          el('ul', null, part.goals.map(function (g) { return el('li', null, [rich(g + ' (2)')]); }))
        ]));
      } else {
        var typed = (part.questions || []).some(isTyped);
        box.append(el('p.tb-tip', null, [(part.prove ? '2 marks for this answer.' : '2 marks for each answer.') + (typed ? ' If a number is wrong but your method is right, you can still get 1.' : '')]));
      }

      (part.questions || []).forEach(function (q, i) {
        var set = isTyped(q) ? typedQuestion(q, i) : el('fieldset.tb-q' + (part.compact ? '.is-compact' : ''), null, [
          el('legend', null, [q.icon ? el('span.tb-icon', { 'aria-hidden': 'true' }, [q.icon]) : null, rich(q.q)]),
          el('div.tb-opts', null, radios(options.id + id + '-' + i, q.o, mem.picks[i], mem.checked, pick(i)))
        ]);
        if (mem.checked) {
          var right = isRight(q, mem.picks[i]);
          set.append(verdict(right, (right ? '' : 'The answer is ' + answerText(q).replace(/\.$/, '') + '. ') + q.why));
          if (!right && isTyped(q)) {
            set.append(slipBox(i));
          }
        }
        box.append(set);
      });

      if (part.working) {
        box.append(el('label.tb-field', null, ['Working', area('working', 3)]));
      }

      if (part.build) {
        box.append(stampBuilder());
      }

      function typedQuestion(q, i) {
        var input = el('input.tb-line', {
          type: 'text', autocomplete: 'off', disabled: mem.checked, size: q.nums ? 22 : 12,
          placeholder: q.nums ? q.nums.map(function () { return '?'; }).join(', ') : 'Number',
          on: {
            input: function () {
              pick(i)(input.value);
            }
          }
        });
        input.value = mem.picks[i] || '';
        return el('div.tb-q', null, [el('label.tb-typed', null, [rich(q.q), input])]);
      }

      /* A wrong number can still earn 1 mark when the method was right. */
      function slipBox(i) {
        return el('label.tb-opt.tb-slip', null, [
          el('input', {
            type: 'checkbox', checked: Boolean(mem.slips[i]),
            on: {
              change: function (e) {
                mem.slips[i] = e.target.checked;
                save();
                showScore();
                refreshTotals();
              }
            }
          }),
          el('span', null, ['My method was right. Only the sums slipped. (1 mark)'])
        ]);
      }

      if (part.choice) {
        var c = part.choice;
        var labels = c.options.map(function (o) { return o.text; }).concat(['My own idea']);
        var ownBox = el('label.tb-field', { hidden: mem.picks.choice !== c.options.length }, ['My own idea is', area('own')]);
        box.append(el('fieldset.tb-q', null, [
          el('legend', null, [rich(c.q)]),
          el('div.tb-opts', null, radios(options.id + id + '-choice', labels, mem.picks.choice, mem.checked, function (i) {
            pick('choice')(i);
            ownBox.hidden = i !== c.options.length;
          })),
          ownBox,
          mem.checked && c.options[mem.picks.choice]
            ? verdict(c.options[mem.picks.choice].pts > 0, c.options[mem.picks.choice].why)
            : null
        ]));
      }

      function area(slot, rows, python) {
        var a = el('textarea.tb-area' + (python ? '.is-code' : ''), {
          rows: rows || 2,
          'data-python': python,
          spellcheck: python ? 'false' : null,
          on: {
            input: function () {
              mem.text[slot] = a.value;
              save();
            }
          }
        });
        a.value = mem.text[slot] || '';
        return a;
      }

      /* Code that can be written by hand: the rules on the screen, and a ruled sheet with indent guides in print. */
      if (part.paper) {
        box.append(el('div.tb-paper', null, [
          el('p', null, [el('b', null, ['Writing your code'])]),
          el('p', null, ['Write it on paper or type it here. Nobody runs it. The first line is given:']),
          el('pre.tb-code', { tabindex: '0' }, [part.paper.first]),
          el('ul', null, [
            'Write about 5 to 10 lines. Clear numbered steps can earn full marks too.',
            'Marks are for the logic. A small slip, such as a missing colon or bracket, loses no marks.',
            'Show which lines are inside a loop or an `if` by indenting them. If you print this section, the answer space has guide lines.'
          ].map(function (rule) { return el('li', null, [rich(rule)]); }))
        ]));
      }

      function ruledSheet() {
        var rows = [];
        for (var i = 0; i < part.paper.lines; i += 1) {
          rows.push(el('div.tb-rule', null, [el('i'), el('i'), el('i'), el('i')]));
        }
        return el('div.tb-sheet', { 'aria-hidden': 'true' }, [el('div.tb-given', null, [part.paper.first])].concat(rows));
      }

      var fields = el('div.tb-fields', null, (part.fields || []).map(function (f, i) {
        var field = typeof f === 'string' ? { label: f } : f;
        var wide = field.code || field.wide ? '.is-wide' : '';
        if (!field.code || !part.paper) {
          return el('label.tb-field' + wide, null, [rich(field.label), area(i, field.rows, field.code)]);
        }
        var answer = area(i, field.rows, field.code);
        var label = el('label.tb-field' + wide, null, [rich(field.label), answer, ruledSheet()]);
        var mark = function () { label.classList.toggle('is-blank', !answer.value.trim()); };
        answer.addEventListener('input', mark);
        mark();
        return label;
      }));
      if (part.prove) {
        box.append(el('div.tb-prove', null, [
          el('p', null, [el('b', null, ['Show why (2 marks)'])]),
          el('p', null, [rich(part.prove.text)]),
          el('p.tb-tip', null, [el('b', null, ['To get the marks: ']), rich(part.prove.goal + '.')])
        ]));
      }
      if (part.pad) {
        var pad = drawingPad(name, mem.ops, save);
        if (part.pad === 'open') {
          box.append(el('p.tb-say', null, ['🖍️ Draw it here or on paper']), pad, el('p.tb-say', null, ['✏️ Or write it']), fields);
        } else {
          pad.hidden = !mem.ops.length;
          var toggle = button('🖍️ Draw it instead', null, function () {
            pad.hidden = !pad.hidden;
            toggle.setAttribute('aria-expanded', String(!pad.hidden));
          }, 'button.tb-tool');
          toggle.setAttribute('aria-expanded', String(!pad.hidden));
          box.append(fields, toggle, pad);
        }
      } else if (part.fields) {
        box.append(fields);
      }
      if (part.criteria) {
        box.append(el('p.tb-tip', null, [say.open]));
      }

      function stampBuilder() {
        var b = part.build;
        var slots = el('ol.tb-stamps', { 'aria-label': 'Your pattern' });
        var status = el('p.tb-tip', { role: 'status' });
        function show() {
          slots.replaceChildren();
          for (var i = 0; i < b.length; i += 1) {
            slots.append(el('li', { 'aria-label': 'Box ' + (i + 1) + ', ' + (mem.stamps[i] === undefined ? 'empty' : b.stamps[mem.stamps[i]][1]) }, [
              mem.stamps[i] === undefined ? '' : b.stamps[mem.stamps[i]][0]
            ]));
          }
          status.textContent = mem.stamps.length + ' of ' + b.length + ' stamps used.';
        }
        show();
        var made = el('div.tb-build', null, [slots]);
        if (mem.checked) {
          judgeStamps(b, mem.stamps).forEach(function (r) { made.append(verdict(r.ok, r.text)); });
          return made;
        }
        made.append(el('div.tb-tools', { role: 'group', 'aria-label': 'Stamps' }, b.stamps.map(function (s, i) {
          return button(s[0], 'Add a ' + s[1], function () {
            if (mem.stamps.length < b.length) {
              mem.stamps.push(i);
              show();
              save();
            }
          }, 'button.tb-stamp');
        }).concat([
          button('↩ Take one off', null, function () {
            mem.stamps.pop();
            show();
            save();
          }, 'button.tb-tool')
        ])), status);
        return made;
      }

      var warn = el('p.tb-warn', { role: 'status' });
      if (!mem.checked) {
        box.append(el('div.tb-actions', null, [
          button('Check my answer', 'Check my answer for ' + name, function () {
            var gap = missing();
            if (gap) {
              warn.textContent = gap;
              return;
            }
            mem.checked = true;
            save();
            redraw('.tb-result');
          }),
          warn
        ]));
        return box;
      }

      var open = criteria(part, mem);
      var line = el('p.tb-score', { role: 'status' });
      var result = el('div.tb-result', { tabindex: '-1', role: 'group', 'aria-label': 'Result for ' + name });
      function showScore() {
        var got = split(part, mem);
        var n = got.page + got.self;
        var left = open.filter(function (c2) { return mem.levels[c2.key] === undefined; }).length;
        line.textContent = 'You have ' + n + ' out of ' + part.marks + (left ? say.left : '.')
          + (got.self ? ' That is ' + got.page + ' marked by the page and ' + got.self + ' ' + say.yours + '.' : '');
        box.querySelector('.tb-marks').textContent = n + ' / ' + part.marks;
      }
      if (open.length) {
        result.append(el('h5', null, [say.mark]));
        result.append(el('p.tb-tip', null, [say.how]));
        open.forEach(function (c2) {
          result.append(el('fieldset.tb-q.is-mark', null, [
            el('legend', null, [rich(c2.ask)]),
            el('div.tb-opts', null, radios(options.id + id + '-m-' + c2.key, c2.levels.map(function (d, i) {
              return el('span', null, [el('b', null, [i + ' · ' + say.levels[i] + '. ']), rich(d)]);
            }), mem.levels[c2.key], false, function (i) {
              mem.levels[c2.key] = i;
              save();
              showScore();
              refreshTotals();
            }))
          ]));
        });
        result.append(el('div.tb-examples', null, [
          el('b', null, ['Two answers that get full marks']),
          el('ul', null, part.examples.map(function (x) {
            return el('li', null, typeof x === 'string' ? [rich(x)] : [rich(x.note), el('pre.tb-code', { tabindex: '0' }, [x.code])]);
          })),
          el('p.tb-tip', null, ['Yours can be very different and still get full marks.'])
        ]));
      }
      result.append(line);
      box.append(result);
      showScore();
      return box;
    }

    function draw() {
      host.replaceChildren();
      totals = [];
      tasks.forEach(function (task, t) {
        var total = el('span.tb-total');
        var start = 'the start of task ' + (t + 1);
        totals.push(total);
        var intro = el('div.tb-text');
        intro.innerHTML = task.intro;
        var card = el('article.tb-task', null, [
          el('div.tb-head', null, [
            el('h3', null, [word + ' ' + (t + 1) + ' · ' + task.title]),
            total
          ]),
          el('div.tb-top.is-intro', null, [
            task.pic ? el('img.tb-scene', { src: 'assets/art/tasks/' + task.pic + '.jpg', alt: '', width: 440, height: 440, loading: 'lazy' }) : null,
            el('div', null, [
              listen(start, function () { return task.title + '. ' + (task.say || plain(task.intro)); }),
              intro
            ])
          ])
        ]);
        host.append(card);
        task.parts.forEach(function (part, p) { card.append(drawPart(task, t, part, p)); });
      });
      host.append(el('div.tb-final', null, [
        el('span', null, [set + ' score ', finalScore, finalSplit]),
        button('🖨 Print ' + set, null, function () {
          document.body.classList.add('tb-printing');
          window.print();
          document.body.classList.remove('tb-printing');
        })
      ]));
      refreshTotals();
    }

    draw();
    return {
      reset: function () {
        state = { parts: {} };
        try {
          sessionStorage.removeItem(key);
        } catch (e) {
          /* storage is off: there is nothing to remove */
        }
        draw();
      }
    };
  }

  window.ijTasks = {
    mount: mount,
    kit: { el: el, button: button, rich: rich, readNumber: readNumber, kindOf: kindOf, strayPercent: strayPercent, NO_PERCENT: NO_PERCENT, near: near, plural: plural, show: show }
  };
}());
