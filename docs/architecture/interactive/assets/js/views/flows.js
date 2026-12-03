/* Flows view: the 13 sequence diagrams from 05-sequences.md rendered as a step-through player.
   Layout is computed here from the parsed Mermaid (participants, messages, notes, alt/opt/par/loop frames). */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};
  const PERSON = /officer|user|approving|approver|endorser|reviewer|analyst|investigator|administrator|engineer|incident lead|serviceman|medics?\b/i;
  const AUTH = /ngemr|epic|interconnect|hyperdrive|hub|active directory|onens|osit|dmz|central logging|afe|authority|mcc team|user pool|secure file|bi tool|monitoring|paces 3|notification/i;
  let timer = null;

  function build(f, colW) {
    const P = f.participants, margin = 34, W = margin * 2 + colW * P.length;
    const xs = new Map(P.map((p, i) => [p.id, margin + colW * i + colW / 2]));
    let y = 86;
    const stack = [], frames = [], msgs = [], notes = [];
    f.items.forEach((it, idx) => {
      if (it.t === "msg") {
        const x1 = xs.get(it.from), x2 = xs.get(it.to), self = it.from === it.to;
        const span = Math.max(Math.abs(x2 - x1), 120);
        const lines = wrapText(`${it.n}. ${it.text}`, Math.max(18, Math.floor((self ? colW * 1.3 : span * 1.3 - 14) / 5.9)));
        const h = lines.length * 13 + (self ? 34 : 14);
        y += 8;
        const off = stack.some((fr) => fr.kind === "opt" || (fr.kind === "alt" && fr.branch > 0));
        const ctx = stack.map((fr) => `${fr.kind}${fr.branches[fr.branch] ? ": " + fr.branches[fr.branch] : ""}`);
        msgs.push({ it, idx, x1, x2, self, lines, y, ay: y + lines.length * 13 + 2, h, off, ctx, depth: stack.length });
        y += h;
      } else if (it.t === "note") {
        const xsn = it.over.map((id) => xs.get(id)), x0 = Math.min(...xsn) - 62, x1 = Math.max(...xsn) + 62;
        const lines = wrapText(it.text, Math.max(18, Math.floor((x1 - x0 - 16) / 5.5)));
        const h = lines.length * 12 + 12;
        y += 8; notes.push({ x: x0, w: x1 - x0, y, h, lines }); y += h + 2;
      } else if (it.t === "open") {
        const fr = { kind: it.kind, y0: y + 4, depth: stack.length, branch: 0, branches: [it.label], marks: [{ y: y + 4, label: it.label }], y1: 0 };
        frames.push(fr); stack.push(fr); y += 30;
      } else if (it.t === "else") {
        const fr = stack[stack.length - 1];
        if (fr) { fr.branch++; fr.branches.push(it.label); fr.marks.push({ y: y + 2, label: it.label, kind: it.kind }); }
        y += 26;
      } else if (it.t === "close") {
        const fr = stack.pop(); if (fr) fr.y1 = y + 4; y += 14;
      }
    });
    return { W, H: y + 90, xs, frames, msgs, notes, colW, margin };
  }

  function pstyle(p) {
    if (PERSON.test(p.label)) return "person";
    if (AUTH.test(p.label)) return "authority";
    return "ours";
  }

  Views.flows = {
    id: "flows", title: "Flows", group: "Explore",
    destroy() { clearInterval(timer); timer = null; },
    render(root, param) {
      let cur = A.flows.find((f) => f.id === param) || A.flows[0];
      let step = 0, happyOnly = false, playing = false, speed = 1;
      const head = el("div", { class: "view-head" }, el("h1", { text: "Flows" }),
        el("p", { class: "lede", text: "Step through the key sequences. Messages appear one by one; alternate and failure branches are shaded. Click any message to jump to it." }));
      const list = el("div", { class: "card", style: { padding: "10px", margin: 0 } }, el("h4", { text: "Sequences", style: { margin: "4px 6px 8px" } }));
      const listBtns = new Map();
      A.flows.forEach((f) => {
        const msgs = f.items.filter((i) => i.t === "msg").length, alts = f.items.filter((i) => i.t === "open" && i.kind !== "loop").length;
        const b = el("button", { class: "chip", type: "button", style: { width: "100%", justifyContent: "flex-start", marginBottom: "5px", borderRadius: "10px", textAlign: "left" },
          title: `${msgs} messages, ${alts} alternate-path blocks`, "aria-pressed": f.id === cur.id },
          el("strong", { text: f.id }), el("span", { text: f.title, style: { flex: 1 } }), el("span", { class: "n", text: msgs }));
        b.addEventListener("click", () => { location.hash = "#/flows/" + f.id; });
        listBtns.set(f.id, b); list.append(b);
      });
      const main = el("div", { style: { minWidth: 0 } });
      root.append(head, el("div", { class: "grid cols-sidebar" }, el("div", {}, list), main));
      show(cur);

      function show(f) {
        clearInterval(timer); playing = false; cur = f;
        listBtns.forEach((b, id) => b.setAttribute("aria-pressed", id === f.id));
        main.replaceChildren();
        const stepOf = f.items.filter((i) => i.t === "msg");
        const M = stepOf.length;
        step = M;
        const scroll = el("div", { class: "scrollbox stage" });
        const narr = el("div", { class: "narr", "aria-live": "polite" });
        const playBtn = el("button", { class: "btn", type: "button", text: "Play" });
        const prev = el("button", { class: "btn", type: "button", text: "Step back", "aria-label": "Previous step" });
        const next = el("button", { class: "btn", type: "button", text: "Step", "aria-label": "Next step" });
        const reset = el("button", { class: "btn", type: "button", text: "Restart" });
        const all = el("button", { class: "btn", type: "button", text: "Show all" });
        const happy = el("button", { class: "btn", type: "button", "aria-pressed": "false", text: "Main path only", title: "Dim opt blocks and the else branches of alt blocks" });
        const spd = el("input", { type: "range", min: 0.5, max: 3, step: 0.5, value: 1, "aria-label": "Playback speed" });
        const player = el("div", { class: "player" }, reset, prev, playBtn, next, all, happy, el("span", { class: "hint", text: "Speed" }), spd);
        const fig = figure({
          title: `${f.id}. ${f.title}`, subtitle: "Hypothesis built on Fact from the requirements. Trace ids, idempotency keys and audit points are listed with the sources below.",
          pre: el("div", {}, player, narr), body: scroll,
          table: () => dataTable({ maxHeight: "480px", columns: [
            { key: "n", label: "#", cls: "num" }, { key: "from", label: "From" }, { key: "to", label: "To" }, { key: "text", label: "Message" }, { key: "path", label: "Path" }, { key: "ctx", label: "Block" }],
            rows: model.msgs.map((m) => ({ n: m.it.n, from: lab(m.it.from), to: lab(m.it.to), text: m.it.text, path: m.off ? "alternate" : "main", ctx: m.ctx.join(" > ") })) }),
        });
        const aboutAdrs = A.adrs.filter((a) => a.flows.includes(f.id));
        const about = el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", { class: "title", text: "About this flow" })),
          aboutAdrs.length ? el("section", {}, el("h4", { text: "Decisions behind it" }), el("div", { style: { marginTop: "6px" } }, aboutAdrs.map((a) => linkChip("ADR-" + a.id + " " + a.title, "#/adrs/" + a.id)))) : null,
          f.notes.map((t) => el("p", { class: "note" }, md(t))));
        main.append(fig, about);

        const lab = (id) => (f.participants.find((p) => p.id === id) || {}).label || id;
        const colW = clamp(Math.floor((scroll.clientWidth || 1000) / f.participants.length), 150, 190);
        const model = build(f, colW);
        const svg = d3.create("svg").attr("viewBox", `0 0 ${model.W} ${model.H}`).attr("role", "img").style("width", model.W + "px").style("height", model.H + "px")
          .attr("aria-label", `${f.id} ${f.title}: ${M} messages`).style("display", "block").style("margin", "0 auto").style("max-width", "none");
        const defs = svg.append("defs");
        [["n", "var(--ink)"], ["r", "var(--ink2)"], ["c", "var(--s1)"]].forEach(([k, c]) => defs.append("marker").attr("id", `sa-${k}`).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
          .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,1 L9,5 L0,9 z").style("fill", c));
        // frames
        const fg = svg.append("g");
        model.frames.forEach((fr) => {
          const x0 = model.margin / 2 + fr.depth * 8, x1 = model.W - model.margin / 2 - fr.depth * 8, g = fg.append("g").attr("class", "seq-frame");
          fr.marks.forEach((m, i) => {
            const y1 = i + 1 < fr.marks.length ? fr.marks[i + 1].y : fr.y1;
            if (fr.kind === "opt" || (fr.kind === "alt" && i > 0)) g.append("rect").attr("class", "alt").attr("x", x0).attr("y", m.y).attr("width", x1 - x0).attr("height", y1 - m.y);
            if (i > 0) g.append("line").attr("class", "div").attr("x1", x0).attr("x2", x1).attr("y1", m.y).attr("y2", m.y).style("stroke-dasharray", "none");
            g.append("text").attr("class", "ftag").attr("x", x0 + 8).attr("y", m.y + 14).text(`${i ? (m.kind || "else") : fr.kind}${m.label ? " [" + m.label + "]" : ""}`);
          });
          g.append("rect").attr("class", "fr").attr("x", x0).attr("y", fr.y0).attr("width", x1 - x0).attr("height", fr.y1 - fr.y0).attr("rx", 6);
        });
        // lifelines + headers
        const hdr = svg.append("g");
        const drawHdr = (y) => f.participants.forEach((p) => {
          const x = model.xs.get(p.id), w = colW - 22, st = pstyle(p), sys = sysOfLabel(p.label);
          const g = hdr.append("g").attr("transform", `translate(${x},${y})`);
          g.append("rect").attr("x", -w / 2).attr("y", 0).attr("width", w).attr("height", 44).attr("rx", st === "person" ? 22 : 9)
            .style("fill", st === "authority" || st === "person" ? "var(--wash)" : "var(--surface)").style("stroke", "var(--axis)").style("stroke-dasharray", st === "authority" ? "3 3" : null);
          if (sys && st === "ours") g.append("rect").attr("x", -w / 2 + 6).attr("y", 8).attr("width", 4).attr("height", 28).attr("rx", 2).style("fill", SYS[sys].color);
          const lines = wrapText(p.label, Math.floor((w - 20) / 6.2));
          const t = g.append("text").attr("text-anchor", "middle").style("font-size", "11.5px");
          lines.slice(0, 3).forEach((l, i) => t.append("tspan").attr("x", sys && st === "ours" ? 3 : 0).attr("y", 22 - (Math.min(lines.length, 3) - 1) * 6.5 + i * 13 + 2).text(l));
        });
        f.participants.forEach((p) => svg.append("line").attr("class", "seq-life").attr("x1", model.xs.get(p.id)).attr("x2", model.xs.get(p.id)).attr("y1", 54).attr("y2", model.H - 70));
        drawHdr(8); drawHdr(model.H - 62);
        // notes
        model.notes.forEach((n) => {
          const g = svg.append("g").attr("class", "seq-note");
          g.append("rect").attr("x", n.x).attr("y", n.y).attr("width", n.w).attr("height", n.h).attr("rx", 5);
          const t = g.append("text").attr("x", n.x + n.w / 2).attr("text-anchor", "middle");
          n.lines.forEach((l, i) => t.append("tspan").attr("x", n.x + n.w / 2).attr("y", n.y + 15 + i * 12).text(l));
        });
        // messages
        const gm = svg.append("g");
        const mSel = gm.selectAll("g.seq-msg").data(model.msgs).enter().append("g").attr("class", (m) => "seq-msg" + (m.it.ret ? " ret" : "")).attr("tabindex", 0).attr("role", "button")
          .attr("aria-label", (m) => `Step ${m.it.n}: ${lab(m.it.from)} to ${lab(m.it.to)}: ${m.it.text}`);
        mSel.each(function (m) {
          const g = d3.select(this);
          const left = Math.min(m.x1, m.x2) - 6, right = Math.max(m.x1, m.x2) + (m.self ? colW * 1.2 : 6);
          g.append("rect").attr("class", "hit").attr("x", left).attr("y", m.y - 4).attr("width", right - left).attr("height", m.h + 4);
          const t = g.append("text").attr("class", "lbl").attr("text-anchor", m.self ? "start" : "middle");
          const tx = m.self ? m.x1 + 38 : (m.x1 + m.x2) / 2;
          m.lines.forEach((l, i) => t.append("tspan").attr("x", tx).attr("y", m.y + 11 + i * 13).text(l));
          const mk = m.it.ret ? "r" : "n";
          if (m.self) g.append("path").attr("d", `M${m.x1},${m.ay} h30 v16 h-28`).attr("marker-end", `url(#sa-${mk})`);
          else g.append("line").attr("x1", m.x1).attr("x2", m.x2 + (m.x2 > m.x1 ? -1 : 1)).attr("y1", m.ay).attr("y2", m.ay).attr("marker-end", `url(#sa-${mk})`);
        });
        Tip.bind(mSel, (m) => ({ title: `Step ${m.it.n}: ${m.it.text}`, rows: [{ label: "from", value: lab(m.it.from) }, { label: "to", value: lab(m.it.to) },
          { label: "path", value: m.off ? "alternate branch" : "main path" }].concat(m.ctx.length ? [{ label: "block", value: m.ctx.join(" > ") }] : []), foot: m.it.ret ? "Return or response" : "Call or event" }));
        const token = svg.append("circle").attr("class", "seq-token").attr("r", 6).attr("opacity", 0);
        scroll.append(svg.node());

        function paint(animate) {
          mSel.classed("future", (m, i) => i >= step).classed("current", (m, i) => i === step - 1)
            .classed("offpath", (m, i) => happyOnly && m.off && i < step);
          mSel.select("line,path").attr("marker-end", (m, i) => `url(#sa-${i === step - 1 ? "c" : m.it.ret ? "r" : "n"})`);
          const m = model.msgs[step - 1];
          narr.replaceChildren();
          if (!m) narr.append(el("span", { class: "hint", text: `Ready. ${M} messages. Press Play or Step.` }));
          else {
            narr.append(el("div", {}, el("span", { class: "nn", text: `Step ${m.it.n} of ${M}: ` }), `${lab(m.it.from)} → ${lab(m.it.to)}`, " ",
              m.off ? badge("alternate path", "blocked") : badge("main path", "solid")),
            el("div", { style: { marginTop: "3px" } }, m.it.text));
            if (m.ctx.length) narr.append(el("div", { class: "hint", style: { marginTop: "3px" }, text: "Inside: " + m.ctx.join(" > ") }));
            if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
              token.interrupt().attr("cx", m.x1).attr("cy", m.ay).attr("opacity", 1).transition().duration(520 / speed).ease(d3.easeCubicInOut)
                .attr("cx", m.self ? m.x1 + 28 : m.x2).transition().duration(120).attr("opacity", 0);
            }
            if (animate) scroll.scrollTo({ top: Math.max(0, m.y - 140), behavior: "smooth" });
          }
          playBtn.textContent = playing ? "Pause" : "Play";
        }
        function tick() { if (step >= M) { stop(); return; } step++; paint(true); }
        function stop() { clearInterval(timer); playing = false; paint(false); }
        function start() { if (step >= M) step = 0; playing = true; clearInterval(timer); tick(); timer = setInterval(tick, 1100 / speed); }
        playBtn.addEventListener("click", () => (playing ? stop() : start()));
        next.addEventListener("click", () => { stop(); if (step < M) { step++; paint(true); } });
        prev.addEventListener("click", () => { stop(); if (step > 0) { step--; paint(true); } });
        reset.addEventListener("click", () => { stop(); step = 0; paint(false); scroll.scrollTo({ top: 0 }); });
        all.addEventListener("click", () => { stop(); step = M; paint(false); });
        happy.addEventListener("click", () => { happyOnly = !happyOnly; happy.setAttribute("aria-pressed", happyOnly); paint(false); });
        spd.addEventListener("input", () => { speed = +spd.value; if (playing) { clearInterval(timer); timer = setInterval(tick, 1100 / speed); } });
        mSel.on("click", (e, m) => { stop(); step = m.it.n; paint(true); });
        mSel.on("keydown", (e, m) => { if (e.key === "Enter") { stop(); step = m.it.n; paint(true); } });
        paint(false);
      }
    },
  };
})();
