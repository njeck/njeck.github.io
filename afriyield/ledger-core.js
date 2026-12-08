"use strict";
function makeEngine(){
 const currencies=new Set(["NGN","XAF","USD","EUR","GHS","KES","ZAR"]), exchanges=new Set(["NGX","BVMAC","BRVM","GSE","NSE","JSE","OTHER"]);
 const fail=m=>{throw new Error(m)};
 const txt=(v,name,pattern)=>{if(typeof v!=="string"||!pattern.test(v))fail("Invalid "+name);return v};
 const date=(v,name="date")=>{txt(v,name,/^\d{4}-\d{2}-\d{2}$/);if(v<"1900-01-01"||v>"2100-12-31"||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)fail("Invalid "+name);return v};
 const id=v=>txt(v,"record ID",/^[a-zA-Z0-9_-]{1,80}$/);
 const portfolio=v=>txt(v,"portfolio",/^[\p{L}\p{N} _.-]{1,40}$/u);
 const symbol=v=>txt(v,"symbol",/^[A-Z0-9][A-Z0-9._-]{0,14}$/);
 const currency=v=>{if(!currencies.has(v))fail("Unsupported currency");return v};
 const exchange=v=>{if(!exchanges.has(v))fail("Unsupported exchange");return v};
 function cash(v,label="amount",positive=false){txt(v,label,/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/);let [a,b=""]=v.split(".");let n=BigInt(a)*100n+BigInt((b+"00").slice(0,2));if(positive&&n===0n)fail(label+" must be positive");return n}
 function qty(v,label="quantity"){txt(v,label,/^[1-9]\d{0,8}$/);return BigInt(v)}
 function link(v,required=false){if(!v&&!required)return "";return txt(v,"HTTPS source",/^https:\/\/[a-z0-9](?:[a-z0-9.-]{0,250})\.[a-z]{2,}(?:[/?#][^\s\\\u0000-\u001f\u007f]{0,1500})?$/i)}
 function key(v){return exchange(v.exchange)+"|"+symbol(v.symbol)+"|"+currency(v.currency)}
 function instrument(v){return {exchange:exchange(v.exchange),symbol:symbol(v.symbol),currency:currency(v.currency)}}
 function format(n){if(n===null||n===undefined)return "—";const sign=n<0n?"−":"";let a=n<0n?-n:n;return sign+(a/100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,",")+"."+(a%100n).toString().padStart(2,"0")}
 const sum=(a,k)=>a.reduce((n,r)=>n+r[k],0n);
 function event(v,asOf){
  if(!v||typeof v!=="object")fail("Invalid event");
  const e={id:id(v.id),date:date(v.date),portfolio:portfolio(v.portfolio),...instrument(v),type:v.type};
  if(e.date>asOf)fail("Future transaction date");
  switch(e.type){
   case "BUY":case "SELL":case "IPO_PENDING":
    e.qty=qty(v.qty).toString();e.price=cash(v.price,"unit price",true);e.price=v.price;
    e.fee=v.type==="IPO_PENDING"?"0":(cash(v.fee||"0","fee"),v.fee||"0");break;
   case "IPO_ALLOT": e.ref=id(v.ref);e.qty=qty(v.qty).toString();e.fee=(cash(v.fee||"0","fee"),v.fee||"0");break;
   case "IPO_CANCEL":e.ref=id(v.ref);break;
   case "SPLIT":e.newUnits=qty(v.newUnits,"new ratio units").toString();e.oldUnits=qty(v.oldUnits,"old ratio units").toString();break;
   case "DIVIDEND_RECEIVED":e.amount=(cash(v.amount,"net cash received",true),v.amount);break;
   default:fail("Unsupported event type");
  }return e
 }
 function observation(v,asOf){if(!v||typeof v!=="object")fail("Invalid quote");const o={id:id(v.id),...instrument(v),date:date(v.date),price:(cash(v.price,"reference price",true),v.price),status:v.status,source:link(v.source,v.status==="source-linked")};if(o.date>asOf)fail("Future market date");if(!["manual","source-linked"].includes(o.status))fail("Invalid quote status");return o}
 function action(v,asOf){if(!v||typeof v!=="object")fail("Invalid dividend");const a={id:id(v.id),...instrument(v),date:date(v.date),amount:(cash(v.amount,"dividend/share",true),v.amount),status:v.status,source:link(v.source,true),qualification:v.qualification?date(v.qualification,"qualification date"):"",payment:v.payment?date(v.payment,"payment date"):""};if(a.date>asOf||!["proposed","approved","withdrawn"].includes(a.status))fail("Invalid announcement date or status");if(a.qualification&&a.payment&&a.payment<a.qualification)fail("Payment before qualification");return a}
 function normalize(input,asOf){
  date(asOf);if(!input||input.version!==1)fail("Unsupported backup version");const seen=new Set();
  const map=(name,fn)=>{const a=input[name];if(!Array.isArray(a)||a.length>500)fail("Invalid "+name+" (maximum 500 records)");return a.map(v=>{const x=fn(v,asOf);if(seen.has(x.id))fail("Duplicate record ID");seen.add(x.id);return x})};
  return {version:1,events:map("events",event),quotes:map("quotes",observation),actions:map("actions",action)}
 }
 function latestQuote(quotes,k){
  const q=quotes.filter(x=>key(x)===k).sort((a,b)=>b.date.localeCompare(a.date));
  if(!q.length)return {status:"missing",date:"",price:null,observations:[]};
  const d=q[0].date, same=q.filter(x=>x.date===d),values=new Set(same.map(x=>cash(x.price).toString()));
  if(values.size>1)return {status:"conflict",date:d,price:null,observations:same};
  return {status:same.some(x=>x.status==="source-linked")?"source-linked":"manual",date:d,price:cash(same[0].price),observations:same}
 }
 function evaluate(input,asOf){
  const data=normalize(input,asOf), positions=new Map(), pending=new Map();
  function position(e){const k=e.portfolio+"|"+key(e);if(!positions.has(k))positions.set(k,{portfolio:e.portfolio,...instrument(e),lots:[],realized:0n,dividends:0n});return positions.get(k)}
  const events=data.events.map((e,i)=>({e,i})).sort((a,b)=>a.e.date.localeCompare(b.e.date)||a.i-b.i);
  for(const {e} of events){
   const p=position(e);
   if(e.type==="IPO_PENDING"){pending.set(e.id,{...e,remaining:qty(e.qty),allotted:0n,canceled:0n});continue}
   if(e.type==="IPO_ALLOT"||e.type==="IPO_CANCEL"){
    const a=pending.get(e.ref);if(!a||a.portfolio!==e.portfolio||key(a)!==key(e)||a.remaining===0n)fail("No matching outstanding IPO application: "+e.ref);
    if(e.type==="IPO_CANCEL"){a.canceled+=a.remaining;a.remaining=0n;continue}
    const q=qty(e.qty);if(q>a.remaining)fail("Allotment exceeds outstanding application");
    a.remaining-=q;a.allotted+=q;p.lots.push({qty:q,cost:q*cash(a.price)+cash(e.fee)});continue
   }
   if(e.type==="BUY"){const q=qty(e.qty);p.lots.push({qty:q,cost:q*cash(e.price)+cash(e.fee)});continue}
   if(e.type==="DIVIDEND_RECEIVED"){p.dividends+=cash(e.amount);continue}
   if(e.type==="SPLIT"){
    const n=qty(e.newUnits),d=qty(e.oldUnits);
    if(!p.lots.length)fail("No confirmed shares to split");
    for(const l of p.lots){if(l.qty*n%d!==0n)fail("Fractional split result: unsupported");l.qty=l.qty*n/d}
    continue
   }
   if(e.type==="SELL"){
    const q=qty(e.qty);if(q>sum(p.lots,"qty"))fail("Sale exceeds confirmed shares");
    const proceeds=q*cash(e.price)-cash(e.fee);if(proceeds<0n)fail("Sale fee exceeds proceeds");
    let left=q,allocated=0n;
    while(left>0n){const l=p.lots[0],used=left<l.qty?left:l.qty;const cost=used===l.qty?l.cost:(l.cost*used+l.qty/2n)/l.qty;allocated+=cost;l.qty-=used;l.cost-=cost;left-=used;if(l.qty===0n)p.lots.shift()}
    p.realized+=proceeds-allocated
   }
  }
  const rows=[...positions.values()].map(p=>{const shares=sum(p.lots,"qty"),basis=sum(p.lots,"cost"),quote=latestQuote(data.quotes,key(p)),value=shares===0n?0n:quote.price===null?null:shares*quote.price;return {...p,shares,basis,quote,value,unrealized:value===null?null:value-basis}});
  const totals=new Map();for(const p of rows){if(!totals.has(p.currency))totals.set(p.currency,{currency:p.currency,basis:0n,valuedBasis:0n,knownValue:0n,knownUnrealized:0n,realized:0n,dividends:0n,missing:0,pendingBasis:0n});const t=totals.get(p.currency);t.basis+=p.basis;t.realized+=p.realized;t.dividends+=p.dividends;if(p.value===null){if(p.shares>0n)t.missing++}else{t.knownValue+=p.value;t.knownUnrealized+=p.unrealized;t.valuedBasis+=p.basis}}
  for(const a of pending.values()){const t=totals.get(a.currency);t.pendingBasis+=a.remaining*cash(a.price)}
  return {data,positions:rows,pending:[...pending.values()],totals:[...totals.values()],actions:data.actions.slice().sort((a,b)=>b.date.localeCompare(a.date))}
 }
 return {evaluate,normalize,format,cash,latestQuote,key}
}
const AfriYieldLedger=makeEngine();
if(typeof module==="object"&&module.exports)module.exports=AfriYieldLedger;
