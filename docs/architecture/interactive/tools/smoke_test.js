(async function () {
  const out = [];
  const log = (name, ok, info) => out.push((ok ? "PASS " : "FAIL ") + name + (info ? "  [" + info + "]" : ""));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const go = async (h) => { location.hash = h; await sleep(700); };
  const clickText = (sel, t, exact) => { const e = $$(sel).find((x) => (exact ? x.textContent.trim().toLowerCase() === t.toLowerCase() : x.textContent.trim().toLowerCase().startsWith(t.toLowerCase()))); if (e) e.dispatchEvent(new MouseEvent("click", { bubbles: true })); return e; };
  const drawerOpen = () => !!$(".drawer.open"), drawerTitle = () => ($(".drawer.open h2") || {}).textContent || "";
  try {
    // 1 architecture: node click, kind filter
    await go("#/arch/c-msi");
    const core = $$("g.gnode").find((g) => g.textContent.includes("msi-core"));
    core.dispatchEvent(new MouseEvent("click", { bubbles: true })); await sleep(300);
    log("arch: node click opens drawer", drawerOpen() && drawerTitle().includes("msi-core"), drawerTitle().slice(0, 40));
    log("arch: drawer lists related ADRs", $$(".drawer .linkchip").some((a) => /ADR-/.test(a.textContent)), $$(".drawer .linkchip").filter((a) => /ADR-/.test(a.textContent)).length + " ADR chips");
    log("arch: neighbours focused", $("svg.has-focus") !== null);
    clickText(".chip", "External"); await sleep(200);
    log("arch: kind filter dims nodes", $$("g.gnode.dim").length > 0, $$("g.gnode.dim").length + " dimmed");
    // 1b context map focus
    await go("#/arch/ctxmap");
    const grp = $$(".fgroup").find((g) => g.textContent.startsWith("Focus on"));
    log("arch: context map has a focus row", !!grp);
    const msiChip = grp && $$("button", grp).find((b) => b.textContent.trim() === "MSI"); if (msiChip) msiChip.click(); await sleep(500);
    const dimmed = $$("g.gnode.dim").length, total = $$("g.gnode").length;
    log("arch: focus isolates one system and its neighbours", dimmed > 5 && dimmed < total, dimmed + " of " + total + " dimmed");
    // 2 flows: stepping
    await go("#/flows/F3");
    clickText("button", "Restart"); await sleep(200);
    log("flows: restart resets narration", /Ready/.test($(".narr").textContent));
    for (let i = 0; i < 3; i++) { clickText("button", "Step", true); await sleep(150); }
    log("flows: three steps reach step 3", /Step 3 of/.test($(".narr").textContent), $(".narr").textContent.slice(0, 50));
    log("flows: future messages dimmed", $$(".seq-msg.future").length > 5, $$(".seq-msg.future").length + " future");
    clickText("button", "Show all"); await sleep(150);
    clickText("button", "Main path only"); await sleep(150);
    log("flows: main-path-only dims alternates", $$(".seq-msg.offpath").length > 0, $$(".seq-msg.offpath").length + " alternate");
    clickText("button", "Play"); await sleep(300); clickText("button", "Pause"); await sleep(100);
    log("flows: play then pause works", !!clickText("button", "Play"));
    log("flows: narration has no stray null", !/null/.test($(".narr").textContent));
    // 3 states simulator
    await go("#/states/S1");
    clickText("button", "Start at initial"); await sleep(200);
    log("states: start at initial", /Current state: Draft/.test(document.body.textContent));
    const submitted = $$("button.btn").find((b) => b.textContent.includes("Submitted")); if (submitted) submitted.click(); await sleep(200);
    log("states: fire a transition", /Current state: Submitted/.test(document.body.textContent));
    // 4 erd
    await go("#/erd/E2");
    $$("g.ecard")[0].dispatchEvent(new MouseEvent("click", { bubbles: true })); await sleep(250);
    log("erd: entity click opens drawer with attributes", drawerOpen() && $$(".drawer table.data tbody tr").length > 3, drawerTitle());
    const inp = $('input[aria-label="Search attributes"]'); inp.value = "saga"; inp.dispatchEvent(new Event("input")); await sleep(150);
    log("erd: attribute search finds saga_id", $$(".linkchip").some((b) => /saga_id/.test(b.textContent)));
    clickText("button", "Keys only"); await sleep(250);
    log("erd: keys-only re-renders", $$("g.ecard").length > 0);
    // 5 adrs: what-if
    await go("#/adrs/0001"); await sleep(200);
    log("adr: deep link opens drawer", drawerOpen() && /ADR-0001/.test(drawerTitle()));
    const sels = $$(".drawer .tg select"); sels.forEach((s) => { s.value = "Low"; s.dispatchEvent(new Event("change")); });
    log("adr: trade-off grid present with weight selects", sels.length >= 3, sels.length + " criteria");
    log("adr: verdict text present after re-weighting", /option|leads|ties|Check/i.test($$(".drawer p.note").map((p) => p.textContent).join(" ")));
    clickText(".chip", "List"); await sleep(250);
    log("adr: list view shows all 24", $$("table.data tbody tr").length === 24, $$("table.data tbody tr").length + " rows");
    clickText(".chip", "Unblock plan"); await sleep(300);
    log("adr: unblock plan draws bars", $$("svg g.mark").length > 8, $$("svg g.mark").length + " bars");
    clickText(".chip", "Landscape"); await sleep(300);
    clickText(".chip", "Blocked"); await sleep(250);
    log("adr: status filter dims proposed", $$("g.mark.dimmed").length >= 10, $$("g.mark.dimmed").length + " dimmed");
    // 6 risks
    await go("#/risks");
    $$("svg g.mark")[0].dispatchEvent(new MouseEvent("click", { bubbles: true })); await sleep(250);
    log("risks: marker click opens drawer", drawerOpen() && /R-\d+/.test(drawerTitle()), drawerTitle().slice(0, 30));
    clickText(".chip", "High"); await sleep(250);
    log("risks: score filter dims markers", $$("svg g.mark.dimmed").length > 0, $$("svg g.mark.dimmed").length + " dimmed");
    // 7 trace
    await go("#/trace");
    const before7 = $("#trace-matrix .hint").textContent;
    $$("svg g.mark")[0].dispatchEvent(new MouseEvent("click", { bubbles: true })); await sleep(300);
    log("trace: segment click filters matrix", $("#trace-matrix .hint").textContent !== before7, before7 + " -> " + $("#trace-matrix .hint").textContent);
    // 8 calc
    await go("#/calc");
    const tileText = () => $$(".tile .tv").map((t) => t.textContent).join("|");
    const t0 = tileText(); const users = $('input[aria-label="Concurrent users"]'); users.value = 1000; users.dispatchEvent(new Event("input")); await sleep(200);
    log("lab: slider recalculates", tileText() !== t0, t0.slice(0, 22) + " -> " + tileText().slice(0, 22));
    const nser = $('input[aria-label="Components in series on the critical path"]'); nser.value = 8; nser.dispatchEvent(new Event("input")); await sleep(200);
    log("lab: availability recalculates and flags a miss", /Misses/.test(document.body.textContent));
    // 9 drivers
    await go("#/drivers/questions");
    log("drivers: question table has all 33", $$("table.data tbody tr").length === 33, $$("table.data tbody tr").length + " rows");
    // 10 overview search + theme
    await go("#/overview");
    const q = $('input[aria-label="Search everything"]'); q.value = "outbox"; q.dispatchEvent(new Event("input")); await sleep(200);
    log("overview: search finds outbox", $$("a.linkchip").some((a) => /outbox/i.test(a.textContent)), $$("a.linkchip").length + " links");
    const th0 = document.documentElement.dataset.theme; $("#theme").click(); await sleep(150);
    log("theme: toggle flips data-theme", document.documentElement.dataset.theme !== th0, th0 + " -> " + document.documentElement.dataset.theme);
    await go("#/trace"); await sleep(200); $("#theme").click(); await sleep(250);
    log("theme: chart redraws after toggle", $$("svg g.mark").length > 0);
    log("no error banner", !$("#errors"), ($("#errors") || { textContent: "" }).textContent.slice(0, 400));
  } catch (e) { out.push("FAIL harness exception: " + e.message + " @ " + (e.stack || "").split("\n")[1]); }
  const pre = document.createElement("pre"); pre.id = "testout"; pre.textContent = out.join("\n"); document.body.append(pre);
})();
