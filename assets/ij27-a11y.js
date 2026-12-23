/* Makes clickable cards, tiles and picture shapes work from a keyboard.
   Anything with an onclick that is not already a button, link or form field
   becomes focusable and responds to Enter and Space. */
(function () {
  var NATIVE = /^(a|button|input|select|textarea|label|summary|option)$/i;
  var EXTRA = '[data-tap], .pix .cell, .ex, .cand, .zone';

  function prepare(el) {
    if (NATIVE.test(el.tagName) || el.classList.contains('overlay') || el.hasAttribute('data-kbd')) {
      return;
    }
    el.setAttribute('data-kbd', '1');
    if (!el.hasAttribute('role')) {
      el.setAttribute('role', 'button');
    }
    if (!el.hasAttribute('tabindex')) {
      el.setAttribute('tabindex', '0');
    }
  }

  function scan(root) {
    if (root.nodeType !== 1) {
      return;
    }
    if (root.matches('[onclick],' + EXTRA)) {
      prepare(root);
    }
    root.querySelectorAll('[onclick],' + EXTRA).forEach(prepare);
  }

  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && el.hasAttribute && el.hasAttribute('data-kbd')) {
      e.preventDefault();
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });

  function start() {
    /* answers and hints are announced by screen readers when they change */
    document.querySelectorAll('.fb, .verdict').forEach(function (el) {
      if (!el.hasAttribute('role')) {
        el.setAttribute('role', 'status');
      }
    });
    scan(document.body);
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        m.addedNodes.forEach(scan);
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.body) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start);
  }
})();
