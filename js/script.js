(() => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.links');
  if (toggle && links) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      links.classList.toggle('open', open);
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { setOpen(false); toggle.focus(); }
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 820) setOpen(false); });
  }

  // Scroll-spy for in-page nav links (index.html)
  const spyLinks = Array.from(document.querySelectorAll('.links a[data-spy]'));
  const sections = spyLinks.map((a) => document.querySelector(a.getAttribute('href').replace('index.html', ''))).filter(Boolean);
  if (spyLinks.length && sections.length && 'IntersectionObserver' in window) {
    const byId = new Map(spyLinks.map((a) => [a.dataset.spy, a]));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          spyLinks.forEach((a) => a.classList.remove('on'));
          const link = byId.get(entry.target.id);
          if (link) link.classList.add('on');
        }
      });
    }, { rootMargin: '-20% 0px -60% 0px', threshold: 0 });
    sections.forEach((s) => observer.observe(s));
  }

  // Gold spotlight (skills rows + education rows)
  document.querySelectorAll('.skills-table tbody tr, .edu-row').forEach((row) => {
    row.addEventListener('mousemove', (e) => {
      const r = row.getBoundingClientRect();
      row.style.setProperty('--x', (e.clientX - r.left) + 'px');
      row.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });

  // Experience timeline: reveal, scroll-drawn line, dot pulse
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeline = document.querySelector('.timeline');
  if (timeline && !reduceMotion) {
    document.documentElement.classList.add('js-anim');
    const items = Array.from(timeline.querySelectorAll('.t-item'));
    const fill = timeline.querySelector('.timeline-fill');
    const dots = items.map((item) => ({ item, dot: item.querySelector('.t-dot'), lit: false }));

    // Reveal entries when they enter the viewport (once)
    const revealItem = (item) => item.classList.add('is-visible');
    if ('IntersectionObserver' in window) {
      const revealObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealItem(entry.target);
            revealObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      items.forEach((item) => {
        const r = item.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if (r.top < vh * 0.92 && r.bottom > 0) {
          revealItem(item);
        } else {
          revealObs.observe(item);
        }
      });
    } else {
      items.forEach(revealItem);
    }

    // Scroll-driven fill + dot lighting
    let ticking = false;
    const updateTimeline = () => {
      ticking = false;
      if (!fill) return;
      const rect = timeline.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const start = vh * 0.75; // begin filling when timeline top passes 75% down viewport
      const total = rect.height;
      if (total <= 0) return;
      const progressed = start - rect.top;
      const ratio = Math.min(1, Math.max(0, progressed / total));
      fill.style.transform = 'scaleY(' + ratio + ')';

      // Light dots when the fill reaches them
      const lineTop = rect.top + 8; // matches CSS top:8px
      const fillPx = ratio * total;
      dots.forEach((d) => {
        if (d.lit || !d.dot) return;
        const dotRect = d.dot.getBoundingClientRect();
        const dotOffset = (dotRect.top + dotRect.height / 2) - lineTop;
        if (fillPx >= dotOffset) {
          d.lit = true;
          d.dot.classList.add('is-lit', 'pulse');
          d.dot.addEventListener('animationend', () => d.dot.classList.remove('pulse'), { once: true });
        }
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateTimeline);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // initial state
    updateTimeline();
    // run again after load (fonts/layout)
    window.addEventListener('load', updateTimeline, { once: true });
  } else if (timeline && reduceMotion) {
    // Final state: fill shown, dots lit, items visible (CSS handles most; ensure classes)
    const fill = timeline.querySelector('.timeline-fill');
    if (fill) fill.style.transform = 'scaleY(1)';
    timeline.querySelectorAll('.t-dot').forEach((d) => d.classList.add('is-lit'));
    timeline.querySelectorAll('.t-item').forEach((i) => i.classList.add('is-visible'));
  }

  // Education card: reveal + underline draw + row stagger
  const eduCard = document.querySelector('.edu-card');
  if (eduCard) {
    const eduRows = Array.from(eduCard.querySelectorAll('.reveal-row'));
    if (!reduceMotion) {
      document.documentElement.classList.add('js-anim');
      // stagger rows (after card appears; underline delay handled in CSS)
      eduRows.forEach((row, i) => {
        row.style.transitionDelay = (0.45 + i * 0.15) + 's';
      });
      const showEdu = () => {
        eduCard.classList.add('is-visible');
      };
      if ('IntersectionObserver' in window) {
        const eduObs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              showEdu();
              eduObs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.3 });
        const r = eduCard.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if (r.top < vh * 0.9 && r.bottom > 0) {
          showEdu();
        } else {
          eduObs.observe(eduCard);
        }
      } else {
        showEdu();
      }
    } else {
      eduCard.classList.add('is-visible');
      eduRows.forEach((row) => { row.style.transitionDelay = '0s'; });
    }
  }

  // Projects/Freelance: reveal on scroll (stagger) + count-up
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  const counters = Array.from(document.querySelectorAll('.countup[data-target]'));
  if ((revealItems.length || counters.length) && !reduceMotion) {
    document.documentElement.classList.add('js-anim');

    // Stagger reveal items by visual group (siblings within same parent)
    const groups = new Map();
    revealItems.forEach((el) => {
      const key = el.parentElement;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    });
    groups.forEach((items) => {
      items.forEach((el, i) => el.style.setProperty('--reveal-delay', (i * 130) + 'ms'));
    });

    const showReveal = (el) => el.classList.add('is-visible');
    if ('IntersectionObserver' in window) {
      const revObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            showReveal(entry.target);
            revObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      revealItems.forEach((el) => {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if (r.top < vh * 0.95 && r.bottom > 0) {
          showReveal(el);
        } else {
          revObs.observe(el);
        }
      });
    } else {
      revealItems.forEach(showReveal);
    }

    // Count up numbers once when visible
    const animateCount = (el) => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const target = Number(el.dataset.target || '0');
      const suffix = el.dataset.suffix || '';
      const duration = 1300;
      const start = performance.now();
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const val = Math.round(easeOut(t) * target);
        el.textContent = String(val) + suffix;
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = String(target) + suffix;
      };
      requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
      const countObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      counters.forEach((el) => {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        if (r.top < vh * 0.95 && r.bottom > 0) {
          animateCount(el);
        } else {
          countObs.observe(el);
        }
      });
    } else {
      counters.forEach(animateCount);
    }
  } else if ((revealItems.length || counters.length) && reduceMotion) {
    // Final state
    revealItems.forEach((el) => el.classList.add('is-visible'));
    counters.forEach((el) => {
      const target = el.dataset.target || '0';
      const suffix = el.dataset.suffix || '';
      el.textContent = String(target) + suffix;
    });
  }
})();

