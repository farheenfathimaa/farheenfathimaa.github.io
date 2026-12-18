/* Projects page: video config + pinned carousel + lightbox.
   EDIT HERE: paste a YouTube video ID or full YouTube URL for each project.
   Leave "" and "Watch demo" opens the lightbox with "Demo video coming soon." */
const VIDEOS = {
  "procureflow": "",
  "voice-agent": "",
  "adk-orchestrator": "",
  "litellm-router": "",
  "gcp-mlops": "",
  "lidar": ""
};

(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = window.matchMedia("(max-width: 820px)").matches;

  function parseYouTubeId(value) {
    if (!value) return "";
    var v = String(value).trim();
    if (!v) return "";
    if (/^[a-zA-Z0-9_-]{6,}$/.test(v) && v.indexOf("/") === -1 && v.indexOf("=") === -1 && v.indexOf("http") !== 0) return v;
    try {
      var u = new URL(v);
      if (u.hostname.indexOf("youtu.be") !== -1) return u.pathname.replace(/^\//, "").split("/")[0] || "";
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      var m = u.pathname.match(/\/embed\/([^/?#]+)/);
      if (m) return m[1];
    } catch (e) { /* ignore */ }
    var m2 = v.match(/[?&]v=([^&#]+)/);
    return m2 ? m2[1] : v;
  }

  /* ---------- Video lightbox ---------- */
  var modal = document.getElementById("video-modal");
  var slot = document.getElementById("video-frame-slot");
  var soon = document.getElementById("video-soon");
  var titleEl = document.getElementById("video-modal-title");
  var lastTrigger = null;

  function getFocusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }

  function openVideo(slug, trigger) {
    if (!modal || !slot) return;
    lastTrigger = trigger || document.activeElement;
    var id = parseYouTubeId(VIDEOS[slug]);
    var card = document.querySelector('.best-card[data-slug="' + slug + '"]');
    var name = card && card.querySelector(".featured-title") ? card.querySelector(".featured-title").textContent : "Project demo";
    titleEl.textContent = name;
    slot.innerHTML = "";
    if (id) {
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
      iframe.title = name + " demo video";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.setAttribute("allowfullscreen", "");
      slot.appendChild(iframe);
    } else if (soon) {
      soon.classList.add("show");
    }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".video-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeVideo() {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    slot.innerHTML = "";
    if (soon) soon.classList.remove("show");
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-video-trigger]");
    if (trigger) { e.preventDefault(); openVideo(trigger.getAttribute("data-video-trigger"), trigger); return; }
    if (e.target.closest("[data-close-video]")) { e.preventDefault(); closeVideo(); }
  });

  document.addEventListener("keydown", function (e) {
    if (!modal || !modal.classList.contains("open")) return;
    if (e.key === "Escape") { e.preventDefault(); closeVideo(); return; }
    if (e.key === "Tab") {
      var f = getFocusable(modal);
      if (!f.length) { e.preventDefault(); return; }
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Play overlay ---------- */
  document.querySelectorAll(".best-card[data-slug]").forEach(function (card) {
    var play = card.querySelector(".play-btn");
    if (play) play.style.display = parseYouTubeId(VIDEOS[card.getAttribute("data-slug")]) ? "" : "none";
  });

  /* ---------- Gold hover spotlight ---------- */
  if (window.matchMedia("(hover:hover)").matches && !reduce) {
    document.querySelectorAll(".best-card-inner, .project-card").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--x", (e.clientX - r.left) + "px");
        el.style.setProperty("--y", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ---------- Best work card inner entrance (desktop only) ---------- */
  if (!reduce && !small) {
    var sectionForAnim = document.getElementById("best-work");
    if (sectionForAnim) {
      var inners = Array.prototype.slice.call(sectionForAnim.querySelectorAll(".best-card-inner"));
      var revealInners = function () {
        inners.forEach(function (el, i) {
          el.style.transitionDelay = (i * 130) + "ms";
          el.classList.add("in-view");
        });
      };
      if ("IntersectionObserver" in window) {
        var innerObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { revealInners(); innerObs.disconnect(); }
          });
        }, { threshold: 0.12 });
        innerObs.observe(sectionForAnim);
      } else { revealInners(); }
    }
  }

  /* ---------- More-projects block entrance ---------- */
  var blocks = Array.prototype.slice.call(document.querySelectorAll(".cat-block"));
  if (!reduce && blocks.length) {
    blocks.forEach(function (block) {
      var cards = Array.prototype.slice.call(block.querySelectorAll(".project-card"));
      cards.forEach(function (card, i) {
        card.style.setProperty("--card-delay", (i * 200) + "ms");
      });
      var reveal = function () { block.classList.add("in-view"); };
      if ("IntersectionObserver" in window) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { reveal(); obs.unobserve(entry.target); }
          });
        }, { threshold: 0.25 });
        obs.observe(block);
      } else { reveal(); }
    });
  }

  /* ---------- Best work pinned horizontal carousel (desktop only) ---------- */
  var section = document.getElementById("best-work");
  var sticky = section ? section.querySelector(".bw-sticky") : null;
  var viewport = document.getElementById("bw-viewport");
  var track = document.getElementById("best-track");
  if (!section || !sticky || !viewport || !track || reduce || small) return;

  var header = document.querySelector("header");
  var cards = Array.prototype.slice.call(track.querySelectorAll(".best-card"));
  var count = cards.length; // 6
  var fill = document.getElementById("carousel-progress-fill");
  var countEl = document.getElementById("carousel-count");
  var live = document.getElementById("carousel-live");
  var prev = document.getElementById("prev-card");
  var next = document.getElementById("next-card");
  var currentIndex = -1;
  var ticking = false;
  var snapTimer = null;
  var snapEndTimer = null;
  var snapScrolling = false;

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(render); } }

  // All measurements are live, every frame: no cached widths, gaps or offsets.
  function state() {
    var rect = section.getBoundingClientRect();
    var stickyTop = header ? header.offsetHeight : 70;
    var runway = Math.max(1, section.offsetHeight - sticky.offsetHeight);
    var scrolled = stickyTop - rect.top;
    var p = clamp(scrolled / runway, 0, 1);
    var f = p * (count - 1);
    var cardWidth = cards[0].offsetWidth;
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return { p: p, f: f, stickyTop: stickyTop, runway: runway, rect: rect, cardWidth: cardWidth, gap: gap };
  }

  function render() {
    ticking = false;
    var m = state();
    var shift = (viewport.clientWidth - m.cardWidth) / 2 - m.f * (m.cardWidth + m.gap);
    track.style.transform = "translate3d(" + shift + "px,0,0)";
    cards.forEach(function (card, i) {
      var d = Math.min(1, Math.abs(i - m.f));
      // Scale from the edge facing the active card so neighbours keep peeking in.
      card.style.transformOrigin = i < m.f ? "right center" : (i > m.f ? "left center" : "center center");
      card.style.transform = "scale(" + (1 - 0.2 * d) + ")";
      card.style.opacity = String(1 - 0.5 * d);
    });
    if (fill) fill.style.width = (m.p * 100) + "%";
    var idx = clamp(Math.round(m.f), 0, count - 1);
    if (idx !== currentIndex) {
      currentIndex = idx;
      if (countEl) countEl.textContent = String(idx + 1).padStart(2, "0") + " / " + String(count).padStart(2, "0");
      if (live) live.textContent = "Project " + (idx + 1) + " of " + count;
    }
    if (!snapScrolling && m.p > 0.02 && m.p < 0.98) {
      clearTimeout(snapTimer);
      snapTimer = setTimeout(function () {
        if (!snapScrolling) scrollToCard(Math.round(m.f), true);
      }, 160);
    }
  }

  function cancelSnap() {
    clearTimeout(snapTimer);
    snapTimer = null;
    if (snapScrolling) {
      clearTimeout(snapEndTimer);
      snapScrolling = false;
    }
  }

  function scrollToCard(i, isSnap) {
    var m = state();
    var idx = clamp(i, 0, count - 1);
    var targetY = window.pageYOffset + m.rect.top - m.stickyTop + (idx / (count - 1)) * m.runway;
    clearTimeout(snapTimer);
    snapTimer = null;
    if (isSnap) snapScrolling = true;
    window.scrollTo({ top: targetY, behavior: "smooth" });
    clearTimeout(snapEndTimer);
    snapEndTimer = setTimeout(function () { snapScrolling = false; schedule(); }, 520);
  }

  function onScroll() { schedule(); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule, { once: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(viewport);

  if (prev) prev.addEventListener("click", function () { cancelSnap(); scrollToCard(currentIndex - 1, false); });
  if (next) next.addEventListener("click", function () { cancelSnap(); scrollToCard(currentIndex + 1, false); });

  section.addEventListener("keydown", function (e) {
    if (!section.contains(document.activeElement)) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      cancelSnap();
      scrollToCard(currentIndex + (e.key === "ArrowRight" ? 1 : -1), false);
    }
  });

  // Horizontal wheel gestures -> vertical scroll
  section.addEventListener("wheel", function (e) {
    cancelSnap();
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      window.scrollBy(0, e.deltaX);
    }
  }, { passive: false });

  // Touch swipes -> vertical scroll
  var touchX = 0, touchY = 0;
  section.addEventListener("touchstart", function (e) {
    cancelSnap();
    if (e.touches.length === 1) { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }
  }, { passive: true });
  section.addEventListener("touchmove", function (e) {
    cancelSnap();
    if (e.touches.length !== 1) return;
    var dx = e.touches[0].clientX - touchX;
    var dy = e.touches[0].clientY - touchY;
    if (Math.abs(dx) > 1.2 * Math.abs(dy)) {
      e.preventDefault();
      window.scrollBy(0, -dx);
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }
  }, { passive: false });

  schedule();
})();
