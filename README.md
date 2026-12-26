# Flip Side

A first-person house flipping game that runs in the browser. Buy a wreck, do it up, sell it, buy a bigger wreck.

- `public/index.html` is the whole game. Cloudflare serves this file.
- `src/` holds the same code in smaller parts. After changing one, run `./build.sh` to rebuild the page.
- Every push to `main` deploys to Cloudflare.
