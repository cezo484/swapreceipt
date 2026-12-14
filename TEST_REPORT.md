# Test report — 12 Dec 2026
- Unit: node tests/core.test.js — 9/9 PASS (address, deep/thin pool, unknown
  liquidity, invalid input, Solana Pay URL, receipt, sell pressure, huge amount).
- Live (Node, DexScreener fallback): USDC $50 impact 0.006% reasonable;
  BONK $50 impact 0.055% reasonable; BONK $500,000 impact 84.6% blocked.
- Screenshots: 4 rendered headless Chrome; 02-04 labelled recorded demo data
  because VM browser cannot reach external APIs (proxy). UNKNOWN: keyed
  CoinGecko path, real-wallet Solana Pay.
- Video: video/swapreceipt-demo.mp4, 36s slideshow of real screenshots.
