#!/usr/bin/env python3
"""Shows this repo on this Mac: python3 tests/serve.py [port], then http://127.0.0.1:8795/ninja/ . A big request queue, so no picture is
dropped. On any host that is not ricktew.com the Ninja Camp page sends no mail and opens no payment."""
import http.server,os,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header('Cache-Control','no-store'); super().end_headers()
    def log_message(self,*a): pass
class S(http.server.ThreadingHTTPServer): request_queue_size=256; daemon_threads=True
S(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8795),H).serve_forever()
