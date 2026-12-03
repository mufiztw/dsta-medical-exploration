/* App shell: hash router, navigation, theme toggle. Routes look like #/adrs/0003 or #/flows/F3. */
(function () {
  "use strict";
  const ORDER = [
    ["Start", ["overview"]],
    ["Explore", ["arch", "flows", "erd", "states", "adrs"]],
    ["Assure", ["risks", "trace", "calc", "drivers"]],
  ];
  const nav = document.getElementById("nav"), main = document.getElementById("view");
  const links = new Map();
  ORDER.forEach(([group, ids]) => {
    nav.append(el("div", { class: "group", text: group }));
    ids.forEach((id) => {
      const v = Views[id];
      const a = el("a", { href: "#/" + id, text: v.title }); links.set(id, a); nav.append(a);
    });
  });

  let current = null;
  function route() {
    const m = location.hash.replace(/^#\/?/, "").split("/");
    const id = Views[m[0]] ? m[0] : "overview", param = m.slice(1).join("/") || null;
    // links to a decision or risk from inside the same view just open its drawer
    if (current === id && param && ((id === "adrs" && Detail.adr) || (id === "risks" && Detail.risk))) {
      return id === "adrs" ? Detail.adr(param) : Detail.risk(param);
    }
    if (current && Views[current].destroy) Views[current].destroy();
    Drawer.close(); Tip.hide();
    current = id;
    links.forEach((a, k) => (k === id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    main.replaceChildren();
    const root = el("div", { class: "view-root" });
    main.append(root);
    try { Views[id].render(root, param); } catch (e) { root.append(el("div", { class: "errors", text: "This view failed to render: " + e.message + "\n" + (e.stack || "") })); throw e; }
    document.title = Views[id].title + " · PACES 4 architecture explorer";
    if (!param) scrollTo({ top: 0 });
    main.focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", route);

  const themeBtn = document.getElementById("theme");
  const label = () => (themeBtn.textContent = Theme.isDark() ? "Light mode" : "Dark mode");
  themeBtn.addEventListener("click", () => { Theme.toggle(); label(); });
  label();
  document.getElementById("baseline").textContent = `Baseline ${ARCH.meta.baseline} · ${ARCH.meta.analysed}`;
  route();
})();
