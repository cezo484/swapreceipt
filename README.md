# SwapReceipt — know the real cost before you swap

Paste a Solana token mint, enter how many dollars you plan to swap, and get a
plain-language receipt before you sign anything: tokens at the headline price,
tokens after estimated price impact, your real effective price, pool depth,
24h volume, sell pressure, and one clear verdict — **Looks reasonable**,
**Proceed with caution**, or **Do not swap yet**. Copy the receipt to share it,
or turn it into a Solana Pay payment link for the checked amount.

Built for **Long Tail: Consumer Apps with CoinGecko Data** (Superteam x
CoinGecko, 1–15 Dec 2026). New, separate project built from 12 Dec 2026.
It is not a risk scanner: it answers the consumer question "what will this
swap actually cost me at my amount?" — the same token can be fine at $50 and
a terrible idea at $5,000, and the receipt shows why.

## Live demo and repository

- Demo: https://cezo484.github.io/swapreceipt/
- Repository: https://github.com/cezo484/swapreceipt

## Run it

No build step, no dependencies. Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000   # then http://localhost:8000
```

Tests (Node, no install): `node tests/core.test.js` — 9/9 passing.
Live data check: `node scripts/live-test.js`.

## How CoinGecko API is used

CoinGecko onchain data is the core of the product. With an Analyst key
(claimed through the hackathon access form), the app calls:

- `GET /onchain/simple/networks/solana/token_price/{mint}?include_24hr_price_change=true`
  — live price and 24h change.
- `GET /onchain/networks/solana/tokens/{mint}/pools` — pools with
  `reserve_in_usd` (liquidity), `volume_usd.h24`, `pool_created_at`, and
  24h buy/sell transaction counts.

Those fields drive every number on the receipt: price impact is estimated
from the deepest pool's liquidity, sell pressure from buy/sell counts, pool
age from creation time. Data is attributed on screen ("Data by CoinGecko
API") whenever CoinGecko supplied it.

Key setup: copy `config.example.js` to `config.js`, paste the key.
`config.js` is gitignored; never commit a real key. Without a key the app
falls back to the public DexScreener API and labels the source honestly —
the receipt never presents fallback data as CoinGecko data.

## How Solana is used

- The product is Solana-native: it prices Solana SPL tokens from their
  onchain DEX pools (network id `solana` in every CoinGecko call).
- "Make Solana Pay link" generates a spec-compliant Solana Pay transfer
  request URL (`solana:<recipient>?amount=…&spl-token=<mint>&label=…`) for
  the impact-checked token amount, so a checked quote becomes a payable
  request in any Solana wallet.
- Read-only and safe: no wallet connection, no signing, no custody, nothing
  stored. The user checks first and signs in their own wallet afterwards.

## How the estimate works (and its limits)

Price impact uses a constant-product approximation: quote-side reserves are
taken as half of pool liquidity in USD, impact = amount / (quote side +
amount). Concentrated-liquidity pools (Orca Whirlpools, Raydium CLMM) can
differ from this estimate, and a routed multi-pool quote can beat the single
deepest pool. The UI labels it an estimate, not a routed quote. Verdict
thresholds: liquidity under $10k or impact ≥5% blocks; thin liquidity,
impact ≥1%, volume under $1k, pool under a day old, sell pressure over 65%,
or a >100% 24h move warns.

## Files

- `index.html` — page and styles. `app.js` — fetching and rendering.
- `core.js` — pure quote math, Solana Pay URL builder, receipt text
  (shared by browser and Node tests).
- `tests/core.test.js` — 9 unit tests. `scripts/live-test.js` — live check.
- `config.example.js` / `.env.example` — key setup, no real keys.

## License

MIT.
