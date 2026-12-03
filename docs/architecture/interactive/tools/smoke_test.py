#!/usr/bin/env python3
"""Headless-Chrome smoke test for the interactive architecture explorer.

Serves the explorer over localhost (the test page is generated in memory, so no files are
written), loads it in headless Chrome, runs tools/smoke_test.js (clicks, filters, steps, sliders,
theme toggle) and prints PASS or FAIL per check. Exit code 1 on any failure.

    python3 docs/architecture/interactive/tools/smoke_test.py

Set CHROME to a Chrome or Chromium binary if it is not found automatically.
Standard library only.
"""
import functools
import http.server
import os
import pathlib
import re
import shutil
import subprocess
import sys
import threading

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def _send(self, body, ctype):
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/__smoke.html":
            html = (ROOT / "index.html").read_text(encoding="utf-8")
            self._send(html.replace("</body>", '<script src="/__smoke_test.js"></script></body>').encode(), "text/html")
        elif path == "/__smoke_test.js":
            self._send((HERE / "smoke_test.js").read_bytes(), "text/javascript")
        else:
            super().do_GET()


def find_chrome():
    if os.environ.get("CHROME"):
        return os.environ["CHROME"]
    for c in ("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium"):
        if pathlib.Path(c).exists():
            return c
    for name in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser"):
        p = shutil.which(name)
        if p:
            return p
    return None


def main():
    chrome = find_chrome()
    if not chrome:
        print("No Chrome or Chromium found. Set CHROME=/path/to/chrome.")
        return 2
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(ROOT)))
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    try:
        r = subprocess.run([chrome, "--headless=new", "--disable-gpu", "--no-sandbox", "--force-prefers-reduced-motion",
                            "--virtual-time-budget=90000", "--window-size=1500,1000", "--enable-logging=stderr", "--v=0",
                            "--dump-dom", f"http://127.0.0.1:{port}/__smoke.html?theme=light#/overview"],
                           capture_output=True, text=True, timeout=300)
    finally:
        httpd.shutdown()
    m = re.search(r'<pre id="testout">(.*?)</pre>', r.stdout, re.S)
    if not m:
        print("No test output captured. The page may have failed to load.")
        return 2
    lines = [re.sub(r"<[^>]+>", "", l) for l in m.group(1).splitlines()]
    for l in lines:
        print(l.replace("&gt;", ">").replace("&amp;", "&"))
    passed = sum(l.startswith("PASS") for l in lines)
    failed = sum(l.startswith("FAIL") for l in lines)
    for l in r.stderr.splitlines():
        if "CONSOLE" in l and re.search(r"uncaught|error", l, re.I):
            print("CONSOLE:", l[l.find("CONSOLE"):][:240])
    print(f"\n{passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
