"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);
const CG="https://pro-api.coingecko.com/api/v3";
const key=()=> (window.SWAPRECEIPT_CONFIG&&window.SWAPRECEIPT_CONFIG.COINGECKO_API_KEY)||"";
const fmt=(n,d=2)=>n==null||!isFinite(n)?"unknown":"$"+Number(n).toLocaleString("en-US",{maximumFractionDigits:d});
const fmtTok=n=>n==null?"unknown":Number(n).toLocaleString("en-US",{maximumSignificantDigits:6});
async function cgMarket(mint){
  const h={"x-cg-pro-api-key":key(),accept:"application/json"},enc=encodeURIComponent(mint);
  const [pr,pl]=await Promise.all([
    fetch(`${CG}/onchain/simple/networks/solana/token_price/${enc}?include_24hr_price_change=true`,{headers:h}),
    fetch(`${CG}/onchain/networks/solana/tokens/${enc}/pools`,{headers:h})]);
  if(!pr.ok||!pl.ok)throw new Error("CoinGecko HTTP "+(!pr.ok?pr.status:pl.status));
  const pj=await pr.json(),lj=await pl.json();
  const at=(pj.data&&pj.data.attributes)||{};
  const price=at.token_prices&&at.token_prices[mint]?parseFloat(at.token_prices[mint]):null;
  const chg=at.h24_price_change_percentage&&at.h24_price_change_percentage[mint]!=null?parseFloat(at.h24_price_change_percentage[mint]):null;
  const pools=(lj.data||[]).map(r=>{const a=r.attributes||{},rel=r.relationships||{};
    const base=rel.base_token&&rel.base_token.data?String(rel.base_token.data.id).replace(/^solana_/,""):"";
    const tx=a.transactions&&a.transactions.h24?a.transactions.h24:{};
    return{dex:rel.dex&&rel.dex.data?rel.dex.data.id:"dex",name:a.name||"",side:base===mint?"base":"other",
      liq:a.reserve_in_usd!=null?parseFloat(a.reserve_in_usd):null,
      vol:a.volume_usd&&a.volume_usd.h24!=null?parseFloat(a.volume_usd.h24):null,
      price:a.base_token_price_usd!=null?parseFloat(a.base_token_price_usd):null,
      created:a.pool_created_at?Date.parse(a.pool_created_at):null,
      buys:tx.buys!=null?tx.buys:null,sells:tx.sells!=null?tx.sells:null};})
    .sort((a,b)=>(b.liq||0)-(a.liq||0));
  const top=pools.find(p=>p.side==="base")||pools[0];
  if(!top&&price==null)return null;
  return{source:"CoinGecko API",symbol:top?top.name.split(" / ")[0]:"",priceUsd:price!=null?price:top.price,
    priceChange24hPct:chg,liquidityUsd:top?top.liq:null,volume24hUsd:top?top.vol:null,
    poolAgeHours:top&&top.created?(Date.now()-top.created)/36e5:null,
    buys24h:top?top.buys:null,sells24h:top?top.sells:null,dex:top?top.dex:null,pools:pools.slice(0,5)};
}
async function dexMarket(mint){
  const r=await fetch("https://api.dexscreener.com/latest/dex/tokens/"+encodeURIComponent(mint));
  if(!r.ok)throw new Error("DexScreener HTTP "+r.status);
  const j=await r.json();const pairs=(j.pairs||[]).filter(p=>p.chainId==="solana")
    .sort((a,b)=>((b.liquidity&&b.liquidity.usd)||0)-((a.liquidity&&a.liquidity.usd)||0));
  const p=pairs[0];if(!p)return null;
  return{source:"DexScreener (no CoinGecko key configured)",symbol:p.baseToken?p.baseToken.symbol:"",
    priceUsd:parseFloat(p.priceUsd),priceChange24hPct:p.priceChange?p.priceChange.h24:null,
    liquidityUsd:p.liquidity?p.liquidity.usd:null,volume24hUsd:p.volume?p.volume.h24:null,
    poolAgeHours:p.pairCreatedAt?(Date.now()-p.pairCreatedAt)/36e5:null,
    buys24h:p.txns&&p.txns.h24?p.txns.h24.buys:null,sells24h:p.txns&&p.txns.h24?p.txns.h24.sells:null,
    dex:p.dexId,pools:pairs.slice(0,5).map(x=>({dex:x.dexId,name:(x.baseToken||{}).symbol+" / "+(x.quoteToken||{}).symbol,liq:x.liquidity?x.liquidity.usd:null,vol:x.volume?x.volume.h24:null}))};
}
function demoMarket(mint){const d={"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v":{symbol:"USDC",priceUsd:1.00049,liquidityUsd:1696587,volume24hUsd:42000000,dex:"raydium"},"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263":{symbol:"BONK",priceUsd:0.000001886,liquidityUsd:181917,volume24hUsd:850000,dex:"raydium"}}[mint];if(!d)return null;return{source:"recorded demo data (12 Dec 2026 live check)",priceChange24hPct:0,poolAgeHours:9000,buys24h:1200,sells24h:1100,pools:[{dex:d.dex,liq:d.liquidityUsd}],...d};}
let last=null;
async function run(){
  const mint=$("mint").value.trim(),usd=parseFloat($("usd").value),out=$("out");
  if(!isSolanaAddress(mint)){out.innerHTML='<p class="bad">Paste a valid Solana token mint address.</p>';return;}
  if(!(usd>0)||usd>1e9){out.innerHTML='<p class="bad">Enter an amount in dollars (max $1B).</p>';return;}
  out.innerHTML='<p>Checking live pools…</p>';$("check").disabled=true;
  try{
    let m=new URLSearchParams(location.search).get("demo")?demoMarket(mint):null;
    if(key()){try{m=await cgMarket(mint);}catch(e){console.warn(e);}}
    if(!m)m=await dexMarket(mint);
    if(!m){out.innerHTML='<p class="bad">No Solana pool found for this mint. That itself is a warning.</p>';return;}
    const q=quote({usdAmount:usd,...m});
    if(!q.ok){out.innerHTML='<p class="bad">Could not price this token: '+esc(q.errors.join(', '))+'</p>';return;}
    last={mint,usd,m,q};
    const cls=q.verdict==="Looks reasonable"?"good":q.verdict==="Proceed with caution"?"warn":"bad";
    out.innerHTML=`
      <div class="verdict ${cls}">${q.verdict}</div>
      <div class="grid">
        <div><span>You pay</span><strong>${fmt(usd)}</strong></div>
        <div><span>Headline price</span><strong>${fmt(m.priceUsd,6)}</strong></div>
        <div><span>Tokens at headline</span><strong>${fmtTok(q.tokensAtSpot)} ${esc(m.symbol||"")}</strong></div>
        <div><span>After est. impact</span><strong>${q.tokensAfterImpact!=null?fmtTok(q.tokensAfterImpact):"unknown"}</strong></div>
        <div><span>Est. price impact</span><strong>${q.impactPct!=null?q.impactPct.toFixed(2)+"%":"unknown"}</strong></div>
        <div><span>Your real price</span><strong>${q.effectivePrice!=null?fmt(q.effectivePrice,6):"unknown"}</strong></div>
        <div><span>Deepest pool</span><strong>${fmt(m.liquidityUsd,0)} · ${esc(m.dex||"")}</strong></div>
        <div><span>24h volume</span><strong>${fmt(m.volume24hUsd,0)}</strong></div>
      </div>
      ${q.flags.length?'<ul>'+q.flags.map(f=>`<li class="${f.level}">${f.text}</li>`).join("")+'</ul>':'<p class="good">No cost red flags at this amount.</p>'}
      <p class="note">Impact is a constant-product estimate from pool liquidity, not a routed quote. Market data: ${esc(m.source)}.${m.source==="CoinGecko API"?" Data by CoinGecko API.":""} Not financial advice.</p>
      ${m.pools&&m.pools.length?'<p class="note">Top pools: '+m.pools.map(x=>esc(x.dex||"dex")+" "+fmt(x.liq,0)).join(" · ")+'</p>':""}
      <div class="row"><button id="copy">Copy receipt</button><button id="share">Copy check link</button><button id="paylink">Make Solana Pay link</button></div>
      <p id="payout" class="note"></p>`;
    $("share").onclick=async()=>{const u=location.origin+location.pathname+"?mint="+encodeURIComponent(mint)+"&usd="+usd;await navigator.clipboard.writeText(u);$("share").textContent="Link copied";};
    $("copy").onclick=async()=>{await navigator.clipboard.writeText(receiptText({symbol:m.symbol,mint,usdAmount:usd,q,source:m.source}));$("copy").textContent="Copied";};
    $("paylink").onclick=()=>{
      const rec=prompt("Recipient Solana wallet address for the payment link:");
      if(!rec)return;
      try{const url=solanaPayUrl({recipient:rec.trim(),amount:Number((q.tokensAfterImpact||q.tokensAtSpot).toPrecision(6)),splToken:mint,label:"SwapReceipt",message:"Checked with SwapReceipt"});
        $("payout").innerHTML='Solana Pay link: <a href="'+url+'">'+url+'</a>';}
      catch(e){$("payout").textContent="Invalid recipient address.";}};
  }catch(e){out.innerHTML='<p class="bad">Live data failed ('+esc(e.message)+'). Try again in a minute.</p>';}
  finally{$("check").disabled=false;}
}
document.addEventListener("DOMContentLoaded",()=>{
  $("check").onclick=run;
  document.querySelectorAll("[data-mint]").forEach(b=>b.onclick=()=>{$("mint").value=b.dataset.mint;run();});
  $("mint").addEventListener("keydown",e=>{if(e.key==="Enter")run();});
  const qs=new URLSearchParams(location.search);
  if(qs.get("mint")){$("mint").value=qs.get("mint");if(qs.get("usd"))$("usd").value=qs.get("usd");run();}
});
