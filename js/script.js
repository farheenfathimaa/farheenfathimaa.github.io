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

  // Gold spotlight (skills rows + education card)
  document.querySelectorAll('.skills-table tbody tr, .edu-card').forEach((row) => {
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
    dots.forEach((d) => { if (d.dot) d.dot.addEventListener('animationend', () => d.dot.classList.remove('pulse')); });

    // Reveal entries when they enter; hide again only when they leave below the viewport
    const revealItem = (item) => item.classList.add('is-visible');
    const resetItem = (item) => item.classList.remove('is-visible');
    if ('IntersectionObserver' in window) {
      const revealObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
            revealItem(entry.target);
          } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
            resetItem(entry.target);
          }
        });
      }, { threshold: [0, 0.15] });
      items.forEach((item) => revealObs.observe(item));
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

      // Light dots while the fill reaches them; remove is-lit/pulse when the fill retreats above them
      const lineTop = rect.top + 8; // matches CSS top:8px
      const fillPx = ratio * Math.max(0, total - 16); // fill runs from top:8px to bottom:8px
      dots.forEach((d) => {
        if (!d.dot) return;
        const dotRect = d.dot.getBoundingClientRect();
        const dotOffset = (dotRect.top + dotRect.height / 2) - lineTop;
        if (fillPx >= dotOffset) {
          if (!d.lit) {
            d.lit = true;
            d.dot.classList.add('is-lit', 'pulse');
          }
        } else if (d.lit) {
          d.lit = false;
          d.dot.classList.remove('is-lit', 'pulse');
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
      const hideEdu = () => {
        eduCard.classList.remove('is-visible');
      };
      if ('IntersectionObserver' in window) {
        const eduObs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
              showEdu();
            } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
              hideEdu();
            }
          });
        }, { threshold: [0, 0.3] });
        eduObs.observe(eduCard);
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
  if ((revealItems.length || counters.length) && reduceMotion) {
    // Final state: show numbers immediately
    counters.forEach((el) => {
      const target = el.dataset.target || '0';
      const suffix = el.dataset.suffix || '';
      el.textContent = String(target) + suffix;
    });
  }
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
    const hideReveal = (el) => el.classList.remove('is-visible');
    const genericReveals = revealItems.filter((el) => !el.classList.contains('more-repos'));
    const moreReveals = revealItems.filter((el) => el.classList.contains('more-repos'));
    if ('IntersectionObserver' in window) {
      const revObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
            showReveal(entry.target);
          } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
            hideReveal(entry.target);
          }
        });
      }, { threshold: [0, 0.15] });
      genericReveals.forEach((el) => revObs.observe(el));

      // "Still curious?" zoom plays once pinned in the center of the screen (desktop), then resets when scrolled away so it replays
      moreReveals.forEach((el) => {
        let moreTicking = false;
        const updateMore = () => {
          moreTicking = false;
          const vh = window.innerHeight || document.documentElement.clientHeight;
          const cs = window.getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (cs.position === 'sticky' && window.innerWidth > 820) {
            const topOffset = parseFloat(cs.top) || 0;
            const pinned = Math.abs(r.top - topOffset) <= 8 && r.bottom > vh * 0.6;
            const farAbove = r.top < topOffset - Math.max(60, vh * 0.08);
            const farBelow = r.top > topOffset + vh * 0.35;
            if (!el.classList.contains('is-visible') && pinned) {
              showReveal(el);
            } else if (el.classList.contains('is-visible') && (farAbove || farBelow)) {
              hideReveal(el);
            }
          } else {
            const ratio = r.height > 0 ? Math.max(0, Math.min(vh, r.bottom) - Math.max(0, r.top)) / r.height : 0;
            if (ratio >= 0.55) {
              showReveal(el);
            } else if (r.top > vh) {
              hideReveal(el);
            }
          }
        };
        const onMoreScroll = () => {
          if (!moreTicking) {
            moreTicking = true;
            window.requestAnimationFrame(updateMore);
          }
        };
        window.addEventListener('scroll', onMoreScroll, { passive: true });
        window.addEventListener('resize', onMoreScroll);
        updateMore();
      });
    } else {
      revealItems.forEach(showReveal);
    }

    // Count up numbers on entry; cancel frames and reset to 0 (+ suffix) when reset below viewport
    const countFrames = new WeakMap();
    const resetCount = (el) => {
      const state = countFrames.get(el);
      if (state && state.raf !== null) cancelAnimationFrame(state.raf);
      countFrames.set(el, { raf: null, running: false });
      el.textContent = '0' + (el.dataset.suffix || '');
    };
    const animateCount = (el) => {
      const prev = countFrames.get(el);
      if (prev && prev.running) return;
      const target = Number(el.dataset.target || '0');
      const suffix = el.dataset.suffix || '';
      const duration = 1300;
      const start = performance.now();
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);
      const state = { raf: null, running: true };
      countFrames.set(el, state);
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const val = Math.round(easeOut(t) * target);
        el.textContent = String(val) + suffix;
        if (t < 1) {
          state.raf = requestAnimationFrame(tick);
        } else {
          state.raf = null;
          state.running = false;
          el.textContent = String(target) + suffix;
        }
      };
      state.raf = requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
      const countObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            animateCount(entry.target);
          } else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) {
            resetCount(entry.target);
          }
        });
      }, { threshold: [0, 0.3] });
      counters.forEach((el) => {
        resetCount(el);
        countObs.observe(el);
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

  // Contact page: falling leaves (subtle ambient, decorative)
  const leafLayer = document.querySelector('.leaf-layer');
  if (leafLayer && !reduceMotion) {
    const isMobile = window.matchMedia('(max-width: 820px)').matches;
    const count = isMobile ? 10 : 22;
    const colors = ['#6F7F55', '#6F7F55', '#6F7F55', '#8A9A6B', '#8A9A6B', '#8A9A6B', '#D4AF6A', '#D4AF6A', '#B8935A', '#B8935A'];
    const shapes = [
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 1.5 C20.5 5.5 22.5 15.5 12 22.5 C1.5 15.5 3.5 5.5 12 1.5 Z" fill="currentColor"/><path d="M12 4 V21" stroke="rgba(0,0,0,.28)" stroke-width="0.8" fill="none"/></svg>',
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2 C23 7 22.5 17 12 22.5 C1.5 17 1 7 12 2 Z" fill="currentColor"/><path d="M12 4.5 V20.5" stroke="rgba(0,0,0,.28)" stroke-width="0.8" fill="none"/></svg>',
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 1 C19 5 21 14 12 23 C3 14 5 5 12 1 Z" fill="currentColor"/><path d="M12 3.5 V21.5" stroke="rgba(0,0,0,.28)" stroke-width="0.8" fill="none"/></svg>'
    ];
    const rand = (min, max) => Math.random() * (max - min) + min;
    for (let i = 0; i < count; i++) {
      // about a quarter small (12-16px), rest 18-34px
      const size = (i % 4 === 0) ? rand(12, 16) : rand(18, 34);
      const startX = rand(40, 115);
      const drift = rand(30, 70);
      const endX = startX - drift;
      const duration = rand(14, 28);
      const delay = -rand(0, duration);
      const swayDur = rand(3.2, 6.0);
      const rot = rand(20, 40).toFixed(1);
      const opacity = Math.min(0.42, rand(0.22, 0.42)).toFixed(2);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const shape = shapes[i % shapes.length];
      const blur = (size < 17 && Math.random() > 0.35) ? ' filter:blur(1px);' : '';

      const leaf = document.createElement('span');
      leaf.className = 'leaf';
      leaf.style.cssText = `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;color:${color};--x-start:${startX.toFixed(1)}vw;--x-end:${endX.toFixed(1)}vw;--leaf-opacity:${opacity};`;

      const fall = document.createElement('span');
      fall.className = 'leaf-fall';
      fall.style.cssText = `animation-duration:${duration.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s;`;

      const sway = document.createElement('span');
      sway.className = 'leaf-sway';
      sway.style.cssText = `--rot:${rot}deg;animation-duration:${swayDur.toFixed(2)}s;animation-delay:${(-rand(0, swayDur)).toFixed(2)}s;${blur}`;
      sway.innerHTML = shape;

      fall.appendChild(sway);
      leaf.appendChild(fall);
      leafLayer.appendChild(leaf);
    }
  }
})();

