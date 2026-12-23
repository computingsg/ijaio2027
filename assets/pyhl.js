/* IJAIO 2027 · Python syntax highlighting.
   - Editable cells (textarea.code, textarea.pycode): a highlighted layer sits behind a
     transparent textarea, so editing, running and copying work exactly as before.
   - Read-only Python blocks (<pre> with plain text): coloured in place.
   No dependencies, works offline. */
(function () {
  'use strict';
  var KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
  var CONST = new Set(['True', 'False', 'None']);
  var BUILTIN = new Set('abs all any ascii bin bool bytearray bytes callable chr classmethod compile complex delattr dict dir divmod enumerate eval exec filter float format frozenset getattr globals hasattr hash help hex id input int isinstance issubclass iter len list locals map max memoryview min next object oct open ord pow print property range repr reversed round set setattr slice sorted staticmethod str sum super tuple type vars zip Exception ValueError TypeError KeyError IndexError ZeroDivisionError'.split(' '));
  var SELF = new Set(['self', 'cls']);
  var TOKEN = /(#[^\n]*)|((?:\b[rRbBuUfF]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)))|((?:\b[rRbBuUfF]{1,2})?(?:"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(^[ \t]*@[\w.]+)|(\b(?:0[xXbBoO][0-9a-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?j?|\.\d+(?:[eE][+-]?\d+)?)\b)|([A-Za-z_]\w*)|([^\sA-Za-z_0-9#'"]+)/gm;

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function highlight(src) {
    var out = '', last = 0, m, prevWord = '';
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src))) {
      if (m.index > last) out += esc(src.slice(last, m.index));
      var t = m[0], cls = '';
      if (m[1]) cls = 'c';
      else if (m[2] || m[3]) cls = 's';
      else if (m[4]) cls = 'd';
      else if (m[5]) cls = 'n';
      else if (m[6]) {
        if (CONST.has(t)) cls = 'k2';
        else if (KW.has(t)) cls = 'k';
        else if (prevWord === 'def' || prevWord === 'class') cls = 'f';
        else if (SELF.has(t)) cls = 'v';
        else if (BUILTIN.has(t)) cls = 'b';
        else if (/^\s*\(/.test(src.slice(TOKEN.lastIndex, TOKEN.lastIndex + 3))) cls = 'fc';
      } else if (m[7]) cls = 'o';
      out += cls ? '<span class="pyh-' + cls + '">' + esc(t) + '</span>' : esc(t);
      if (m[6]) prevWord = t; else if (!/^\s+$/.test(t)) prevWord = '';
      last = TOKEN.lastIndex;
      if (m[0] === '') TOKEN.lastIndex++;
    }
    if (last < src.length) out += esc(src.slice(last));
    return out;
  }

  function isLight(el) {
    var n = el;
    while (n && n.nodeType === 1) {
      var bg = getComputedStyle(n).backgroundColor, m = bg.match(/rgba?\(([^)]+)\)/);
      if (m) {
        var p = m[1].split(',').map(parseFloat);
        if (p.length < 4 || p[3] > 0.5) return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) > 150;
      }
      n = n.parentElement;
    }
    return true;
  }

  var css = '' +
    '.pyh-wrap{position:relative}' +
    '.pyh-wrap>.pyh-layer{position:absolute;inset:0;margin:0;overflow:hidden;pointer-events:none;white-space:pre-wrap;overflow-wrap:break-word;word-break:normal;box-sizing:border-box;border:0;border-radius:0}' +
    '.pyh-wrap>textarea{position:relative;z-index:1;background:transparent!important;color:transparent!important;-webkit-text-fill-color:transparent}' +
    '.pyh-wrap>textarea::selection{background:rgba(140,160,255,.35);-webkit-text-fill-color:transparent}' +
    '.pyh-dark .pyh-c{color:#7F88AD;font-style:italic}.pyh-dark .pyh-s{color:#B5E890}.pyh-dark .pyh-k{color:#C99BFF;font-weight:600}' +
    '.pyh-dark .pyh-k2{color:#FF9E7A}.pyh-dark .pyh-n{color:#FFB86B}.pyh-dark .pyh-f{color:#FFD479;font-weight:600}' +
    '.pyh-dark .pyh-fc{color:#7FC8FF}.pyh-dark .pyh-b{color:#5FD7D0}.pyh-dark .pyh-d{color:#FF8FC8}.pyh-dark .pyh-v{color:#FF9EB0;font-style:italic}' +
    '.pyh-dark .pyh-o{color:#9AD7FF}' +
    '.pyh-light .pyh-c{color:#8A8FA8;font-style:italic}.pyh-light .pyh-s{color:#2E7D32}.pyh-light .pyh-k{color:#7C3AED;font-weight:600}' +
    '.pyh-light .pyh-k2{color:#C2410C}.pyh-light .pyh-n{color:#B45309}.pyh-light .pyh-f{color:#1D4ED8;font-weight:600}' +
    '.pyh-light .pyh-fc{color:#2563EB}.pyh-light .pyh-b{color:#0E7490}.pyh-light .pyh-d{color:#BE185D}.pyh-light .pyh-v{color:#BE123C;font-style:italic}' +
    '.pyh-light .pyh-o{color:#475569}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var desc = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');

  function enhanceTextarea(ta) {
    if (ta._pyh) return; ta._pyh = true;
    var cs = getComputedStyle(ta);
    var wrap = document.createElement('div');
    wrap.className = 'pyh-wrap ' + (isLight(ta) ? 'pyh-light' : 'pyh-dark');
    wrap.style.background = cs.backgroundColor;
    var layer = document.createElement('pre');
    layer.className = 'pyh-layer'; layer.setAttribute('aria-hidden', 'true');
    ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'tabSize', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'textIndent', 'color'].forEach(function (p) { layer.style[p] = cs[p]; });
    ta.parentNode.insertBefore(wrap, ta);
    wrap.appendChild(layer); wrap.appendChild(ta);
    var basePadR = parseFloat(cs.paddingRight) || 0;
    function render() {
      layer.innerHTML = highlight(desc.get.call(ta)) + '\n ';
      var sb = ta.offsetWidth - ta.clientWidth - (parseFloat(cs.borderLeftWidth) || 0) - (parseFloat(cs.borderRightWidth) || 0);
      layer.style.paddingRight = (basePadR + Math.max(0, sb)) + 'px';
      layer.scrollTop = ta.scrollTop; layer.scrollLeft = ta.scrollLeft;
    }
    Object.defineProperty(ta, 'value', { configurable: true, get: function () { return desc.get.call(ta); }, set: function (v) { desc.set.call(ta, v); render(); } });
    ta.addEventListener('input', render);
    ta.addEventListener('scroll', function () { layer.scrollTop = ta.scrollTop; layer.scrollLeft = ta.scrollLeft; });
    if (window.ResizeObserver) new ResizeObserver(render).observe(ta);
    render();
  }

  var PYLIKE = /(^|\n)\s*(def |class |import |from \S+ import|for .+ in |if .+:|while .+:|return\b|print\()|\w+\s*=\s*\S/;
  function enhancePre(pre) {
    if (pre.matches('.out,.pyout,.pyh-layer,[data-nohl]') || pre.closest('.pyh-wrap')) return;
    var host = pre.firstElementChild && pre.children.length === 1 && pre.firstElementChild.tagName === 'CODE' ? pre.firstElementChild : pre;
    if (host.querySelector('[class^="pyh-"]')) return;   // done
    if (host.children.length) {                          // page's own markup: only redo light comment-only markup
      var kids = [].slice.call(host.children), cls = new Set();
      if (!kids.every(function (k) { cls.add(k.className); return k.tagName === 'SPAN'; }) || cls.size > 1) return;
    }
    var txt = host.textContent;
    if (!txt.trim() || !PYLIKE.test(txt)) return;
    host.innerHTML = highlight(txt);
    pre.classList.add(isLight(pre) ? 'pyh-light' : 'pyh-dark');
  }

  function scan(root) {
    (root.querySelectorAll ? root : document).querySelectorAll('textarea.code, textarea.pycode, textarea[data-python]').forEach(enhanceTextarea);
    (root.querySelectorAll ? root : document).querySelectorAll('pre').forEach(enhancePre);
  }
  function start() {
    scan(document);
    var pending = false;
    new MutationObserver(function () {
      if (pending) return; pending = true;
      requestAnimationFrame(function () { pending = false; scan(document); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.IJAIOpyhl = highlight;
})();
