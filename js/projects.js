/* Projects page: demo links + image slideshow/gallery + pinned carousel.
   EDIT HERE: paste a YouTube video ID or full YouTube URL for each project.
   Leave "" to keep "Watch demo" visible but show a "Demo video coming soon." toast. */
const VIDEOS = {
  "procureflow": "https://youtu.be/glknuqaXD_E",
  "voice-agent": "",
  "adk-orchestrator": "",
  "litellm-router": "https://youtu.be/YA0hBvSyYEA?si=cgjgRrT856qkQ2El",
  "gcp-mlops": "https://youtu.be/NbT7ObxC7BQ?si=WYqQO2gSAjQlJNTb",
  "lidar": "https://youtu.be/Vc7v4Qvs8Y8?si=rtTmPxyrpve5dpK8"
};

// One or more slides per project. "src" is shown in the card; "full" opens in the gallery.
const IMAGES = {
  "procureflow": [
    { src: "assets/procureflow-assets/procureflow.png", full: "assets/procureflow-assets/architecture-full.png", alt: "ProcureFlow architecture diagram", caption: "Architecture" },
    { src: "assets/procureflow-assets/request-lifecycle.png", full: "assets/procureflow-assets/request-lifecycle.png", alt: "ProcureFlow request lifecycle sequence diagram", caption: "Request lifecycle: request, approval pause, resume" }
  ],
  "voice-agent": [
    { src: "assets/projects/voice-agent.jpg", full: "assets/projects/voice-agent.jpg", alt: "Voice Agent project thumbnail", caption: "Overview" }
  ],
  "adk-orchestrator": [
    { src: "assets/projects/adk-orchestrator.jpg", full: "assets/projects/adk-orchestrator.jpg", alt: "ADK CX Support Orchestrator project thumbnail", caption: "Overview" }
  ],
  "litellm-router": [
    { src: "assets/litellm-assets/litellm-router.png", full: "assets/litellm-assets/architecture-full.png", alt: "LiteLLM Guardrail Router architecture diagram", caption: "Architecture" },
    { src: "assets/litellm-assets/fallback-flow.png", full: "assets/litellm-assets/fallback-flow.png", alt: "Request and fallback sequence diagram", caption: "Request flow and provider fallback" },
    { src: "assets/litellm-assets/guardrail-block.png", full: "assets/litellm-assets/guardrail-block.png", alt: "Swagger response showing a blocked prompt injection, HTTP 400", caption: "Prompt injection blocked with HTTP 400 and a reason" },
    { src: "assets/litellm-assets/guardrail-events.png", full: "assets/litellm-assets/guardrail-events.png", alt: "Swagger response showing the guardrail event log", caption: "Guardrail event log" }
  ],
  "gcp-mlops": [
    { src: "assets/gcp-assets/gcp-mlops-architecture.png", full: "assets/gcp-assets/architecture-full.png", alt: "GCP MLOps pipeline architecture diagram", caption: "Pipeline architecture: CI, Kubeflow pipeline on Vertex AI, monitoring" },
    { src: "assets/gcp-assets/offline-checks.png", full: "assets/gcp-assets/offline-checks.png", alt: "Terminal showing lint, tests, local training and offline pipeline compile passing", caption: "Offline verification: lint, tests, local training, pipeline compile" },
    { src: "assets/gcp-assets/compiled-pipeline.png", full: "assets/gcp-assets/compiled-pipeline.png", alt: "Compiled pipeline showing the deploy_model switch", caption: "Compiled pipeline: the deploy_model switch gates endpoint-create and model-deploy" },
    { src: "assets/gcp-assets/docker-run.png", full: "assets/gcp-assets/docker-run.png", alt: "Training container run with the same accuracy", caption: "Training container: same accuracy (0.9649)" },
    { src: "assets/gcp-assets/actions-run.png", full: "assets/gcp-assets/actions-run.png", alt: "GitHub Actions run list for the repository", caption: "GitHub Actions: the latest run passes" }
  ],
  "lidar": [
    { src: "assets/lidar-assets/lidar-architecture.png", full: "assets/lidar-assets/architecture-full.png", alt: "LiDAR Powerline Clearance pipeline diagram", caption: "Pipeline architecture" },
    { src: "assets/lidar-assets/usgs-clearance-map.png", full: "assets/lidar-assets/usgs-clearance-map.png", alt: "Map of flagged vegetation points under power lines on a real USGS LiDAR tile", caption: "Real USGS tile: flagged points on the map (17,009 points, 54 spans)" },
    { src: "assets/lidar-assets/usgs-worst-span.png", full: "assets/lidar-assets/usgs-worst-span.png", alt: "Worst span profile and plan view on real data", caption: "Real data: worst span profile and plan view" },
    { src: "assets/lidar-assets/demo-clearance-map.png", full: "assets/lidar-assets/demo-clearance-map.png", alt: "Map of the offline synthetic demo with flagged points", caption: "Offline synthetic demo: flagged points" },
    { src: "assets/lidar-assets/demo-worst-span.png", full: "assets/lidar-assets/demo-worst-span.png", alt: "Worst span profile in the synthetic demo", caption: "Offline synthetic demo: worst span (0.30 m)" }
  ]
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

  function youtubeUrl(id) { return "https://www.youtube.com/watch?v=" + encodeURIComponent(id); }

  /* ---------- Demo links (YouTube in new tab) + toast ---------- */
  var toastTimers = new WeakMap();
  function showToast(wrap) {
    var toast = wrap ? wrap.querySelector(".demo-toast") : null;
    if (!toast) return;
    toast.textContent = "Demo video coming soon.";
    toast.classList.add("show");
    clearTimeout(toastTimers.get(wrap));
    toastTimers.set(wrap, setTimeout(function () { toast.classList.remove("show"); }, 2500));
  }

  document.querySelectorAll("[data-demo-link]").forEach(function (a) {
    var slug = a.getAttribute("data-demo-link");
    var raw = VIDEOS[slug];
    var id = parseYouTubeId(raw);
    if (id) {
      var v = String(raw || "").trim();
      a.href = /^https?:\/\//i.test(v) ? v : youtubeUrl(id);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.removeAttribute("aria-disabled");
    } else {
      a.href = "#";
      a.setAttribute("aria-disabled", "true");
      a.addEventListener("click", function (e) {
        e.preventDefault();
        showToast(a.closest(".demo-link-wrap"));
      });
    }
  });

  /* ---------- Image slideshow + gallery ---------- */
  var galleryModal = document.getElementById("gallery-modal");
  var galleryImage = document.getElementById("gallery-image");
  var galleryCaption = document.getElementById("gallery-caption");
  var galleryCounter = document.getElementById("gallery-counter");
  var galleryDots = document.getElementById("gallery-dots");
  var galleryTitle = document.getElementById("gallery-modal-title");
  var galleryLive = document.getElementById("gallery-live");
  var galleryPrev = document.getElementById("gallery-prev");
  var galleryNext = document.getElementById("gallery-next");
  var galleryState = { slug: null, index: 0, slides: [] };
  var galleryLastTrigger = null;
  var galleryOpen = false;

  function getFocusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.disabled && el.offsetParent !== null && !el.hidden; });
  }
  function preload(src) { if (!src) return; var img = new Image(); img.src = src; }

  var slideshows = [];
  document.querySelectorAll(".best-card[data-slug]").forEach(function (card) {
    var slug = card.getAttribute("data-slug");
    var media = card.querySelector(".featured-media");
    if (!media) return;
    var slides = (IMAGES[slug] && IMAGES[slug].length) ? IMAGES[slug] : [{ src: "", full: "", alt: card.querySelector(".featured-title") ? card.querySelector(".featured-title").textContent : "Project image", caption: "Overview" }];
    var dotsWrap = media.querySelector(".slide-dots");
    var countText = media.querySelector(".image-count-text");
    var fallback = media.querySelector(".media-fallback");
    var firstImg = media.querySelector(".slide-layer img");

    // Normalize existing first image to config when available
    if (slides[0].src && firstImg) { firstImg.src = slides[0].src; firstImg.alt = slides[0].alt || ""; }

    // Build layers
    var layers = Array.prototype.slice.call(media.querySelectorAll(".slide-layer"));
    for (var i = 1; i < slides.length; i++) {
      var layer = document.createElement("span");
      layer.className = "slide-layer";
      var img = document.createElement("img");
      img.src = slides[i].src;
      img.alt = slides[i].alt || "";
      img.loading = "lazy";
      img.onerror = function () { this.style.display = "none"; };
      layer.appendChild(img);
      media.insertBefore(layer, dotsWrap || countText || null);
      layers.push(layer);
    }
    if (!slides[0].src && fallback) { fallback.style.display = "flex"; if (firstImg) firstImg.style.display = "none"; }

    // Dots
    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      slides.forEach(function (_, di) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slide-dot" + (di === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", "Show image " + (di + 1));
        dot.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); api.go(di, true); });
        dotsWrap.appendChild(dot);
      });
      dotsWrap.style.display = slides.length > 1 ? "" : "none";
    }
    if (countText) {
      countText.textContent = "View " + slides.length + " image" + (slides.length === 1 ? "" : "s");
      var pill = media.querySelector(".image-count-pill");
      if (pill) pill.style.display = slides.length > 1 ? "" : "none";
    }

    var api = {
      slug: slug, card: card, media: media, slides: slides, layers: layers, dots: dotsWrap ? Array.prototype.slice.call(dotsWrap.querySelectorAll(".slide-dot")) : [],
      index: 0, timer: null, hovering: false, active: false
    };
    api.show = function (n, announce) {
      api.index = (n + slides.length) % slides.length;
      api.layers.forEach(function (l, li) { l.classList.toggle("is-active", li === api.index); });
      api.dots.forEach(function (d, di) { d.classList.toggle("is-active", di === api.index); });
      preload((slides[(api.index + 1) % slides.length] || {}).src);
    };
    api.stop = function () { clearInterval(api.timer); api.timer = null; };
    api.canRun = function () { return !reduce && slides.length > 1 && api.active && !api.hovering && !galleryOpen; };
    api.start = function () {
      api.stop();
      if (!api.canRun()) return;
      api.timer = setInterval(function () { if (api.canRun()) api.show(api.index + 1); else api.stop(); }, 3500);
    };
    api.go = function (n, user) {
      api.show(n);
      if (user) { api.stop(); api.start(); }
    };
    api.setActive = function (on) {
      if (on === api.active) return;
      api.active = on;
      if (on) { api.show(0); api.start(); }
      else { api.stop(); api.show(0); }
    };

    media.addEventListener("mouseenter", function () { api.hovering = true; api.stop(); });
    media.addEventListener("mouseleave", function () { api.hovering = false; api.start(); });
    media.addEventListener("focusin", function () { api.hovering = true; api.stop(); });
    media.addEventListener("focusout", function () { api.hovering = false; api.start(); });
    media.addEventListener("click", function (e) {
      if (e.target.closest(".slide-dot")) return;
      e.preventDefault();
      openGallery(slug, api.index, media);
    });
    media.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      openGallery(slug, api.index, media);
    });

    // Default paused at first slide until activated.
    api.show(0);
    slideshows.push(api);
  });

  function setActiveBySlug(activeSlug) {
    slideshows.forEach(function (s) { s.setActive(s.slug === activeSlug); });
  }
  window.__setActiveSlideSlug = setActiveBySlug;
  window.__pauseSlideshows = function (paused) { galleryOpen = paused; slideshows.forEach(function (s) { if (paused) s.stop(); else if (s.active) s.start(); }); };

  // Mobile / reduced-motion fallback: activate the card that is >=60% visible.
  function enableMobileSlideObserver() {
    if ("IntersectionObserver" in window) {
      var vis = new Map();
      var mobObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { vis.set(entry.target.getAttribute("data-slug"), entry.intersectionRatio); });
        var best = null, bestR = 0;
        vis.forEach(function (r, slug) { if (r > bestR) { bestR = r; best = slug; } });
        setActiveBySlug(bestR >= 0.6 ? best : null);
      }, { threshold: [0, 0.25, 0.6, 0.9] });
      document.querySelectorAll(".best-card[data-slug]").forEach(function (c) { mobObs.observe(c); });
    } else {
      setActiveBySlug(slideshows[0] ? slideshows[0].slug : null);
    }
  }
  if (small) enableMobileSlideObserver();

  /* ---------- Gallery modal ---------- */
  function renderGallery() {
    var slides = galleryState.slides;
    var s = slides[galleryState.index];
    if (!s) return;
    galleryImage.src = s.full || s.src;
    galleryImage.alt = s.alt || "";
    galleryCaption.textContent = s.caption || "";
    galleryCounter.textContent = (galleryState.index + 1) + " / " + slides.length;
    var many = slides.length > 1;
    galleryPrev.hidden = !many;
    galleryNext.hidden = !many;
    galleryDots.innerHTML = "";
    if (many) {
      slides.forEach(function (_, di) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "gallery-dot" + (di === galleryState.index ? " is-active" : "");
        dot.setAttribute("aria-label", "Go to image " + (di + 1));
        dot.addEventListener("click", function () { galleryState.index = di; renderGallery(); });
        galleryDots.appendChild(dot);
      });
    }
    if (galleryLive) galleryLive.textContent = "Image " + (galleryState.index + 1) + " of " + slides.length + (s.caption ? ": " + s.caption : "");
  }
  function openGallery(slug, index, trigger) {
    if (!galleryModal) return;
    var slides = (IMAGES[slug] && IMAGES[slug].length) ? IMAGES[slug] : [];
    if (!slides.length) return;
    galleryState = { slug: slug, index: Math.max(0, Math.min(index || 0, slides.length - 1)), slides: slides };
    galleryLastTrigger = trigger || document.activeElement;
    var card = document.querySelector('.best-card[data-slug="' + slug + '"]');
    var name = card && card.querySelector(".featured-title") ? card.querySelector(".featured-title").textContent : "Project";
    galleryTitle.textContent = name;
    galleryModal.querySelector(".gallery-dialog").setAttribute("aria-label", name + " images");
    renderGallery();
    galleryModal.classList.add("open");
    galleryModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    window.__pauseSlideshows(true);
    var closeBtn = galleryModal.querySelector("[data-close-gallery]");
    if (closeBtn) closeBtn.focus();
  }
  function closeGallery() {
    if (!galleryModal || !galleryModal.classList.contains("open")) return;
    galleryModal.classList.remove("open");
    galleryModal.setAttribute("aria-hidden", "true");
    galleryImage.removeAttribute("src");
    document.body.style.overflow = "";
    window.__pauseSlideshows(false);
    if (galleryLastTrigger && typeof galleryLastTrigger.focus === "function") galleryLastTrigger.focus();
  }
  function galleryStep(dir) {
    var len = galleryState.slides.length;
    if (len < 2) return;
    galleryState.index = (galleryState.index + dir + len) % len;
    renderGallery();
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-close-gallery]")) { e.preventDefault(); closeGallery(); }
  });
  if (galleryPrev) galleryPrev.addEventListener("click", function () { galleryStep(-1); });
  if (galleryNext) galleryNext.addEventListener("click", function () { galleryStep(1); });

  document.addEventListener("keydown", function (e) {
    if (!galleryModal || !galleryModal.classList.contains("open")) return;
    if (e.key === "Escape") { e.preventDefault(); closeGallery(); return; }
    if (e.key === "ArrowLeft") { e.preventDefault(); galleryStep(-1); return; }
    if (e.key === "ArrowRight") { e.preventDefault(); galleryStep(1); return; }
    if (e.key === "Tab") {
      var f = getFocusable(galleryModal);
      if (!f.length) { e.preventDefault(); return; }
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  // Touch swipe in gallery
  var gTouchX = 0, gTouchY = 0;
  if (galleryModal) {
    galleryModal.addEventListener("touchstart", function (e) { if (e.touches.length === 1) { gTouchX = e.touches[0].clientX; gTouchY = e.touches[0].clientY; } }, { passive: true });
    galleryModal.addEventListener("touchend", function (e) {
      if (!galleryModal.classList.contains("open") || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - gTouchX;
      var dy = e.changedTouches[0].clientY - gTouchY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { if (dx < 0) galleryStep(1); else galleryStep(-1); }
    }, { passive: true });
  }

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

  /* ---------- Best work card inner entrance ---------- */
  if (!reduce) {
    var sectionForAnim = document.getElementById("best-work");
    if (sectionForAnim) {
      var inners = Array.prototype.slice.call(sectionForAnim.querySelectorAll(".best-card-inner"));
      var revealInners = function () {
        inners.forEach(function (el, i) {
          el.style.transitionDelay = (i * 130) + "ms";
          el.classList.add("in-view");
        });
      };
      var hideInners = function () {
        inners.forEach(function (el) { el.classList.remove("in-view"); });
      };
      if ("IntersectionObserver" in window) {
        var innerObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.12) revealInners();
            else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) hideInners();
          });
        }, { threshold: [0, 0.12] });
        innerObs.observe(sectionForAnim);
      } else { revealInners(); }
    }
  }

  /* ---------- More-projects block entrance ---------- */
  var blocks = Array.prototype.slice.call(document.querySelectorAll(".cat-block"));
  if (!reduce && blocks.length) {
    var blockMeta = blocks.map(function (block) {
      var cards = Array.prototype.slice.call(block.querySelectorAll(".project-card"));
      var maxCardDelay = 0;
      cards.forEach(function (card, i) {
        var delay = i * 200;
        card.style.setProperty("--card-delay", delay + "ms");
        if (delay > maxCardDelay) maxCardDelay = delay;
      });
      return {
        el: block,
        isLeft: block.classList.contains("cat-left"),
        intersecting: false,
        ratio: 0,
        suppressUp: false,
        hideTimer: null,
        hideDelay: Math.max(1000, maxCardDelay + 900) + 200
      };
    });
    var lastBlockScrollY = window.pageYOffset || 0;
    var blockScrollUp = false;

    var clearHideTimer = function (m) {
      if (m.hideTimer) { clearTimeout(m.hideTimer); m.hideTimer = null; }
    };
    var scheduleVanish = function (m) {
      if (m.hideTimer || !m.isLeft) return;
      m.hideTimer = setTimeout(function () {
        m.hideTimer = null;
        if (blockScrollUp && m.el.classList.contains("in-view") && m.el.classList.contains("dir-up")) {
          m.el.classList.remove("in-view");
          m.suppressUp = true;
        }
      }, m.hideDelay);
    };
    var syncBlock = function (m) {
      var block = m.el;
      var inView = block.classList.contains("in-view");
      if (blockScrollUp) {
        if (!m.intersecting) {
          clearHideTimer(m);
          m.suppressUp = false;
          block.classList.remove("in-view");
          block.classList.add("dir-up");
          return;
        }
        if (!m.isLeft) m.suppressUp = false;
        if (inView) {
          if (block.classList.contains("dir-up")) scheduleVanish(m);
          return;
        }
        if (!m.suppressUp) {
          if (!block.classList.contains("dir-up")) {
            block.classList.add("dir-up");
            if (m.ratio >= 0.25) void block.offsetWidth;
          }
          if (m.ratio >= 0.25) {
            block.classList.add("in-view");
            scheduleVanish(m);
          }
        }
      } else {
        clearHideTimer(m);
        m.suppressUp = false;
        block.classList.remove("dir-up");
        if (!m.intersecting) {
          block.classList.remove("in-view");
        } else if (!inView && m.ratio >= 0.25) {
          block.classList.add("in-view");
        }
      }
    };
    window.addEventListener("scroll", function () {
      var y = window.pageYOffset || 0;
      if (Math.abs(y - lastBlockScrollY) > 0.5) {
        blockScrollUp = y < lastBlockScrollY;
        lastBlockScrollY = y;
      }
      blockMeta.forEach(syncBlock);
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      var blockObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          for (var i = 0; i < blockMeta.length; i++) {
            if (blockMeta[i].el === entry.target) {
              blockMeta[i].intersecting = entry.isIntersecting;
              blockMeta[i].ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
              syncBlock(blockMeta[i]);
              break;
            }
          }
        });
      }, { threshold: [0, 0.25] });
      blocks.forEach(function (block) { blockObs.observe(block); });
    } else {
      blocks.forEach(function (block) { block.classList.add("in-view"); });
    }
  }

  /* ---------- Best work pinned horizontal carousel (desktop only) ---------- */
  var section = document.getElementById("best-work");
  var sticky = section ? section.querySelector(".bw-sticky") : null;
  var viewport = document.getElementById("bw-viewport");
  var track = document.getElementById("best-track");
  if (!section || !sticky || !viewport || !track || small) { if (reduce && !small) enableMobileSlideObserver(); return; }
  if (reduce) { enableMobileSlideObserver(); return; }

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
    var sectionInView = (m.rect.bottom > m.stickyTop && m.rect.top < window.innerHeight);
    if (window.__setActiveSlideSlug) window.__setActiveSlideSlug(sectionInView ? (cards[idx] ? cards[idx].getAttribute("data-slug") : null) : null);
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
