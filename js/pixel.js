/* Adrian Kim P. De Guzman — portfolio
   Pixel art, in the palette of the GitHub profile (github.com/Vurios): a
   mission-control night for the dark theme, the same dossier printed on
   paper for the light one.

   - The hero is a little launch site that ships Kim's real projects, one per
     loop. An idea lands as a paper plane, goes through DESIGN and BUILD, is
     checked at TEST (a bug crawls out and gets squashed; Kuro helps when he
     is nearby) and leaves on a rocket. Each launch lights that project's
     star in the sky, and the stars link to the projects. The stage labels
     are buttons that explain each step, and the line can be paused.
   - a two-tone glyph beside every section title, the trophy in the About
     highlights, the service icons, and paper planes on the email buttons.

   Sprites are text, one character per pixel. Pixels of one tone merge into
   rectangles and print as a single <path>. Scene tones are CSS variables,
   so the theme switch recolours the picture without redrawing it. The loop
   runs on the Web Animations API, pauses while off screen, and does not
   move at all under prefers-reduced-motion: the still picture is complete
   on its own. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  // A steel box, lit from the upper right like everything else here
  Pixels.prototype.box = function (x, y, w, h) {
    this.rect(x, y, w, h, "so");
    this.rect(x + 1, y + 1, w - 2, h - 2, "sb");
    this.rect(x + 1, y + 1, w - 2, 1, "sh");
    this.rect(x + w - 2, y + 1, 1, h - 2, "sh");
    this.rect(x + 1, y + h - 2, w - 2, 1, "sl");
    this.rect(x + 1, y + 2, 1, h - 4, "sl");
  };
  // A tone is a colour ("#fff"), a page class ("px-acc") or a scene key ("so")
  function toneAttr(t) {
    if (t.charAt(0) === "#") return 'fill="' + t + '"';
    return 'class="' + (t.indexOf("px-") === 0 ? t : "c-" + t) + '"';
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
  // Deterministic randomness, so the sky is the same on every visit
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var r2 = function (v) {
    return Math.round(v * 100) / 100;
  };

  /* ============================================================= sprites */
  var MOON = art(`
    ........MMMMH........
    ......MMMMMMMHH......
    ....DMMMMMMMMMMHH....
    ...DMMMMMMMMMMMMHH...
    ..DMMSSSMMMMMMMMMHH..
    ..DMSSSSSMMMMMMMMMH..
    .DMMSSSSMMMMMMSSMMMH.
    .DMMMSSMMMMMMSSSSMMH.
    DMMMMMMMMMMMMMSSMMMMH
    DMMMMMMMMMMMMMMMMMMMH
    DMMMMMMSSMMMMMMMMMMMH
    DMMMMMSSSSMMMMMMMMMMH
    DMMMMMMSSSMMMMMSSMMMH
    .DMMMMMMMMMMMMSSSMMH.
    .DMMMMMMMMMMMMMSSMMH.
    ..DMMMMSSMMMMMMMMMH..
    ..DMMMSSSMMMMMMMMMH..
    ...DMMMMMMMMMMMMMH...
    ....DMMMMMMMMMMMM....
    ......DMMMMMMMMM.....
    ........DMMMM........
  `);

  var ROCKET_ART = art(`
    ........NN........
    .......nNNN.......
    .......nNNN.......
    ......nnNNHN......
    ......nnNNHN......
    .....nnNNNNHN.....
    .....nnNNNNHN.....
    ....nnnNNNNNHN....
    ....nnnNNNNNHN....
    ....BBBBBBBBBB....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ....wwWWRRRWHW....
    ....wwWRGGgRHW....
    ....wwWRGGGRHW....
    ....wwWRGGGRHW....
    ....wwWWRRRWHW....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ....ssSSSSSSSS....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ....wwWPWWPWHW....
    ....wwWWWWWWHW....
    ....wwPWWWWPHW....
    ....wwWWPPWWHW....
    ....wwWPPPPWHW....
    ....wwWPPPPWHW....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ....wwWWWWWWHW....
    ...fwwWWWWWWHWF...
    ...fwwWWWWWWHWF...
    ..ffwwWWWWWWHWFF..
    ..ffwwWWWWWWHWFF..
    .fffssSSSSSSSSFFF.
    .fffwwWWWWWWHWFFF.
    ffffwwWWWWWWHWFFFF
    ffffwwWWWWWWHWFFFF
    fff.wwWWWWWWHW.FFF
    ff..eeeEEEEEee..FF
    f...eeEEEEEEEe...F
    ....eeEEEEEEEe....
    ...eeeEEEEEEEee...
    ...eeEEEEEEEEEe...
    ...eeEEEEEEEEEe...
    ..eeeEEEEEEEEEee..
  `);
  var ROCKET_MAP = {
    N: "rN", n: "rn", B: "rB", W: "rW", w: "rw", H: "rH", R: "rR", G: "rG", g: "rg",
    S: "rS", s: "rs", F: "rF", f: "rf", E: "rE", e: "re", P: "rP", L: "rL"
  };

  var FLAME = [
    art(`
      OYWWWWYO
      .OYWWYO.
      .OYWWYO.
      ..OYYO..
      ..OYYO..
      ...OO...
      ...RR...
      ....R...
    `),
    art(`
      OYWWWWYO
      .OYWWYO.
      ..YWWY..
      ..OYYO..
      ...YO...
      ...OO...
      ...R....
    `)
  ];
  var FLAME_MAP = { W: "flW", Y: "flY", O: "flO", R: "flR" };

  var BULB = art(`
    ..YYYY..
    .YHHYYY.
    YYHYYYYy
    YYYYYYYy
    YYYYYYYy
    .YYYYYy.
    ..yYYy..
    ..MMMM..
    ..mmmm..
    ...mm...
  `);
  var BLUEPRINT = art(`
    bbbbbbbbbbbb
    bBBBBBBBBBBb
    bBWWWWBWWWBb
    bBWBBWBBBBBb
    bBWWWWBWWBBb
    bBBBBBBBBBBb
    bBWWWWWWWWBb
    bBBBBBBBBBBb
    bbbbbbbbbbbb
  `);
  // The app that comes out of BUILD: a browser window and a phone. The
  // browser's screen (6 x 5, from column 1, row 2) shows the project.
  var APP = art(`
    KKKKKKKKKK..
    KrygKKKKKK..
    K######WWK..
    K######PPPP.
    K######PSSP.
    K######PSSP.
    K######PSSP.
    KKKKKKKPSSP.
    .......PSSP.
    .......PPPP.
  `);
  var APP_MAP = { K: "aK", W: "aW", A: "aA", r: "ar", y: "ay", g: "ag", P: "aP", S: "aS" };
  var PLANE = art(`
    W..........
    WWW........
    .WWWWW.....
    .WWWWWWWWWW
    .SSSSSSS...
    SSS........
  `);
  var BUG = [
    art(`
      .w...w.
      .ww.ww.
      ..RRR..
      .RDRDR.
      ..D.D..
    `),
    art(`
      .......
      www.www
      ..RRR..
      .RDRDR.
      ..D.D..
    `)
  ];
  var SPARK = art(`
    ..W..
    .....
    W.W.W
    .....
    ..W..
  `);
  var PUFF = art(`
    ..XXX...
    .XXXXXX.
    XXYYXXXX
    .XXXXXX.
  `);
  var DISH = art(`
    .......dd
    .....ddd.
    ...dddd..
    .ddddd...
    dddd.....
    .dd.s....
    ...s.....
    ..sss....
  `);
  var COG = art(`
    ..g.g..
    .ggggg.
    gggoggg
    .gg.gg.
    gggoggg
    .ggggg.
    ..g.g..
  `);
  var CLOUDS = [
    art(`
      ......WWWW.........
      ...WWWWWWWWW..WWW..
      ..WWWWWWWWWWWWWWWW.
      WWWWWWWWWWWWWWWWWWW
      .SSSSSSSSSSSSSSSSS.
    `),
    art(`
      ....WWW......
      ..WWWWWWWW...
      WWWWWWWWWWWWW
      .SSSSSSSSSSS.
    `)
  ];
  var BIRD = [
    art(`
      B.....B
      .B...B.
      ..BBB..
    `),
    art(`
      .......
      BBBBBBB
      ..BBB..
    `)
  ];

  /* ===================================================== scene palettes */
  // Night and day share the scene's shapes; each key is a CSS variable, so a
  // theme switch only swaps colours.
  var PAL = {
    night: {
      so: "#070a20", sb: "#222b60", sh: "#3a4791", sl: "#161d4a", sd: "#10163d",
      cu0: "#04061a", cu1: "#111739",
      scr: "#061427", ln: "#5ef2a6", dim: "#1d4f58", gls: "#0b1736", hot: "#ffb35c",
      lof: "#2d3363", amb: "#ffc861", red: "#ff5d6c", grn: "#5ef2a6", scn: "#7fd1ff",
      bt: "#2b3570", btr: "#5865b0", bs: "#141a44", bb: "#3a4791", bl: "#0e1336",
      ft: "#2a336e", fb: "#0c1131", fs: "#080b24", fst: "#ffc861", fd: "#121842",
      tw: "#3f4c98", twd: "#283170", dsp: "#05091c", dsi: "#ffc861",
      rN: "#ff6a4d", rn: "#c4432d", rB: "#3a4791", rW: "#eef0fb", rw: "#aeb5d8", rH: "#ffffff", rR: "#5c6699",
      rG: "#7fd1ff", rg: "#e2f6ff", rS: "#ff6a4d", rs: "#c4432d", rF: "#ff6a4d", rf: "#a8392a", rE: "#6b74a8",
      re: "#383f72", rP: "#ffc861", rL: "#5ef2a6",
      sm0: "#9aa3d8", sm1: "#d4d9f5",
      flW: "#fff6c8", flY: "#ffc861", flO: "#ff7a3d", flR: "#ff4d3d",
      buY: "#ffd76a", buH: "#fff6cf", buy: "#d99a2e", buM: "#a3abd6", bum: "#5c6699",
      bpb: "#1d3f99", bpB: "#2f6fe0", bpW: "#cfe3ff",
      aK: "#101640", aW: "#eef2ff", aA: "#7fb2ff", ar: "#ff5d6c", ay: "#ffc861", ag: "#5ef2a6", aP: "#4a58a8", aS: "#5ef2a6",
      plW: "#ffffff", plS: "#aeb5d8",
      bgR: "#ff5d6c", bgD: "#9e2340", bgw: "#e8f0ff",
      hO: "#070a20", hB: "#1c2456", hh: "#33408a", hL: "#ffc861", hD: "#0c1131", hd: "#6b74a8", hs: "#3a4791",
      spk: "#fff6c8", star: "#fff6c8", starOff: "#4a5390", cline: "#8f9cff"
    },
    day: {
      so: "#3f4b73", sb: "#c3cde4", sh: "#e9eef8", sl: "#9eabcb", sd: "#8a97ba",
      cu0: "#27315a", cu1: "#3f4b7a",
      scr: "#122046", ln: "#45e3a0", dim: "#2b5a72", gls: "#1b2a55", hot: "#ffb35c",
      lof: "#7b86a8", amb: "#ffb52e", red: "#f0465a", grn: "#22c37a", scn: "#2f8fe0",
      bt: "#5d6a94", btr: "#97a3c6", bs: "#3a4570", bb: "#7c88ae", bl: "#4a5680",
      ft: "#f2eee3", fb: "#ddd6c4", fs: "#c9c1ab", fst: "#e0a526", fd: "#3a4570",
      tw: "#c8452f", twd: "#e48b70", dsp: "#141a3a", dsi: "#ffc861",
      rN: "#e8553a", rn: "#b63d27", rB: "#3a4570", rW: "#ffffff", rw: "#c6cce3", rH: "#ffffff", rR: "#5c6699",
      rG: "#5fc0f5", rg: "#e2f6ff", rS: "#e8553a", rs: "#b63d27", rF: "#e8553a", rf: "#a3341f", rE: "#6b74a8",
      re: "#3f4672", rP: "#e0a526", rL: "#22c37a",
      sm0: "#c9d2e4", sm1: "#f1f4fa",
      flW: "#fffbe0", flY: "#ffc43a", flO: "#ff7a2d", flR: "#f0465a",
      buY: "#ffd23a", buH: "#fff6cf", buy: "#d18f12", buM: "#8a97ba", bum: "#4a5680",
      bpb: "#1b4fb8", bpB: "#2f7fe8", bpW: "#dcebff",
      aK: "#1f2a55", aW: "#ffffff", aA: "#6fa8ff", ar: "#f0465a", ay: "#ffb52e", ag: "#22c37a", aP: "#3a4570", aS: "#45e3a0",
      plW: "#ffffff", plS: "#9fb0cc",
      bgR: "#e8364e", bgD: "#8c1b33", bgw: "#ffffff",
      hO: "#3f4b73", hB: "#c3cde4", hh: "#e9eef8", hL: "#ffb52e", hD: "#3a4570", hd: "#6b74a8", hs: "#8a97ba",
      spk: "#fff6c8", star: "#b8460f", starOff: "#8d98bd", cline: "#4a5379"
    }
  };
  (function themeCSS() {
    var keys = Object.keys(PAL.night);
    var css = "";
    keys.forEach(function (k) {
      css += ".launch .c-" + k + "{fill:var(--l-" + k + ")}";
    });
    var vars = function (p) {
      return keys
        .map(function (k) {
          return "--l-" + k + ":" + p[k];
        })
        .join(";");
    };
    css += ':root[data-theme="dark"] .launch{' + vars(PAL.night) + "}";
    css += ':root[data-theme="light"] .launch{' + vars(PAL.day) + "}";
    var st = document.createElement("style");
    st.setAttribute("data-pixel", "launch");
    st.textContent = css;
    document.head.appendChild(st);
  })();

  /* ===================================================== the launch site */
  var host = document.querySelector("[data-launch]");
  if (host) launchSite(host);

  function launchSite(track) {
    var hero = track.closest(".hero");
    var W = 250; // canvas pixels across
    var H = 110; // and down; the sky carries on above, off the picture
    var UP = 210; // how much sky is drawn above it, for tall heroes
    var LOOP = 28; // one project, idea to orbit, in seconds
    var D = LOOP * 1000;

    // Where everything stands, in canvas pixels (as on the GitHub profile)
    var BELT = { x1: 172, top: 90 };
    var DESIGN = { x: 22, y: 66, w: 25, h: 24 };
    var BUILD = { x: 64, y: 62, w: 29, h: 28 };
    var GATE = { x: 96, y: 58, w: 35, posts: [98, 126], top: 64 };
    var ROCKET = { x: 176, y: 44 };
    var PAD = { x: 167, y: 95, w: 37 };
    var TOWER = { x0: 205, x1: 214, top: 38 };
    var FLOOR = 98;
    var ITEM_Y = 80; // items ride the belt with their top on this row
    var PERCH = { x: 148, y: FLOOR }; // where Kuro sits by TEST, if he is in
    var LIFT = 330; // how far the rocket climbs: off the top of any hero

    // When everything happens, in seconds into the loop
    var AT = {
      plane: [0.2, 1.5],
      bulb: [1.5, 2.8],
      design: [2.8, 4.8],
      blueprint: [4.8, 7.6],
      build: [7.6, 10.0],
      app: [10.0, 17.3],
      scan1: [12.2, 12.8],
      bug: [12.6, 13.9],
      swat: [13.5, 14.5],
      squash: 13.9,
      scan2: [14.5, 15.1],
      pass: [15.1, 16.4],
      load: 17.0,
      count: [17.3, 17.7, 18.1, 18.5], // T-3, T-2, T-1, liftoff
      ascent: [18.7, 20.9],
      comet: [20.4, 21.0],
      shipped: 21.0,
      descent: [22.6, 25.8],
      ready: 26.4
    };

    // What ships, in order: one project a loop. Each one's star sits in the
    // sky to the right of the name; the screen is the app's 6 x 5 picture.
    var PROJECTS = [
      {
        id: "pieces-of-home",
        name: "Pieces of Home",
        blurb: "a cozy 3D browser game about the machines left on the Moon and Mars",
        star: [162, -8],
        near: [134, 46],
        screen: ["KKKKWK", "KyyKKK", "KyyKKK", "ggKKgg", "gggggg"]
      },
      {
        id: "devtayo",
        name: "DevTayo",
        blurb: "a verified builder community and teammate matchmaker for Bicol University students",
        star: [172, -20],
        near: [142, 36],
        screen: ["WWWWWW", "WAWyWg", "WWWWWW", "WAAAAW", "WAAWWW"]
      },
      {
        id: "saro",
        name: "SARO",
        blurb: "a geo-reporting and emergency dispatch platform for Legazpi City",
        star: [184, -11],
        near: [152, 44],
        screen: ["gggAgg", "ggrgAg", "grrrgA", "ggrggA", "gggggA"]
      },
      {
        id: "argusph",
        name: "ARGUSPH",
        blurb: "crime and incident reporting for the PNP Polangui station",
        star: [196, -25],
        near: [162, 33],
        screen: ["WWWWWW", "WAAAWr", "WAyAWW", "WAAAWr", "WWWWWW"]
      },
      {
        id: "library-assistant",
        name: "Book Collection",
        blurb: "an AI-integrated book collection system with data analytics",
        star: [208, -14],
        near: [172, 41],
        screen: ["WWWWWW", "WrWWWW", "WryWgW", "WryAgW", "WWWWWW"]
      }
    ];

    var SKY = {
      night: [
        [0, "#050817"], [12, "#080c20"], [22, "#0b1129"], [32, "#0f1633"], [41, "#141b3f"], [50, "#1a214b"],
        [58, "#222758"], [65, "#2b2b60"], [71, "#372f66"], [76, "#45336b"], [81, "#55366d"], [86, "#663a6d"], [91, "#77406c"]
      ],
      day: [
        [0, "#7dbbeb"], [11, "#86c0ec"], [21, "#90c5ee"], [30, "#9bcbef"], [39, "#a7d1f0"], [47, "#b3d7f1"],
        [55, "#c0ddf2"], [62, "#cce3f2"], [69, "#d8e8f1"], [75, "#e3ecee"], [81, "#ecefe8"], [86, "#f2efe1"], [91, "#f6efdc"]
      ]
    };
    var DITHER = { night: [71, 76, 81, 86, 91], day: [69, 75, 81, 86, 91] };
    var STARS = ["#3a4278", "#6b75b8", "#aab3f0", "#e6e9ff"];

    /* ------------------------------------------------ the animation plan */
    // Markup is built as a string; every moving part gets a data-a name and
    // a spec, and the specs become Web Animations once it is on the page.
    var specs = {};
    var uid = 0;
    function part(spec, inner, style, attrs) {
      var name = "p" + uid++;
      specs[name] = spec;
      return '<g data-a="' + name + '"' + (style ? ' style="' + style + '"' : "") + (attrs || "") + ">" + inner + "</g>";
    }
    // shown only inside the given [start, end) windows; `still` is the
    // state of the picture when nothing moves
    function during(spans, inner, still) {
      return part({ kind: "win", spans: spans }, inner, still ? "" : "opacity:0");
    }
    // moved along [time, x, y, easing?] points over the loop
    function moving(points, inner, still) {
      still = still || [0, 0];
      return part({ kind: "path", points: points }, inner, "transform:translate(" + still[0] + "px," + still[1] + "px)");
    }
    // any keyframes over the loop: [seconds, transform | {props}, easing?]
    function overLoop(frames, inner, style) {
      return part({ kind: "loop", frames: frames }, inner, style);
    }
    // a short animation of its own, repeating
    function repeat(frames, ms, inner, opts, style) {
      return part({ kind: "fx", frames: frames, ms: ms, opts: opts || {} }, inner, style);
    }
    // one frame of an n-frame flipbook, `ms` per frame
    function flip(i, n, ms, inner) {
      var a = i / n;
      var b = (i + 1) / n;
      var f = [];
      if (a > 0) f.push({ offset: 0, opacity: 0 }, { offset: a, opacity: 0 });
      f.push({ offset: a, opacity: 1 }, { offset: b, opacity: 1 });
      if (b < 1) f.push({ offset: b, opacity: 0 }, { offset: 1, opacity: 0 });
      return repeat(f, ms * n, inner, {}, i ? "opacity:0" : "");
    }
    var sprite = function (rows, map, x, y) {
      return draw(rows, x, y, map);
    };
    var rect = function (x, y, w, h, tone, extra) {
      return "<rect " + toneAttr(tone) + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (extra || "") + "/>";
    };
    var word = function (text, x, y, tone, anchor) {
      return "<text " + toneAttr(tone).replace('class="', 'class="launch__word ') + ' x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") + '">' + text + "</text>";
    };

    /* ------------------------------------------------------- the sky */
    function skyPixels(mode) {
      var px = new Pixels(W, H);
      var bands = SKY[mode];
      bands.forEach(function (b, i) {
        var y1 = i + 1 < bands.length ? bands[i + 1][0] : H;
        px.rect(0, b[0], W, y1 - b[0], b[1]);
      });
      DITHER[mode].forEach(function (y) {
        var above = bands.filter(function (b) {
          return b[0] < y;
        }).pop()[1];
        for (var x = y % 2; x < W; x += 2) px.set(x, y, above);
      });
      return px;
    }
    // Stars: sparse and dim behind the text (left, high up), brighter in
    // the open sky to the right
    function starField(px, seed, y0, y1, count, oy) {
      var r = rng(seed);
      for (var i = 0; i < count; i++) {
        var x = Math.floor(r() * W);
        var y = y0 + Math.floor(r() * (y1 - y0));
        var sy = y + oy; // in scene rows
        var nearMoon = (x - 234) * (x - 234) + (sy - 15) * (sy - 15) < 225;
        var inText = x < 152 && sy < 58;
        var b = r();
        if (nearMoon || (inText && r() < 0.82)) continue;
        px.set(x, y, STARS[inText ? 0 : b < 0.55 ? 0 : b < 0.85 ? 1 : 2]);
      }
    }
    var night = skyPixels("night");
    starField(night, 7, 0, 84, 300, 0);
    night.sprite(224, 5, MOON, { M: "#efe6c8", S: "#d6c9a2", H: "#fffaf0", D: "#c9bb93" });
    var nightUp = new Pixels(W, UP);
    nightUp.rect(0, 0, W, UP, SKY.night[0][1]);
    starField(nightUp, 11, 0, UP, 520, -UP);
    var day = skyPixels("day");
    day.disc(234, 15, 9.6, "#ffe27a");
    day.disc(234, 15, 7.2, "#fff6cf");
    var dayUp = new Pixels(W, UP);
    dayUp.rect(0, 0, W, UP, SKY.day[0][1]);

    /* -------------------------------------- the still parts, at the back */
    var back = new Pixels(W, H);
    (function () {
      var x0 = TOWER.x0;
      var x1 = TOWER.x1;
      var top = TOWER.top;
      var x;
      var y;
      // the launch tower: two rails, cross braces, a platform and a mast
      back.rect(x0, top, 1, FLOOR - top, "tw");
      back.rect(x1, top, 1, FLOOR - top, "tw");
      for (y = top; y < FLOOR - 1; y += 6) {
        back.rect(x0, y, x1 - x0 + 1, 1, "tw");
        for (var i = 1; i < 6; i++) {
          back.set(Math.round(x0 + (i / 6) * (x1 - x0)), y + i, "twd");
          back.set(Math.round(x1 - (i / 6) * (x1 - x0)), y + i, "twd");
        }
      }
      back.rect(x0 - 2, top - 2, x1 - x0 + 5, 2, "tw");
      back.rect(x0 + 4, top - 8, 1, 6, "tw");
      // the countdown screen bolted to the tower
      back.rect(201, 67, 18, 7, "so");
      back.rect(202, 68, 16, 5, "dsp");
      // mission control: a hut with a lit window and a dish on the roof
      back.rect(234, 87, 14, 11, "hO");
      back.rect(235, 88, 12, 9, "hB");
      back.rect(235, 88, 12, 1, "hh");
      back.rect(237, 90, 4, 3, "hL");
      back.rect(243, 90, 2, 7, "hD");
      back.sprite(236, 79, DISH, { d: "hd", s: "hs" });
      // the floor: a deck with seams, and the pad with hazard stripes
      back.rect(0, FLOOR, W, H - FLOOR, "fb");
      back.rect(0, FLOOR, W, 1, "ft");
      for (x = 12; x < W; x += 24) back.rect(x, FLOOR + 2, 1, H - FLOOR - 2, "fs");
      back.rect(PAD.x, PAD.y, PAD.w, 1, "sh");
      for (x = PAD.x; x < PAD.x + PAD.w; x++) for (y = PAD.y + 1; y < FLOOR; y++) back.set(x, y, (x + y) % 6 < 3 ? "fst" : "fd");
      // the conveyor: a moving top (the treads, drawn later), bolts, legs
      back.rect(0, BELT.top, BELT.x1, 1, "bt");
      back.rect(0, BELT.top + 1, BELT.x1, 3, "bs");
      for (x = 3; x < BELT.x1 - 2; x += 8) back.set(x, BELT.top + 2, "bb");
      back.rect(BELT.x1, BELT.top, 2, 4, "so");
      for (x = 6; x < BELT.x1; x += 24) back.rect(x, BELT.top + 4, 2, FLOOR - BELT.top - 4, "bl");
    })();

    /* ---------------------------------- the machines, in front of items */
    var front = new Pixels(W, H);
    (function () {
      var d = DESIGN;
      var b = BUILD;
      var g = GATE;
      var yy;
      // DESIGN: a hood over the belt with a drawing screen and a lamp
      front.box(d.x, d.y, d.w, d.h);
      [d.x, d.x + d.w - 3].forEach(function (cx) {
        front.rect(cx, d.y + 12, 3, d.h - 12, "cu0");
        for (yy = d.y + 13; yy < d.y + d.h; yy += 2) front.set(cx + 1, yy, "cu1");
      });
      front.rect(d.x + 4, d.y + 3, 17, 10, "so");
      front.rect(d.x + 5, d.y + 4, 15, 8, "scr");
      front.rect(d.x + 12, d.y - 3, 1, 3, "so");
      front.rect(d.x + 11, d.y - 4, 3, 1, "lof");
      front.rect(d.x + 7, d.y + 16, 11, 1, "sl");
      front.rect(d.x + 7, d.y + 18, 11, 1, "sl");
      // BUILD: a bigger hood with a window, a progress bar, a cog, a chimney
      front.box(b.x, b.y, b.w, b.h);
      [b.x, b.x + b.w - 3].forEach(function (cx) {
        front.rect(cx, b.y + 14, 3, b.h - 14, "cu0");
        for (yy = b.y + 15; yy < b.y + b.h; yy += 2) front.set(cx + 1, yy, "cu1");
      });
      front.rect(b.x + 4, b.y + 3, 13, 10, "so");
      front.rect(b.x + 5, b.y + 4, 11, 8, "gls");
      front.rect(b.x + 4, b.y + 16, 21, 3, "so");
      front.rect(b.x + 5, b.y + 17, 19, 1, "sd");
      front.sprite(b.x + 19, b.y + 4, COG, { g: "sh", o: "so" });
      front.rect(b.x + 20, b.y - 6, 5, 6, "so");
      front.rect(b.x + 21, b.y - 5, 3, 5, "sl");
      front.rect(b.x + 19, b.y - 7, 7, 1, "so");
      front.rect(b.x + 8, b.y - 3, 1, 3, "so");
      front.rect(b.x + 7, b.y - 4, 3, 1, "lof");
      // TEST: an open gate with a scanner beam, a status lamp and a display
      g.posts.forEach(function (p) {
        front.box(p, g.top, 3, BELT.top - g.top);
      });
      front.box(g.x, g.y, g.w, 6);
      front.rect(g.x + 7, g.y + 1, 21, 4, "so");
      front.rect(g.x + 8, g.y + 2, 19, 2, "dsp");
      front.rect(g.posts[0] + 3, g.top, 2, 1, "so");
      front.rect(g.posts[1] - 2, g.top, 2, 1, "so");
      front.rect(g.x + 15, g.y - 1, 5, 1, "so");
      front.rect(g.x + 16, g.y - 3, 3, 2, "lof");
    })();

    /* ------------------------------------------------------- the parts */
    var at = function (x, rows) {
      return [x, ITEM_Y + 10 - rows.length];
    };
    var lampGlow = function (x, y, grad, r) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3) + '" fill="url(#' + grad + ')"/>';
    };
    // a little burst of light where something appears or vanishes
    function pop(x, y, t, tone) {
      return during(
        [[t, t + 0.4]],
        '<g transform="translate(' + (x + 2.5) + " " + (y + 2.5) + ')">' +
          overLoop([[0, "scale(.4)"], [t, "scale(.4)"], [t + 0.4, "scale(1.4)"], [LOOP, "scale(1.4)"]], sprite(SPARK, { W: tone }, -2.5, -2.5), "transform:scale(1.4)") +
          "</g>"
      );
    }

    // the belt surface moves one tread every 4 pixels, a pixel at a time
    var dashes = "";
    for (var dx = -4; dx < BELT.x1; dx += 4) dashes += '<rect x="' + dx + '" y="' + BELT.top + '" width="2" height="1"/>';
    var treads =
      '<g clip-path="url(#belt-clip)">' +
      repeat([{ transform: "translateX(0)" }, { transform: "translateX(4px)" }], 267, '<g class="c-btr">' + dashes + "</g>", { easing: "steps(4, end)" }) +
      "</g>";

    // the idea arrives as a paper plane...
    var items = during(
      [AT.plane],
      moving(
        [[0, -24, -24], [AT.plane[0], -24, -24], [0.6, -16.5, -20.5], [1.0, -9, -14], [1.3, -3, -6], [AT.plane[1], 0, 0], [LOOP, 0, 0]],
        sprite(PLANE, { W: "plW", S: "plS" }, 4, ITEM_Y + 2)
      )
    );
    // ...pops into a light bulb, which rides into DESIGN
    var bp = at(4, BULB);
    items += during(
      [AT.bulb],
      moving(
        [[0, 0, 0], [1.8, 0, 0], [AT.bulb[1], 22, 0], [LOOP, 22, 0]],
        '<g class="only-night">' + lampGlow(bp[0] + 4, bp[1] + 3, "bulb-glow", 5.5) + "</g>" + sprite(BULB, { Y: "buY", H: "buH", y: "buy", M: "buM", m: "bum" }, bp[0], bp[1])
      )
    );
    // a blueprint comes out of DESIGN, waits in the open, goes into BUILD
    var pp = at(34, BLUEPRINT);
    items += during(
      [AT.blueprint],
      moving(
        [[0, 0, 0], [AT.blueprint[0], 0, 0], [5.8, 15, 0], [6.4, 15, 0], [AT.blueprint[1], 32, 0], [LOOP, 32, 0]],
        sprite(BLUEPRINT, { b: "bpb", B: "bpB", W: "bpW" }, pp[0], pp[1])
      )
    );
    // the app comes out of BUILD, is tested, and is loaded into the rocket;
    // its screen shows whichever project is on the line
    var ap = at(80, APP);
    var apps = PROJECTS.map(function (p, i) {
      var rows = APP.map(function (row, y) {
        return row.replace(/#+/, function (run) {
          return p.screen[y - 2].slice(0, run.length);
        });
      });
      return '<g data-app="' + i + '"' + (i ? ' style="display:none"' : "") + ">" + sprite(rows, APP_MAP, ap[0], ap[1]) + "</g>";
    }).join("");
    items += during([AT.app], moving([[0, 0, 0], [AT.app[0], 0, 0], [12.13, 28, 0], [15.3, 28, 0], [AT.load, 80, 0], [LOOP, 80, 0]], apps, [28, 0]), true);

    /* ------------------------------------------------- the machines run */
    var machines = "";
    var lamp = function (x, y, spans) {
      return during(spans, rect(x, y, 3, 1, "amb") + lampGlow(x + 1.5, y + 0.5, "lamp-glow"));
    };
    (function () {
      var d = DESIGN;
      var b = BUILD;
      var g = GATE;
      // DESIGN draws a wireframe on its screen while the idea is inside
      machines += lamp(d.x + 11, d.y - 4, [AT.design]);
      var sx = d.x + 5;
      var sy = d.y + 4;
      [
        [[sx, sy, 15, 1, "dim"], [sx + 1, sy, 2, 1, "ln"]],
        [[sx + 1, sy + 2, 6, 1, "ln"], [sx + 1, sy + 6, 6, 1, "ln"], [sx + 1, sy + 3, 1, 3, "ln"], [sx + 6, sy + 3, 1, 3, "ln"]],
        [[sx + 9, sy + 2, 5, 1, "ln"], [sx + 9, sy + 4, 4, 1, "dim"]],
        [[sx + 9, sy + 6, 3, 1, "amb"]]
      ].forEach(function (rects, i) {
        var t = AT.design[0] + 0.25 + i * 0.4;
        machines += during(
          [[t, LOOP - 0.3]],
          rects
            .map(function (r) {
              return rect(r[0], r[1], r[2], r[3], r[4]);
            })
            .join(""),
          true
        );
      });

      // BUILD fills its progress bar, throws sparks, puffs from the chimney
      machines += lamp(b.x + 7, b.y - 4, [AT.build]);
      for (var i = 0; i < 10; i++) {
        var t = AT.build[0] + 0.2 + (i * (AT.build[1] - AT.build[0] - 0.4)) / 10;
        machines += during([[t, 11]], rect(b.x + 5 + i * 2, b.y + 17, i === 9 ? 1 : 2, 1, "grn"), true);
      }
      var sparks = rect(b.x + 5, b.y + 4, 11, 8, "hot", ' opacity=".28"');
      var r = rng(17);
      for (var k = 0; k < 7; k++) {
        var kx = b.x + 6 + Math.floor(r() * 9);
        var ddx = r2((r() - 0.5) * 4);
        sparks += repeat(
          [
            { transform: "translate(0px,0px)", opacity: 1 },
            { transform: "translate(" + ddx + "px,-5.5px)", opacity: 0 }
          ],
          Math.round(450 + r() * 300),
          rect(kx, b.y + 10, 1, 1, k % 2 ? "amb" : "spk"),
          { delay: -Math.round(r() * 1000), easing: "ease-out" }
        );
      }
      machines += during([AT.build], '<g clip-path="url(#window-clip)">' + sparks + "</g>");
      var puffs = "";
      for (var pi = 0; pi < 3; pi++) {
        puffs += repeat(
          [
            { transform: "translate(0px,0px)", opacity: 0, offset: 0 },
            { transform: "translate(0.7px,-1.3px)", opacity: 0.85, offset: 0.15 },
            { transform: "translate(4.5px,-8.5px)", opacity: 0, offset: 1 }
          ],
          1500,
          '<g transform="translate(' + (b.x + 19) + " " + (b.y - 10) + ') scale(.75)">' + sprite(PUFF, { X: "sm0", Y: "sm1" }, 0, 0) + "</g>",
          { delay: -pi * 500, easing: "ease-out" },
          "opacity:0"
        );
      }
      machines += during([[AT.build[0], AT.build[1] + 0.8]], puffs);

      // TEST: a scan, a bug, a second scan, a pass
      var lx = g.x + 16;
      machines += rect(lx, g.y - 3, 3, 2, "grn");
      machines += during([[AT.bug[0], AT.swat[1]]], rect(lx, g.y - 3, 3, 2, "red") + lampGlow(lx + 1.5, g.y - 2, "red-glow", 3.5));
      var bw = g.posts[1] - g.posts[0] - 3;
      var beam = rect(g.posts[0] + 3, g.top + 1, bw, 1, "scn", ' opacity=".9"') + rect(g.posts[0] + 3, g.top - 0.5, bw, 1.5, "scn", ' opacity=".25"');
      var drop = BELT.top - g.top - 3;
      [AT.scan1, AT.scan2].forEach(function (s) {
        machines += during([s], moving([[0, 0, 0], [s[0], 0, 0], [s[1], 0, drop], [LOOP, 0, drop]], beam));
      });
      var wx = g.x + 17.5;
      var wy = g.y + 3.75;
      machines += during([[0, AT.scan1[0]], [AT.pass[1], LOOP]], word("READY", wx, wy, "dsi"));
      machines += during([[AT.scan1[0], AT.scan1[0] + 0.4], [AT.scan2[0], AT.scan2[0] + 0.4]], word("SCAN", wx, wy, "scn"));
      machines += during([[AT.bug[0], AT.scan2[0]]], word("BUG!", wx, wy, "red"));
      machines += during([[AT.scan2[1], AT.pass[1]]], word("PASS", wx, wy, "grn"), true);
    })();

    // the bug crawls out of the app, buzzes toward Kuro's spot, is squashed
    var bugFrames = BUG.map(function (b, i) {
      return flip(i, 2, 80, sprite(b, { R: "bgR", D: "bgD", w: "bgw" }, 0, 0));
    }).join("");
    var b0 = AT.bug[0];
    var bug =
      during(
        [[b0, AT.squash]],
        '<g transform="translate(110 ' + (ITEM_Y - 1) + ')">' +
          moving(
            [
              [0, 0, 0], [b0, 0, 0], [b0 + 0.15, 1, -3.5], [b0 + 0.35, 5, -5.5], [b0 + 0.55, 9, -3], [b0 + 0.75, 13, -5],
              [b0 + 0.85, 15.5, -2], [AT.swat[0], 17.5, -1.5], [AT.squash, 18, -1], [LOOP, 18, -1]
            ],
            bugFrames
          ) +
          "</g>"
      ) + pop(127, ITEM_Y - 3, AT.squash, "amb");

    /* --------------------------------------------------------- the rocket */
    var rocket = (function () {
      var x = ROCKET.x;
      var y = ROCKET.y;
      var body = sprite(ROCKET_ART, ROCKET_MAP, x, y);
      var fx = x + 5;
      var fy = y + ROCKET_ART.length;
      var flame =
        lampGlow(fx + 4, fy + 2.5, "flame-glow", 7.5) +
        FLAME.map(function (f, i) {
          return flip(i, 2, 70, sprite(f, FLAME_MAP, fx, fy));
        }).join("");
      var burning = during([[AT.count[3], AT.ascent[1] + 0.3], [AT.descent[0], AT.descent[1] + 0.2]], flame);
      // the hatch light blinks green once the app is aboard
      var hatch = during([[AT.load, AT.count[3]]], rect(x + 6, y + 30, 2, 2, "rL"));
      // a shiver on the pad before it goes
      var shake = [[0, 0, 0], [AT.count[0], 0, 0]];
      for (var t = AT.count[0] + 0.08, k = 0; t < AT.ascent[0]; t += 0.08, k++) shake.push([r2(t), k % 2 ? -0.375 : 0.375, 0]);
      shake.push([AT.ascent[0], 0, 0], [LOOP, 0, 0]);
      // up with an ease-in, back down with an ease-out
      var s0 = AT.ascent[0];
      var s1 = AT.ascent[1];
      var d0 = AT.descent[0];
      var d1 = AT.descent[1];
      var climb = [[0, 0, 0], [s0, 0, 0]];
      for (var i = 1; i <= 8; i++) climb.push([r2(s0 + ((s1 - s0) * i) / 8), 0, r2(-LIFT * Math.pow(i / 8, 2))]);
      climb.push([d0, 0, -LIFT]);
      for (i = 1; i <= 8; i++) climb.push([r2(d0 + ((d1 - d0) * i) / 8), 0, r2(-LIFT * Math.pow(1 - i / 8, 2))]);
      climb.push([LOOP, 0, 0]);
      return moving(climb, moving(shake, body + hatch) + burning);
    })();

    /* ------------------------------------------------------ the pad crew */
    var site = (function () {
      var o = "";
      // the service arm: across to the rocket, folded away while it flies
      var arm = new Pixels(W, H);
      arm.rect(194, 61, 11, 1, "tw");
      arm.rect(194, 64, 11, 1, "tw");
      for (var x = 195; x < 205; x += 2) {
        arm.set(x, 62, "twd");
        arm.set(x + 1, 63, "twd");
      }
      var folded = new Pixels(W, H);
      folded.rect(203, 52, 1, 13, "tw");
      folded.rect(201, 52, 1, 13, "tw");
      for (var y = 53; y < 64; y += 2) folded.set(202, y, "twd");
      o += during([[0, AT.count[1]], [AT.ready, LOOP]], arm.paths(), true);
      o += during([[AT.count[1], AT.ready]], folded.paths());
      // the beacon on the mast
      o += repeat(
        [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: 0.6 },
          { opacity: 0.15, offset: 0.6 },
          { opacity: 0.15, offset: 1 }
        ],
        1600,
        rect(TOWER.x0 + 3, TOWER.top - 9, 3, 1, "red") + lampGlow(TOWER.x0 + 4.5, TOWER.top - 8.5, "red-glow")
      );
      // the countdown screen
      var c = AT.count;
      [
        ["READY", [[0, c[0]], [AT.ready, LOOP]], "dsi", true],
        ["T-3", [[c[0], c[1]]], "dsi"],
        ["T-2", [[c[1], c[2]]], "dsi"],
        ["T-1", [[c[2], c[3]]], "dsi"],
        ["LIFT", [[c[3], AT.shipped]], "grn"],
        ["ORBIT", [[AT.shipped, AT.descent[0]]], "scn"],
        ["LAND", [[AT.descent[0], AT.ready]], "dsi"]
      ].forEach(function (w) {
        o += during(w[1], word(w[0], 210, 71.75, w[2]), w[3]);
      });
      // smoke rolling off the pad at liftoff and again at touchdown
      var fade = function (t, peak, life) {
        return [[0, { opacity: 0 }], [t - 0.01, { opacity: 0 }], [t, { opacity: peak }], [t + life, { opacity: 0 }], [LOOP, { opacity: 0 }]];
      };
      var puff = function (t, ddx, ddy, s) {
        var to = "translate(" + ddx + "px," + ddy + "px) scale(" + s + ")";
        return overLoop(
          fade(t, 0.95, 2.4),
          '<g transform="translate(185 93)">' +
            overLoop([[0, "translate(0px,0px) scale(.5)"], [t, "translate(0px,0px) scale(.5)", "ease-out"], [t + 2.4, to], [LOOP, to]], sprite(PUFF, { X: "sm0", Y: "sm1" }, -4, -2)) +
            "</g>",
          "opacity:0"
        );
      };
      for (var i = 0; i < 8; i++) o += puff(r2(AT.count[3] + i * 0.12), (i % 2 ? 1 : -1) * (10 + i * 3.25), -1.5 - (i % 3) * 2, r2(1.9 + (i % 3) * 0.35));
      for (i = 0; i < 4; i++) o += puff(r2(AT.descent[1] - 0.2 + i * 0.1), (i % 2 ? 1 : -1) * (7.5 + i * 3.5), -1 - i * 0.75, 1.3);
      // a trail left in the sky as it climbs
      for (i = 1; i <= 5; i++) {
        var rise = i * 21;
        var tt = r2(AT.ascent[0] + (AT.ascent[1] - AT.ascent[0]) * Math.sqrt(rise / LIFT));
        o += overLoop(
          fade(tt, 0.8, 2.2),
          '<g transform="translate(185 ' + (96 - rise) + ')">' +
            overLoop([[0, "scale(.6)"], [tt, "scale(.6)", "ease-out"], [tt + 2.2, "scale(1.8)"], [LOOP, "scale(1.8)"]], '<g transform="scale(.75)">' + sprite(PUFF, { X: "sm0", Y: "sm1" }, -4, -2) + "</g>") +
            "</g>",
          "opacity:0"
        );
      }
      return o;
    })();

    /* ---------------------------------------- the stars of shipped work */
    // each star is drawn round (0, 0) and moved into place by layoutStars()
    var lines = "";
    var stars = "";
    PROJECTS.forEach(function (p, i) {
      if (i) lines += '<path class="launch__cline" data-line="' + i + '" d="M0 0"/>';
      stars +=
        '<a class="launch__star" data-star="' + i + '" href="#project-' + p.id + '" aria-label="' + p.name + ', shipped. Go to the project">' +
        '<g data-pos transform="translate(' + p.star[0] + " " + p.star[1] + ')">' +
        '<rect class="launch__hit" x="-4.5" y="-4.5" width="10" height="10"/>' +
        '<rect class="launch__focus" x="-3.5" y="-3.5" width="8" height="8"/>' +
        '<g class="launch__off">' + rect(0, 0, 1, 1, "starOff") + "</g>" +
        '<g class="launch__on">' +
        rect(0, -2, 1, 5, "star", ' opacity=".6"') +
        rect(-2, 0, 5, 1, "star", ' opacity=".6"') +
        rect(-0.5, -0.5, 2, 2, "star") +
        "</g></g></a>";
    });
    var ring =
      '<g data-ring transform="translate(' + (PROJECTS[0].star[0] + 0.5) + " " + (PROJECTS[0].star[1] + 0.5) + ')">' +
      during([[AT.shipped, AT.shipped + 0.7]], overLoop([[0, "scale(.2)"], [AT.shipped, "scale(.2)", "ease-out"], [AT.shipped + 0.7, "scale(2.4)"], [LOOP, "scale(2.4)"]], '<circle r="2.5" class="launch__ring"/>')) +
      "</g>";
    var comet = '<g data-comet style="opacity:0">' + rect(-0.5, -0.5, 1.5, 1.5, "star") + rect(-0.25, -3, 1, 2.5, "star", ' opacity=".45"') + "</g>";
    var shippedWord = during([[AT.shipped + 0.2, AT.descent[0] + 0.8]], '<text class="launch__word c-star" data-shipped x="0" y="0">SHIPPED</text>');

    /* ------------------------------------------------------- sky life */
    var nightLife = (function () {
      var o = "";
      var r = rng(3);
      for (var i = 0; i < 34; i++) {
        var x = Math.floor(r() * W);
        var y = 2 + Math.floor(r() * 56);
        var big = r() < 0.35;
        var dur = Math.round(2200 + r() * 3400);
        var delay = -Math.round(r() * 5000);
        var skip = (x - 234) * (x - 234) + (y - 15) * (y - 15) < 289 || x < 152 || (x > 172 && x < 200) || (x < 205 && y < 26);
        if (skip) continue;
        var body = big
          ? '<g fill="' + STARS[3] + '"><rect x="' + x + '" y="' + (y - 1) + '" width="1" height="3" opacity=".55"/><rect x="' + (x - 1) + '" y="' + y + '" width="3" height="1" opacity=".55"/><rect x="' + x + '" y="' + y + '" width="1" height="1"/></g>'
          : '<rect fill="' + STARS[2] + '" x="' + x + '" y="' + y + '" width="1" height="1"/>';
        o += repeat([{ opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }], dur, body, { delay: delay, easing: "ease-in-out" });
      }
      // a satellite, now and then
      o += repeat(
        [{ transform: "translate(-5px,0px)" }, { transform: "translate(255px,-4.5px)" }],
        52000,
        repeat([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], 1400, '<rect x="0" y="-26" width=".75" height=".75" fill="#dfe6ff"/>'),
        {},
        "transform:translate(226px,-3px)"
      );
      return o;
    })();
    var dayLife = (function () {
      var o = "";
      [[0, 150, 3, 24000, 0], [1, 192, 22, 30000, -9000], [1, 214, 34, 26000, -4000]].forEach(function (c) {
        o += repeat(
          [{ transform: "translateX(0px)" }, { transform: "translateX(-11.5px)" }, { transform: "translateX(0px)" }],
          c[3],
          sprite(CLOUDS[c[0]], { W: "#ffffff", S: "#d7e8f7" }, c[1], c[2]),
          { delay: c[4], easing: "ease-in-out" }
        );
      });
      var bird = BIRD.map(function (b, i) {
        return flip(i, 2, 250, '<g transform="scale(.5)">' + sprite(b, { B: "#2b2f45" }, 0, 0) + "</g>");
      }).join("");
      [[37.5, 19000, 0, 160], [49, 23000, -9000, 177], [29.5, 29000, -16000, 150]].forEach(function (b) {
        o += repeat(
          [{ transform: "translate(140px,0px)" }, { transform: "translate(260px,-10px)" }],
          b[1],
          '<g transform="translate(0 ' + b[0] + ')">' + bird + "</g>",
          { delay: b[2] },
          "transform:translate(" + b[3] + "px,0px)"
        );
      });
      return o;
    })();

    /* --------------------------------------------------------- assemble */
    var defs =
      "<defs>" +
      '<radialGradient id="l-moon-glow"><stop offset="0" stop-color="#f5ecd2"/><stop offset=".35" stop-color="#f5ecd2" stop-opacity=".35"/><stop offset="1" stop-color="#f5ecd2" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="l-sun-glow"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#fff3c4" stop-opacity=".35"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="lamp-glow"><stop offset="0" stop-color="#ffc861" stop-opacity=".55"/><stop offset="1" stop-color="#ffc861" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="red-glow"><stop offset="0" stop-color="#ff5d6c" stop-opacity=".55"/><stop offset="1" stop-color="#ff5d6c" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="bulb-glow"><stop offset="0" stop-color="#ffd76a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="flame-glow"><stop offset="0" stop-color="#ffb35c" stop-opacity=".7"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="belt-clip"><rect x="0" y="' + BELT.top + '" width="' + BELT.x1 + '" height="1"/></clipPath>' +
      '<clipPath id="window-clip"><rect x="' + (BUILD.x + 5) + '" y="' + (BUILD.y + 4) + '" width="11" height="8"/></clipPath>' +
      "</defs>";
    var glow = function (id, r, op) {
      return repeat([{ opacity: op }, { opacity: r2(op * 0.7) }, { opacity: op }], 7000, '<circle cx="234.5" cy="15.5" r="' + r + '" fill="url(#' + id + ')"/>', { easing: "ease-in-out" }, "opacity:" + op);
    };
    var markup =
      defs +
      '<g class="only-night">' + nightUp.paths(0, -UP) + night.paths() + "</g>" +
      '<g class="only-day">' + dayUp.paths(0, -UP) + day.paths() + "</g>" +
      '<g class="only-night">' + glow("l-moon-glow", 23, 0.26) + nightLife + "</g>" +
      '<g class="only-day">' + glow("l-sun-glow", 30, 0.55) + dayLife + "</g>" +
      '<g class="launch__sky">' + lines + stars + ring + comet + shippedWord + "</g>" +
      back.paths() +
      treads +
      items +
      pop(6, ITEM_Y + 2, AT.plane[1], "amb") +
      front.paths() +
      machines +
      bug +
      rocket +
      site;

    var svg = svgEl(markup, {
      class: "launch",
      viewBox: "0 0 " + W + " " + H,
      "shape-rendering": "crispEdges",
      role: "img",
      "aria-label":
        "Pixel art of a little launch site that ships Kim's projects one by one: a paper plane, your idea, lands on a conveyor, passes " +
        "through design, build and test, where a bug is caught, and rides a rocket into the sky, where it becomes a star."
    });
    track.insertBefore(svg, track.firstChild);

    var q = function (sel) {
      return svg.querySelector(sel);
    };
    var qa = function (sel) {
      return Array.prototype.slice.call(svg.querySelectorAll(sel));
    };
    var starNodes = qa("[data-star]");
    var lineNodes = qa("[data-line]");
    var appNodes = qa("[data-app]");
    var ringNode = q("[data-ring]");
    var cometNode = q("[data-comet]");
    var shippedNode = q("[data-shipped]");

    /* ---------------------------------------- the stars, lit and linked */
    var lit = [];
    function light(i, on) {
      lit[i] = on;
      starNodes[i].classList.toggle("is-lit", on);
      for (var j = 1; j < PROJECTS.length; j++) lineNodes[j - 1].classList.toggle("is-on", !!(lit[j] && lit[j - 1]));
    }
    // where the stars are: wide heroes or the phone layout
    var narrowSky = false;
    function starAt(i) {
      return narrowSky ? PROJECTS[i].near : PROJECTS[i].star;
    }
    var project = 0;
    var cometAnim = null;
    function layoutStars() {
      starNodes.forEach(function (n, i) {
        var s = starAt(i);
        n.querySelector("[data-pos]").setAttribute("transform", "translate(" + s[0] + " " + s[1] + ")");
      });
      lineNodes.forEach(function (l, j) {
        var a = starAt(j);
        var b = starAt(j + 1);
        l.setAttribute("d", "M" + (a[0] + 0.5) + " " + (a[1] + 0.5) + "L" + (b[0] + 0.5) + " " + (b[1] + 0.5));
      });
      var s = starAt(project);
      ringNode.setAttribute("transform", "translate(" + (s[0] + 0.5) + " " + (s[1] + 0.5) + ")");
      placeWord(project);
      if (cometAnim) cometAnim.effect.setKeyframes(cometFrames(project));
    }
    // the label: on phones beside its star, on whichever side has room; on
    // wide heroes on one line under the whole constellation
    function placeWord(i) {
      var s = starAt(i);
      var left = narrowSky && s[0] > 160;
      shippedNode.textContent = "SHIPPED · " + PROJECTS[i].name.toUpperCase();
      shippedNode.setAttribute("x", narrowSky ? (left ? s[0] - 5.5 : s[0] + 6.5) : PROJECTS[0].star[0] - 2);
      shippedNode.setAttribute("y", narrowSky ? s[1] + 1.1 : -1);
      shippedNode.setAttribute("text-anchor", left ? "end" : "start");
    }

    var tip = hero.querySelector("[data-launch-tip]");
    starNodes.forEach(function (node, i) {
      var show = function () {
        if (!tip) return;
        var r = node.querySelector(".launch__hit").getBoundingClientRect();
        var hr = hero.getBoundingClientRect();
        tip.textContent = "";
        var strong = document.createElement("strong");
        strong.textContent = PROJECTS[i].name;
        var span = document.createElement("span");
        span.textContent = lit[i] ? "shipped · see the project" : "on the line · see the project";
        tip.appendChild(strong);
        tip.appendChild(span);
        tip.hidden = false;
        var half = tip.offsetWidth / 2 + 8;
        var x = Math.min(hr.width - half, Math.max(half, r.left + r.width / 2 - hr.left));
        tip.style.left = x + "px";
        tip.style.top = r.top + r.height * 0.25 - hr.top + "px";
      };
      var hide = function () {
        if (tip) tip.hidden = true;
      };
      node.addEventListener("mouseenter", show);
      node.addEventListener("focus", show);
      node.addEventListener("mouseleave", hide);
      node.addEventListener("blur", hide);
    });

    /* ----------------------------------------------- the stage labels */
    var STAGES = [
      { id: "idea", at: [AT.plane[0], AT.bulb[1]] },
      { id: "design", at: AT.design },
      { id: "build", at: AT.build },
      { id: "test", at: [AT.scan1[0], AT.scan2[1]] },
      { id: "launch", at: [AT.count[0], AT.shipped] }
    ];
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-stage]"));
    var noteEl = document.querySelector("[data-launch-note]");
    var nowEl = document.querySelector("[data-launch-now]");
    var restNote = noteEl ? noteEl.textContent : "";
    var hovered = null;
    var current = null;
    function say(id) {
      buttons.forEach(function (b) {
        b.classList.toggle("is-on", b.getAttribute("data-stage") === id);
      });
      if (!noteEl) return;
      var b = buttons.filter(function (x) {
        return x.getAttribute("data-stage") === id;
      })[0];
      if (b) noteEl.textContent = b.getAttribute("data-note");
      else if (id === "shipped") noteEl.textContent = PROJECTS[project].name + " is up there now: " + PROJECTS[project].blurb + ". Its star links to the project.";
      else noteEl.textContent = restNote;
    }
    buttons.forEach(function (b) {
      var on = function () {
        hovered = b.getAttribute("data-stage");
        say(hovered);
      };
      var off = function () {
        hovered = null;
        current = null;
        say(null);
      };
      b.addEventListener("mouseenter", on);
      b.addEventListener("focus", on);
      b.addEventListener("click", on);
      b.addEventListener("mouseleave", off);
      b.addEventListener("blur", off);
    });

    /* ----------------------------------------- Kuro's spot, by TEST */
    var perch = track.querySelector("[data-kuro-perch]");
    if (perch) {
      perch.style.left = (PERCH.x / W) * 100 + "%";
      perch.style.top = (PERCH.y / H) * 100 + "%";
    }

    /* ---------------------------------------------- the still picture */
    // The app passing TEST, the rocket on the pad, every star lit
    layoutStars();
    if (reduceMotion) {
      for (var si = 0; si < PROJECTS.length; si++) light(si, true);
      hero.classList.add("is-still");
      // on a narrow screen the picture is drawn twice as large and scrolls
      // sideways, starting on TEST and the rocket
      var still = function () {
        var narrow = hero.clientWidth < 720;
        hero.classList.toggle("is-panning", narrow);
        narrowSky = narrow;
        layoutStars();
        if (narrow) track.parentNode.scrollLeft = track.offsetWidth * 0.3;
      };
      still();
      window.addEventListener("resize", still);
      return;
    }

    /* ---------------------------------------------------------- the loop */
    var anims = [];
    var opt = function (extra) {
      var o = { duration: D, iterations: Infinity, easing: "linear", fill: "both" };
      for (var k in extra) o[k] = extra[k];
      return o;
    };
    function windowFrames(spans) {
      var points = [0];
      spans.forEach(function (s) {
        points.push(s[0], s[1]);
      });
      points = points
        .filter(function (t) {
          return t >= 0 && t <= LOOP;
        })
        .sort(function (a, b) {
          return a - b;
        });
      var valueAt = function (t) {
        return spans.some(function (s) {
          return t >= s[0] && t < s[1];
        })
          ? 1
          : 0;
      };
      var frames = [];
      var prev = null;
      points.forEach(function (t) {
        var v = valueAt(t);
        if (v === prev) return;
        if (prev !== null) frames.push({ offset: t / LOOP, opacity: prev });
        frames.push({ offset: t / LOOP, opacity: v });
        prev = v;
      });
      frames.push({ offset: 1, opacity: prev });
      return frames;
    }
    function loopFrames(points) {
      return points.map(function (p) {
        var f = typeof p[1] === "string" ? { transform: p[1] } : Object.assign({}, p[1]);
        f.offset = Math.min(1, Math.max(0, p[0] / LOOP));
        if (p[2]) f.easing = p[2];
        return f;
      });
    }
    qa("[data-a]").forEach(function (node) {
      var s = specs[node.getAttribute("data-a")];
      var a = null;
      if (s.kind === "win") a = node.animate(windowFrames(s.spans), opt());
      else if (s.kind === "path")
        a = node.animate(
          s.points.slice().sort(function (p1, p2) {
            return p1[0] - p2[0];
          }).map(function (p) {
            var f = { offset: p[0] / LOOP, transform: "translate(" + p[1] + "px," + p[2] + "px)" };
            if (p[3]) f.easing = p[3];
            return f;
          }),
          opt()
        );
      else if (s.kind === "loop") a = node.animate(loopFrames(s.frames), opt());
      else if (s.kind === "fx") a = node.animate(s.frames, Object.assign({ duration: s.ms, iterations: Infinity, easing: "linear", fill: "both" }, s.opts));
      if (a) anims.push(a);
    });
    // the comet: from where the rocket left, down to this project's star
    function cometFrames(i) {
      var s = starAt(i);
      var c0 = AT.comet[0] / LOOP;
      var c1 = AT.comet[1] / LOOP;
      var from = "translate(185px," + Math.min(s[1] - 34, -24) + "px)";
      var to = "translate(" + (s[0] + 0.5) + "px," + (s[1] + 0.5) + "px)";
      return [
        { offset: 0, opacity: 0, transform: from },
        { offset: c0, opacity: 0, transform: from },
        { offset: c0, opacity: 1, transform: from, easing: "ease-in" },
        { offset: c1, opacity: 1, transform: to },
        { offset: c1, opacity: 0, transform: to },
        { offset: 1, opacity: 0, transform: to }
      ];
    }
    cometAnim = cometNode.animate(cometFrames(0), opt());
    anims.push(cometAnim);
    // a loop-long clock for the labels and the per-project changes
    var clock = svg.animate([{ opacity: 1 }, { opacity: 1 }], opt());
    anims.push(clock);

    function setProject(i) {
      project = i;
      appNodes.forEach(function (n, j) {
        n.style.display = j === i ? "" : "none";
      });
      layoutStars();
      if (nowEl) nowEl.textContent = "now shipping · " + PROJECTS[i].name;
    }

    /* -------------------------------- phones: a camera on the action */
    var pan = null;
    var running = false;
    function camera() {
      var narrow = hero.clientWidth < 720;
      if (narrow !== narrowSky) {
        narrowSky = narrow;
        layoutStars();
      }
      if (narrow && !pan) {
        hero.classList.add("is-panning");
        // the left edge of a half-width window, in canvas pixels
        var stops = [[0, 0], [6.0, 0], [7.6, 6], [11.6, 22], [15.4, 22], [17.2, 125], [25.9, 125], [27.4, 0], [LOOP, 0]];
        pan = track.animate(
          stops.map(function (s) {
            return { offset: s[0] / LOOP, transform: "translateX(" + (-(s[1] / W) * 100).toFixed(2) + "%)", easing: "ease-in-out" };
          }),
          { duration: D, iterations: Infinity, fill: "both" }
        );
        pan.currentTime = clock.currentTime || 0;
        if (!running) pan.pause();
        anims.push(pan);
      } else if (!narrow && pan) {
        hero.classList.remove("is-panning");
        pan.cancel();
        anims.splice(anims.indexOf(pan), 1);
        pan = null;
      }
    }

    /* ------------------------------------- the clock: labels, stars, Kuro */
    var loopK = -1;
    var shippedK = -1;
    var lastT = 0;
    function tick() {
      var ms = clock.currentTime || 0;
      var k = Math.floor(ms / D);
      var t = (ms % D) / 1000;
      if (k !== loopK) {
        loopK = k;
        setProject(k % PROJECTS.length);
      }
      if (t >= AT.shipped && shippedK !== k) {
        shippedK = k;
        light(k % PROJECTS.length, true);
      }
      if (hovered === null) {
        var id = null;
        for (var i = 0; i < STAGES.length; i++) if (t >= STAGES[i].at[0] && t < STAGES[i].at[1]) id = STAGES[i].id;
        if (!id && t >= AT.shipped && t < AT.descent[1]) id = "shipped";
        if (id !== current) {
          current = id;
          say(id);
        }
      }
      // tell Kuro (js/kuro.js) where the bug is heading
      if (lastT < AT.bug[0] && t >= AT.bug[0] && running) {
        var box = svg.getBoundingClientRect();
        document.dispatchEvent(
          new CustomEvent("pixelline:bug", {
            detail: { x: box.left + window.scrollX + (128 / W) * box.width, y: box.top + window.scrollY + ((ITEM_Y - 1) / H) * box.height }
          })
        );
      }
      lastT = t;
    }

    var timer = null;
    var inView = false;
    var paused = false;
    try {
      paused = window.localStorage.getItem("launch-paused") === "1";
    } catch (e) {}
    function sync() {
      var go = inView && !paused && !document.hidden;
      if (go === running) return;
      running = go;
      for (var i = 0; i < anims.length; i++) go ? anims[i].play() : anims[i].pause();
      if (go && !timer) timer = setInterval(tick, 150);
      if (!go && timer) {
        clearInterval(timer);
        timer = null;
      }
    }
    for (var ai = 0; ai < anims.length; ai++) anims[ai].pause();
    tick();

    var pauseBtn = document.querySelector("[data-launch-pause]");
    function showPaused() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      var label = pauseBtn.querySelector("[data-pause-label]");
      if (label) label.textContent = paused ? "play" : "pause";
      hero.classList.toggle("is-paused", paused);
    }
    if (pauseBtn) {
      pauseBtn.hidden = false;
      showPaused();
      pauseBtn.addEventListener("click", function () {
        paused = !paused;
        try {
          window.localStorage.setItem("launch-paused", paused ? "1" : "0");
        } catch (e) {}
        showPaused();
        sync();
      });
    }

    camera();
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(camera, 150);
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          inView = entries[0].isIntersecting;
          sync();
        },
        { threshold: 0.05 }
      ).observe(hero);
    } else {
      inView = true;
      sync();
    }
    document.addEventListener("visibilitychange", sync);
  }

  /* ========================================== glyphs beside the titles */
  // K is the line colour, A the accent, B blue, L the live green
  var GLYPH_MAP = { K: "px-line", A: "px-acc", B: "px-blue", L: "px-live", R: "px-red" };
  var GLYPHS = {
    about: art(`
      ...KKKKK...
      ..K.....K..
      .K.BBBBB.K.
      .K.BBBBL.K.
      .K.BBBBB.K.
      ..K.....K..
      ...KKKKK...
      .KKKKKKKKK.
      K.KAAAAAK.K
      K.K.....K.K
    `),
    services: art(`
      ...KKKKK...
      ...K...K...
      KKKKKKKKKKK
      KAAAAAAAAAK
      KAAAAAAAAAK
      KKKKLLLKKKK
      KAAAKKKAAAK
      KAAAAAAAAAK
      KKKKKKKKKKK
    `),
    education: art(`
      .....KK.....
      ...KKKKKK...
      .KKKKKKKKKK.
      ...KKKKKK.A.
      ...K....K.A.
      ...KKKKKK.AA
    `),
    skills: art(`
      .K.K.K.K.
      KKKKKKKKK
      .K.....K.
      KK.AAA.KK
      .K.AAA.K.
      KK.AAA.KK
      .K.....K.
      KKKKKKKKK
      .K.K.K.K.
    `),
    internships: art(`
      ...KKKK...
      ...K..K...
      KKKKKKKKKK
      K........K
      K...AA...K
      KKKKAAKKKK
      K........K
      KKKKKKKKKK
    `),
    organizations: art(`
      ..AA...KK.
      .AAAA.KKKK
      .AAAA.KKKK
      ..AA...KK.
      .AAAA.KKKK
      AAAAAKKKKK
      AAAAAKKKKK
    `),
    projects: art(`
      ....KK....
      ...KKKK...
      ...KBBK...
      ...KKKK...
      ...KKKK...
      ..KKKKKK..
      .KK.KK.KK.
      ....AA....
      ...A..A...
    `),
    achievements: art(`
      AAAAAAAAAA
      A.AAAAAA.A
      A.AAAAAA.A
      .AAAAAAAA.
      ...AAAA...
      ....AA....
      ....KK....
      ..KKKKKK..
    `),
    certificates: art(`
      KKKKKKKKKK
      K........K
      K.KKKKKK.K
      K........K
      K.KKK..A.K
      K.....AAAK
      KKKKKK.AA.
      ......A.A.
    `),
    contact: art(`
      KKKKKKKKKK
      KA......AK
      K.A....A.K
      K..A..A..K
      K...AA...K
      K........K
      KKKKKKKKKK
    `)
  };
  var heads = document.querySelectorAll("main section[id] .section__title");
  for (var hi = 0; hi < heads.length; hi++) {
    var gid = heads[hi].closest("section").id;
    if (GLYPHS[gid] && !heads[hi].querySelector(".px-glyph")) heads[hi].insertBefore(icon(GLYPHS[gid], "px-glyph", 2, GLYPH_MAP), heads[hi].firstChild);
  }

  /* ============================================ paper planes on email */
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
  var sends = document.querySelectorAll("[data-px-plane]");
  for (var pj = 0; pj < sends.length; pj++) {
    var old = sends[pj].querySelector(".icon");
    var plane = icon(PAPER_PLANE, "icon px-plane", 2, { K: "px-cur" });
    if (old) sends[pj].replaceChild(plane, old);
    else sends[pj].insertBefore(plane, sends[pj].firstChild);
  }

  /* ======================================================= the trophy */
  var TROPHY = art(`
    ....YYYYYYYYYYYYYY....
    ..yyHHYYYYYYYYYYYYyy..
    .y..YHHYYYYYYYYYYYs.y.
    y...YHYYYYYYYYYYYYs..y
    y...YHYYYYSYYYYYYYs..y
    y...YHYYYSSSYYYYYYs..y
    .y..YHYSSSSSSSYYYYs.y.
    ..y.YYYYSSSSSYYYYYsy..
    ...yYYYYSSYSSYYYYss...
    .....YYYYYYYYYYYYs....
    ......YYYYYYYYYYs.....
    .......YYYYYYYYs......
    ........YYYYYYs.......
    .........YYYYs........
    ..........YYs.........
    ..........YYs.........
    .........YYYss........
    ........YYYYYss.......
    .....BBBBBBBBBBBB.....
    .....BbbbbbbbbbbB.....
    .....BbWWWWWWWWbB.....
    .....BbbbbbbbbbbB.....
    ....BBBBBBBBBBBBBB....
  `);
  var TROPHY_MAP = { Y: "px-tY", H: "px-tH", y: "px-ty", s: "px-ts", S: "px-tS", B: "px-tB", b: "px-tb", W: "px-tW" };
  var cups = document.querySelectorAll("[data-px-trophy]");
  for (var ci = 0; ci < cups.length; ci++) cups[ci].appendChild(icon(TROPHY, "px-trophy", 3, TROPHY_MAP));

  /* ================================================= the service icons */
  var SERVICE = {
    web: art(`
      XXXXXXXXXXXXXXXX
      XRXYXGXXXXXXXXXX
      X..............X
      X.BBBBB.LLLLLL.X
      X.BBBBB........X
      X.BBBBB.LLLLL..X
      X.BBBBB........X
      X.......LLLLLL.X
      X..............X
      X.AAAA.........X
      X..............X
      XXXXXXXXXXXXXXXX
    `),
    mobile: art(`
      ..XXXXXXXXXX..
      .X..........X.
      .X.SSSSSSSS.X.
      .X.SAAAAAAS.X.
      .X.SSSSSSSS.X.
      .X.SLLLLLLS.X.
      .X.SSSSSSSS.X.
      .X.SLLLLSSS.X.
      .X.SSSSSSSS.X.
      .X.SGGGGGGS.X.
      .X.SSSSSSSS.X.
      .X..........X.
      .X....XX....X.
      ..XXXXXXXXXX..
    `),
    ai: art(`
      ......A.........
      ......A.........
      .....AAA....W...
      .....AAA...WWW..
      ....AAAAA...W...
      ..AAAAAAAAA.....
      AAAAAAAAAAAAA...
      ..AAAAAAAAA.....
      ....AAAAA.......
      .....AAA.....G..
      .....AAA....GGG.
      ......A....GGGGG
      ......A.....GGG.
      .............G..
    `),
    qa: art(`
      ....XXXXX.......
      ..XX.....XX.....
      .X..R...R..X....
      .X...RRR...X....
      X...RRRRR...X...
      X..RRDRDRR..X...
      X...RRRRR...X...
      X...R.R.R...X...
      .X.........X....
      .X.........X....
      ..XX.....XX.....
      ....XXXXXHH.....
      ..........HHH...
      ...........HHH..
      ............HHH.
      .............HH.
    `)
  };
  var SERVICE_MAP = { X: "px-x", R: "px-red", Y: "px-amber", G: "px-live", B: "px-blue", L: "px-faint", A: "px-acc", S: "px-scr", W: "px-w", D: "px-dred", H: "px-acc" };
  var slots = document.querySelectorAll("[data-px-icon]");
  for (var sj = 0; sj < slots.length; sj++) {
    var rows = SERVICE[slots[sj].getAttribute("data-px-icon")];
    if (rows) slots[sj].appendChild(icon(rows, "px-service", 3, SERVICE_MAP));
  }

  /* ====================================== the big plane, for contact */
  var BIG_PLANE = art(`
    ......................KK
    ...................KKKWK
    ................KKKWWWWK
    .............KKKWWWWWSK.
    ..........KKKWWWWWWWSSK.
    .......KKKWWWWWWWWWSSSK.
    ....KKKWWWWWWWWWWWSSKSK.
    .KKKWWWWWWWWWWWWWSSK.KK.
    ..KKKKKKKKKKKWWWSSK..K..
    .........KSSSKWSSK..KK..
    ..........KSSKSSK...K...
    ...........KSKSK...KK...
    ............KKK....K....
    .............K....KK....
    ..................K.....
  `);
  var bigSlots = document.querySelectorAll("[data-px-bigplane]");
  for (var bj = 0; bj < bigSlots.length; bj++) bigSlots[bj].appendChild(icon(BIG_PLANE, "px-bigplane", 4, { K: "px-line", W: "px-paper", S: "px-paper-shade" }));
})();
