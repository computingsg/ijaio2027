/* Runs the notebooks' Python away from the page, so the page stays usable and Stop can end a cell that never finishes.
   In:  { id, code, numpy }     Out: { type: 'ready' | 'offline' | 'loading-numpy' | 'running' | 'result', id, data } */
'use strict';

var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
var NO_NUMPY = 'NumPy could not load, so this cell can’t run. The cells in plain Python still work.';
var pyodide = null;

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

/* Only the optional cells use NumPy, so it loads when one of them first runs. */
function loadNumpy() {
  if (pyodide.loadedPackages.numpy) {
    return Promise.resolve(true);
  }
  self.postMessage({ type: 'loading-numpy' });
  return pyodide.loadPackage('numpy').then(function () {
    return Boolean(pyodide.loadedPackages.numpy);
  }, function () {
    return false;
  });
}

function runCell(code) {
  try {
    pyodide.globals.set('__cell_code__', code);
    return JSON.parse(pyodide.runPython('__run_cell__(__cell_code__)'));
  } catch (e) {
    return { ok: false, out: '', result: 'Kernel error: ' + (e && e.message ? e.message.split('\n')[0] : e) };
  }
}

self.onmessage = function (event) {
  var job = event.data;
  (job.numpy ? loadNumpy() : Promise.resolve(true)).then(function (loaded) {
    if (!loaded) {
      self.postMessage({ type: 'result', id: job.id, data: { ok: false, skipped: NO_NUMPY } });
      return;
    }
    self.postMessage({ type: 'running' });
    self.postMessage({ type: 'result', id: job.id, data: runCell(job.code) });
  });
};

try {
  importScripts(PYODIDE + 'pyodide.js');
  loadPyodide({ indexURL: PYODIDE }).then(function (py) {
    pyodide = py;
    pyodide.runPython(RUNNER);
    self.postMessage({ type: 'ready' });
  }).catch(function () {
    self.postMessage({ type: 'offline' });
  });
} catch (e) {
  self.postMessage({ type: 'offline' });
}
