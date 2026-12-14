// Live check against public DexScreener (CoinGecko key not yet claimed).
// Exercises the same core quote math the UI uses. No mock data.
const {quote}=require("../core.js");
async function check(mint,usd){
  const r=await fetch("https://api.dexscreener.com/latest/dex/tokens/"+mint);
  const j=await r.json();
  const p=(j.pairs||[]).filter(x=>x.chainId==="solana").sort((a,b)=>((b.liquidity||{}).usd||0)-((a.liquidity||{}).usd||0))[0];
  if(!p){console.log(mint,"no pair");return;}
  const q=quote({usdAmount:usd,priceUsd:parseFloat(p.priceUsd),liquidityUsd:p.liquidity?p.liquidity.usd:null,
    volume24hUsd:p.volume?p.volume.h24:null,priceChange24hPct:p.priceChange?p.priceChange.h24:null,
    poolAgeHours:p.pairCreatedAt?(Date.now()-p.pairCreatedAt)/36e5:null,
    buys24h:p.txns&&p.txns.h24?p.txns.h24.buys:null,sells24h:p.txns&&p.txns.h24?p.txns.h24.sells:null});
  console.log(`${p.baseToken.symbol} $${usd}: price $${p.priceUsd} liq $${Math.round(p.liquidity.usd).toLocaleString()} impact ${q.impactPct.toFixed(3)}% tokens ${q.tokensAfterImpact.toPrecision(6)} verdict "${q.verdict}"`);
}
(async()=>{await check("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",50);
await check("DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",50);
await check("DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",500000);})();
