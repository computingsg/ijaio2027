/* Section A questions for Stages 2 to 5. Needs ij27-tasks.js.
   A question is one of three kinds:
     o + a     choose one option
     o + all   select all that apply, marked all or nothing
     num       type a number (tol = how far off is still right); with the unit %, 36, 36% and 0.36 are the same;
               with share, 0.21, 21/100 and 21% are the same; any other number may not have a % sign
   w[i] says what mistake leads to option i. slips = [[number, mistake], ...] does the same for typed numbers.
   Answers stay in this browser tab only.
   onScore(earned, max, next) runs after every answer; next is the first question with no answer yet, or -1. */
(function () {
  'use strict';

  var TAGS = {
    genai: ['Generative AI', '#4353B8', '#ECEFFD'],
    fp: ['First Principles', '#0A6B57', '#E0F4F0'],
    agent: ['AI Agent', '#805303', '#FDEBCB'],
    ethics: ['AI Ethics', '#A01A5D', '#FCE8F2'],
    code: ['Python', '#5429B8', '#EEE7FE'],
    test: ['Fair Testing', '#8A3A12', '#FBE9DF'],
    design: ['System Design', '#575C7B', '#F2EFEA']
  };

  function mount(host, list, options) {
    var kit = window.ijTasks.kit;
    var el = kit.el;
    var rich = kit.rich;
    var key = 'ij27-questions3-' + options.id; /* raise the 3 when the order of any options changes */
    var state = load();

    host.classList.add('tb', 'is-older', 'qa');
    host.style.setProperty('--deep', options.deep);
    host.style.setProperty('--line', options.line);

    function load() {
      try {
        return JSON.parse(sessionStorage.getItem(key)) || {};
      } catch (e) {
        return {};
      }
    }

    function save() {
      try {
        sessionStorage.setItem(key, JSON.stringify(state));
      } catch (e) {
        /* storage is off or full: the answers still work until the page closes */
      }
    }

    function matches(q, given, target, tol) {
      return kit.near(kit.readNumber(given, kit.kindOf(q)), target, tol);
    }

    function isRight(q, given) {
      if (q.num !== undefined) {
        return matches(q, given, q.num, q.tol);
      }
      if (q.all) {
        return given.slice().sort().join() === q.all.slice().sort().join();
      }
      return given === q.a;
    }

    function score() {
      var right = list.filter(function (q, i) {
        return state[i] !== undefined && isRight(q, state[i]);
      }).length;
      var next = list.findIndex(function (q, i) { return state[i] === undefined; });
      options.onScore(right * options.marks, list.length * options.marks, next);
    }

    function answer(i, given) {
      state[i] = given;
      save();
      var next = card(list[i], i);
      host.children[i].replaceWith(next);
      next.querySelector('.qa-why').focus();
      score();
    }

    function html(spec, text) {
      var node = el(spec);
      node.innerHTML = text;
      return node;
    }

    function mistakes(q, given) {
      if (q.num !== undefined) {
        var slip = (q.slips || []).find(function (s) {
          return matches(q, given, s[0], s[2] || q.tol);
        });
        return slip ? [slip[1]] : [];
      }
      if (q.all) {
        return q.o.map(function (o, j) {
          var missed = q.all.indexOf(j) >= 0;
          return missed === (given.indexOf(j) >= 0) ? '' : '**' + 'ABCD'[j] + (missed ? ' is right:** ' : ' is wrong:** ') + q.w[j];
        }).filter(Boolean);
      }
      return q.w && q.w[given] ? [q.w[given]] : [];
    }

    function optionRow(q, i, j, given, input) {
      var done = given !== undefined;
      var picked = done && (q.all ? given.indexOf(j) >= 0 : given === j);
      var right = q.all ? q.all.indexOf(j) >= 0 : q.a === j;
      var look = !done ? '' : (right ? '.is-right' : (picked ? '.is-wrong' : '.is-rest'));
      var inside = [
        el('span.qa-letter', null, ['ABCD'[j]]),
        el('span.qa-words', null, [rich(q.o[j])]),
        done && (right || picked) ? el('span.qa-mark', { role: 'img', 'aria-label': right ? 'right answer' : 'not right' }, [right ? '✓' : '✕']) : null
      ];
      if (q.all) {
        return el('label.qa-opt' + look, null, [input].concat(inside));
      }
      return el('button.qa-opt' + look, {
        type: 'button', disabled: done, on: { click: function () { answer(i, j); } }
      }, inside);
    }

    function card(q, i) {
      var given = state[i];
      var done = given !== undefined;
      var tag = TAGS[q.tag];
      var name = 'Question ' + (i + 1);
      var chip = el('span.qa-tag', null, [tag[0]]);
      chip.style.color = tag[1];
      chip.style.background = tag[2];
      var box = el('section.qa-card', { 'aria-label': name }, [
        el('div.qa-head', null, [
          el('b', null, ['Q' + (i + 1)]),
          chip,
          el('span.tb-lo', null, q.lo.map(function (x) { return el('span', null, [x.replace(/^S\d\.P/, '')]); })),
          el('span.qa-marks', null, [kit.plural(options.marks)])
        ]),
        html('div.tb-text', q.q)
      ]);
      var warn = el('p.tb-warn', { role: 'status' });

      if (q.num !== undefined) {
        var input = el('input.tb-line', {
          type: 'text', autocomplete: 'off', size: 12, placeholder: 'Number', disabled: done,
          'aria-label': 'Your answer to question ' + (i + 1),
          on: { keydown: function (e) { if (e.key === 'Enter') { check(); } } }
        });
        input.value = done ? given : '';
        var check = function () {
          if (!kit.readNumber(input.value, kit.kindOf(q)).length) {
            warn.textContent = kit.strayPercent(q, input.value) ? kit.NO_PERCENT : 'Type a number first, like 12, 0.5 or 3/4.';
            return;
          }
          answer(i, input.value);
        };
        box.append(el('div.qa-type', null, [input, q.unit ? el('span', null, [q.unit]) : null, done ? null : kit.button('Check', 'Check question ' + (i + 1), check), warn]));
      } else if (q.all) {
        var ticks = q.o.map(function (o, j) {
          return el('input', { type: 'checkbox', disabled: done, checked: done && given.indexOf(j) >= 0 });
        });
        box.append(el('p.tb-tip', null, ['Select all that apply. There may be only one. You get the marks when every choice is right.']));
        box.append(el('div.qa-opts', { role: 'group', 'aria-label': 'Choices for question ' + (i + 1) }, q.o.map(function (o, j) {
          return optionRow(q, i, j, given, ticks[j]);
        })));
        if (!done) {
          box.append(el('div.qa-type', null, [kit.button('Check', 'Check question ' + (i + 1), function () {
            var picks = ticks.map(function (t, j) { return t.checked ? j : -1; }).filter(function (j) { return j >= 0; });
            if (!picks.length) {
              warn.textContent = 'Select at least one first.';
              return;
            }
            answer(i, picks);
          }), warn]));
        }
      } else {
        box.append(el('div.qa-opts', { role: 'group', 'aria-label': 'Choices for question ' + (i + 1) }, q.o.map(function (o, j) {
          return optionRow(q, i, j, given);
        })));
      }

      if (done) {
        var ok = isRight(q, given);
        var why = el('div.qa-why' + (ok ? '.is-yes' : '.is-no'), { tabindex: '-1', role: 'group', 'aria-label': 'Result for question ' + (i + 1) }, [
          el('p', null, [el('b', null, [ok ? '✓ Right. ' : '✗ Not this time. ' + (q.num !== undefined ? 'The answer is ' + (q.show || q.num) + (q.unit ? ' ' + q.unit : '') + '.' : '')])])
        ]);
        if (!ok) {
          mistakes(q, given).forEach(function (m) { why.append(el('p', null, [rich(m)])); });
        }
        why.append(html('p', '<b>Why:</b> ' + q.e));
        box.append(why);
      }
      return box;
    }

    function draw() {
      host.replaceChildren();
      list.forEach(function (q, i) { host.append(card(q, i)); });
      score();
    }

    draw();
    return {
      show: function (i) { kit.show(host.children[i]); },
      reset: function () {
        state = {};
        save();
        draw();
      }
    };
  }

  /* the name and colours of each kind of question in a list, in the order above */
  function tagsIn(list) {
    return Object.keys(TAGS).filter(function (k) {
      return list.some(function (q) { return q.tag === k; });
    }).map(function (k) { return TAGS[k]; });
  }

  window.ijMcq = { mount: mount, tagsIn: tagsIn };
}());
