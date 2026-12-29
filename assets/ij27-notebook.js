/* Runs the Python cells of the three notebook pages in the browser. Python itself (Pyodide) runs in
   ij27-notebook-worker.js, so Stop can end a cell that never finishes.
   data-needs="1 7"   on a cell: the earlier cells whose names it uses. They run first if they haven't run yet.
   data-core          on a cell: part of "Run core".
   details.printed    what the cell prints as written. It shows only if Python can't load. */
(function () {
  'use strict';

  var WORKER = 'assets/ij27-notebook-worker.js?v=1';
  var READY = 'Kernel: ready (Python 3.12)';
  var OFFLINE = 'Python could not load. Your network may block it, or you may be offline. Predict what this cell prints, then open “What this cell prints” to check.';
  var LOADING = 'The Python kernel is still loading. Give it a few seconds, then try again.';
  var STOPPED = 'Stopped. Python has restarted with an empty memory. When you run a cell, the earlier cells it uses will run again first.';
  var USES_NUMPY = /^\s*(import|from)\s+numpy\b/m;

  var worker = null;
  var job = null;
  var jobs = 0;
  var stopped = false;
  var state = 'loading';
  var count = 0;
  var chip = document.getElementById('kchip');
  var message = document.getElementById('kmsg');
  var cells = Array.from(document.querySelectorAll('.cell'));
  var runButtons = {
    runall: cells,
    runcore: cells.filter(function (cell) { return cell.hasAttribute('data-core'); })
  };

  var stopButton = document.createElement('button');
  stopButton.type = 'button';
  stopButton.className = 'runall';
  stopButton.id = 'stoprun';
  stopButton.textContent = '■ Stop';
  stopButton.title = 'Stop the running cell and restart Python';
  stopButton.style.background = '#B3263B';
  stopButton.disabled = true;
  document.getElementById('runall').after(stopButton);

  function setState(next, text) {
    state = next;
    chip.className = 'kchip ' + next;
    message.textContent = text;
    Object.keys(runButtons).forEach(function (id) {
      var button = document.getElementById(id);
      if (button) {
        button.disabled = next !== 'ready';
      }
    });
    stopButton.disabled = next !== 'running';
  }

  /* ---------- start Python; without it, the page still works as a worked example ---------- */
  function goOffline() {
    setState('offline', 'Kernel: offline');
    /* the answers add height, so keep the section being read where it is */
    var inView = Array.prototype.find.call(document.querySelectorAll('.nb-sec'), function (section) {
      return section.getBoundingClientRect().bottom > 160;
    });
    var before = inView.getBoundingClientRect().top;
    document.documentElement.style.overflowAnchor = 'none';
    document.querySelectorAll('.printed').forEach(function (box) { box.hidden = false; });
    window.scrollBy({ top: inView.getBoundingClientRect().top - before, behavior: 'instant' });
    document.documentElement.style.overflowAnchor = '';
  }

  function startPython() {
    try {
      worker = new Worker(WORKER);
    } catch (e) {
      goOffline();
      return;
    }
    worker.onmessage = function (event) {
      var msg = event.data;
      if (msg.type === 'ready') {
        setState('ready', READY);
      } else if (msg.type === 'offline') {
        goOffline();
      } else if (msg.type === 'loading-numpy') {
        message.textContent = 'Kernel: loading NumPy…';
      } else if (msg.type === 'running') {
        message.textContent = 'Kernel: running…';
      } else if (job && msg.id === job.id) {
        var finish = job.finish;
        job = null;
        finish(msg.data);
      }
    };
    worker.onerror = function () {
      if (state === 'loading') {
        goOffline();
      }
    };
  }

  function ask(code) {
    return new Promise(function (resolve) {
      jobs += 1;
      job = { id: jobs, finish: resolve };
      worker.postMessage({ id: jobs, code: code, numpy: USES_NUMPY.test(code) });
    });
  }

  /* Python can't be interrupted part-way, so Stop ends it and starts a fresh one. */
  stopButton.addEventListener('click', function () {
    if (state !== 'running') {
      return;
    }
    worker.terminate();
    stopped = true;
    cells.forEach(function (cell) { cell.done = false; });
    var finish = job && job.finish;
    job = null;
    setState('loading', 'Kernel: restarting Python…');
    startPython();
    if (finish) {
      finish(null);
    }
  });

  /* ---------- the box under each cell ---------- */
  function show(cell, parts) {
    var out = cell.querySelector('pre.out');
    out.hidden = false;
    out.replaceChildren();
    parts.forEach(function (part) {
      var span = document.createElement('span');
      span.className = part[0];
      span.textContent = part[1];
      out.append(span);
    });
  }

  function fit(box) {
    box.style.height = 'auto';
    box.style.height = (box.scrollHeight + 2) + 'px';
  }

  /* ---------- running ---------- */
  function numberOf(cell) {
    return cells.indexOf(cell) + 1;
  }

  function codeOf(cell) {
    return cell.querySelector('textarea.code').value;
  }

  function needsOf(cell) {
    return (cell.dataset.needs || '').split(' ').filter(Boolean).map(function (n) { return cells[n - 1]; });
  }

  /* the code behind a result: the cell's own, and that of every earlier cell it uses */
  function recipe(cell) {
    return JSON.stringify([codeOf(cell)].concat(needsOf(cell).map(codeOf)));
  }

  /* A result is out of date once that code has changed. Undoing the change makes it current again. */
  function markOld() {
    cells.forEach(function (cell) {
      var old = Boolean(cell.recipe) && cell.recipe !== recipe(cell);
      var text = '';
      if (old) {
        var own = JSON.parse(cell.recipe);
        var changed = needsOf(cell).filter(function (other, i) { return own[i + 1] !== codeOf(other); }).map(numberOf);
        text = '⚠ Out of date. ' + (own[0] !== codeOf(cell) ? 'You changed this cell after it ran.'
          : 'You changed cell ' + changed.join(' and cell ') + ', which this cell uses.') + ' Run it again to update the result.';
      }
      if (cell.oldNote.textContent !== text) {
        cell.oldNote.textContent = text;
        cell.oldNote.hidden = !old;
        cell.querySelector('pre.out').style.opacity = old ? '.6' : '';
      }
    });
  }

  /* the earlier cells that a cell needs and that haven't run yet, or have changed since, first one first */
  function waitingFor(cell) {
    return needsOf(cell).filter(function (other) {
      return !other.done || other.recipe !== recipe(other);
    });
  }

  function execute(cell, note) {
    var made = recipe(cell);
    var label = cell.querySelector('.cno');
    var before = label.textContent;
    label.textContent = 'In [*]';
    return ask(codeOf(cell)).then(function (data) {
      if (!data || data.skipped) {
        label.textContent = data ? 'In [ ]' : before;
        cell.recipe = null;
        cell.done = false;
        show(cell, [['sys', data ? data.skipped : STOPPED]]);
        markOld();
        return false;
      }
      count += 1;
      label.textContent = 'In [' + count + ']';
      var parts = note ? [['sys', note + '\n']] : [];
      if (data.out) {
        parts.push(['', data.out]);
      }
      if (data.result !== null) {
        parts.push([data.ok ? 'res' : 'err', data.result + '\n']);
      }
      if (!data.out && data.result === null) {
        parts.push(['sys', '(ran fine, nothing to print)']);
      }
      cell.recipe = made;
      cell.done = data.ok;
      show(cell, parts);
      markOld();
      return data.ok;
    });
  }

  function runOne(cell) {
    var first = waitingFor(cell);
    var note = first.length ? '(Ran cell ' + first.map(numberOf).join(' and cell ') + ' first, because this cell uses it.)' : '';
    var chain = Promise.resolve(null);
    first.forEach(function (other) {
      chain = chain.then(function (broken) {
        return broken || execute(other).then(function (ok) { return ok ? null : other; });
      });
    });
    return chain.then(function (broken) {
      if (stopped) {
        return null;
      }
      if (broken) {
        show(cell, [['sys', 'This cell uses cell ' + numberOf(broken) + ', which could not run. Look at cell ' + numberOf(broken) + ' first.']]);
        return null;
      }
      return execute(cell, note);
    });
  }

  function run(list) {
    if (state === 'offline' || state === 'loading') {
      list.forEach(function (cell) { show(cell, [['sys', state === 'offline' ? OFFLINE : LOADING]]); });
      return;
    }
    if (state === 'running') {
      return;
    }
    stopped = false;
    setState('running', 'Kernel: running…');
    list.reduce(function (chain, cell) {
      return chain.then(function () { return stopped ? null : runOne(cell); });
    }, Promise.resolve()).then(function () {
      if (!stopped) {
        setState('ready', READY);
      }
    });
  }

  cells.forEach(function (cell) {
    var box = cell.querySelector('textarea.code');
    cell.oldNote = document.createElement('p');
    cell.oldNote.setAttribute('role', 'status');
    cell.oldNote.hidden = true;
    cell.oldNote.style.cssText = 'margin:0;padding:8px 16px;background:#FFF1C9;color:#5A3B00;font-size:13px;font-weight:600';
    cell.querySelector('pre.out').before(cell.oldNote);
    box.addEventListener('input', function () {
      fit(box);
      markOld();
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.shiftKey) {
        e.preventDefault();
        run([cell]);
      }
    });
    var runner = cell.querySelector('.runbtn');
    runner.addEventListener('click', function () { run([cell]); });
    /* Tab moves to the next control, as on any page, so indenting has its own button */
    var indent = document.createElement('button');
    indent.type = 'button';
    indent.textContent = '⇥ Indent';
    indent.title = 'Add four spaces to the start of the line, or of every selected line';
    indent.style.cssText = 'font:700 12px "JetBrains Mono",monospace;padding:6px 12px;border-radius:8px;background:transparent;color:#E4E8F5;border:1px solid #8D94B5;cursor:pointer;white-space:nowrap';
    indent.addEventListener('click', function () {
      var start = box.selectionStart;
      var end = box.selectionEnd;
      var from = box.value.lastIndexOf('\n', start - 1) + 1;
      var lines = box.value.slice(from, end).replace(/^/gm, '    ');
      var added = from + lines.length - end;
      box.value = box.value.slice(0, from) + lines + box.value.slice(end);
      box.focus();
      box.setSelectionRange(start + 4, end + added);
      box.dispatchEvent(new Event('input'));
    });
    runner.before(indent);
    runner.style.whiteSpace = 'nowrap';
    runner.parentNode.style.flexWrap = 'wrap';
    fit(box);
  });
  window.addEventListener('load', function () {
    cells.forEach(function (cell) { fit(cell.querySelector('textarea.code')); });
  });

  Object.keys(runButtons).forEach(function (id) {
    var button = document.getElementById(id);
    if (button) {
      button.addEventListener('click', function () { run(runButtons[id]); });
    }
  });

  startPython();
}());
