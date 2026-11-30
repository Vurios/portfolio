/* Adrian Kim P. De Guzman — portfolio
   Pixel art, drawn in the page's own ink so it follows the theme:

   - fig. 1, under the hero: how a project travels. An idea lands as a paper
     plane, goes through DESIGN and BUILD, is checked at TEST (where a bug
     crawls out and gets zapped), and leaves on a rocket that lands again for
     the next one. The stage labels under it are buttons that explain each step.
   - a small pixel glyph beside every section title
   - a paper plane on the "Send an email" button that takes off on hover

   Sprites are text, one character per pixel: K is ink, G a mid grey for
   shading and dither, W the paper (it hides whatever is behind). Pixels of
   one tone merge into rectangles and print as a single <path>, so the art is
   crisp at any size and light to load. The loop runs on the Web Animations
   API, pauses while off screen, and does not move at all under
   prefers-reduced-motion: the still picture is complete on its own. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TONES = { K: "px-k", G: "px-g", W: "px-w" };

  /* ------------------------------------------------------------ drawing */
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
    if (t && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = t;
  };
  Pixels.prototype.rect = function (x, y, w, h, t) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, t);
  };
  Pixels.prototype.sprite = function (x, y, rows, map) {
    for (var j = 0; j < rows.length; j++)
      for (var i = 0; i < rows[j].length; i++) {
        var ch = rows[j][i];
        if (ch !== "." && ch !== " ") this.set(x + i, y + j, map ? map[ch] || ch : ch);
      }
  };
  // A box: ink outline, paper inside
  Pixels.prototype.box = function (x, y, w, h) {
    this.rect(x, y, w, h, "K");
    this.rect(x + 1, y + 1, w - 2, h - 2, "W");
  };
  // Checkerboard shading
  Pixels.prototype.dither = function (x, y, w, h, t) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) if ((x + i + y + j) % 2 === 0) this.set(x + i, y + j, t || "G");
  };
  // One <path> per tone, rows merged into rectangles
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
    for (var tone in by) out += '<path class="' + (TONES[tone] || tone) + '" d="' + by[tone] + '"/>';
    return out;
  };
  function draw(rows, x, y, map) {
    var p = new Pixels(rows[0].length, rows.length);
    p.sprite(0, 0, rows, map);
    return p.paths(x, y);
  }

  /* ------------------------------------------------------------ sprites */
  var PLANE = art(`
    K..........
    KKK........
    .KKKKK.....
    .KKKKKKKKKK
    .GGGGGGG...
    GGG........
  `);
  var BULB = art(`
    ..KKK..
    .KWWWK.
    KWWWGWK
    KWWWWWK
    KWWWWWK
    .KWWWK.
    ..KWK..
    ..KKK..
    ...K...
  `);
  var BLUEPRINT = art(`
    KKKKKKKKKKK
    KWWWKKWWWWK
    KWKWKKKKKKK
    KWWWKKWWWKK
    KKKKKKKKKKK
    KWWWWWWWWWK
    KKKKKKKKKKK
    KWWWKKWWWWK
  `);
  var APP = art(`
    KKKKKKKKK..
    KWKWKKKKK..
    KWWWWWWWK..
    KWGGWWWKKKK
    KWGGWWWKWWK
    KWWWWWWKWWK
    KWGGGGWKWWK
    KKKKKKKKWWK
    .......KKKK
  `);
  var BUG = [
    art(`
      .G..G.
      ..GG..
      .KKKK.
      K.KK.K
    `),
    art(`
      ......
      GG..GG
      .KKKK.
      K.KK.K
    `),
  ];
  var SPARK = art(`
    ..K..
    .....
    K.K.K
    .....
    ..K..
  `);
  var STAR = art(`
    ...K...
    ...K...
    ..KKK..
    KKKKKKK
    ..KKK..
    ...K...
    ...K...
  `);
  var ROCKET = art(`
    ......KK......
    .....KKKK.....
    .....KKKK.....
    ....KKKKKK....
    ....KKKKKK....
    ...KKKKKKKK...
    ...KKKKKKKK...
    ...KKKKKKKK...
    ...KWWWWWWK...
    ...KGWWWWWK...
    ...KGWKKWWK...
    ...KGKWGKWK...
    ...KGKGGKWK...
    ...KGWKKWWK...
    ...KGWWWWWK...
    ...KKKKKKKK...
    ...KGWWWWWK...
    ...KGWWWWWK...
    ...KGWWWWWK...
    ...KGWWWWWK...
    ...KGWWWWWK...
    ...KGWWWWWK...
    ...KGWWWWWK...
    ..KKGWWWWWKK..
    .KKKGWWWWWKKK.
    KKKKKKKKKKKKKK
    KKKKGWWWWWKKKK
    KKK.KGWWWK.KKK
    KK..KKKKKK..KK
    K...KGGGGK...K
    ....KGGGGK....
    ...KKKKKKKK...
  `);
  var FLAME = [
    art(`
      KWWWWK
      .KWWK.
      .KGGK.
      ..KK..
      ..KK..
      ...K..
    `),
    art(`
      KWWWWK
      .KWWK.
      ..KGK.
      ..KK..
      ..K...
    `),
  ];
  var MOON = art(`
    .....KKKK......
    ...KKWWWWKK....
    ..KWWWWWWK.....
    .KWWGWWWK......
    .KWWWWWK.......
    KWWWWWWK.......
    KWWGWWWK.......
    KWWWWWWWK......
    KWWWWWWWWK.....
    .KWWWGWWWWKK...
    .KWWWWWWWWWWKK.
    ..KWWWWWWWWWK..
    ...KKWWWWWKK...
    .....KKKKK.....
  `);

  // Little glyphs for the section titles (ink only)
  var GLYPHS = {
    about: art(`
      ..KKKKKK..
      .K......K.
      K..K..K..K
      K........K
      K.K....K.K
      K..KKKK..K
      .K......K.
      ..KKKKKK..
    `),
    education: art(`
      ....KK....
      ..KKKKKK..
      KKKKKKKKKK
      ..KKKKKK.K
      ..K....K.K
      ..KKKKKK.K
      .........K
    `),
    skills: art(`
      .K.K.K.K.
      KKKKKKKKK
      .K.....K.
      KK.KKK.KK
      .K.K.K.K.
      KK.KKK.KK
      .K.....K.
      KKKKKKKKK
      .K.K.K.K.
    `),
    internships: art(`
      ...KKKK...
      ...K..K...
      KKKKKKKKKK
      K........K
      K...KK...K
      KKKKKKKKKK
      K........K
      KKKKKKKKKK
    `),
    organizations: art(`
      ..KK...KK.
      .KKKK.KKKK
      .KKKK.KKKK
      ..KK...KK.
      .KKKK.KKKK
      KKKKKKKKKK
      KKKKKKKKKK
    `),
    projects: art(`
      ....KK....
      ...KKKK...
      ...K..K...
      ...KKKK...
      ...KKKK...
      ..KKKKKK..
      .KK.KK.KK.
      ....KK....
      ...K..K...
    `),
    achievements: art(`
      KKKKKKKKKK
      K.KKKKKK.K
      K.KKKKKK.K
      .KKKKKKKK.
      ...KKKK...
      ....KK....
      ....KK....
      ..KKKKKK..
    `),
    certificates: art(`
      KKKKKKKKKK
      K........K
      K.KKKKKK.K
      K........K
      K.KKK..K.K
      K.....KKKK
      KKKKKK.KK.
      ......K.K.
    `),
    contact: art(`
      KKKKKKKKKK
      KK......KK
      K.K....K.K
      K..K..K..K
      K...KK...K
      K........K
      KKKKKKKKKK
    `),
  };
  var PAPER_PLANE = art(`
    .........K
    .......KKK
    .....KK.KK
    ...KK..K.K
    .KK...K..K
    KKKKKK...K
    ...KK.K.K.
    ...K...K..
  `);

  function svgEl(markup, attrs) {
    var s = document.createElementNS(NS, "svg");
    for (var a in attrs) s.setAttribute(a, attrs[a]);
    s.innerHTML = markup;
    return s;
  }
  function glyph(rows, cls) {
    return svgEl(draw(rows, 0, 0), {
      class: cls,
      viewBox: "0 0 " + rows[0].length + " " + rows.length,
      width: rows[0].length * 2,
      height: rows.length * 2,
      "aria-hidden": "true",
      focusable: "false",
    });
  }

  /* -------------------------------------------- section glyphs + plane */
  var heads = document.querySelectorAll("main section[id] .section__title");
  for (var hi = 0; hi < heads.length; hi++) {
    var id = heads[hi].closest("section").id;
    if (GLYPHS[id] && !heads[hi].querySelector(".px-glyph")) heads[hi].insertBefore(glyph(GLYPHS[id], "px-glyph"), heads[hi].firstChild);
  }
  var send = document.querySelector(".contact .btn--primary");
  if (send) {
    var old = send.querySelector(".icon");
    var plane = glyph(PAPER_PLANE, "icon px-plane");
    if (old) send.replaceChild(plane, old);
    else send.insertBefore(plane, send.firstChild);
  }

  /* ------------------------------------------------------------ fig. 1 */
  var host = document.querySelector("[data-pixel-line]");
  if (!host) return;
  var fig = host.closest(".line-fig");

  var W = 256;
  var H = 58;
  var LOOP = 24;
  var BELT = 44; // top row of the conveyor
  var FLOOR = 52;
  var ITEM = 43; // bottom row of whatever rides the belt
  var AT = {
    plane: [0.2, 1.4],
    bulb: [1.4, 2.4],
    design: [2.4, 4.4],
    blueprint: [4.2, 6.2],
    build: [6.2, 8.6],
    app: [8.6, 15.0],
    scan1: [10.0, 10.6],
    bug: [10.4, 11.6],
    zap: [11.4, 11.6],
    scan2: [11.8, 12.4],
    pass: [12.4, 14.6],
    count: [15.2, 15.6, 16.0, 16.4],
    ascent: [16.6, 18.4],
    shipped: 18.6,
    descent: [19.8, 22.4],
    ready: 22.8,
  };
  var STAGES = [
    { id: "idea", at: [0, 2.4] },
    { id: "design", at: [2.4, 6.2] },
    { id: "build", at: [6.2, 10.0] },
    { id: "test", at: [10.0, 15.0] },
    { id: "launch", at: [15.0, LOOP] },
  ];

  // --- the still parts: belt, floor, machines, tower
  var back = new Pixels(W, H);
  // conveyor: a top rail, the moving treads (drawn later), a lower rail, legs
  back.rect(0, BELT, 199, 1, "K");
  back.rect(0, BELT + 2, 199, 1, "K");
  back.dither(0, BELT + 3, 199, 1);
  for (var lx = 6; lx < 196; lx += 24) back.rect(lx, BELT + 3, 1, FLOOR - BELT - 3, "K");
  // the floor, and a dotted ground under it
  back.rect(0, FLOOR, W, 1, "K");
  for (var gx = 1; gx < W; gx += 3) back.set(gx, FLOOR + 2, "G");
  // the pad: a slab with hazard stripes
  back.rect(198, 48, 40, 1, "K");
  for (var px = 198; px < 238; px++) for (var py = 49; py < FLOOR; py++) back.set(px, py, (px + py) % 6 < 3 ? "K" : "W");
  // the tower: rails, braces, a platform, a mast
  for (var ty = 6; ty < FLOOR; ty++) {
    back.set(228, ty, "K");
    back.set(236, ty, "K");
  }
  for (var by = 6; by < FLOOR - 1; by += 6) {
    back.rect(228, by, 9, 1, "K");
    for (var bi = 1; bi < 6; bi++) {
      back.set(228 + Math.round((bi / 6) * 8), by + bi, "G");
      back.set(236 - Math.round((bi / 6) * 8), by + bi, "G");
    }
  }
  back.rect(226, 4, 13, 2, "K");
  back.rect(232, 0, 1, 4, "K");
  // the countdown screen on the tower
  back.rect(224, 29, 17, 7, "K");
  back.sprite(240, 2, MOON);

  var front = new Pixels(W, H);
  // the intake: a hopper on two legs; ideas drop in at the top
  front.sprite(0, 23, art(`
    KKKKKKKKKKKKKKK
    KWWWWWWWWWWWWWK
    .KGWWWWWWWWWWK.
    ..KGWWWWWWWWK..
    ...KGWWWWWWK...
    ....KKWWWKK....
    .....KWWWK.....
    .....KK.KK.....
  `));
  front.rect(1, 25, 1, 19, "K");
  front.rect(13, 25, 1, 19, "K");
  front.rect(0, 43, 3, 1, "K");
  front.rect(12, 43, 3, 1, "K");
  // DESIGN: a hood over the belt with a screen and a lamp
  front.box(26, 22, 27, 22);
  front.rect(30, 25, 19, 9, "K");
  front.rect(32, 36, 15, 1, "G");
  front.rect(32, 38, 11, 1, "G");
  for (var dy = 36; dy < 44; dy++) {
    front.set(27, dy, dy % 2 ? "K" : "G");
    front.set(51, dy, dy % 2 ? "K" : "G");
  }
  front.rect(39, 19, 1, 3, "K");
  front.rect(38, 18, 3, 1, "K");
  // BUILD: a bigger hood, a frosted window, a progress bar, a cog, a chimney
  front.box(72, 18, 31, 26);
  front.rect(75, 21, 13, 9, "K");
  front.rect(76, 22, 11, 7, "W");
  front.dither(76, 22, 11, 7);
  front.box(75, 33, 25, 3);
  front.sprite(91, 21, art(`
    ..K.K..
    .KKKKK.
    KKK.KKK
    .K...K.
    KKK.KKK
    .KKKKK.
    ..K.K..
  `));
  for (var cy = 36; cy < 44; cy++) {
    front.set(73, cy, cy % 2 ? "K" : "G");
    front.set(101, cy, cy % 2 ? "K" : "G");
  }
  front.box(94, 11, 6, 8);
  front.rect(93, 11, 8, 1, "K");
  front.rect(82, 15, 1, 3, "K");
  front.rect(81, 14, 3, 1, "K");
  // TEST: an open gate, a beam with a display, emitters, a lamp
  front.box(120, 16, 37, 6);
  front.rect(126, 17, 25, 4, "K");
  front.box(122, 22, 4, 22);
  front.box(151, 22, 4, 22);
  front.rect(126, 22, 2, 1, "K");
  front.rect(149, 22, 2, 1, "K");
  front.sprite(135, 11, art(`
    .KKKKK.
    K.....K
    K.....K
    KKKKKKK
  `), { ".": "W" });
  front.rect(136, 12, 5, 2, "W");

  // --- moving parts
  var parts = [];
  function g(markup, cls) {
    return '<g class="' + (cls || "") + '">' + markup + "</g>";
  }
  var treads = "";
  for (var tx = -4; tx < 199; tx += 4) treads += '<rect class="px-k" x="' + tx + '" y="' + (BELT + 1) + '" width="2" height="1"/>';

  var plane = draw(PLANE, 2, 19);
  var bulb = draw(BULB, 4, ITEM - 8);
  var blueprint = draw(BLUEPRINT, 36, ITEM - 7);
  var app = draw(APP, 88, ITEM - 8);
  var bug = draw(BUG[0], 0, 0);
  var bug2 = draw(BUG[1], 0, 0);
  var spark = draw(SPARK, 0, 0);
  var star = draw(STAR, 0, 0);
  var rocket = draw(ROCKET, 206, 16);
  var flames = draw(FLAME[0], 210, 48);
  var flames2 = draw(FLAME[1], 210, 48);
  var wire = [
    '<rect class="px-w" x="31" y="26" width="17" height="1"/><rect class="px-k" x="32" y="26" width="2" height="1"/>',
    '<rect class="px-w" x="32" y="28" width="6" height="1"/><rect class="px-w" x="32" y="32" width="6" height="1"/><rect class="px-w" x="32" y="28" width="1" height="5"/><rect class="px-w" x="37" y="28" width="1" height="5"/>',
    '<rect class="px-w" x="40" y="28" width="6" height="1"/><rect class="px-w" x="40" y="30" width="4" height="1"/>',
    '<rect class="px-w" x="40" y="32" width="3" height="1"/>',
  ];
  var bars = "";
  for (var s = 0; s < 11; s++) bars += '<rect class="px-k" data-bar="' + s + '" x="' + (76 + s * 2) + '" y="34" width="' + (s === 10 ? 1 : 2) + '" height="1"/>';
  var sparks = "";
  var seeds = [77, 80, 83, 85, 79, 82];
  for (var si = 0; si < seeds.length; si++) sparks += '<rect class="px-w" data-spark="' + si + '" x="' + seeds[si] + '" y="27" width="1" height="1"/>';
  var puffs = "";
  for (var pi = 0; pi < 3; pi++) puffs += '<circle class="px-dots" data-chim="' + pi + '" cx="97" cy="9" r="3"/>';
  var smoke = "";
  for (var sm = 0; sm < 8; sm++) smoke += '<circle class="px-dots" data-smoke="' + sm + '" cx="213" cy="46" r="5"/>';
  var trail = "";
  for (var tr = 0; tr < 4; tr++) trail += '<circle class="px-dots" data-trail="' + tr + '" cx="213" cy="' + (36 - tr * 10) + '" r="3"/>';
  var stars = "";
  var twinkles = [[8, 6], [21, 13], [60, 4], [104, 8], [118, 3], [165, 10], [186, 4], [196, 14], [251, 22], [70, 12]];
  for (var st = 0; st < twinkles.length; st++) stars += '<rect class="px-k px-tw" style="animation-delay:-' + (st * 0.7).toFixed(1) + 's" x="' + twinkles[st][0] + '" y="' + twinkles[st][1] + '" width="1" height="1"/>';
  var word = function (key, text, x) {
    return '<text class="px-word" data-word="' + key + '" x="' + x + '" y="20.2" text-anchor="middle">' + text + "</text>";
  };
  var tower = function (key, text) {
    return '<text class="px-word" data-tword="' + key + '" x="232.5" y="34.2" text-anchor="middle">' + text + "</text>";
  };

  host.innerHTML =
    '<svg class="line-fig__art" viewBox="0 0 ' + W + " " + H + '" role="img" aria-labelledby="line-fig-title" preserveAspectRatio="xMidYMid meet">' +
    '<title id="line-fig-title">An idea lands on a conveyor as a paper plane, goes through design and build, is checked at test, where a bug crawls out and is zapped, and leaves on a rocket that lands again for the next one.</title>' +
    '<defs><pattern id="px-dots" width="2" height="2" patternUnits="userSpaceOnUse"><rect class="px-k" width="1" height="1"/></pattern>' +
    '<clipPath id="px-belt"><rect x="0" y="' + (BELT + 1) + '" width="199" height="1"/></clipPath></defs>' +
    g(stars) +
    '<g data-part="star">' + g(star, "px-shipped") + "</g>" +
    g(trail) +
    '<g shape-rendering="crispEdges">' + back.paths() + "</g>" +
    '<g clip-path="url(#px-belt)"><g data-part="treads">' + treads + "</g></g>" +
    '<g data-part="plane">' + plane + "</g>" +
    '<g data-part="bulb">' + bulb + "</g>" +
    '<g data-part="blueprint">' + blueprint + "</g>" +
    '<g data-part="app">' + app + "</g>" +
    '<g shape-rendering="crispEdges">' + front.paths() + "</g>" +
    wire.map(function (w, i) {
      return '<g data-wire="' + i + '">' + w + "</g>";
    }).join("") +
    '<g data-part="d-lamp"><rect class="px-k" x="38" y="16" width="3" height="2"/><rect class="px-k" x="36" y="15" width="1" height="1"/><rect class="px-k" x="42" y="15" width="1" height="1"/></g>' +
    '<g data-part="b-lamp"><rect class="px-k" x="81" y="12" width="3" height="2"/><rect class="px-k" x="79" y="11" width="1" height="1"/><rect class="px-k" x="85" y="11" width="1" height="1"/></g>' +
    bars +
    '<g data-part="sparks">' + sparks + "</g>" +
    '<g data-part="chimney">' + puffs + "</g>" +
    '<g data-part="t-lamp"><rect class="px-k" x="136" y="12" width="5" height="2"/><rect class="px-k" x="133" y="10" width="1" height="1"/><rect class="px-k" x="143" y="10" width="1" height="1"/><rect class="px-k" x="138" y="8" width="1" height="2"/></g>' +
    '<g data-part="beam"><rect class="px-k" x="127" y="23" width="23" height="1"/><rect class="px-g" x="127" y="22" width="23" height="1"/></g>' +
    word("ready", "READY", 138.5) + word("scan", "SCAN", 138.5) + word("bug", "BUG!", 138.5) + word("pass", "PASS", 138.5) +
    '<g data-part="bug"><g data-part="bug-go">' + g(bug, "px-bug0") + g(bug2, "px-bug1") + "</g></g>" +
    '<g data-part="zap"><path class="px-zap" d="M138 14 L136 18 L139 20 L134 28 L131 31"/></g>' +
    '<g data-part="pop">' + spark.replace(/<path /g, '<path transform="translate(129 27)" ') + "</g>" +
    '<g data-part="rocket"><g data-part="shake">' + rocket +
    '<rect class="px-k" data-part="hatch" x="208" y="38" width="2" height="2"/>' +
    '<g data-part="flame">' + g(flames, "px-fl0") + g(flames2, "px-fl1") + "</g></g></g>" +
    '<g data-part="arm"><rect class="px-k" x="220" y="22" width="8" height="1"/><rect class="px-k" x="220" y="25" width="8" height="1"/><rect class="px-g" x="221" y="23" width="1" height="2"/><rect class="px-g" x="224" y="23" width="1" height="2"/><rect class="px-g" x="227" y="23" width="1" height="2"/></g>' +
    '<g data-part="arm-in"><rect class="px-k" x="226" y="14" width="1" height="12"/><rect class="px-g" x="225" y="16" width="1" height="8"/></g>' +
    tower("ready", "READY") + tower("t3", "T-3") + tower("t2", "T-2") + tower("t1", "T-1") + tower("lift", "LIFT") + tower("orbit", "ORBIT") + tower("land", "LAND") +
    '<g data-part="beacon"><rect class="px-k" x="231" y="-1" width="3" height="1"/></g>' +
    g(smoke) +
    "</svg>";

  var svg = host.firstChild;
  var q = function (sel) {
    return svg.querySelector(sel);
  };
  var qa = function (sel) {
    return svg.querySelectorAll(sel);
  };

  // --- the still picture: the app passing TEST, rocket on the pad
  var still = {
    '[data-part="plane"]': 0,
    '[data-part="bulb"]': 0,
    '[data-part="blueprint"]': 0,
    '[data-part="bug"]': 0,
    '[data-part="zap"]': 0,
    '[data-part="pop"]': 0,
    '[data-part="flame"]': 0,
    '[data-part="hatch"]': 0,
    '[data-part="arm-in"]': 0,
    '[data-part="beam"]': 0,
    '[data-part="sparks"]': 0,
    '[data-part="chimney"]': 0,
    '[data-part="d-lamp"]': 0,
    '[data-part="b-lamp"]': 0,
    '[data-part="t-lamp"]': 0,
    '[data-word="ready"]': 0,
    '[data-word="scan"]': 0,
    '[data-word="bug"]': 0,
    '[data-tword="t3"]': 0,
    '[data-tword="t2"]': 0,
    '[data-tword="t1"]': 0,
    '[data-tword="lift"]': 0,
    '[data-tword="orbit"]': 0,
    '[data-tword="land"]': 0,
    '[data-part="beacon"]': 0,
  };
  for (var sk in still) {
    var nodes = qa(sk);
    for (var n = 0; n < nodes.length; n++) nodes[n].style.opacity = still[sk];
  }
  var smokes = qa("[data-smoke],[data-trail]");
  for (var sn = 0; sn < smokes.length; sn++) smokes[sn].style.opacity = 0;
  q('[data-part="app"]').style.transform = "translate(" + (133 - 88) + "px,0)";
  q('[data-part="star"]').setAttribute("transform", "translate(209 1)");

  /* ------------------------------------------------------ the stage labels */
  var buttons = fig ? fig.querySelectorAll("[data-stage]") : [];
  var note = fig ? fig.querySelector("[data-stage-note]") : null;
  var restNote = note ? note.textContent : "";
  var hovered = null;
  var current = null;
  function show(id) {
    for (var b = 0; b < buttons.length; b++) buttons[b].classList.toggle("is-on", buttons[b].getAttribute("data-stage") === id);
    if (!note) return;
    var btn = id && fig.querySelector('[data-stage="' + id + '"]');
    note.textContent = btn ? btn.getAttribute("data-note") : restNote;
  }
  for (var bb = 0; bb < buttons.length; bb++) {
    (function (b) {
      var id = b.getAttribute("data-stage");
      var on = function () {
        hovered = id;
        show(id);
      };
      var off = function () {
        hovered = null;
        show(current);
      };
      b.addEventListener("mouseenter", on);
      b.addEventListener("focus", on);
      b.addEventListener("mouseleave", off);
      b.addEventListener("blur", off);
      b.addEventListener("click", on);
    })(buttons[bb]);
  }

  if (reduceMotion || !svg.animate) {
    if (fig) {
      fig.classList.add("is-still");
      if (fig.clientWidth < 560) fig.classList.add("is-wide"); // swipe along it
    }
    return;
  }

  /* ------------------------------------------------------------ the loop */
  var D = LOOP * 1000;
  var anims = [];
  function run(node, frames, opts) {
    if (!node) return;
    var a = node.animate(frames, Object.assign({ duration: D, iterations: Infinity, easing: "linear", fill: "both" }, opts || {}));
    anims.push(a);
    return a;
  }
  // visible only inside the given [start, end) windows
  function windows(node, spans, on, off) {
    on = on === undefined ? 1 : on;
    off = off === undefined ? 0 : off;
    var points = [0];
    spans.forEach(function (s) {
      points.push(s[0], s[1]);
    });
    points = points.filter(function (t) {
      return t >= 0 && t <= LOOP;
    }).sort(function (a, b) {
      return a - b;
    });
    var valueAt = function (t) {
      return spans.some(function (s) {
        return t >= s[0] && t < s[1];
      })
        ? on
        : off;
    };
    var frames = [];
    var prev = null;
    points.forEach(function (t) {
      var v = valueAt(t);
      if (v !== prev && t < LOOP) frames.push({ offset: t / LOOP, opacity: v, easing: "steps(1, end)" });
      prev = v;
    });
    frames.push({ offset: 1, opacity: prev });
    if (frames[0].offset !== 0) frames.unshift({ offset: 0, opacity: off, easing: "steps(1, end)" });
    run(node, frames);
  }
  // moved along [time, x, y, easing?] points
  function path(node, points, extra) {
    run(
      node,
      points.map(function (p) {
        var f = { offset: p[0] / LOOP, transform: "translate(" + p[1] + "px," + p[2] + "px)" + (extra || "") };
        if (p[3]) f.easing = p[3];
        return f;
      })
    );
  }
  function fast(node, frames, ms) {
    if (!node) return;
    anims.push(node.animate(frames, { duration: ms, iterations: Infinity, easing: "steps(1, end)" }));
  }

  // belt treads: one tread every 4 pixels, a pixel at a time
  anims.push(q('[data-part="treads"]').animate([{ transform: "translateX(0)" }, { transform: "translateX(4px)" }], { duration: 125, iterations: Infinity, easing: "steps(4, end)" }));

  // the plane glides in and lands; the bulb pops out of it
  windows(q('[data-part="plane"]'), [AT.plane]);
  path(q('[data-part="plane"]'), [[0, -16, -18], [AT.plane[0], -16, -18], [0.6, -8, -15], [0.95, -2, -9], [1.2, 1, -3], [AT.plane[1], 2, 3], [LOOP, 2, 3]]);
  windows(q('[data-part="bulb"]'), [AT.bulb]);
  path(q('[data-part="bulb"]'), [[0, 0, 0], [1.6, 0, 0], [AT.bulb[1], 26, 0], [LOOP, 26, 0]]);
  // DESIGN
  windows(q('[data-part="d-lamp"]'), [AT.design]);
  for (var wi = 0; wi < wire.length; wi++) windows(q('[data-wire="' + wi + '"]'), [[AT.design[0] + 0.2 + wi * 0.4, LOOP - 0.3]]);
  windows(q('[data-part="blueprint"]'), [AT.blueprint]);
  path(q('[data-part="blueprint"]'), [[0, 0, 0], [AT.blueprint[0], 0, 0], [4.8, 20, 0], [5.4, 20, 0], [AT.blueprint[1], 44, 0], [LOOP, 44, 0]]);
  // BUILD
  windows(q('[data-part="b-lamp"]'), [AT.build]);
  var barNodes = qa("[data-bar]");
  for (var bn = 0; bn < barNodes.length; bn++) windows(barNodes[bn], [[AT.build[0] + 0.15 + bn * 0.2, AT.build[1] + 0.6]]);
  windows(q('[data-part="sparks"]'), [AT.build]);
  var sparkNodes = qa("[data-spark]");
  for (var sp = 0; sp < sparkNodes.length; sp++) {
    anims.push(
      sparkNodes[sp].animate(
        [{ transform: "translate(0,0)", opacity: 1 }, { transform: "translate(" + ((sp % 3) - 1) + "px,-5px)", opacity: 0 }],
        { duration: 420 + sp * 70, iterations: Infinity, delay: -sp * 110, easing: "steps(5, end)" }
      )
    );
  }
  windows(q('[data-part="chimney"]'), [[AT.build[0], AT.build[1] + 0.8]]);
  var chim = qa("[data-chim]");
  for (var ch = 0; ch < chim.length; ch++) {
    anims.push(
      chim[ch].animate(
        [{ transform: "translate(0,0) scale(.5)", opacity: 0.9 }, { transform: "translate(6px,-9px) scale(1.4)", opacity: 0 }],
        { duration: 1500, iterations: Infinity, delay: -ch * 500, easing: "ease-out" }
      )
    );
  }
  // the app: out of BUILD, through TEST, onto the rocket
  run(q('[data-part="app"]'), [
    { offset: 0, opacity: 0, easing: "steps(1, end)" },
    { offset: AT.app[0] / LOOP, opacity: 1 },
    { offset: 14.7 / LOOP, opacity: 1 },
    { offset: AT.app[1] / LOOP, opacity: 0 },
    { offset: 1, opacity: 0 },
  ]);
  path(q('[data-part="app"]'), [[0, 0, 0], [AT.app[0], 0, 0], [10.0, 45, 0], [13.6, 45, 0], [14.8, 102, 0], [LOOP, 102, 0]]);
  // TEST: a scan, a bug, a zap, another scan, a pass
  windows(q('[data-part="beam"]'), [AT.scan1, AT.scan2]);
  path(q('[data-part="beam"]'), [[0, 0, 0], [AT.scan1[0], 0, 0], [AT.scan1[1], 0, 20], [AT.scan2[0], 0, 0], [AT.scan2[1], 0, 20], [LOOP, 0, 20]]);
  windows(q('[data-part="t-lamp"]'), [[AT.bug[0], AT.bug[0] + 0.25], [AT.bug[0] + 0.5, AT.bug[0] + 0.75], [AT.zap[0], AT.zap[1] + 0.2]]);
  windows(q('[data-word="ready"]'), [[0, AT.scan1[0]], [AT.pass[1], LOOP]]);
  windows(q('[data-word="scan"]'), [[AT.scan1[0], AT.bug[0]], AT.scan2]);
  windows(q('[data-word="bug"]'), [[AT.bug[0], AT.scan2[0]]]);
  windows(q('[data-word="pass"]'), [AT.pass]);
  windows(q('[data-part="bug"]'), [[AT.bug[0], AT.zap[1]]]);
  var bx = 138;
  var byy = ITEM - 10;
  path(q('[data-part="bug-go"]'), [
    [0, bx, byy], [AT.bug[0], bx, byy], [10.6, bx - 3, byy - 4], [10.8, bx - 7, byy - 2], [11.0, bx - 9, byy - 6], [11.2, bx - 6, byy - 9], [AT.zap[0], bx - 9, byy - 5], [LOOP, bx - 9, byy - 5],
  ]);
  fast(q(".px-bug0"), [{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], 160);
  fast(q(".px-bug1"), [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 160);
  windows(q('[data-part="zap"]'), [AT.zap]);
  windows(q('[data-part="pop"]'), [[AT.zap[1], AT.zap[1] + 0.4]]);
  // the rocket: loaded, counted down, up and away, and back down again
  var c = AT.count;
  windows(q('[data-part="hatch"]'), [[AT.app[1], c[3]]]);
  windows(q('[data-part="arm"]'), [[0, c[1]], [AT.ready, LOOP]]);
  windows(q('[data-part="arm-in"]'), [[c[1], AT.ready]]);
  windows(q('[data-tword="ready"]'), [[0, c[0]], [AT.ready, LOOP]]);
  windows(q('[data-tword="t3"]'), [[c[0], c[1]]]);
  windows(q('[data-tword="t2"]'), [[c[1], c[2]]]);
  windows(q('[data-tword="t1"]'), [[c[2], c[3]]]);
  windows(q('[data-tword="lift"]'), [[c[3], AT.shipped]]);
  windows(q('[data-tword="orbit"]'), [[AT.shipped, AT.descent[0]]]);
  windows(q('[data-tword="land"]'), [[AT.descent[0], AT.ready]]);
  var shake = [[0, 0, 0], [c[0], 0, 0]];
  for (var tt = c[0] + 0.08, k = 0; tt < AT.ascent[0]; tt += 0.08, k++) shake.push([+tt.toFixed(2), k % 2 ? -0.5 : 0.5, 0]);
  shake.push([AT.ascent[0], 0, 0], [LOOP, 0, 0]);
  path(q('[data-part="shake"]'), shake);
  var climb = [[0, 0, 0], [AT.ascent[0], 0, 0]];
  var LIFT = 80;
  for (var ci = 1; ci <= 8; ci++) climb.push([AT.ascent[0] + ((AT.ascent[1] - AT.ascent[0]) * ci) / 8, 0, -LIFT * Math.pow(ci / 8, 2)]);
  climb.push([AT.descent[0], 0, -LIFT]);
  for (var di = 1; di <= 8; di++) climb.push([AT.descent[0] + ((AT.descent[1] - AT.descent[0]) * di) / 8, 0, -LIFT * Math.pow(1 - di / 8, 2)]);
  climb.push([LOOP, 0, 0]);
  path(q('[data-part="rocket"]'), climb);
  windows(q('[data-part="flame"]'), [[c[3], AT.ascent[1] + 0.2], [AT.descent[0], AT.descent[1] + 0.1]]);
  fast(q(".px-fl0"), [{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], 140);
  fast(q(".px-fl1"), [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 140);
  fast(q('[data-part="beacon"]'), [{ opacity: 1 }, { opacity: 1 }, { opacity: 0 }], 1600);
  // smoke off the pad at liftoff and touchdown, and a trail in the sky
  var smokeNodes = qa("[data-smoke]");
  for (var so = 0; so < smokeNodes.length; so++) {
    var t0 = so < 5 ? c[3] + so * 0.12 : AT.descent[1] - 0.2 + (so - 5) * 0.1;
    var dx = (so % 2 ? 1 : -1) * (10 + so * 3);
    var dyy = -2 - (so % 3) * 2;
    run(smokeNodes[so], [
      { offset: 0, opacity: 0, transform: "translate(0,0) scale(.4)" },
      { offset: (t0 - 0.01) / LOOP, opacity: 0, transform: "translate(0,0) scale(.4)" },
      { offset: t0 / LOOP, opacity: 1, transform: "translate(0,0) scale(.4)", easing: "ease-out" },
      { offset: Math.min(t0 + 2.2, LOOP - 0.01) / LOOP, opacity: 0, transform: "translate(" + dx + "px," + dyy + "px) scale(1.5)" },
      { offset: 1, opacity: 0, transform: "translate(" + dx + "px," + dyy + "px) scale(1.5)" },
    ]);
  }
  var trailNodes = qa("[data-trail]");
  for (var tn = 0; tn < trailNodes.length; tn++) {
    var rise = 10 + tn * 10;
    var tt0 = AT.ascent[0] + (AT.ascent[1] - AT.ascent[0]) * Math.sqrt(rise / LIFT);
    run(trailNodes[tn], [
      { offset: 0, opacity: 0, transform: "scale(.5)" },
      { offset: (tt0 - 0.01) / LOOP, opacity: 0, transform: "scale(.5)" },
      { offset: tt0 / LOOP, opacity: 0.9, transform: "scale(.5)", easing: "ease-out" },
      { offset: (tt0 + 1.8) / LOOP, opacity: 0, transform: "scale(1.6)" },
      { offset: 1, opacity: 0, transform: "scale(1.6)" },
    ]);
  }
  // where the rocket left the picture, a new star
  windows(q('[data-part="star"]'), [[AT.shipped, LOOP - 0.3]], 1, 0);

  /* --------------------------------------- phones: a camera on the idea */
  // On a narrow screen the figure is drawn twice as large and pans along
  // with the idea, so the little machines stay readable.
  var track = fig && fig.querySelector(".line-fig__track");
  var pan = null;
  function camera() {
    var narrow = fig.clientWidth < 560;
    if (narrow && !pan) {
      fig.classList.add("is-wide");
      // the left edge of a 128-pixel window, over the loop
      var stops = [[0, 0], [2.4, 0], [5.0, 8], [6.2, 26], [8.6, 46], [10.0, 74], [13.6, 86], [15.0, 128], [22.6, 128], [23.6, 0], [LOOP, 0]];
      pan = track.animate(
        stops.map(function (s) {
          return { offset: s[0] / LOOP, transform: "translateX(" + (-(s[1] / W) * 100).toFixed(2) + "%)", easing: "ease-in-out" };
        }),
        { duration: D, iterations: Infinity, fill: "both" }
      );
      pan.currentTime = clock.currentTime || 0;
      if (!inView) pan.pause();
      anims.push(pan);
    } else if (!narrow && pan) {
      fig.classList.remove("is-wide");
      pan.cancel();
      anims.splice(anims.indexOf(pan), 1);
      pan = null;
    }
  }

  /* ------------------------------------------- the clock, labels, Kuro */
  var clock = anims[0];
  var lastT = 0;
  function tick() {
    var t = ((clock.currentTime || 0) / 1000) % LOOP;
    if (hovered === null) {
      var id = null;
      for (var i = 0; i < STAGES.length; i++) if (t >= STAGES[i].at[0] && t < STAGES[i].at[1]) id = STAGES[i].id;
      if (id !== current) {
        current = id;
        show(id);
      }
    }
    // tell Kuro (js/kuro.js) when the bug gets out
    if (lastT < AT.bug[0] && t >= AT.bug[0] && inView) document.dispatchEvent(new CustomEvent("pixelline:bug"));
    lastT = t;
  }
  var timer = null;
  var inView = false;
  function play(on) {
    inView = on;
    for (var i = 0; i < anims.length; i++) on ? anims[i].play() : anims[i].pause();
    if (on && !timer) timer = setInterval(tick, 150);
    if (!on && timer) {
      clearInterval(timer);
      timer = null;
    }
  }
  // the treads' clock runs at 125ms; keep a loop-long one for the labels
  clock = run(svg, [{ opacity: 1 }, { opacity: 1 }]);
  if (track) {
    camera();
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(camera, 150);
    });
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      play(entries[0].isIntersecting);
    }, { threshold: 0.05 }).observe(host);
  } else play(true);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) play(false);
  });
})();
