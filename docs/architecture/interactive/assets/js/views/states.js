/* State models view: the 7 lifecycles from 07-state-models.md with a transition simulator. */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};
  const human = (s) => s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()).replace(/ (\w)/g, (m, c) => " " + c.toLowerCase());
  const FAIL = /fail|reject|cancel|quarantin|compensat|manual|escalat|suspend|delivery|park|deprov|pending|purged|deleted/i;
  let timer = null;

  Views.states = {
    id: "states", title: "Lifecycles", group: "Explore",
    destroy() { clearInterval(timer); timer = null; },
    render(root, param) {
      let cur = A.states.find((s) => s.id === param) || A.states[0], here = null, trail = [], ctl = null, panel = null;
      root.append(el("div", { class: "view-head" }, el("h1", { text: "Lifecycles" }),
        el("p", { class: "lede", text: "The stateful objects named in the requirements. Walk a lifecycle: click a state or fire a transition and see which moves are allowed next. A leading “!” marks failure or exception states." })));
      const picks = chipRow({ label: "Object", value: cur.id, items: A.states.map((s) => ({ id: s.id, label: s.id + " " + s.title })),
        onChange: (id) => { clearInterval(timer); cur = A.states.find((s) => s.id === id); history.replaceState(null, "", "#/states/" + id); draw(); } });
      root.append(el("div", { class: "filters" }, picks));
      const host = el("div"); root.append(host);
      draw();

      function draw() {
        host.replaceChildren(); here = null; trail = []; ctl = null;
        const names = cur.states;
        const finals = new Set(cur.finals);
        const nodes = names.map((s) => ({ id: s, label: (FAIL.test(s) ? "! " : "") + human(s), shape: "ellipse", cls: "", kind: "ours", isFail: FAIL.test(s), isFinal: finals.has(s) }));
        nodes.push({ id: "__start", label: "start", mark: "start", shape: "ellipse", cls: "", kind: "ours", fixedW: 18, fixedH: 18 });
        cur.finals.forEach((s) => nodes.push({ id: "__end_" + s, label: "end", mark: "end", shape: "ellipse", cls: "", kind: "ours", fixedW: 24, fixedH: 24 }));
        const edges = [{ from: "__start", to: cur.initial, label: "" }].concat(cur.transitions.map((t) => ({ from: t.from, to: t.to, label: t.label })),
          cur.finals.map((s) => ({ from: s, to: "__end_" + s, label: "" })));
        const holder = el("div");
        panel = el("div");
        const f = figure({
          title: `${cur.id}. ${cur.title}`, subtitle: `${names.length} states, ${cur.transitions.length} transitions. Initial: ${human(cur.initial)}. Terminal: ${cur.finals.map(human).join(", ")}.`,
          body: holder, post: el("div", {}, legend([{ label: "Normal state", color: "var(--axis)" }, { label: "Failure or exception (!)", color: "var(--cov-gap)" }, { label: "Terminal", color: "var(--ink)" }])),
          table: () => dataTable({ maxHeight: "460px", columns: [{ key: "from", label: "From", render: (t) => human(t.from) }, { key: "to", label: "To", render: (t) => human(t.to) }, { key: "label", label: "Trigger" }], rows: cur.transitions }),
        });
        host.append(f, panel);
        ctl = Graph.mount(holder, {
          nodes, edges, direction: "LR", height: 560, label: cur.title, shapeOf: () => "ellipse", sizing: { maxChars: 16, minW: 96, maxW: 150, padY: 24, charW: 6.6 },
          accentOf: (n) => (n.isFail ? "var(--cov-gap)" : n.isFinal ? "var(--ink)" : null),
          tooltip: (n) => ({ title: human(n.id), rows: [{ label: "moves out", value: String(cur.transitions.filter((t) => t.from === n.id).length) }, { label: "moves in", value: String(cur.transitions.filter((t) => t.to === n.id).length) }],
            foot: n.isFinal ? "Terminal state" : "Click to make this the current state" }),
          onSelect: (n) => { if (n && !n.mark) setHere(n.id, true); },
        });
        renderPanel();
      }
      function setHere(id, jump) {
        if (jump) trail = [];
        here = id; trail.push(id); ctl.select(id, false); renderPanel();
      }
      function renderPanel() {
        panel.replaceChildren();
        const out = here ? cur.transitions.filter((t) => t.from === here) : [];
        const sim = el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", {}, el("div", { class: "title", text: "Simulator" }),
          el("div", { class: "subtitle", text: "Pick a state in the diagram or start from the initial state, then fire transitions." }))));
        const bar = el("div", { class: "player" },
          el("button", { class: "btn", type: "button", text: "Start at initial", onclick: () => { clearInterval(timer); trail = []; setHere(cur.initial); } }),
          el("button", { class: "btn", type: "button", text: "Auto-walk", onclick: autoWalk }),
          el("button", { class: "btn", type: "button", text: "Reset", onclick: () => { clearInterval(timer); here = null; trail = []; ctl.select(null, false); renderPanel(); } }));
        sim.append(bar);
        if (here) {
          const terminal = cur.finals.includes(here);
          sim.append(el("div", { class: "narr" }, el("div", {}, el("span", { class: "nn", text: "Current state: " }), human(here), " ", terminal ? badge("terminal", "solid") : null, FAIL.test(here) ? badge("failure or exception", "crit") : null),
            el("div", { style: { marginTop: "6px" } }, out.length ? out.map((t) => el("button", { class: "btn", style: { margin: "0 6px 6px 0" }, type: "button", onclick: () => setHere(t.to) },
              "→ " + human(t.to), t.label ? el("span", { class: "hint", text: "  " + t.label }) : null)) : el("span", { class: "hint", text: terminal ? "No further transitions: this lifecycle has ended." : "No outgoing transitions defined." }))));
          sim.append(el("div", { class: "hint", text: "Path: " + trail.map(human).join(" → ") }));
        } else sim.append(el("div", { class: "narr" }, el("span", { class: "hint", text: "No state selected." })));
        panel.append(sim);
        if (cur.tables.length || cur.notes.length) {
          const rules = el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", { class: "title", text: "Who can trigger what, and the rules" })));
          cur.tables.forEach((t) => rules.append(dataTable({ maxHeight: "320px", columns: t.header.map((h, i) => ({ key: "c" + i, label: h, render: (r) => md(r["c" + i]) })),
            rows: t.rows.map((r) => Object.fromEntries(r.map((c, i) => ["c" + i, c]))) })));
          cur.notes.forEach((t) => rules.append(el("p", { class: "note" }, md(t))));
          const adrs = A.adrs.filter((a) => a.states.includes(cur.id));
          if (adrs.length) rules.append(el("p", { class: "note" }, "Decisions: ", adrs.map((a) => linkChip("ADR-" + a.id + " " + a.title, "#/adrs/" + a.id))));
          panel.append(rules);
        }
      }
      function autoWalk() {
        clearInterval(timer); trail = []; setHere(cur.initial); let n = 0;
        timer = setInterval(() => {
          const out = cur.transitions.filter((t) => t.from === here);
          if (!out.length || n++ > 14) { clearInterval(timer); return; }
          setHere(out[Math.floor(Math.random() * out.length)].to);
        }, 900);
      }
    },
  };
})();
