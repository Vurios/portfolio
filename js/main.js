/* Adrian Kim P. De Guzman — portfolio
   KIM, Nº 01. Media (carousels and films), the viewer, certificates, the
   day and night editions, the contents overlay, the resume viewer, the copy
   button, back to the cover, the cover's hinge and drifting layers, and the
   running head's folio readout. Image and film lists live in js/images.js
   (loaded first).
   No dependencies. The page reads fine without this file. */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function el(tag, cls, attrs) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
      }
    }
    return node;
  }

  function iconSvg(id, extra) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon" + (extra ? " " + extra : ""));
    svg.setAttribute("aria-hidden", "true");
    var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + id);
    svg.appendChild(use);
    return svg;
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  /* A film element with its caption tracks. Loads nothing until it plays. */
  function makeVideo(it, cls) {
    var v = el("video", cls || null, { controls: "", playsinline: "", preload: "none" });
    if (it.poster) v.setAttribute("poster", it.poster);
    v.setAttribute("aria-label", it.alt || "Film");
    (it.tracks || []).forEach(function (t) {
      var tr = el("track", null, { kind: "subtitles", src: t.src, srclang: t.srclang || "en", label: t.label || t.srclang });
      if (t.default) tr.setAttribute("default", "");
      v.appendChild(tr);
    });
    v.src = it.src;
    return v;
  }

  /* ---------------------------------------------------------------- viewer */
  var box = buildViewer();

  function buildViewer() {
    var node = el("div", "lightbox", { role: "dialog", "aria-modal": "true", "aria-label": "Viewer", hidden: "hidden" });
    var backdrop = el("div", "lightbox__backdrop");
    var stage = el("div", "lightbox__stage");
    var fig = el("figure", "lightbox__figure");
    var img = el("img", "lightbox__img", { alt: "", decoding: "async" });
    var cap = el("figcaption", "lightbox__cap");
    var title = el("span", "lightbox__title");
    var text = el("span", "lightbox__text");
    var count = el("span", "lightbox__count");
    var video = null;
    cap.appendChild(title);
    cap.appendChild(text);
    cap.appendChild(count);
    fig.appendChild(img);
    fig.appendChild(cap);
    stage.appendChild(fig);

    var rail = el("div", "lightbox__thumbs", { role: "tablist", "aria-label": "Choose image" });
    stage.appendChild(rail);

    var close = el("button", "btn btn--icon lightbox__close", { type: "button", "aria-label": "Close viewer" });
    close.appendChild(iconSvg("i-close"));
    var prev = el("button", "btn btn--icon lightbox__btn lightbox__btn--prev", { type: "button", "aria-label": "Previous" });
    prev.appendChild(iconSvg("i-arrow-left"));
    var next = el("button", "btn btn--icon lightbox__btn lightbox__btn--next", { type: "button", "aria-label": "Next" });
    next.appendChild(iconSvg("i-arrow-right"));

    node.appendChild(backdrop);
    node.appendChild(stage);
    node.appendChild(close);
    node.appendChild(prev);
    node.appendChild(next);
    document.body.appendChild(node);

    var state = { items: [], index: 0, opener: null, title: "", onClose: null };
    var thumbEls = [];

    function dropVideo() {
      if (!video) return;
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
      video = null;
    }

    function buildThumbs() {
      rail.textContent = "";
      thumbEls = [];
      var wanted = state.items.length >= 3;
      rail.hidden = !wanted;
      if (!wanted) return;
      state.items.forEach(function (it, i) {
        var b = el("button", "lightbox__thumb" + (it.type === "film" ? " lightbox__thumb--film" : ""), {
          type: "button",
          role: "tab",
          "aria-label": (it.type === "film" ? "Film, " : "Image ") + (i + 1) + " of " + state.items.length
        });
        b.appendChild(el("img", null, { src: it.poster || it.src, alt: "", loading: "lazy", decoding: "async" }));
        b.addEventListener("click", function () {
          show(i);
        });
        rail.appendChild(b);
        thumbEls.push(b);
      });
    }

    function focusables() {
      var list = [close, prev, next];
      if (video) list.push(video);
      return list.concat(thumbEls).filter(function (b) {
        return !b.hidden && b.offsetParent !== null;
      });
    }

    function show(n) {
      var total = state.items.length;
      state.index = ((n % total) + total) % total;
      var it = state.items[state.index];
      dropVideo();
      if (it.type === "film") {
        img.hidden = true;
        img.removeAttribute("src");
        video = makeVideo(it, "lightbox__video");
        fig.insertBefore(video, cap);
      } else {
        img.hidden = false;
        img.setAttribute("src", it.src);
        img.setAttribute("alt", it.alt);
        if (it.w && it.h) {
          img.setAttribute("width", it.w);
          img.setAttribute("height", it.h);
        } else {
          img.removeAttribute("width");
          img.removeAttribute("height");
        }
      }
      title.textContent = state.title || "";
      // A caption that only repeats the title says nothing new
      text.textContent = it.caption && it.caption !== state.title ? it.caption : "";
      count.textContent = total > 1 ? pad2(state.index + 1) + " / " + pad2(total) : "";
      title.hidden = !title.textContent;
      text.hidden = !text.textContent;
      count.hidden = !count.textContent;
      cap.hidden = title.hidden && text.hidden && count.hidden;
      prev.hidden = next.hidden = total < 2;
      for (var i = 0; i < thumbEls.length; i++) {
        if (i === state.index) thumbEls[i].setAttribute("aria-current", "true");
        else thumbEls[i].removeAttribute("aria-current");
      }
      if (thumbEls[state.index] && thumbEls[state.index].scrollIntoView) {
        thumbEls[state.index].scrollIntoView({ block: "nearest", inline: "center" });
      }
    }

    function open(items, index, opener, opts) {
      if (!items.length) return;
      state.items = items;
      state.opener = opener || null;
      state.title = (opts && opts.title) || "";
      state.onClose = (opts && opts.onClose) || null;
      buildThumbs();
      node.hidden = false;
      document.body.classList.add("is-lightboxed");
      show(index || 0);
      close.focus();
    }

    function shut() {
      dropVideo();
      node.hidden = true;
      document.body.classList.remove("is-lightboxed");
      img.removeAttribute("src");
      if (state.onClose) state.onClose(state.index);
      if (state.opener && document.contains(state.opener)) state.opener.focus();
      state.opener = null;
      state.onClose = null;
    }

    close.addEventListener("click", shut);
    backdrop.addEventListener("click", shut);
    stage.addEventListener("click", function (e) {
      if (e.target === stage || e.target === fig) shut();
    });
    img.addEventListener("mousedown", function (e) {
      if (e.detail > 1) e.preventDefault();
    });
    node.addEventListener("dblclick", function (e) {
      if (e.target !== video) e.preventDefault();
    });
    prev.addEventListener("click", function () {
      show(state.index - 1);
    });
    next.addEventListener("click", function () {
      show(state.index + 1);
    });
    document.addEventListener("keydown", function (e) {
      if (node.hidden) return;
      var inVideo = video && document.activeElement === video;
      if (e.key === "Escape") {
        e.preventDefault();
        shut();
      } else if (e.key === "ArrowLeft" && !inVideo) {
        e.preventDefault();
        show(state.index - 1);
      } else if (e.key === "ArrowRight" && !inVideo) {
        e.preventDefault();
        show(state.index + 1);
      } else if (e.key === "Tab") {
        var list = focusables();
        if (!list.length) return;
        var at = list.indexOf(document.activeElement);
        e.preventDefault();
        var step = e.shiftKey ? -1 : 1;
        var to = (((at < 0 ? 0 : at + step) % list.length) + list.length) % list.length;
        list[to].focus();
      }
    });

    swipe(stage, function (dir) {
      if (state.items.length > 1) show(state.index + dir);
    });

    return { open: open };
  }

  /* Horizontal swipe on a node; calls back with +1 (next) or -1 (prev). */
  function swipe(node, onSwipe) {
    var startX = null;
    var startY = null;
    node.addEventListener(
      "pointerdown",
      function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target && e.target.tagName === "VIDEO") return;
        startX = e.clientX;
        startY = e.clientY;
      },
      { passive: true }
    );
    node.addEventListener(
      "pointerup",
      function (e) {
        if (startX === null) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        startX = startY = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 1 : -1);
      },
      { passive: true }
    );
    node.addEventListener("pointercancel", function () {
      startX = startY = null;
    });
    node.style.touchAction = "pan-y";
  }

  /* ----------------------------------------------------------------- media */
  function placeholder() {
    return el("span", "thumb__ph", { "aria-hidden": "true" });
  }

  /* Accepts a path string or the full record js/images.js writes. */
  function normalize(entry, i, altBase) {
    var e = typeof entry === "string" ? { src: entry } : entry;
    return {
      type: e.type === "film" ? "film" : "image",
      src: e.src,
      poster: e.poster || "",
      tracks: e.tracks || [],
      duration: e.duration || "",
      w: e.w || 0,
      h: e.h || 0,
      alt: e.alt || altBase + " " + (i + 1),
      pos: e.pos || "",
      caption: e.caption || ""
    };
  }

  function buildPlate(host, item) {
    var altBase = host.getAttribute("data-alt") || "Image";
    var list = (item && item.images) || [];
    var title = (item && item.title) || altBase;
    var track = el("div", "carousel__track");
    host.appendChild(track);

    var sources = [];
    for (var s = 0; s < list.length; s++) sources.push(normalize(list[s], s, altBase));

    // Probe every file (a film by its poster); keep what actually loads, so
    // a project can be listed before its pictures exist.
    var loaded = [];
    var pending = sources.length;
    if (!pending) return finish();
    sources.forEach(function (entry, i) {
      var probe = new Image();
      probe.onload = function () {
        entry.index = i;
        loaded.push(entry);
        done();
      };
      probe.onerror = done;
      probe.src = entry.type === "film" ? entry.poster : entry.src;
    });
    function done() {
      pending -= 1;
      if (pending === 0) finish();
    }

    function finish() {
      loaded.sort(function (a, b) {
        return a.index - b.index;
      });
      if (!loaded.length) {
        var only = el("div", "carousel__slide");
        only.appendChild(placeholder());
        track.appendChild(only);
        host.setAttribute("role", "img");
        host.setAttribute("aria-label", altBase + ": no images yet");
        return;
      }

      var slides = [];
      var index = 0;
      var goTo = null;

      loaded.forEach(function (it, n) {
        var slide = el("div", "carousel__slide", { role: "group", "aria-roledescription": "slide" });
        slide.setAttribute("aria-label", n + 1 + " of " + loaded.length);
        var still = it.type === "film" ? it.poster : it.src;
        var attrs = { src: still, alt: it.alt, loading: n === 0 ? "eager" : "lazy", decoding: "async" };
        if (it.w && it.h) {
          attrs.width = it.w;
          attrs.height = it.h;
        }
        var img = el("img", null, attrs);
        if (it.pos) img.style.objectPosition = it.pos;
        slide.appendChild(placeholder());
        slide.appendChild(img);
        if (it.type === "film") {
          var play = el("button", "film__play", { type: "button", "aria-label": "Play " + (it.caption || "film") + ": " + title });
          var chip = el("span", "film__chip", { "aria-hidden": "true" });
          var mark = el("span", "film__play-mark");
          mark.appendChild(iconSvg("i-play", "icon--fill"));
          var txt = el("span", "film__play-text");
          txt.textContent = "Play " + (it.caption ? it.caption.charAt(0).toLowerCase() + it.caption.slice(1) : "film");
          chip.appendChild(mark);
          chip.appendChild(txt);
          play.appendChild(chip);
          slide.appendChild(play);
          play.addEventListener("click", function () {
            startFilm(slide, it);
          });
        }
        track.appendChild(slide);
        slides.push(slide);
      });

      function startFilm(slide, it) {
        var v = slide.querySelector("video");
        if (!v) {
          v = makeVideo(it);
          v.setAttribute("preload", "auto");
          var still = slide.querySelector("img");
          if (still) still.replaceWith(v);
          else slide.appendChild(v);
          var play = slide.querySelector(".film__play");
          if (play) play.remove();
          slide.classList.add("is-playing");
        }
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
        v.focus({ preventScroll: true });
      }

      function pauseFilms() {
        for (var i = 0; i < slides.length; i++) {
          var v = slides[i].querySelector("video");
          if (v && !v.paused) v.pause();
        }
      }

      // The bar under the media: slide count, caption, arrows
      var plate = host.closest(".plate");
      var bar = null;
      var countEl = null;
      var capEl = null;
      if (plate) {
        bar = el("div", "plate__bar");
        countEl = el("span", "plate__count");
        capEl = el("span", "plate__cap");
        bar.appendChild(countEl);
        bar.appendChild(capEl);
        plate.appendChild(bar);
      }

      function label(n) {
        if (countEl) countEl.textContent = loaded.length > 1 ? pad2(n + 1) + "/" + pad2(loaded.length) : "";
        if (capEl) capEl.textContent = loaded[n].caption || "";
        if (bar) bar.hidden = !countEl.textContent && !capEl.textContent;
      }
      label(0);

      // Image slides enlarge into the viewer; films play where they are
      var zoom = el("button", "carousel__zoom", { type: "button" });
      host.appendChild(zoom);
      function syncZoom() {
        var film = loaded[index].type === "film";
        zoom.hidden = film;
        zoom.setAttribute("aria-label", "Enlarge " + title + (loaded.length > 1 ? ", image " + (index + 1) + " of " + loaded.length : ""));
      }
      syncZoom();
      var viaPointer = false;
      zoom.addEventListener("pointerdown", function () {
        viaPointer = true;
      });
      zoom.addEventListener("blur", function () {
        viaPointer = false;
      });
      zoom.addEventListener("click", function () {
        var byMouse = viaPointer;
        pauseFilms();
        box.open(loaded, index, byMouse ? null : zoom, {
          title: title,
          onClose: function (n) {
            if (goTo) goTo(n);
          }
        });
      });

      function onChange(n) {
        index = n;
        pauseFilms();
        label(n);
        syncZoom();
      }

      if (loaded.length > 1) {
        goTo = enableControls(host, track, bar, loaded.length, altBase, onChange);
      }

      host.__playFilm = function () {
        for (var i = 0; i < loaded.length; i++) {
          if (loaded[i].type === "film") {
            if (goTo) goTo(i);
            startFilm(slides[i], loaded[i]);
            return true;
          }
        }
        return false;
      };
    }
  }

  function enableControls(host, track, bar, count, altBase, onChange) {
    var index = 0;
    host.setAttribute("tabindex", "0");
    host.setAttribute("role", "region");
    host.setAttribute("aria-roledescription", "carousel");
    host.setAttribute("aria-label", altBase + ", " + count + " images and films");

    var prev = el("button", "btn btn--icon btn--sm plate__btn", { type: "button", "aria-label": "Previous" });
    prev.appendChild(iconSvg("i-arrow-left"));
    var next = el("button", "btn btn--icon btn--sm plate__btn", { type: "button", "aria-label": "Next" });
    next.appendChild(iconSvg("i-arrow-right"));
    if (bar) {
      var nav = el("span", "plate__nav");
      nav.appendChild(prev);
      nav.appendChild(next);
      bar.appendChild(nav);
    }

    function go(n) {
      index = ((n % count) + count) % count;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      onChange(index);
    }

    prev.addEventListener("click", function () {
      go(index - 1);
    });
    next.addEventListener("click", function () {
      go(index + 1);
    });
    host.addEventListener("keydown", function (e) {
      if (e.target && e.target.tagName === "VIDEO") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(index - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(index + 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        go(0);
      } else if (e.key === "End") {
        e.preventDefault();
        go(count - 1);
      }
    });
    swipe(host, function (dir) {
      go(index + dir);
    });
    return go;
  }

  var hosts = document.querySelectorAll("[data-carousel]");
  for (var h = 0; h < hosts.length; h++) {
    var key = hosts[h].getAttribute("data-carousel").split(":");
    var group = (typeof IMAGES === "object" && IMAGES[key[0]]) || {};
    buildPlate(hosts[h], group[key[1]]);
  }

  /* "Watch the trailer" and "Watch the launch film" play the film in place */
  var players = document.querySelectorAll("[data-play]");
  for (var pl = 0; pl < players.length; pl++) {
    players[pl].addEventListener("click", function () {
      var host = document.querySelector('[data-carousel="' + this.getAttribute("data-play") + '"]');
      if (!host || typeof host.__playFilm !== "function") return;
      var r = host.getBoundingClientRect();
      var fits = r.top >= 0 && r.bottom <= window.innerHeight;
      if (!fits) host.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
      host.__playFilm();
    });
  }

  /* ---------------------------------------------------------- certificates */
  // Every certificate (and internship certificate) is a button that opens it
  // in the viewer. A file that is not supplied yet leaves its button inert.
  var papers = document.querySelectorAll("[data-paper]");
  for (var pa = 0; pa < papers.length; pa++) {
    (function (btn) {
      var img = btn.querySelector("img");
      if (!img) return;
      var byPointer = false;
      var named = btn.querySelector(".cert__title");
      var issuer = btn.querySelector(".cert__issuer");
      var cap = btn.querySelector(".paper__cap");
      function missing() {
        return !!btn.querySelector(".thumb--missing") || (img.complete && img.naturalWidth === 0);
      }
      function sync() {
        btn.disabled = missing();
      }
      img.addEventListener("error", sync);
      img.addEventListener("load", sync);
      if (img.complete) sync();
      btn.setAttribute("aria-label", "Read: " + (named ? named.textContent + ", " + (issuer ? issuer.textContent : "") : img.getAttribute("alt")));
      btn.addEventListener("pointerdown", function () {
        byPointer = true;
      });
      btn.addEventListener("blur", function () {
        byPointer = false;
      });
      btn.addEventListener("click", function () {
        if (missing()) return;
        box.open(
          [
            {
              type: "image",
              src: img.getAttribute("src"),
              alt: img.getAttribute("alt") || "",
              caption: issuer ? issuer.textContent : cap ? cap.textContent.trim() : "",
              w: img.naturalWidth || parseInt(img.getAttribute("width"), 10) || 0,
              h: img.naturalHeight || parseInt(img.getAttribute("height"), 10) || 0
            }
          ],
          0,
          byPointer ? null : btn,
          { title: named ? named.textContent : img.getAttribute("alt") || "" }
        );
      });
    })(papers[pa]);
  }

  /* ------------------------------------------------ the day and night editions */
  // The night edition (dark) by default; the choice is kept under "theme".
  var toggles = document.querySelectorAll("[data-theme-toggle]");
  var themeLabels = document.querySelectorAll("[data-theme-label]");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0c0c0f" : "#f0f0ed");
    var label = theme === "dark" ? "Switch to the day edition" : "Switch to the night edition";
    for (var i = 0; i < toggles.length; i++) toggles[i].setAttribute("aria-label", label);
    for (var j = 0; j < themeLabels.length; j++) themeLabels[j].textContent = theme === "dark" ? "Day edition" : "Night edition";
  }
  function applyTheme(theme, animate) {
    if (!animate || reduceMotion.matches) return setTheme(theme);
    if (typeof document.startViewTransition === "function") {
      window.__themeTransitioning = true;
      var tr = document.startViewTransition(function () {
        setTheme(theme);
      });
      tr.finished.finally(function () {
        window.__themeTransitioning = false;
      });
      return;
    }
    root.classList.add("theme-transition");
    window.setTimeout(function () {
      root.classList.remove("theme-transition");
    }, 460);
    setTheme(theme);
  }
  for (var tg = 0; tg < toggles.length; tg++) {
    toggles[tg].addEventListener("click", function () {
      if (window.__themeTransitioning) return;
      var next = currentTheme() === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
      applyTheme(next, true);
    });
  }
  applyTheme(currentTheme(), false);

  /* ------------------------------------------------------ contents overlay */
  var menu = document.getElementById("menu");
  var openers = document.querySelectorAll("[data-menu-open]");
  var closeBtn = menu && menu.querySelector("[data-menu-close]");
  var resume = document.getElementById("resume");
  var lastFocus = null;

  function menuOpen() {
    return !!menu && menu.getAttribute("data-open") === "true";
  }
  function setMenu(open) {
    if (!menu) return;
    menu.setAttribute("data-open", open ? "true" : "false");
    menu.inert = !open;
    for (var i = 0; i < openers.length; i++) openers[i].setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      lastFocus = document.activeElement;
      var here = menu.querySelector(".toc__link[aria-current]") || menu.querySelector(".toc__link") || closeBtn;
      if (here) here.focus({ preventScroll: true });
    } else if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
  }
  if (menu) {
    menu.inert = true;
    for (var op = 0; op < openers.length; op++) {
      openers[op].addEventListener("click", function () {
        setMenu(true);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setMenu(false);
      });
    }
    menu.addEventListener("click", function (e) {
      if (e.target === menu) return setMenu(false);
      var a = e.target.closest ? e.target.closest("a[href^='#'], a[href^='mailto:']") : null;
      if (a) setMenu(false);
    });
    // Esc closes the contents; the viewer and the resume handle their own
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || e.defaultPrevented || !menuOpen()) return;
      e.preventDefault();
      setMenu(false);
    });
    menu.addEventListener("keydown", function (e) {
      if (!menuOpen()) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        var links = Array.prototype.slice.call(menu.querySelectorAll(".toc__link"));
        var at = links.indexOf(document.activeElement);
        if (at < 0) return;
        e.preventDefault();
        links[(at + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length].focus();
        return;
      }
      if (e.key !== "Tab") return;
      var focusable = Array.prototype.filter.call(menu.querySelectorAll("a[href], button:not([disabled])"), function (n) {
        return n.offsetParent !== null;
      });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ----------------------------------------------------------- resume viewer */
  // On screens with a pointer the PDF opens in a dialog; phones open the file.
  var resumeFrame = resume && resume.querySelector(".resume__frame");
  var resumeInline = window.matchMedia("(min-width: 768px) and (hover: hover)");
  if (resume && typeof resume.showModal === "function") {
    var resumeOpeners = document.querySelectorAll("[data-resume-open]");
    for (var ro = 0; ro < resumeOpeners.length; ro++) {
      resumeOpeners[ro].addEventListener("click", function (e) {
        if (!resumeInline.matches) return;
        e.preventDefault();
        if (menuOpen()) setMenu(false);
        if (!resumeFrame.src) resumeFrame.src = resumeFrame.getAttribute("data-src");
        resume.showModal();
        document.body.style.overflow = "hidden";
      });
    }
    var closers = resume.querySelectorAll("[data-resume-close]");
    for (var rc = 0; rc < closers.length; rc++) {
      closers[rc].addEventListener("click", function () {
        resume.close();
      });
    }
    resume.addEventListener("close", function () {
      document.body.style.overflow = "";
    });
    resume.addEventListener("click", function (e) {
      if (e.target === resume) resume.close();
    });
  }

  /* ------------------------------------------------------------- copy button */
  var copyBtns = document.querySelectorAll("[data-copy]");
  for (var cb = 0; cb < copyBtns.length; cb++) {
    copyBtns[cb].addEventListener("click", function () {
      var btn = this;
      var text = btn.getAttribute("data-copy");
      var labelEl = btn.querySelector("[data-copy-label]");
      var original = labelEl ? labelEl.textContent : "";
      var done = function () {
        btn.classList.add("is-copied");
        if (labelEl) labelEl.textContent = "Copied";
        window.setTimeout(function () {
          btn.classList.remove("is-copied");
          if (labelEl) labelEl.textContent = original;
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  }

  /* ------------------------------------------------------- back to the cover */
  var toTop = document.querySelector("[data-to-top]");
  if (toTop) {
    var topTicking = false;
    var updateTop = function () {
      topTicking = false;
      toTop.classList.toggle("is-shown", window.scrollY > 900);
    };
    window.addEventListener(
      "scroll",
      function () {
        if (!topTicking) {
          topTicking = true;
          window.requestAnimationFrame(updateTop);
        }
      },
      { passive: true }
    );
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
    updateTop();
  }

  /* ------------------------------------------------------------ the tallies */
  // Every count on the page is recounted from the page itself, so adding a
  // project or a certificate keeps the cover lines and the contents true.
  var counted = {
    projects: document.querySelectorAll("#projects .feature").length,
    podiums: document.querySelectorAll("#achievements .honour").length,
    internships: document.querySelectorAll("#internships .job").length,
    organizations: document.querySelectorAll("#organizations .club").length,
    certificates: document.querySelectorAll("#certificates .cert").length,
    skills: document.querySelectorAll("#skills .kit__item").length
  };
  var countEls = document.querySelectorAll("[data-count]");
  for (var ce = 0; ce < countEls.length; ce++) {
    var n = counted[countEls[ce].getAttribute("data-count")];
    if (n) countEls[ce].textContent = String(n);
  }
  var bagCounts = document.querySelectorAll("[data-bag-count]");
  for (var bc = 0; bc < bagCounts.length; bc++) {
    var bag = bagCounts[bc].closest(".kit__group");
    var items = bag ? bag.querySelectorAll(".kit__item").length : 0;
    if (items) bagCounts[bc].textContent = pad2(items);
  }

  /* ------------------------------------------------------- education track */
  // The pin sits at today, between August 2021 and mid-2027
  var track = document.querySelector(".track");
  if (track) {
    var t0 = new Date(2021, 7, 1).getTime();
    var t1 = new Date(2027, 5, 30).getTime();
    var at = Math.max(0, Math.min(1, (Date.now() - t0) / (t1 - t0)));
    track.style.setProperty("--now", at.toFixed(4));
    track.classList.add("is-live");
  }

  /* ------------------------------------------------------------- the hinge */
  // The cover is pinned while the first stretch of scroll swings it open on
  // its left spine, and the contents page rises underneath. Only when the
  // whole cover fits the screen, and never under reduced motion: otherwise
  // the pages simply follow one another.
  var opening = document.querySelector("[data-opening]");
  var cover = document.querySelector(".cover");
  var topbar = document.querySelector("[data-topbar]");
  var svhProbe = el("div", null, { "aria-hidden": "true" });
  svhProbe.style.cssText = "position:absolute;top:0;left:0;width:1px;height:100svh;visibility:hidden;pointer-events:none";
  document.body.appendChild(svhProbe);

  var hinge = { on: false, dist: 1, shown: -1 };
  function headH() {
    return topbar ? topbar.offsetHeight : 56;
  }
  function hingeWanted() {
    if (!opening || !cover || reduceMotion.matches) return false;
    if (window.innerWidth < 340 || window.innerHeight < 520) return false;
    var was = root.classList.contains("has-hinge");
    if (was) root.classList.remove("has-hinge");
    var natural = cover.offsetHeight;
    if (was) root.classList.add("has-hinge");
    return natural <= Math.min(window.innerHeight, svhProbe.offsetHeight) + 2;
  }
  function setHinge(on) {
    hinge.on = on;
    root.classList.toggle("has-hinge", on);
    hinge.shown = -1;
    if (!on) {
      opening && opening.style.removeProperty("--open");
      opening && opening.classList.remove("is-open");
      return;
    }
    // The cover opens over 72svh of scroll, the page's rise in the CSS
    hinge.dist = Math.max(1, svhProbe.offsetHeight * 0.72 - headH() - 8);
    tickHinge();
  }
  function tickHinge() {
    if (!hinge.on) return;
    var o = Math.max(0, Math.min(1, window.scrollY / hinge.dist));
    // The open state follows the scroll itself, not the eased angle: near
    // the end the easing moves too little per frame to be trusted with it
    opening.classList.toggle("is-open", o >= 1);
    var e = o * o * (3 - 2 * o); // a page turns slowly, then falls open
    // Skip changes too small to see, but always land both ends exactly
    if (e === hinge.shown || (e > 0 && e < 1 && Math.abs(e - hinge.shown) < 0.0004)) return;
    hinge.shown = e;
    opening.style.setProperty("--open", e.toFixed(4));
  }
  if (opening && cover) {
    setHinge(hingeWanted());
    var hingeResize = 0;
    window.addEventListener("resize", function () {
      window.clearTimeout(hingeResize);
      hingeResize = window.setTimeout(function () {
        setHinge(hingeWanted());
      }, 160);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        setHinge(hingeWanted());
      });
    }
    var onMotionPref = function () {
      setHinge(hingeWanted());
    };
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", onMotionPref);
  }

  /* ---------------------------------------------- the cover's layers drift */
  // With a mouse, the masthead, the portrait and the flash sit at three
  // depths and drift apart a little as the pointer moves across the cover.
  var fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (cover) {
    var drift = { x: 0, y: 0, raf: 0 };
    var applyDrift = function () {
      drift.raf = 0;
      cover.style.setProperty("--l1x", (drift.x * -10).toFixed(1) + "px");
      cover.style.setProperty("--l1y", (drift.y * -6).toFixed(1) + "px");
      cover.style.setProperty("--l2x", (drift.x * 14).toFixed(1) + "px");
      cover.style.setProperty("--l2y", (drift.y * 7).toFixed(1) + "px");
      cover.style.setProperty("--l3x", (drift.x * 16).toFixed(1) + "px");
      cover.style.setProperty("--l3y", (drift.y * 10).toFixed(1) + "px");
    };
    cover.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || !fineHover.matches || reduceMotion.matches) return;
      var r = cover.getBoundingClientRect();
      drift.x = (e.clientX - r.left) / r.width - 0.5;
      drift.y = (e.clientY - r.top) / r.height - 0.5;
      if (!drift.raf) drift.raf = window.requestAnimationFrame(applyDrift);
    });
    cover.addEventListener("pointerleave", function () {
      drift.x = drift.y = 0;
      if (!drift.raf) drift.raf = window.requestAnimationFrame(applyDrift);
    });
  }

  /* ------------------------------------------------------ the running head */
  // The head reads out the department and folio of the page you are on,
  // marks it in the contents, and steps back while the cover is showing.
  var marks = Array.prototype.slice.call(document.querySelectorAll("main [data-dept]"));
  var deptOut = topbar && topbar.querySelector("[data-dept]");
  var folioOut = topbar && topbar.querySelector("[data-folio]");
  var sectionLinks = document.querySelectorAll("#menu [data-section-link]");
  var spied = null;
  function spy() {
    if (!marks.length) return;
    var line = window.scrollY + headH() + window.innerHeight * 0.25;
    var cur = marks[0];
    var doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
      cur = marks[marks.length - 1];
    } else {
      // Two pages side by side share a top: the left-hand one names the spread
      var prevTop = null;
      for (var i = 1; i < marks.length; i++) {
        var t = marks[i].getBoundingClientRect().top + window.scrollY;
        var beside = prevTop !== null && Math.abs(t - prevTop) <= 2;
        prevTop = t;
        if (t <= line && !beside) cur = marks[i];
      }
    }
    if (topbar) topbar.classList.toggle("is-cover", cur === marks[0]);
    if (cur === spied) return;
    spied = cur;
    if (deptOut) deptOut.textContent = cur.getAttribute("data-dept") || "";
    if (folioOut) folioOut.textContent = cur.getAttribute("data-folio") || "";
    var host = cur.closest("section[id], article[id]");
    var id = host ? host.id : "";
    for (var j = 0; j < sectionLinks.length; j++) {
      if (sectionLinks[j].getAttribute("data-section-link") === id) sectionLinks[j].setAttribute("aria-current", "true");
      else sectionLinks[j].removeAttribute("aria-current");
    }
  }

  /* ------------------------------------------------------------ the gutters */
  // On wide screens each department folds down the middle; the fold starts
  // under the department's heading rule.
  var depts = document.querySelectorAll(".dept");
  function measureGutters() {
    for (var i = 0; i < depts.length; i++) {
      var head = depts[i].querySelector(".dept__head");
      if (!head) continue;
      var mb = parseFloat(window.getComputedStyle(head).marginBottom) || 0;
      depts[i].style.setProperty("--head-end", Math.round(head.offsetTop + head.offsetHeight + mb * 0.6) + "px");
    }
  }
  measureGutters();
  window.addEventListener("resize", measureGutters);
  window.addEventListener("load", measureGutters);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureGutters);

  var scrollTick = false;
  window.addEventListener(
    "scroll",
    function () {
      if (scrollTick) return;
      scrollTick = true;
      window.requestAnimationFrame(function () {
        scrollTick = false;
        tickHinge();
        spy();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", function () {
    spied = null;
    spy();
  });
  window.addEventListener("load", spy);
  spy();

  /* -------------------------------------------------------------- footer year */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
