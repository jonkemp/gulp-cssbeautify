# Working on gulp-cssbeautify

The through2 transform in `index.js` passes null Vinyl files through and rejects streams with PluginError. Buffered files are formatted with cssbeautify and returned as Buffers. Preserve file metadata when replacing contents.

Extend `test/main.js` for option and stream behavior. Check `test/file.css` before changing fixture expectations.

## Verification

Use Node 24 for local checks. From the repository root, run `npm ci`, then `npm run lint` and `npm test`. The default Gulp task also starts a watcher. Use the npm scripts for one-shot checks. The legacy CI matrix in `.github/workflows/main.yml` uses older Node versions.

## Coverage

Run `npm run coverage:gate` on Node 24 to collect the suite once and check
both line thresholds. Run `npm run test:coverage-gate` after policy edits.
Review missed lines in `coverage/gate.json`. See [Coverage](README.md#coverage)
for the measured floor and source inventory.
