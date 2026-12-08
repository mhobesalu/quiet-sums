# Builds the web app from app.html + gen.js.
#   index.html     - website / home-screen version (manifest + offline service worker); the store apps are built from this (native/build-web.js)
#   artifact.html  - single-file copy for the private claude.ai link
gen=open('gen.js').read()
gen=gen[:gen.index('module.exports')]
import base64
font=base64.b64encode(open('assets/figtree-latin.woff2','rb').read()).decode()
app=open('app.html').read().replace('/*GEN*/',gen).replace('/*FONT*/',font)
open('artifact.html','w').write(app)
pwa=app.replace('<!--PWA-->','<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Quiet Sums">')
pwa=pwa.replace('</body>',"<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});</script>\n</body>")
open('index.html','w').write(pwa)
print('built index.html + artifact.html')
