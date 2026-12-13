# Testing

Run and write tests.

There is no unit test tool and no lint script in `web/package.json`.

1. Type-check and build: in `web/`, run `npm run build` (`tsc -b && vite build`).
2. Leak check: `npm run check:bundle` builds, then runs `web/scripts/check-bundle.mjs`. It fails if `web/dist` holds a source map, a `"<category>.<id>"` key not in `tier.json`, composer data, or (when `../sounds-premium` is present) any premium key or recipe row. CI runs it on every push (`.github/workflows/ci.yml`).
3. Check by hand: run `npm run dev`, open http://localhost:5192, play sounds, and check `/docs`. Sound output can only be checked by listening.
