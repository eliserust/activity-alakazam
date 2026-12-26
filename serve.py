#!/usr/bin/env python3
"""Preview the site locally:  python3 serve.py  [port]"""
import functools
import http.server
import sys
import webbrowser
from pathlib import Path

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        if "apple-touch-icon" not in (args[0] if args else ""):
            super().log_message(fmt, *args)


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
handler = functools.partial(
    NoCache,
    directory=str(Path(__file__).resolve().parent / "public"),
)
with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
    url = f"http://localhost:{port}"
    print(f"California Victory Tour Spinner is running at {url}  (Ctrl+C to stop)")
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print()
