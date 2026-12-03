/* Shared helpers: DOM, tooltip, drawer, tables, chips, figure cards, theme, system colours.
   Labels and names come from the docs; everything is inserted with textContent / createTextNode. */
(function () {
  "use strict";
  const SVGNS = "http://www.w3.org/2000/svg";

  // ---------------------------------------------------------------- DOM
  function setAttrs(e, attrs) {
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") e.setAttribute("class", v);
      else if (k === "text") e.textContent = v;
      else if (k === "style" && typeof v === "object") Object.assign(e.style, v);
      else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
      else if (k === "dataset") Object.assign(e.dataset, v);
      else e.setAttribute(k, v === true ? "" : v);
    }
  }
  function append(e, kids) {
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false) continue;
      e.append(k.nodeType ? k : document.createTextNode(String(k)));
    }
    return e;
  }
  function el(tag, attrs, ...kids) { const e = document.createElement(tag); setAttrs(e, attrs); return append(e, kids); }
  function S(tag, attrs, ...kids) { const e = document.createElementNS(SVGNS, tag); setAttrs(e, attrs); return append(e, kids); }
  /** Inline markdown (code and bold) as DOM nodes, never innerHTML. */
  function md(s) {
    const frag = document.createDocumentFragment();
    String(s == null ? "" : s).split(/(`[^`]+`|\*\*[^*]+\*\*)/).forEach((p) => {
      if (!p) return;
      if (p[0] === "`") frag.append(el("code", { text: p.slice(1, -1) }));
      else if (p.startsWith("**")) frag.append(el("strong", { text: p.slice(2, -2) }));
      else frag.append(document.createTextNode(p));
    });
    return frag;
  }
  function para(s) { return el("p", {}, md(s)); }
  const fmt = (n) => Number(n).toLocaleString("en-US", { maximumFractionDigits: 1 });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function wrapText(str, max) {
    const words = String(str).split(/\s+/).flatMap((w) => (w.length > max ? w.split(/(?<=-)/) : [w])), lines = [];
    let cur = "";
    words.forEach((w) => {
      if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
    });
    if (cur) lines.push(cur);
    return lines;
  }

  // ---------------------------------------------------------------- systems
  const SYS = {
    msi: { key: "msi", label: "MSI", color: "var(--c-msi)" },
    lwbs: { key: "lwbs", label: "LWBS", color: "var(--c-lwbs)" },
    mds: { key: "mds", label: "Datastore and Integration", color: "var(--c-mds)" },
    ana: { key: "ana", label: "Analytics", color: "var(--c-ana)" },
    mig: { key: "mig", label: "Migration", color: "var(--c-mig)" },
    shr: { key: "shr", label: "Shared", color: "var(--c-shr)" },
  };
  const PREFIX = { MSI: "msi", LWBS: "lwbs", MDS: "mds", ANA: "ana", MIG: "mig", SHR: "shr" };
  function areasOf(text) {
    const out = [];
    (String(text || "").match(/\b(MSI|LWBS|MDS|ANA|MIG|SHR)-/g) || []).forEach((m) => {
      const k = PREFIX[m.slice(0, -1)];
      if (!out.includes(k)) out.push(k);
    });
    return out;
  }
  /** Which system a diagram participant or node label belongs to (null = Authority, external or person). */
  function sysOfLabel(label) {
    const s = String(label).toLowerCase();
    if (/lwbs/.test(s)) return "lwbs";
    if (/paces 3|migration|staging|decrypt|convert and|trial|reconciliation:|reconcil/.test(s) && !/ngemr/.test(s)) return "mig";
    if (/analytics|ana-|warehouse|bi tool|bi and|semantic|self-service|ana /.test(s)) return "ana";
    if (/ic-|mds|datastore|integration component|curated|raw zone|ingest|interface registry|serving|catalogue|delivery queue|routing/.test(s)) return "mds";
    if (/msi|patient-context|patient context|audit|patient-list|patient list|access-admin|shell|cds|outbox|lease|forms|approvals|records|session|launch|encounter snapshot/.test(s)) return "msi";
    return null;
  }
  function sysBadge(k) {
    const s = SYS[k];
    return el("span", { class: "badge sys", style: { "--bc": s.color }, text: s.label });
  }

  // ---------------------------------------------------------------- tooltip
  const tipEl = el("div", { class: "tip", role: "tooltip" });
  if (document.body) document.body.append(tipEl); else document.addEventListener("DOMContentLoaded", () => document.body.append(tipEl));
  const Tip = {
    fill(c) {
      tipEl.replaceChildren();
      if (c.title) tipEl.append(el("div", { class: "tt", text: c.title }));
      (c.rows || []).forEach((r) => {
        const row = el("div", { class: "tr" });
        if (r.color) row.append(el("span", { class: "ln", style: { background: r.color } }));
        row.append(el("span", { class: "v", text: r.value }), el("span", { class: "k", text: r.label || "" }));
        tipEl.append(row);
      });
      if (c.foot) tipEl.append(el("div", { class: "tf", text: c.foot }));
    },
    place(x, y) {
      const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
      let left = x + 14, top = y + 14;
      if (left + w > innerWidth - 8) left = x - w - 14;
      if (top + h > innerHeight - 8) top = y - h - 14;
      tipEl.style.left = Math.max(8, left) + "px"; tipEl.style.top = Math.max(8, top) + "px";
    },
    show(evt, c) { Tip.fill(c); tipEl.classList.add("on"); Tip.place(evt.clientX, evt.clientY); },
    atEl(node, c) {
      Tip.fill(c); tipEl.classList.add("on");
      const r = node.getBoundingClientRect(); Tip.place(r.right, r.top);
    },
    hide() { tipEl.classList.remove("on"); },
    /** Bind hover, move and keyboard focus on a d3 selection. get(d) returns {title, rows, foot}. */
    bind(sel, get) {
      sel.on("pointerenter.tip pointermove.tip", (e, d) => Tip.show(e, get(d)))
        .on("pointerleave.tip", Tip.hide)
        .on("focus.tip", (e, d) => Tip.atEl(e.currentTarget, get(d)))
        .on("blur.tip", Tip.hide);
    },
  };

  // ---------------------------------------------------------------- drawer
  const drawerEl = el("aside", { class: "drawer", "aria-label": "Details", role: "complementary" });
  const Drawer = {
    open(o) {
      drawerEl.replaceChildren(
        el("div", { class: "drawer-head" },
          el("div", {}, el("div", { class: "kicker", text: o.kicker || "" }), el("h2", { text: o.title || "" }),
            o.badges ? el("div", { class: "badges", style: { marginTop: "6px" } }, o.badges) : null),
          el("button", { class: "btn icon x", "aria-label": "Close details", text: "✕", onclick: Drawer.close })),
        el("div", { class: "drawer-body" }, o.body));
      drawerEl.classList.add("open");
      drawerEl.querySelector(".drawer-body").scrollTop = 0;
      Drawer.current = o.id || true;
    },
    close() { drawerEl.classList.remove("open"); Drawer.current = null; document.dispatchEvent(new Event("drawerclose")); },
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { Drawer.close(); Tip.hide(); } });
  if (document.body) document.body.append(drawerEl); else document.addEventListener("DOMContentLoaded", () => document.body.append(drawerEl));
  const Detail = {}; // views register: Detail.adr(id), Detail.risk(id), Detail.oq(id)

  // ---------------------------------------------------------------- widgets
  function badge(text, cls) { return el("span", { class: "badge " + (cls || ""), text }); }
  function linkChip(text, href, title) {
    return el("a", { class: "linkchip", href, title: title || "" , text });
  }
  function tile(label, value, sub) {
    return el("div", { class: "tile" }, el("div", { class: "tl", text: label }), el("div", { class: "tv", text: value }),
      sub ? el("div", { class: "ts", text: sub }) : null);
  }
  /** Chip row. items: [{id,label,color,count}]. multi uses a Set, otherwise a single id. */
  function chipRow(o) {
    const wrap = el("div", { class: "fgroup" });
    if (o.label) wrap.append(el("span", { class: "flabel", text: o.label }));
    const btns = new Map();
    function sync() { btns.forEach((b, id) => b.setAttribute("aria-pressed", o.multi ? o.value.has(id) : o.value === id)); }
    o.items.forEach((it) => {
      const b = el("button", { class: "chip", type: "button", "aria-pressed": "false", title: it.title || "" },
        it.color ? el("span", { class: "dot", style: { background: it.color } }) : null, it.label,
        it.count != null ? el("span", { class: "n", text: it.count }) : null);
      b.addEventListener("click", () => {
        if (o.multi) { o.value.has(it.id) ? o.value.delete(it.id) : o.value.add(it.id); } else o.value = it.id;
        sync(); o.onChange && o.onChange(o.value);
      });
      btns.set(it.id, b); wrap.append(b);
    });
    sync();
    wrap.set = (v) => { o.value = v; sync(); };
    return wrap;
  }
  function legend(items) {
    return el("div", { class: "legend" }, items.map((i) =>
      el("span", { class: "key" }, el("span", { class: i.line ? "ln" : "sw", style: { background: i.color, borderRadius: i.round ? "50%" : null } }), i.label)));
  }
  /** Sortable table. columns: [{key,label,render,sort,cls}], onRow(row) makes rows focusable. */
  function dataTable(o) {
    let rows = o.rows.slice(), sortKey = o.sortKey || null, dir = o.sortDir || 1;
    const tbody = el("tbody"), thead = el("tr");
    const wrap = el("div", { class: "tablewrap", style: o.maxHeight ? { maxHeight: o.maxHeight } : null },
      el("table", { class: "data" }, el("thead", {}, thead), tbody));
    function draw() {
      const col = o.columns.find((c) => c.key === sortKey);
      if (col) rows.sort((a, b) => {
        const x = (col.sort || ((r) => r[col.key]))(a), y = (col.sort || ((r) => r[col.key]))(b);
        return (x < y ? -1 : x > y ? 1 : 0) * dir;
      });
      tbody.replaceChildren();
      if (!rows.length) tbody.append(el("tr", {}, el("td", { colspan: o.columns.length, class: "empty", text: o.empty || "Nothing matches the current filters." })));
      rows.forEach((r) => {
        const tr = el("tr", o.onRow ? { tabindex: 0, role: "button" } : {});
        o.columns.forEach((c) => {
          const v = c.render ? c.render(r) : r[c.key];
          tr.append(el("td", { class: c.cls || "" }, v == null ? "" : v));
        });
        if (o.onRow) {
          tr.addEventListener("click", (e) => { if (!e.target.closest("a,button")) o.onRow(r); });
          tr.addEventListener("keydown", (e) => { if (e.key === "Enter") o.onRow(r); });
        }
        tbody.append(tr);
      });
      thead.querySelectorAll("th").forEach((th) => th.setAttribute("aria-sort", th.dataset.key === sortKey ? (dir > 0 ? "ascending" : "descending") : "none"));
    }
    o.columns.forEach((c) => {
      const th = el("th", { class: c.cls || "", dataset: { key: c.key }, "data-sort": c.sortable === false ? null : "1", scope: "col" }, c.label);
      if (c.sortable !== false) th.addEventListener("click", () => { dir = sortKey === c.key ? -dir : 1; sortKey = c.key; draw(); });
      thead.append(th);
    });
    wrap.setRows = (r) => { rows = r.slice(); draw(); };
    draw();
    return wrap;
  }
  /** Figure card with a table-view twin (the accessible equivalent of every chart). */
  function figure(o) {
    const body = el("div", { class: "fig-body" }, o.body);
    const tableHost = el("div", { hidden: true });
    let built = false;
    const toggle = el("button", { class: "btn", type: "button", "aria-pressed": "false", text: "Table view" });
    toggle.addEventListener("click", () => {
      const on = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", on);
      if (on && !built && o.table) { tableHost.append(o.table()); built = true; }
      tableHost.hidden = !on; body.hidden = on;
    });
    const f = el("figure", { class: "card", style: { margin: "0 0 16px" } },
      el("div", { class: "card-head" },
        el("div", {}, el("div", { class: "title", text: o.title }), o.subtitle ? el("div", { class: "subtitle" }, md(o.subtitle)) : null),
        el("div", { class: "actions" }, o.actions || [], o.table ? toggle : null)),
      o.pre || null, body, tableHost, o.post || null);
    f.refreshTable = () => { tableHost.replaceChildren(); built = false; if (toggle.getAttribute("aria-pressed") === "true" && o.table) { tableHost.append(o.table()); built = true; } };
    return f;
  }
  function seg(parts) {
    const total = parts.reduce((s, p) => s + p.value, 0) || 1;
    return el("div", { class: "seg", role: "img", "aria-label": parts.map((p) => `${p.label} ${p.value}`).join(", ") },
      parts.filter((p) => p.value > 0).map((p) => el("span", { style: { width: (100 * p.value / total) + "%", background: p.color }, title: `${p.label}: ${p.value}` })));
  }

  // ---------------------------------------------------------------- theme
  const Theme = {
    init() {
      let saved = null;
      try { saved = localStorage.getItem("arch-theme"); } catch (e) { /* storage may be blocked */ }
      if (saved) document.documentElement.dataset.theme = saved;
    },
    isDark() {
      const t = document.documentElement.dataset.theme;
      return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    },
    toggle() {
      const next = Theme.isDark() ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("arch-theme", next); } catch (e) { /* ignore */ }
      document.dispatchEvent(new Event("themechange"));
    },
  };
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  // errors surface on the page so a broken view is never silent
  window.addEventListener("error", (e) => {
    let box = document.getElementById("errors");
    if (!box) { box = el("div", { id: "errors", class: "errors" }); document.body.prepend(box); }
    box.append(`${e.message} (${(e.filename || "").split("/").pop()}:${e.lineno})\n`);
  });

  Object.assign(window, { el, S, md, para, fmt, clamp, wrapText, SYS, PREFIX, areasOf, sysOfLabel, sysBadge, Tip, Drawer, Detail,
    badge, linkChip, tile, chipRow, legend, dataTable, figure, seg, Theme, cssVar });
})();
