/* Traceability view: coverage of requirements by architecture elements, per group, with drill-down. */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};
  const ST = [
    { id: "Covered", color: "var(--cov-yes)", ink: ["#ffffff", "#0b0b0b"] },
    { id: "Partially covered", color: "var(--cov-part)", ink: ["#0b0b0b", "#0b0b0b"] },
    { id: "Assumption only", color: "var(--cov-assume)", ink: ["#0b0b0b", "#ffffff"] },
    { id: "Not addressed", color: "var(--cov-gap)", ink: ["#ffffff", "#ffffff"] },
    { id: "Out of scope", color: "var(--cov-out)", ink: ["#191919", "#efefef"] },
  ];
  const stInfo = (id) => ST.find((s) => s.id === id);
  const rows = A.trace.flatMap((g) => g.rows.map((r) => Object.assign({ group: g.name }, r)));
  const short = (n) => n.replace("Medical Datastore and Integration Component", "Datastore and Integration").replace("Medical Analytics", "Analytics");

  function refChips(ref) {
    const out = [];
    (ref.match(/\bF\d+\b/g) || []).forEach((x) => out.push(linkChip(x, "#/flows/" + x)));
    (ref.match(/\bE\d+[ab]?\b/g) || []).forEach((x) => out.push(linkChip(x, "#/erd/" + x)));
    (ref.match(/\bS\d\b/g) || []).forEach((x) => out.push(linkChip(x, "#/states/" + x)));
    return out.length ? el("span", {}, out) : ref;
  }
  const adrChips = (cell) => { const ids = [...new Set(cell.match(/\d{4}/g) || [])]; return ids.length ? el("span", {}, ids.map((i) => linkChip("ADR-" + i, "#/adrs/" + i))) : cell; };
  const sbadge = (r) => badge(r.statusText.replace(/\s*\(.*$/, "") || r.status, r.status === "Covered" ? "ok" : r.status === "Not addressed" ? "crit" : "");

  Views.trace = {
    id: "trace", title: "Traceability", group: "Assure",
    render(root, param) {
      let groups = new Set(), sts = new Set(), q = param ? decodeURIComponent(param) : "";
      root.append(el("div", { class: "view-head" }, el("h1", { text: "Traceability" }),
        el("p", { class: "lede", text: "How well the architecture covers the requirements. The index groups the requirements that matter most for architecture; it is not a clause-by-clause copy. Click a bar segment to filter the matrix." })));
      const cnt = (s) => rows.filter((r) => r.status === s).length;
      root.append(el("div", { class: "grid cols-4", style: { marginBottom: "14px" } },
        tile("Requirements indexed", String(rows.length), `${A.trace.length} groups`), tile("Covered", `${cnt("Covered")} (${Math.round(100 * cnt("Covered") / rows.length)}%)`, "an element handles it"),
        tile("Partially covered", String(cnt("Partially covered")), "gaps or open questions remain"), tile("Not addressed", String(cnt("Not addressed")), "needs a design element")));

      // ---- coverage bars
      const chartHost = el("div");
      const adrHost = el("div");
      root.append(el("div", { class: "grid", style: { gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" } }, chartHost, adrHost));
      function drawChart() {
        chartHost.replaceChildren();
        const dark = Theme.isDark() ? 1 : 0, labelW = 190, W = 720, rowH = 42, H = A.trace.length * rowH + 20, plotW = W - labelW - 50;
        const maxN = Math.max(...A.trace.map((g) => g.rows.length));
        const x = d3.scaleLinear().domain([0, maxN]).range([0, plotW]);
        const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Requirement coverage by group");
        A.trace.forEach((g, gi) => {
          const y = gi * rowH + 8, gg = svg.append("g").attr("transform", `translate(0,${y})`);
          gg.append("text").attr("x", labelW - 10).attr("y", 20).attr("text-anchor", "end").style("font-size", "12.5px").text(short(g.name));
          let cx = labelW;
          ST.forEach((s) => {
            const n = g.rows.filter((r) => r.status === s.id).length; if (!n) return;
            const w = x(n), seg = gg.append("g").attr("class", "mark").attr("tabindex", 0).attr("role", "button").attr("aria-label", `${short(g.name)}: ${n} ${s.id}`);
            seg.append("rect").attr("x", cx).attr("y", 6).attr("width", Math.max(2, w - 2)).attr("height", 24).attr("rx", 4).style("fill", s.color);
            if (w >= 26) seg.append("text").attr("x", cx + (w - 2) / 2).attr("y", 23).attr("text-anchor", "middle").style("font-size", "12px").style("font-weight", 700).style("fill", s.ink[dark]).text(n);
            Tip.bind(seg, () => ({ title: short(g.name), rows: [{ label: s.id, value: `${n} of ${g.rows.length}`, color: s.color }, { label: "share", value: Math.round(100 * n / g.rows.length) + "%" }], foot: "Click to filter the matrix" }));
            seg.on("click", () => { groups = new Set([g.name]); sts = new Set([s.id]); gRow.set(groups); sRow.set(sts); applyFilters(); document.getElementById("trace-matrix").scrollIntoView({ behavior: "smooth", block: "start" }); })
              .on("keydown", (e) => { if (e.key === "Enter") seg.dispatch("click"); });
            cx += w;
          });
          gg.append("text").attr("x", cx + 8).attr("y", 23).attr("class", "t2").style("font-size", "11.5px").text(g.rows.length);
        });
        chartHost.append(figure({ title: "Coverage by requirement group", subtitle: "Segment width = number of requirements. Darkest blue = covered; lighter blue = partial or assumption-only; red = not addressed; gray = out of scope.",
          body: el("div", { class: "stage", style: { padding: "6px" } }, svg.node()),
          post: legend(ST.map((s) => ({ label: s.id + (s.id === "Not addressed" ? " ✕" : ""), color: s.color }))),
          table: () => dataTable({ columns: [{ key: "g", label: "Group" }].concat(ST.map((s) => ({ key: s.id, label: s.id, cls: "num" }))).concat([{ key: "t", label: "Total", cls: "num" }]),
            rows: A.trace.map((g) => Object.assign({ g: short(g.name), t: g.rows.length }, ...ST.map((s) => ({ [s.id]: g.rows.filter((r) => r.status === s.id).length })))) }) }));
      }
      document.addEventListener("themechange", drawChart);
      drawChart();

      // ---- ADR citation bars
      const cite = A.adrs.map((a) => ({ a, n: rows.filter((r) => (r.adr.match(/\d{4}/g) || []).includes(a.id)).length })).filter((d) => d.n).sort((x, y) => y.n - x.n).slice(0, 12);
      const aw = 480, arh = 28, ah = cite.length * arh + 14, ax = d3.scaleLinear().domain([0, cite[0].n]).range([0, aw - 270]);
      const asvg = d3.create("svg").attr("viewBox", `0 0 ${aw} ${ah}`).attr("role", "img").attr("aria-label", "ADRs by number of requirements citing them");
      const ar = asvg.append("g").selectAll("g").data(cite).enter().append("g").attr("class", "mark").attr("tabindex", 0).attr("role", "button").attr("transform", (d, i) => `translate(0,${i * arh + 4})`)
        .attr("aria-label", (d) => `ADR ${d.a.id}: ${d.n} requirements`).on("click", (e, d) => (location.hash = "#/adrs/" + d.a.id)).on("keydown", (e, d) => { if (e.key === "Enter") location.hash = "#/adrs/" + d.a.id; });
      ar.append("rect").attr("width", aw).attr("height", arh - 2).attr("fill", "transparent");
      ar.append("text").attr("x", 236).attr("y", 16).attr("text-anchor", "end").style("font-size", "11.5px").text((d) => `ADR-${d.a.id} ${d.a.title.length > 29 ? d.a.title.slice(0, 28) + "…" : d.a.title}`);
      ar.append("path").attr("fill", "var(--s1)").attr("d", (d) => { const w = Math.max(6, ax(d.n)), r = 4; return `M244,3 h${w - r} a${r},${r} 0 0 1 ${r},${r} v${arh - 2 * r - 8} a${r},${r} 0 0 1 ${-r},${r} h${-(w - r)} z`; });
      ar.append("text").attr("x", (d) => 244 + Math.max(6, ax(d.n)) + 6).attr("y", 16).style("font-size", "12px").style("font-weight", 600).text((d) => d.n);
      Tip.bind(ar, (d) => ({ title: `ADR-${d.a.id}: ${d.a.title}`, rows: [{ label: "requirements citing it", value: String(d.n) }], foot: "Click to open the record" }));
      adrHost.append(figure({ title: "Decisions that cover the most requirements", subtitle: "Number of indexed requirements whose row cites each ADR (top 12).", body: el("div", { class: "stage", style: { padding: "6px" } }, asvg.node()),
        table: () => dataTable({ columns: [{ key: "adr", label: "ADR" }, { key: "n", label: "Requirements", cls: "num" }], rows: cite.map((d) => ({ adr: `ADR-${d.a.id} ${d.a.title}`, n: d.n })) }) }));

      // ---- gaps
      root.append(el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", {}, el("div", { class: "title", text: "Gaps and unaddressed items" }),
        el("div", { class: "subtitle", text: "Requirements with no or partial architecture element, from the traceability document. Elements without a requirement are design choices justified by a driver." }))),
        el("ul", {}, A.gaps.map((g) => el("li", {}, md(g))))));

      // ---- matrix
      const gRow = chipRow({ label: "Group", multi: true, value: groups, items: A.trace.map((g) => ({ id: g.name, label: short(g.name), count: g.rows.length })), onChange: applyFilters });
      const sRow = chipRow({ label: "Status", multi: true, value: sts, items: ST.map((s) => ({ id: s.id, label: s.id, color: s.color, count: cnt(s.id) })), onChange: applyFilters });
      const search = el("input", { type: "search", value: q, placeholder: "Search ID, clause, element…", "aria-label": "Search requirements", oninput: (e) => { q = e.target.value.trim().toLowerCase(); applyFilters(); } });
      const countEl = el("span", { class: "hint" });
      const host = el("div");
      const matrix = el("div", { class: "card", id: "trace-matrix" }, el("div", { class: "card-head" }, el("div", {}, el("div", { class: "title", text: "Traceability matrix" }),
        el("div", { class: "subtitle", text: "Requirement to architecture element, interface, decision and diagram. Click a row for the full mapping." }))),
        el("div", { class: "filters" }, gRow, sRow, search, countEl), host);
      root.append(matrix);
      function applyFilters() {
        const ql = q.toLowerCase();
        const list = rows.filter((r) => (!groups.size || groups.has(r.group)) && (!sts.size || sts.has(r.status)) &&
          (!ql || (r.id + " " + r.clause + " " + r.element + " " + r.interface + " " + r.adr).toLowerCase().includes(ql)));
        countEl.textContent = `${list.length} of ${rows.length}`;
        host.replaceChildren(dataTable({ rows: list, maxHeight: "620px", onRow: openRow, columns: [
          { key: "id", label: "Requirement" }, { key: "clause", label: "Clause", render: (r) => md(r.clause) }, { key: "element", label: "Element", render: (r) => md(r.element) },
          { key: "interface", label: "Interface or event", render: (r) => md(r.interface) }, { key: "adr", label: "ADR", render: (r) => adrChips(r.adr), sort: (r) => r.adr },
          { key: "ref", label: "Diagram", render: (r) => refChips(r.ref), sort: (r) => r.ref }, { key: "status", label: "Status", render: sbadge, sort: (r) => ST.findIndex((s) => s.id === r.status) }] }));
      }
      function openRow(r) {
        Drawer.open({ kicker: "Requirement · " + short(r.group), title: r.id, badges: [sbadge(r)],
          body: el("div", {}, [["Source clause", r.clause], ["Architecture element", r.element], ["Interface or event", r.interface], ["Status note", r.statusText]].map(([k, v]) => v ? el("section", {}, el("h4", { text: k }), para(v)) : null),
            el("section", {}, el("h4", { text: "Decisions" }), adrChips(r.adr) || "none"), el("section", {}, el("h4", { text: "Diagrams" }), refChips(r.ref))) });
      }
      applyFilters();
    },
  };
})();
