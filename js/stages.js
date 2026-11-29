/* Adrian Kim P. De Guzman — portfolio
   Stages: the level-select layer. Ten stages, one per section, from Start to
   Contact. A board drawn in SVG from a small orthographic projection shows
   them as blocks climbing across a base plate, joined by a dotted trail, and
   a marker hops along the trail to wherever you are. Sections you have seen
   are explored, and stay explored between visits.

   Without this file the page still reads top to bottom, and the pause menu
   and headings carry the same map. */

(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var DEG = Math.PI / 180;
  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var STORE = "kdg-stages";
  var DONE = "kdg-stages-done";

  /* x, y place each block on the board (model units, y runs away from you);
     the trail snakes Start to Contact and every stage stands a little
     taller than the one before it. */
  var STAGES = [
    { id: "top", no: "00", name: "Start", x: 0, y: 0 },
    { id: "about", no: "01", name: "About", x: 1.6, y: 0 },
    { id: "education", no: "02", name: "Education", x: 3.2, y: 0 },
    { id: "skills", no: "03", name: "Skills", x: 3.2, y: 1.6 },
    { id: "internships", no: "04", name: "Internships & trainings", short: "Internships", x: 1.6, y: 1.6 },
    { id: "organizations", no: "05", name: "Leadership & organizations", short: "Organizations", x: 0, y: 1.6 },
    { id: "projects", no: "06", name: "Projects", x: 0, y: 3.2, size: 1.2 },
    { id: "achievements", no: "07", name: "Achievements", x: 1.6, y: 3.2 },
    { id: "certificates", no: "08", name: "Certificates", x: 3.2, y: 3.2 },
    { id: "contact", no: "09", name: "Contact", x: 3.2, y: 4.8 }
  ];
  var N = STAGES.length;
  for (var si = 0; si < N; si++) {
    var st = STAGES[si];
    st.i = si;
    st.half = (st.size || 1) / 2;
    st.h = 0.34 + si * 0.13;
    st.el = document.getElementById(st.id);
  }
  if (!STAGES[0].el) return;

  /* Small things standing on some blocks, in block-local offsets. The stage
     number is printed on the top face, at (nx, ny). */
  var PROPS = {
    top: { nx: -0.22, ny: -0.22, ring: 0.25, rx: 0.12, ry: 0.12 },
    // A small figure: the player
    about: {
      nx: -0.2,
      ny: -0.2,
      boxes: [
        { dx: 0.04, dy: 0.16, hx: 0.032, hy: 0.04, h: 0.13 },
        { dx: 0.15, dy: 0.16, hx: 0.032, hy: 0.04, h: 0.13 },
        { dx: 0.095, dy: 0.16, hx: 0.09, hy: 0.055, z: 0.13, h: 0.15 },
        { dx: 0.095, dy: 0.16, hx: 0.06, hy: 0.06, z: 0.28, h: 0.11 }
      ],
      lift: 0.3
    },
    // A mortarboard
    education: {
      nx: -0.22,
      ny: -0.22,
      boxes: [
        { dx: 0.1, dy: 0.14, hx: 0.1, hy: 0.1, h: 0.11 },
        { dx: 0.1, dy: 0.14, hx: 0.21, hy: 0.21, z: 0.11, h: 0.028 },
        { dx: 0.1, dy: 0.14, hx: 0.03, hy: 0.03, z: 0.138, h: 0.02 }
      ],
      lift: 0.14
    },
    skills: {
      nx: -0.17,
      ny: -0.17,
      boxes: [
        { dx: 0.17, dy: 0.17, hx: 0.12, hy: 0.12, h: 0.22 },
        { dx: 0.2, dy: -0.12, hx: 0.1, hy: 0.1, h: 0.15 },
        { dx: -0.1, dy: 0.2, hx: 0.09, hy: 0.09, h: 0.12 }
      ],
      lift: 0.08
    },
    // A briefcase
    internships: {
      nx: -0.2,
      ny: -0.24,
      boxes: [
        { dx: 0.12, dy: 0.16, hx: 0.2, hy: 0.075, h: 0.2 },
        { dx: 0.12, dy: 0.16, hx: 0.07, hy: 0.022, z: 0.2, h: 0.05 }
      ],
      lift: 0.2
    },
    // A gate: two posts and a beam
    organizations: {
      nx: -0.2,
      ny: -0.24,
      boxes: [
        { dx: -0.04, dy: 0.2, hx: 0.04, hy: 0.04, h: 0.32 },
        { dx: 0.28, dy: 0.2, hx: 0.04, hy: 0.04, h: 0.32 },
        { dx: 0.12, dy: 0.2, hx: 0.22, hy: 0.055, z: 0.32, h: 0.06 }
      ],
      lift: 0.32
    },
    projects: {
      nx: -0.28,
      ny: -0.28,
      boxes: [0, 1, 2, 3, 4].map(function (k) {
        return { dx: 0.14 + k * 0.022, dy: 0.12 - k * 0.018, hx: 0.25, hy: 0.19, z: k * 0.075, h: 0.045 };
      }),
      lift: 0.12
    },
    achievements: {
      nx: -0.2,
      ny: -0.24,
      boxes: [
        { dx: -0.16, dy: 0.18, hx: 0.1, hy: 0.11, h: 0.18 },
        { dx: 0.06, dy: 0.18, hx: 0.1, hy: 0.11, h: 0.3 },
        { dx: 0.28, dy: 0.18, hx: 0.1, hy: 0.11, h: 0.12 }
      ],
      lift: 0.16
    },
    certificates: {
      nx: -0.12,
      ny: -0.2,
      boxes: [{ dx: 0.06, dy: 0.26, hx: 0.27, hy: 0.035, h: 0.36 }],
      lift: 0.1
    },
    contact: { nx: -0.18, ny: -0.18, flag: { dx: 0.2, dy: 0.2, h: 0.92 }, lift: 0.42 }
  };

  // Board extents, in model units
  var CX = 1.6;
  var CY = 2.4;
  var PLATE = { x: 1.6, y: 2.4, hx: 2.55, hy: 3.35, z0: -0.18, z1: 0 };
  var SPAN_W = 8.5; // fits the plate at any turn of the board
  var SPAN_UP = 4.15; // highest point above the board centre (the marker over the flag), at default pitch
  var SPAN_DOWN = 2.6;

  var view = { yaw: 38 * DEG, pitch: 35 * DEG, vyaw: 0 };
  var HOME = { yaw: 38 * DEG, pitch: 35 * DEG };

  var reduce = reduceMQ.matches;
  if (typeof reduceMQ.addEventListener === "function") {
    reduceMQ.addEventListener("change", function (e) {
      reduce = e.matches;
    });
  }

  function f1(n) {
    return Math.round(n * 10) / 10;
  }
  function clamp(n, a, b) {
    return n < a ? a : n > b ? b : n;
  }
  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }
  function svgEl(tag, cls, parent) {
    var n = document.createElementNS(NS, tag);
    if (cls) n.setAttribute("class", cls);
    if (parent) parent.appendChild(n);
    return n;
  }
  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  /* ---------------------------------------------------------- projection */
  // Turn the board by yaw about its centre, then look down at it from
  // pitch. d is depth: larger is further from you.
  function frame(board) {
    var c = Math.cos(view.yaw);
    var sn = Math.sin(view.yaw);
    var sp = Math.sin(view.pitch);
    var cp = Math.cos(view.pitch);
    var s = Math.min(board.w / SPAN_W, board.h / (SPAN_UP + SPAN_DOWN));
    return {
      c: c,
      sn: sn,
      sp: sp,
      cp: cp,
      s: s,
      ox: board.w / 2,
      oy: board.h / 2 + ((SPAN_UP - SPAN_DOWN) / 2) * s
    };
  }
  function P(f, X, Y, Z) {
    var x = X - CX;
    var y = Y - CY;
    var x1 = x * f.c - y * f.sn;
    var y1 = x * f.sn + y * f.c;
    return { x: f.ox + x1 * f.s, y: f.oy - (y1 * f.sp + Z * f.cp) * f.s, d: y1 * f.cp - Z * f.sp };
  }
  function pts(list) {
    var out = "";
    for (var i = 0; i < list.length; i++) out += (i ? " " : "") + f1(list[i].x) + "," + f1(list[i].y);
    return out;
  }

  var SIDES = [
    { n: [0, -1], k: [0, 1, 5, 4] },
    { n: [1, 0], k: [1, 2, 6, 5] },
    { n: [0, 1], k: [2, 3, 7, 6] },
    { n: [-1, 0], k: [3, 0, 4, 7] }
  ];
  // A box's top and the side faces that look at you, with the lit side
  // (facing left) told apart from the shaded one.
  function boxGeo(f, b) {
    var c = [
      [b.x - b.hx, b.y - b.hy],
      [b.x + b.hx, b.y - b.hy],
      [b.x + b.hx, b.y + b.hy],
      [b.x - b.hx, b.y + b.hy]
    ];
    var p = [];
    var i;
    for (i = 0; i < 4; i++) p.push(P(f, c[i][0], c[i][1], b.z0));
    for (i = 0; i < 4; i++) p.push(P(f, c[i][0], c[i][1], b.z1));
    var sides = [];
    for (i = 0; i < 4; i++) {
      var n = SIDES[i].n;
      var ny = n[0] * f.sn + n[1] * f.c;
      if (ny < -1e-4) {
        var nx = n[0] * f.c - n[1] * f.sn;
        var k = SIDES[i].k;
        sides.push({ p: [p[k[0]], p[k[1]], p[k[2]], p[k[3]]], cls: nx < 0 ? "f-l" : "f-r" });
      }
    }
    return { top: [p[4], p[5], p[6], p[7]], sides: sides, d: P(f, b.x, b.y, (b.z0 + b.z1) / 2).d };
  }
  function drawBox(els, geo) {
    els.t.setAttribute("points", pts(geo.top));
    for (var i = 0; i < 2; i++) {
      var face = geo.sides[i];
      var el = i ? els.b : els.a;
      if (face) {
        el.setAttribute("points", pts(face.p));
        el.setAttribute("class", "f-s " + face.cls);
        el.removeAttribute("display");
      } else {
        el.setAttribute("display", "none");
      }
    }
  }
  function boxEls(parent) {
    return { a: svgEl("polygon", "f-s", parent), b: svgEl("polygon", "f-s", parent), t: svgEl("polygon", "f-t", parent) };
  }

  // A matrix that prints text flat on a top face, reading along whichever
  // board axis runs most nearly left to right on screen.
  var AXES = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1]
  ];
  function flatText(f, X, Y, Z) {
    var best = AXES[0];
    var bx = -Infinity;
    for (var i = 0; i < 4; i++) {
      var sx = AXES[i][0] * f.c - AXES[i][1] * f.sn;
      if (sx > bx) {
        bx = sx;
        best = AXES[i];
      }
    }
    var v = [-best[1], best[0]];
    if (-(v[0] * f.sn + v[1] * f.c) * f.sp < 0) v = [-v[0], -v[1]];
    var k = f.s * 0.01;
    var o = P(f, X, Y, Z);
    var a = (best[0] * f.c - best[1] * f.sn) * k;
    var b = -(best[0] * f.sn + best[1] * f.c) * f.sp * k;
    var cc = (v[0] * f.c - v[1] * f.sn) * k;
    var d = -(v[0] * f.sn + v[1] * f.c) * f.sp * k;
    return "matrix(" + [a, b, cc, d, o.x, o.y].map(function (n) {
      return Math.round(n * 1000) / 1000;
    }).join(" ") + ")";
  }

  function inPoly(poly, x, y) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i].x;
      var yi = poly[i].y;
      var xj = poly[j].x;
      var yj = poly[j].y;
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  /* ---------------------------------------------------------------- state */
  var explored = {};
  try {
    var saved = JSON.parse(window.localStorage.getItem(STORE) || "[]");
    for (var e = 0; e < saved.length; e++) explored[saved[e]] = true;
  } catch (err) {}
  explored.top = true;

  var cur = 0; // the stage the page is on
  var sel = 0; // the stage the marker is on, or heading for
  var hover = -1;
  var previewing = false;
  var previewScroll = 0;

  var marker = { at: 0, from: 0, to: 0, target: 0, t: 1, dur: 0.3, hopping: false, sq: 0, drop: 1, spin: 0, bob: 0 };

  function exploredCount() {
    var n = 0;
    for (var i = 0; i < N; i++) if (explored[STAGES[i].id]) n += 1;
    return n;
  }
  function save() {
    var list = [];
    for (var i = 0; i < N; i++) if (explored[STAGES[i].id]) list.push(STAGES[i].id);
    try {
      window.localStorage.setItem(STORE, JSON.stringify(list));
    } catch (err) {}
  }

  /* ---------------------------------------------------------------- board */
  var boards = [];

  function Board(host, mini) {
    this.host = host;
    this.mini = mini;
    this.w = 0;
    this.h = 0;
    this.visible = false;
    this.intro = mini || reduce ? 1 : 0;
    this.introAt = 0;
    host.classList.toggle("board--mini", mini);

    var svg = svgEl("svg", "board__svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    host.insertBefore(svg, host.firstChild);
    this.svg = svg;

    var ground = svgEl("g", null, svg);
    this.plate = boxEls(ground);
    this.plate.a.setAttribute("class", "b-plate-s");
    this.plate.b.setAttribute("class", "b-plate-s");
    this.plate.t.setAttribute("class", "b-plate-t");
    this.grid = [];
    for (var gx = -0.7; gx <= 3.95; gx += 0.465) {
      for (var gy = -0.7; gy <= 5.55; gy += 0.465) {
        this.grid.push({ x: gx, y: gy, el: svgEl("circle", "b-grid", ground) });
      }
    }
    this.trail = [];
    for (var i = 0; i < N - 1; i++) {
      var a = STAGES[i];
      var b = STAGES[i + 1];
      var dx = b.x - a.x;
      var dy = b.y - a.y;
      var len = Math.abs(dx) + Math.abs(dy);
      var from = a.half + 0.08;
      var to = len - b.half - 0.08;
      for (var t = from; t <= to + 1e-6; t += (to - from) / 3) {
        this.trail.push({ seg: i, x: a.x + (dx / len) * t, y: a.y + (dy / len) * t, el: svgEl("circle", "b-trail", ground) });
      }
    }

    this.layer = svgEl("g", null, svg);
    this.units = [];
    for (var u = 0; u < N; u++) this.units.push(this.makeUnit(STAGES[u]));

    var mk = svgEl("g", "mk", svg);
    this.mkShadow = svgEl("path", "mk-shadow", mk);
    this.mkFaces = [];
    for (var m = 0; m < 8; m++) this.mkFaces.push(svgEl("polygon", "mk-f", mk));

    this.tag = host.querySelector("[data-board-tag]");
    this.tagKey = "";

    var self = this;
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        self.measure();
      }).observe(host);
    }
    window.addEventListener("resize", function () {
      self.measure();
    });
    this.measure();
    // The minimap's visibility is set from outside, when the hero board
    // leaves the screen
    if (mini) {
      this.onScreen = false;
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        self.onScreen = entries[0].isIntersecting;
        wake();
      }).observe(host);
    } else {
      this.onScreen = true;
    }
  }

  Board.prototype.makeUnit = function (s) {
    var g = svgEl("g", "u", this.layer);
    var unit = { s: s, g: g, lift: 0, els: boxEls(g), num: null, props: [], flag: null, ring: null, geo: null, depth: 0 };
    var spec = PROPS[s.id] || { nx: -0.18, ny: -0.18 };
    unit.spec = spec;
    if (!this.mini) {
      unit.num = svgEl("text", "f-n", g);
      unit.num.textContent = s.no;
    }
    if (spec.ring) unit.ring = svgEl("path", "pr-ring", g);
    (spec.boxes || []).forEach(function (b) {
      var pg = svgEl("g", "pr", g);
      unit.props.push({ b: b, g: pg, els: boxEls(pg) });
    });
    if (spec.flag) {
      var fg = svgEl("g", "pr", g);
      unit.flag = { line: svgEl("line", "pr-pole", fg), cloth: svgEl("polygon", "pr-flag", fg) };
    }
    return unit;
  };

  Board.prototype.measure = function () {
    var r = this.host.getBoundingClientRect();
    if (r.width === this.w && r.height === this.h) return;
    this.w = r.width;
    this.h = r.height;
    this.svg.setAttribute("viewBox", "0 0 " + f1(this.w) + " " + f1(this.h));
    this.dirty = true;
    wake();
  };

  Board.prototype.active = function () {
    return this.onScreen && this.w > 0 && (!this.mini || this.host.offsetParent !== null);
  };

  // Where a stage's block sits right now: lifted by hover, risen by the intro
  Board.prototype.rise = function (unit) {
    if (this.intro >= 1) return 0;
    var k = clamp((this.intro * 1.6 - unit.s.i * 0.06) / 0.75, 0, 1);
    return -(1 - easeOut(k)) * (unit.s.h + 0.9);
  };

  Board.prototype.render = function (time) {
    var f = frame(this);
    var self = this;
    var i;

    // The plate, its dot grid and the trail
    var pg = boxGeo(f, { x: PLATE.x, y: PLATE.y, hx: PLATE.hx, hy: PLATE.hy, z0: PLATE.z0, z1: PLATE.z1 });
    drawBox(this.plate, pg);
    for (var k = 0; k < 2; k++) {
      var el = k ? this.plate.b : this.plate.a;
      el.setAttribute("class", "b-plate-s");
    }
    var gr = Math.max(0.7, f.s * 0.011);
    for (i = 0; i < this.grid.length; i++) {
      var gp = P(f, this.grid[i].x, this.grid[i].y, 0);
      this.grid[i].el.setAttribute("cx", f1(gp.x));
      this.grid[i].el.setAttribute("cy", f1(gp.y));
      this.grid[i].el.setAttribute("r", f1(gr));
    }
    var tr = Math.max(this.mini ? 0.8 : 1.1, f.s * (this.mini ? 0.02 : 0.019));
    for (i = 0; i < this.trail.length; i++) {
      var td = this.trail[i];
      var tp = P(f, td.x, td.y, 0.002);
      td.el.setAttribute("cx", f1(tp.x));
      td.el.setAttribute("cy", f1(tp.y));
      td.el.setAttribute("r", f1(tr));
      var on = explored[STAGES[td.seg].id] && explored[STAGES[td.seg + 1].id];
      td.el.classList.toggle("is-on", !!on);
    }

    // The blocks, far to near
    for (i = 0; i < N; i++) {
      var unit = this.units[i];
      var s = unit.s;
      var z0 = this.rise(unit) + unit.lift;
      var top = s.h + z0;
      var geo = boxGeo(f, { x: s.x, y: s.y, hx: s.half, hy: s.half, z0: z0, z1: top });
      drawBox(unit.els, geo);
      unit.geo = geo;
      unit.depth = geo.d;
      unit.g.style.opacity = this.intro >= 1 ? "" : String(clamp((this.intro * 1.6 - s.i * 0.06) / 0.3, 0, 1));
      var spec = unit.spec;
      if (unit.num) {
        unit.num.setAttribute("transform", flatText(f, s.x + spec.nx * (s.size || 1), s.y + spec.ny * (s.size || 1), top + 0.001));
      }
      if (unit.ring) {
        var ring = "";
        for (var a = 0; a <= 24; a++) {
          var ang = (a / 24) * Math.PI * 2;
          var rp = P(f, s.x + (spec.rx || 0) + Math.cos(ang) * spec.ring, s.y + (spec.ry || 0) + Math.sin(ang) * spec.ring, top + 0.002);
          ring += (a ? "L" : "M") + f1(rp.x) + " " + f1(rp.y);
        }
        unit.ring.setAttribute("d", ring + "Z");
      }
      // Props, far to near among themselves
      var props = unit.props;
      for (var p = 0; p < props.length; p++) {
        var b = props[p].b;
        var pz = top + (b.z || 0);
        var pgeo = boxGeo(f, { x: s.x + b.dx, y: s.y + b.dy, hx: b.hx, hy: b.hy, z0: pz, z1: pz + b.h });
        drawBox(props[p].els, pgeo);
        props[p].d = pgeo.d;
      }
      if (props.length > 1) {
        var sorted = props.slice().sort(function (m, n) {
          return n.d - m.d;
        });
        var was = unit.lastOrder || [];
        var changed = false;
        for (var q = 0; q < sorted.length; q++) if (sorted[q] !== was[q]) changed = true;
        if (changed) {
          for (var r2 = 0; r2 < sorted.length; r2++) unit.g.appendChild(sorted[r2].g);
          unit.lastOrder = sorted;
        }
      }
      if (unit.flag) {
        var fl = spec.flag;
        var base = P(f, s.x + fl.dx, s.y + fl.dy, top);
        var tip = P(f, s.x + fl.dx, s.y + fl.dy, top + fl.h);
        unit.flag.line.setAttribute("x1", f1(base.x));
        unit.flag.line.setAttribute("y1", f1(base.y));
        unit.flag.line.setAttribute("x2", f1(tip.x));
        unit.flag.line.setAttribute("y2", f1(tip.y));
        var wave = reduce ? 0 : Math.sin(time * 0.004) * 0.06;
        var c1 = P(f, s.x + fl.dx - 0.42, s.y + fl.dy + wave, top + fl.h - 0.13);
        var c2 = P(f, s.x + fl.dx, s.y + fl.dy, top + fl.h - 0.27);
        unit.flag.cloth.setAttribute("points", pts([tip, c1, c2]));
      }
      unit.g.classList.toggle("is-ghost", !explored[s.id]);
      unit.g.classList.toggle("is-sel", i === sel);
      unit.g.classList.toggle("is-hover", !this.mini && i === hover && i !== sel);
    }
    var order = this.units.slice().sort(function (m, n) {
      return n.depth - m.depth;
    });
    var same = this.order && this.order.length === order.length;
    if (same) for (i = 0; i < order.length; i++) if (order[i] !== this.order[i]) same = false;
    if (!same) {
      for (i = 0; i < order.length; i++) this.layer.appendChild(order[i].g);
      this.order = order;
    }
    this.renderMarker(f, time);
    this.dirty = false;
  };

  // The marker: a spinning octahedron over the selected block, its shadow
  // on the block's top. Between blocks it hops in an arc.
  Board.prototype.renderMarker = function (f) {
    var a = STAGES[marker.from];
    var b = STAGES[marker.to];
    var t = marker.hopping ? easeInOut(clamp(marker.t, 0, 1)) : 1;
    var mx;
    var my;
    var ground;
    var floatH;
    if (!marker.hopping) {
      a = b = STAGES[marker.at];
    }
    var ua = this.units[a.i];
    var ub = this.units[b.i];
    var topA = a.h + this.rise(ua) + ua.lift;
    var topB = b.h + this.rise(ub) + ub.lift;
    // It hovers a little behind the block's centre, clear of the number
    var oa = a.id === "top" ? 0.12 : 0.1;
    var ob = b.id === "top" ? 0.12 : 0.1;
    mx = a.x + oa + (b.x + ob - a.x - oa) * t;
    my = a.y + oa + (b.y + ob - a.y - oa) * t;
    ground = topA + (topB - topA) * t;
    var liftA = (PROPS[a.id] && PROPS[a.id].lift) || 0;
    var liftB = (PROPS[b.id] && PROPS[b.id].lift) || 0;
    floatH = 0.7 + liftA + (liftB - liftA) * t;
    var arc = marker.hopping ? 4 * t * (1 - t) * (0.5 + Math.abs(topB - topA) * 0.6) : 0;
    var bob = reduce ? 0 : Math.sin(marker.bob) * 0.05;
    var drop = marker.drop * marker.drop * 2.2;
    var mz = ground + floatH + arc + bob + drop;

    var sq = marker.sq;
    var r = 0.23 * (1 + 0.22 * sq);
    var hh = 0.33 * (1 - 0.32 * sq);

    // Shadow on whatever it is over
    var sr = 0.2 * (1 - clamp((mz - ground - 0.5) * 0.35, 0, 0.6));
    var d = "";
    for (var k = 0; k <= 16; k++) {
      var ang = (k / 16) * Math.PI * 2;
      var sp = P(f, mx + Math.cos(ang) * sr, my + Math.sin(ang) * sr, ground + 0.004);
      d += (k ? "L" : "M") + f1(sp.x) + " " + f1(sp.y);
    }
    this.mkShadow.setAttribute("d", d + "Z");
    this.mkShadow.style.opacity = marker.drop > 0.98 ? "0" : String(clamp(1.2 - (mz - ground - 0.55) * 0.5, 0.25, 1));

    var spin = marker.spin;
    var T = [mx, my, mz + hh];
    var B = [mx, my, mz - hh];
    var ring = [];
    for (var q = 0; q < 4; q++) {
      var ang2 = spin + (q * Math.PI) / 2;
      ring.push([mx + Math.cos(ang2) * r, my + Math.sin(ang2) * r, mz]);
    }
    var faces = [];
    for (q = 0; q < 4; q++) {
      faces.push([T, ring[q], ring[(q + 1) % 4]]);
      faces.push([B, ring[(q + 1) % 4], ring[q]]);
    }
    var L = [-0.42, -0.55, 0.72];
    for (var i = 0; i < 8; i++) {
      var fc = faces[i];
      var u = [fc[1][0] - fc[0][0], fc[1][1] - fc[0][1], fc[1][2] - fc[0][2]];
      var v = [fc[2][0] - fc[0][0], fc[2][1] - fc[0][1], fc[2][2] - fc[0][2]];
      var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      var nl = Math.hypot(n[0], n[1], n[2]) || 1;
      var n1 = [(n[0] * f.c - n[1] * f.sn) / nl, (n[0] * f.sn + n[1] * f.c) / nl, n[2] / nl];
      var facing = -n1[1] * f.cp + n1[2] * f.sp;
      var el = this.mkFaces[i];
      if (facing <= 0) {
        el.setAttribute("display", "none");
        continue;
      }
      el.removeAttribute("display");
      var light = n1[0] * L[0] + n1[1] * L[1] + n1[2] * L[2];
      var level = light > 0.45 ? 0 : light > 0.1 ? 1 : light > -0.25 ? 2 : 3;
      el.setAttribute("class", "mk-f m" + level);
      el.setAttribute("points", pts([P(f, fc[0][0], fc[0][1], fc[0][2]), P(f, fc[1][0], fc[1][1], fc[1][2]), P(f, fc[2][0], fc[2][1], fc[2][2])]));
    }
    this.mkTop = P(f, mx, my, mz + hh + 0.12);

    // The label: the hovered stage, or the one the marker is on
    if (this.tag) {
      var showing = hover >= 0 ? hover : sel;
      var spot;
      if (hover >= 0) {
        var hs = STAGES[hover];
        var hu = this.units[hover];
        spot = P(f, hs.x, hs.y, hs.h + hu.lift + this.rise(hu) + 0.62 + ((PROPS[hs.id] && PROPS[hs.id].lift) || 0));
      } else {
        spot = this.mkTop;
      }
      var key = showing + "";
      if (key !== this.tagKey) {
        this.tag.innerHTML = "";
        var no = document.createElement("span");
        no.className = "board__tag-no";
        no.textContent = STAGES[showing].no;
        this.tag.appendChild(no);
        this.tag.appendChild(document.createTextNode(STAGES[showing].name));
        this.tagKey = key;
      }
      this.tag.style.transform = "translate(" + f1(spot.x) + "px," + f1(spot.y) + "px) translate(-50%, calc(-100% - 10px))";
      this.tag.classList.toggle("is-on", this.intro >= 1 && marker.drop < 0.05);
    }
  };

  // Which block is under a point, nearest first
  Board.prototype.hit = function (x, y) {
    var order = (this.order || this.units).slice().reverse();
    for (var i = 0; i < order.length; i++) {
      var g = order[i].geo;
      if (!g) continue;
      if (inPoly(g.top, x, y)) return order[i].s.i;
      for (var k = 0; k < g.sides.length; k++) if (inPoly(g.sides[k].p, x, y)) return order[i].s.i;
    }
    return -1;
  };

  /* ---------------------------------------------------------- the loop */
  var running = false;
  var last = 0;
  var idleUntil = 0;

  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    window.requestAnimationFrame(tick);
  }

  function tick(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    var any = false;
    var moving = false;

    for (var b = 0; b < boards.length; b++) {
      var board = boards[b];
      if (!board.active()) continue;
      any = true;
      if (board.intro < 1) {
        if (!board.introAt) board.introAt = now;
        board.intro = clamp((now - board.introAt) / 1500, 0, 1);
        board.dirty = true;
        moving = true;
      }
    }

    // The marker drops in once the hero board has built itself
    var hero = boards[0];
    if (marker.drop > 0 && hero && (hero.intro >= 0.85 || reduce || !hero.active())) {
      marker.drop = reduce ? 0 : Math.max(0, marker.drop - dt * 2.6);
      if (marker.drop === 0) marker.sq = 1;
      moving = true;
    }

    if (marker.hopping) {
      marker.t += dt / marker.dur;
      if (marker.t >= 1) {
        marker.at = marker.to;
        marker.hopping = false;
        marker.sq = 1;
        nextHop();
      }
      moving = true;
    }
    if (marker.sq > 0) {
      marker.sq = Math.max(0, marker.sq - dt * 5.5);
      moving = true;
    }
    if (!reduce) {
      marker.spin += dt * 1.1;
      marker.bob += dt * 2.2;
    }

    if (Math.abs(view.vyaw) > 0.005) {
      view.yaw += view.vyaw * dt;
      view.vyaw *= Math.pow(0.03, dt);
      markDirty();
      moving = true;
    } else {
      view.vyaw = 0;
    }

    // Hover lift, eased
    for (var bi = 0; bi < boards.length; bi++) {
      var bd = boards[bi];
      for (var u = 0; u < N; u++) {
        var unit = bd.units[u];
        var want = !bd.mini && u === hover ? 0.14 : 0;
        if (Math.abs(unit.lift - want) > 0.001) {
          unit.lift += (want - unit.lift) * Math.min(1, dt * 14);
          bd.dirty = true;
          moving = true;
        } else {
          unit.lift = want;
        }
      }
    }

    for (var r = 0; r < boards.length; r++) {
      if (!boards[r].active()) continue;
      // The flag waves and the marker spins, so a visible board draws
      // every frame unless motion is reduced
      if (boards[r].dirty || !reduce || moving) boards[r].render(now);
    }

    if ((any && !reduce) || moving || now < idleUntil) {
      window.requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  function markDirty() {
    for (var i = 0; i < boards.length; i++) boards[i].dirty = true;
    idleUntil = performance.now() + 120;
    wake();
  }

  /* ----------------------------------------------------------- moving on */
  function nextHop() {
    if (marker.at === marker.target) {
      marker.hopping = false;
      return;
    }
    var step = marker.target > marker.at ? 1 : -1;
    var left = Math.abs(marker.target - marker.at);
    marker.from = marker.at;
    marker.to = marker.at + step;
    marker.t = 0;
    marker.dur = left > 4 ? 0.13 : left > 1 ? 0.19 : 0.34;
    marker.hopping = true;
    wake();
  }
  function aim(i) {
    marker.target = i;
    if (reduce) {
      marker.at = marker.from = marker.to = i;
      marker.hopping = false;
      markDirty();
      return;
    }
    if (!marker.hopping) nextHop();
  }

  var live = document.querySelector("[data-board-live]");
  function select(i, announce) {
    i = clamp(i, 0, N - 1);
    sel = i;
    aim(i);
    markDirty();
    if (announce && live) {
      live.textContent = "Stage " + STAGES[i].no + ", " + STAGES[i].name + ". Press Enter to go there.";
    }
  }
  function preview(i) {
    previewing = true;
    previewScroll = window.scrollY;
    select(i, true);
  }
  function go(i) {
    i = clamp(i, 0, N - 1);
    previewing = false;
    select(i, false);
    var target = STAGES[i].el;
    if (!target) return;
    if (i === 0) window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  /* -------------------------------------------------------------- explore */
  var tiles = {};
  var tileEls = document.querySelectorAll("[data-tile]");
  for (var te = 0; te < tileEls.length; te++) tiles[tileEls[te].getAttribute("data-tile")] = tileEls[te];
  var brandTile = document.querySelector(".brand__tile");
  if (brandTile) brandTile.classList.add("is-explored");

  function explore(i, quiet) {
    var s = STAGES[i];
    if (explored[s.id]) return false;
    explored[s.id] = true;
    save();
    var tile = tiles[s.id];
    if (tile && !quiet && !reduce) {
      tile.classList.add("is-popping");
      window.setTimeout(function () {
        tile.classList.remove("is-popping");
      }, 800);
    }
    hud();
    markDirty();
    checkDone(false);
    return true;
  }

  /* --------------------------------------------------------------- the HUD */
  var pipsHost = document.querySelector("[data-pips]");
  var pips = [];
  if (pipsHost) {
    for (var pi = 0; pi < N; pi++) {
      var pip = document.createElement("span");
      pip.className = "pip";
      pipsHost.appendChild(pip);
      pips.push(pip);
    }
  }
  var countEl = document.querySelector("[data-meter-count]");
  var meterLabel = document.querySelector("[data-meter-label]");
  var nowNo = document.querySelector("[data-stage-no]");
  var nowName = document.querySelector("[data-stage-name]");
  var topbar = document.querySelector(".topbar");
  var brand = document.querySelector(".brand");
  var brandStage = document.querySelector(".brand__stage");
  var brandNo = document.querySelector("[data-brand-no]");
  var brandName = document.querySelector("[data-brand-name]");
  var miniNo = document.querySelector("[data-mini-no]");
  var miniName = document.querySelector("[data-mini-name]");
  var steps = document.querySelectorAll("[data-stage-step]");
  var menuLinks = document.querySelectorAll("[data-stage-link]");

  // Replays the level-card entrance on a readout
  function flash(el) {
    if (!el || reduce) return;
    el.classList.remove("is-new");
    void el.offsetWidth;
    el.classList.add("is-new");
  }

  function hud() {
    var count = exploredCount();
    for (var i = 0; i < pips.length; i++) {
      pips[i].classList.toggle("is-explored", !!explored[STAGES[i].id]);
      pips[i].classList.toggle("is-current", i === cur);
    }
    if (countEl) countEl.textContent = pad2(count) + "/" + N;
    if (meterLabel) meterLabel.textContent = "Explored " + count + " of " + N + " stages";
    var s = STAGES[cur];
    if (nowNo && nowNo.textContent !== s.no) {
      nowNo.textContent = s.no;
      flash(nowNo.parentNode);
    }
    if (nowName) nowName.textContent = s.name;
    if (brandNo && brandNo.textContent !== s.no) {
      brandNo.textContent = s.no;
      if (heroAway) flash(brandStage);
    }
    // The phone header is narrow, so it takes the short name where there is one
    if (brandName) brandName.textContent = s.short || s.name;
    if (miniNo) miniNo.textContent = s.no;
    if (miniName) miniName.textContent = s.name;
    for (var k = 0; k < steps.length; k++) {
      var dir = parseInt(steps[k].getAttribute("data-stage-step"), 10);
      steps[k].disabled = cur + dir < 0 || cur + dir > N - 1;
    }
    for (var m = 0; m < menuLinks.length; m++) {
      var id = menuLinks[m].getAttribute("data-stage-link");
      if (id === s.id) menuLinks[m].setAttribute("aria-current", "location");
      else menuLinks[m].removeAttribute("aria-current");
      menuLinks[m].classList.toggle("is-explored", !!explored[id]);
    }
    for (var t = 0; t < N; t++) {
      var tile = tiles[STAGES[t].id];
      if (tile) tile.classList.toggle("is-explored", !!explored[STAGES[t].id]);
    }
  }

  for (var sk = 0; sk < steps.length; sk++) {
    steps[sk].addEventListener("click", function () {
      go(cur + parseInt(this.getAttribute("data-stage-step"), 10));
    });
  }

  /* ------------------------------------------------------- where you are */
  function setCurrent(i) {
    if (i === cur && explored[STAGES[i].id]) return;
    var moved = i !== cur;
    cur = i;
    explore(i);
    if (!previewing) select(i, false);
    hud();
    if (moved && typeof showMini === "function") showMini();
  }

  var spyTicking = false;
  function spy() {
    spyTicking = false;
    var doc = document.documentElement;
    var atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
    var line = window.scrollY + Math.min(window.innerHeight * 0.32, 240);
    var found = 0;
    if (atBottom) {
      found = N - 1;
    } else {
      for (var i = 0; i < N; i++) {
        var el = STAGES[i].el;
        if (el && el.getBoundingClientRect().top + window.scrollY <= line) found = i;
      }
    }
    if (previewing && Math.abs(window.scrollY - previewScroll) > 60) {
      previewing = false;
      select(found, false);
    }
    setCurrent(found);
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!spyTicking) {
        spyTicking = true;
        window.requestAnimationFrame(spy);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", spy);
  window.addEventListener("load", spy);

  /* --------------------------------------------------- the boards on page */
  var heroHost = document.querySelector('[data-board="hero"]');
  var miniHost = document.querySelector('[data-board="mini"]');
  var hero = heroHost ? new Board(heroHost, false) : null;
  if (hero) boards.push(hero);
  var mini = miniHost ? new Board(miniHost, true) : null;
  if (mini) boards.push(mini);
  if (!hero) marker.drop = 0;

  // The minimap: once the big board has scrolled away, it slides in for a
  // moment whenever you reach a new stage, so you see the marker hop, then
  // tucks itself away again (it stays while the pointer is on it).
  var minimap = document.querySelector(".minimap");
  var heroAway = false;
  var miniTimer = 0;
  var miniHover = false;
  function hideMini() {
    window.clearTimeout(miniTimer);
    if (!minimap) return;
    if (heroAway && (miniHover || minimap.contains(document.activeElement))) {
      miniTimer = window.setTimeout(hideMini, 1200);
      return;
    }
    minimap.classList.remove("is-on");
    if (mini) mini.onScreen = false;
  }
  function showMini(ms) {
    if (!minimap || !heroAway) return;
    minimap.classList.add("is-on");
    if (mini) {
      mini.onScreen = true;
      mini.measure();
      mini.dirty = true;
    }
    wake();
    window.clearTimeout(miniTimer);
    miniTimer = window.setTimeout(hideMini, ms || 3000);
  }
  if (minimap) {
    minimap.addEventListener("pointerenter", function () {
      miniHover = true;
    });
    minimap.addEventListener("pointerleave", function () {
      miniHover = false;
      window.clearTimeout(miniTimer);
      miniTimer = window.setTimeout(hideMini, 1200);
    });
  }
  // The same moment also swaps the phone header from the name to the stage
  if (heroHost && "IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        var away = !entries[0].isIntersecting;
        if (away === heroAway) return;
        heroAway = away;
        if (topbar) topbar.classList.toggle("is-away", heroAway);
        flash(brand);
        if (!heroAway) hideMini();
      },
      { threshold: 0, rootMargin: "-20% 0px 0px 0px" }
    ).observe(heroHost);
  }

  /* ---------------------------------------------------- playing the board */
  if (hero) {
    var el = heroHost;
    var drag = null;
    var local = function (e) {
      var r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    var setHover = function (i) {
      if (i === hover) return;
      hover = i;
      el.classList.toggle("is-pointing", i >= 0);
      markDirty();
    };

    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: performance.now(), v: 0, moved: false, yaw: view.yaw, pitch: view.pitch, type: e.pointerType };
      view.vyaw = 0;
    });
    el.addEventListener("pointermove", function (e) {
      if (drag && e.pointerId === drag.id) {
        var dx = e.clientX - drag.x0;
        var dy = e.clientY - drag.y0;
        if (!drag.moved) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          // On touch, a mostly vertical move is the page scrolling
          if (drag.type !== "mouse" && Math.abs(dy) > Math.abs(dx)) {
            drag = null;
            return;
          }
          drag.moved = true;
          el.classList.add("is-dragging");
          try {
            el.setPointerCapture(e.pointerId);
          } catch (err) {}
          setHover(-1);
        }
        var now = performance.now();
        drag.v = (e.clientX - drag.x) / Math.max(1, now - drag.t);
        drag.x = e.clientX;
        drag.t = now;
        view.yaw = drag.yaw + dx * 0.0085;
        if (drag.type === "mouse") view.pitch = clamp(drag.pitch + dy * 0.004, 18 * DEG, 64 * DEG);
        markDirty();
        return;
      }
      if (e.pointerType === "mouse" && hero.intro >= 1) {
        var p = local(e);
        setHover(hero.hit(p.x, p.y));
      }
    });
    el.addEventListener("pointerup", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag;
      drag = null;
      el.classList.remove("is-dragging");
      if (d.moved) {
        if (!reduce) view.vyaw = d.v * 8.5;
        wake();
        return;
      }
      var p = local(e);
      var i = hero.hit(p.x, p.y);
      if (i >= 0) go(i);
    });
    el.addEventListener("pointercancel", function () {
      drag = null;
      el.classList.remove("is-dragging");
    });
    el.addEventListener("pointerleave", function () {
      if (!drag) setHover(-1);
    });
    el.addEventListener("dblclick", function (e) {
      e.preventDefault();
      view.yaw = HOME.yaw;
      view.pitch = HOME.pitch;
      view.vyaw = 0;
      markDirty();
    });
    el.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowRight" || k === "ArrowUp") {
        e.preventDefault();
        preview(sel + 1);
      } else if (k === "ArrowLeft" || k === "ArrowDown") {
        e.preventDefault();
        preview(sel - 1);
      } else if (k === "Home") {
        e.preventDefault();
        preview(0);
      } else if (k === "End") {
        e.preventDefault();
        preview(N - 1);
      } else if (k === "Enter" || k === " ") {
        e.preventDefault();
        go(sel);
      }
    });
    el.addEventListener("blur", function () {
      if (previewing) {
        previewing = false;
        select(cur, false);
      }
    });
  }

  /* ------------------------------------------------------------ all clear */
  var toast = document.querySelector("[data-toast]");
  var toastTitle = document.querySelector("[data-toast-title]");
  var toastText = document.querySelector("[data-toast-text]");
  var toastTimer = 0;

  function showToast(title, text) {
    if (!toast) return;
    if (title && toastTitle) toastTitle.textContent = title;
    if (text && toastText) toastText.textContent = text;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(hideToast, 14000);
  }
  function hideToast() {
    if (toast) toast.hidden = true;
  }
  var toastClose = document.querySelector("[data-toast-close]");
  if (toastClose) toastClose.addEventListener("click", hideToast);

  function checkDone(cheat) {
    if (exploredCount() < N) return;
    var seen = false;
    try {
      seen = window.localStorage.getItem(DONE) === "1";
    } catch (err) {}
    if (seen && !cheat) return;
    try {
      window.localStorage.setItem(DONE, "1");
    } catch (err) {}
    window.setTimeout(function () {
      if (cheat) showToast("Cheat code accepted", "All ten stages explored. No lives were lost.");
      else showToast("All ten stages explored", "Thanks for exploring. If something caught your eye, Kim is one email away.");
    }, cheat ? 900 : 700);
  }

  // Up, up, down, down, left, right, left, right, B, A
  var CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var codeAt = 0;
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    codeAt = k === CODE[codeAt] ? codeAt + 1 : k === CODE[0] ? 1 : 0;
    if (codeAt === CODE.length) {
      codeAt = 0;
      var missing = [];
      for (var i = 0; i < N; i++) if (!explored[STAGES[i].id]) missing.push(i);
      missing.forEach(function (n, j) {
        window.setTimeout(function () {
          explore(n, true);
        }, reduce ? 0 : j * 90);
      });
      window.setTimeout(function () {
        checkDone(true);
      }, reduce ? 0 : missing.length * 90);
    }
  });

  var reset = document.querySelector("[data-stage-reset]");
  if (reset) {
    reset.addEventListener("click", function () {
      explored = {};
      explored.top = true;
      explored[STAGES[cur].id] = true;
      save();
      try {
        window.localStorage.removeItem(DONE);
      } catch (err) {}
      hideToast();
      hud();
      markDirty();
    });
  }

  /* ---------------------------------------------------------------- start */
  spy();
  sel = cur;
  marker.at = marker.from = marker.to = marker.target = cur;
  if (reduce) marker.drop = 0;
  hud();
  markDirty();
})();
