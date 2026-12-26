/* Portfolio 2027 - the site's own script.
   No dependencies, no requests, nothing leaves the page.
   With JavaScript off every page still reads: the figures show their
   final numbers. */
(function () {
  'use strict';

  var reduce = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- figures counting up ------------------------------------------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (counters.length && !reduce && window.requestAnimationFrame) {
    var finalText = function (el) { return el.getAttribute('data-count'); };
    var run = function (el) {
      var target = parseInt(finalText(el), 10) || 0;
      var t0 = null, dur = 850, done = false;
      var finish = function () {
        if (done) return;
        done = true;
        el.textContent = finalText(el);
      };
      var step = function (ts) {
        if (done) return;
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        var eased = 1 - Math.pow(1 - k, 3);
        el.textContent = String(Math.round(target * eased));
        if (k < 1) window.requestAnimationFrame(step);
        else finish();
      };
      el.textContent = '0';
      window.requestAnimationFrame(step);
      // if frames never arrive (background tab, starved renderer) land on the number
      window.setTimeout(finish, dur + 400);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { io.unobserve(e.target); run(e.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { io.observe(el); });
    } else {
      counters.forEach(run);
    }
  }

  /* ---- lightbox over the figures ------------------------------------- */
  var figures = Array.prototype.slice.call(document.querySelectorAll('figure'))
    .filter(function (f) { return f.querySelector('img') && !f.closest('[data-ba]'); });
  if (!figures.length) return;

  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.hidden = true;
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Figure viewer');
  lb.innerHTML =
    '<button class="lb-close" type="button">Esc</button>' +
    '<button class="lb-prev" type="button" aria-label="Previous figure">&larr;</button>' +
    '<img alt="">' +
    '<button class="lb-next" type="button" aria-label="Next figure">&rarr;</button>' +
    '<p class="lb-cap"></p>';
  document.body.appendChild(lb);

  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('.lb-cap');
  var current = 0;
  var restore = null;

  var paint = function (i) {
    current = (i + figures.length) % figures.length;
    var fig = figures[current];
    var img = fig.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || '';
    var cap = fig.querySelector('figcaption');
    lbCap.innerHTML = (cap ? cap.innerHTML : '') +
      ' <span>&middot; ' + (current + 1) + ' / ' + figures.length + '</span>';
  };
  var open = function (i) {
    restore = document.activeElement;
    paint(i);
    lb.hidden = false;
    document.body.classList.add('lb-on');
    lb.querySelector('.lb-close').focus();
  };
  var close = function () {
    lb.hidden = true;
    document.body.classList.remove('lb-on');
    if (restore && restore.focus) restore.focus();
  };

  figures.forEach(function (fig, i) {
    var cap = fig.querySelector('figcaption');
    fig.setAttribute('tabindex', '0');
    fig.setAttribute('role', 'button');
    fig.setAttribute('aria-label',
      'Open figure' + (cap ? ': ' + cap.textContent.replace(/\s+/g, ' ').trim() : ''));
    fig.addEventListener('click', function () { open(i); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        open(i);
      }
    });
  });

  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target === lbImg) close();
  });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { paint(current - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { paint(current + 1); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); paint(current - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); paint(current + 1); }
  });
})();

/* ---- one page: sheet bar state, and a light reveal on scroll ---------- */
(function () {
  'use strict';
  var reduce = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var links = Array.prototype.slice.call(document.querySelectorAll('.bar nav a'));
  var sheets = links.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && sheets.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sheets.forEach(function (s) { spy.observe(s); });
  }

  if (reduce || !('IntersectionObserver' in window)) return;

  var items = Array.prototype.slice.call(
    document.querySelectorAll('.band, .hero .wrap > *, footer'));
  var show = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  items.forEach(function (el) {
    el.classList.add('reveal');
    show.observe(el);
  });
})();
