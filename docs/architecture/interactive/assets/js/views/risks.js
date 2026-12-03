/* Risks view: heat grid (likelihood x impact), ranked list, filters and detail drawer. */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};
  const LV = { L: 1, M: 2, H: 3 }, NAME = { L: "Low", M: "Medium", H: "High" };
  const CELL = { 1: "--h1", 2: "--h2", 3: "--h3", 4: "--h3", 6: "--h4", 9: "--h5" };
  const band = (s) => (s >= 6 ? "High" : s >= 3 ? "Medium" : "Low");
  A.risks.forEach((r) => { r.score = LV[r.L] * LV[r.I]; r.band = band(r.score); r.areas = areasOf(r.source); if (!r.areas.length) r.areas = ["shr"]; r.oqs = [...new Set((r.source + " " + r.mitigation + " " + r.risk).match(/OQ-[A-Z]+-?\d*/g) || [])]; });

  function openRisk(id) {
    const r = A.risks.find((x) => x.id === id); if (!r) return;
    Drawer.open({
      kicker: "Risk register", title: `${r.id}: ${r.risk.length > 90 ? r.risk.slice(0, 88) + "…" : r.risk}`, id: "risk-" + id,
      badges: [badge(`${r.band} (score ${r.score})`, r.score >= 6 ? "crit" : "solid"), badge("Likelihood " + NAME[r.L]), badge("Impact " + NAME[r.I]), r.areas.map((k) => sysBadge(k))],
      body: el("div", {},
        el("section", {}, el("h4", { text: "Risk" }), para(r.risk)),
        el("section", {}, el("h4", { text: "Mitigation" }), para(r.mitigation), r.adrs.length ? el("div", {}, r.adrs.map((a) => linkChip("ADR-" + a, "#/adrs/" + a))) : null),
        el("section", {}, el("h4", { text: "Owner" }), para(r.owner)),
        el("section", {}, el("h4", { text: "Trigger or review point" }), para(r.trigger)),
        el("section", {}, el("h4", { text: "Source" }), para(r.source)),
        r.oqs.length ? el("section", {}, el("h4", { text: "Related open questions" }), el("div", {}, r.oqs.map((q) => el("a", { class: "linkchip", href: "#", text: q, title: (A.openQuestions.find((x) => x.id === q) || {}).text || "", onclick: (e) => { e.preventDefault(); Detail.oq(q); } })))) : null,
        el("p", { class: "hint", text: "Score = likelihood x impact on a 1 to 3 scale (maximum 9). High 6 or more, Medium 3 to 4, Low 2 or less." })),
    });
  }
  Detail.risk = openRisk;

  Views.risks = {
    id: "risks", title: "Risks", group: "Explore",
    render(root, param) {
      let bandSel = "all", areas = new Set(), q = "", sortBy = "score";
      const highN = A.risks.filter((r) => r.score >= 6).length;
      root.append(el("div", { class: "view-head" }, el("h1", { text: "Risks" }),
        el("p", { class: "lede", text: "The 29 risks from the register, placed by likelihood and impact. Numbered markers are risk IDs. Click a marker or a row for mitigation, owner and trigger." })));
      root.append(el("div", { class: "grid cols-4", style: { marginBottom: "14px" } },
        tile("Risks in the register", String(A.risks.length), "from requirements and design"), tile("High score (6 or more)", String(highN), "act first"),
        tile("Medium (3 to 4)", String(A.risks.filter((r) => r.band === "Medium").length)), tile("Low (2 or less)", String(A.risks.filter((r) => r.band === "Low").length))));
      const bandRow = chipRow({ label: "Score", value: bandSel, items: [{ id: "all", label: "All" }, { id: "High", label: "High" }, { id: "Medium", label: "Medium" }, { id: "Low", label: "Low" }], onChange: (v) => { bandSel = v; apply(); } });
      const areaRow = chipRow({ label: "Area", multi: true, value: areas, items: Object.keys(SYS).map((k) => ({ id: k, label: k === "shr" ? "Shared or commercial" : SYS[k].label, color: SYS[k].color, count: A.risks.filter((r) => r.areas.includes(k)).length })), onChange: apply });
      const search = el("input", { type: "search", placeholder: "Search risks…", "aria-label": "Search risks", oninput: (e) => { q = e.target.value.trim().toLowerCase(); apply(); } });
      root.append(el("div", { class: "filters" }, bandRow, areaRow, search));
      const gridHost = el("div"), listHost = el("div");
      root.append(el("div", { class: "grid", style: { gridTemplateColumns: "minmax(0,1.1fr) minmax(0,1fr)" } }, gridHost, listHost));
      const match = (r) => (bandSel === "all" || r.band === bandSel) && (!areas.size || r.areas.some((k) => areas.has(k))) &&
        (!q || (r.id + r.risk + r.mitigation + r.owner + r.source).toLowerCase().includes(q));

      // ---- heat grid
      const W = 600, H = 470, ml = 74, mt = 14, cw = (W - ml - 10) / 3, ch = (H - mt - 46) / 3;
      const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "group").attr("aria-label", "Risk heat grid");
      const levels = ["L", "M", "H"];
      levels.forEach((imp, row) => levels.forEach((lik, col) => {
        const y = mt + (2 - row) * ch, x = ml + col * cw, s = LV[lik] * LV[imp];
        svg.append("rect").attr("class", "cell").attr("x", x + 2).attr("y", y + 2).attr("width", cw - 4).attr("height", ch - 4).attr("rx", 8).style("fill", `var(${CELL[s]})`);
        svg.append("text").attr("x", x + 10).attr("y", y + 18).style("font-size", "11px").style("fill", `var(--ht${CELL[s].slice(3)})`).style("opacity", 0.85).text(`score ${s}`);
      }));
      levels.forEach((l, i) => {
        svg.append("text").attr("x", ml + i * cw + cw / 2).attr("y", H - 22).attr("text-anchor", "middle").attr("class", "t2").style("font-size", "12px").text(NAME[l]);
        svg.append("text").attr("x", ml - 10).attr("y", mt + (2 - i) * ch + ch / 2 + 4).attr("text-anchor", "end").attr("class", "t2").style("font-size", "12px").text(NAME[l]);
      });
      svg.append("text").attr("x", ml + (3 * cw) / 2).attr("y", H - 4).attr("text-anchor", "middle").style("font-size", "12px").style("font-weight", 600).text("Likelihood");
      svg.append("text").attr("transform", `translate(14,${mt + (3 * ch) / 2}) rotate(-90)`).attr("text-anchor", "middle").style("font-size", "12px").style("font-weight", 600).text("Impact");
      const pts = [];
      levels.forEach((imp, row) => levels.forEach((lik, col) => {
        const inCell = A.risks.filter((r) => r.L === lik && r.I === imp);
        inCell.forEach((r, i) => { const per = Math.floor((cw - 26) / 29); r._x = ml + col * cw + 22 + (i % per) * 29; r._y = mt + (2 - row) * ch + 42 + Math.floor(i / per) * 29; pts.push(r); });
      }));
      const mk = svg.append("g").selectAll("g").data(pts).enter().append("g").attr("class", "mark").attr("transform", (r) => `translate(${r._x},${r._y})`).attr("tabindex", 0).attr("role", "button")
        .attr("aria-label", (r) => `${r.id}, ${r.band}, likelihood ${NAME[r.L]}, impact ${NAME[r.I]}`);
      mk.append("circle").attr("r", 12.5).style("fill", "var(--surface)").style("stroke", "var(--ink)").style("stroke-width", 1.6);
      mk.append("text").attr("text-anchor", "middle").attr("y", 3.5).style("font-size", "10px").style("font-weight", 700).text((r) => r.id.slice(2));
      Tip.bind(mk, (r) => ({ title: `${r.id}: ${r.risk.length > 110 ? r.risk.slice(0, 108) + "…" : r.risk}`, rows: [{ label: "score", value: `${r.score} (${r.band})` }, { label: "owner", value: r.owner }], foot: "Click for mitigation and trigger" }));
      mk.on("click", (e, r) => openRisk(r.id)).on("keydown", (e, r) => { if (e.key === "Enter") openRisk(r.id); });
      gridHost.append(figure({
        title: "Heat grid", subtitle: "Stronger colour means more exposure (darker in light mode, lighter in dark mode). Markers show risk numbers; filters dim what does not match.", body: el("div", { class: "stage" }, svg.node()),
        post: legend([{ label: "Cell colour = likelihood x impact (light to dark)", color: "var(--h3)" }, { label: "Marker = risk number", color: "var(--surface)", round: true }]),
        table: () => dataTable({ maxHeight: "480px", onRow: (r) => openRisk(r.id), columns: [{ key: "id", label: "ID" }, { key: "risk", label: "Risk" }, { key: "L", label: "L" }, { key: "I", label: "I" }, { key: "score", label: "Score", cls: "num" }, { key: "owner", label: "Owner" }, { key: "mitigation", label: "Mitigation" }], rows: A.risks, sortKey: "score", sortDir: -1 }),
      }));

      // ---- ranked list
      const listBody = el("div", { style: { maxHeight: "560px", overflow: "auto" } });
      const sortRow = chipRow({ label: "Sort", value: sortBy, items: [{ id: "score", label: "By score" }, { id: "id", label: "By ID" }], onChange: (v) => { sortBy = v; drawList(); } });
      listHost.append(figure({ title: "Ranked list", subtitle: "Bar length = score (maximum 9).", pre: el("div", { class: "filters", style: { margin: "0 0 8px" } }, sortRow), body: listBody }));
      function drawList() {
        const rows = A.risks.filter(match).sort(sortBy === "score" ? (a, b) => b.score - a.score || a.id.localeCompare(b.id, undefined, { numeric: true }) : (a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
        listBody.replaceChildren();
        if (!rows.length) listBody.append(el("div", { class: "empty", text: "No risks match the filters." }));
        rows.forEach((r) => {
          const row = el("div", { class: "mark", tabindex: 0, role: "button", style: { display: "grid", gridTemplateColumns: "44px minmax(0,1fr) 112px", gap: "10px", alignItems: "center", padding: "6px 4px", borderBottom: "1px solid var(--grid)", cursor: "pointer" },
            "aria-label": `${r.id}, score ${r.score}: ${r.risk}`, onclick: () => openRisk(r.id), onkeydown: (e) => { if (e.key === "Enter") openRisk(r.id); } },
            el("strong", { text: r.id }), el("span", { style: { fontSize: "12.5px" }, text: r.risk.length > 96 ? r.risk.slice(0, 94) + "…" : r.risk }),
            el("div", { style: { display: "flex", alignItems: "center", gap: "6px" } }, el("div", { style: { height: "9px", width: (r.score / 9 * 80) + "px", background: "var(--s1)", borderRadius: "0 4px 4px 0" } }), el("span", { style: { fontWeight: 600, fontSize: "12px" }, text: r.score })));
          row.addEventListener("pointerenter", (e) => Tip.show(e, { title: r.id, rows: [{ label: "score", value: `${r.score} (${r.band})` }, { label: "owner", value: r.owner }] }));
          row.addEventListener("pointerleave", Tip.hide);
          listBody.append(row);
        });
      }
      function apply() { mk.classed("dimmed", (r) => !match(r)); drawList(); }
      apply();
      if (param) setTimeout(() => openRisk(param), 50);
    },
  };
})();
