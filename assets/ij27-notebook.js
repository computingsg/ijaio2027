/* Runs the Python cells of the three notebook pages in the browser, with Pyodide.
   data-needs="1 7"   on a cell: the earlier cells whose names it uses. They run first if they haven't run yet.
   data-core          on a cell: part of "Run core".
   details.printed    what the cell prints as written. It shows only if Python can't load. */
(function () {
  'use strict';

  var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  var READY = 'Kernel: ready (Python 3.12)';
  var OFFLINE = 'Python could not load. Your network may block it, or you may be offline. Predict what this cell prints, then open “What this cell prints” to check.';
  var LOADING = 'The Python kernel is still loading. Give it a few seconds, then try again.';
  var NO_NUMPY = 'NumPy could not load, so this cell can’t run. The cells in plain Python still work.';
  var USES_NUMPY = /^\s*(import|from)\s+numpy\b/m;

  var pyodide = null;
  var state = 'loading';
  var count = 0;
  var chip = document.getElementById('kchip');
  var message = document.getElementById('kmsg');
  var cells = Array.from(document.querySelectorAll('.cell'));
  var runButtons = {
    runall: cells,
    runcore: cells.filter(function (cell) { return cell.hasAttribute('data-core'); })
  };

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

  var loader = document.createElement('script');
  loader.src = PYODIDE + 'pyodide.js';
  loader.onload = function () {
    loadPyodide({ indexURL: PYODIDE }).then(function (py) {
      pyodide = py;
      pyodide.runPython(RUNNER);
      setState('ready', READY);
    }).catch(goOffline);
  };
  loader.onerror = goOffline;
  document.head.appendChild(loader);

  /* Only the optional cells use NumPy, so it loads when one of them first runs. */
  function loadNumpy() {
    if (pyodide.loadedPackages.numpy) {
      return Promise.resolve(true);
    }
    message.textContent = 'Kernel: loading NumPy…';
    return pyodide.loadPackage('numpy').then(function () {
      return Boolean(pyodide.loadedPackages.numpy);
    }, function () {
      return false;
    });
  }

  /* ---------- Python side: one shared memory for all cells, the printed text, and the last value ---------- */
  var RUNNER = [
    'import sys, ast, io, json',
    '__nb_ns__ = {"__name__": "__main__"}',
    'def __run_cell__(code):',
    '    buf = io.StringIO()',
    '    old_out, old_err = sys.stdout, sys.stderr',
    '    sys.stdout = sys.stderr = buf',
    '    ok, result = True, None',
    '    try:',
    '        tree = ast.parse(code)',
    '        last = None',
    '        if tree.body and isinstance(tree.body[-1], ast.Expr):',
    '            last = ast.Expression(tree.body[-1].value)',
    '            tree.body = tree.body[:-1]',
    '        exec(compile(tree, "<cell>", "exec"), __nb_ns__)',
    '        if last is not None:',
    '            val = eval(compile(last, "<cell>", "eval"), __nb_ns__)',
    '            if val is not None:',
    '                result = repr(val)',
    '    except SyntaxError as e:',
    '        ok = False',
    '        result = "SyntaxError: %s (line %s)" % (e.msg, e.lineno)',
    '    except BaseException as e:',
    '        ok = False',
    '        where = ""',
    '        tb = e.__traceback__',
    '        while tb is not None:',
    '            if tb.tb_frame.f_code.co_filename == "<cell>":',
    '                where = " (line %d)" % tb.tb_lineno',
    '            tb = tb.tb_next',
    '        result = type(e).__name__ + ": " + str(e) + where',
    '    finally:',
    '        sys.stdout, sys.stderr = old_out, old_err',
    '    return json.dumps({"ok": ok, "out": buf.getvalue(), "result": result})'
  ].join('\n');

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

  /* the earlier cells that a cell needs and that haven't run yet, first one first */
  function waitingFor(cell) {
    return (cell.dataset.needs || '').split(' ').filter(Boolean).map(function (n) {
      return cells[n - 1];
    }).filter(function (other) {
      return !other.done;
    });
  }

  function execute(cell, note) {
    var code = cell.querySelector('textarea.code').value;
    var label = cell.querySelector('.cno');
    label.textContent = 'In [*]';
    return (USES_NUMPY.test(code) ? loadNumpy() : Promise.resolve(true)).then(function (loaded) {
      if (!loaded) {
        label.textContent = 'In [ ]';
        show(cell, [['sys', NO_NUMPY]]);
        return false;
      }
      message.textContent = 'Kernel: running…';
      /* a short wait lets the page show "running" before Python takes over */
      return new Promise(function (resolve) { setTimeout(resolve, 30); }).then(function () {
        var data;
        try {
          pyodide.globals.set('__cell_code__', code);
          data = JSON.parse(pyodide.runPython('__run_cell__(__cell_code__)'));
        } catch (e) {
          data = { ok: false, out: '', result: 'Kernel error: ' + (e && e.message ? e.message.split('\n')[0] : e) };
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
        show(cell, parts);
        cell.done = data.ok;
        return data.ok;
      });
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
    setState('running', 'Kernel: running…');
    list.reduce(function (chain, cell) {
      return chain.then(function () { return runOne(cell); });
    }, Promise.resolve()).then(function () {
      setState('ready', READY);
    });
  }

  cells.forEach(function (cell) {
    var box = cell.querySelector('textarea.code');
    box.addEventListener('input', function () { fit(box); });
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
}());
