# Own-code security audit — 12 Dec 2026
Scope: index.html, app.js, core.js. No dependencies, no wallet, no storage.
- FIXED: API-supplied symbol/dex/source/error text was inserted via innerHTML
  unescaped (XSS if a token symbol contained markup). All dynamic strings now
  pass through esc().
- FIXED: no CSP. Added Content-Security-Policy meta: self scripts only,
  connect-src limited to CoinGecko + DexScreener, base-uri none.
- FIXED: unbounded USD amount; capped at $1B, NaN/negative rejected.
- PASS: mint/recipient validated as base58 32-44 chars before use; URL params
  encoded; Solana Pay amount numeric via toPrecision.
- PASS: API key only in gitignored config.js, never in repo; .env.example and
  config.example.js contain placeholders only. No secrets in tree (grep clean).
- PASS: no eval, no inline handlers, no localStorage, no tracking.
- UNKNOWN: CoinGecko keyed path untested until Analyst key arrives; DexScreener
  fallback live-tested via Node. Browser fetch in this VM blocked by proxy, so
  screenshots use labelled recorded demo data (?demo=1), never presented as live.
