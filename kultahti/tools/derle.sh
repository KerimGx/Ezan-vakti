#!/bin/sh
# Atlası paketler ve web/app.js dosyasını üretir.
set -e; cd "$(dirname "$0")/.."; [ "$1" = atlassiz ] || python3 -I tools/paketle.py
npx esbuild src/main.js --bundle --minify --target=chrome80 --outfile=web/app.js --log-level=warning && ls -la web/app.js | awk '{print "app.js",$5}'
