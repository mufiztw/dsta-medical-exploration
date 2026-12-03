/* Architecture view: C4 diagrams, context map, deployment and lineage, interfaces and the decision map.
   Every diagram is drawn from the Mermaid in docs/architecture (parsed into data.js). */
(function () {
  "use strict";
  const A = window.ARCH;
  window.Views = window.Views || {};

  const SHORT = {
    "ctx-l1": "System context", ctxmap: "Context map", "c-msi": "MSI", "c-mds": "Datastore", "c-lwbs": "LWBS",
    "c-ana": "Analytics", "c-mig": "Migration", "k-ctx": "patient-context", "k-core": "msi-core", "k-ic": "Pipeline",
    deploy: "Deployment", lineage: "Data lineage",
  };
  const GROUPS = [
    { label: "Overview", ids: ["ctx-l1", "ctxmap"] },
    { label: "Containers (C4 L2)", ids: ["c-msi", "c-mds", "c-lwbs", "c-ana", "c-mig"] },
    { label: "Components (C4 L3)", ids: ["k-ctx", "k-core", "k-ic"] },
    { label: "Platform and data", ids: ["deploy", "lineage"] },
  ];
  const KIND_LABEL = { ours: "Built by us", authority: "Authority or Synapxe", external: "External", store: "Data store", bus: "Queue or bus", person: "People" };

  // lineage uses its own class names; map them onto the common kinds
  A.views.forEach((v) => {
    if (v.id === "lineage") v.nodes.forEach((n) => { n.cls = { src: "auth", proc: "ours", store: "store", sink: "ext" }[n.cls] || n.cls; if (n.id === "lwbs" || n.id === "ana") n.cls = "ours"; });
  });

  function sysFor(view, n) {
    switch (view.id) {
      case "c-msi": case "k-ctx": case "k-core": return n.kind === "ours" ? "msi" : null;
      case "c-mds": case "k-ic": return n.kind === "ours" ? "mds" : null;
      case "c-lwbs": return n.kind === "ours" ? "lwbs" : null;
      case "c-ana": return n.kind === "ours" ? "ana" : null;
      case "c-mig": return n.kind === "ours" ? "mig" : null;
      case "ctx-l1": return { msi: "msi", lwbs: "lwbs", mds: "mds", ana: "ana", mig: "mig" }[n.id] || null;
      case "ctxmap": return { MSI: "msi", MDS: "mds", LW: "lwbs", AN: "ana" }[n.group] || (n.id === "G1" ? "mig" : null);
      case "lineage": return { msi: "msi", ic: "mds", raw: "mds", cur: "mds", srv: "mds", cat: "mds", lwbs: "lwbs", ana: "ana", mig: "mig" }[n.id] || null;
      default: return null;
    }
  }
  function slugsOf(n) {
    const L = n.label.toLowerCase(), out = new Set();
    (L.match(/[a-z0-9]+(?:-[a-z0-9]+)+/g) || []).forEach((h) => out.add(h));
    const head = L.split(/[:,(]/)[0].trim();
    if (head.length >= 5) out.add(head);
    return [...out].filter((s) => s.length >= 5 && !["micro-frontend", "read-only", "end-to-end", "system context", "ours"].includes(s));
  }
  const count = (hay, s) => hay.split(s).length - 1;
  function relatedAdrs(n) {
    const sl = slugsOf(n);
    return A.adrs.map((a) => ({ a, c: sl.reduce((s, x) => s + count(a.search, x), 0) })).filter((x) => x.c > 0).sort((x, y) => y.c - x.c);
  }
  function relatedFlows(n) {
    const sl = slugsOf(n);
    return A.flows.filter((f) => f.participants.some((p) => sl.some((s) => p.label.toLowerCase().includes(s))) ||
      f.items.some((i) => i.text && sl.some((s) => i.text.toLowerCase().includes(s))));
  }

  Views.arch = {
    id: "arch", title: "Architecture", group: "Explore",
    render(root, param) {
      const parts = (param || "").split("/");
      let mode = ["interfaces", "decisions"].includes(parts[0]) ? parts[0] : "diagrams";
      let viewId = A.views.some((v) => v.id === parts[0]) ? parts[0] : "ctx-l1";
      root.append(el("div", { class: "view-head" }, el("h1", { text: "Architecture" }),
        el("p", { class: "lede", text: "Explore the C4 views, bounded contexts, deployment and data lineage. Click an element for its connections, the decisions that shaped it and the flows it appears in." })));
      const modeRow = chipRow({ value: mode, items: [{ id: "diagrams", label: "Diagrams" }, { id: "interfaces", label: "Interfaces (" + A.integration.length + ")" }, { id: "decisions", label: "Decision map" }],
        onChange: (v) => { mode = v; location.hash = "#/arch/" + (v === "diagrams" ? viewId : v); } });
      root.append(el("div", { class: "filters" }, modeRow));
      const host = el("div");
      root.append(host);
      if (mode === "diagrams") diagrams(host, viewId);
      else if (mode === "interfaces") interfaces(host);
      else decisionMap(host);
    },
  };

  // ------------------------------------------------------------ diagrams
  function diagrams(host, startId) {
    let viewId = startId, ctl = null, kinds = new Set(Object.keys(KIND_LABEL)), query = "", labelsOn = true;
    const picker = el("div", { class: "filters", style: { marginTop: 0 } });
    const rowRefs = []; // one chip row per group; selecting in one clears the others
    GROUPS.forEach((g) => {
      const r = chipRow({ label: g.label, value: viewId, items: g.ids.map((id) => ({ id, label: SHORT[id] })),
        onChange: (id) => { viewId = id; history.replaceState(null, "", "#/arch/" + id); rowRefs.forEach((x) => x.set(id)); draw(); } });
      rowRefs.push(r); picker.append(r);
    });
    const fig = el("div"), notes = el("div");
    host.append(picker, fig, notes);

    function draw() {
      Drawer.close(); fig.replaceChildren(); notes.replaceChildren(); ctl = null;
      const v = A.views.find((x) => x.id === viewId);
      const nodes = v.nodes.map((n) => Object.assign({}, n, { kind: Graph.kindOf(n.cls) }));
      const used = [...new Set(nodes.map((n) => n.kind))];
      kinds = new Set(used);
      const kindRow = chipRow({ label: "Show", multi: true, value: kinds, items: used.map((k) => ({ id: k, label: KIND_LABEL[k], count: nodes.filter((n) => n.kind === k).length })), onChange: applyFilters });
      const search = el("input", { type: "search", placeholder: "Find an element…", "aria-label": "Find an element", oninput: (e) => { query = e.target.value.trim().toLowerCase(); applyFilters(); } });
      labelsOn = v.edges.length <= 18;
      const lab = el("button", { class: "btn", type: "button", "aria-pressed": String(labelsOn), title: "Labels always show for the focused element", text: "Edge labels", onclick: (e) => { labelsOn = !labelsOn; e.currentTarget.setAttribute("aria-pressed", labelsOn); ctl.setEdgeLabels(labelsOn); } });
      let focus = "all";
      const topGroups = v.groups.filter((g) => !g.parent);
      const focusRow = topGroups.length >= 3 && v.id !== "deploy"
        ? chipRow({ label: "Focus on", value: focus, items: [{ id: "all", label: "Everything" }].concat(topGroups.map((g) => ({ id: g.id, label: g.label.replace(/ and Integration Component/, "")}))),
          onChange: (id) => { focus = id; applyFilters(); } }) : null;
      const filters = el("div", { class: "filters" }, focusRow, kindRow, search, lab);
      const holder = el("div");
      const systems = [...new Set(nodes.map((n) => sysFor(v, n)).filter(Boolean))];
      const leg = el("div", { class: "legend" },
        systems.map((k) => el("span", { class: "key" }, el("span", { class: "sw", style: { background: SYS[k].color } }), SYS[k].label)),
        el("span", { class: "key" }, "Dashed border = external"), el("span", { class: "key" }, "Tinted card = Authority or Synapxe"),
        used.includes("store") ? el("span", { class: "key" }, "Cylinder = data store") : null, used.includes("bus") ? el("span", { class: "key" }, "Hexagon = queue or bus") : null);
      const f = figure({
        title: v.title, subtitle: `${v.kind}. Hypothesis unless the Sources line cites a requirement as Fact.`, body: holder, pre: el("div", {}, filters),
        post: leg,
        table: () => dataTable({ maxHeight: "460px", columns: [
          { key: "from", label: "From", render: (e) => labelOf(v, e.from) }, { key: "to", label: "To", render: (e) => labelOf(v, e.to) },
          { key: "label", label: "Label" }, { key: "dir", label: "Direction", render: (e) => (e.both ? "both ways" : "one way") + (e.dotted ? ", weak or async" : "") }],
          rows: v.edges.map((e) => Object.assign({}, e)) }),
      });
      fig.append(f);
      const allEdges = v.edges;
      ctl = Graph.mount(holder, {
        nodes, edges: allEdges, groups: v.groups, direction: v.direction, height: v.nodes.length > 16 ? 760 : 660, label: v.title, edgeLabels: labelsOn,
        accentOf: (n) => { const k = sysFor(v, n); return k ? SYS[k].color : null; },
        tooltip: (n) => ({ title: n.label, rows: [{ label: "kind", value: KIND_LABEL[n.kind] }, sysFor(v, n) ? { label: "system", value: SYS[sysFor(v, n)].label } : null,
          { label: "connections", value: String(Math.max(0, ctl.neighbors(n.id).size - 1)) }].filter(Boolean), foot: "Click for details" }),
        onSelect: (n) => (n ? openNode(v, n) : Drawer.close()),
      });
      let lastFocus = "all";
      function applyFilters() {
        const hide = new Set();
        ctl.nodes.forEach((n) => { if (!kinds.has(n.kind)) hide.add(n.id); });
        let subset = null; // what to zoom to: the chosen group; its neighbours stay visible around it
        if (focus !== "all") {
          const inGroup = new Set(ctl.nodes.filter((n) => n.group === focus).map((n) => n.id));
          subset = inGroup;
          const visible = new Set(inGroup);
          inGroup.forEach((id) => ctl.neighbors(id).forEach((x) => visible.add(x)));
          ctl.nodes.forEach((n) => { if (!visible.has(n.id)) hide.add(n.id); });
        }
        ctl.setHidden(hide);
        const hit = new Set(query ? ctl.nodes.filter((n) => n.label.toLowerCase().includes(query)).map((n) => n.id) : []);
        ctl.highlight(hit);
        if (focus !== lastFocus) { lastFocus = focus; ctl.fit(true, subset); }
      }
      v.notes.forEach((t) => notes.append(el("p", { class: "note" }, md(t))));
      // opening the drawer from another view's link
      document.addEventListener("drawerclose", () => ctl && ctl.select(null, false), { once: true });
    }
    function labelOf(v, id) { const n = v.nodes.find((x) => x.id === id); return n ? n.label : id; }
    function openNode(v, n) {
      const edgesOut = v.edges.filter((e) => e.from === n.id), edgesIn = v.edges.filter((e) => e.to === n.id);
      const adrs = relatedAdrs(n), flows = relatedFlows(n);
      const slugs = slugsOf(n);
      const dec = A.decisions.filter((d) => slugs.some((s) => d.element.toLowerCase().includes(s)));
      const lines = (list, key) => list.length ? el("ul", {}, list.map((e) => {
        const other = ctl.nodes.find((x) => x.id === e[key]);
        return el("li", {}, el("a", { href: "#", class: "linkchip", text: other ? other.label : e[key], onclick: (ev) => { ev.preventDefault(); ctl.select(e[key], true); } }),
          e.label ? el("span", { class: "hint", text: "  " + e.label }) : null);
      })) : el("p", { class: "hint", text: "None in this view." });
      const sys = sysFor(v, n);
      Drawer.open({
        kicker: "Diagram element · " + SHORT[v.id], title: n.label, id: n.id,
        badges: [badge(KIND_LABEL[n.kind], "solid"), sys ? sysBadge(sys) : null, n.group ? badge("group: " + (v.groups.find((g) => g.id === n.group) || {}).label, "") : null],
        body: el("div", {},
          el("section", {}, el("h4", { text: "Sends to" }), lines(edgesOut, "to")),
          el("section", {}, el("h4", { text: "Receives from" }), lines(edgesIn, "from")),
          el("section", {}, el("h4", { text: "Decisions that mention it" }),
            adrs.length ? el("div", {}, adrs.slice(0, 8).map((x) => linkChip("ADR-" + x.a.id + " " + x.a.title, "#/adrs/" + x.a.id, x.c + " mentions")),
              adrs.length > 8 ? el("span", { class: "hint", text: ` +${adrs.length - 8} more` }) : null) : el("p", { class: "hint", text: "No ADR names this element." })),
          el("section", {}, el("h4", { text: "Appears in flows" }),
            flows.length ? el("div", {}, flows.slice(0, 8).map((f) => linkChip(f.id + " " + f.title, "#/flows/" + f.id))) : el("p", { class: "hint", text: "Not in a sequence diagram." })),
          dec.length ? el("section", {}, el("h4", { text: "Decision-to-diagram table" }), el("ul", {}, dec.map((d) => el("li", {}, md(`${d.element}: ${d.adr}. ${d.status}`))))) : null,
          el("p", { class: "hint", text: "Related-decision matching uses the element name in the ADR text, so generic names can over-match." })),
      });
    }
    draw();
  }

  // ------------------------------------------------------------ interfaces
  const modeOf = (s) => (/^sync/i.test(s) ? "Sync" : /mixed/i.test(s) ? "Mixed" : "Async or batch");
  const statusOf = (s) => (/^fact/i.test(s) ? "Fact" : /^hypothesis/i.test(s) ? "Hypothesis" : /open|required/i.test(s) ? "Open" : "Other");
  function interfaces(host) {
    const rows = A.integration.map((r) => Object.assign({}, r, { m: modeOf(r.mode), st: statusOf(r.status) }));
    let fm = new Set(), fs = new Set(), q = "";
    const uniq = (k) => [...new Set(rows.map((r) => r[k]))];
    const tbl = el("div");
    function draw() {
      const list = rows.filter((r) => (!fm.size || fm.has(r.m)) && (!fs.size || fs.has(r.st)) &&
        (!q || (r.name + r.route + r.protocol + r.zone).toLowerCase().includes(q)));
      tbl.replaceChildren(dataTable({ rows: list, maxHeight: "560px", onRow: openRow, columns: [
        { key: "id", label: "ID", cls: "nowrap" }, { key: "name", label: "Interface" }, { key: "route", label: "Route", render: (r) => routeChips(r.route) },
        { key: "protocol", label: "Protocol" }, { key: "m", label: "Style" }, { key: "zone", label: "Network zone" },
        { key: "st", label: "Status", render: (r) => badge(r.status, r.st === "Fact" ? "ok" : r.st === "Open" ? "crit" : "") }] }));
      count.textContent = `${list.length} of ${rows.length} interfaces`;
    }
    const count = el("span", { class: "hint" });
    const modeChips = chipRow({ label: "Style", multi: true, value: fm, items: uniq("m").map((m) => ({ id: m, label: m, count: rows.filter((r) => r.m === m).length })), onChange: draw });
    const stChips = chipRow({ label: "Status", multi: true, value: fs, items: uniq("st").map((m) => ({ id: m, label: m, count: rows.filter((r) => r.st === m).length })), onChange: draw });
    const search = el("input", { type: "search", placeholder: "Search interfaces…", oninput: (e) => { q = e.target.value.toLowerCase(); draw(); } });
    const sm = seg(uniq("m").map((m, i) => ({ label: m, value: rows.filter((r) => r.m === m).length, color: ["var(--s1)", "var(--s2)", "var(--s3)"][i] })));
    host.append(
      el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", {}, el("div", { class: "title", text: "Interfaces" }),
        el("div", { class: "subtitle", text: "The integration view from 03-architecture.md. Rows marked Open are required but not yet specified by the Authority." }))),
        el("div", { class: "hint", text: "Style split" }), sm,
        legend(uniq("m").map((m, i) => ({ label: `${m} (${rows.filter((r) => r.m === m).length})`, color: ["var(--s1)", "var(--s2)", "var(--s3)"][i] }))),
        el("div", { class: "filters" }, modeChips, stChips, search, count), tbl));
    draw();
    function openRow(r) {
      Drawer.open({ kicker: "Interface " + r.id, title: r.name, badges: [badge(r.status, r.st === "Fact" ? "ok" : r.st === "Open" ? "crit" : ""), badge(r.m)],
        body: el("div", {}, [["Route", routeChips(r.route)], ["Protocol", r.protocol], ["Network zone", r.zone], ["Owner", r.owner], ["Data class", r.class], ["Source", md(r.source)]]
          .map(([k, v]) => el("section", {}, el("h4", { text: k }), el("div", {}, v)))) });
    }
    function routeChips(route) {
      const hops = route.split(/\s+to\s+/);
      const w = el("span", {});
      hops.forEach((h, i) => { if (i) w.append(" → "); w.append(el("strong", { text: h })); });
      return w;
    }
  }

  // ------------------------------------------------------------ decision map
  function decisionMap(host) {
    const rows = A.decisions.map((d) => ({ element: d.element, diagram: d.diagram, adr: d.adr, reqs: d.reqs, status: d.status, num: (d.adr.match(/\d{4}/) || [""])[0] }));
    host.append(el("div", { class: "card" }, el("div", { class: "card-head" }, el("div", {}, el("div", { class: "title", text: "Decision-to-diagram map" }),
      el("div", { class: "subtitle", text: "Which architectural element each ADR shapes, and which diagram shows it. Click a row to open the ADR." }))),
      dataTable({ rows, maxHeight: "620px", onRow: (r) => (location.hash = "#/adrs/" + r.num), columns: [
        { key: "element", label: "Element" }, { key: "diagram", label: "Diagram" },
        { key: "adr", label: "ADR", render: (r) => linkChip(r.adr, "#/adrs/" + r.num) }, { key: "reqs", label: "Requirement IDs", render: (r) => md(r.reqs) },
        { key: "status", label: "Status", render: (r) => badge(r.status, /blocked/i.test(r.status) ? "blocked" : "solid") }] })));
  }
})();
