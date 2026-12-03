/* Data models view: the entity diagrams from 06-data-models.md as draggable entity cards with
   crow's-foot relationships, attribute search across all contexts, and a keys-only mode. */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};
  const SYS_OF = { E1: "msi", E2: "msi", E3: "msi", E4: "msi", E5: "msi", E6: "msi", E7a: "mds", E7b: "mds", E8: "lwbs", E9: "ana", E10: "mig" };
  const HEAD_INK = { ana: "#0b0b0b" }; // label ink on a categorical fill: white, except near-black on yellow
  const ROW = 17, HEAD = 30;

  Views.erd = {
    id: "erd", title: "Data models", group: "Explore",
    render(root, param) {
      let cur = A.erds.find((e) => e.id === param) || A.erds[0], keysOnly = false, ctl = null;
      root.append(el("div", { class: "view-head" }, el("h1", { text: "Data models" }),
        el("p", { class: "lede", text: "One logical model per bounded context. Cross-context links are plain references with no foreign keys. Drag cards, hover to trace relationships, click an entity for its attributes." })));
      const picks = chipRow({ label: "Context", value: cur.id, items: A.erds.map((e) => ({ id: e.id, label: e.id + " " + e.title.replace(/\s*\(.*\)/, "").split(" ").slice(0, 3).join(" "), color: SYS[SYS_OF[e.id]].color })),
        onChange: (id) => { cur = A.erds.find((e) => e.id === id); history.replaceState(null, "", "#/erd/" + id); draw(); } });
      const keysBtn = el("button", { class: "btn", type: "button", "aria-pressed": "false", text: "Keys only", onclick: (e) => { keysOnly = !keysOnly; e.currentTarget.setAttribute("aria-pressed", keysOnly); draw(); } });
      const results = el("div", { class: "badges", style: { marginTop: "6px" } });
      const search = el("input", { type: "search", placeholder: "Search attributes in all models…", "aria-label": "Search attributes",
        oninput: (e) => {
          const q = e.target.value.trim().toLowerCase(); results.replaceChildren();
          if (q.length < 2) return;
          const hits = [];
          A.erds.forEach((er) => er.entities.forEach((en) => en.attrs.forEach((a) => {
            if (a.name.toLowerCase().includes(q) || en.name.toLowerCase().includes(q)) hits.push({ er, en, a });
          })));
          hits.slice(0, 14).forEach((h) => results.append(el("button", { class: "linkchip", type: "button", title: h.a.note || "", text: `${h.er.id} · ${h.en.name}.${h.a.name}`,
            onclick: () => { cur = h.er; picks.set(cur.id); draw(); setTimeout(() => ctl && ctl.select(h.en.name), 30); } })));
          if (hits.length > 14) results.append(el("span", { class: "hint", text: `+${hits.length - 14} more, refine the search` }));
          if (!hits.length) results.append(el("span", { class: "hint", text: "No match." }));
        } });
      root.append(el("div", { class: "filters" }, picks, keysBtn, search), results);
      const host = el("div"); root.append(host);
      const sel = param && A.erds.find((e) => e.id === param);
      draw();

      function draw() {
        Drawer.close(); host.replaceChildren();
        const sysKey = SYS_OF[cur.id], color = SYS[sysKey].color;
        const nodes = cur.entities.map((en) => {
          const attrs = keysOnly ? en.attrs.filter((a) => a.keys.length) : en.attrs;
          const longest = Math.max(en.name.length + 2, ...attrs.map((a) => a.type.length + a.name.length + 6));
          return { id: en.name, label: en.name, en, attrs, w: Math.max(190, longest * 6.6 + 70), h: HEAD + 8 + Math.max(1, attrs.length) * ROW + 6, group: null, kind: "ours", lines: [en.name], mark: "erd" };
        });
        const byId = new Map(nodes.map((n) => [n.id, n]));
        const edges = cur.relations.filter((r) => byId.has(r.a) && byId.has(r.b)).map((r) => Object.assign({ from: r.a, to: r.b }, r));
        const H = 680;
        Graph.layoutBest(nodes, edges.map((e) => ({ from: e.from, to: e.to })), [], "LR", host.clientWidth || 1150, H);
        const svg = d3.create("svg").attr("height", H).attr("role", "group").attr("aria-label", cur.title);
        const vp = svg.append("g");
        const gE = vp.append("g"), gL = vp.append("g"), gM = vp.append("g"), gN = vp.append("g");
        const eSel = gE.selectAll("path").data(edges).enter().append("path").attr("class", "erel");
        const lSel = gL.selectAll("text").data(edges).enter().append("text").attr("class", "erel-l halo").attr("text-anchor", "middle").text((e) => e.label);
        let marks = [];
        function drawEdges() {
          const geo = Graph.edgeGeometry(edges, byId, () => "rect");
          eSel.attr("d", (e, i) => geo[i].d);
          lSel.attr("x", (e, i) => geo[i].lx).attr("y", (e, i) => geo[i].ly - 5);
          gM.selectAll("*").remove();
          edges.forEach((e, i) => { const g = geo[i]; mark(g.p0, g.u0, e.ca, e); mark(g.p1, g.u1, e.cb, e); });
        }
        function mark(p, u, card, e) {
          const g = gM.append("g").datum(e).attr("class", "erel-m").style("pointer-events", "none");
          const px = -u[1], py = u[0], S = (d, s) => [p[0] + u[0] * d + px * s, p[1] + u[1] * d + py * s];
          const line = (a, b) => g.append("line").attr("x1", a[0]).attr("y1", a[1]).attr("x2", b[0]).attr("y2", b[1]).style("stroke", "var(--ink2)").style("stroke-width", 1.4);
          const many = card.endsWith("*"), zero = card.startsWith("0");
          if (many) { const apex = S(13, 0); line(apex, S(0, 7)); line(apex, S(0, 0)); line(apex, S(0, -7)); } else line(S(9, 7), S(9, -7));
          if (!many && !zero) line(S(14, 7), S(14, -7));
          if (zero) g.append("circle").attr("cx", S(many ? 19 : 17, 0)[0]).attr("cy", S(many ? 19 : 17, 0)[1]).attr("r", 4).style("fill", "var(--surface)").style("stroke", "var(--ink2)").style("stroke-width", 1.4);
          g.append("text").attr("x", S(31, 11)[0]).attr("y", S(31, 11)[1]).attr("text-anchor", "middle").style("font-size", "10px").style("fill", "var(--ink2)").text(card);
        }
        const nSel = gN.selectAll("g.ecard").data(nodes, (n) => n.id).enter().append("g").attr("class", "ecard").attr("tabindex", 0).attr("role", "button")
          .attr("aria-label", (n) => `${n.id}, ${n.en.attrs.length} attributes`);
        nSel.each(function (n) {
          const g = d3.select(this), x = -n.w / 2, y = -n.h / 2;
          g.append("rect").attr("class", "body").attr("x", x).attr("y", y).attr("width", n.w).attr("height", n.h).attr("rx", 9);
          g.append("path").attr("class", "head").attr("d", `M${x},${y + HEAD} v${-HEAD + 9} a9,9 0 0 1 9,-9 h${n.w - 18} a9,9 0 0 1 9,9 v${HEAD - 9} z`).style("fill", color);
          g.append("text").attr("class", "nm").attr("x", x + 12).attr("y", y + 20).style("fill", HEAD_INK[sysKey] || "#ffffff").text(n.id);
          n.attrs.forEach((a, i) => {
            const ry = y + HEAD + 8 + i * ROW + 12;
            if (a.keys.length) g.append("text").attr("class", "ky").attr("x", x + 10).attr("y", ry).text(a.keys.join(","));
            g.append("text").attr("x", x + 44).attr("y", ry).style("font-weight", a.keys.includes("PK") ? 600 : 400).text(a.name + (a.note ? " •" : ""));
            g.append("text").attr("class", "ty t2").attr("x", x + n.w - 10).attr("text-anchor", "end").attr("y", ry).text(a.type);
          });
          if (keysOnly && n.en.attrs.length > n.attrs.length) g.append("text").attr("class", "t2").attr("x", x + 10).attr("y", y + n.h - 7).style("font-size", "10.5px").text(`+${n.en.attrs.length - n.attrs.length} more attributes`);
        });
        const place = () => nSel.attr("transform", (n) => `translate(${n.x},${n.y})`);
        let selected = null;
        const nb = new Map(nodes.map((n) => [n.id, new Set([n.id])]));
        edges.forEach((e) => { nb.get(e.from).add(e.to); nb.get(e.to).add(e.from); });
        function focus(set) {
          svg.classed("has-focus", !!set);
          nSel.classed("on", (n) => !!set && set.has(n.id)).classed("sel", (n) => n.id === selected);
          eSel.classed("on", (e) => !!set && set.has(e.from) && set.has(e.to) && (selected ? e.from === selected || e.to === selected : true));
          lSel.classed("on", (e) => !!set && set.has(e.from) && set.has(e.to));
        }
        const hov = (id) => focus(id ? nb.get(id) : selected ? nb.get(selected) : null);
        nSel.on("pointerenter", (e, n) => { hov(n.id); Tip.show(e, { title: n.id, rows: [{ label: "attributes", value: String(n.en.attrs.length) }, { label: "relationships", value: String(nb.get(n.id).size - 1) }], foot: "Click for attributes" }); })
          .on("pointermove", (e, n) => Tip.show(e, { title: n.id, rows: [{ label: "attributes", value: String(n.en.attrs.length) }, { label: "relationships", value: String(nb.get(n.id).size - 1) }], foot: "Click for attributes" }))
          .on("pointerleave", () => { hov(null); Tip.hide(); }).on("focus", (e, n) => hov(n.id)).on("blur", () => hov(null))
          .on("click", (e, n) => ctl.select(n.id, true)).on("keydown", (e, n) => { if (e.key === "Enter") ctl.select(n.id, true); });
        nSel.call(d3.drag().on("start", Tip.hide).on("drag", (e, n) => { n.x = e.x; n.y = e.y; place(); drawEdges(); }));
        const zoom = d3.zoom().scaleExtent([0.25, 2.5]).extent(() => [[0, 0], [(stage && stage.clientWidth) || 1100, H]]).filter((e) => (e.type === "wheel" ? e.ctrlKey || e.metaKey : !e.button && e.type !== "dblclick")).on("zoom", (e) => vp.attr("transform", e.transform));
        svg.call(zoom);
        svg.on("click.bg", (e) => { if (e.target === svg.node()) ctl.select(null, true); });
        const stage = el("div", { class: "stage" });
        stage.append(svg.node(), el("div", { class: "tools" }, el("button", { class: "btn", type: "button", text: "Fit", onclick: () => ctl.fit(true) }),
          el("button", { class: "btn", type: "button", text: "Reset layout", onclick: draw })), el("div", { class: "zoomhint", text: "Drag cards to rearrange, ctrl or cmd + scroll to zoom" }));
        const notes = el("div");
        cur.notes.forEach((t) => notes.append(el("p", { class: "note" }, md(t))));
        const f = figure({
          title: `${cur.id}. ${cur.title}`, subtitle: `${cur.entities.length} entities, ${cur.relations.length} relationships. Header colour = system. Notches: crow's foot = many, bar = one, circle = optional.`,
          body: stage, post: el("div", {}, legend([{ label: SYS[sysKey].label, color }]), notes),
          table: () => dataTable({ maxHeight: "480px", columns: [{ key: "e", label: "Entity" }, { key: "name", label: "Attribute" }, { key: "type", label: "Type" }, { key: "keys", label: "Keys" }, { key: "note", label: "Note" }],
            rows: cur.entities.flatMap((en) => en.attrs.map((a) => ({ e: en.name, name: a.name, type: a.type, keys: a.keys.join(","), note: a.note }))) }),
        });
        host.append(f);
        ctl = {
          fit(animate) {
            const W = stage.clientWidth || 900;
            const x0 = Math.min(...nodes.map((n) => n.x - n.w / 2)) - 40, x1 = Math.max(...nodes.map((n) => n.x + n.w / 2)) + 40;
            const y0 = Math.min(...nodes.map((n) => n.y - n.h / 2)) - 40, y1 = Math.max(...nodes.map((n) => n.y + n.h / 2)) + 40;
            const k = Math.min(W / (x1 - x0), H / (y1 - y0), 1.1);
            const t = d3.zoomIdentity.translate((W - (x1 - x0) * k) / 2 - x0 * k, (H - (y1 - y0) * k) / 2 - y0 * k).scale(k);
            (animate ? svg.transition().duration(300) : svg).call(zoom.transform, t);
          },
          select(id, user) {
            selected = id; focus(id ? nb.get(id) : null);
            if (!id) { if (user) Drawer.close(); return; }
            const n = byId.get(id), en = n.en;
            const rels = cur.relations.filter((r) => r.a === id || r.b === id);
            Drawer.open({ kicker: `Entity · ${cur.id} ${cur.title}`, title: id, id, badges: [sysBadge(sysKey), badge(en.attrs.length + " attributes")],
              body: el("div", {},
                el("section", {}, el("h4", { text: "Attributes" }), dataTable({ rows: en.attrs.map((a) => Object.assign({}, a, { k: a.keys.join(",") })),
                  columns: [{ key: "name", label: "Name" }, { key: "type", label: "Type" }, { key: "k", label: "Keys" }, { key: "note", label: "Note", sortable: false }] })),
                el("section", {}, el("h4", { text: "Relationships" }), rels.length ? el("ul", {}, rels.map((r) => el("li", {}, md(`**${r.a}** (${r.ca}) to **${r.b}** (${r.cb}): ${r.label}`)))) : el("p", { class: "hint", text: "None inside this context." })),
                el("section", {}, el("h4", { text: "Context notes" }), cur.notes.map((t) => el("p", { class: "note" }, md(t))))) });
          },
        };
        place(); drawEdges(); focus(null);
        const ro = new ResizeObserver(() => { if (stage.clientWidth && !ctl._f) { ctl._f = 1; ctl.fit(false); } }); ro.observe(stage);
        requestAnimationFrame(() => ctl.fit(false));
        document.addEventListener("drawerclose", () => ctl && ctl.select(null, false), { once: true });
      }
    },
  };
})();
