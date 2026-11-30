"""Local preview server that tells the browser not to cache, so edits always show on refresh.
   python3 pipeline/tools/serve.py [port]   (serves site/ on http://localhost:8765)"""
import functools, http.server, os, sys
class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'site')
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
print(f'BLACKOUT preview on http://localhost:{port} (Ctrl+C to stop)')
http.server.ThreadingHTTPServer(('', port), functools.partial(NoCache, directory=root)).serve_forever()
