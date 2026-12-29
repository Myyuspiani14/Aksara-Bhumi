(function () {
  var head = document.querySelector('.site-head');
  var nav = document.getElementById('nav');
  var toggle = document.querySelector('.nav-toggle');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (head && toggle) {
    var onScroll = function () {
      head.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.querySelectorAll('.nav-item.has-drop').forEach(function (item) {
    var btn = item.querySelector('.nav-drop-btn');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    item.addEventListener('mouseenter', function () {
      if (window.matchMedia('(hover: hover)').matches && window.innerWidth > 760) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
    item.addEventListener('mouseleave', function () {
      if (window.matchMedia('(hover: hover)').matches && window.innerWidth > 760) {
        item.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-item.has-drop')) {
      document.querySelectorAll('.nav-item.is-open').forEach(function (i) {
        i.classList.remove('is-open');
        var b = i.querySelector('.nav-drop-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.nav-item.is-open').forEach(function (i) { i.classList.remove('is-open'); });
    if (nav) { nav.classList.remove('is-open'); if (toggle) toggle.setAttribute('aria-expanded', 'false'); }
  });

  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    if (!('IntersectionObserver' in window) || reduce) {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry, idx) {
          if (!entry.isIntersecting) return;
          setTimeout(function () { entry.target.classList.add('in'); }, Math.min(idx, 5) * 70);
          io.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  var counters = document.querySelectorAll('[data-count]');
  var fmt = function (n) { return n.toLocaleString('id-ID'); };
  var settle = function (el) {
    el.textContent = (el.getAttribute('data-prefix') || '')
      + fmt(parseFloat(el.getAttribute('data-count')))
      + (el.getAttribute('data-suffix') || '');
  };
  if (counters.length && (!('IntersectionObserver' in window) || reduce)) {
    counters.forEach(settle);
  } else if (counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.getAttribute('data-count'));
        var suffix = el.getAttribute('data-suffix') || '';
        var prefix = el.getAttribute('data-prefix') || '';
        var dur = 1100;
        var start = null;
        var step = function (ts) {
          if (start === null) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = prefix + fmt(Math.round(target * eased)) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  var show = document.getElementById('heroShow');
  if (show) {
    var slides = [].slice.call(show.querySelectorAll('.hero-slide'));
    var dots = [].slice.call(show.querySelectorAll('.hero-dot'));
    var playBtn = show.querySelector('.hero-play');
    var DUR = 6000;
    var idx = 0, timer = null, paused = false, noAuto = reduce;

    var go = function (n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-on', i === idx); });
      dots.forEach(function (d, i) { d.setAttribute('aria-selected', i === idx ? 'true' : 'false'); });
    };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; } };
    var start = function () {
      stop();
      if (paused || noAuto || document.hidden || slides.length < 2) return;
      timer = setInterval(function () { go(idx + 1); }, DUR);
    };

    show.querySelector('.hero-prev').addEventListener('click', function () { go(idx - 1); start(); });
    show.querySelector('.hero-next').addEventListener('click', function () { go(idx + 1); start(); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); start(); }); });

    if (playBtn) {
      playBtn.addEventListener('click', function () {
        paused = !paused;
        playBtn.classList.toggle('is-paused', paused);
        playBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        playBtn.setAttribute('aria-label', paused ? 'Putar slideshow' : 'Jeda slideshow');
        if (paused) { stop(); } else { noAuto = false; start(); }
      });
    }

    show.addEventListener('mouseenter', stop);
    show.addEventListener('mouseleave', start);
    show.addEventListener('focusin', stop);
    show.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); start(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); start(); }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

    var x0 = null;
    show.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    show.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
      x0 = null;
      start();
    }, { passive: true });

    if (noAuto && playBtn) {
      playBtn.classList.add('is-paused');
      playBtn.setAttribute('aria-pressed', 'true');
      playBtn.setAttribute('aria-label', 'Putar slideshow');
    }
    start();
  }
})();
