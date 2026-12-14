# Submission package — Long Tail Consumer Apps

- Listing: https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data/
- Deadline: 15 Dec 2026 23:59 UTC (16 Dec 02:59 TRT). Winners 22 Dec.
- Prizes: 1st $3,000 USDC, 2nd $2,000, 3rd $1,250, each + 1y CoinGecko Lite;
  4th/5th Analyst plan only, no cash.
- Required: live demo link, public GitHub repo, demo video ≤3 min
  (YouTube/Loom/X, link-viewable), README with setup + .env.example,
  "How CoinGecko API is used", "How Solana is used", 2–4 screenshots/GIFs,
  CoinGecko attribution. All present in README except screenshots/video/demo
  hosting, which need Mehmet approval (GitHub push, Pages, YouTube upload).
- Rules verified on official listing 12 Dec 2026: worldwide, Turkey not
  excluded (CoinGecko regional list), one project one track, different
  projects per track allowed, CoinGecko data core, Solana use required,
  no leaked keys, no fabricated results, AI tools explicitly encouraged,
  no live presentation.
- Distinct from RugScan (Trading/Analytics entry): RugScan scores token
  risk (authorities, holders, creator). SwapReceipt is a consumer checkout
  receipt: amount-specific true cost, impact, verdict, shareable receipt,
  Solana Pay link. No shared code beyond the CoinGecko endpoint shapes.

## Analyst key form (URGENT, closes 12 Dec 23:59 UTC / 13 Dec 02:59 TRT)
Form: https://tally.so/r/4arjxO
Fields (verified on the live form 12 Dec 2026):
1. Email address (key is emailed here) — Mehmet enters his own.
2. Name.
3. X handle or profile link (optional) — traderxas.
4. Superteam Earn profile link (required, matches registration).
5. GitHub profile URL (optional) — github.com/cezo484.
6. Country of residence (required, eligibility) — Türkiye.
This is API access registration, not project submission. Key: Analyst plan,
500k calls, 500 RPM, free until 31 Dec 2026, REST + WebSocket, no webhooks.
Do not share/publish the key; never commit it.

## Final submission text (paste-ready)
Title: SwapReceipt — know the real cost before you swap
One-liner: Paste a Solana token and a dollar amount; get a plain-language
receipt of tokens after estimated price impact, pool depth, sell pressure and
one verdict before you sign. CoinGecko onchain price + pool data drives every
number; Solana Pay link turns a checked quote into a payable request.
Demo: https://cezo484.github.io/swapreceipt/ · Repo: https://github.com/cezo484/swapreceipt ·
Video: video/swapreceipt-demo.mp4 (36s, upload after approval)
Screenshots: screenshots/01-04 (02-04 use labelled recorded demo data)

## Exact approval steps (Mehmet, each separate)
1. Analyst form https://tally.so/r/4arjxO — Email: mehmet.10gann@gmail.com
   (confirm), Name: Mehmet Ongan, X: traderxas,
   Superteam profile: https://superteam.fun/earn/t/mehmet484,
   GitHub: https://github.com/cezo484, Country: Türkiye. Closes 13 Dec 02:59 TRT.
2. GitHub push + Pages:
   cd ~/workspace/hackathon-builds/coingecko-consumer && git init && git add -A && git commit -m "SwapReceipt" && gh repo create swapreceipt --public --source=. --push
   then enable Pages (main, root) -> https://cezo484.github.io/swapreceipt/
3. Upload video/swapreceipt-demo.mp4 to YouTube (Mehmet750) unlisted/public.
4. Superteam submission on Consumer Apps listing with demo/repo/video links.
