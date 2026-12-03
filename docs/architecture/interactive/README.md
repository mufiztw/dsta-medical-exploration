# Interactive architecture explorer

Interactive d3 views of the architecture pack in `docs/architecture`. Open [index.html](index.html) in a browser (double-click it). No server, no network, no build step to *view* it: d3 v7.9.0 is vendored in `assets/js/vendor`.

**Status:** every element is a hypothesis until the Authority confirms it, exactly as in the Markdown. The explorer draws what the documents say; it adds no content of its own.

## What is in it

| View | What you can do |
|---|---|
| **Overview** | Headline numbers, decision readiness and requirement coverage, top risks, the five answers needed from the Authority, search across everything |
| **Architecture** | 12 diagrams (system context, context map, five container views, three component views, deployment, lineage). Click an element for its connections, related ADRs and flows. Focus on one system in the context map. Filter by kind, search, toggle edge labels, zoom, pan, drag. Also an interfaces table and the decision map |
| **Flows** | 13 sequence diagrams as a step-through player: play, pause, step, jump to any message, main-path-only mode, narration, failure branches shaded |
| **Data models** | 11 entity diagrams with keys and crow's-foot relationships. Search attributes across all contexts, keys-only mode, drag cards |
| **Lifecycles** | 7 state machines with a simulator: start at the initial state, fire transitions, auto-walk, see who may trigger each move |
| **Decisions** | ADR landscape (24 decisions linked to the open questions that block them), list, and an unblock plan. Each ADR opens a drawer with an interactive trade-off grid: change a criterion's weight and watch the scores and ranking move |
| **Risks** | Likelihood-by-impact heat grid, ranked list, filters |
| **Traceability** | Coverage by requirement group, decisions that cover the most requirements, gaps, filterable matrix |
| **Lab** | Capacity calculator (users and think time to requests per second, Little's Law) and availability calculator (serial components against the 99.90%, 99.50% and 95.00% targets) |
| **Drivers and questions** | Constraints, quality scenarios, assumptions, open questions with the decisions each one blocks |

Deep links work: `#/adrs/0003`, `#/risks/R-03`, `#/flows/F2`, `#/erd/E7a`, `#/states/S4`, `#/arch/c-msi`, `#/arch/interfaces`, `#/trace/MSI-T3-16`, `#/drivers/questions`. Add `?theme=light` or `?theme=dark` to force a theme.

## One source of truth

Nothing is hand-copied. `tools/build_data.py` parses the Markdown and Mermaid in `docs/architecture` into `assets/js/data.js`:

```
python3 docs/architecture/interactive/tools/build_data.py
```

Run it after editing the documents or after `/analyse`. It prints the parsed counts and **fails if they no longer match** the documented ones (24 ADRs, 29 risks, 13 flows, 7 lifecycles, 11 data models, 12 views, and so on), or if an ADR has fewer than three options. The parser handles the Mermaid subset the pack uses: `flowchart`, `sequenceDiagram`, `erDiagram` and `stateDiagram-v2`. Layouts are computed here, so diagrams will not look identical to a Mermaid render.

## Checking it

```
python3 docs/architecture/interactive/tools/smoke_test.py
```

Starts a local server, loads the explorer in headless Chrome (set `CHROME` if it is not found) and runs 33 checks: node and entity clicks, drawers, flow stepping, the state simulator, what-if weights, filters, sliders, search and theme toggle, plus a check that no JavaScript error occurred. Nothing is written to disk.

## Design notes

- **Colour:** the reference palette from the data-viz method. Five categorical slots (systems), a one-hue ordinal ramp (coverage) and a blue to red diverging pair (trade-off ratings). The categorical order and the coverage ramp pass the colour validator in light and dark mode. Light-mode contrast for orange, aqua, yellow and magenta is below 3:1, so every mark carries a visible text label and every chart has a table view.
- **Not colour alone:** blocked decisions have a dashed ring, Authority elements a tint and a tag, external elements a dashed border, failure states a "!" prefix, unaddressed requirements a cross.
- **Accessibility:** keyboard focus shows the same tooltip as hover, every chart has a table-view twin, the drawer closes with Escape, reduced-motion is respected.
- **Dark mode** is a selected set of steps, not an inversion. The toggle remembers your choice (it falls back gracefully if storage is blocked).
- **Privacy:** no network calls, no analytics. Labels come from the documents and are inserted as text, never as HTML.

## Limits

- Tested in headless Chrome only (macOS). Safari and Firefox should work but are untested.
- Large graphs (the 23-node context map) are small at the default zoom. Use "Focus on", Fit, or zoom (ctrl or cmd and scroll).
- "Related decisions" for a diagram element is matched by name in the ADR text, so generic names can over-match.
- Capacity and availability inputs in the Lab are assumptions, not requirements.

## Files

```
index.html                       page shell
assets/css/style.css             tokens (light and dark), layout, components
assets/js/data.js                GENERATED from the docs. Do not edit
assets/js/common.js              DOM helpers, tooltip, drawer, tables, chips
assets/js/graph.js               layout and rendering engine for diagrams
assets/js/views/*.js             one file per view
assets/js/app.js                 router and navigation
assets/js/vendor/                d3 v7.9.0 and its licence
tools/build_data.py              docs to data.js
tools/smoke_test.py, .js         headless-browser checks
```
