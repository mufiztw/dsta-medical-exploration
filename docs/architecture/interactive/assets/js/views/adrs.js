/* Decisions view: ADR landscape (decisions linked to the open questions that block them), list,
   unblock plan, and a detail drawer with an interactive trade-off grid (re-weight the criteria). */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};
  const LANES = ["msi", "lwbs", "mds", "ana", "mig", "shr"];
  const W3 = { High: 3, Medium: 2, Low: 1 };
  const RV = { "++": 2, "+": 1, "0": 0, "-": -1, "--": -2 };
  const RCLS = { 2: "r2p", 1: "r1p", 0: "r0", "-1": "r1n", "-2": "r2n" };
  const ratingOf = (t) => { const m = /^(\+\+|--|\+|-|0)/.exec(String(t).trim()); return m ? RV[m[1]] : 0; };
  const adrById = (id) => A.adrs.find((a) => a.id === id);
  A.adrs.forEach((a) => { a.areas = areasOf(a.sources.join(" ")); a.area = a.areas.find((x) => x !== "shr") || a.areas[0] || "shr"; });
  const oqById = (id) => A.openQuestions.find((q) => q.id === id) || A.assumptions.find((q) => q.id === id);
  const blockedBy = (oq) => A.adrs.filter((a) => a.blockedBy.includes(oq));

  // ------------------------------------------------------------ detail drawers
  function tradeoffBlock(a) {
    const t = a.tradeoff, wrap = el("div");
    if (!t) return el("p", { class: "hint", text: "No trade-off table." });
    const w = t.criteria.map((c) => W3[c.weight] || 2);
    const grid = el("table", { class: "tg" }), bars = el("div", { class: "scorebar" }), verdict = el("p", { class: "note" });
    const optLabel = (j) => t.options[j].replace(/^\d+\s*/, "") || "Option " + (j + 1);
    const hr = el("tr", {}, el("th", { text: "Criterion and weight" }));
    t.options.forEach((o, j) => hr.append(el("th", { style: { textAlign: "center" }, title: o }, (a.chosen === j + 1 ? "★ " : "") + (j + 1) + ". " + optLabel(j))));
    grid.append(el("thead", {}, hr));
    const body = el("tbody"); grid.append(body);
    t.criteria.forEach((c, i) => {
      const sel = el("select", { "aria-label": "Weight for " + c.name }, ["High", "Medium", "Low"].map((x) => el("option", { value: x, selected: x === c.weight ? "selected" : null, text: x })));
      sel.addEventListener("change", () => { w[i] = W3[sel.value]; scores(); });
      const tr = el("tr", {}, el("td", { class: "cr" }, c.name, el("br"), sel));
      c.ratings.forEach((r) => { const v = ratingOf(r); tr.append(el("td", { class: "c " + RCLS[v], title: r, "aria-label": `${c.name}, ${t.options[c.ratings.indexOf(r)]}: ${r}`, text: (/^(\+\+|--|\+|-|0)/.exec(r.trim()) || ["?"])[0] })); });
      body.append(tr);
    });
    function scores() {
      const max = 2 * w.reduce((s, x) => s + x, 0), sc = t.options.map((_, j) => t.criteria.reduce((s, c, i) => s + w[i] * ratingOf(c.ratings[j] || "0"), 0));
      bars.replaceChildren();
      sc.forEach((s, j) => {
        const pct = Math.abs(s) / max * 50;
        bars.append(el("div", { class: "row" }, el("span", { text: (a.chosen === j + 1 ? "★ " : "") + (j + 1) + ". " + optLabel(j) }),
          el("div", { class: "track", role: "img", "aria-label": `score ${s}` }, el("div", { class: "zero" }),
            el("div", { class: "fill", style: { background: s >= 0 ? "var(--dv-p2)" : "var(--dv-n2)", [s >= 0 ? "left" : "right"]: "50%", width: pct + "%" } })), el("span", { text: (s > 0 ? "+" : "") + s })));
      });
      const best = Math.max(...sc), top = sc.map((s, j) => (s === best ? j + 1 : 0)).filter(Boolean), chosenScore = sc[a.chosen - 1];
      verdict.replaceChildren(md(top.includes(a.chosen)
        ? `Under these weights the chosen option (${a.chosen}) ${top.length > 1 ? "ties for the lead" : "leads"}.`
        : `**Check this decision:** under these weights option ${top.join(" and ")} outranks the chosen option (${a.chosen}: ${chosenScore} vs ${best}).`));
    }
    wrap.append(el("p", { class: "hint", text: "Ratings come from the ADR. Change a weight to test how sensitive the choice is. Blue = strength, red = weakness. ★ = chosen." }), grid, bars, verdict);
    scores();
    return wrap;
  }
  function openAdr(id) {
    const a = adrById(id); if (!a) return;
    const riskRefs = A.risks.filter((r) => r.adrs.includes(a.id));
    const traceRows = A.trace.reduce((n, g) => n + g.rows.filter((r) => (r.adr.match(/\d{4}/g) || []).includes(a.id)).length, 0);
    const cons = a.consequences;
    Drawer.open({
      kicker: "Architecture decision record", title: `ADR-${a.id}: ${a.title}`, id: "adr-" + a.id,
      badges: [badge(a.status === "blocked" ? "Proposed, blocked" : "Proposed", a.status === "blocked" ? "blocked" : "solid"), a.areas.map((k) => sysBadge(k)), badge("Option " + a.chosen + " chosen")],
      body: el("div", {},
        el("section", {}, el("h4", { text: "Decision" }), para(a.decision)),
        el("section", {}, el("h4", { text: "Context" }), para(a.context)),
        el("section", {}, el("h4", { text: "Options considered" }), a.options.map((o) => el("div", { class: "optcard" + (o.n === a.chosen ? " chosen" : "") },
          el("span", { class: "on", text: (o.n === a.chosen ? "★ " : "") + `Option ${o.n}: ${o.title}` }), o.desc ? el("div", { class: "hint", text: o.desc }) : null))),
        el("section", {}, el("h4", { text: "Trade-off analysis (what-if)" }), tradeoffBlock(a)),
        el("section", {}, el("h4", { text: "Consequences" }), el("ul", {}, Object.entries(cons).map(([k, v]) => el("li", {}, el("strong", { text: k.replace(/^./, (c) => c.toUpperCase()) + ": " }), md(v))))),
        el("section", {}, el("h4", { text: "Revisit trigger" }), para(a.revisit)),
        el("section", {}, el("h4", { text: "Evidence needed" }), para(a.evidence)),
        el("section", {}, el("h4", { text: a.status === "blocked" ? "Blocked by" : "Blocking questions" }),
          a.blockedBy.length ? el("div", {}, a.blockedBy.map((q) => el("a", { class: "linkchip", href: "#", text: q, title: (oqById(q) || {}).text || "", onclick: (e) => { e.preventDefault(); openOq(q); } })))
            : el("p", { class: "hint", text: "None. This decision can be confirmed now." }), a.blockedByText ? el("p", { class: "note" }, md(a.blockedByText)) : null),
        el("section", {}, el("h4", { text: "Source requirements" }), el("div", {}, a.sources.map((s) => linkChip(s, "#/trace/" + encodeURIComponent(s), "Find in the traceability index")))),
        el("section", {}, el("h4", { text: "Drivers" }), para(a.drivers)),
        el("section", {}, el("h4", { text: "See it in" }), el("div", {}, a.flows.map((f) => linkChip("Flow " + f, "#/flows/" + f)), a.erds.map((e) => linkChip("Data model " + e, "#/erd/" + e)),
          a.states.map((s) => linkChip("Lifecycle " + s, "#/states/" + s)), linkChip("Architecture decision map", "#/arch/decisions"))),
        riskRefs.length ? el("section", {}, el("h4", { text: "Risks that cite it" }), el("div", {}, riskRefs.map((r) => linkChip(r.id, "#/risks/" + r.id, r.risk)))) : null,
        el("p", { class: "hint", text: `${traceRows} traceability rows cite this ADR.` })),
    });
  }
  function openOq(id) {
    const q = oqById(id); if (!q) return;
    const adrs = blockedBy(id);
    const risks = A.risks.filter((r) => r.source.includes(id) || r.mitigation.includes(id));
    Drawer.open({
      kicker: id.startsWith("A-") ? "Assumption" : "Open question", title: id, id: "oq-" + id, badges: [badge(adrs.length + " ADRs blocked", adrs.length ? "blocked" : "")],
      body: el("div", {},
        el("section", {}, el("h4", { text: "Question" }), para(q.text)),
        el("section", {}, el("h4", { text: q.who ? "Who can answer" : "Owner" }), para(q.who || q.owner || "")),
        q.source ? el("section", {}, el("h4", { text: "Source" }), para(q.source)) : null,
        q.validate ? el("section", {}, el("h4", { text: "How to validate" }), para(q.validate)) : null,
        el("section", {}, el("h4", { text: "Decisions waiting on it" }), adrs.length ? el("div", {}, adrs.map((a) => el("a", { class: "linkchip", href: "#", text: `ADR-${a.id} ${a.title}`, onclick: (e) => { e.preventDefault(); openAdr(a.id); } }))) : el("p", { class: "hint", text: "None." })),
        risks.length ? el("section", {}, el("h4", { text: "Related risks" }), el("div", {}, risks.map((r) => linkChip(r.id, "#/risks/" + r.id, r.risk)))) : null),
    });
  }
  Detail.adr = openAdr; Detail.oq = openOq;

  // ------------------------------------------------------------ view
  Views.adrs = {
    id: "adrs", title: "Decisions", group: "Explore",
    destroy() {},
    render(root, param) {
      let mode = "landscape", status = "all", areas = new Set(), q = "", self = this;
      root.append(el("div", { class: "view-head" }, el("h1", { text: "Decisions" }),
        el("p", { class: "lede", text: "24 proposed architecture decisions. None is accepted yet; 14 are blocked by open questions. See which questions unblock the most decisions, and test each trade-off by re-weighting its criteria." })));
      const modeRow = chipRow({ label: "View", value: mode, items: [{ id: "landscape", label: "Landscape" }, { id: "list", label: "List" }, { id: "plan", label: "Unblock plan" }], onChange: (v) => { mode = v; draw(); } });
      const stRow = chipRow({ label: "Status", value: status, items: [{ id: "all", label: "All", count: A.adrs.length }, { id: "proposed", label: "Proposed", count: A.adrs.filter((a) => a.status === "proposed").length },
        { id: "blocked", label: "Blocked", count: A.adrs.filter((a) => a.status === "blocked").length }], onChange: (v) => { status = v; apply(); } });
      const arRow = chipRow({ label: "Area", multi: true, value: areas, items: LANES.map((k) => ({ id: k, label: SYS[k].label, color: SYS[k].color, count: A.adrs.filter((a) => a.area === k).length })), onChange: apply });
      const search = el("input", { type: "search", placeholder: "Search decisions…", "aria-label": "Search decisions", oninput: (e) => { q = e.target.value.trim().toLowerCase(); apply(); } });
      const filters = el("div", { class: "filters" }, modeRow, stRow, arRow, search);
      const host = el("div"); root.append(filters, host);
      let applyFn = () => {};
      const match = (a) => (status === "all" || a.status === status) && (!areas.size || areas.has(a.area) || a.areas.some((k) => areas.has(k))) &&
        (!q || a.title.toLowerCase().includes(q) || a.id.includes(q) || a.search.includes(q));
      function apply() { applyFn(); }
      draw();
      if (param && adrById(param)) setTimeout(() => openAdr(param), 50);

      function draw() {
        host.replaceChildren();
        filters.hidden = false;
        if (mode === "list") list(); else if (mode === "plan") plan(); else landscape();
      }

      function list() {
        const rows = A.adrs.map((a) => Object.assign({}, a));
        const t = dataTable({ rows, maxHeight: "680px", onRow: (r) => openAdr(r.id), sortKey: "id", columns: [
          { key: "id", label: "No.", render: (a) => "ADR-" + a.id }, { key: "title", label: "Decision" },
          { key: "status", label: "Status", render: (a) => badge(a.status === "blocked" ? "Blocked" : "Proposed", a.status === "blocked" ? "blocked" : "solid") },
          { key: "area", label: "Area", render: (a) => a.areas.map((k) => sysBadge(k)) , sort: (a) => LANES.indexOf(a.area) },
          { key: "blockedBy", label: "Blocked by", render: (a) => (a.blockedBy.length ? a.blockedBy.join(", ") : "none"), sort: (a) => a.blockedBy.length },
          { key: "opts", label: "Options", cls: "num", render: (a) => a.options.length, sort: (a) => a.options.length }] });
        host.append(el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", {}, el("div", { class: "title", text: "All decisions" }), el("div", { class: "subtitle", text: "Click a row to open the record with its trade-off grid." }))), t));
        applyFn = () => t.setRows(rows.filter(match));
      }

      function plan() {
        filters.hidden = true;
        const ids = [...new Set(A.adrs.flatMap((a) => a.blockedBy))];
        const data = ids.map((id) => ({ id, n: blockedBy(id).length, q: oqById(id) || { text: "(not in the drivers table)" } })).sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
        const unblocked = A.adrs.filter((a) => a.status === "proposed" && !a.blockedBy.length);
        const holder = el("div");
        const fig = figure({ title: "Which answers unblock the most decisions", subtitle: `${data.length} open questions and assumptions block ${A.adrs.filter((a) => a.status === "blocked").length} decisions. Ask the long bars first.`,
          body: holder, table: () => dataTable({ rows: data.map((d) => ({ id: d.id, n: d.n, who: d.q.who || d.q.owner || "", text: d.q.text })), columns: [{ key: "id", label: "Question" }, { key: "n", label: "ADRs blocked", cls: "num" }, { key: "who", label: "Can answer" }, { key: "text", label: "Question" }] }) });
        const label = 330, left = label + 10, rowH = 30, Wd = 960, H = data.length * rowH + 30;
        const svg = d3.create("svg").attr("viewBox", `0 0 ${Wd} ${H}`).attr("role", "img").attr("aria-label", "Open questions ranked by decisions blocked");
        const x = d3.scaleLinear().domain([0, Math.max(...data.map((d) => d.n))]).range([0, Wd - left - 60]);
        svg.append("g").selectAll("line").data(d3.range(0, x.domain()[1] + 1)).enter().append("line").attr("class", "gridline").attr("x1", (d) => left + x(d)).attr("x2", (d) => left + x(d)).attr("y1", 0).attr("y2", H - 24);
        svg.append("g").selectAll("text").data(d3.range(0, x.domain()[1] + 1)).enter().append("text").attr("x", (d) => left + x(d)).attr("y", H - 8).attr("text-anchor", "middle").attr("class", "t2").style("font-size", "11px").text((d) => d);
        const rows = svg.append("g").selectAll("g").data(data).enter().append("g").attr("class", "mark").attr("tabindex", 0).attr("role", "button").attr("transform", (d, i) => `translate(0,${i * rowH + 4})`)
          .attr("aria-label", (d) => `${d.id}: blocks ${d.n} decisions`).on("click", (e, d) => openOq(d.id)).on("keydown", (e, d) => { if (e.key === "Enter") openOq(d.id); });
        rows.append("rect").attr("x", 0).attr("y", -3).attr("width", Wd).attr("height", rowH - 2).attr("fill", "transparent");
        rows.append("text").attr("x", label).attr("y", 14).attr("text-anchor", "end").style("font-size", "12px").text((d) => d.id);
        rows.append("text").attr("x", 0).attr("y", 14).style("font-size", "11.5px").attr("class", "t2").text((d) => (d.q.who ? d.q.who : d.q.owner || "").slice(0, 38));
        rows.append("path").attr("fill", "var(--s1)").attr("d", (d) => { const w = Math.max(6, x(d.n)), r = 4, y0 = 2, h = 18; return `M${left},${y0} h${w - r} a${r},${r} 0 0 1 ${r},${r} v${h - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${-(w - r)} z`; });
        rows.append("text").attr("x", (d) => left + Math.max(6, x(d.n)) + 8).attr("y", 15).style("font-size", "12px").style("font-weight", 600).text((d) => d.n);
        Tip.bind(rows, (d) => ({ title: d.id, rows: [{ label: "decisions blocked", value: String(d.n) }], foot: (d.q.text || "").slice(0, 160) + (d.q.text && d.q.text.length > 160 ? "…" : "") }));
        holder.append(el("div", { class: "stage", style: { padding: "8px" } }, svg.node()));
        host.append(fig, el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", {}, el("div", { class: "title", text: `${unblocked.length} decisions have no blocking question` }),
          el("div", { class: "subtitle", text: "Confirm these first. They are ready for Authority review as soon as they are discussed." }))),
          el("div", {}, unblocked.map((a) => el("a", { class: "linkchip", href: "#", text: `ADR-${a.id} ${a.title}`, onclick: (e) => { e.preventDefault(); openAdr(a.id); } })))));
        applyFn = () => {};
      }

      function landscape() {
        const nodes = [], links = [];
        const oqSet = [...new Set(A.adrs.flatMap((a) => a.blockedBy))];
        const lanes = LANES.map((k) => ({ k, list: A.adrs.filter((a) => a.area === k) })).filter((l) => l.list.length);
        const cols = (l) => (l.list.length > 6 ? 2 : 1), units = lanes.reduce((s, l) => s + cols(l), 0);
        const Wd = 1180, rowH = 84, top = 62, perMax = Math.max(...lanes.map((l) => Math.ceil(l.list.length / cols(l))));
        const bandY = top + perMax * rowH + 24, H = bandY + 96;
        let x0 = 0;
        lanes.forEach((l) => {
          l.w = (cols(l) / units) * Wd; l.x0 = x0; x0 += l.w;
          const c = cols(l), per = Math.ceil(l.list.length / c);
          l.list.forEach((a, i) => {
            const col = Math.floor(i / per), row = i % per;
            nodes.push({ id: "adr-" + a.id, t: "adr", a, area: a.area, x: l.x0 + (c === 1 ? l.w / 2 : l.w * (col ? 0.75 : 0.25)), y: top + row * rowH + 20 });
          });
        });
        const byAdr = new Map(nodes.map((n) => [n.a.id, n]));
        const oqNodes = oqSet.map((id) => {
          const linked = blockedBy(id).map((a) => byAdr.get(a.id).x);
          return { id: "oq-" + id, t: id.startsWith("A-") ? "as" : "oq", oq: id, x: linked.reduce((s, v) => s + v, 0) / linked.length };
        }).sort((a, b) => a.x - b.x);
        const gap = 56; let prev = -1e9;
        oqNodes.forEach((n) => { n.x = Math.max(n.x, prev + gap); prev = n.x; });
        const over = prev - (Wd - 30);
        if (over > 0) oqNodes.forEach((n, i) => { n.x -= over * ((i + 1) / oqNodes.length); });
        oqNodes.forEach((n, i) => { n.x = Math.max(30, n.x); n.y = bandY + 24 + (i % 2) * 44; nodes.push(n); });
        A.adrs.forEach((a) => a.blockedBy.forEach((q) => links.push({ source: byAdr.get(a.id), target: oqNodes.find((n) => n.oq === q) })));
        const svg = d3.create("svg").attr("viewBox", `0 0 ${Wd} ${H}`).attr("role", "group").attr("aria-label", "Decision landscape");
        lanes.forEach((l, i) => {
          if (i) svg.append("line").attr("class", "gridline").attr("x1", l.x0).attr("x2", l.x0).attr("y1", 30).attr("y2", bandY - 6);
          svg.append("rect").attr("x", l.x0 + 12).attr("y", 14).attr("width", 10).attr("height", 10).attr("rx", 2).style("fill", SYS[l.k].color);
          svg.append("text").attr("x", l.x0 + 28).attr("y", 23).style("font-size", "12px").style("font-weight", 600).text((l.k === "mds" ? "Datastore" : SYS[l.k].label) + " (" + l.list.length + ")");
        });
        svg.append("line").attr("class", "gridline").attr("x1", 0).attr("x2", Wd).attr("y1", bandY - 6).attr("y2", bandY - 6);
        svg.append("text").attr("x", 12).attr("y", bandY + 10).style("font-size", "12px").style("font-weight", 600).text("Open questions and assumptions that block decisions");
        const link = d3.linkVertical().x((p) => p.x).y((p) => p.y);
        const L = svg.append("g").selectAll("path").data(links).enter().append("path").attr("fill", "none").style("stroke", "var(--ink2)").style("stroke-width", 1.2).style("opacity", 0.5)
          .attr("d", (l) => link({ source: { x: l.source.x, y: l.source.y + 18 }, target: { x: l.target.x, y: l.target.y - 10 } }));
        const N = svg.append("g").selectAll("g").data(nodes).enter().append("g").attr("class", "mark").attr("tabindex", 0).attr("role", "button").attr("transform", (d) => `translate(${d.x},${d.y})`)
          .attr("aria-label", (d) => (d.t === "adr" ? `ADR ${d.a.id}: ${d.a.title}, ${d.a.status}` : `${d.oq}, blocks ${blockedBy(d.oq).length} decisions`));
        N.each(function (d) {
          const g = d3.select(this);
          if (d.t === "adr") {
            const c = SYS[d.area].color, blocked = d.a.status === "blocked";
            g.append("circle").attr("r", 17).style("fill", blocked ? "var(--surface)" : c).style("stroke", c).style("stroke-width", 3).style("stroke-dasharray", blocked ? "4 3" : null);
            g.append("text").attr("text-anchor", "middle").attr("y", 4).style("font-size", "11.5px").style("font-weight", 700).style("fill", blocked ? "var(--ink)" : d.area === "ana" ? "#0b0b0b" : "#ffffff").text(d.a.id.slice(2));
            const t = g.append("text").attr("text-anchor", "middle").style("font-size", "10.5px"), ls = wrapText(d.a.title, 21);
            ls.slice(0, 2).forEach((ln, i) => t.append("tspan").attr("x", 0).attr("y", 33 + i * 12).text(i === 1 && ls.length > 2 ? ln + "…" : ln));
          } else if (d.t === "oq") {
            g.append("rect").attr("x", -8).attr("y", -8).attr("width", 16).attr("height", 16).attr("transform", "rotate(45)").style("fill", "var(--ink2)").style("stroke", "var(--surface)").style("stroke-width", 2);
            g.append("text").attr("class", "halo").attr("text-anchor", "middle").attr("y", 22).style("font-size", "10.5px").text(d.oq);
          } else {
            g.append("rect").attr("x", -8).attr("y", -8).attr("width", 16).attr("height", 16).attr("rx", 3).style("fill", "var(--surface)").style("stroke", "var(--ink2)").style("stroke-width", 2);
            g.append("text").attr("class", "halo").attr("text-anchor", "middle").attr("y", 22).style("font-size", "10.5px").text(d.oq);
          }
        });
        Tip.bind(N, (d) => (d.t === "adr" ? { title: `ADR-${d.a.id}: ${d.a.title}`, rows: [{ label: "status", value: d.a.status === "blocked" ? "Proposed, blocked" : "Proposed" }, { label: "blocked by", value: d.a.blockedBy.join(", ") || "none" }], foot: "Click to open" }
          : { title: d.oq, rows: [{ label: "decisions blocked", value: String(blockedBy(d.oq).length) }], foot: ((oqById(d.oq) || {}).text || "").slice(0, 140) }));
        const nbrs = new Map(nodes.map((n) => [n.id, new Set([n.id])]));
        links.forEach((l) => { nbrs.get(l.source.id).add(l.target.id); nbrs.get(l.target.id).add(l.source.id); });
        const hl = (id) => {
          N.classed("dimmed", (d) => !!id && !nbrs.get(id).has(d.id));
          L.style("opacity", (l) => (id ? (l.source.id === id || l.target.id === id ? 1 : 0.05) : 0.5)).style("stroke-width", (l) => (id && (l.source.id === id || l.target.id === id) ? 2 : 1.2));
        };
        function applyFilter() {
          N.classed("dimmed", (d) => (d.t === "adr" ? !match(d.a) : !blockedBy(d.oq).some(match)));
          L.style("opacity", (l) => (match(l.source.a) ? 0.5 : 0.06));
        }
        N.on("pointerenter.h focus.h", (e, d) => hl(d.id)).on("pointerleave.h blur.h", () => { hl(null); applyFilter(); })
          .on("click", (e, d) => (d.t === "adr" ? openAdr(d.a.id) : openOq(d.oq))).on("keydown", (e, d) => { if (e.key === "Enter") (d.t === "adr" ? openAdr(d.a.id) : openOq(d.oq)); });
        applyFn = applyFilter;
        const fig = figure({ title: "Decision landscape", subtitle: "Each circle is an ADR, grouped by the system it mainly concerns. Diamonds are open questions and squares are assumptions that block decisions. Hover to trace links, click to open.",
          body: el("div", { class: "stage", style: { padding: "6px" } }, svg.node()),
          post: legend([{ label: "Proposed (filled)", color: "var(--ink)", round: true }, { label: "Blocked (dashed ring)", color: "var(--surface)", round: true }, { label: "◆ Open question", color: "var(--ink2)" }, { label: "□ Assumption", color: "var(--axis)" }]),
          table: () => dataTable({ maxHeight: "460px", onRow: (r) => openAdr(r.id), columns: [{ key: "id", label: "ADR", render: (a) => "ADR-" + a.id }, { key: "title", label: "Decision" }, { key: "status", label: "Status" }, { key: "bb", label: "Blocked by" }],
            rows: A.adrs.map((a) => ({ id: a.id, title: a.title, status: a.status, bb: a.blockedBy.join(", ") || "none" })) }) });
        host.append(fig);
        applyFilter();
      }
    },
  };
})();
