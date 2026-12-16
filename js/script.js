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

  // Skills table gold spotlight
  document.querySelectorAll('.skills-table tbody tr').forEach((row) => {
    row.addEventListener('mousemove', (e) => {
      const r = row.getBoundingClientRect();
      row.style.setProperty('--x', (e.clientX - r.left) + 'px');
      row.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });
})();
