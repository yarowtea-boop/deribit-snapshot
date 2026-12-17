# deribit-snapshot

Public market-data snapshots from the Deribit public API (BTC options chain,
BTC-PERPETUAL 1H OHLCV, ticker). Research pipeline input.

- **No secrets. No accounts. Public endpoints only.**
- Published by GitHub Actions every 5 minutes to the `snap` branch:
  `snap/snapshot.json` — bundle shape `{ ok, fetchedAt, source, chain: { result: [...] }, bars, ticker: { result: {...} } }`
- Old snapshot is kept if any upstream fetch fails (never publishes partial data).
