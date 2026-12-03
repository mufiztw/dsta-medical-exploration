#!/usr/bin/env python3
"""Build assets/js/data.js for the interactive architecture explorer.

Single source of truth: the Markdown and Mermaid in docs/architecture/.
Nothing is hand-copied. Re-run after editing the docs (or after /analyse):

    python3 docs/architecture/interactive/tools/build_data.py

Standard library only. Output: window.ARCH = {...} in assets/js/data.js.
"""
import json
import pathlib
import re
import subprocess
import sys
from datetime import date

HERE = pathlib.Path(__file__).resolve().parent
ARCH = HERE.parents[1]                     # docs/architecture
OUT = HERE.parent / "assets" / "js" / "data.js"


# ---------------------------------------------------------------- markdown helpers
def read(name):
    return (ARCH / name).read_text(encoding="utf-8")


def split_row(line):
    s = line.strip().strip("|")
    cells, cur, tick = [], "", False
    for ch in s:
        if ch == "`":
            tick = not tick
        if ch == "|" and not tick:
            cells.append(cur.strip())
            cur = ""
        else:
            cur += ch
    cells.append(cur.strip())
    return cells


def parse_tables(lines):
    tables, i = [], 0
    while i < len(lines):
        if (lines[i].lstrip().startswith("|") and i + 1 < len(lines)
                and re.match(r"^\s*\|[\s:|-]+\|\s*$", lines[i + 1])):
            header = split_row(lines[i])
            i += 2
            rows = []
            while i < len(lines) and lines[i].lstrip().startswith("|"):
                r = split_row(lines[i])
                r += [""] * (len(header) - len(r))
                rows.append(r[:len(header)])
                i += 1
            tables.append({"header": header, "rows": rows})
        else:
            i += 1
    return tables


def sections(text, prefix="## "):
    """Split on headings that start with prefix. Returns [(heading, [lines])]."""
    out, cur_h, cur = [], None, []
    for line in text.splitlines():
        if line.startswith(prefix) and not line.startswith(prefix + "#"):
            if cur_h is not None:
                out.append((cur_h, cur))
            cur_h, cur = line[len(prefix):].strip(), []
        elif cur_h is not None:
            cur.append(line)
    if cur_h is not None:
        out.append((cur_h, cur))
    return out


def mermaid_blocks(lines):
    """Return [(block_lines, trailing_text_lines)] for each mermaid fence."""
    blocks, i = [], 0
    while i < len(lines):
        if lines[i].strip().startswith("```mermaid"):
            j = i + 1
            while j < len(lines) and not lines[j].strip().startswith("```"):
                j += 1
            body = lines[i + 1:j]
            k = j + 1
            trail = []
            while k < len(lines) and not lines[k].strip().startswith("```mermaid"):
                trail.append(lines[k])
                k += 1
            blocks.append((body, trail))
            i = k
        else:
            i += 1
    return blocks


def plain(s):
    s = re.sub(r"\*\*(.+?)\*\*", r"\1", s)
    s = re.sub(r"`(.+?)`", r"\1", s)
    return s.strip()


def paragraphs(lines):
    """Non-table, non-fence text lines as paragraphs (kept as raw markdown)."""
    out = []
    for l in lines:
        t = l.strip()
        if not t or t.startswith("|") or t.startswith("```") or t == "---":
            continue
        out.append(t)
    return out


# ---------------------------------------------------------------- mermaid parsers
def parse_flowchart(body):
    direction = "TB"
    nodes, subs, edges, stack = {}, {}, [], []
    for raw in body:
        l = raw.strip()
        if not l or l.startswith("%%") or l.startswith("classDef"):
            continue
        m = re.match(r"^(flowchart|graph)\s+(TB|TD|LR|RL|BT)", l)
        if m:
            direction = m.group(2)
            continue
        m = re.match(r'^subgraph\s+(\w+)(?:\["(.*)"\])?$', l)
        if m:
            sid = m.group(1)
            subs[sid] = {"id": sid, "label": m.group(2) or sid,
                         "parent": stack[-1] if stack else None}
            stack.append(sid)
            continue
        if l == "end":
            if stack:
                stack.pop()
            continue
        m = re.match(r'^(\w+)\[\("(.+)"\)\](?::::(\w+))?$', l)
        shape = "cyl"
        if not m:
            m = re.match(r'^(\w+)\{\{"(.+)"\}\}(?::::(\w+))?$', l)
            shape = "hex"
        if not m:
            m = re.match(r'^(\w+)\["(.+)"\](?::::(\w+))?$', l)
            shape = "rect"
        if m:
            nid = m.group(1)
            nodes[nid] = {"id": nid, "label": m.group(2), "shape": shape,
                          "cls": m.group(3) or "", "group": stack[-1] if stack else None}
            continue
        m = re.match(r'^(\w+)\s+(<-->|<-\.->|-\.->|-->)\s*(?:\|"(.*?)"\|)?\s*(\w+)$', l)
        if m:
            edges.append({"from": m.group(1), "to": m.group(4), "label": m.group(3) or "",
                          "both": m.group(2).startswith("<"), "dotted": ".-" in m.group(2)})
            continue
    for e in edges:  # implicit nodes
        for k in ("from", "to"):
            if e[k] not in nodes:
                nodes[e[k]] = {"id": e[k], "label": e[k], "shape": "rect", "cls": "", "group": None}
    return {"direction": direction, "nodes": list(nodes.values()),
            "groups": list(subs.values()), "edges": edges}


def parse_sequence(body):
    parts, items = [], []
    n = 0
    for raw in body:
        l = raw.strip()
        if not l or l in ("sequenceDiagram", "autonumber"):
            continue
        m = re.match(r"^participant\s+(\w+)\s+as\s+(.+)$", l)
        if m:
            parts.append({"id": m.group(1), "label": m.group(2).strip()})
            continue
        m = re.match(r"^participant\s+(\w+)$", l)
        if m:
            parts.append({"id": m.group(1), "label": m.group(1)})
            continue
        m = re.match(r"^Note over ([\w,]+):\s*(.*)$", l)
        if m:
            items.append({"t": "note", "over": m.group(1).split(","), "text": m.group(2)})
            continue
        m = re.match(r"^(alt|opt|par|loop)\s*(.*)$", l)
        if m:
            items.append({"t": "open", "kind": m.group(1), "label": m.group(2)})
            continue
        m = re.match(r"^(else|and)\s*(.*)$", l)
        if m:
            items.append({"t": "else", "kind": m.group(1), "label": m.group(2)})
            continue
        if l == "end":
            items.append({"t": "close"})
            continue
        m = re.match(r"^(\w+)\s*(-->>|->>)\s*(\w+):\s*(.*)$", l)
        if m:
            n += 1
            items.append({"t": "msg", "n": n, "from": m.group(1), "to": m.group(3),
                          "ret": m.group(2) == "-->>", "text": m.group(4)})
    return {"participants": parts, "items": items}


def parse_states(body):
    trans, states, initial, finals = [], [], None, []
    for raw in body:
        l = raw.strip()
        m = re.match(r"^(\[\*\]|\w+)\s*-->\s*(\[\*\]|\w+)\s*(?::\s*(.*))?$", l)
        if not m:
            continue
        a, b, lab = m.group(1), m.group(2), (m.group(3) or "").strip()
        if a == "[*]":
            initial = b
            if b not in states:
                states.append(b)
            continue
        if b == "[*]":
            finals.append(a)
            if a not in states:
                states.append(a)
            continue
        for s in (a, b):
            if s not in states:
                states.append(s)
        trans.append({"from": a, "to": b, "label": lab})
    return {"states": states, "initial": initial, "finals": finals, "transitions": trans}


CARD = {"||": "1", "|o": "0..1", "o|": "0..1", "}o": "0..*", "o{": "0..*", "}|": "1..*", "|{": "1..*"}


def parse_er(body):
    entities, rels, cur = {}, [], None
    for raw in body:
        l = raw.strip()
        if not l or l == "erDiagram":
            continue
        m = re.match(r'^(\w+)\s+([|}o][|o])--([|o][|{])\s+(\w+)\s*:\s*"?([^"]*)"?$', l)
        if m:
            rels.append({"a": m.group(1), "b": m.group(4), "ca": CARD.get(m.group(2), "?"),
                         "cb": CARD.get(m.group(3), "?"), "label": m.group(5).strip()})
            for e in (m.group(1), m.group(4)):
                entities.setdefault(e, {"name": e, "attrs": []})
            continue
        m = re.match(r"^(\w+)\s*\{$", l)
        if m:
            cur = m.group(1)
            entities.setdefault(cur, {"name": cur, "attrs": []})
            continue
        if l == "}":
            cur = None
            continue
        if cur:
            m = re.match(r'^(\w+)\s+(\w+)(?:\s+(PK|FK|UK)(?:\s*,\s*(PK|FK|UK))?)?(?:\s+"([^"]*)")?$', l)
            if m:
                keys = [k for k in (m.group(3), m.group(4)) if k]
                entities[cur]["attrs"].append({"type": m.group(1), "name": m.group(2),
                                               "keys": keys, "note": m.group(5) or ""})
    return {"entities": list(entities.values()), "relations": rels}


# ---------------------------------------------------------------- document parsers
def parse_adrs():
    out = []
    for f in sorted((ARCH / "adr").glob("0*.md")):
        text = f.read_text(encoding="utf-8")
        title = re.search(r"^# ADR-(\d+):\s*(.+)$", text, re.M)
        meta = {}
        for k in ("Status", "Date", "Deciders", "Source requirements", "Blocked by", "Drivers"):
            m = re.search(r"^- %s:\s*(.+)$" % re.escape(k), text, re.M)
            meta[k] = m.group(1).strip() if m else ""
        secs = {h: "\n".join(b).strip() for h, b in sections(text)}
        opts = []
        for m in re.finditer(r"^[ \t]*(\d+)\.[ \t]+\*\*(.+?)\*\*[:.]?[ \t]*(.*)$", secs.get("Options considered", ""), re.M):
            opts.append({"n": int(m.group(1)), "title": m.group(2).strip(), "desc": m.group(3).strip()})
        # a few options are written without bold: fall back to plain numbered lines
        if not opts:
            for m in re.finditer(r"^[ \t]*(\d+)\.[ \t]+(.+)$", secs.get("Options considered", ""), re.M):
                opts.append({"n": int(m.group(1)), "title": m.group(2).strip(), "desc": ""})
        tables = parse_tables(secs.get("Trade-off analysis", "").splitlines())
        trade = None
        if tables:
            t = tables[0]
            crit = []
            for r in t["rows"]:
                mm = re.match(r"^(.*?)\s*\((High|Medium|Low)\)\s*$", r[0])
                crit.append({"name": mm.group(1) if mm else r[0], "weight": mm.group(2) if mm else "Medium",
                             "ratings": r[1:]})
            trade = {"options": t["header"][1:], "criteria": crit}
        dec = secs.get("Decision", "")
        mm = re.search(r"option\s+(\d)", dec, re.I)
        chosen = int(mm.group(1)) if mm else None
        cons = {}
        for m in re.finditer(r"^- ([A-Za-z-]+):\s*(.+)$", secs.get("Consequences", ""), re.M):
            cons[m.group(1).lower()] = m.group(2).strip()
        links = secs.get("Links", "")
        status = meta["Status"]
        out.append({
            "id": title.group(1), "num": int(title.group(1)), "title": title.group(2).strip(),
            "status": "blocked" if "blocked" in status else "proposed", "statusText": status,
            "date": meta["Date"], "deciders": meta["Deciders"],
            "sources": re.findall(r"`([^`]+)`|(\bQ\d+\b)", meta["Source requirements"]) and
                       [a or b for a, b in re.findall(r"`([^`]+)`|(\bQ\d+\b)", meta["Source requirements"])],
            "blockedBy": re.findall(r"OQ-[A-Z]+-?\d*|A-\d+", meta["Blocked by"]),
            "blockedByText": meta["Blocked by"], "drivers": meta["Drivers"],
            "context": secs.get("Context", ""), "options": opts, "tradeoff": trade, "chosen": chosen,
            "decision": dec, "consequences": cons, "revisit": secs.get("Revisit trigger", ""),
            "evidence": secs.get("Evidence needed", ""), "links": links,
            "flows": sorted(set("F" + n for n in re.findall(r"\bF(\d+)\b", links))),
            "erds": sorted(set("E" + n for n in re.findall(r"\bE(\d+[ab]?)\b", links))),
            "states": sorted(set("S" + n for n in re.findall(r"\bS(\d)\b", links))),
            "fulltext": text,
        })
    return out


def parse_drivers():
    text = read("01-drivers.md")
    constraints, qas, assumptions, oqs = [], [], [], []
    for t in parse_tables(text.splitlines()):
        h = t["header"]
        for r in t["rows"]:
            rid = r[0]
            if re.match(r"^C-\d+$", rid):
                constraints.append({"id": rid, "text": r[1], "source": r[2]})
            elif re.match(r"^QAS-\d+$", rid):
                qas.append({"id": rid, "attribute": r[1], "scenario": r[2], "measure": r[3], "basis": r[4]})
            elif re.match(r"^A-\d+$", rid):
                assumptions.append({"id": rid, "text": r[1], "owner": r[2], "validate": r[3]})
            elif re.match(r"^OQ-", rid):
                oqs.append({"id": rid, "text": r[1], "who": r[2], "source": r[3]})
    return constraints, qas, assumptions, oqs


def parse_risks():
    text = read("08-risks.md")
    risks = []
    for t in parse_tables(text.splitlines()):
        if t["header"][0] == "ID":
            for r in t["rows"]:
                risks.append({"id": r[0], "risk": r[1], "L": r[2], "I": r[3], "mitigation": r[4],
                              "owner": r[5], "trigger": r[6], "source": r[7],
                              "adrs": sorted(set(re.findall(r"ADR-(\d{4})", r[4] + " " + r[1])))})
    return risks


def norm_status(s):
    s = s.lower()
    for k, v in (("partially", "Partially covered"), ("covered", "Covered"), ("assumption", "Assumption only"),
                 ("not addressed", "Not addressed"), ("out of scope", "Out of scope")):
        if s.startswith(k):
            return v
    return "Partially covered"


def parse_trace():
    text = read("09-traceability.md")
    groups = []
    gaps = []
    for h, body in sections(text):
        if h.startswith("7."):
            gaps = [plain(l.strip()[2:]) for l in body if l.strip().startswith("- ")]
            continue
        tabs = parse_tables(body)
        if not tabs or "Status" not in tabs[0]["header"]:
            continue
        t = tabs[0]
        hi = {c: i for i, c in enumerate(t["header"])}
        rows = []
        for r in t["rows"]:
            rows.append({"id": r[0], "clause": r[hi.get("Source clause", 1)],
                         "element": r[hi["Element"]] if "Element" in hi else "",
                         "interface": r[hi["Interface or event"]] if "Interface or event" in hi else
                                      (r[hi["Interface"]] if "Interface" in hi else ""),
                         "adr": r[hi["ADR"]] if "ADR" in hi else "",
                         "ref": r[hi["Sequence, ERD or state"]] if "Sequence, ERD or state" in hi else
                                (r[hi["Sequence or ERD"]] if "Sequence or ERD" in hi else ""),
                         "statusText": r[hi["Status"]], "status": norm_status(r[hi["Status"]])})
        groups.append({"name": re.sub(r"^\d+\.\s*", "", h), "rows": rows})
    return groups, gaps


def parse_flows():
    text = read("05-sequences.md")
    flows = []
    for h, body in sections(text):
        m = re.match(r"^(F\d+)\.\s*(.+)$", h)
        if not m:
            continue
        blocks = mermaid_blocks(body)
        if not blocks:
            continue
        seq = parse_sequence(blocks[0][0])
        flows.append({"id": m.group(1), "title": m.group(2), **seq,
                      "notes": paragraphs(blocks[0][1])})
    return flows


def parse_states_doc():
    text = read("07-state-models.md")
    out = []
    for h, body in sections(text):
        m = re.match(r"^(S\d+)\.\s*(.+)$", h)
        if not m:
            continue
        blocks = mermaid_blocks(body)
        if not blocks:
            continue
        st = parse_states(blocks[0][0])
        trail = blocks[0][1]
        out.append({"id": m.group(1), "title": m.group(2), **st,
                    "tables": parse_tables(trail), "notes": paragraphs(trail)})
    return out


def parse_erds():
    text = read("06-data-models.md")
    out = []
    for h, body in sections(text):
        m = re.match(r"^(E\d+[ab]?)\.\s*(.+)$", h)
        if not m:
            continue
        blocks = mermaid_blocks(body)
        if not blocks:
            continue
        er = parse_er(blocks[0][0])
        out.append({"id": m.group(1), "title": m.group(2), **er, "notes": paragraphs(blocks[0][1])})
    return out


FLOW_IDS = [
    (r"^1\.", "ctx-l1"), (r"^2\.1", "c-msi"), (r"^2\.2", "c-mds"), (r"^2\.3", "c-lwbs"),
    (r"^2\.4", "c-ana"), (r"^2\.5", "c-mig"), (r"^3\.1", "k-ctx"), (r"^3\.2", "k-core"), (r"^3\.3", "k-ic"),
]


def parse_views():
    views = []
    t03 = read("03-architecture.md")
    secs3 = {}
    for h, body in sections(t03):
        secs3[h] = body
        sub = sections("\n".join(body), "### ")
        if sub:
            for sh, sb in sub:
                secs3[sh] = sb
    kind_of = {"ctx-l1": "C4 level 1", "c-msi": "C4 level 2", "c-mds": "C4 level 2", "c-lwbs": "C4 level 2",
               "c-ana": "C4 level 2", "c-mig": "C4 level 2", "k-ctx": "C4 level 3", "k-core": "C4 level 3",
               "k-ic": "C4 level 3"}
    for h, body in secs3.items():
        for pat, vid in FLOW_IDS:
            if re.match(pat, h):
                blocks = mermaid_blocks(body)
                if blocks:
                    fc = parse_flowchart(blocks[0][0])
                    views.append({"id": vid, "title": re.sub(r"^[\d.]+\s*", "", h), "kind": kind_of[vid],
                                  **fc, "notes": paragraphs(blocks[0][1])})
    t02 = read("02-context-map.md")
    for h, body in sections(t02):
        if h.startswith("3."):
            b = mermaid_blocks(body)
            if b:
                views.append({"id": "ctxmap", "title": "Context map (bounded contexts)", "kind": "Domain",
                              **parse_flowchart(b[0][0]), "notes": paragraphs(b[0][1])})
    t04 = read("04-deployment.md")
    for h, body in sections(t04):
        if h.startswith("2."):
            b = mermaid_blocks(body)
            if b:
                views.append({"id": "deploy", "title": "Deployment on MCC", "kind": "Deployment",
                              **parse_flowchart(b[0][0]), "notes": paragraphs(b[0][1])})
    t06 = read("06-data-models.md")
    for h, body in sections(t06):
        if h.lower().startswith("data flow and lineage"):
            b = mermaid_blocks(body)
            if b:
                views.append({"id": "lineage", "title": "Data flow and lineage", "kind": "Data",
                              **parse_flowchart(b[0][0]), "notes": paragraphs(b[0][1])})
    order = ["ctx-l1", "ctxmap", "c-msi", "c-mds", "c-lwbs", "c-ana", "c-mig", "k-ctx", "k-core", "k-ic",
             "deploy", "lineage"]
    views.sort(key=lambda v: order.index(v["id"]))
    integration, decisions = [], []
    for h, body in secs3.items():
        if h.startswith("4."):
            tabs = parse_tables(body)
            if tabs:
                hd = tabs[0]["header"]
                for r in tabs[0]["rows"]:
                    d = dict(zip(hd, r))
                    integration.append({"id": d.get("ID", ""), "name": d.get("Interface", ""),
                                        "route": d.get("From to", ""), "protocol": d.get("Protocol", ""),
                                        "mode": d.get("Sync or async", ""), "zone": d.get("Network zone", ""),
                                        "owner": d.get("Owner", ""), "class": d.get("Class", ""),
                                        "source": d.get("Source", ""), "status": d.get("Status", "")})
        if h.startswith("5."):
            tabs = parse_tables(body)
            if tabs:
                for r in tabs[0]["rows"]:
                    decisions.append({"element": r[0], "diagram": r[1], "adr": r[2],
                                      "reqs": r[3], "status": r[4]})
    return views, integration, decisions


def parse_readme():
    text = read("README.md")
    out = {"topRisks": [], "asks": []}
    for h, body in sections(text):
        items = [re.sub(r"^\d+\.\s*", "", l.strip()) for l in body if re.match(r"^\s*\d+\.\s", l)]
        if h.startswith("Top five risks"):
            out["topRisks"] = items
        if h.startswith("Five decisions"):
            out["asks"] = items
    return out


def git_baseline():
    try:
        h = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ARCH, capture_output=True,
                           text=True, check=True).stdout.strip()
    except Exception:
        h = "unknown"
    return h


def main():
    adrs = parse_adrs()
    constraints, qas, assumptions, oqs = parse_drivers()
    risks = parse_risks()
    trace, gaps = parse_trace()
    flows = parse_flows()
    states = parse_states_doc()
    erds = parse_erds()
    views, integration, decisions = parse_views()
    readme = parse_readme()
    for a in adrs:  # keep the full text out of the payload except for search
        a["search"] = a.pop("fulltext").lower()
    data = {
        "meta": {"generated": date.today().isoformat(), "gitHead": git_baseline(),
                 "baseline": "fbf111c", "analysed": "2026-12-02"},
        "adrs": adrs, "constraints": constraints, "qas": qas, "assumptions": assumptions,
        "openQuestions": oqs, "risks": risks, "trace": trace, "gaps": gaps,
        "flows": flows, "states": states, "erds": erds, "views": views,
        "integration": integration, "decisions": decisions, "readme": readme,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("/* GENERATED by tools/build_data.py from docs/architecture. Do not edit. */\n"
                   "window.ARCH = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    kb = OUT.stat().st_size / 1024
    print(f"wrote {OUT.relative_to(ARCH.parent.parent)} ({kb:.0f} KB)")
    print(f"  adrs={len(adrs)} (blocked={sum(a['status']=='blocked' for a in adrs)}), "
          f"risks={len(risks)}, flows={len(flows)}, states={len(states)}, erds={len(erds)}, views={len(views)}")
    print(f"  constraints={len(constraints)}, qas={len(qas)}, assumptions={len(assumptions)}, "
          f"openQuestions={len(oqs)}, integration={len(integration)}, decisions={len(decisions)}")
    print(f"  trace groups={len(trace)}, trace rows={sum(len(g['rows']) for g in trace)}, gaps={len(gaps)}")
    # sanity checks against the documented counts
    problems = []
    exp = {"adrs": 24, "risks": 29, "flows": 13, "states": 7, "erds": 11, "views": 12,
           "constraints": 22, "assumptions": 14, "openQuestions": 33}
    got = {"adrs": len(adrs), "risks": len(risks), "flows": len(flows), "states": len(states),
           "erds": len(erds), "views": len(views), "constraints": len(constraints),
           "assumptions": len(assumptions), "openQuestions": len(oqs)}
    for k, v in exp.items():
        if got[k] != v:
            problems.append(f"{k}: expected {v}, parsed {got[k]}")
    for a in adrs:
        if len(a["options"]) < 3 or not a["tradeoff"] or a["chosen"] is None:
            problems.append(f"ADR-{a['id']}: options={len(a['options'])}, tradeoff={bool(a['tradeoff'])}, chosen={a['chosen']}")
    for f in flows:
        if not f["participants"] or not f["items"]:
            problems.append(f"{f['id']}: empty flow")
    for v in views:
        if not v["nodes"]:
            problems.append(f"view {v['id']}: no nodes")
    if problems:
        print("PARSE WARNINGS:")
        for p in problems:
            print("  -", p)
        sys.exit(1)
    print("  all counts match the docs")


if __name__ == "__main__":
    main()
