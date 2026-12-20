/* Yash Figures It Out — interactions. Vanilla JS, no dependencies.
   The page is fully usable without this file; everything here is enhancement. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduce = function () { return reduceMQ.matches; };

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2200);
  }

  /* ---------- Theme ---------- */
  var themeBtn = $('#theme');
  function currentTheme() { return doc.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function paintTheme(t) {
    doc.setAttribute('data-theme', t);
    themeBtn.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    $$('meta[name="theme-color"]').forEach(function (m) {
      m.removeAttribute('media');
      m.content = t === 'light' ? '#F4F3EC' : '#0D0E0E';
    });
  }
  paintTheme(currentTheme());

  themeBtn.addEventListener('click', function () {
    var next = currentTheme() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('yfio-theme', next); } catch (e) {}
    var r = themeBtn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (document.startViewTransition && !reduce()) {
      var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var t = document.startViewTransition(function () { paintTheme(next); });
      t.ready.then(function () {
        doc.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
    } else {
      doc.classList.add('theme-anim');
      paintTheme(next);
      setTimeout(function () { doc.classList.remove('theme-anim'); }, 420);
    }
  });

  // Follow system changes only if the visitor never chose.
  if (window.matchMedia) {
    var sysMQ = matchMedia('(prefers-color-scheme: light)');
    var onSys = function (e) {
      var saved = null;
      try { saved = localStorage.getItem('yfio-theme'); } catch (err) {}
      if (!saved) paintTheme(e.matches ? 'light' : 'dark');
    };
    if (sysMQ.addEventListener) sysMQ.addEventListener('change', onSys);
  }

  /* ---------- Entrance + in-view triggers ---------- */
  var revealTargets = $$('.obj').concat($$('.hero .brandline'));
  function show(el) { el.classList.add('in'); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); onShown(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    revealTargets.forEach(function (el) { io.observe(el); });
    // Safety net: never leave content hidden.
    setTimeout(function () { revealTargets.forEach(function (el) { if (!el.classList.contains('in')) { show(el); onShown(el); } }); }, 2500);
  } else {
    revealTargets.forEach(function (el) { show(el); onShown(el); });
  }
  function onShown(el) {
    if (el.matches('[data-book]')) { if (!reduce()) { el.classList.add('settle'); } }
    if (el.classList.contains('gh')) typeTerminal();
  }

  /* ---------- Terminal typing (once, when visible) ---------- */
  var termDone = false;
  function typeTerminal() {
    if (termDone) return; termDone = true;
    var body = $('#term'); if (!body || reduce()) return;
    var lines;
    try { lines = JSON.parse(body.getAttribute('data-lines')); } catch (e) { return; }
    var out = document.createElement('span');
    out.className = 'term-typed';
    body.classList.add('typing');
    body.appendChild(out);
    var li = 0, ci = 0, html = '';
    function render(partial, cursor) {
      out.innerHTML = html + partial + (cursor ? '<span class="caret"></span>' : '');
    }
    function cls(line) { return line.charAt(0) === '$' ? 'p' : 'o'; }
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    (function step() {
      if (li >= lines.length) { render('', true); return; }
      var line = lines[li], c = cls(line);
      if (ci <= line.length) {
        render('<span class="' + c + '">' + esc(line.slice(0, ci)) + '</span>', true);
        ci++;
        setTimeout(step, c === 'p' ? 55 : 22);
      } else {
        html += '<span class="' + c + '">' + esc(line) + '</span><br>';
        li++; ci = 0;
        setTimeout(step, c === 'p' ? 260 : 120);
      }
    })();
  }

  /* ---------- 3D tilt on desktop (mouse only) ---------- */
  if (fineMQ.matches) {
    $$('[data-tilt]').forEach(function (el) {
      var raf = 0, nx = 0, ny = 0;
      function apply() {
        raf = 0;
        el.style.setProperty('--rx', (-ny * 5).toFixed(2) + 'deg');
        el.style.setProperty('--ry', (nx * 6).toFixed(2) + 'deg');
      }
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || reduce()) return;
        var r = el.getBoundingClientRect();
        nx = (e.clientX - r.left) / r.width - 0.5;
        ny = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add('tilting');
        if (!raf) raf = requestAnimationFrame(apply);
      });
      el.addEventListener('pointerleave', function () {
        nx = ny = 0; el.classList.remove('tilting');
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Magnetic buttons (desktop) ---------- */
  if (fineMQ.matches) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || reduce()) return;
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
        el.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
      });
      el.addEventListener('pointerleave', function () { el.style.translate = ''; });
    });
  }

  /* ---------- 3D book follows the pointer / touch ---------- */
  var bookCard = $('[data-book]'), book = $('#book3d');
  if (bookCard && book) {
    var bookRaf = 0, tx = 30, ty = -9;
    function bookApply() { bookRaf = 0; book.style.setProperty('--by', tx.toFixed(1) + 'deg'); book.style.setProperty('--bx', ty.toFixed(1) + 'deg'); }
    bookCard.addEventListener('pointermove', function (e) {
      if (reduce()) return;
      var r = bookCard.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      tx = 40 - nx * 36;           // 40 .. 4
      ty = -16 + ny * 14;          // -16 .. -2
      if (e.pointerType === 'mouse') { bookCard.classList.add('pointing'); book.classList.add('pointer'); }
      else { bookCard.classList.add('touching'); }
      if (!bookRaf) bookRaf = requestAnimationFrame(bookApply);
    });
    function bookReset() {
      bookCard.classList.remove('pointing', 'touching'); book.classList.remove('pointer');
      book.style.removeProperty('--by'); book.style.removeProperty('--bx');
    }
    bookCard.addEventListener('pointerleave', bookReset);
    bookCard.addEventListener('pointercancel', bookReset);
    bookCard.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(bookReset, 250); });
  }

  /* ---------- Portrait: reacts to pointer (desktop) and to tap (touch) ---------- */
  var portrait = $('#portrait'), sticker = $('#sticker'), portraitImg = $('#portrait-img');
  var motionBtn = $('#motion'), motionOn = !reduce();
  var gifSrc = portraitImg ? portraitImg.getAttribute('data-animated') : null;
  var stillSrc = portraitImg ? portraitImg.getAttribute('src') : null;

  function setMotion(on) {
    motionOn = on;
    doc.classList.toggle('motion-off', !on);
    motionBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    motionBtn.setAttribute('aria-label', on ? 'Pause portrait motion' : 'Play portrait motion');
    motionBtn.title = on ? 'Pause portrait motion' : 'Play portrait motion';
    var use = motionBtn.querySelector('use');
    if (use) use.setAttribute('href', on ? '#i-pause' : '#i-play');
    if (!on) { portrait.style.setProperty('--px', 0); portrait.style.setProperty('--py', 0); }
    // If an animated GIF has been supplied, swap it with the still.
    if (gifSrc && portraitImg) {
      var pic = portraitImg.parentElement;
      var webp = pic && pic.querySelector('source');
      if (on) { if (webp) webp.removeAttribute('srcset'); portraitImg.src = gifSrc; }
      else { if (webp) webp.setAttribute('srcset', 'assets/img/portrait.webp'); portraitImg.src = stillSrc; }
    }
  }
  if (portrait && motionBtn) {
    setMotion(motionOn);
    motionBtn.addEventListener('click', function () { setMotion(!motionOn); });

    var pRaf = 0, tgtX = 0, tgtY = 0;
    function pApply() { pRaf = 0; portrait.style.setProperty('--px', tgtX.toFixed(3)); portrait.style.setProperty('--py', tgtY.toFixed(3)); }
    function pSet(x, y) { tgtX = Math.max(-1, Math.min(1, x)); tgtY = Math.max(-1, Math.min(1, y)); if (!pRaf) pRaf = requestAnimationFrame(pApply); }

    if (fineMQ.matches) {
      window.addEventListener('pointermove', function (e) {
        if (!motionOn || reduce() || e.pointerType !== 'mouse') return;
        var r = portrait.getBoundingClientRect();
        pSet((e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.5), (e.clientY - (r.top + r.height / 2)) / (innerHeight * 0.5));
      }, { passive: true });
    }
    // Intentional touch: press the sticker and it leans toward your finger, then springs back.
    portrait.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || !motionOn || reduce()) return;
      if (e.target.closest('#motion')) return;
      var r = portrait.getBoundingClientRect();
      sticker.classList.remove('bounce');
      pSet(((e.clientX - r.left) / r.width - 0.5) * 2.4, ((e.clientY - r.top) / r.height - 0.5) * 2.4);
    });
    function release() { sticker.classList.add('bounce'); pSet(0, 0); }
    portrait.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') release(); });
    portrait.addEventListener('pointercancel', release);
  }

  /* ---------- "What I'm figuring out" panel ---------- */
  var qBtn = $('#q'), panel = $('#figuring'), closeBtn = $('#fig-close'), status = $('#fig-status');
  var chips = $$('.chip');
  function isOpen() { return panel.classList.contains('open'); }
  function setPanel(open, restoreFocus) {
    panel.classList.toggle('open', open);
    qBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      var first = chips[0]; if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
      var r = panel.getBoundingClientRect();
      if (r.bottom > innerHeight - 8 || r.top < 0) setTimeout(function () { panel.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'nearest' }); }, 200);
    } else if (restoreFocus) { qBtn.focus({ preventScroll: true }); }
  }
  function updateStatus() {
    var n = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; }).length;
    var msg = 'Currently figuring things out.';
    if (n > 0 && n < chips.length) msg = n + ' of ' + chips.length + ' figured out. Allegedly.';
    if (n === chips.length) msg = 'All ' + chips.length + ' figured out? Nobody believes that. Not even me.';
    status.textContent = msg;
  }
  if (qBtn && panel) {
    qBtn.addEventListener('click', function () { setPanel(!isOpen(), !isOpen() ? false : true); });
    closeBtn.addEventListener('click', function () { setPanel(false, true); });
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        updateStatus();
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen() && !$('#share-dialog').open) setPanel(false, true);
    });
    document.addEventListener('pointerdown', function (e) {
      if (!isOpen()) return;
      if (e.target.closest('#figuring') || e.target.closest('#q')) return;
      setPanel(false, false);
    });
  }

  /* ---------- Share dialog ---------- */
  var dlg = $('#share-dialog'), shareBtn = $('#share-open'), shareClose = $('#share-close');
  var urlInput = $('#share-url'), copyBtn = $('#copy'), copyLabel = $('#copy-label');
  var nativeBtn = $('#native'), waLink = $('#share-wa'), liLink = $('#share-li'), shareStatus = $('#share-status');
  var lastFocus = null, copyTimer;

  function pageUrl() {
    // Real current address, without hash or tracking query.
    return location.origin + location.pathname;
  }
  function shareText() { return 'Yash Figures It Out: learning things nobody taught us.'; }
  function fillShare() {
    var u = pageUrl();
    urlInput.value = u;
    waLink.href = 'https://wa.me/?text=' + encodeURIComponent(shareText() + ' ' + u);
    liLink.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u);
    nativeBtn.hidden = !navigator.share;
    shareStatus.textContent = '';
    copyBtn.classList.remove('done'); copyLabel.textContent = 'Copy link';
  }
  function openShare() {
    lastFocus = document.activeElement;
    fillShare();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
  }
  function closeShare() {
    if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
  }
  if (dlg && shareBtn) {
    shareBtn.addEventListener('click', openShare);
    shareClose.addEventListener('click', closeShare);
    dlg.addEventListener('close', function () {
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    });
    // Outside click (the backdrop is the dialog element itself).
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeShare(); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape' && typeof dlg.showModal !== 'function') closeShare(); });

    urlInput.addEventListener('focus', function () { urlInput.select(); });
    copyBtn.addEventListener('click', function () {
      var u = urlInput.value;
      function ok() {
        copyBtn.classList.add('done'); copyLabel.textContent = 'Copied!';
        shareStatus.textContent = 'Link copied. Go forth and share.';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(function () { copyBtn.classList.remove('done'); copyLabel.textContent = 'Copy link'; }, 2200);
      }
      function legacy() {
        try {
          urlInput.focus(); urlInput.select(); urlInput.setSelectionRange(0, u.length);
          if (document.execCommand('copy')) { ok(); return; }
        } catch (e) {}
        shareStatus.textContent = 'Press and hold the address above to copy it.';
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(u).then(ok, legacy); else legacy();
    });
    nativeBtn.addEventListener('click', function () {
      navigator.share({ title: document.title, text: shareText(), url: pageUrl() }).then(function () {
        shareStatus.textContent = 'Shared. Thank you!';
      }).catch(function () {});
    });
    [waLink, liLink].forEach(function (a) {
      a.addEventListener('click', function () { shareStatus.textContent = 'Opening in a new tab…'; });
    });
  }

  /* ---------- Easter egg: tap the Y! five times ---------- */
  var logo = $('#logo'), desk = $('#desk'), taps = 0, tapTimer;
  logo.addEventListener('click', function () {
    taps++; clearTimeout(tapTimer);
    tapTimer = setTimeout(function () { taps = 0; }, 1800);
    if (taps < 5) return;
    taps = 0;
    toast('Slightly chaotic, as advertised.', 2600);
    if (reduce()) return;
    $$('.obj', desk).forEach(function (o) {
      o.style.setProperty('--cr', ((Math.random() * 8) - 4).toFixed(1) + 'deg');
      o.style.setProperty('--cx', ((Math.random() * 14) - 7).toFixed(0) + 'px');
      o.style.setProperty('--cy', ((Math.random() * 10) - 5).toFixed(0) + 'px');
    });
    desk.classList.add('chaos');
    setTimeout(function () { desk.classList.remove('chaos'); }, 3200);
  });
})();
