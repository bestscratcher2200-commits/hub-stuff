#!/usr/bin/env python3
"""Static server for the 3D map viewer with Cache-Control: no-store.
(prevents browsers/proxies caching stale modules or 404s between iterations)"""
import http.server

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

if __name__ == "__main__":
    server = http.server.ThreadingHTTPServer(("0.0.0.0", 8827), Handler)
    print("viewer on 0.0.0.0:8827", flush=True)
    server.serve_forever()
