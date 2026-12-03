/* Overview: the headline numbers, readiness bars, top risks, the asks, navigation and a search across everything. */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};

  function buildIndex() {
    const idx = [];
    A.adrs.forEach((a) => idx.push({ type: "ADR", title: `ADR-${a.id} ${a.title}`, text: a.search, href: "#/adrs/" + a.id }));
    A.risks.forEach((r) => idx.push({ type: "Risk", title: `${r.id} ${r.risk.slice(0, 90)}`, text: (r.risk + " " + r.mitigation + " " + r.source).toLowerCase(), href: "#/risks/" + r.id }));
    A.openQuestions.forEach((q) => idx.push({ type: "Question", title: `${q.id} ${q.text.slice(0, 90)}`, text: (q.text + " " + q.who + " " + q.source).toLowerCase(), href: "#/drivers/questions" }));
    A.constraints.forEach((c) => idx.push({ type: "Constraint", title: `${c.id} ${c.text.slice(0, 90)}`, text: (c.text + " " + c.source).toLowerCase(), href: "#/drivers/constraints" }));
    A.qas.forEach((c) => idx.push({ type: "Scenario", title: `${c.id} ${c.attribute}: ${c.scenario.slice(0, 80)}`, text: (c.scenario + " " + c.measure).toLowerCase(), href: "#/drivers/scenarios" }));
    A.trace.forEach((g) => g.rows.forEach((r) => idx.push({ type: "Requirement", title: `${r.id} ${r.clause.slice(0, 80)}`, text: (r.id + " " + r.clause + " " + r.element + " " + r.interface).toLowerCase(), href: "#/trace/" + encodeURIComponent(r.id) })));
    A.flows.forEach((f) => idx.push({ type: "Flow", title: `${f.id} ${f.title}`, text: (f.title + " " + f.items.map((i) => i.text || "").join(" ")).toLowerCase(), href: "#/flows/" + f.id }));
    A.erds.forEach((e) => idx.push({ type: "Data model", title: `${e.id} ${e.title}`, text: (e.title + " " + e.entities.map((x) => x.name + " " + x.attrs.map((a) => a.name).join(" ")).join(" ")).toLowerCase(), href: "#/erd/" + e.id }));
    return idx;
  }

  Views.overview = {
    id: "overview", title: "Overview", group: "Start",
    render(root) {
      const blocked = A.adrs.filter((a) => a.status === "blocked").length, total = A.adrs.length;
      const diagrams = A.views.length + A.flows.length + A.erds.length + A.states.length;
      const rows = A.trace.flatMap((g) => g.rows);
      const high = A.risks.filter((r) => ({ L: 1, M: 2, H: 3 }[r.L] * { L: 1, M: 2, H: 3 }[r.I]) >= 6).length;
      root.append(el("div", { class: "view-head" }, el("h1", { text: "PACES 4 architecture explorer" }),
        el("p", { class: "lede" }, md("Interactive views of the architecture pack: diagrams, flows, data models, decisions, risks and traceability. Everything is drawn from the Markdown and Mermaid in `docs/architecture`, so it stays in step with the documents. Every element is a **hypothesis** until the Authority confirms it."))));

      // hero + readiness
      const hero = el("div", { class: "card" },
        el("div", { class: "hero", text: `${blocked} of ${total}` }),
        el("div", { style: { fontSize: "16px", margin: "4px 0 10px" }, text: "decisions are blocked by an open question" }),
        seg([{ label: "Proposed, can be confirmed now", value: total - blocked, color: "var(--cov-yes)" }, { label: "Proposed, blocked", value: blocked, color: "var(--cov-assume)" }]),
        legend([{ label: `Can be confirmed now (${total - blocked})`, color: "var(--cov-yes)" }, { label: `Blocked (${blocked})`, color: "var(--cov-assume)" }]),
        el("p", { class: "note" }, md("None of the 24 records is accepted. See which answers unblock the most in "), el("a", { href: "#/adrs", class: "linkchip", text: "Decisions → Unblock plan" })));
      const cov = ["Covered", "Partially covered", "Assumption only", "Not addressed", "Out of scope"], covCol = ["var(--cov-yes)", "var(--cov-part)", "var(--cov-assume)", "var(--cov-gap)", "var(--cov-out)"];
      const covCard = el("div", { class: "card" }, el("h3", { text: "Requirement coverage" }),
        el("p", { class: "hint", text: `${rows.length} indexed requirements` }),
        seg(cov.map((c, i) => ({ label: c, value: rows.filter((r) => r.status === c).length, color: covCol[i] }))),
        legend(cov.map((c, i) => ({ label: `${c} (${rows.filter((r) => r.status === c).length})`, color: covCol[i] }))),
        el("p", { class: "note" }, el("a", { href: "#/trace", class: "linkchip", text: "Open traceability →" })));
      root.append(el("div", { class: "grid", style: { gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", marginBottom: "16px" } }, hero, covCard));
      root.append(el("div", { class: "grid cols-4", style: { marginBottom: "16px" } },
        tile("Risks", String(A.risks.length), `${high} with a score of 6 or more`), tile("Diagrams", String(diagrams), `${A.views.length} architecture, ${A.flows.length} flows, ${A.erds.length} data, ${A.states.length} lifecycles`),
        tile("Open questions", String(A.openQuestions.length), `${A.assumptions.length} assumptions logged`), tile("Interfaces", String(A.integration.length), `${A.integration.filter((i) => /open|required/i.test(i.status)).length} not yet specified`)));

      // search
      const out = el("div", { style: { marginTop: "8px" } });
      const idx = buildIndex();
      const input = el("input", { type: "search", placeholder: "Search ADRs, risks, questions, requirements, flows, entities and attributes…", "aria-label": "Search everything", style: { width: "100%", maxWidth: "640px" },
        oninput: (e) => {
          const toks = e.target.value.toLowerCase().split(/\s+/).filter((t) => t.length > 1); out.replaceChildren();
          if (!toks.length) return;
          const hits = idx.map((i) => ({ i, s: toks.filter((t) => i.text.includes(t) || i.title.toLowerCase().includes(t)).length })).filter((h) => h.s === toks.length).slice(0, 14);
          if (!hits.length) out.append(el("p", { class: "hint", text: "No match." }));
          hits.forEach((h) => out.append(el("a", { class: "linkchip", style: { display: "block", margin: "0 0 4px", padding: "5px 10px" }, href: h.i.href }, el("span", { class: "hint", text: h.i.type + "  " }), h.i.title)));
        } });
      root.append(el("div", { class: "card" }, el("h3", { text: "Search everything" }), el("div", { style: { marginTop: "8px" } }, input), out));

      // risks + asks
      root.append(el("div", { class: "grid cols-2" },
        el("div", { class: "card" }, el("h3", { text: "Top five risks" }), el("p", { class: "hint" }, el("a", { href: "#/risks", class: "linkchip", text: "Open the heat grid →" })), el("ol", { style: { paddingLeft: "18px", margin: "8px 0 0" } }, A.readme.topRisks.map((t) => el("li", { style: { margin: "6px 0" } }, md(t))))),
        el("div", { class: "card" }, el("h3", { text: "Five answers most needed from the Authority" }), el("ol", { style: { paddingLeft: "18px", margin: "8px 0 0" } }, A.readme.asks.map((t) => el("li", { style: { margin: "6px 0" } }, md(t)))))));

      // navigation
      const go = [["#/arch", "Architecture", "C4 views, context map, deployment, lineage, interfaces and the decision map."], ["#/flows", "Flows", "Step through 13 sequences with alternate and failure paths."],
        ["#/erd", "Data models", "Entity cards per context with keys, relationships and attribute search."], ["#/states", "Lifecycles", "Walk the state machines for outcomes, lists, files, migration and accounts."],
        ["#/adrs", "Decisions", "ADR landscape, unblock plan and what-if trade-offs."], ["#/risks", "Risks", "Heat grid and ranked register with mitigations."],
        ["#/trace", "Traceability", "Coverage by group, gaps and the requirement matrix."], ["#/calc", "Lab", "Capacity and availability calculators."]];
      root.append(el("div", { class: "grid cols-4", style: { marginTop: "16px" } }, go.map(([h, t, d]) => el("a", { href: h, class: "tile", style: { textDecoration: "none" } }, el("div", { class: "tv", style: { fontSize: "17px" }, text: t }), el("div", { class: "ts", text: d })))));
      root.append(el("p", { class: "hint", style: { marginTop: "18px" } }, `Baseline ${A.meta.baseline}, analysed ${A.meta.analysed}. Data built ${A.meta.generated} from the documents at ${A.meta.gitHead}. Diagrams are drawn by this tool, not rendered from Mermaid, so layouts differ from the Markdown.`));
    },
  };
})();
