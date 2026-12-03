/* Graph engine shared by the architecture, state-machine and ERD views.
   Layout: layered (longest path, barycentre ordering) then force relaxation with rectangle
   collision, cluster pull and group-box separation, so subgraphs do not overlap.
   Rendering: SVG with zoom/pan (ctrl or cmd + wheel, or buttons), drag, hover and keyboard focus. */
(function () {
  "use strict";
  const KIND = { ours: "ours", svc: "ours", comp: "ours", auth: "authority", ext: "external", store: "store", bus: "bus", person: "person", "": "ours" };
  const kindOf = (cls) => KIND[cls] || "ours";
  const TAGS = { authority: "Authority", external: "External" };

  // ------------------------------------------------------------ sizing
  function sizeNodes(nodes, o) {
    o = Object.assign({ maxChars: 24, charW: 6.4, minW: 104, maxW: 200, padX: 34, padY: 22, lineH: 15 }, o);
    nodes.forEach((n) => {
      n.kind = n.kind || kindOf(n.cls);
      n.lines = o.fixedLines ? [n.label] : wrapText(n.label, o.maxChars);
      const longest = Math.max(...n.lines.map((l) => l.length));
      n.w = n.fixedW || clamp(longest * o.charW + o.padX, o.minW, o.maxW);
      n.h = n.fixedH || o.padY + n.lines.length * o.lineH + (TAGS[n.kind] ? 9 : 0) + (n.shape === "cyl" ? 8 : 0);
      if (n.shape === "hex") n.w += 18;
    });
  }

  // ------------------------------------------------------------ groups
  function groupInfo(groups, nodes) {
    const parent = new Map(groups.map((g) => [g.id, g.parent]));
    const children = new Map(groups.map((g) => [g.id, []]));
    groups.forEach((g) => g.parent && children.get(g.parent).push(g.id));
    const mem = new Map(groups.map((g) => [g.id, []]));
    nodes.forEach((n) => { let g = n.group; while (g) { mem.get(g).push(n); g = parent.get(g); } });
    const height = (id) => { const c = children.get(id); return c.length ? 1 + Math.max(...c.map(height)) : 0; };
    const depth = (id) => { let d = 0, g = parent.get(id); while (g) { d++; g = parent.get(g); } return d; };
    return { parent, children, mem, height, depth };
  }
  function groupBoxes(groups, nodes) {
    if (!groups.length) return [];
    const info = groupInfo(groups, nodes);
    return groups.map((g) => {
      const m = info.mem.get(g.id);
      if (!m.length) return null;
      const pad = 18 + 16 * info.height(g.id);
      const x0 = Math.min(...m.map((n) => n.x - n.w / 2)) - pad, x1 = Math.max(...m.map((n) => n.x + n.w / 2)) + pad;
      const y0 = Math.min(...m.map((n) => n.y - n.h / 2)) - pad - 20, y1 = Math.max(...m.map((n) => n.y + n.h / 2)) + pad;
      return { id: g.id, label: g.label, x: x0, y: y0, w: x1 - x0, h: y1 - y0, depth: info.depth(g.id) };
    }).filter(Boolean).sort((a, b) => a.depth - b.depth);
  }

  // ------------------------------------------------------------ layout
  function rectSeparate(nodes, pad) {
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const ox = (a.w + b.w) / 2 + pad - Math.abs(dx), oy = (a.h + b.h) / 2 + pad - Math.abs(dy);
      if (ox > 0 && oy > 0) {
        if (ox < oy) { const s = (dx >= 0 ? 1 : -1) * ox / 2; a.x -= s; b.x += s; }
        else { const s = (dy >= 0 ? 1 : -1) * oy / 2; a.y -= s; b.y += s; }
      }
    }
  }
  function separateGroups(groups, nodes, info) {
    if (!groups.length) return;
    const boxes = new Map(groupBoxes(groups, nodes).map((b) => [b.id, b]));
    const ids = [...boxes.keys()];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const A = boxes.get(ids[i]), B = boxes.get(ids[j]);
      if (info.parent.get(A.id) !== info.parent.get(B.id)) continue;
      const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x) + 10;
      const oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y) + 10;
      if (ox > 0 && oy > 0) {
        const horizontal = ox < oy;
        const sgn = horizontal ? Math.sign((B.x + B.w / 2) - (A.x + A.w / 2)) || 1 : Math.sign((B.y + B.h / 2) - (A.y + A.h / 2)) || 1;
        const amt = (horizontal ? ox : oy) / 2;
        info.mem.get(A.id).forEach((n) => { if (horizontal) n.x -= sgn * amt; else n.y -= sgn * amt; });
        info.mem.get(B.id).forEach((n) => { if (horizontal) n.x += sgn * amt; else n.y += sgn * amt; });
      }
    }
    // non-members are pushed out of foreign group boxes
    groups.forEach((g) => {
      const b = boxes.get(g.id); if (!b) return;
      const inside = new Set(info.mem.get(g.id));
      nodes.forEach((n) => {
        if (inside.has(n)) return;
        const ox = Math.min(n.x + n.w / 2, b.x + b.w) - Math.max(n.x - n.w / 2, b.x);
        const oy = Math.min(n.y + n.h / 2, b.y + b.h) - Math.max(n.y - n.h / 2, b.y);
        if (ox > 0 && oy > 0) {
          const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
          if (ox < oy) n.x += (n.x >= cx ? 1 : -1) * (ox + 6); else n.y += (n.y >= cy ? 1 : -1) * (oy + 6);
        }
      });
    });
  }
  function layout(nodes, edges, groups, opt) {
    opt = opt || {};
    const dir = opt.direction === "LR" || opt.direction === "RL" ? "LR" : "TB";
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const gIndex = new Map(groups.map((g, i) => [g.id, i]));
    const es = [], seen = new Set();
    edges.forEach((e) => {
      const k = e.from + ">" + e.to;
      if (e.from === e.to || !byId.has(e.from) || !byId.has(e.to) || seen.has(k)) return;
      seen.add(k); es.push(e);
    });
    const adj = new Map(nodes.map((n) => [n.id, []]));
    es.forEach((e) => adj.get(e.from).push(e.to));
    const state = new Map(), back = new Set();
    (function walk() {
      const dfs = (u) => { state.set(u, 1); adj.get(u).forEach((v) => { if (state.get(v) === 1) back.add(u + ">" + v); else if (!state.get(v)) dfs(v); }); state.set(u, 2); };
      nodes.forEach((n) => { if (!state.get(n.id)) dfs(n.id); });
    })();
    const out = new Map(nodes.map((n) => [n.id, []])), inn = new Map(nodes.map((n) => [n.id, []]));
    es.forEach((e) => { if (!back.has(e.from + ">" + e.to)) { out.get(e.from).push(e.to); inn.get(e.to).push(e.from); } });
    const indeg = new Map(nodes.map((n) => [n.id, inn.get(n.id).length]));
    const rank = new Map(nodes.map((n) => [n.id, 0]));
    const q = nodes.filter((n) => indeg.get(n.id) === 0).map((n) => n.id);
    while (q.length) {
      const u = q.shift();
      out.get(u).forEach((v) => { rank.set(v, Math.max(rank.get(v), rank.get(u) + 1)); indeg.set(v, indeg.get(v) - 1); if (!indeg.get(v)) q.push(v); });
    }
    const maxRank = Math.max(0, ...rank.values());
    const layers = Array.from({ length: maxRank + 1 }, () => []);
    nodes.forEach((n) => layers[rank.get(n.id)].push(n));
    layers.forEach((l) => l.sort((a, b) => (gIndex.get(a.group) ?? -1) - (gIndex.get(b.group) ?? -1)));
    const pos = new Map();
    const setPos = () => layers.forEach((l) => l.forEach((n, i) => pos.set(n.id, i)));
    setPos();
    const sweep = (idxs, nb) => idxs.forEach((li) => {
      const l = layers[li];
      const bc = new Map(l.map((n) => { const p = nb(n.id).map((id) => pos.get(id)); return [n.id, p.length ? p.reduce((s, x) => s + x, 0) / p.length : pos.get(n.id)]; }));
      l.sort((a, b) => bc.get(a.id) - bc.get(b.id)); setPos();
    });
    for (let it = 0; it < 4; it++) {
      sweep(layers.map((_, i) => i).slice(1), (id) => inn.get(id));
      sweep(layers.map((_, i) => i).slice(0, -1).reverse(), (id) => out.get(id));
    }
    const gapMain = opt.gapMain || (dir === "TB" ? 58 : 84), gapCross = opt.gapCross || 30;
    // each layer takes only the room its own widest (or tallest) node needs
    const mainPos = []; let acc = 0;
    layers.forEach((l) => {
      const size = dir === "TB" ? Math.max(...l.map((n) => n.h)) : Math.max(...l.map((n) => n.w));
      mainPos.push(acc + size / 2); acc += size + gapMain;
    });
    layers.forEach((l, li) => {
      if (dir === "TB") {
        const total = l.reduce((s, n) => s + n.w, 0) + gapCross * (l.length - 1);
        let x = -total / 2;
        l.forEach((n) => { n.x = x + n.w / 2; n.y = mainPos[li]; x += n.w + gapCross; });
      } else {
        const total = l.reduce((s, n) => s + n.h, 0) + gapCross * (l.length - 1);
        let y = -total / 2;
        l.forEach((n) => { n.y = y + n.h / 2; n.x = mainPos[li]; y += n.h + gapCross; });
      }
      l.forEach((n) => { n.x0 = n.x; n.y0 = n.y; });
    });
    // force relaxation: keep the layered structure, resolve overlaps, tighten clusters
    const info = groupInfo(groups, nodes);
    const links = es.map((e) => ({ source: e.from, target: e.to }));
    const sim = d3.forceSimulation(nodes).alphaDecay(0).velocityDecay(0.55).stop()
      .force("x", d3.forceX((n) => n.x0).strength(0.22)).force("y", d3.forceY((n) => n.y0).strength(0.22))
      .force("link", d3.forceLink(links).id((d) => d.id).distance(190).strength(0.015));
    const cluster = () => {
      groups.forEach((g) => {
        const m = info.mem.get(g.id); if (m.length < 2) return;
        const cx = m.reduce((s, n) => s + n.x, 0) / m.length, cy = m.reduce((s, n) => s + n.y, 0) / m.length;
        m.forEach((n) => { n.vx += (cx - n.x) * 0.045; n.vy += (cy - n.y) * 0.045; });
      });
    };
    for (let i = 0; i < 280; i++) { cluster(); sim.tick(); rectSeparate(nodes, 16); if (i % 2) separateGroups(groups, nodes, info); }
    for (let i = 0; i < 30; i++) { rectSeparate(nodes, 16); separateGroups(groups, nodes, info); }
    nodes.forEach((n) => { n.vx = n.vy = 0; delete n.index; });
    // normalise so the top-left sits near the origin
    const boxes = groupBoxes(groups, nodes);
    const minX = Math.min(...nodes.map((n) => n.x - n.w / 2), ...boxes.map((b) => b.x));
    const minY = Math.min(...nodes.map((n) => n.y - n.h / 2), ...boxes.map((b) => b.y));
    nodes.forEach((n) => { n.x -= minX - 50; n.y -= minY - 50; n.x0 = n.x; n.y0 = n.y; });
  }

  /** Lay out in the requested direction and in the other one; keep whichever fits the stage better. */
  function layoutBest(nodes, edges, groups, dir, W, H) {
    const flip = dir === "LR" || dir === "RL" ? "TB" : "LR";
    let best = null;
    [dir, flip].forEach((d) => {
      const ns = nodes.map((n) => Object.assign({}, n));
      layout(ns, edges, groups, { direction: d });
      const boxes = groupBoxes(groups, ns);
      const x0 = Math.min(...ns.map((n) => n.x - n.w / 2), ...boxes.map((b) => b.x)), x1 = Math.max(...ns.map((n) => n.x + n.w / 2), ...boxes.map((b) => b.x + b.w));
      const y0 = Math.min(...ns.map((n) => n.y - n.h / 2), ...boxes.map((b) => b.y)), y1 = Math.max(...ns.map((n) => n.y + n.h / 2), ...boxes.map((b) => b.y + b.h));
      const k = Math.min(W / (x1 - x0 + 40), H / (y1 - y0 + 60));
      if (!best || k > best.k * 1.15) best = { ns, k, d };
    });
    nodes.forEach((n, i) => { const s = best.ns[i]; n.x = s.x; n.y = s.y; n.x0 = s.x0; n.y0 = s.y0; });
    return best.d;
  }

  // ------------------------------------------------------------ edge geometry
  function edgePoint(n, tx, ty, shape) {
    const dx = tx - n.x, dy = ty - n.y;
    if (!dx && !dy) return [n.x, n.y];
    if (shape === "ellipse") {
      const a = n.w / 2, b = n.h / 2, t = 1 / Math.sqrt((dx * dx) / (a * a) + (dy * dy) / (b * b));
      return [n.x + dx * t, n.y + dy * t];
    }
    const s = Math.min((n.w / 2) / Math.abs(dx || 1e-9), (n.h / 2) / Math.abs(dy || 1e-9));
    return [n.x + dx * s, n.y + dy * s];
  }
  /** Returns, per edge, {d, lx, ly, p0, p1, u0, u1, loop}. Parallel and opposite edges are curved apart. */
  function edgeGeometry(edges, byId, shapeOf) {
    const groups = new Map();
    edges.forEach((e, i) => { const k = [e.from, e.to].sort().join("|"); (groups.get(k) || groups.set(k, []).get(k)).push(i); });
    const geo = new Array(edges.length);
    groups.forEach((idxs) => {
      idxs.forEach((ei, pos) => {
        const e = edges[ei], a = byId.get(e.from), b = byId.get(e.to);
        if (!a || !b) return;
        if (a === b) {
          const top = a.y - a.h / 2, x = a.x;
          geo[ei] = { d: `M${x - 16},${top} C${x - 38},${top - 46} ${x + 38},${top - 46} ${x + 16},${top}`, lx: x, ly: top - 35,
            p0: [x - 16, top], p1: [x + 16, top], u0: [-0.4, -1], u1: [0.4, -1], loop: true };
          return;
        }
        const c = idxs.length, off = (pos - (c - 1) / 2) * 38;
        const [lo, hi] = a.id < b.id ? [a, b] : [b, a];
        const vx = hi.x - lo.x, vy = hi.y - lo.y, len = Math.hypot(vx, vy) || 1;
        const px = -vy / len, py = vx / len;
        const mx = (a.x + b.x) / 2 + px * off * 2, my = (a.y + b.y) / 2 + py * off * 2;
        const sa = shapeOf(a), sb = shapeOf(b);
        const p0 = edgePoint(a, c > 1 || off ? mx : b.x, c > 1 || off ? my : b.y, sa);
        const p1 = edgePoint(b, c > 1 || off ? mx : a.x, c > 1 || off ? my : a.y, sb);
        const ctrl = [off ? mx : (p0[0] + p1[0]) / 2, off ? my : (p0[1] + p1[1]) / 2];
        const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
        geo[ei] = { d: `M${p0[0]},${p0[1]} Q${ctrl[0]},${ctrl[1]} ${p1[0]},${p1[1]}`,
          lx: 0.25 * p0[0] + 0.5 * ctrl[0] + 0.25 * p1[0], ly: 0.25 * p0[1] + 0.5 * ctrl[1] + 0.25 * p1[1],
          p0, p1, u0: norm(ctrl[0] - p0[0], ctrl[1] - p0[1]), u1: norm(ctrl[0] - p1[0], ctrl[1] - p1[1]), loop: false };
      });
    });
    return geo;
  }

  // ------------------------------------------------------------ mount
  let uid = 0;
  function mount(container, spec) {
    const id = "g" + ++uid, H = spec.height || 640;
    const nodes = spec.nodes.map((n) => Object.assign({}, n));
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const edges = spec.edges.filter((e) => byId.has(e.from) && byId.has(e.to));
    const groups = spec.groups || [];
    const shapeOf = spec.shapeOf || ((n) => (n.shape === "ellipse" ? "ellipse" : "rect"));
    sizeNodes(nodes, spec.sizing);
    const stageW = container.clientWidth || 1100;
    let usedDir = layoutBest(nodes, edges, groups, spec.direction, stageW, H);

    const svg = d3.create("svg").attr("height", H).attr("role", "group").attr("aria-label", spec.label || "Diagram");
    const defs = svg.append("defs");
    ["n", "a"].forEach((k) => defs.append("marker").attr("id", `${id}-ar-${k}`).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
      .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto-start-reverse")
      .append("path").attr("d", "M0,1 L9,5 L0,9 z").style("fill", k === "n" ? "var(--ink2)" : "var(--ink)"));
    const ginfo = groupInfo(groups, nodes);
    const vp = svg.append("g").attr("class", "viewport");
    const gGroups = vp.append("g"), gEdges = vp.append("g"), gLabels = vp.append("g"), gNodes = vp.append("g");

    let selected = null, focusSet = null, hidden = new Set(), showLabels = spec.edgeLabels !== false;
    const nbr = new Map(nodes.map((n) => [n.id, new Set([n.id])]));
    edges.forEach((e) => { nbr.get(e.from).add(e.to); nbr.get(e.to).add(e.from); });

    function drawGroups() {
      const boxes = groupBoxes(groups, nodes);
      const sel = gGroups.selectAll("g.ggroup").data(boxes, (d) => d.id);
      const ent = sel.enter().append("g").attr("class", "ggroup");
      ent.append("rect").attr("rx", 14); ent.append("text").attr("x", 12).attr("y", 17).text((d) => d.label);
      sel.merge(ent).select("rect").attr("x", (d) => d.x).attr("y", (d) => d.y).attr("width", (d) => d.w).attr("height", (d) => d.h);
      sel.merge(ent).select("text").attr("x", (d) => d.x + 12).attr("y", (d) => d.y + 17);
      sel.exit().remove();
      gGroups.selectAll("g.ggroup").sort((a, b) => a.depth - b.depth);
    }
    const eSel = gEdges.selectAll("path").data(edges).enter().append("path").attr("class", (e) => "gedge" + (e.dotted ? " dotted" : ""));
    const lSel = gLabels.selectAll("text").data(edges).enter().append("text").attr("class", "gedge-label halo").attr("text-anchor", "middle").text((e) => e.label);
    function drawEdges() {
      const geo = edgeGeometry(edges, byId, shapeOf);
      eSel.attr("d", (e, i) => geo[i] && geo[i].d)
        .attr("marker-end", (e) => `url(#${id}-ar-${e._on ? "a" : "n"})`)
        .attr("marker-start", (e) => (e.both ? `url(#${id}-ar-${e._on ? "a" : "n"})` : null));
      lSel.attr("x", (e, i) => geo[i] && geo[i].lx).attr("y", (e, i) => geo[i] && geo[i].ly - 4).style("display", (e) => (showLabels || e._on ? null : "none"));
    }

    const nSel = gNodes.selectAll("g.gnode").data(nodes, (n) => n.id).enter().append("g")
      .attr("class", (n) => `gnode k-${n.kind}`).attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", (n) => `${n.label}${TAGS[n.kind] ? ", " + TAGS[n.kind] : ""}`);
    nSel.each(function (n) {
      const g = d3.select(this), w = n.w, h = n.h, sh = shapeOf(n);
      if (n.mark === "start") { g.append("circle").attr("r", 8).style("fill", "var(--ink)"); return; }
      if (n.mark === "end") { g.append("circle").attr("r", 11).attr("class", "body").style("fill", "var(--surface)").style("stroke", "var(--ink)").style("stroke-width", 1.5); g.append("circle").attr("r", 6).style("fill", "var(--ink)"); return; }
      if (sh === "ellipse") g.append("ellipse").attr("class", "body").attr("rx", w / 2).attr("ry", h / 2);
      else if (n.shape === "cyl") {
        g.append("path").attr("class", "body").attr("d", `M${-w / 2},${-h / 2 + 8} a${w / 2},8 0 0 1 ${w},0 l0,${h - 16} a${w / 2},8 0 0 1 ${-w},0 z`);
        g.append("path").attr("class", "body").style("fill", "none").attr("d", `M${-w / 2},${-h / 2 + 8} a${w / 2},8 0 0 0 ${w},0`);
      } else if (n.shape === "hex") g.append("polygon").attr("class", "body").attr("points", `${-w / 2 + 16},${-h / 2} ${w / 2 - 16},${-h / 2} ${w / 2},0 ${w / 2 - 16},${h / 2} ${-w / 2 + 16},${h / 2} ${-w / 2},0`);
      else g.append("rect").attr("class", "body").attr("x", -w / 2).attr("y", -h / 2).attr("width", w).attr("height", h).attr("rx", n.kind === "person" ? h / 2 : 9);
      const accent = spec.accentOf && spec.accentOf(n);
      if (accent && sh !== "ellipse" && n.kind !== "person") g.append("rect").attr("x", -w / 2 + 7).attr("y", -h / 2 + 8).attr("width", 4).attr("height", h - 16).attr("rx", 2).style("fill", accent);
      if (accent && sh === "ellipse") g.select(".body").style("stroke", accent).style("stroke-width", 2.4);
      const tag = TAGS[n.kind];
      if (tag) g.append("text").attr("class", "tag").attr("x", w / 2 - 9).attr("y", -h / 2 + 12).attr("text-anchor", "end").text(tag);
      const t = g.append("text").attr("class", "lbl").attr("text-anchor", "middle");
      const startY = -((n.lines.length - 1) * 7.5) + (tag ? 7 : 3) + (n.shape === "cyl" ? 4 : 0);
      n.lines.forEach((l, i) => t.append("tspan").attr("x", accent && sh !== "ellipse" ? 4 : 0).attr("y", startY + i * 15).text(l));
    });
    function placeNodes() { nSel.attr("transform", (n) => `translate(${n.x},${n.y})`); }

    function applyFocus() {
      const active = focusSet;
      svg.classed("has-focus", !!active);
      nSel.classed("on", (n) => !!active && active.has(n.id)).classed("sel", (n) => n.id === selected)
        .classed("dim", (n) => hidden.has(n.id));
      // a group box whose members are all out of focus recedes too
      gGroups.selectAll("g.ggroup").classed("dim", (b) => { const m = ginfo.mem.get(b.id); return !!m && m.length > 0 && m.every((n) => hidden.has(n.id)); });
      edges.forEach((e) => { e._on = !!active && active.has(e.from) && active.has(e.to) && (selected ? (e.from === selected || e.to === selected) : true); });
      eSel.classed("on", (e) => e._on).classed("hide", (e) => hidden.has(e.from) || hidden.has(e.to))
        .attr("marker-end", (e) => `url(#${id}-ar-${e._on ? "a" : "n"})`)
        .attr("marker-start", (e) => (e.both ? `url(#${id}-ar-${e._on ? "a" : "n"})` : null));
      lSel.classed("on", (e) => e._on).classed("hide", (e) => hidden.has(e.from) || hidden.has(e.to))
        .style("display", (e) => (showLabels || e._on ? null : "none"));
    }
    const hoverSet = (nid) => { focusSet = nid ? nbr.get(nid) : selected ? nbr.get(selected) : null; applyFocus(); };

    nSel.on("pointerenter", (e, n) => { if (!n.mark) hoverSet(n.id); if (spec.tooltip && !n.mark) Tip.show(e, spec.tooltip(n)); })
      .on("pointermove", (e, n) => { if (spec.tooltip && !n.mark) Tip.show(e, spec.tooltip(n)); })
      .on("pointerleave", () => { hoverSet(null); Tip.hide(); })
      .on("focus", (e, n) => { hoverSet(n.id); if (spec.tooltip && !n.mark) Tip.atEl(e.currentTarget, spec.tooltip(n)); })
      .on("blur", () => { hoverSet(null); Tip.hide(); })
      .on("click", (e, n) => { if (!n.mark) ctl.select(n.id, true); })
      .on("keydown", (e, n) => { if ((e.key === "Enter" || e.key === " ") && !n.mark) { e.preventDefault(); ctl.select(n.id, true); } });
    nSel.call(d3.drag().on("start", () => Tip.hide()).on("drag", (e, n) => { n.x = e.x; n.y = e.y; placeNodes(); drawEdges(); drawGroups(); }));

    // zoom and pan
    // explicit extent: an SVG with a relative width cannot report its size while detached or hidden
    const zoom = d3.zoom().scaleExtent([0.25, 3]).extent(() => [[0, 0], [(stage && stage.clientWidth) || 1100, H]])
      .filter((e) => (e.type === "wheel" ? e.ctrlKey || e.metaKey : !e.button && e.type !== "dblclick"))
      .on("zoom", (e) => vp.attr("transform", e.transform));
    svg.call(zoom);
    svg.on("click.bg", (e) => { if (e.target === svg.node() || e.target.closest("g.ggroup")) ctl.select(null, true); });

    const stage = el("div", { class: "stage" });
    const tools = el("div", { class: "tools" },
      el("button", { class: "btn", type: "button", text: "Fit", onclick: () => ctl.fit(true) }),
      el("button", { class: "btn", type: "button", text: "+", "aria-label": "Zoom in", onclick: () => svg.transition().duration(160).call(zoom.scaleBy, 1.3) }),
      el("button", { class: "btn", type: "button", text: "−", "aria-label": "Zoom out", onclick: () => svg.transition().duration(160).call(zoom.scaleBy, 1 / 1.3) }),
      el("button", { class: "btn", type: "button", text: "Reset layout", onclick: () => ctl.relayout() }));
    stage.append(svg.node(), tools, el("div", { class: "zoomhint", text: "Drag to pan, ctrl or cmd + scroll to zoom, drag a node to move it" }));
    container.append(stage);

    const ctl = {
      nodes, edges, stage, svg: svg.node(),
      /** Fit the view. With a subset of node ids, zoom to just those nodes. */
      fit(animate, subset) {
        const W = stage.clientWidth || 900;
        const ns = subset && subset.size ? nodes.filter((n) => subset.has(n.id)) : nodes;
        const boxes = subset && subset.size ? [] : groupBoxes(groups, nodes);
        const x0 = Math.min(...ns.map((n) => n.x - n.w / 2), ...boxes.map((b) => b.x)) - 20;
        const x1 = Math.max(...ns.map((n) => n.x + n.w / 2), ...boxes.map((b) => b.x + b.w)) + 20;
        const y0 = Math.min(...ns.map((n) => n.y - n.h / 2), ...boxes.map((b) => b.y)) - 40;
        const y1 = Math.max(...ns.map((n) => n.y + n.h / 2), ...boxes.map((b) => b.y + b.h)) + 20;
        const k = Math.min(W / (x1 - x0), H / (y1 - y0), subset && subset.size ? 1.3 : 1.15);
        const t = d3.zoomIdentity.translate((W - (x1 - x0) * k) / 2 - x0 * k, (H - (y1 - y0) * k) / 2 - y0 * k).scale(k);
        (animate ? svg.transition().duration(300) : svg).call(zoom.transform, t);
      },
      relayout() { nodes.forEach((n) => { n.x = n.y = 0; }); usedDir = layoutBest(nodes, edges, groups, spec.direction, stage.clientWidth || stageW, H); placeNodes(); drawEdges(); drawGroups(); ctl.fit(true); },
      select(nid, fromUser) {
        selected = nid; focusSet = nid ? nbr.get(nid) : null; applyFocus();
        if (fromUser && spec.onSelect) spec.onSelect(nid ? byId.get(nid) : null);
      },
      highlight(ids) { focusSet = ids && ids.size ? ids : selected ? nbr.get(selected) : null; applyFocus(); },
      setHidden(set) { hidden = set; applyFocus(); },
      setEdgeLabels(on) { showLabels = on; drawEdges(); },
      neighbors: (nid) => nbr.get(nid),
    };
    drawGroups(); placeNodes(); drawEdges(); applyFocus();
    const ro = new ResizeObserver(() => { if (stage.clientWidth && !ctl._fitted) { ctl._fitted = true; ctl.fit(false); } });
    ro.observe(stage);
    requestAnimationFrame(() => ctl.fit(false));
    return ctl;
  }

  window.Graph = { mount, layout, layoutBest, sizeNodes, edgeGeometry, edgePoint, groupBoxes, kindOf, TAGS };
})();
