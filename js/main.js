/* Adrian Kim P. De Guzman — portfolio
   Plates (carousels and films), the viewer, the lights (theme), the gallery
   guide (floor plan, current room, overlay), the salon key, plates settling
   onto the wall, resume viewer, copy button, back-to-top.
   Image and film lists live in js/images.js (loaded first).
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

    var close = el("button", "lightbox__close", { type: "button", "aria-label": "Close viewer" });
    close.appendChild(iconSvg("i-close"));
    var prev = el("button", "lightbox__btn lightbox__btn--prev", { type: "button", "aria-label": "Previous" });
    prev.appendChild(iconSvg("i-arrow-left"));
    var next = el("button", "lightbox__btn lightbox__btn--next", { type: "button", "aria-label": "Next" });
    next.appendChild(iconSvg("i-arrow-right"));

    node.appendChild(backdrop);
    node.appendChild(stage);
    node.appendChild(close);
    node.appendChild(prev);
    node.appendChild(next);
    document.body.appendChild(node);

    var state = { items: [], index: 0, opener: null, title: "", onClose: null };
    var thumbEls = [];
    var main = document.getElementById("main");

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
      // The wall recedes around what you were looking at
      if (main) main.style.transformOrigin = "50% " + Math.round(window.scrollY + window.innerHeight / 2 - main.offsetTop) + "px";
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

  /* ---------------------------------------------------------------- plates */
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
      caption: e.caption || "",
      chip: e.chip || ""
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
    // a plate can be listed before its pictures exist.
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
        host.setAttribute("aria-label", altBase + ": not on view yet");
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
          var play = el("button", "film__play" + (it.chip === "top" ? " film__play--top" : ""), { type: "button", "aria-label": "Play " + (it.caption || "film") + ": " + title });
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

      // The call-out bar under the plate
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
        if (countEl) countEl.textContent = loaded.length > 1 ? pad2(n + 1) + " / " + pad2(loaded.length) : "";
        if (capEl) capEl.textContent = loaded[n].caption || "";
        if (bar) bar.hidden = !countEl.textContent && !capEl.textContent;
      }
      label(0);

      // Image slides enlarge into the viewer; films play where they hang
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

    var prev = el("button", "plate__btn", { type: "button", "aria-label": "Previous" });
    prev.appendChild(iconSvg("i-arrow-left"));
    var next = el("button", "plate__btn", { type: "button", "aria-label": "Next" });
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

  /* "Watch the trailer" and "Watch the launch film" play the film in its plate */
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

  /* Papers (certificates, internship certificates) open in the same viewer */
  var papers = document.querySelectorAll(".thumb--cert img, .doc img");
  for (var t = 0; t < papers.length; t++) {
    (function (img) {
      var byPointer = false;
      function openThis() {
        var cap = img.closest("figure") && img.closest("figure").querySelector("figcaption");
        box.open(
          [{ type: "image", src: img.getAttribute("src"), alt: img.getAttribute("alt") || "", caption: cap ? cap.textContent.trim() : "", w: img.naturalWidth, h: img.naturalHeight }],
          0,
          byPointer ? null : img,
          { title: img.getAttribute("alt") || "" }
        );
      }
      img.__open = openThis;
      function activate() {
        if (!img.naturalWidth) return;
        img.classList.add("thumb--zoomable");
        img.setAttribute("tabindex", "0");
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", "Read: " + (img.getAttribute("alt") || "certificate"));
        img.addEventListener("pointerdown", function () {
          byPointer = true;
        });
        img.addEventListener("blur", function () {
          byPointer = false;
        });
        img.addEventListener("mousedown", function (e) {
          if (e.detail > 1) e.preventDefault();
        });
        img.addEventListener("click", openThis);
        img.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openThis();
          }
        });
      }
      if (img.complete) activate();
      else img.addEventListener("load", activate);
    })(papers[t]);
  }

  /* ------------------------------------------------------------- salon key */
  // Point at a frame or its number and the two find each other; the rest of
  // the wall dims. A number in the key also opens its certificate.
  var salon = document.querySelector(".salon");
  if (salon) {
    var marks = salon.querySelectorAll("[data-salon]");
    var point = function (n) {
      salon.classList.toggle("is-pointing", !!n);
      for (var i = 0; i < marks.length; i++) marks[i].classList.toggle("is-on", marks[i].getAttribute("data-salon") === n);
    };
    for (var m = 0; m < marks.length; m++) {
      (function (mark) {
        var n = mark.getAttribute("data-salon");
        mark.addEventListener("pointerenter", function () {
          point(n);
        });
        mark.addEventListener("pointerleave", function () {
          point(null);
        });
        mark.addEventListener("focusin", function () {
          point(n);
        });
        mark.addEventListener("focusout", function () {
          point(null);
        });
        if (mark.classList.contains("key")) {
          mark.addEventListener("click", function () {
            var img = salon.querySelector('.salon__item[data-salon="' + n + '"] img');
            if (img && typeof img.__open === "function" && img.naturalWidth) img.__open();
          });
        }
      })(marks[m]);
    }
  }

  /* ------------------------------------------------------------------ lights */
  // Two modes, lights down (dark) by default; the choice is kept under "theme".
  var toggles = document.querySelectorAll("[data-theme-toggle]");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0c0c0f" : "#f0f0ed");
    var label = theme === "dark" ? "Lights up: switch to the light theme" : "Lights down: switch to the dark theme";
    for (var i = 0; i < toggles.length; i++) toggles[i].setAttribute("aria-label", label);
  }
  function applyTheme(theme, animate) {
    if (!animate || reduceMotion.matches) return setTheme(theme);
    if (typeof document.startViewTransition === "function") {
      window.__themeTransitioning = true;
      var tr = document.startViewTransition(function () {
        setTheme(theme);
      });
      tr.ready
        .then(function () {
          // Lights up: the new wall arrives overexposed and settles.
          // Lights down: it arrives dark and the track lights come up.
          root.animate(
            theme === "light"
              ? { opacity: [0, 1], filter: ["brightness(1.6)", "brightness(1)"] }
              : { opacity: [0, 1], filter: ["brightness(0.15)", "brightness(1)"] },
            { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        })
        .catch(function () {});
      tr.finished.finally(function () {
        window.__themeTransitioning = false;
      });
      return;
    }
    root.classList.add("theme-transition");
    window.setTimeout(function () {
      root.classList.remove("theme-transition");
    }, 520);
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

  /* ----------------------------------------------------------- guide overlay */
  var menu = document.getElementById("menu");
  var openBtn = document.querySelector("[data-menu-open]");
  var closeBtn = document.querySelector("[data-menu-close]");
  var lastFocus = null;

  function setMenu(open) {
    if (!menu) return;
    menu.setAttribute("data-open", open ? "true" : "false");
    if (openBtn) openBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      lastFocus = document.activeElement;
      var first = menu.querySelector("[data-menu-close]");
      if (first) first.focus();
    } else if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
      lastFocus = null;
    }
  }
  if (menu && openBtn) {
    openBtn.addEventListener("click", function () {
      setMenu(true);
    });
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setMenu(false);
      });
    }
    menu.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[href^='#'], a[href^='mailto:']") : null;
      if (a) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.getAttribute("data-open") === "true") setMenu(false);
    });
    var wide = window.matchMedia("(min-width: 1000px)");
    if (typeof wide.addEventListener === "function") {
      wide.addEventListener("change", function (ev) {
        if (ev.matches) setMenu(false);
      });
    }
    menu.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || menu.getAttribute("data-open") !== "true") return;
      var focusable = menu.querySelectorAll("a[href], button:not([disabled])");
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

  /* ------------------------------------------- floor plan: you are here */
  // The room you are in: the list links, the plan's rooms, the header sign
  // and the you-are-here marker all follow the scroll.
  var planRooms = document.querySelectorAll(".plan__room[data-room]");
  var heres = document.querySelectorAll("[data-plan-here]");
  var listLinks = document.querySelectorAll("[data-nav] a[href^='#']");
  var signNo = document.querySelector("[data-room-no]");
  var signName = document.querySelector("[data-room-name]");
  var tip = document.querySelector("[data-plan-tip]");

  var centres = {};
  var roomInfo = { top: { no: "00", name: "Entrance" } };
  for (var pr = 0; pr < planRooms.length; pr++) {
    var rect = planRooms[pr].querySelector("rect");
    var id = planRooms[pr].getAttribute("data-room");
    centres[id] = {
      x: parseFloat(rect.getAttribute("x")) + parseFloat(rect.getAttribute("width")) / 2,
      y: parseFloat(rect.getAttribute("y")) + parseFloat(rect.getAttribute("height")) / 2
    };
  }
  for (var ll = 0; ll < listLinks.length; ll++) {
    var no = listLinks[ll].querySelector(".nav-link__no");
    var name = listLinks[ll].textContent.replace(no ? no.textContent : "", "").trim();
    roomInfo[listLinks[ll].getAttribute("href").slice(1)] = { no: no ? no.textContent : "", name: name };
  }
  var order = ["top", "about", "education", "skills", "internships", "organizations", "projects", "achievements", "certificates", "contact"];
  var rooms = [];
  for (var o = 0; o < order.length; o++) {
    var node = document.getElementById(order[o]);
    if (node) rooms.push(node);
  }

  var activeRoom = null;
  function setRoom(id) {
    if (id === activeRoom) return;
    activeRoom = id;
    for (var i = 0; i < listLinks.length; i++) {
      if (listLinks[i].getAttribute("href") === "#" + id) listLinks[i].setAttribute("aria-current", "true");
      else listLinks[i].removeAttribute("aria-current");
    }
    for (var j = 0; j < planRooms.length; j++) {
      if (planRooms[j].getAttribute("data-room") === id) planRooms[j].setAttribute("aria-current", "true");
      else planRooms[j].removeAttribute("aria-current");
    }
    var c = centres[id];
    if (c) {
      for (var k = 0; k < heres.length; k++) {
        // The first placement lands without gliding in from the corner
        if (!heres[k].__placed) heres[k].style.transition = "none";
        heres[k].style.transform = "translate(" + c.x + "px, " + c.y + "px)";
        if (!heres[k].__placed) {
          heres[k].getBoundingClientRect();
          heres[k].style.transition = "";
          heres[k].__placed = true;
        }
      }
    }
    var info = roomInfo[id];
    if (info && signNo && signName) {
      signNo.textContent = info.no;
      signName.textContent = info.name;
    }
  }

  if (rooms.length) {
    var spyTicking = false;
    var updateRoom = function () {
      spyTicking = false;
      var doc = document.documentElement;
      var atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
      var line = window.scrollY + Math.min(window.innerHeight * 0.3, 220);
      var current = rooms[0].id;
      if (atBottom) {
        current = rooms[rooms.length - 1].id;
      } else {
        for (var i = 0; i < rooms.length; i++) {
          if (rooms[i].getBoundingClientRect().top + window.scrollY <= line) current = rooms[i].id;
        }
      }
      setRoom(current);
    };
    window.addEventListener(
      "scroll",
      function () {
        if (!spyTicking) {
          spyTicking = true;
          window.requestAnimationFrame(updateRoom);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateRoom);
    window.addEventListener("load", updateRoom);
    updateRoom();
  }

  // Name the room under the pointer (or keyboard focus) on the small plan
  if (tip) {
    var showTip = function (room) {
      var info = roomInfo[room.getAttribute("data-room")];
      tip.textContent = info ? (info.no === "00" ? "" : info.no + "  ") + info.name : "";
      tip.classList.add("is-on");
    };
    var hideTip = function () {
      tip.classList.remove("is-on");
    };
    for (var pt = 0; pt < planRooms.length; pt++) {
      planRooms[pt].addEventListener("pointerenter", function () {
        showTip(this);
      });
      planRooms[pt].addEventListener("focus", function () {
        showTip(this);
      });
      planRooms[pt].addEventListener("pointerleave", hideTip);
      planRooms[pt].addEventListener("blur", hideTip);
    }
  }

  /* ------------------------------------------ plates settle onto the wall */
  // Mats and frames hang as they arrive; each room's sign rule draws across.
  // Content is visible without this; nothing moves under reduced motion.
  var hangables = document.querySelectorAll(".room__head, .room .plate, .doc, .salon__item, .org__head");
  if (hangables.length && !reduceMotion.matches && "IntersectionObserver" in window) {
    var fold = window.innerHeight * 0.92;
    var hangIO = new IntersectionObserver(
      function (entries, obs) {
        var k = 0;
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) continue;
          var target = entries[i].target;
          target.style.setProperty("--hang-delay", Math.min(k * 90, 450) + "ms");
          target.classList.add("is-hung");
          obs.unobserve(target);
          k += 1;
          (function (t) {
            window.setTimeout(function () {
              t.classList.remove("is-hanging", "is-hung");
              t.style.removeProperty("--hang-delay");
            }, 1800);
          })(target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.12 }
    );
    for (var hg = 0; hg < hangables.length; hg++) {
      if (hangables[hg].getBoundingClientRect().top < fold) continue; // already on the wall
      hangables[hg].classList.add("is-hanging");
      hangIO.observe(hangables[hg]);
    }
  }

  /* ----------------------------------------------------------- resume viewer */
  // On screens with a pointer the PDF opens in a dialog; phones open the file.
  var resume = document.getElementById("resume");
  var resumeFrame = resume && resume.querySelector(".resume__frame");
  var resumeInline = window.matchMedia("(min-width: 768px) and (hover: hover)");
  if (resume && typeof resume.showModal === "function") {
    var openers = document.querySelectorAll("[data-resume-open]");
    for (var ro = 0; ro < openers.length; ro++) {
      openers[ro].addEventListener("click", function (e) {
        if (!resumeInline.matches) return;
        e.preventDefault();
        if (menu && menu.getAttribute("data-open") === "true") setMenu(false);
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

  /* -------------------------------------------------------------- back to top */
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

  /* -------------------------------------------------------------- footer year */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
