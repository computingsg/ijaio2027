/* Read-aloud for Stage 1. Adds a "Listen" button to every activity and, once a
   child has used one, reads feedback aloud too. Uses the voices built into the
   browser: no sound files and nothing is sent by this page. */
(function () {
  var synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) {
    window.ijRead = function () {};
    window.ijVoice = function (u) { return u; };
    return;
  }

  var KEY = 'ijaio-read-aloud';
  var HOSTS = '.card, .step, .done, .ijtxt';
  var TITLES = 'h1, h2, h3, .ctitle';
  var SKIP = '.rd, .chip, .alpha, .lvlbar, .pets, .sliderrow, .meter, .meterwrap, .mystery, .hist, .track, .mini, .btn.ghost, .stars, .starbank, .missions, .food, .album, .counts, .tally, .prog, footer, script, style, input';
  var FEEDBACK = '.fb, .verdict, .note, #sim, #story, #clues';
  var on = false;

  try {
    on = localStorage.getItem(KEY) === '1';
  } catch (e) {
    on = false;
  }

  function clean(text) {
    return String(text)
      .replace(/▶\s*\+(\d)/g, 'forward $1. ')
      .replace(/◀\s*-(\d)/g, 'back $1. ')
      .replace(/(\d)\s*⭐/g, '$1 stars')
      .replace(/\b1 stars/g, '1 star')
      .replace(/\ba ⭐/g, 'a star')
      .replace(/\b([01])([01])([01])\b/g, '$1 $2 $3, ')
      .replace(/([A-Z])=(\d+),?/g, '$1 is $2,')
      .replace(/(\D) \/ /g, '$1 ')
      .replace(/([01]{3}) \/ (?=[01]{3})/g, '$1 ')
      .replace(/(\d+) - (?=\d)/g, '$1, ')
      .replace(/(\d+)\/(\d+)/g, '$1 out of $2')
      .replace(/[→➜]/g, ', ')
      .replace(/\bAI\b/g, 'A.I.')
      .replace(/[\u2190-\u2BFF\uFE0F\u200D]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/ ([.,!?])/g, '$1')
      .replace(/,\s*([.,])/g, '$1')
      .replace(/([.!?:])[.,]+(?= |$)/g, '$1')
      .replace(/^[\s.,]+/, '')
      .trim();
  }

  /* Real girls' voices, best first. Few browsers have one: Maisie and Ana come
     with Microsoft Edge on a computer. */
  var GIRLS = [/\bMaisie\b/i, /\bAna\b/i, /\bJoelle\b/i];
  /* Women's voices for everywhere else, British first. These are raised in pitch. */
  var WOMEN = [
    /Google UK English Female/i, /\bLibby\b/i, /\bSonia\b/i, /\bMartha\b/i, /\bKate\b/i,
    /\bSerena\b/i, /\bStephanie\b/i, /\bHazel\b/i, /\bSusan\b/i,
    /en-gb-x-gba|UK English 2\b/i, /en-gb-x-gbc|UK English 4\b/i, /en-gb-x-gbg|UK English 6\b/i,
    /Google US English$/i, /\bSamantha\b/i, /\bNicky\b/i, /\bJenny\b/i, /\bAria\b/i, /\bZira\b/i,
    /en-us-x-(tpc|iob|iog|tpf|sfg)|US English [1257]\b/i, /female/i
  ];

  function find(list, names) {
    for (var i = 0; i < names.length; i += 1) {
      for (var j = 0; j < list.length; j += 1) {
        if (names[i].test(String(list[j].name))) {
          return list[j];
        }
      }
    }
    return null;
  }

  /* Gives one utterance the youngest-sounding voice this browser has. */
  function useVoice(u) {
    var list = synth.getVoices().filter(function (v) {
      return /^en/i.test(String(v.lang));
    });
    var girl = find(list, GIRLS);
    var v = girl || find(list, WOMEN) ||
      list.find(function (x) { return /^en[-_]GB/i.test(x.lang); }) || list[0];
    if (v) {
      u.voice = v;
    }
    u.lang = v ? v.lang : 'en-GB';
    u.pitch = girl ? 1 : 1.4;
    u.rate = 0.9;
    return u;
  }

  /* Short pieces, because some browsers stop part-way through a long one. */
  function pieces(text) {
    var out = [];
    (text.match(/[^.!?]+[.!?]*\s*/g) || [text]).forEach(function (part) {
      var end = out.length - 1;
      if (end >= 0 && (out[end].length + part.length < 120 || /\b[A-Z]\.$/.test(out[end]))) {
        out[end] += part;
      } else {
        out.push(part);
      }
    });
    return out;
  }

  var playing = [];

  function speak(text, queue) {
    var words = clean(text);
    if (!words) {
      return;
    }
    if (!queue) {
      synth.cancel();
      playing = [];
    }
    pieces(words).forEach(function (piece) {
      var u = useVoice(new SpeechSynthesisUtterance(piece.trim()));
      playing.push(u);
      synth.speak(u);
    });
  }

  /* The visible words inside an element, with a pause after each block. */
  function words(el) {
    var out = '';
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 3) {
        out += n.nodeValue;
        return;
      }
      if (n.nodeType !== 1 || n.matches(SKIP)) {
        return;
      }
      var style = getComputedStyle(n);
      if (style.display === 'none') {
        return;
      }
      var inner = words(n);
      if (style.display.indexOf('inline') === 0 && !n.matches('button')) {
        out += inner;
      } else if (inner.trim()) {
        out += ' ' + inner.trim() + (/[.!?:…]$/.test(inner.trim()) ? ' ' : '. ');
      }
    });
    return out;
  }

  function setOn(value) {
    on = value;
    try {
      localStorage.setItem(KEY, on ? '1' : '0');
    } catch (e) {
      /* private browsing: the setting lasts for this page only */
    }
    var t = document.getElementById('rdToggle');
    if (t) {
      t.setAttribute('aria-pressed', String(on));
      t.textContent = on ? '🔊 Reading aloud: on' : '🔈 Reading aloud: off';
    }
  }

  function addButton(host) {
    if (host.querySelector(':scope .rd')) {
      return;
    }
    var title = host.querySelector(TITLES);
    if (!title) {
      return;
    }
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'rd';
    b.innerHTML = '<span aria-hidden="true">🔊</span> Listen';
    b.setAttribute('aria-label', 'Listen: ' + clean(title.textContent));
    b.addEventListener('click', function () {
      setOn(true);
      speak(words(host));
    });
    title.insertAdjacentElement('afterend', b);
  }

  function addToggle() {
    var box = document.querySelector('.ijtxt');
    if (!box) {
      return;
    }
    var t = document.createElement('button');
    t.type = 'button';
    t.id = 'rdToggle';
    t.className = 'rd rdtoggle';
    t.addEventListener('click', function () {
      setOn(!on);
      if (on) {
        speak('Reading aloud is on.');
      } else {
        synth.cancel();
      }
    });
    box.appendChild(t);
    setOn(on);
  }

  function scan() {
    document.querySelectorAll(HOSTS).forEach(addButton);
  }

  var last = new WeakMap();
  var pending = new Set();
  var timer = 0;

  function flush() {
    var first = true;
    pending.forEach(function (el) {
      if (!el.isConnected || getComputedStyle(el).display === 'none') {
        return;
      }
      var text = el.childElementCount ? words(el) : el.textContent;
      if (!text.trim()) {
        last.delete(el);
        return;
      }
      if (last.get(el) === text) {
        return;
      }
      last.set(el, text);
      if (on) {
        speak(text, !first || el.classList.contains('verdict'));
        first = false;
      }
    });
    pending.clear();
  }

  function start() {
    /* the banner gets its Listen button first, then the on/off switch */
    scan();
    addToggle();
    document.querySelectorAll(FEEDBACK).forEach(function (el) {
      last.set(el, el.childElementCount ? words(el) : el.textContent);
    });
    new MutationObserver(function (list) {
      scan();
      list.forEach(function (m) {
        var el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        var f = el && el.closest(FEEDBACK);
        if (f) {
          pending.add(f);
        }
      });
      if (pending.size) {
        clearTimeout(timer);
        timer = setTimeout(flush, 450);
      }
    }).observe(document.body, { childList: true, characterData: true, subtree: true });
  }

  window.ijRead = speak;
  window.ijVoice = useVoice;
  /* asking early lets browsers that load their voices late have them ready */
  synth.getVoices();
  window.addEventListener('pagehide', function () {
    synth.cancel();
  });
  if (document.body && document.body.classList.contains('st1')) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      if (document.body.classList.contains('st1')) {
        start();
      }
    });
  }
})();
