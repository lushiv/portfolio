(function () {
  'use strict';

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function setFooterYear() {
    var el = document.getElementById('year');
    if (el) {
      el.textContent = String(new Date().getFullYear());
    }
  }

  function initNavToggle() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('primary-nav');
    if (!toggle || !nav) {
      return;
    }

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      nav.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 720) {
        setOpen(false);
      }
    });
  }

  function initScrollSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.primary-nav a[href^="#"]'));
    var sections = links
      .map(function (link) {
        return document.querySelector(link.getAttribute('href'));
      })
      .filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) {
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }
          links.forEach(function (link) {
            var active = link.getAttribute('href') === '#' + entry.target.id;
            if (active) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  function initLab() {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-lab]'));
    var box = document.getElementById('lightbox');
    if (!items.length || !box) {
      return;
    }

    var stage = box.querySelector('[data-lab-stage]');
    var counter = box.querySelector('[data-lab-count]');
    var index = 0;
    var lastFocus = null;

    function render() {
      var item = items[index];
      var src = item.getAttribute('data-src');
      var type = item.getAttribute('data-type');
      stage.innerHTML = '';

      if (type === 'video') {
        var video = document.createElement('video');
        video.src = src;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute('aria-label', 'Lab video');
        stage.appendChild(video);
      } else {
        var img = document.createElement('img');
        img.src = src;
        img.alt = item.querySelector('img').alt + ', full size';
        stage.appendChild(img);
      }

      counter.textContent = (index + 1) + ' / ' + items.length;
    }

    function open(i) {
      index = i;
      render();
      lastFocus = document.activeElement;
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      box.querySelector('[data-lab-close]').focus();
    }

    function close() {
      box.hidden = true;
      stage.innerHTML = '';
      document.body.style.overflow = '';
      if (lastFocus) {
        lastFocus.focus();
      }
    }

    function step(delta) {
      index = (index + delta + items.length) % items.length;
      render();
    }

    items.forEach(function (item, i) {
      item.addEventListener('click', function () {
        open(i);
      });
    });

    box.querySelector('[data-lab-close]').addEventListener('click', close);
    box.querySelector('[data-lab-prev]').addEventListener('click', function () { step(-1); });
    box.querySelector('[data-lab-next]').addEventListener('click', function () { step(1); });

    box.addEventListener('click', function (event) {
      if (event.target === box || event.target === stage) {
        close();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (box.hidden) {
        return;
      }
      if (event.key === 'Escape') {
        close();
      } else if (event.key === 'ArrowLeft') {
        step(-1);
      } else if (event.key === 'ArrowRight') {
        step(1);
      }
    });
  }

  function initThirdEye() {
    var eye = document.querySelector('[data-third-eye]');
    if (!eye || prefersReducedMotion()) {
      return;
    }

    var started = null;
    var max = 13;

    window.addEventListener(
      'scroll',
      function () {
        var box = eye.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) {
          return;
        }

        var ratio = (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
        var shift = Math.max(-max, Math.min(max, ratio * -max));

        if (started === null) {
          started = performance.now();
        }
        eye.style.setProperty('--eye-shift', shift.toFixed(2) + 'px');
      },
      { passive: true }
    );
  }

  setFooterYear();
  initThirdEye();
  initNavToggle();
  initScrollSpy();
  initLab();
})();
