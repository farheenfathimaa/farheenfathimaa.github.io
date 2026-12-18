/* Projects page: video config + lightbox.
   EDIT HERE: paste a YouTube video ID or full YouTube URL for each project.
   Leave "" to show "Demo coming soon" (no play button / no watch button). */
const VIDEOS = {
  "procureflow": "",
  "voice-agent": "",
  "adk-orchestrator": "",
  "litellm-router": "",
  "gcp-mlops": ""
};

(function () {
  function parseYouTubeId(value) {
    if (!value) return "";
    var v = String(value).trim();
    if (!v) return "";
    // Plain ID
    if (/^[a-zA-Z0-9_-]{6,}$/.test(v) && v.indexOf("http") !== 0 && v.indexOf("/") === -1 && v.indexOf("=") === -1) return v;
    try {
      var u = new URL(v);
      if (u.hostname.indexOf("youtu.be") !== -1) return u.pathname.replace(/^\//, "").split("/")[0] || "";
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      var m = u.pathname.match(/\/embed\/([^/?#]+)/);
      if (m) return m[1];
    } catch (e) { /* ignore */ }
    // Fallback: extract v= from string
    var m2 = v.match(/[?&]v=([^&#]+)/);
    if (m2) return m2[1];
    return v;
  }

  var modal = document.getElementById("video-modal");
  var slot = document.getElementById("video-frame-slot");
  var titleEl = document.getElementById("video-modal-title");
  if (!modal || !slot) return;

  var lastTrigger = null;

  function hasVideo(slug) {
    return !!parseYouTubeId(VIDEOS[slug]);
  }

  // Wire up rows: show/hide play + watch button based on config
  document.querySelectorAll(".featured-row[data-slug]").forEach(function (row) {
    var slug = row.getAttribute("data-slug");
    var media = row.querySelector(".featured-media");
    var play = row.querySelector(".play-btn");
    var watch = row.querySelector(".watch-btn");
    var soon = row.querySelector(".demo-soon");
    var ok = hasVideo(slug);
    if (play) play.style.display = ok ? "" : "none";
    if (watch) watch.hidden = !ok;
    if (soon) soon.hidden = ok;
    if (media) {
      if (ok) {
        media.setAttribute("data-video-trigger", slug);
        media.disabled = false;
        media.setAttribute("aria-label", "Play " + (row.querySelector(".featured-title") ? row.querySelector(".featured-title").textContent : "project") + " demo video");
      } else {
        media.removeAttribute("data-video-trigger");
        media.disabled = true;
        media.setAttribute("aria-hidden", "true");
        media.setAttribute("tabindex", "-1");
        media.style.cursor = "default";
      }
    }
  });

  function getFocusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }

  function openVideo(slug, trigger) {
    var id = parseYouTubeId(VIDEOS[slug]);
    if (!id) return;
    lastTrigger = trigger || document.activeElement;
    var row = document.querySelector('.featured-row[data-slug="' + slug + '"]');
    var name = row && row.querySelector(".featured-title") ? row.querySelector(".featured-title").textContent : "Project demo";
    titleEl.textContent = name;
    slot.innerHTML = "";
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
    iframe.title = name + " demo video";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.setAttribute("allowfullscreen", "");
    slot.appendChild(iframe);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var closeBtn = modal.querySelector(".video-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeVideo() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    slot.innerHTML = ""; // remove iframe so video stops
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  document.addEventListener("click", function (e) {
    var trigger = e.target.closest("[data-video-trigger]");
    if (trigger) {
      var slug = trigger.getAttribute("data-video-trigger");
      if (hasVideo(slug)) {
        e.preventDefault();
        openVideo(slug, trigger);
      }
      return;
    }
    if (e.target.closest("[data-close-video]")) {
      e.preventDefault();
      closeVideo();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeVideo();
      return;
    }
    if (e.key === "Tab") {
      var focusable = getFocusable(modal);
      if (!focusable.length) { e.preventDefault(); return; }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Gold mouse-follow spotlight for featured rows and project cards (same as skills rows)
  var canHover = window.matchMedia("(hover:hover)").matches;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canHover && !reduce) {
    document.querySelectorAll(".featured-row, .project-card").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--x", (e.clientX - r.left) + "px");
        el.style.setProperty("--y", (e.clientY - r.top) + "px");
      });
    });
  }
})();
