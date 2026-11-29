/* Adrian Kim P. De Guzman — portfolio
   Media (carousels and films), the viewer, certificates, day and night
   modes, the pause menu, resume viewer, copy button, back to start.
   The stage board, the HUD and explored stages live in js/stages.js; image
   and film lists in js/images.js (loaded first).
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

    var close = el("button", "key key--icon lightbox__close", { type: "button", "aria-label": "Close viewer" });
    close.appendChild(iconSvg("i-close"));
    var prev = el("button", "key key--icon lightbox__btn lightbox__btn--prev", { type: "button", "aria-label": "Previous" });
    prev.appendChild(iconSvg("i-arrow-left"));
    var next = el("button", "key key--icon lightbox__btn lightbox__btn--next", { type: "button", "aria-label": "Next" });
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
        slide.style.setProperty("--shot", 'url("' + new URL(still, document.baseURI).href + '")');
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

    var prev = el("button", "key key--icon key--sm plate__btn", { type: "button", "aria-label": "Previous" });
    prev.appendChild(iconSvg("i-arrow-left"));
    var next = el("button", "key key--icon key--sm plate__btn", { type: "button", "aria-label": "Next" });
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

  /* ------------------------------------------------------- day and night */
  // Night (dark) by default; the choice is kept under "theme".
  var toggles = document.querySelectorAll("[data-theme-toggle]");
  var themeLabels = document.querySelectorAll("[data-theme-label]");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0c0c0f" : "#f0f0ed");
    var label = theme === "dark" ? "Switch to day mode" : "Switch to night mode";
    for (var i = 0; i < toggles.length; i++) toggles[i].setAttribute("aria-label", label);
    for (var j = 0; j < themeLabels.length; j++) themeLabels[j].textContent = theme === "dark" ? "Day mode" : "Night mode";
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

  /* ------------------------------------------------------------ pause menu */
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
      var here = menu.querySelector(".menu__link[aria-current]") || menu.querySelector(".menu__link") || closeBtn;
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
    // Esc pauses and resumes, as in any game; it closes the viewer or the
    // resume first when one of those is open
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.body.classList.contains("is-lightboxed")) return;
      if (resume && resume.open) return;
      var t = e.target;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      e.preventDefault();
      setMenu(!menuOpen());
    });
    menu.addEventListener("keydown", function (e) {
      if (!menuOpen()) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        var links = Array.prototype.slice.call(menu.querySelectorAll(".menu__link"));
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

  /* ---------------------------------------------------------- back to start */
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
  // project or a certificate keeps the hero and the stage readouts true.
  var counted = {
    projects: document.querySelectorAll("#projects .level").length,
    podiums: document.querySelectorAll("#achievements .trophy").length,
    internships: document.querySelectorAll("#internships .log__entry").length,
    organizations: document.querySelectorAll("#organizations .org").length,
    certificates: document.querySelectorAll("#certificates .cert").length,
    skills: document.querySelectorAll("#skills .slot").length
  };
  var countEls = document.querySelectorAll("[data-count]");
  for (var ce = 0; ce < countEls.length; ce++) {
    var n = counted[countEls[ce].getAttribute("data-count")];
    if (n) countEls[ce].textContent = String(n);
  }
  var bagCounts = document.querySelectorAll("[data-bag-count]");
  for (var bc = 0; bc < bagCounts.length; bc++) {
    var bag = bagCounts[bc].closest(".bag");
    var items = bag ? bag.querySelectorAll(".slot").length : 0;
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

  /* ---------------------------------------------- project media, held up */
  var fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  var tilters = document.querySelectorAll(".level .carousel");
  for (var ti = 0; ti < tilters.length; ti++) {
    (function (card) {
      var raf = 0;
      var last = null;
      function apply() {
        raf = 0;
        if (!last) return;
        var r = card.getBoundingClientRect();
        var px = Math.max(0, Math.min(1, (last.x - r.left) / r.width));
        var py = Math.max(0, Math.min(1, (last.y - r.top) / r.height));
        card.style.setProperty("--ry", ((px - 0.5) * 6).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * 4.5).toFixed(2) + "deg");
        card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
      }
      function rest() {
        last = null;
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      }
      card.addEventListener("pointermove", function (e) {
        // Still for touch, reduced motion, and while a film is playing
        if (e.pointerType !== "mouse" || !fineHover.matches || reduceMotion.matches || card.querySelector(".is-playing")) return rest();
        last = { x: e.clientX, y: e.clientY };
        card.classList.add("is-tilting");
        if (!raf) raf = window.requestAnimationFrame(apply);
      });
      card.addEventListener("pointerleave", rest);
    })(tilters[ti]);
  }

  /* ------------------------------------------------- the trail of levels */
  // On wide screens the projects alternate sides; a dotted trail, like the
  // board's, runs from each one down to the next and fills in as you scroll.
  var levels = document.querySelector(".levels");
  var projectsStage = levels && levels.closest(".stage");
  if (levels && projectsStage) {
    var NS = "http://www.w3.org/2000/svg";
    var trail = document.createElementNS(NS, "svg");
    trail.setAttribute("class", "levels__trail");
    trail.setAttribute("aria-hidden", "true");
    trail.setAttribute("focusable", "false");
    projectsStage.insertBefore(trail, levels);
    var wideTrail = window.matchMedia("(min-width: 960px)");
    var trailDots = [];
    var trailSize = "";

    var layoutTrail = function () {
      var box0 = projectsStage.getBoundingClientRect();
      var key = Math.round(box0.width) + "x" + Math.round(box0.height) + (wideTrail.matches ? "w" : "n");
      if (key === trailSize) return;
      trailSize = key;
      while (trail.firstChild) trail.removeChild(trail.firstChild);
      trailDots = [];
      if (!wideTrail.matches) return;
      trail.setAttribute("viewBox", "0 0 " + Math.round(box0.width) + " " + Math.round(box0.height));
      var lv = levels.querySelectorAll(".level");
      for (var i = 0; i < lv.length - 1; i++) {
        var pa = lv[i].querySelector(".plate");
        var pb = lv[i + 1].querySelector(".plate");
        if (!pa || !pb) continue;
        var a = pa.getBoundingClientRect();
        var b = pb.getBoundingClientRect();
        var la = lv[i].getBoundingClientRect();
        var lb = lv[i + 1].getBoundingClientRect();
        var x0 = a.left + a.width / 2 - box0.left;
        var y0 = a.bottom - box0.top + 16;
        var x1 = b.left + b.width / 2 - box0.left;
        var y1 = b.top - box0.top - 16;
        var ym = (la.bottom + lb.top) / 2 - box0.top;
        var dir = x1 > x0 ? 1 : -1;
        var rr = Math.max(0, Math.min(36, Math.abs(x1 - x0) / 2, ym - y0, y1 - ym));
        // Down, across, down, with rounded corners
        var pts = [[x0, y0], [x0, ym - rr]];
        for (var k = 1; k <= 8; k++) {
          var q = (k / 8) * (Math.PI / 2);
          pts.push([x0 + dir * rr * (1 - Math.cos(q)), ym - rr + rr * Math.sin(q)]);
        }
        pts.push([x1 - dir * rr, ym]);
        for (var k2 = 1; k2 <= 8; k2++) {
          var q2 = (k2 / 8) * (Math.PI / 2);
          pts.push([x1 - dir * rr + dir * rr * Math.sin(q2), ym + rr * (1 - Math.cos(q2))]);
        }
        pts.push([x1, y1]);
        // A dot every 15px along the way
        var step = 15;
        var carry = 0;
        for (var j = 0; j < pts.length - 1; j++) {
          var sx = pts[j][0];
          var sy = pts[j][1];
          var dx = pts[j + 1][0] - sx;
          var dy = pts[j + 1][1] - sy;
          var len = Math.sqrt(dx * dx + dy * dy);
          var d = carry;
          while (d <= len) {
            var cx = sx + (dx * d) / (len || 1);
            var cy = sy + (dy * d) / (len || 1);
            var dot = document.createElementNS(NS, "circle");
            dot.setAttribute("class", "lt-dot");
            dot.setAttribute("cx", cx.toFixed(1));
            dot.setAttribute("cy", cy.toFixed(1));
            dot.setAttribute("r", "2.2");
            trail.appendChild(dot);
            trailDots.push({ el: dot, y: cy });
            d += step;
          }
          carry = d - len;
        }
      }
      fillTrail();
    };
    var fillTrail = function () {
      if (!trailDots.length) return;
      var top = projectsStage.getBoundingClientRect().top;
      var line = window.innerHeight * 0.62 - top;
      for (var i = 0; i < trailDots.length; i++) trailDots[i].el.classList.toggle("is-on", trailDots[i].y < line);
    };
    var trailTick = false;
    window.addEventListener(
      "scroll",
      function () {
        if (trailTick) return;
        trailTick = true;
        window.requestAnimationFrame(function () {
          trailTick = false;
          fillTrail();
        });
      },
      { passive: true }
    );
    if ("ResizeObserver" in window) new ResizeObserver(layoutTrail).observe(projectsStage);
    window.addEventListener("resize", layoutTrail);
    window.addEventListener("load", function () {
      trailSize = "";
      layoutTrail();
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        trailSize = "";
        layoutTrail();
      });
    }
    layoutTrail();
  }

  /* ------------------------------------------------------------ the podium */
  // The legend and the drawing answer each other: point at a place in either
  // and that step rises; a step goes to its trophy like the legend link does.
  var podium = document.querySelector("[data-podium]");
  if (podium) {
    var steps = podium.querySelectorAll(".pd-step");
    var pods = document.querySelectorAll(".pod[data-place]");
    var heat = function (place) {
      for (var i = 0; i < steps.length; i++) steps[i].classList.toggle("is-hot", steps[i].getAttribute("data-place") === place);
      for (var j = 0; j < pods.length; j++) pods[j].classList.toggle("is-hot", pods[j].getAttribute("data-place") === place);
    };
    for (var si = 0; si < steps.length; si++) {
      (function (stepEl) {
        var place = stepEl.getAttribute("data-place");
        stepEl.addEventListener("pointerenter", function () {
          heat(place);
        });
        stepEl.addEventListener("pointerleave", function () {
          heat("");
        });
        stepEl.addEventListener("click", function () {
          var target = document.getElementById(stepEl.getAttribute("data-target"));
          if (target) target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
        });
      })(steps[si]);
    }
    for (var pi = 0; pi < pods.length; pi++) {
      (function (podEl) {
        var place = podEl.getAttribute("data-place");
        podEl.addEventListener("pointerenter", function () {
          heat(place);
        });
        podEl.addEventListener("pointerleave", function () {
          heat("");
        });
        podEl.addEventListener("focus", function () {
          heat(place);
        });
        podEl.addEventListener("blur", function () {
          heat("");
        });
      })(pods[pi]);
    }
  }

  /* -------------------------------------------------------------- footer year */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
