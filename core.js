// SwapReceipt core: pure quote math, no network. Browser + Node.
"use strict";
function isSolanaAddress(s){return typeof s==="string"&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s.trim());}
// Constant-product estimate: buying with usdIn against a pool whose total
// liquidity (both sides, USD) is L. Quote side ~= L/2. Impact fraction =
// usdIn/(quoteSide+usdIn). This is an estimate, labelled as such in UI.
function quote(input){
  const {usdAmount, priceUsd, liquidityUsd, volume24hUsd, priceChange24hPct, poolAgeHours, buys24h, sells24h}=input||{};
  const errors=[];
  if(!(usdAmount>0))errors.push("amount must be positive");
  if(!(priceUsd>0))errors.push("price unavailable");
  if(errors.length)return{ok:false,errors};
  const tokensAtSpot=usdAmount/priceUsd;
  let impactPct=null,tokensAfterImpact=null,effectivePrice=null;
  if(liquidityUsd>0){
    const quoteSide=liquidityUsd/2;
    impactPct=(usdAmount/(quoteSide+usdAmount))*100;
    tokensAfterImpact=tokensAtSpot*(1-impactPct/100);
    effectivePrice=usdAmount/tokensAfterImpact;
  }
  const sellPressure=(buys24h!=null&&sells24h!=null&&(buys24h+sells24h)>0)?sells24h/(buys24h+sells24h):null;
  const flags=[];
  if(liquidityUsd==null)flags.push({level:"warn",text:"Pool liquidity could not be measured, so price impact is unknown."});
  else if(liquidityUsd<10000)flags.push({level:"bad",text:"Liquidity under $10,000. Even a small buy moves the price a lot, and selling may be hard."});
  else if(liquidityUsd<50000)flags.push({level:"warn",text:"Thin liquidity (under $50,000). Keep the amount small."});
  if(impactPct!=null&&impactPct>=5)flags.push({level:"bad",text:`Estimated price impact ${impactPct.toFixed(1)}%. You would get far fewer tokens than the headline price suggests.`});
  else if(impactPct!=null&&impactPct>=1)flags.push({level:"warn",text:`Estimated price impact ${impactPct.toFixed(2)}%.`});
  if(volume24hUsd!=null&&volume24hUsd<1000)flags.push({level:"warn",text:"24h volume under $1,000. This token barely trades."});
  if(poolAgeHours!=null&&poolAgeHours<24)flags.push({level:"warn",text:"The deepest pool is under a day old."});
  if(sellPressure!=null&&sellPressure>0.65)flags.push({level:"warn",text:`Sell pressure: ${Math.round(sellPressure*100)}% of 24h trades were sells.`});
  if(priceChange24hPct!=null&&Math.abs(priceChange24hPct)>100)flags.push({level:"warn",text:`Price moved ${priceChange24hPct.toFixed(0)}% in 24h. Expect a wild ride.`});
  const verdict=flags.some(f=>f.level==="bad")?"Do not swap yet":flags.length?"Proceed with caution":"Looks reasonable";
  return{ok:true,tokensAtSpot,impactPct,tokensAfterImpact,effectivePrice,sellPressure,flags,verdict};
}
// Solana Pay transfer-request URL (spec: solana:<recipient>?amount=&spl-token=&label=&message=)
function solanaPayUrl({recipient,amount,splToken,label,message}){
  if(!isSolanaAddress(recipient))throw new Error("invalid recipient");
  const p=new URLSearchParams();
  if(amount!=null)p.set("amount",String(amount));
  if(splToken){if(!isSolanaAddress(splToken))throw new Error("invalid spl-token");p.set("spl-token",splToken);}
  if(label)p.set("label",label);
  if(message)p.set("message",message);
  const q=p.toString();return `solana:${recipient}${q?"?"+q:""}`;
}
function receiptText({symbol,mint,usdAmount,q,source}){
  const lines=[`SwapReceipt: $${usdAmount} of ${symbol||"token"} (${mint})`,
    `Headline price tokens: ${q.tokensAtSpot.toPrecision(6)}`];
  if(q.tokensAfterImpact!=null)lines.push(`After est. ${q.impactPct.toFixed(2)}% impact: ${q.tokensAfterImpact.toPrecision(6)} tokens`);
  lines.push(`Verdict: ${q.verdict}`,`Market data: ${source}. Estimate only, not financial advice.`);
  return lines.join("\n");
}
if(typeof module!=="undefined")module.exports={isSolanaAddress,quote,solanaPayUrl,receiptText};
