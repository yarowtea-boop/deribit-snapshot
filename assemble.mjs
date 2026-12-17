// Assemble one relay bundle from the three raw Deribit responses.
// Fails (exit 1) on tiny/empty payloads so the previous snapshot is kept.
import { readFileSync, writeFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
// Deribit REST wraps payloads in `result`; accept both shapes.
const unwrap = (v, key) => (v && v[key] !== undefined ? v[key] : v);
const chainBody = unwrap(read('out/chain.json'), 'result');
const barsBody = unwrap(read('out/bars.json'), 'result');
const tickerBody = unwrap(read('out/ticker.json'), 'result');

const rows = Array.isArray(chainBody) ? chainBody.length : 0;
const ticks = (barsBody && Array.isArray(barsBody.ticks)) ? barsBody.ticks.length : 0;
const hasTicker = Boolean(tickerBody && tickerBody.instrument_name);

if (rows < 50) {
  console.error(`refusing tiny chain snapshot rows=${rows}`);
  process.exit(1);
}
if (ticks < 100) {
  console.error(`refusing tiny bars snapshot ticks=${ticks}`);
  process.exit(1);
}
if (!hasTicker) {
  console.error('refusing snapshot without ticker.result.instrument_name');
  process.exit(1);
}

const bundle = {
  ok: true,
  fetchedAt: Date.now(),
  source: 'github-actions-deribit-public',
  chain: { result: chainBody },
  bars: barsBody,
  ticker: { result: tickerBody },
};
writeFileSync('snapshot.json', JSON.stringify(bundle));
console.log(`bundle ok rows=${rows} ticks=${ticks} ticker=${tickerBody.instrument_name}`);
