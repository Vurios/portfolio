/* Adrian Kim P. De Guzman — portfolio
   Carousels (with the two films) and lightbox, theme toggle, overlay menu, active nav, scroll
   reveal, typed name, copy button, back-to-top.
   Image lists live in js/images.js (loaded first).
   No dependencies. The page is usable without this file. */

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

  function iconSvg(id) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + id);
    svg.appendChild(use);
    return svg;
  }

  /* A film element with its caption tracks. Loads nothing until it plays. */
  function makeVideo(it) {
    var v = el("video", "carousel__video", { controls: "", playsinline: "", preload: "auto" });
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

  /* -------------------------------------------------------------- lightbox
  /* Built eagerly on load so DOM nodes, styles, and the backdrop-filter
     pipeline are fully primed with zero click latency. */
  var box = buildLightbox();

  function buildLightbox() {
    var node = el("div", "lightbox", {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Picture and film viewer",
      hidden: "hidden"
    });
    var backdrop = el("div", "lightbox__backdrop");
    var stage = el("div", "lightbox__stage");
    var img = el("img", "lightbox__img", { alt: "", decoding: "async" });
    var fig = el("figure", "lightbox__figure");
    var cap = el("figcaption", "lightbox__cap");
    var title = el("span", "lightbox__title");
    var text = el("span", "lightbox__text");
    var count = el("span", "lightbox__count");
    cap.appendChild(title);
    cap.appendChild(text);
    cap.appendChild(count);
    fig.appendChild(img);
    fig.appendChild(cap);
    stage.appendChild(fig);

    var rail = el("div", "lightbox__thumbs", { role: "tablist", "aria-label": "Choose image" });
    stage.appendChild(rail);

    var close = el("button", "lightbox__close", { type: "button", "aria-label": "Close the viewer" });
    close.appendChild(iconSvg("i-close"));
    var prev = el("button", "lightbox__btn lightbox__btn--prev", { type: "button", "aria-label": "Previous image" });
    prev.appendChild(iconSvg("i-arrow-left"));
    var next = el("button", "lightbox__btn lightbox__btn--next", { type: "button", "aria-label": "Next image" });
    next.appendChild(iconSvg("i-arrow-right"));

    node.appendChild(backdrop);
    node.appendChild(stage);
    node.appendChild(close);
    node.appendChild(prev);
    node.appendChild(next);
    document.body.appendChild(node);

    var state = { items: [], index: 0, opener: null, title: "", onClose: null };
    var thumbEls = [];
    var film = null; // the film on show, if the current item is one

    // A film plays in the viewer as on its card: its poster until play,
    // its own controls and captions. It goes when the viewer moves on.
    function dropFilm() {
      if (!film) return;
      film.pause();
      film.removeAttribute("src");
      film.load();
      film.remove();
      film = null;
    }

    function buildThumbs() {
      rail.textContent = "";
      thumbEls = [];
      // A rail only earns its space once there are three or more images.
      var wanted = state.items.length >= 3;
      rail.hidden = !wanted;
      if (!wanted) return;
      state.items.forEach(function (it, i) {
        var isFilm = it.type === "film";
        var b = el("button", "lightbox__thumb", {
          type: "button",
          role: "tab",
          "aria-label": (isFilm ? "Film " : "Picture ") + (i + 1) + " of " + state.items.length
        });
        var t = el("img", null, { src: isFilm ? thumbOf(it.poster) : it.src, alt: "", loading: "lazy", decoding: "async" });
        if (isFilm)
          t.addEventListener("error", function () {
            if (t.getAttribute("src") !== it.poster) t.setAttribute("src", it.poster);
          });
        b.appendChild(t);
        if (isFilm) b.appendChild(iconSvg("i-play"));
        b.addEventListener("click", function () {
          show(i);
        });
        rail.appendChild(b);
        thumbEls.push(b);
      });
    }

    function focusables() {
      return [close, prev, next]
        .concat(film ? [film] : [])
        .concat(thumbEls)
        .filter(function (b) {
          return !b.hidden && b.offsetParent !== null;
        });
    }

    function show(n) {
      var total = state.items.length;
      state.index = ((n % total) + total) % total;
      var it = state.items[state.index];
      dropFilm();
      if (it.type === "film") {
        img.hidden = true;
        img.removeAttribute("src");
        film = makeVideo(it);
        film.className = "lightbox__img lightbox__film";
        film.setAttribute("preload", "metadata");
        if (it.w && it.h) {
          film.setAttribute("width", it.w);
          film.setAttribute("height", it.h);
        }
        fig.insertBefore(film, cap);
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
      text.textContent = it.caption || "";
      count.textContent = total > 1 ? state.index + 1 + " / " + total : "";
      title.hidden = !title.textContent;
      text.hidden = !text.textContent;
      count.hidden = !count.textContent;
      cap.hidden = title.hidden && text.hidden && count.hidden;
      var many = total > 1;
      prev.hidden = !many;
      next.hidden = !many;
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
      var scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      if (scrollbarWidth > 0 && typeof CSS !== "undefined" && CSS.supports && !CSS.supports("scrollbar-gutter", "stable")) {
        document.body.style.paddingRight = scrollbarWidth + "px";
      }
      document.body.classList.add("is-lightboxed");
      show(index || 0);
      close.focus();
    }

    function shut() {
      node.hidden = true;
      document.body.classList.remove("is-lightboxed");
      if (document.body.style.paddingRight) {
        document.body.style.paddingRight = "";
      }
      dropFilm();
      img.removeAttribute("src");
      // Hand the card the slide the visitor ended on, so the two agree.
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
      e.preventDefault();
    });
    prev.addEventListener("click", function () {
      show(state.index - 1);
    });
    next.addEventListener("click", function () {
      show(state.index + 1);
    });
    document.addEventListener("keydown", function (e) {
      if (node.hidden) return;
      // on a focused film the arrow keys seek, as its controls expect
      if (film && e.target === film && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        shut();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        show(state.index - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        show(state.index + 1);
      } else if (e.key === "Tab") {
        // Keep focus inside the dialog: a short, known set of controls.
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

  function enlarge(items, index, opener, opts) {
    box.open(items, index, opener, opts);
  }

  /* Horizontal swipe on a node; calls back with +1 (next) or -1 (prev). */
  function swipe(node, onSwipe) {
    var startX = null;
    var startY = null;
    node.addEventListener(
      "pointerdown",
      function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target && e.target.tagName === "VIDEO") return; // scrubbing a film is not a swipe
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

  /* --------------------------------------------------------------- carousel */
  function placeholder(initials) {
    var ph = el("span", "thumb__ph halftone", { "aria-hidden": "true" });
    ph.setAttribute("data-initials", initials);
    return ph;
  }

  /* Accepts a path string, a { src, caption } pair, or the full
     { src, w, h, alt, pos, caption, chip } record that js/images.js writes. */
  function normalize(entry, i, altBase) {
    var e = typeof entry === "string" ? { src: entry } : entry;
    return {
      type: e.type === "film" ? "film" : "image",
      poster: e.poster || "",
      tracks: e.tracks || null,
      src: e.src,
      w: e.w || 0,
      h: e.h || 0,
      alt: e.alt || altBase + " " + (i + 1),
      pos: e.pos || "",
      caption: e.caption || "",
      chip: e.chip !== false
    };
  }

  /* The bands around a contained picture take the picture's own edge
     colours: the average of its top and bottom rows when it is wider than
     the frame (bands above and below), of its left and right columns when
     it is taller (bands at the sides). Flat colour, no blur. */
  var edgeCanvas = document.createElement("canvas");
  function edgeColours(img) {
    var w = 48;
    var h = Math.max(4, Math.round((w * img.naturalHeight) / img.naturalWidth));
    edgeCanvas.width = w;
    edgeCanvas.height = h;
    var g = edgeCanvas.getContext("2d", { willReadFrequently: true });
    g.clearRect(0, 0, w, h);
    g.drawImage(img, 0, 0, w, h);
    var d;
    try {
      d = g.getImageData(0, 0, w, h).data;
    } catch (e) {
      return null;
    }
    function avg(x0, y0, x1, y1) {
      var r = 0, gr = 0, b = 0, n = 0;
      for (var y = y0; y < y1; y++) {
        for (var x = x0; x < x1; x++) {
          var i = (y * w + x) * 4;
          if (d[i + 3] < 16) continue; // transparent edge: keep the frame's own colour
          r += d[i];
          gr += d[i + 1];
          b += d[i + 2];
          n++;
        }
      }
      return n ? Math.round(r / n) + " " + Math.round(gr / n) + " " + Math.round(b / n) : "";
    }
    return { top: avg(0, 0, w, 2), bottom: avg(0, h - 2, w, h), left: avg(0, 0, 2, h), right: avg(w - 2, 0, w, h) };
  }
  function paintEdges(slide, img) {
    if (!img.naturalWidth || !slide.clientWidth || !slide.clientHeight) return;
    var e = img.__edges || (img.__edges = edgeColours(img));
    if (!e) return;
    var ia = img.naturalWidth / img.naturalHeight;
    var fa = slide.clientWidth / slide.clientHeight;
    // Close to the frame's shape: fill it (a sliver off the sides); otherwise
    // show all of it on bands of its own edge colours
    slide.classList.toggle("is-fill", Math.abs(ia - fa) / fa < 0.36);
    var wide = ia > fa;
    slide.style.setProperty("--edge-dir", wide ? "to bottom" : "to right");
    var a = wide ? e.top : e.left;
    var b = wide ? e.bottom : e.right;
    if (a) slide.style.setProperty("--edge-a", a);
    else slide.style.removeProperty("--edge-a");
    if (b) slide.style.setProperty("--edge-b", b);
    else slide.style.removeProperty("--edge-b");
  }
  // A frame that changes shape (the window, the text beside it) repaints
  var edgeWatch =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(function (entries) {
          entries.forEach(function (en) {
            var slides = en.target.querySelectorAll(".carousel__slide");
            for (var i = 0; i < slides.length; i++) {
              var im = slides[i].querySelector("img");
              if (im && im.complete) paintEdges(slides[i], im);
            }
          });
        })
      : null;

  function buildCarousel(host, item) {
    var initials = host.getAttribute("data-initials") || "";
    var altBase = host.getAttribute("data-alt") || "Image";
    var list = (item && item.images) || (item && item.length ? item : []);
    var title = (item && item.title) || altBase;
    var track = el("div", "carousel__track");
    host.appendChild(track);

    // Every listed file ships with the site, so the slides are built at once
    // and each picture loads as it nears the screen. One that fails to load
    // falls back to the initials plate under it.
    var loaded = [];
    for (var s = 0; s < list.length; s++) loaded.push(normalize(list[s], s, altBase));
    if (!loaded.length) {
      var only = el("div", "carousel__slide");
      only.appendChild(placeholder(initials));
      track.appendChild(only);
      host.setAttribute("aria-label", altBase + " (no images yet)");
      return;
    }

    var slides = [];
    loaded.forEach(function (it, n) {
      var slide = el("div", "carousel__slide", { role: "group", "aria-roledescription": "slide" });
      slide.setAttribute("aria-label", n + 1 + " of " + loaded.length);
      var file = it.type === "film" ? it.poster : it.src;
      var attrs = {
        alt: it.alt,
        loading: "lazy",
        decoding: "async"
      };
      // the first two pictures load with the card; the rest wait until they
      // are next to the one showing, so a card does not fetch and decode a
      // whole gallery nobody may open
      attrs[n < 2 ? "src" : "data-src"] = file;
      if (it.w && it.h) {
        attrs.width = it.w;
        attrs.height = it.h;
      }
      var img = el("img", null, attrs);
      if (it.pos) img.style.objectPosition = it.pos; // keep the key line inside the crop
      // The bands around the contained picture take its own edge colours
      img.addEventListener("load", function () {
        paintEdges(slide, img);
      });
      img.addEventListener("error", function () {
        img.remove();
      });
      slide.appendChild(placeholder(initials));
      slide.appendChild(img);
      if (it.type === "film") {
        // One play key per film, always in the poster's bottom-left corner
        var play = el("button", "film__play", { type: "button", "aria-label": "Play " + (it.caption || "film") + ": " + title });
        play.appendChild(iconSvg("i-play"));
        var txt = el("span", "film__play-text");
        txt.textContent = "play " + (it.caption ? it.caption.toLowerCase() : "film");
        play.appendChild(txt);
        play.addEventListener("click", function () {
          startFilm(slide, it);
        });
        slide.appendChild(play);
      } else if (it.caption && it.chip) {
        // a cover already says its name, so it keeps the caption for the
        // strip and the lightbox but not as a chip on the slide
        var cap = el("p", "carousel__caption");
        cap.textContent = it.caption;
        slide.appendChild(cap);
      }
      track.appendChild(slide);
      slides.push(slide);
      if (img.complete && img.naturalWidth) paintEdges(slide, img);
    });
    if (edgeWatch) edgeWatch.observe(host);

    function startFilm(slide, it) {
      var v = slide.querySelector("video");
      if (!v) {
        v = makeVideo(it);
        var img = slide.querySelector("img");
        if (img) img.replaceWith(v);
        else slide.appendChild(v);
        var play = slide.querySelector(".film__play");
        if (play) play.remove();
        slide.classList.add("is-playing");
        host.classList.add("is-playing");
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

    // The viewer shows every slide, the films too.
    var pics = loaded;
    var index = 0;
    var goTo = null; // set below when there is more than one slide
    var zoom = el("button", "carousel__zoom", {
      type: "button",
      "aria-label": "Enlarge " + title + (pics.length > 1 ? ", " + pics.length + " slides" : "")
    });
    host.appendChild(zoom);
    function syncSlide(n) {
      index = n;
      var film = loaded[n].type === "film";
      zoom.hidden = film;
      host.classList.toggle("is-playing", film && slides[n].classList.contains("is-playing"));
    }
    syncSlide(0);
    // Track how the button was reached. Chromium keeps :focus-visible on a
    // clicked button, so after the popup closed the controls stayed up until
    // the next click elsewhere. On a pointer click we hand focus back to the
    // frame instead of the button, and the controls fade with the pointer.
    var viaPointer = false;
    zoom.addEventListener("pointerdown", function () {
      viaPointer = true;
    });
    zoom.addEventListener("blur", function () {
      viaPointer = false;
    });
    zoom.addEventListener("click", function () {
      var byMouse = viaPointer;
      var at = pics.indexOf(loaded[index]);
      if (at < 0) return;
      enlarge(pics, at, byMouse ? null : zoom, {
        title: title,
        onClose: function (n) {
          // The card follows the viewer, so closing lands on what was seen.
          if (goTo) goTo(loaded.indexOf(pics[n]));
        }
      });
    });

    if (loaded.length > 1) {
      // A project shows every picture as a thumbnail under the frame; the
      // smaller galleries keep their dots
      var strip = !!host.closest(".project");
      goTo = enableControls(
        host,
        track,
        loaded,
        altBase,
        function (n) {
          pauseFilms();
          syncSlide(n);
          near(n);
        },
        strip
      );
    }

    // Give the pictures either side of slide n their files
    function near(n) {
      for (var d = -1; d <= 1; d++) {
        var im = slides[(n + d + slides.length) % slides.length].querySelector("img[data-src]");
        if (im) {
          im.src = im.getAttribute("data-src");
          im.removeAttribute("data-src");
        }
      }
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

  // A thumbnail's own small file (tools/thumbs.py): assets/x/y.jpg is
  // assets/thumbs/x/y.webp
  function thumbOf(src) {
    return src.replace(/^assets\//, "assets/thumbs/").replace(/\.(jpe?g|png)$/i, ".webp");
  }

  function enableControls(host, track, items, altBase, onChange, strip) {
    var count = items.length;
    var index = 0;
    host.setAttribute("tabindex", "0");
    host.setAttribute("role", "region");
    host.setAttribute("aria-roledescription", "carousel");
    host.setAttribute("aria-label", altBase + "s");

    var prev = el("button", "carousel__btn carousel__btn--prev", { type: "button", "aria-label": "Previous image" });
    prev.appendChild(iconSvg("i-arrow-left"));
    var next = el("button", "carousel__btn carousel__btn--next", { type: "button", "aria-label": "Next image" });
    next.appendChild(iconSvg("i-arrow-right"));
    var picks = [];
    var chooser;
    if (strip) {
      // Thumbnails: every picture in view without opening anything
      chooser = el("div", "carousel__strip", { role: "group", "aria-label": "Choose image" });
      items.forEach(function (it, i) {
        var b = el("button", "carousel__thumb" + (it.type === "film" ? " carousel__thumb--film" : ""), {
          type: "button",
          "aria-label": (it.caption || "Image " + (i + 1)) + ", " + (i + 1) + " of " + count
        });
        b.setAttribute("data-index", String(i));
        var full = it.type === "film" ? it.poster : it.src;
        var im = el("img", null, { src: thumbOf(full), alt: "", loading: "lazy", decoding: "async" });
        im.addEventListener("error", function () {
          if (im.getAttribute("src") !== full) im.setAttribute("src", full);
          else im.remove();
        });
        b.appendChild(im);
        if (it.type === "film") b.appendChild(iconSvg("i-play"));
        chooser.appendChild(b);
        picks.push(b);
      });
      host.parentNode.insertBefore(chooser, host.nextSibling);
      // Where the row is wider than its frame it scrolls without a bar, and
      // fades at whichever edge has more
      var fades = function () {
        var max = chooser.scrollWidth - chooser.clientWidth;
        chooser.classList.toggle("has-before", chooser.scrollLeft > 2);
        chooser.classList.toggle("has-after", chooser.scrollLeft < max - 2);
      };
      chooser.addEventListener("scroll", fades, { passive: true });
      window.addEventListener("resize", fades);
      window.requestAnimationFrame(fades);
    } else {
      chooser = el("div", "carousel__dots", { role: "tablist", "aria-label": "Choose image" });
      for (var i = 0; i < count; i++) {
        var d = el("button", "carousel__dot", { type: "button", role: "tab", "aria-label": "Image " + (i + 1) + " of " + count });
        d.setAttribute("data-index", String(i));
        chooser.appendChild(d);
        picks.push(d);
      }
      host.appendChild(chooser);
    }
    var tally = el("p", "carousel__count");
    host.appendChild(prev);
    host.appendChild(next);
    host.appendChild(tally);

    // Keep the chosen thumbnail inside the strip's view (the strip scrolls,
    // never the page)
    function reveal(b) {
      var left = b.offsetLeft;
      var right = left + b.offsetWidth;
      var view = chooser.scrollLeft;
      var w = chooser.clientWidth;
      var to = null;
      if (left < view + 8) to = left - 8;
      else if (right > view + w - 8) to = right - w + 8;
      if (to !== null) chooser.scrollTo({ left: Math.max(0, to), behavior: reduceMotion.matches ? "auto" : "smooth" });
    }

    function go(n) {
      index = ((n % count) + count) % count; // wrap both ends
      track.style.transform = "translateX(-" + index * 100 + "%)";
      tally.textContent = index + 1 + " / " + count;
      for (var k = 0; k < picks.length; k++) {
        if (k === index) picks[k].setAttribute("aria-current", "true");
        else picks[k].removeAttribute("aria-current");
      }
      if (strip) reveal(picks[index]);
      onChange(index);
    }
    go(0);

    prev.addEventListener("click", function () {
      go(index - 1);
    });
    next.addEventListener("click", function () {
      go(index + 1);
    });
    chooser.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-index]") : null;
      if (b) go(parseInt(b.getAttribute("data-index"), 10));
    });
    host.addEventListener("keydown", function (e) {
      if (e.target && e.target.tagName === "VIDEO") return; // arrows seek inside a film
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
    buildCarousel(hosts[h], group[key[1]]);
  }

  /* One film at a time: starting one pauses any other */
  document.addEventListener(
    "play",
    function (e) {
      var vids = document.querySelectorAll("video");
      for (var i = 0; i < vids.length; i++) if (vids[i] !== e.target && !vids[i].paused) vids[i].pause();
    },
    true
  );

  /* "watch the trailer" and "watch the launch film" play the film in place */
  var players = document.querySelectorAll("[data-play]");
  for (var pl = 0; pl < players.length; pl++) {
    players[pl].addEventListener("click", function () {
      var host = document.querySelector('[data-carousel="' + this.getAttribute("data-play") + '"]');
      if (!host || typeof host.__playFilm !== "function") return;
      var r = host.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) {
        host.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
      }
      host.__playFilm();
    });
  }

  /* Certificate and internship thumbnails: same viewer, no visible controls,
     so a visitor can actually read the certificate. */
  var thumbs = document.querySelectorAll(".thumb--cert img, .thumb--cert-lg img");
  for (var t = 0; t < thumbs.length; t++) {
    (function (img) {
      var figure = img.parentNode;
      function openThis() {
        var cap = figure.querySelector("figcaption");
        enlarge(
          [
            {
              src: img.getAttribute("src"),
              alt: img.getAttribute("alt") || "",
              caption: cap ? cap.textContent.trim() : "",
              w: img.naturalWidth,
              h: img.naturalHeight
            }
          ],
          0,
          byPointer ? null : img,
          { title: img.getAttribute("alt") || "" }
        );
      }
      // Only a thumbnail that actually loaded becomes a control; the ones
      // still waiting on a file keep their halftone placeholder, inert.
      // The control is the image, not the whole figure: the figure also holds
      // the caption, and making that clickable put a button around the text.
      var byPointer = false;
      function activate() {
        if (!img.naturalWidth) return;
        img.classList.add("thumb--zoomable");
        img.setAttribute("tabindex", "0");
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", "Enlarge: " + (img.getAttribute("alt") || "certificate"));
        img.addEventListener("pointerdown", function () {
          byPointer = true;
        });
        img.addEventListener("blur", function () {
          byPointer = false;
        });
        img.addEventListener("mousedown", function (e) {
          if (e.detail > 1) e.preventDefault();
        });
        img.addEventListener("dblclick", function (e) {
          e.preventDefault();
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
    })(thumbs[t]);
  }

  /* ------------------------------------------------------------------ theme */
  // Two modes only, dark by default; the choice is stored under "theme".
  var toggles = document.querySelectorAll("[data-theme-toggle]");

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#110e16" : "#ffffff");
    var next = theme === "dark" ? "light" : "dark";
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].setAttribute("aria-label", "Switch to " + next + " mode");
    }
  }

  function applyTheme(theme, animate, origin) {
    if (!animate || reduceMotion.matches) return setTheme(theme);
    if (typeof document.startViewTransition === "function" && origin) {
      // Circular reveal expanding from the toggle
      var r = origin.getBoundingClientRect();
      var x = Math.round(r.left + r.width / 2);
      var y = Math.round(r.top + r.height / 2);
      var radius = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)));

      window.__themeTransitioning = true;
      var transition = document.startViewTransition(function () {
        setTheme(theme);
      });

      transition.ready.then(function () {
        var anim = document.documentElement.animate(
          {
            clipPath: [
              "circle(0px at " + x + "px " + y + "px)",
              "circle(" + radius + "px at " + x + "px " + y + "px)"
            ]
          },
          {
            // Slow and even: the new edition washes across the page
            duration: 1100,
            easing: "cubic-bezier(0.45, 0, 0.25, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
        anim.finished.finally(function () {
          window.__themeTransitioning = false;
        });
      }).catch(function () {
        window.__themeTransitioning = false;
      });
      transition.finished.finally(function () {
        window.__themeTransitioning = false;
      });
      return;
    }
    root.classList.add("theme-transition");
    window.setTimeout(function () {
      root.classList.remove("theme-transition");
    }, 1000);
    setTheme(theme);
  }

  for (var t = 0; t < toggles.length; t++) {
    toggles[t].addEventListener("click", function (e) {
      if (window.__themeTransitioning) return;
      var next = currentTheme() === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", next);
      } catch (e2) {}
      applyTheme(next, true, e.currentTarget);
    });
  }
  applyTheme(currentTheme(), false);

  /* ------------------------------------------------------------- overlay menu */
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
      var first = menu.querySelector("a, button");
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
      var a = e.target.closest ? e.target.closest("a[href^='#']") : null;
      if (a) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.getAttribute("data-open") === "true") setMenu(false);
    });
    var desktop = window.matchMedia("(min-width: 1024px)");
    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", function (ev) {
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

  /* -------------------------------------------- active section + progress */
  var navLinks = document.querySelectorAll("[data-nav] a[href^='#']");
  var sections = [];
  for (var n = 0; n < navLinks.length; n++) {
    var id = navLinks[n].getAttribute("href").slice(1);
    var node = document.getElementById(id);
    if (node && sections.indexOf(node) === -1) sections.push(node);
  }

  var activeId = null;
  function setActive(id) {
    if (id === activeId) return; // scrolling inside a section changes nothing
    activeId = id;
    for (var i = 0; i < navLinks.length; i++) {
      if (navLinks[i].getAttribute("href") === "#" + id) navLinks[i].setAttribute("aria-current", "true");
      else navLinks[i].removeAttribute("aria-current");
    }
  }

  // Position-based spy: the active section is the last one whose top has
  // passed a line near the top of the viewport (25%, at most 160px). At the very bottom of the page the
  // last section wins even if it is shorter than the viewport.
  if (sections.length) {
    var spyTicking = false;
    function updateActive() {
      spyTicking = false;
      var doc = document.documentElement;
      var atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
      var line = window.scrollY + Math.min(window.innerHeight * 0.25, 160);
      var current = "";
      if (atBottom) {
        current = sections[sections.length - 1].id;
      } else {
        for (var i = 0; i < sections.length; i++) {
          var top = sections[i].getBoundingClientRect().top + window.scrollY;
          if (top <= line) current = sections[i].id;
        }
      }
      setActive(current);
    }
    window.addEventListener(
      "scroll",
      function () {
        if (!spyTicking) {
          spyTicking = true;
          window.requestAnimationFrame(updateActive);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateActive);
    window.addEventListener("load", updateActive);
    updateActive();
  }

  /* ------------------------------------------------------------ scroll reveal */
  // Section content fades up as it enters; items that arrive together are
  // staggered a little. Nothing moves under prefers-reduced-motion.
  var revealSelector =
    ".section__head, .prose, .crew, .highlight, .service, .tl, .skill-group, .card, .cert, .organization, .contact > *, .footer";
  var revealItems = document.querySelectorAll(revealSelector);
  if (revealItems.length && !reduceMotion.matches && "IntersectionObserver" in window) {
    for (var ri = 0; ri < revealItems.length; ri++) revealItems[ri].classList.add("reveal");
    var revealIO = new IntersectionObserver(
      function (entries, obs) {
        var k = 0;
        for (var i = 0; i < entries.length; i++) {
          if (!entries[i].isIntersecting) continue;
          entries[i].target.style.animationDelay = Math.min(k * 70, 420) + "ms";
          entries[i].target.classList.add("is-visible");
          obs.unobserve(entries[i].target);
          k += 1;
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    for (var rj = 0; rj < revealItems.length; rj++) revealIO.observe(revealItems[rj]);
    // Anything already on screen shows at once
    window.requestAnimationFrame(function () {
      for (var rk = 0; rk < revealItems.length; rk++) {
        if (revealItems[rk].getBoundingClientRect().top < window.innerHeight * 0.9) {
          revealItems[rk].classList.add("is-visible");
        }
      }
    });
  }

  /* ----------------------------------------------------------- resume viewer */
  // "view resume" opens the PDF in a dialog on screens with a pointer; on
  // phones (no room, and mobile browsers seldom render PDFs in frames) the
  // link opens the file itself in a new tab, as it does without JS.
  var resume = document.getElementById("resume");
  var resumeFrame = resume && resume.querySelector(".resume__frame");
  var resumeInline = window.matchMedia("(min-width: 768px) and (hover: hover)");
  if (resume && typeof resume.showModal === "function") {
    var openResume = function (e) {
      if (!resumeInline.matches) return;
      e.preventDefault();
      if (!resumeFrame.src) resumeFrame.src = resumeFrame.getAttribute("data-src");
      resume.showModal();
      document.body.style.overflow = "hidden";
    };
    var closeResume = function () {
      document.body.style.overflow = "";
    };
    var openers = document.querySelectorAll("[data-resume-open]");
    for (var ro = 0; ro < openers.length; ro++) openers[ro].addEventListener("click", openResume);
    var closers = resume.querySelectorAll("[data-resume-close]");
    for (var rc = 0; rc < closers.length; rc++) {
      closers[rc].addEventListener("click", function () {
        resume.close();
      });
    }
    resume.addEventListener("close", closeResume);
    // a click on the backdrop closes it too
    resume.addEventListener("click", function (e) {
      if (e.target === resume) resume.close();
    });
  }

  /* ------------------------------------------------------- portrait develops */
  // The halftone field behind the photo resolves in once, the first time the
  // hero is on screen (styles.css, "Developing"). A timer guarantees the
  // photo shows even if the observer never fires.
  var portrait = document.querySelector(".portrait");
  if (portrait) {
    var develop = function () {
      portrait.classList.add("is-developed");
    };
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      develop();
    } else {
      var portraitIO = new IntersectionObserver(
        function (entries, obs) {
          if (!entries[0].isIntersecting) return;
          obs.disconnect();
          window.setTimeout(develop, 120);
        },
        { threshold: 0.3 }
      );
      portraitIO.observe(portrait);
      window.setTimeout(develop, 2500);
    }
  }

  /* -------------------------------------------------------------- typed name */
  // "|" in data-type is a line break
  var typed = document.querySelector("[data-type]");
  if (typed && !reduceMotion.matches) {
    var full = typed.getAttribute("data-type");
    var showTyped = function (text) {
      typed.textContent = "";
      text.split("|").forEach(function (line, i) {
        if (i) typed.appendChild(document.createElement("br"));
        typed.appendChild(document.createTextNode(line));
      });
    };
    showTyped("");
    typed.classList.add("is-typing");
    var n = 0;
    var tick = function () {
      n += 1;
      showTyped(full.slice(0, n));
      if (n < full.length) {
        window.setTimeout(tick, 40 + Math.random() * 30);
      } else {
        window.setTimeout(function () {
          typed.classList.remove("is-typing");
        }, 1100);
      }
    };
    window.setTimeout(tick, 250);
  }

  /* ------------------------------------------------ rest what is off screen */
  // Endless decorations (the ON AIR light, the typing cursor, the trophy's
  // rays, channel 07's number) and the typing itself pause while their
  // part of the page is off screen
  if ("IntersectionObserver" in window) {
    var restIO = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) entries[i].target.classList.toggle("is-resting", !entries[i].isIntersecting);
      },
      { rootMargin: "120px 0px" }
    );
    var restOn = document.querySelectorAll(".hero, main section");
    for (var rs = 0; rs < restOn.length; rs++) restIO.observe(restOn[rs]);
  }

  /* ------------------------------------------------------------- typed roles */
  // The line under the name types each role, holds it, and backspaces it
  var roles = document.querySelector("[data-roles]");
  if (roles && !reduceMotion.matches) {
    var list = roles.getAttribute("data-roles").split("|");
    var ri = 0;
    var rn = list[0].length;
    var deleting = false;
    var hero = roles.closest(".hero");
    var step = function () {
      // nobody is watching: try again in a moment instead of typing
      if (hero && hero.classList.contains("is-resting")) return window.setTimeout(step, 600);
      var word = list[ri];
      if (!deleting) {
        rn += 1;
        roles.textContent = word.slice(0, rn);
        if (rn >= word.length) {
          deleting = true;
          return window.setTimeout(step, 2200);
        }
        return window.setTimeout(step, 75);
      }
      rn -= 1;
      roles.textContent = word.slice(0, Math.max(0, rn));
      if (rn <= 0) {
        deleting = false;
        ri = (ri + 1) % list.length;
        return window.setTimeout(step, 400);
      }
      window.setTimeout(step, 35);
    };
    // the first role is already typed out when the page arrives
    deleting = true;
    window.setTimeout(step, 3200);
  }

  /* ------------------------------------------------------------ local time */
  // Kim's time of day in the sidebar, so a client knows when a reply comes
  var clock = document.querySelector("[data-clock]");
  if (clock && typeof Intl !== "undefined") {
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: false });
    } catch (e) {}
    var showTime = function () {
      if (!fmt) return;
      clock.textContent = fmt.format(new Date()) + " gmt+8";
      clock.setAttribute("datetime", new Date().toISOString());
    };
    showTime();
    window.setInterval(showTime, 30000);
  }

  /* ------------------------------------------------------------- copy button */
  var copyBtns = document.querySelectorAll("[data-copy]");
  for (var cb = 0; cb < copyBtns.length; cb++) {
    copyBtns[cb].addEventListener("click", function () {
      var btn = this;
      var text = btn.getAttribute("data-copy");
      var label = btn.querySelector("[data-copy-label]");
      var done = function () {
        btn.classList.add("is-copied");
        if (label) label.textContent = "copied";
        window.setTimeout(function () {
          btn.classList.remove("is-copied");
          if (label) label.textContent = "copy";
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
      toTop.classList.toggle("is-shown", window.scrollY > 700);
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
