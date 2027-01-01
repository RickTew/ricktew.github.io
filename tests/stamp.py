#!/usr/bin/env python3
"""The page and its scripts must be of the same day (1 Jan 2027: Rick's phone showed the new page with an old style file, a complete mess).
Every own script on the home page carries ?v=<its content>, so a stored older copy can never be used with a newer page.
After any edit of a script the home page loads: python3 tests/stamp.py . To only look: python3 tests/stamp.py --check (the page tests run it)."""
import hashlib,os,re,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
s=open('index.html',encoding='utf-8',newline='').read()
def mark(m): return '%s/%s?v=%s"'%(m[1],m[2],hashlib.sha256(open(m[2],'rb').read()).hexdigest()[:8])
n=re.sub(r'(<script src=")/(js/[\w.-]+\.js)(?:\?v=\w+)?"',mark,s)
css=re.findall(r'<link rel="stylesheet" href="/css/[^"]+"',s)
if css: sys.exit('FAIL: the home page loads a style file on its own again: '+css[0]+' . Its styles belong inside index.html.')
if n==s: print('ok, every script on the home page carries its own mark')
elif '--check' in sys.argv: sys.exit('FAIL: a script changed and the home page still names the old one. Run: python3 tests/stamp.py')
else: open('index.html','w',encoding='utf-8',newline='').write(n); print('marked')
