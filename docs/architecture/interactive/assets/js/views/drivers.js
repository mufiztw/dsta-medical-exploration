/* Drivers view: hard constraints, quality scenarios, assumptions and open questions (from 01-drivers.md). */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};
  const basisOf = (s) => (/^fact/i.test(s) ? "Fact" : /assumption/i.test(s) ? "Assumption" : /hypothesis/i.test(s) ? "Hypothesis" : "Mixed");
  const WHO = [["DSTA", /DSTA|Authority/i], ["Synapxe or Epic", /Synapxe|Epic/i], ["MCC team", /MCC/i], ["Workshops", /workshop/i], ["Us", /\bUs\b/], ["Legal", /legal/i]];
  const blocked = (id) => A.adrs.filter((a) => a.blockedBy.includes(id));

  Views.drivers = {
    id: "drivers", title: "Drivers and questions", group: "Assure",
    render(root, param) {
      let tab = ["constraints", "scenarios", "assumptions", "questions"].includes(param) ? param : "constraints";
      root.append(el("div", { class: "view-head" }, el("h1", { text: "Drivers and questions" }),
        el("p", { class: "lede", text: "What the architecture must satisfy, what it assumes and what is still unanswered. Constraints come straight from the requirements; assumptions and open questions say who can settle them." })));
      const tabs = chipRow({ value: tab, items: [{ id: "constraints", label: "Constraints", count: A.constraints.length }, { id: "scenarios", label: "Quality scenarios", count: A.qas.length },
        { id: "assumptions", label: "Assumptions", count: A.assumptions.length }, { id: "questions", label: "Open questions", count: A.openQuestions.length }], onChange: (v) => { tab = v; history.replaceState(null, "", "#/drivers/" + v); draw(); } });
      root.append(el("div", { class: "filters" }, tabs));
      const host = el("div"); root.append(host);
      draw();

      function wrapCard(title, sub, body, extra) {
        return el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", {}, el("div", { class: "title", text: title }), el("div", { class: "subtitle", text: sub }))), extra || null, body);
      }
      function searchable(rows, columns, o) {
        let q = "";
        const t = dataTable(Object.assign({ rows, columns, maxHeight: "640px" }, o || {}));
        const s = el("input", { type: "search", placeholder: "Search…", "aria-label": "Search", oninput: (e) => { q = e.target.value.trim().toLowerCase(); t.setRows(rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q))); } });
        return { t, s };
      }
      function draw() {
        host.replaceChildren(); Drawer.close();
        if (tab === "constraints") {
          const { t, s } = searchable(A.constraints, [{ key: "id", label: "ID" }, { key: "text", label: "Constraint", render: (r) => md(r.text) }, { key: "source", label: "Source", render: (r) => md(r.source) }]);
          host.append(wrapCard("Hard constraints", "Fixed by the RFQ. A design that violates one is a finding, not a choice.", t, el("div", { class: "filters" }, s)));
        } else if (tab === "scenarios") {
          const rows = A.qas.map((r) => Object.assign({ b: basisOf(r.basis) }, r));
          const { t, s } = searchable(rows, [{ key: "id", label: "ID" }, { key: "attribute", label: "Attribute" }, { key: "scenario", label: "Scenario", render: (r) => md(r.scenario) }, { key: "measure", label: "Measure", render: (r) => md(r.measure) },
            { key: "b", label: "Basis", render: (r) => badge(r.basis.length > 28 ? r.b : r.basis, r.b === "Fact" ? "ok" : "") }]);
          host.append(wrapCard("Quality-attribute scenarios", "Source, stimulus, artefact, environment, response and measure, abridged. Numbers come from the requirements unless the basis says Assumption.", t, el("div", { class: "filters" }, s)));
        } else if (tab === "assumptions") {
          const { t, s } = searchable(A.assumptions, [{ key: "id", label: "ID" }, { key: "text", label: "Assumption", render: (r) => md(r.text) }, { key: "owner", label: "Owner" }, { key: "validate", label: "How to validate", render: (r) => md(r.validate) },
            { key: "adrs", label: "Blocks ADRs", sort: (r) => blocked(r.id).length, render: (r) => { const b = blocked(r.id); return b.length ? el("span", {}, b.map((a) => linkChip("ADR-" + a.id, "#/adrs/" + a.id))) : "none"; } }], { onRow: (r) => Detail.oq(r.id) });
          host.append(wrapCard("Assumptions", "Things the design takes as true until validated. Each has an owner and a way to check it.", t, el("div", { class: "filters" }, s)));
        } else {
          let who = new Set();
          const rows = A.openQuestions.map((r) => Object.assign({ n: blocked(r.id).length }, r));
          const { t, s } = searchable(rows, [{ key: "id", label: "ID" }, { key: "text", label: "Question", render: (r) => md(r.text) }, { key: "who", label: "Can answer" },
            { key: "n", label: "Blocks", cls: "num", render: (r) => (r.n ? badge(r.n + " ADR" + (r.n > 1 ? "s" : ""), "blocked") : "") }, { key: "source", label: "Source", render: (r) => md(r.source) }], { onRow: (r) => Detail.oq(r.id), sortKey: "n", sortDir: -1 });
          const apply = () => t.setRows(rows.filter((r) => !who.size || [...who].some((w) => WHO.find((x) => x[0] === w)[1].test(r.who))));
          const chips = chipRow({ label: "Can answer", multi: true, value: who, items: WHO.map(([k, re]) => ({ id: k, label: k, count: rows.filter((r) => re.test(r.who)).length })), onChange: apply });
          host.append(wrapCard("Open questions", "Deduplicated across the requirements. The Blocks column shows how many decisions wait on the answer.", t, el("div", { class: "filters" }, chips, s)));
        }
      }
    },
  };
})();
