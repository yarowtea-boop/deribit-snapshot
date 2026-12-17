// Assemble one relay bundle from the three raw Deribit responses.
// Fails (exit 1) on tiny/empty payloads so the previous snapshot is kept.
import { readFileSync, writeFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const chain = read('out/chain.json');
const bars = read('out/bars.json');
const ticker = read('out/ticker.json');

const rows = (chain && Array.isArray(chain.result)) ? chain.result.length : 0;
const ticks = (bars && Array.isArray(bars.ticks)) ? bars.ticks.length : 0;
const hasTicker = Boolean(ticker && ticker.result && ticker.result.instrument_name);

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
  chain: { result: chain.result },
  bars,
  ticker: { result: ticker.result },
};
writeFileSync('snapshot.json', JSON.stringify(bundle));
console.log(`bundle ok rows=${rows} ticks=${ticks} ticker=${ticker.result.instrument_name}`);
