/* Lab view: capacity and availability calculators behind the numbers in 01-drivers.md.
   All inputs are assumptions you can change; the documented base cases are one click away. */
(function () {
  "use strict";
  window.Views = window.Views || {};
  const MIN30 = 30 * 24 * 60; // minutes in 30 days

  function slider(o) {
    const out = el("output", { text: o.fmt(o.value) });
    const input = el("input", { type: "range", min: o.min, max: o.max, step: o.step, value: o.value, "aria-label": o.label });
    input.addEventListener("input", () => { out.textContent = o.fmt(+input.value); o.on(+input.value); });
    const row = el("div", { class: "slider-row" }, el("label", { text: o.label, title: o.title || "" }), input, out);
    row.set = (v) => { input.value = v; out.textContent = o.fmt(v); };
    return row;
  }
  function axisX(g, x, ticks, H, fmtT) {
    g.append("g").attr("class", "axis").attr("transform", `translate(0,${H})`).call(d3.axisBottom(x).tickValues(ticks).tickFormat(fmtT).tickSizeOuter(0));
  }

  // ------------------------------------------------------------ capacity
  function capacity(host) {
    const st = { sys: "msi", users: 600, think: 20, resp: 0.5, calls: 4, peak: 2, lat: 0.3 };
    const calc = (think) => { const inter = st.users / (think + st.resp), rps = inter * st.calls; return { inter, rps, peak: rps * st.peak, fl: rps * st.lat, flPeak: rps * st.peak * st.lat }; };
    const tiles = el("div", { class: "grid cols-4", style: { marginBottom: "12px" } }), chart = el("div"), rows = {};
    const controls = el("div");
    const sysRow = chipRow({ label: "System", value: st.sys, items: [{ id: "msi", label: "MSI (600 concurrent)", color: SYS.msi.color }, { id: "lwbs", label: "LWBS (325 concurrent)", color: SYS.lwbs.color }],
      onChange: (v) => { st.sys = v; st.users = v === "msi" ? 600 : 325; rows.users.set(st.users); update(); } });
    const mk = (k, label, min, max, step, f, title) => { rows[k] = slider({ label, min, max, step, value: st[k], fmt: f, title, on: (v) => { st[k] = v; update(); } }); return rows[k]; };
    controls.append(sysRow,
      mk("users", "Concurrent users", 50, 1200, 25, (v) => fmt(v), "RFQ: 600 for MSI, 325 for LWBS (peak burst)"),
      mk("think", "Think time (seconds)", 5, 60, 1, (v) => v + " s", "Time between a user's interactions. The main unknown."),
      mk("resp", "Response time per interaction", 0.2, 2, 0.1, (v) => v.toFixed(1) + " s"),
      mk("calls", "API calls per interaction", 1, 10, 1, (v) => String(v)),
      mk("peak", "Peak factor", 1, 4, 0.5, (v) => "×" + v),
      mk("lat", "Average API latency", 0.05, 1, 0.05, (v) => v.toFixed(2) + " s", "Used for in-flight requests (Little's Law)"),
      el("div", { class: "player", style: { marginTop: "8px" } },
        el("button", { class: "btn", type: "button", text: "Documented base case (20 s)", onclick: () => preset(20) }),
        el("button", { class: "btn", type: "button", text: "Planning ceiling (10 s)", onclick: () => preset(10) })));
    function preset(think) { Object.assign(st, { think, resp: 0.5, calls: 4, peak: 2, lat: 0.3 }); ["think", "resp", "calls", "peak", "lat"].forEach((k) => rows[k].set(st[k])); update(); }
    const fig = figure({ title: "Capacity: requests per second from user numbers", subtitle: "The RFQ gives users, not request rates (DSTA ran no study, Q112). Interactions per second = users ÷ (think time + response time). API RPS = that × calls per interaction. In-flight = RPS × latency (Little's Law).",
      body: el("div", { class: "grid", style: { gridTemplateColumns: "minmax(280px,380px) minmax(0,1fr)" } }, controls, el("div", {}, tiles, chart)),
      post: el("p", { class: "note" }, md("Documented figures in `01-drivers.md`: MSI base case about **117** API RPS steady and **234** peak; planning ceiling at 10 s think time about **457**. LWBS base about **63** and **127**; ceiling about **248**. Inputs are assumptions (A-03) until a load test replaces them.")),
      table: () => dataTable({ columns: [{ key: "t", label: "Think time", cls: "num" }, { key: "i", label: "Interactions/s", cls: "num" }, { key: "r", label: "API RPS steady", cls: "num" }, { key: "p", label: "API RPS peak", cls: "num" }],
        rows: d3.range(5, 61, 5).map((t) => { const c = calc(t); return { t: t + " s", i: fmt(c.inter), r: fmt(c.rps), p: fmt(c.peak) }; }) }) });
    host.append(fig);
    function update() {
      const c = calc(st.think), col = SYS[st.sys].color;
      tiles.replaceChildren(tile("Interactions per second", fmt(c.inter)), tile("API RPS, steady", fmt(c.rps)), tile("API RPS, at peak", fmt(c.peak), `×${st.peak} burst`), tile("In-flight requests", `${fmt(c.fl)} / ${fmt(c.flPeak)}`, "steady / peak"));
      chart.replaceChildren();
      const W = 640, H = 300, m = { l: 48, r: 90, t: 14, b: 34 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
      const xs = d3.range(5, 61), data = xs.map((t) => ({ t, ...calc(t) }));
      const x = d3.scaleLinear().domain([5, 60]).range([0, iw]), y = d3.scaleLinear().domain([0, d3.max(data, (d) => d.peak) * 1.05]).nice().range([ih, 0]);
      const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "API requests per second against think time");
      const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
      g.append("g").selectAll("line").data(y.ticks(5)).enter().append("line").attr("class", "gridline").attr("x1", 0).attr("x2", iw).attr("y1", (d) => y(d)).attr("y2", (d) => y(d));
      g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(8)).select(".domain").remove();
      axisX(g, x, d3.range(5, 61, 5), ih, (d) => d + " s");
      g.append("text").attr("x", 0).attr("y", -3).attr("class", "t2").style("font-size", "11px").text("API requests per second");
      const line = (k) => d3.line().x((d) => x(d.t)).y((d) => y(d[k])).curve(d3.curveMonotoneX);
      g.append("path").datum(data).attr("fill", "none").style("stroke", "var(--ink2)").style("stroke-width", 2).attr("stroke-linecap", "round").attr("d", line("rps"));
      g.append("path").datum(data).attr("fill", "none").style("stroke", col).style("stroke-width", 2.4).attr("stroke-linecap", "round").attr("d", line("peak"));
      const last = data[data.length - 1];
      g.append("text").attr("x", iw + 8).attr("y", y(last.peak) - 2).style("font-size", "12px").text("Peak");
      g.append("text").attr("x", iw + 8).attr("y", y(last.rps) + 14).style("font-size", "12px").attr("class", "t2").text("Steady");
      const cur = data.find((d) => d.t === st.think);
      [["rps", "var(--ink2)"], ["peak", col]].forEach(([k, c]) => g.append("circle").attr("cx", x(cur.t)).attr("cy", y(cur[k])).attr("r", 5).style("fill", c).style("stroke", "var(--surface)").style("stroke-width", 2));
      g.append("text").attr("class", "halo").attr("x", x(cur.t)).attr("y", y(cur.peak) - 10).attr("text-anchor", "middle").style("font-size", "12px").style("font-weight", 600).text(`${fmt(cur.peak)} at ${st.think} s`);
      const cross = g.append("line").attr("class", "crosshair").attr("y1", 0).attr("y2", ih).style("display", "none");
      g.append("rect").attr("width", iw).attr("height", ih).attr("fill", "transparent").style("cursor", "crosshair")
        .on("pointermove", (e) => {
          const t = clamp(Math.round(x.invert(d3.pointer(e)[0])), 5, 60), d = data[t - 5];
          cross.style("display", null).attr("x1", x(t)).attr("x2", x(t));
          Tip.show(e, { title: `Think time ${t} s`, rows: [{ label: "API RPS at peak", value: fmt(d.peak), color: col }, { label: "API RPS steady", value: fmt(d.rps), color: "var(--ink2)" }, { label: "interactions/s", value: fmt(d.inter) }], foot: "Click to set this think time" });
        }).on("pointerleave", () => { cross.style("display", "none"); Tip.hide(); })
        .on("click", (e) => { st.think = clamp(Math.round(x.invert(d3.pointer(e)[0])), 5, 60); rows.think.set(st.think); update(); });
      chart.append(el("div", { class: "stage", style: { padding: "6px" } }, svg.node()));
    }
    update();
  }

  // ------------------------------------------------------------ availability
  function availability(host) {
    const st = { n: 4, k: 3.3, par: false };
    const aOf = (k) => 1 - Math.pow(10, -k);
    const total = (n, k, par) => { const a = aOf(k), e = par ? 1 - Math.pow(1 - a, 2) : a; return Math.pow(e, n); };
    const down = (n, k, par) => (1 - total(n, k, par)) * MIN30;
    const TARGETS = [{ label: "99.90% (MSI, Datastore, Integration)", t: 0.999 }, { label: "99.50% (LWBS)", t: 0.995 }, { label: "95.00% (Analytics)", t: 0.95 }];
    const tiles = el("div", { class: "grid cols-3", style: { marginBottom: "12px" } }), chart = el("div"), checks = el("div"), rows = {};
    const controls = el("div");
    rows.n = slider({ label: "Components in series on the critical path", min: 1, max: 8, step: 1, value: st.n, fmt: String, title: "Shell, patient-context service, msi-core, database = 4", on: (v) => { st.n = v; update(); } });
    rows.k = slider({ label: "Availability of each component", min: 2, max: 5, step: 0.05, value: st.k, fmt: (v) => (aOf(v) * 100).toFixed(3) + "%", title: "Slider moves in 'nines': 99%, 99.9%, 99.99%, 99.999%", on: (v) => { st.k = v; update(); } });
    const par = el("button", { class: "btn", type: "button", "aria-pressed": "false", text: "Run each component in two zones (parallel pair)", onclick: (e) => { st.par = !st.par; e.currentTarget.setAttribute("aria-pressed", st.par); update(); } });
    controls.append(rows.n, rows.k, par, el("p", { class: "hint", style: { marginTop: "8px" }, text: "Two zones assume independent failures, which overstates the gain when a platform dependency is shared. Epic, MCC and common services sit outside the measured availability but inside the user's experience." }),
      el("div", { class: "player" }, el("button", { class: "btn", type: "button", text: "Documented case (4 × 99.95%)", onclick: () => { Object.assign(st, { n: 4, k: Math.log10(1 / 0.0005), par: false }); rows.n.set(4); rows.k.set(st.k); par.setAttribute("aria-pressed", false); update(); } })));
    const fig = figure({ title: "Availability: serial dependencies multiply", subtitle: "Composite availability = (per-component availability) to the power of the number of serial components. The 99.90% target needs every component at about 99.975% when four sit in series.",
      body: el("div", { class: "grid", style: { gridTemplateColumns: "minmax(280px,380px) minmax(0,1fr)" } }, el("div", {}, controls), el("div", {}, tiles, checks, chart)),
      post: el("p", { class: "note" }, md("Downtime is measured over 30 days (43,200 minutes). Required availability per component for a target T across n components is T to the power 1/n.")),
      table: () => dataTable({ columns: [{ key: "n", label: "Components", cls: "num" }].concat([2, 3, 3.3, 4, 5].map((k) => ({ key: "k" + k, label: (aOf(k) * 100).toFixed(k === 3.3 ? 3 : 3) + "%", cls: "num" }))),
        rows: d3.range(1, 9).map((n) => Object.assign({ n }, ...[2, 3, 3.3, 4, 5].map((k) => ({ ["k" + k]: fmt(down(n, k, st.par)) + " min" })))) }) });
    host.append(fig);
    function update() {
      const tot = total(st.n, st.k, st.par), dm = down(st.n, st.k, st.par);
      tiles.replaceChildren(tile("Composite availability", (tot * 100).toFixed(3) + "%"), tile("Downtime per 30 days", dm < 120 ? fmt(dm) + " min" : fmt(dm / 60) + " h", `${fmt(dm)} minutes`),
        tile("Component needed for 99.90%", (Math.pow(0.999, 1 / st.n) * 100).toFixed(4) + "%", `n = ${st.n} in series`));
      checks.replaceChildren(el("div", { class: "badges", style: { marginBottom: "10px" } }, TARGETS.map((t) => badge((tot >= t.t ? "Meets " : "Misses ") + t.label, tot >= t.t ? "ok" : "crit"))));
      chart.replaceChildren();
      const W = 640, H = 330, m = { l: 56, r: 92, t: 14, b: 38 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
      const ks = d3.range(2, 5.001, 0.05), N = [3, 4, 5, 6], cols = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)"];
      const x = d3.scaleLinear().domain([2, 5]).range([0, iw]), y = d3.scaleLog().domain([1, 3200]).range([ih, 0]);
      const svg = d3.create("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("role", "img").attr("aria-label", "Downtime per 30 days against component availability");
      const g = svg.append("g").attr("transform", `translate(${m.l},${m.t})`);
      const yt = [1, 3, 10, 30, 100, 300, 1000, 3000];
      g.append("g").selectAll("line").data(yt).enter().append("line").attr("class", "gridline").attr("x1", 0).attr("x2", iw).attr("y1", (d) => y(d)).attr("y2", (d) => y(d));
      g.append("g").attr("class", "axis").call(d3.axisLeft(y).tickValues(yt).tickFormat((d) => (d >= 1000 ? d / 1000 + "K" : d)).tickSize(0).tickPadding(8)).select(".domain").remove();
      axisX(g, x, [2, 3, 4, 5], ih, (d) => (aOf(d) * 100).toFixed(d === 2 ? 0 : d - 2) + "%");
      g.append("text").attr("x", 0).attr("y", -3).attr("class", "t2").style("font-size", "11px").text("Downtime, minutes per 30 days (log scale, lower is better)");
      g.append("text").attr("x", iw / 2).attr("y", ih + 32).attr("text-anchor", "middle").attr("class", "t2").style("font-size", "11px").text("Availability of each component");
      [{ v: 43.2, l: "99.90% target" }, { v: 216, l: "99.50% (LWBS)" }].forEach((r) => {
        g.append("line").attr("x1", 0).attr("x2", iw).attr("y1", y(r.v)).attr("y2", y(r.v)).style("stroke", "var(--ink2)").style("stroke-width", 1);
        g.append("text").attr("class", "halo").attr("x", iw - 4).attr("y", y(r.v) - 5).attr("text-anchor", "end").style("font-size", "11px").text(r.l);
      });
      N.forEach((n, i) => {
        g.append("path").datum(ks).attr("fill", "none").style("stroke", cols[i]).style("stroke-width", 2).attr("stroke-linecap", "round")
          .attr("d", d3.line().x((k) => x(k)).y((k) => y(Math.max(1, down(n, k, st.par)))).curve(d3.curveMonotoneX));
        g.append("text").attr("x", iw + 8).attr("y", y(Math.max(1, down(n, 5, st.par))) + 4 + (i - 1.5) * 4).style("font-size", "12px").text(`${n} in series`);
      });
      g.append("circle").attr("cx", x(st.k)).attr("cy", y(Math.max(1, dm))).attr("r", 6).style("fill", "var(--ink)").style("stroke", "var(--surface)").style("stroke-width", 2);
      g.append("text").attr("class", "halo").attr("x", x(st.k)).attr("y", y(Math.max(1, dm)) - 11).attr("text-anchor", "middle").style("font-size", "12px").style("font-weight", 600).text(`You: ${st.n} in series`);
      const cross = g.append("line").attr("class", "crosshair").attr("y1", 0).attr("y2", ih).style("display", "none");
      g.append("rect").attr("width", iw).attr("height", ih).attr("fill", "transparent").style("cursor", "crosshair")
        .on("pointermove", (e) => {
          const k = clamp(Math.round(x.invert(d3.pointer(e)[0]) * 20) / 20, 2, 5);
          cross.style("display", null).attr("x1", x(k)).attr("x2", x(k));
          Tip.show(e, { title: `Each component ${(aOf(k) * 100).toFixed(3)}%`, rows: N.map((n, i) => ({ label: `${n} in series`, value: fmt(down(n, k, st.par)) + " min", color: cols[i] })), foot: "Click to use this availability" });
        }).on("pointerleave", () => { cross.style("display", "none"); Tip.hide(); })
        .on("click", (e) => { st.k = clamp(Math.round(x.invert(d3.pointer(e)[0]) * 20) / 20, 2, 5); rows.k.set(st.k); update(); });
      chart.append(el("div", { class: "stage", style: { padding: "6px" } }, svg.node()));
    }
    update();
  }

  Views.calc = {
    id: "calc", title: "Lab", group: "Assure",
    render(root) {
      root.append(el("div", { class: "view-head" }, el("h1", { text: "Lab" }),
        el("p", { class: "lede", text: "Two calculators behind the numbers in the drivers document. Change the assumptions and see what the capacity and availability targets demand. The inputs are assumptions, not requirements." })));
      const a = el("div"), b = el("div");
      root.append(a, b);
      capacity(a); availability(b);
    },
  };
})();
