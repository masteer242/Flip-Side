#!/bin/sh
# Joins the source files into the one page that gets deployed.
cd "$(dirname "$0")/src" || exit 1
{ cat a.html b.js k.js s.js w.js p.js m.js c.js d.js e.js g.js h.js f.js; printf '</script>\n</body>\n</html>\n'; } > ../public/index.html
