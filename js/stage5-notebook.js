(function(){
  'use strict';
  var pyodide = null, state = 'loading', execCount = 0, busy = false;
  var kchip = document.getElementById('kchip');
  var kmsg  = document.getElementById('kmsg');
  var runallBtn = document.getElementById('runall');
  var OFFLINE_MSG = 'Python could not load (are you offline?). The cells above still read as a worked example. Reconnect and reload this page to run them for real.';

  function setState(s, msg){
    state = s;
    kchip.className = 'kchip ' + s;
    kmsg.textContent = msg;
    runallBtn.disabled = (s !== 'ready');
  }

  /* ---------- kernel boot with graceful offline fallback ---------- */
  var loader = document.createElement('script');
  loader.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
  loader.onload = function(){
    loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' }).then(function(py){
      pyodide = py;
      kmsg.textContent = 'Kernel: loading numpy…';
      return py.loadPackage('numpy').then(function(){
        pyodide.runPython(RUNNER_SRC);
        setState('ready', 'Kernel: ready (Python 3.12 + numpy)');
      });
    }).catch(function(){ setState('offline', 'Kernel: offline'); });
  };
  loader.onerror = function(){ setState('offline', 'Kernel: offline'); };
  document.head.appendChild(loader);

  /* ---------- Python-side cell runner: shared namespace, stdout capture, last-expression repr ---------- */
  var RUNNER_SRC = [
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

  /* ---------- cell UI wiring ---------- */
  var cells = Array.prototype.slice.call(document.querySelectorAll('.cell'));

  function fit(ta){ ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 2) + 'px'; }

  function render(cell, data){
    var out = cell.querySelector('pre.out');
    out.hidden = false;
    out.textContent = '';
    if (data.out) out.appendChild(document.createTextNode(data.out));
    if (data.result !== null && data.result !== undefined){
      var span = document.createElement('span');
      span.className = data.ok ? 'res' : 'err';
      span.textContent = data.result + '\n';
      out.appendChild(span);
    }
    if (!data.out && (data.result === null || data.result === undefined)){
      var s = document.createElement('span');
      s.className = 'sys';
      s.textContent = '(ran fine, nothing to print)';
      out.appendChild(s);
    }
  }

  function sysMsg(cell, text){
    var out = cell.querySelector('pre.out');
    out.hidden = false;
    out.innerHTML = '';
    var s = document.createElement('span');
    s.className = 'sys';
    s.textContent = text;
    out.appendChild(s);
  }

  function runCell(cell){
    if (state === 'offline'){ sysMsg(cell, OFFLINE_MSG); return Promise.resolve(); }
    if (state === 'loading'){ sysMsg(cell, 'The Python kernel is still loading. Give it a few seconds, then try again.'); return Promise.resolve(); }
    if (busy) return Promise.resolve();
    busy = true;
    setState('running', 'Kernel: running…');
    kchip.className = 'kchip running';
    var cno = cell.querySelector('.cno');
    cno.textContent = 'In [*]';
    return new Promise(function(resolve){
      setTimeout(function(){
        var code = cell.querySelector('textarea.code').value;
        var data;
        try {
          pyodide.globals.set('__cell_code__', code);
          data = JSON.parse(pyodide.runPython('__run_cell__(__cell_code__)'));
        } catch (e) {
          data = { ok: false, out: '', result: 'Kernel error: ' + (e && e.message ? e.message.split('\n')[0] : e) };
        }
        execCount += 1;
        cno.textContent = 'In [' + execCount + ']';
        render(cell, data);
        busy = false;
        setState('ready', 'Kernel: ready (Python 3.12 + numpy)');
        resolve();
      }, 30);
    });
  }

  cells.forEach(function(cell){
    var ta = cell.querySelector('textarea.code');
    fit(ta);
    ta.addEventListener('input', function(){ fit(ta); });
    ta.addEventListener('keydown', function(e){
      if (e.key === 'Enter' && e.shiftKey){ e.preventDefault(); runCell(cell); }
      else if (e.key === 'Tab'){
        e.preventDefault();
        var s = ta.selectionStart, t = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(t);
        ta.selectionStart = ta.selectionEnd = s + 4;
        fit(ta);
      }
    });
    cell.querySelector('.runbtn').addEventListener('click', function(){ runCell(cell); });
  });

  window.addEventListener('load', function(){ cells.forEach(function(c){ fit(c.querySelector('textarea.code')); }); });

  runallBtn.addEventListener('click', function(){
    var chain = Promise.resolve();
    cells.forEach(function(cell){
      chain = chain.then(function(){ return runCell(cell); });
    });
  });
})();
