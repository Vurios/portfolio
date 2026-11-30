/* Adrian Kim P. De Guzman — portfolio
   Pixel art, drawn in the browser.

   - Kim TV, the set in the hero. Its screen is 96 x 72 pixels, on a canvas
     of twice that, 192 x 144: every drawing here works in screen pixels,
     and channel 01 alone carries all the canvas's dots, so Kim's face is
     drawn finely enough to look like Kim. Channel 01
     is Kim at the anchor desk of a late-night show: the city at night in
     the studio window, the ON AIR sign, a monitor with code on it and a
     small trophy on the desk. Kim blinks now and then, and headlines flip
     in the lower third. Channels 02 to 06 are Kim's projects, as title
     cards cut from their own pictures. tools/tv-frames.py makes all the
     frames; the page adds the cursor on the monitor, the blinking light on
     the radio mast and the trophy's glint. Changing channel brings a burst of static; the power
     key folds the picture into a line, then a dot. The light of the screen
     spills onto the page in the colour of what is on. The set surfs by
     itself until you pick up the remote, stops while it is off screen, and
     holds still under prefers-reduced-motion.
   - a glyph beside every section title, the trophy in the About highlights,
     the service icons, the remote's keys, the envelopes on the email buttons
     and channel 07's small set in Contact.

   Sprites are text, one character per pixel. Pixels of one tone merge into
   rectangles and print as a single <path>. Tones are page classes (px-*)
   that follow the theme, or fixed colours for things that keep their own
   colour, like the red set. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var docEl = document.documentElement;

  /* ================================================================ drawing */
  // "...KK..." rows from a template literal, without the indentation
  function art(text) {
    var rows = text.split("\n").filter(function (r) {
      return r.trim();
    });
    var indent = Math.min.apply(
      null,
      rows.map(function (r) {
        return r.match(/^ */)[0].length;
      })
    );
    return rows.map(function (r) {
      return r.slice(indent);
    });
  }

  function Pixels(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Array(w * h);
  }
  Pixels.prototype.set = function (x, y, t) {
    x = Math.round(x);
    y = Math.round(y);
    if (t && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = t;
  };
  Pixels.prototype.rect = function (x, y, w, h, t) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, t);
  };
  Pixels.prototype.sprite = function (x, y, rows, map) {
    for (var j = 0; j < rows.length; j++)
      for (var i = 0; i < rows[j].length; i++) {
        var ch = rows[j][i];
        if (ch !== "." && ch !== " ") this.set(x + i, y + j, map ? map[ch] : ch);
      }
  };
  Pixels.prototype.disc = function (cx, cy, r, t) {
    for (var y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (var x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) this.set(x, y, t);
  };
  // A rectangle with stepped corners: `cut` is how far in each of the first
  // rows starts (the same again, upside down, at the bottom)
  Pixels.prototype.round = function (x, y, w, h, cut, t) {
    for (var j = 0; j < h; j++) {
      var k = j < cut.length ? cut[j] : h - 1 - j < cut.length ? cut[h - 1 - j] : 0;
      this.rect(x + k, y + j, w - 2 * k, 1, t);
    }
  };
  Pixels.prototype.line = function (x0, y0, x1, y1, t) {
    var dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    var dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    var err = dx + dy;
    for (;;) {
      this.set(x0, y0, t);
      if (x0 === x1 && y0 === y1) break;
      var e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  };
  // A tone is a colour ("#fff") or a page class ("px-a")
  function toneAttr(t) {
    return t.charAt(0) === "#" ? 'fill="' + t + '"' : 'class="' + t + '"';
  }
  // One <path> per tone, runs of pixels merged into rectangles
  Pixels.prototype.paths = function (ox, oy) {
    ox = ox || 0;
    oy = oy || 0;
    var by = {};
    var open = {};
    var w = this.w;
    var flush = function (r) {
      by[r.t] = (by[r.t] || "") + "M" + (ox + r.x) + " " + (oy + r.y) + "h" + r.w + "v" + r.h + "h" + -r.w + "z";
    };
    for (var y = 0; y < this.h; y++) {
      var next = {};
      var x = 0;
      while (x < w) {
        var t = this.d[y * w + x];
        if (!t) {
          x++;
          continue;
        }
        var e = x;
        while (e + 1 < w && this.d[y * w + e + 1] === t) e++;
        var key = x + "," + e + "," + t;
        if (open[key]) {
          open[key].h++;
          next[key] = open[key];
          delete open[key];
        } else next[key] = { x: x, y: y, w: e - x + 1, h: 1, t: t };
        x = e + 1;
      }
      for (var k in open) flush(open[k]);
      open = next;
    }
    for (var k2 in open) flush(open[k2]);
    var out = "";
    for (var tone in by) out += "<path " + toneAttr(tone) + ' d="' + by[tone] + '"/>';
    return out;
  };
  function draw(rows, x, y, map) {
    var p = new Pixels(rows[0].length, rows.length);
    p.sprite(0, 0, rows, map);
    return p.paths(x || 0, y || 0);
  }
  function svgEl(markup, attrs) {
    var s = document.createElementNS(NS, "svg");
    for (var a in attrs) s.setAttribute(a, attrs[a]);
    s.innerHTML = markup;
    return s;
  }
  // A small sprite as an inline <svg>, `scale` screen px per pixel
  function icon(rows, cls, scale, map) {
    scale = scale || 2;
    return svgEl(draw(rows, 0, 0, map), {
      class: cls,
      viewBox: "0 0 " + rows[0].length + " " + rows.length,
      width: rows[0].length * scale,
      height: rows.length * scale,
      "shape-rendering": "crispEdges",
      "aria-hidden": "true",
      focusable: "false"
    });
  }

  /* ========================================== glyphs beside the titles */
  // K outline (the ink), A the accent, T teal, Y yellow, W a quiet fill
  var GLYPH_MAP = { K: "px-k", A: "px-a", T: "px-t", Y: "px-y", W: "px-w" };
  var GLYPHS = {
    // a little set with Kim on it
    about: art(`
      ..K.....K...
      ...K...K....
      KKKKKKKKKKKK
      KAAAAAAAAAAK
      KAKKKKKKKAAK
      KAKTTTTTKAYK
      KAKTKTKTKAAK
      KAKTTTTTKAYK
      KAKTKKKTKAAK
      KAKKKKKKKAAK
      KAAAAAAAAAAK
      KKKKKKKKKKKK
      .KK......KK.
    `),
    services: art(`
      ....KKKK....
      ...KK..KK...
      KKKKKKKKKKKK
      KAAAAAAAAAAK
      KAAAAAAAAAAK
      KKKKKYYKKKKK
      KAAAAYYAAAAK
      KAAAAKKAAAAK
      KAAAAAAAAAAK
      KAAAAAAAAAAK
      KKKKKKKKKKKK
    `),
    education: art(`
      .....KK.....
      ...KKWWKK...
      .KKWWWWWWKK.
      KWWWWWWWWWWK
      .KKWWWWWWKKY
      ..KKKKKKKK.Y
      ...KTTTTK..Y
      ...KTTTTK.YY
      ...KKKKKK.YY
    `),
    skills: art(`
      ..K.K.K.K..
      .KKKKKKKKK.
      KKWWWWWWWKK
      .KWTTTTTWK.
      KKWTAAATWKK
      .KWTAAATWK.
      KKWTTTTTWKK
      .KWWWWWWWK.
      .KKKKKKKKK.
      ..K.K.K.K..
    `),
    internships: art(`
      ....KKKK....
      ...KK..KK...
      KKKKKKKKKKKK
      KTTTTTTTTTTK
      KTTTTTTTTTTK
      KKKKKYYKKKKK
      KTTTTYYTTTTK
      KTTTTTTTTTTK
      KTTTTTTTTTTK
      KKKKKKKKKKKK
    `),
    organizations: art(`
      ..KKK...KKK.
      .KYYYK.KTTTK
      .KYYYK.KTTTK
      ..KKK...KKK.
      .KKKKK.KKKKK
      KAAAAAKAAAAK
      KAAAAAKAAAAK
      KAAAAAKAAAAK
      KKKKKKKKKKKK
    `),
    // a tape, for the shows
    projects: art(`
      KKKKKKKKKKKKK
      KWWWWWWWWWWWK
      KWKKKWWWKKKWK
      KWKTKWWWKTKWK
      KWKKKWWWKKKWK
      KWWWWWWWWWWWK
      KWAAAAAAAAAWK
      KWWWWWWWWWWWK
      KKKKKKKKKKKKK
    `),
    achievements: art(`
      KKKKKKKKKKKK
      KYKYYYYYYKYK
      KYKYYYYYYKYK
      .KKYYYYYYKK.
      ...KYYYYK...
      ....KYYK....
      .....KK.....
      ....KYYK....
      ...KKKKKK...
      ...KAAAAK...
      ...KKKKKK...
    `),
    certificates: art(`
      KKKKKKKKKKK..
      KWWWWWWWWWK..
      KWKKKKKKWWK..
      KWWWWWWWWWK..
      KWKKKKWKKKKK.
      KWWWWWKAAAAAK
      KKKKKKKAAAAAK
      .......KAAAK.
      .......KA.AK.
      .......KK.KK.
    `),
    contact: art(`
      KKKKKKKKKKKK
      KWKWWWWWWKWK
      KWWKWWWWKWWK
      KWWWKWWKWWWK
      KWWWWKKWWAAK
      KWWWWWWWWAAK
      KKKKKKKKKKKK
    `)
  };
  var heads = document.querySelectorAll("main section[id] .section__title");
  for (var hi = 0; hi < heads.length; hi++) {
    var gid = heads[hi].closest("section").id;
    if (GLYPHS[gid] && !heads[hi].querySelector(".px-glyph")) heads[hi].insertBefore(icon(GLYPHS[gid], "px-glyph", 3, GLYPH_MAP), heads[hi].firstChild);
  }

  /* =================================================== envelopes on email */
  // An envelope with its flap closed: the folds in ink, the lower half in
  // the paper's own shade
  var MAIL_MAP = { K: "#16121c", W: "#fffaf2", L: "#e3dceb" };
  var MAIL = art(`
    KKKKKKKKKKKKKKKK
    KKWWWWWWWWWWWWKK
    KWKWWWWWWWWWWKWK
    KWWKWWWWWWWWKWWK
    KWWWKKWWWWKKWWWK
    KWWWWWKKKKWWWWWK
    KWWWWKLLLLKWWWWK
    KWWWKLLLLLLKWWWK
    KWWKLLLLLLLLKWWK
    KWKLLLLLLLLLLKWK
    KKKKKKKKKKKKKKKK
  `);
  var mails = document.querySelectorAll("[data-px-mail]");
  for (var mj = 0; mj < mails.length; mj++) {
    var old = mails[mj].querySelector(".icon");
    var env = icon(MAIL, "icon px-mail", 2, MAIL_MAP);
    if (old) mails[mj].replaceChild(env, old);
    else mails[mj].insertBefore(env, mails[mj].firstChild);
  }

  /* ====================================== channel 07, waiting for a project */
  // A small set showing colour bars: nothing on yet. The channel number sits
  // in its own group so it can blink like a set's on-screen display.
  var TV07 = art(`
    .......W................W.......
    ........MM............MM........
    ..........MM........MM..........
    ............M......M............
    ............KZZZZZZK............
    ............KKKKKKKK............
    KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
    KRhhhhhhhhhhhhhhhhhhhhhhhhhhhRRK
    KhKKKKKKKKKKKKKKKKKKKKKKRssssssK
    KhKwwwyyycccgkkkkkkkkkkKRssssssK
    KhKwwwyyycccgkkkkkkkkkkKRsKKKssK
    KhKwwwyyycccgkkkkkkkkkkKRsKMKssK
    KhKwwwyyycccgkkkkkkkkkkKRsKKKssK
    KhKwwwyyycccgkkkkkkkkkkKRssssssK
    KhKwwwyyycccgkkkkkkkkkkKRssssssK
    KhKwwwyyycccgkkkkkkkkkkKRsKKKssK
    KhKwwwyyycccgggmmmrrrbbKRsKMKssK
    KhKwwwyyycccgggmmmrrrbbKRsKKKssK
    KhKwwwyyycccgggmmmrrrbbKRssssssK
    KhKwwwyyycccgggmmmrrrbbKRsKKKssK
    KhKnnnnnWWWWWpppppkkkkkKRssssssK
    KhKnnnnnWWWWWpppppkkkkkKRsKKKssK
    KhKnnnnnWWWWWpppppkkkkkKRssssssK
    KhKKKKKKKKKKKKKKKKKKKKKKRssssssK
    KssssssssssssssssssssssssssssssK
    KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
    ...KKKKK................KKKKK...
    ...KKKKK................KKKKK...
  `);
  var TV07_MAP = {
    K: "#1d1118", R: "#d64a3b", h: "#ef725f", s: "#a9362c", Z: "#413040", M: "#d8d2df", W: "#fbf8fd",
    w: "#c9c3d1", y: "#ffd452", c: "#5cdbc4", g: "#6cc66a", m: "#d95bb3", r: "#ff644f", b: "#4f6fd6",
    n: "#0e1640", p: "#2a0f45", k: "#05040a"
  };
  var OSD07 = art(`
    GGG.GGG
    G.G...G
    G.G..G.
    G.G..G.
    GGG..G.
  `);
  var tvSlots = document.querySelectorAll("[data-px-tv07]");
  for (var tj = 0; tj < tvSlots.length; tj++) {
    tvSlots[tj].appendChild(
      svgEl(draw(TV07, 0, 0, TV07_MAP) + '<g class="tv07__osd">' + draw(OSD07, 15, 10, { G: "#7dffb4" }) + "</g>", {
        class: "px-tv07",
        viewBox: "0 0 32 28",
        width: 128,
        height: 112,
        "shape-rendering": "crispEdges",
        "aria-hidden": "true",
        focusable: "false"
      })
    );
  }

  /* ======================================================= the trophy */
  // 23 wide: the cup, the star and the base all centre on column 11
  var TROPHY = art(`
    ....YYYYYYYYYYYYYYY....
    ..yyHHYYYYYYYYYYYYYyy..
    .y..YHHYYYYYYYYYYYs..y.
    y...YHYYYYYYYYYYYYs...y
    y...YHYYYYYSYYYYYYs...y
    y...YHYYYYSSSYYYYYs...y
    .y..YHYYSSSSSSSYYYs..y.
    ..y.YYYYYSSSSSYYYYs.y..
    ...yYYYYYSSYSSYYYYsy...
    .....YYYYYYYYYYYYs.....
    ......YYYYYYYYYYs......
    .......YYYYYYYYs.......
    ........YYYYYYs........
    .........YYYYs.........
    ..........YYs..........
    ..........YYs..........
    .........YYYss.........
    ........YYYYYss........
    .....BBBBBBBBBBBBB.....
    .....BbbbbbbbbbbbB.....
    .....BbWWWWWWWWWbB.....
    .....BbbbbbbbbbbbB.....
    ....BBBBBBBBBBBBBBB....
  `);
  var TROPHY_MAP = { Y: "#f5b82e", H: "#fff1b8", y: "#d9971c", s: "#c4800f", S: "#fff6d6", B: "#3b2c39", b: "#54404f", W: "#e9e2ef" };
  var cups = document.querySelectorAll("[data-px-trophy]");
  for (var ci = 0; ci < cups.length; ci++) cups[ci].appendChild(icon(TROPHY, "px-trophy", 3, TROPHY_MAP));

  /* ================================================= the service icons */
  var SERVICE = {
    web: art(`
      KKKKKKKKKKKKKKKK
      KAKYKTKKKKKKKKKK
      KWWWWWWWWWWWWWWK
      KWTTTTTWMMMMMMWK
      KWTTTTTWWWWWWWWK
      KWTTTTTWMMMMMWWK
      KWTTTTTWWWWWWWWK
      KWWWWWWWMMMMMMWK
      KWWWWWWWWWWWWWWK
      KWAAAAWWWWWWWWWK
      KWWWWWWWWWWWWWWK
      KKKKKKKKKKKKKKKK
    `),
    mobile: art(`
      ..KKKKKKKKKK..
      .KWWWWWWWWWWK.
      .KWTTTTTTTTWK.
      .KWTAAAAAATWK.
      .KWTTTTTTTTWK.
      .KWTMMMMMMTWK.
      .KWTTTTTTTTWK.
      .KWTMMMMTTTWK.
      .KWTTTTTTTTWK.
      .KWTYYYYYYTWK.
      .KWTTTTTTTTWK.
      .KWWWWWWWWWWK.
      .KWWWWKKWWWWK.
      ..KKKKKKKKKK..
    `),
    ai: art(`
      ......A.........
      ......A.........
      .....AAA....Y...
      .....AAA...YYY..
      ....AAAAA...Y...
      ..AAAAAAAAA.....
      AAAAAAAAAAAAA...
      ..AAAAAAAAA.....
      ....AAAAA.......
      .....AAA.....T..
      .....AAA....TTT.
      ......A....TTTTT
      ......A.....TTT.
      .............T..
    `),
    qa: art(`
      ....KKKKK.......
      ..KK.....KK.....
      .K..A...A..K....
      .K...AAA...K....
      K...AAAAA...K...
      K..AAKAKAA..K...
      K...AAAAA...K...
      K...A.A.A...K...
      .K.........K....
      .K.........K....
      ..KK.....KK.....
      ....KKKKKYY.....
      ..........YYY...
      ...........YYY..
      ............YYY.
      .............YY.
    `)
  };
  var SERVICE_MAP = { K: "px-k", A: "px-a", T: "px-t", Y: "px-y", W: "px-w", M: "px-m" };
  var slots = document.querySelectorAll("[data-px-icon]");
  for (var sj = 0; sj < slots.length; sj++) {
    var rows = SERVICE[slots[sj].getAttribute("data-px-icon")];
    if (rows) slots[sj].appendChild(icon(rows, "px-service", 3, SERVICE_MAP));
  }

  /* ===================================================== remote keys */
  var KEYS = {
    prev: art(`
      ....K
      ...KK
      ..KKK
      .KKKK
      ..KKK
      ...KK
      ....K
    `),
    next: art(`
      K....
      KK...
      KKK..
      KKKK.
      KKK..
      KK...
      K....
    `),
    power: art(`
      ...K...
      .K.K.K.
      K..K..K
      K.....K
      K.....K
      .K...K.
      ..KKK..
    `),
    pause: art(`
      KK.KK
      KK.KK
      KK.KK
      KK.KK
      KK.KK
      KK.KK
      KK.KK
    `),
    play: art(`
      K....
      KK...
      KKK..
      KKKK.
      KKK..
      KK...
      K....
    `)
  };
  var keySlots = document.querySelectorAll("[data-px-key]");
  for (var kj = 0; kj < keySlots.length; kj++) {
    var kr = KEYS[keySlots[kj].getAttribute("data-px-key")];
    if (kr) keySlots[kj].appendChild(icon(kr, "px-key", 2, { K: "px-cur" }));
  }

  /* ============================================================ Kim TV */
  var tvRoot = document.querySelector("[data-tv]");
  if (tvRoot) kimTV(tvRoot);

  function kimTV(tv) {
    var hero = tv.closest(".hero") || tv.parentNode;
    var set = tv.querySelector("[data-tv-set]");
    var screen = tv.querySelector("[data-tv-screen]");
    var canvas = tv.querySelector("[data-tv-canvas]");
    var glowCanvas = tv.querySelector("[data-tv-glow]");
    var osd = tv.querySelector("[data-tv-osd]");
    var tag = tv.querySelector("[data-tv-tag]");
    var lineEl = tv.querySelector("[data-tv-line]");
    var chEl = tv.querySelector("[data-tv-ch]");
    var titleEl = tv.querySelector("[data-tv-title]");
    var descEl = tv.querySelector("[data-tv-desc]");
    var linkEl = tv.querySelector("[data-tv-link]");
    var liveEl = tv.querySelector("[data-tv-live]");
    var pauseBtn = tv.querySelector("[data-tv-pause]");
    var powerBtn = tv.querySelector("[data-tv-power]");
    if (!set || !screen || !canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    // the canvas has two dots a screen pixel; everything below draws in
    // screen pixels (96 x 72) except channel 01's frames, which have a dot each
    var DOTS = 2;
    ctx.setTransform(DOTS, 0, 0, DOTS, 0, 0);

    /* ------------------------------------------------------ the set */
    var W = 132, H = 126;
    var C = {
      o: "#1d1118", // outline
      b: "#d64a3b", // red body
      h: "#ef725f", // lit edge
      hh: "#ffa08a", // glint
      s: "#a9362c", // shade
      ss: "#7c231c", // deep shade
      z: "#2b1e29", // bezel
      zr: "#413040", // bezel rim
      m: "#d8d2df", // metal
      mh: "#fbf8fd", // metal, lit
      ms: "#958ea2", // metal, in shade
      g: "#5e1a14" // grille slot
    };
    var body = new Pixels(W, H);
    // feet
    [16, 104].forEach(function (x) {
      body.rect(x, 115, 12, 8, C.o);
      body.rect(x + 1, 116, 10, 6, C.zr);
      body.rect(x + 1, 116, 10, 1, C.ms);
    });
    // the cabinet, lit from the upper left
    body.round(2, 32, 128, 86, [3, 2, 1, 1], C.o);
    body.round(3, 33, 126, 84, [2, 1, 1], C.b);
    body.rect(6, 34, 120, 2, C.h);
    body.rect(9, 34, 16, 1, C.hh);
    body.rect(4, 37, 1, 75, C.h);
    body.rect(127, 37, 1, 75, C.s);
    body.rect(5, 112, 122, 4, C.s);
    body.rect(7, 115, 118, 1, C.ss);
    // the bezel round the glass
    body.round(7, 35, 102, 78, [2, 1], C.o);
    body.round(8, 36, 100, 76, [2, 1], C.z);
    body.rect(9, 37, 98, 74, C.zr);
    body.rect(10, 38, 96, 72, "#05040a");
    // a badge under the glass
    body.rect(52, 113, 12, 2, C.m);
    body.rect(52, 113, 12, 1, C.mh);
    // the control panel: two knobs, the grille, the power key
    body.rect(111, 37, 15, 76, C.s);
    body.rect(111, 37, 15, 1, C.ss);
    body.rect(111, 37, 1, 76, C.ss);
    [47, 63].forEach(function (cy) {
      body.disc(118, cy, 5.2, C.o);
      body.disc(118, cy, 4.2, C.m);
      [[-2, -3], [-3, -2], [-1, -3], [-3, -1]].forEach(function (d) {
        body.set(118 + d[0], cy + d[1], C.mh);
      });
      [[2, 3], [3, 2], [1, 3], [3, 1]].forEach(function (d) {
        body.set(118 + d[0], cy + d[1], C.ms);
      });
    });
    for (var gy = 74; gy <= 97; gy += 3) {
      body.rect(113, gy, 11, 1, C.g);
      body.rect(113, gy + 1, 11, 1, C.b);
    }
    body.rect(113, 103, 11, 6, C.o);
    body.rect(114, 104, 9, 4, C.zr);
    body.rect(114, 104, 9, 1, C.ms);

    // the rabbit ears, on a base of their own (they wobble on a channel change)
    var ears = new Pixels(W, 34);
    ears.line(61, 27, 35, 4, C.ms);
    ears.line(60, 27, 34, 4, C.m);
    ears.line(71, 27, 89, 2, C.ms);
    ears.line(72, 27, 90, 2, C.m);
    ears.disc(34, 3, 1.6, C.o);
    ears.set(34, 3, C.mh);
    ears.disc(90, 2, 1.6, C.o);
    ears.set(90, 2, C.mh);
    ears.round(50, 26, 32, 7, [2, 1], C.o);
    ears.round(51, 27, 30, 5, [1], C.z);
    ears.rect(53, 27, 26, 1, C.zr);

    // the channel knob's pointer, one step per channel
    var POINT = [[-2, -2], [0, -3], [2, -2], [3, 0], [2, 2], [0, 3]];
    var art0 =
      '<g class="tv__ears">' + ears.paths() + "</g>" +
      body.paths() +
      '<rect class="tv__pointer" x="117" y="43" width="2" height="2" fill="#1d1118"/>' +
      '<rect class="tv__led" x="119" y="105" width="2" height="2"/>' +
      '<rect class="tv__knob-hit" x="112" y="41" width="13" height="13" fill="transparent"/>';
    var svg = svgEl(art0, {
      class: "tv__art",
      viewBox: "0 0 " + W + " " + H,
      "shape-rendering": "crispEdges",
      "aria-hidden": "true",
      focusable: "false"
    });
    set.insertBefore(svg, set.firstChild);
    var pointer = svg.querySelector(".tv__pointer");
    var knobHit = svg.querySelector(".tv__knob-hit");

    /* ---------------------------------------------------- channels */
    var CHANNELS = [
      {
        id: "kim",
        title: "Kim, live",
        desc: "Full-stack, mobile and QA: products built end to end, from the database to the screen.",
        href: "#about",
        go: "meet Kim",
        tag: "live",
        lines: ["Open for work", "Full-stack developer", "Web · Mobile · QA", "BSIT, Bicol University", "From database to UI"],
        label: "Kim at the Kim TV anchor desk, the city at night behind, in pixels"
      },
      {
        id: "pieces-of-home",
        title: "Pieces of Home",
        desc: "A cozy 3D browser game about the machines left on the Moon and Mars.",
        href: "#project-pieces-of-home",
        go: "see the project",
        tag: "ch 02",
        lines: ["Pieces of Home", "A cozy 3D game", "To the Moon and Mars"],
        label: "Pieces of Home's title screen, in pixels"
      },
      {
        id: "devtayo",
        title: "DevTayo",
        desc: "A verified builder community and teammate matchmaker for Bicol University students.",
        href: "#project-devtayo",
        go: "see the project",
        tag: "ch 03",
        lines: ["DevTayo", "Tara, build tayo", "For student devs"],
        label: "DevTayo's logo and its line, Tara, build tayo, in pixels"
      },
      {
        id: "saro",
        title: "SARO",
        desc: "A geo-reporting and emergency dispatch platform for Legazpi City.",
        href: "#project-saro",
        go: "see the project",
        tag: "ch 04",
        lines: ["SARO", "Emergency dispatch", "3rd at Ibalong"],
        label: "The SARO mark over its name and its line, in pixels"
      },
      {
        id: "argusph",
        title: "ARGUSPH",
        desc: "Crime and incident reporting for the PNP Polangui station.",
        href: "#project-argusph",
        go: "see the project",
        tag: "ch 05",
        lines: ["ARGUSPH", "Incident reports", "Web and mobile"],
        label: "The ARGUSPH shield over its name and its line, in pixels"
      },
      {
        id: "library-assistant",
        title: "Book Collection",
        desc: "An AI-integrated book collection system with data analytics.",
        href: "#project-library-assistant",
        go: "see the project",
        tag: "ch 06",
        lines: ["Book Collection", "AI and analytics", "Bicol University"],
        label: "The Bicol University library system's seal over its name and its line, in pixels"
      }
    ];
    var frames = {};
    var ambient = {};
    function load(name, done) {
      if (frames[name]) return done && done(frames[name]);
      var img = new Image();
      img.onload = function () {
        frames[name] = img;
        if (!ambient[name]) ambient[name] = averageColour(img);
        if (done) done(img);
      };
      img.src = "assets/tv/" + name + ".png";
    }
    function averageColour(img) {
      try {
        var c = document.createElement("canvas");
        c.width = 12;
        c.height = 9;
        var g = c.getContext("2d");
        g.drawImage(img, 0, 0, 12, 9);
        var d = g.getImageData(0, 0, 12, 9).data;
        var r = 0, gg = 0, b = 0, n = 0;
        for (var i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) continue;
          r += d[i];
          gg += d[i + 1];
          b += d[i + 2];
          n++;
        }
        if (!n) return [255, 190, 150];
        // lifted towards white: light, not paint
        return [r / n, gg / n, b / n].map(function (v) {
          return Math.round(v * 0.6 + 255 * 0.4);
        });
      } catch (e) {
        return [255, 190, 150];
      }
    }

    /* ------------------------------------------- painting the glass */
    var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    // Channel 01 is a finished frame (tools/tv-frames.py, which keeps the
    // same numbers); the page adds the cursor after the code on the monitor,
    // the light on the radio mast going on and off, and now and then a glint
    // on the trophy
    var CURSOR = [11, 47, 1, 3];
    var MAST = [87, 13];
    var GLINT = [82, 43];
    var cursorOn = true;
    var mastOn = true;
    var glint = false;
    function paint(ch, blink) {
      ctx.imageSmoothingEnabled = false;
      if (ch === 0) {
        var f = frames[blink ? "kim-blink" : "kim"] || frames.kim;
        if (f) ctx.drawImage(f, 0, 0, 96, 72);
        else {
          ctx.fillStyle = "#111a35";
          ctx.fillRect(0, 0, 96, 72);
        }
        if (cursorOn) {
          ctx.fillStyle = "#5cdbc4";
          ctx.fillRect(CURSOR[0], CURSOR[1], CURSOR[2], CURSOR[3]);
        }
        if (!mastOn) {
          ctx.fillStyle = "#121637";
          ctx.fillRect(MAST[0], MAST[1], 1, 1);
        }
        if (glint) {
          ctx.fillStyle = "#fffbe6";
          ctx.fillRect(GLINT[0], GLINT[1] - 1, 1, 3);
          ctx.fillRect(GLINT[0] - 1, GLINT[1], 3, 1);
        }
      } else {
        var g = frames[CHANNELS[ch].id];
        if (g) ctx.drawImage(g, 0, 0, 96, 72);
        else {
          ctx.fillStyle = "#05040a";
          ctx.fillRect(0, 0, 96, 72);
        }
      }
    }
    function noise() {
      // static in screen pixels: each grain fills its DOTS x DOTS dots
      var cw = 96 * DOTS;
      var img = ctx.createImageData(cw, 72 * DOTS);
      var roll = Math.floor(Math.random() * 72);
      for (var y = 0; y < 72; y++) {
        var band = Math.abs(y - roll) < 3 ? 70 : 0;
        for (var x = 0; x < 96; x++) {
          var v = Math.min(255, Math.floor(Math.random() * 200) + band);
          for (var dy = 0; dy < DOTS; dy++)
            for (var dx = 0; dx < DOTS; dx++) {
              var o = ((y * DOTS + dy) * cw + x * DOTS + dx) * 4;
              img.data[o] = v;
              img.data[o + 1] = v;
              img.data[o + 2] = Math.min(255, v + 12);
              img.data[o + 3] = 255;
            }
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    // A test card, while the set warms up
    function bars() {
      var top = ["#c9c3d1", "#ffd452", "#5cdbc4", "#6cc66a", "#d95bb3", "#ff644f", "#4f6fd6"];
      var w = 96 / 7;
      for (var i = 0; i < 7; i++) {
        ctx.fillStyle = top[i];
        ctx.fillRect(Math.round(i * w), 0, Math.ceil(w), 50);
        ctx.fillStyle = top[6 - i];
        ctx.fillRect(Math.round(i * w), 50, Math.ceil(w), 7);
      }
      ctx.fillStyle = "#0e1640";
      ctx.fillRect(0, 57, 24, 15);
      ctx.fillStyle = "#f7f2eb";
      ctx.fillRect(24, 57, 24, 15);
      ctx.fillStyle = "#2a0f45";
      ctx.fillRect(48, 57, 24, 15);
      ctx.fillStyle = "#05040a";
      ctx.fillRect(72, 57, 24, 15);
    }

    /* ------------------------------------- the light on the page */
    var glowCtx = glowCanvas && glowCanvas.getContext ? glowCanvas.getContext("2d") : null;
    // the glow canvas covers the set and 24 units round it, at 2 units a pixel
    var GW = (W + 48) / 2, GH = (H + 48) / 2;
    if (glowCanvas) {
      glowCanvas.width = GW;
      glowCanvas.height = GH;
    }
    function glow(rgb) {
      if (!glowCtx) return;
      var light = docEl.getAttribute("data-theme") === "light";
      var img = glowCtx.createImageData(GW, GH);
      var cx = (24 + 58) / 2, cy = (24 + 74) / 2;
      var on = power ? 1 : 0;
      for (var y = 0; y < GH; y++)
        for (var x = 0; x < GW; x++) {
          var dx = (x - cx) / 44, dy = (y - cy) / 40;
          var v = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
          var lvl = Math.floor(v * 4 + BAYER[(y & 3) * 4 + (x & 3)] / 16);
          if (lvl <= 0 || !on) continue;
          var o = (y * GW + x) * 4;
          img.data[o] = rgb[0];
          img.data[o + 1] = rgb[1];
          img.data[o + 2] = rgb[2];
          img.data[o + 3] = Math.min(4, lvl) * (light ? 16 : 22);
        }
      glowCtx.putImageData(img, 0, 0);
    }

    /* ---------------------------------------------------- the state */
    var channel = 0;
    var power = true;
    var paused = false;
    var tookRemote = false;
    var visible = true;
    var busy = false; // static or the power fold is playing

    // The lower third: one short headline at a time, flipping every few
    // seconds (held still when paused, off screen or under reduced motion)
    var lineIndex = 0;
    function setLine(i) {
      if (!lineEl) return;
      var ls = CHANNELS[channel].lines;
      lineIndex = i % ls.length;
      lineEl.textContent = ls[lineIndex];
      fitLine();
    }
    // A headline too long for the bar drops to the smaller pixel size, so
    // no letter is ever cut off at the edge of the screen
    function fitLine() {
      if (!lineEl) return;
      var bar = lineEl.parentNode;
      var cs = window.getComputedStyle(bar);
      var room = bar.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      lineEl.classList.remove("is-long");
      if (room > 0 && lineEl.offsetWidth > room) lineEl.classList.add("is-long");
    }
    window.addEventListener("resize", fitLine);
    function guide(ch, user) {
      var c = CHANNELS[ch];
      var num = "ch 0" + (ch + 1);
      if (chEl) chEl.textContent = num;
      if (titleEl) titleEl.textContent = c.title;
      if (descEl) descEl.textContent = c.desc;
      if (linkEl) {
        linkEl.setAttribute("href", c.href);
        linkEl.textContent = c.go;
      }
      if (tag) tag.textContent = c.tag;
      setLine(0);
      canvas.setAttribute("aria-label", c.label + ", channel " + (ch + 1) + ".");
      if (user && liveEl) liveEl.textContent = "Channel " + (ch + 1) + ": " + c.title + ".";
      if (pointer) {
        pointer.setAttribute("x", 117 + POINT[ch][0]);
        pointer.setAttribute("y", 46 + POINT[ch][1]);
      }
      tv.setAttribute("data-channel", c.id);
    }
    function showOSD(ch) {
      if (!osd) return;
      osd.textContent = "ch 0" + (ch + 1);
      osd.classList.add("is-on");
      window.clearTimeout(showOSD.t);
      showOSD.t = window.setTimeout(function () {
        osd.classList.remove("is-on");
      }, 2400);
    }

    function tune(ch, user) {
      ch = (ch + CHANNELS.length) % CHANNELS.length;
      if (user) {
        tookRemote = true;
        schedule();
      }
      if (!power) {
        channel = ch;
        if (user) turn(true, true);
        return;
      }
      channel = ch;
      guide(ch, user);
      document.dispatchEvent(new CustomEvent("kimtv:channel", { detail: { id: CHANNELS[ch].id, ch: ch + 1, title: CHANNELS[ch].title, user: !!user } }));
      var finish = function () {
        busy = false;
        load(CHANNELS[ch].id === "kim" ? "kim" : CHANNELS[ch].id, function () {
          if (channel !== ch || !power) return;
          paint(ch);
          glow(ambient[ch === 0 ? "kim" : CHANNELS[ch].id] || [255, 190, 150]);
        });
        paint(ch);
      };
      if (reduceMotion) return finish();
      busy = true;
      showOSD(ch);
      tv.classList.remove("is-wobbling");
      void tv.offsetWidth;
      tv.classList.add("is-wobbling");
      var n = 0;
      var t = window.setInterval(function () {
        noise();
        if (++n >= 9) {
          window.clearInterval(t);
          finish();
        }
      }, 34);
    }

    // Off: the picture folds to a line, then a dot. On: a test card first.
    function turn(on, user) {
      if (on === power) return;
      power = on;
      tv.classList.toggle("is-off", !on);
      if (powerBtn) powerBtn.setAttribute("aria-label", on ? "Turn Kim TV off" : "Turn Kim TV on");
      if (user && liveEl) liveEl.textContent = on ? "Kim TV is on." : "Kim TV is off.";
      document.dispatchEvent(new CustomEvent("kimtv:power", { detail: { on: on, user: !!user } }));
      glow(ambient[channel === 0 ? "kim" : CHANNELS[channel].id] || [255, 190, 150]);
      if (!on) {
        schedule();
        return;
      }
      if (reduceMotion) {
        tune(channel, false);
        return;
      }
      bars();
      tv.classList.remove("is-booting");
      void tv.offsetWidth;
      tv.classList.add("is-booting");
      busy = true;
      window.setTimeout(function () {
        busy = false;
        tune(channel, false);
      }, 650);
    }

    /* --------------------------------- surfing, blinking, the graphic */
    var surfTimer = 0;
    function schedule() {
      window.clearTimeout(surfTimer);
      if (reduceMotion || paused || tookRemote || !visible || !power) return;
      surfTimer = window.setTimeout(function () {
        tune(channel + 1, false);
        schedule();
      }, channel === 0 ? 11000 : 7000);
    }
    var blinkTimer = 0;
    function blinkLater() {
      window.clearTimeout(blinkTimer);
      if (reduceMotion) return;
      blinkTimer = window.setTimeout(function () {
        if (!paused && visible && power && !busy && channel === 0) {
          blinkNow = true;
          paint(0, true);
          window.setTimeout(function () {
            blinkNow = false;
            if (channel === 0 && power && !busy) paint(0);
          }, 140);
        }
        blinkLater();
      }, 2400 + Math.random() * 3800);
    }
    // The cursor on the monitor blinks, the mast's light goes on and off,
    // and every so often the trophy glints
    var tickTimer = 0;
    var ticks = 0;
    var blinkNow = false;
    function tickLater() {
      window.clearInterval(tickTimer);
      if (reduceMotion) return;
      tickTimer = window.setInterval(function () {
        if (paused || !visible || !power || busy || channel !== 0) return;
        ticks++;
        cursorOn = !cursorOn;
        mastOn = ticks % 4 < 2;
        glint = ticks % 14 === 0;
        paint(0, blinkNow);
      }, 530);
    }

    var lineTimer = 0;
    function linesLater() {
      window.clearInterval(lineTimer);
      if (reduceMotion) return;
      lineTimer = window.setInterval(function () {
        if (paused || !visible || !power || busy || !lineEl) return;
        lineEl.classList.remove("is-flipping");
        void lineEl.offsetWidth;
        lineEl.classList.add("is-flipping");
        window.setTimeout(function () {
          setLine(lineIndex + 1);
        }, 120);
      }, 3200);
    }
    function sync() {
      var still = paused || !visible || document.hidden;
      tv.classList.toggle("is-paused", still);
      schedule();
    }

    /* ---------------------------------------------------- controls */
    function on(sel, fn) {
      var els = tv.querySelectorAll(sel);
      for (var i = 0; i < els.length; i++) els[i].addEventListener("click", fn);
    }
    on("[data-tv-prev]", function () {
      tune(channel - 1, true);
    });
    on("[data-tv-next]", function () {
      tune(channel + 1, true);
    });
    on("[data-tv-power]", function () {
      tookRemote = true;
      turn(!power, true);
    });
    if (knobHit) {
      knobHit.style.cursor = "pointer";
      knobHit.addEventListener("click", function () {
        tune(channel + 1, true);
      });
    }
    screen.addEventListener("click", function (e) {
      if (e.target.closest("a, button")) return;
      if (!power) turn(true, true);
      else tune(channel + 1, true);
    });
    if (pauseBtn) {
      if (reduceMotion) pauseBtn.hidden = true;
      pauseBtn.addEventListener("click", function () {
        paused = !paused;
        var label = pauseBtn.querySelector("[data-pause-label]");
        if (label) label.textContent = paused ? "play" : "pause";
        var keyIcons = pauseBtn.querySelectorAll("[data-px-key]");
        for (var i = 0; i < keyIcons.length; i++) keyIcons[i].hidden = (keyIcons[i].getAttribute("data-px-key") === "play") !== paused;
        sync();
      });
    }
    // "watch on Kim TV" on a project card: back up to the set, on that channel
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-tv-tune]");
      if (!b) return;
      e.preventDefault();
      var n = parseInt(b.getAttribute("data-tv-tune"), 10) - 1;
      tv.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      window.setTimeout(function () {
        if (!power) {
          channel = n;
          turn(true, true);
        } else tune(n, true);
      }, reduceMotion ? 0 : 450);
    });

    /* ------------------------------------- size: whole device pixels */
    // Units are 1 screen pixel of the set; each is a whole number of device
    // pixels, so the art stays crisp on any display
    function size() {
      var avail = hero.clientWidth;
      var wide = avail >= 880;
      var room = wide ? Math.min(avail * 0.46, 480) : Math.min(avail, 460);
      var dpr = window.devicePixelRatio || 1;
      var u = Math.max(1, Math.floor((room * dpr) / W)) / dpr;
      tv.style.setProperty("--u", u + "px");
    }
    size();
    if ("ResizeObserver" in window) new ResizeObserver(size).observe(hero);
    else window.addEventListener("resize", size);

    /* ------------------------------------------------------- start */
    guide(0, false);
    load("kim", function () {
      if (channel === 0 && power) paint(0);
      glow(ambient.kim);
    });
    load("kim-blink");
    // the channels arrive once the page has settled
    window.setTimeout(function () {
      CHANNELS.slice(1).forEach(function (c) {
        load(c.id);
      });
    }, reduceMotion ? 0 : 1500);
    paint(0);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          visible = entries[0].isIntersecting;
          sync();
        },
        { threshold: 0.2 }
      ).observe(set);
    }
    document.addEventListener("visibilitychange", sync);
    // the theme changes how the light falls on the page
    new MutationObserver(function () {
      glow(ambient[channel === 0 ? "kim" : CHANNELS[channel].id] || [255, 190, 150]);
    }).observe(docEl, { attributes: true, attributeFilter: ["data-theme"] });
    blinkLater();
    tickLater();
    linesLater();
    sync();
  }
})();
