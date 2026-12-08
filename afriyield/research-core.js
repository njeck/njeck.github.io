"use strict";
function makeResearch(){
 const EX=["NGX","BVMAC","BRVM","GSE","NSE","JSE","OTHER"],CC=["NGN","XAF","XOF","USD","EUR","GHS","KES","ZAR"],kinds=["instruments","sessions","prices","fx","notices","watch"];
 const fail=m=>{throw Error(m)}, one=(x,a,n)=>{if(!a.includes(x))fail("Invalid "+n);return x}, str=(x,n,re)=>{if(typeof x!=="string"||!re.test(x))fail("Invalid "+n);return x};
 const uid=x=>str(x,"ID",/^[A-Za-z0-9_-]{1,100}$/), name=(x,n,max=160)=>{if(typeof x!=="string"||!x.trim()||x.length>max||/[\u0000-\u001f\u007f]/.test(x))fail("Invalid "+n);return x.trim()};
 const day=(x,n="date")=>{str(x,n,/^\d{4}-\d{2}-\d{2}$/);if(x<"1900-01-01"||x>"2100-12-31"||!Number.isFinite(Date.parse(x))||new Date(x).toISOString().slice(0,10)!==x)fail("Invalid "+n);return x};
 const past=(x,as)=>{day(x);if(x>as)fail("Observation cannot be in the future");return x};
 const url=(x,required=true)=>{if(!x&&!required)return "";return str(x,"source HTTPS URL",/^https:\/\/[a-z0-9](?:[a-z0-9.-]{0,250})\.[a-z]{2,}(?:[/?#][^\s\\\u0000-\u001f\u007f]{0,1500})?$/i)};
 function dec(x,n="value",digits=6){str(x,n,/^(?:0|[1-9]\d{0,11})(?:\.\d{1,6})?$/);if((x.split(".")[1]||"").length>digits)fail(n+" has too many decimals");const [a,c=""]=x.split(".");const v=BigInt(a)*1000000n+BigInt((c+"000000").slice(0,6));if(v<=0n)fail(n+" must be positive");return v}
 const normalizeDec=(x,n,d=6)=>(dec(x,n,d),x);
 const source=(r,mandatory=true)=>({provider:name(r.provider,"provider",80),source:url(r.source,mandatory),rights:one(r.rights,["personal-permitted","fictional-demo"],"use permission")});
 const int=(x,n,max)=>{if(!Number.isSafeInteger(x)||x<1||x>max)fail("Invalid "+n);return x};
 const empty=()=>({version:1,instruments:[],sessions:[],prices:[],fx:[],notices:[],watch:[]});
 function normalize(raw,as){
  day(as);if(!raw||raw.version!==1)fail("Invalid data version");const all=new Set(),out=empty(),directory=new Map(),max={instruments:250,sessions:2000,prices:2000,fx:1000,notices:1000,watch:250};
  for(const k of kinds){if(!Array.isArray(raw[k])||raw[k].length>max[k])fail("Invalid "+k+" limit");out[k]=raw[k].map(r=>{
   if(!r||typeof r!=="object")fail("Invalid record");const id=uid(r.id);if(all.has(id))fail("Duplicate record ID: "+id);all.add(id);
   if(k==="instruments"){const a={id,exchange:one(r.exchange,EX,"exchange"),symbol:str(r.symbol,"symbol",/^[A-Z0-9][A-Z0-9._-]{0,19}$/),currency:one(r.currency,CC,"currency"),name:name(r.name,"instrument name"),source:url(r.source,false)};if([...directory.values()].some(v=>v.exchange===a.exchange&&v.symbol===a.symbol))fail("Duplicate exchange and symbol");directory.set(id,a);return a}
   if(k==="sessions"){return {id,exchange:one(r.exchange,EX,"exchange"),date:day(r.date),status:one(r.status,["open","closed"],"session status"),...source(r)}}
   if(k==="fx"){const a={id,base:one(r.base,CC,"FX base"),quote:one(r.quote,CC,"FX quote"),date:past(r.date,as),rate:normalizeDec(r.rate,"FX rate"),rateType:one(r.rateType,["official-reference","weighted-average","closing","manual"],"FX rate type"),...source(r,r.rateType!=="manual")};if(a.base===a.quote)fail("Currencies must differ");return a}
   const instrumentId=uid(r.instrumentId);if(!directory.has(instrumentId))fail("Unknown instrument");
   if(k==="prices"){return {id,instrumentId,date:past(r.date,as),price:normalizeDec(r.price,"close"),status:one(r.status,["source-reported","provisional","manual"],"price status"),...source(r,r.status!=="manual")}}
   if(k==="notices"){const a={id,instrumentId,noticeKey:str(r.noticeKey,"notice key",/^[A-Za-z0-9_-]{1,80}$/),revision:int(r.revision,"revision",10000),date:past(r.date,as),type:one(r.type,["dividend","split","rights","listing","results","other"],"notice type"),status:one(r.status,["announced","approved","withdrawn"],"notice status"),title:name(r.title,"title",240),qualification:r.qualification?day(r.qualification):"",payment:r.payment?day(r.payment):"",amount:r.amount?normalizeDec(r.amount,"amount per share"):"",...source(r)};if(a.type==="dividend"&&a.status!=="withdrawn"&&!a.amount)fail("Dividend amount required");if(a.type!=="dividend"&&a.amount)fail("Amount supported only for dividends");if(a.qualification&&a.payment&&a.payment<a.qualification)fail("Payment date precedes qualification");return a}
   return {id,instrumentId,direction:one(r.direction,["at-or-above","at-or-below"],"threshold direction"),threshold:normalizeDec(r.threshold,"threshold")}
  })}
  const seenRev=new Set(),groups=new Map();for(const n of out.notices){const g=n.instrumentId+"|"+n.noticeKey,kr=g+"|"+n.revision;if(seenRev.has(kr))fail("Duplicate notice revision");seenRev.add(kr);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(n)}
  for(const list of groups.values()){list.sort((a,b)=>a.revision-b.revision);for(let i=1;i<list.length;i++){if(list[i].date<list[i-1].date||list[i].type!==list[0].type)fail("Notice revision chronology or type conflict")}}
  const permissions=new Set([...out.sessions,...out.prices,...out.fx,...out.notices].map(r=>r.rights));if(permissions.size>1)fail("Clear fictional demo before importing or adding personal observations");
  return out
 }
 function session(data,exchange,date){const rows=data.sessions.filter(r=>r.exchange===exchange&&r.date===date);const v=new Set(rows.map(r=>r.status));return {status:!rows.length?"unknown":v.size>1?"conflict":rows[0].status,rows}}
 function selectPrice(data,i,date){const ss=session(data,i.exchange,date),rows=data.prices.filter(p=>p.instrumentId===i.id&&p.date===date),values=new Set(rows.map(p=>dec(p.price).toString()));let status="missing",value=null;
  if(ss.status==="conflict"||(ss.status==="closed"&&rows.length))status="calendar-conflict";else if(values.size>1)status="price-conflict";else if(rows.length){value=dec(rows[0].price);status=rows.every(p=>p.status==="source-reported")?"source-reported":rows.some(p=>p.status==="provisional")?"provisional":"manual"}
  return {date,status,value,session:ss.status,rows}
 }
 function history(data,i,as){const dates=[...new Set(data.prices.filter(p=>p.instrumentId===i.id&&p.date<=as).map(p=>p.date))].sort().reverse();return dates.map(d=>selectPrice(data,i,d))}
 const days=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
 const prevDay=d=>new Date(Date.parse(d)-86400000).toISOString().slice(0,10);
 function movement(data,i,current,as){
  if(!current||current.value===null||current.status!=="source-reported"||current.session!=="open")return {status:"unavailable",percent:null,previous:null};
  for(let d=prevDay(current.date),n=0;n<45;n++,d=prevDay(d)){const s=session(data,i.exchange,d).status;if(s==="unknown"||s==="conflict")return {status:"calendar-incomplete",percent:null,previous:null};if(s==="open"){const q=selectPrice(data,i,d);if(q.value===null||q.status!=="source-reported")return {status:"previous-close-unavailable",percent:null,previous:q};return {status:"previous-session",percent:(Number(current.value-q.value)/Number(q.value))*100,previous:q}}}
  return {status:"calendar-incomplete",percent:null,previous:null}
 }
 function fxQuote(data,base,quote,as,maxAge=7){
  if(base===quote)return {status:"identity",value:1000000n,date:as,rows:[]};
  const all=data.fx.filter(r=>r.base===base&&r.quote===quote&&r.date<=as).sort((a,b)=>b.date.localeCompare(a.date));if(!all.length)return {status:"missing",value:null,date:"",rows:[]};
  const rows=all.filter(r=>r.date===all[0].date), date=rows[0].date, values=new Set(rows.map(r=>dec(r.rate).toString())),types=new Set(rows.map(r=>r.rateType));
  if(values.size!==1||types.size!==1)return {status:"conflict",value:null,date,rows};
  if(days(as,date)>maxAge)return {status:"stale",value:null,date,rows};
  return {status:rows[0].rateType==="manual"?"manual":"source-reported",value:dec(rows[0].rate),date,rows}
 }
 function conversion(amount,fx){const a=dec(amount,"amount",2);if(fx.value===null)return null;return (a*fx.value+5000000000n)/10000000000n}
 function inverseConversion(amount,fx){const a=dec(amount,"amount",2);if(fx.value===null)return null;return (a*100n+fx.value/2n)/fx.value}
 function latestNotices(data,i,as){const m=new Map();for(const n of data.notices.filter(n=>n.instrumentId===i.id&&n.date<=as)){const old=m.get(n.noticeKey);if(!old||n.revision>old.revision)m.set(n.noticeKey,n)}return [...m.values()].sort((a,b)=>b.date.localeCompare(a.date))}
 function threshold(data,w,as){const i=data.instruments.find(x=>x.id===w.instrumentId);if(!i)return "unavailable";const p=history(data,i,as)[0];if(!p||p.value===null||p.status!=="source-reported"||p.session!=="open"||days(as,p.date)>3)return "waiting for recent unambiguous sourced close and recorded open session";const target=dec(w.threshold);return (w.direction==="at-or-above"?p.value>=target:p.value<=target)?"threshold met (preview only)":"threshold not met"}
 function display(v,scale=6){if(v===null||v===undefined)return "Unavailable";const unit=10n**BigInt(scale),a=v<0n?-v:v,frac=(a%unit).toString().padStart(scale,"0").replace(/0+$/,"");return (v<0n?"-":"")+(a/unit).toString().replace(/\B(?=(\d{3})+(?!\d))/g,",")+(frac?"."+frac:"")}
 function demo(as){const d=empty(),i={id:"demo-equity",exchange:"OTHER",symbol:"DEMO",currency:"XAF",name:"Fictional learning company",source:""};d.instruments.push(i);const p={provider:"Fictional example",source:"https://example.com/fictional",rights:"fictional-demo"};const yesterday=prevDay(as);d.sessions.push({id:"demo-s1",exchange:"OTHER",date:yesterday,status:"open",...p},{id:"demo-s2",exchange:"OTHER",date:as,status:"open",...p});d.prices.push({id:"demo-p1",instrumentId:i.id,date:yesterday,price:"500",status:"source-reported",...p},{id:"demo-p2",instrumentId:i.id,date:as,price:"550",status:"source-reported",...p});d.fx.push({id:"demo-fx",base:"XAF",quote:"USD",date:as,rate:"0.0015",rateType:"official-reference",...p});d.notices.push({id:"demo-n1",instrumentId:i.id,noticeKey:"demo-div",revision:1,date:as,type:"dividend",status:"announced",title:"Fictional proposed dividend",qualification:"",payment:"",amount:"10",...p});d.watch.push({id:"demo-w",instrumentId:i.id,direction:"at-or-above",threshold:"540"});return normalize(d,as)}
 function addMonitor(raw,existing,as){
  if(!Array.isArray(raw)||raw.length>250)fail("Invalid monitor report store");let next=normalize(existing,as),i=next.instruments.find(r=>r.exchange==="NGX"&&r.symbol==="DANGREF");if(i&&i.currency!=="NGN")fail("Existing DANGREF currency conflict");
  if(!i){i={id:"ngx-dangref",exchange:"NGX",symbol:"DANGREF",currency:"NGN",name:"Dangote Petroleum Refinery & Petrochemicals",source:""};next.instruments.push(i)}
  const numberString=(x,n)=>{if(typeof x!=="number"||!Number.isFinite(x)||x<=0||x>1e9)fail("Invalid imported "+n);const s=x.toFixed(6).replace(/\.?0+$/,"");if(Math.abs(Number(s)-x)>1e-7)fail("Imported precision unsupported");return s};
  let added=0;const add=(k,v)=>{if(next[k].some(r=>Object.keys(v).every(key=>key==="id"||r[key]===v[key])))return;let id=v.id,n=1;while(kinds.some(c=>next[c].some(r=>r.id===id)))id=v.id+"-"+n++;next[k].push({...v,id});added++};
  for(const r of raw){if(!r||typeof r!=="object")fail("Malformed monitor record");const date=past(r.date,as),src=url(r.source);add("prices",{id:"monitor-"+date,instrumentId:i.id,date,price:numberString(r.close,"close"),status:"source-reported",provider:"Imported personal report",source:src,rights:"personal-permitted"});
   if(r.fx!==null&&r.fx!==undefined){const rate=numberString(r.fx,"FX rate");const map={"CBN central rate":"official-reference","CBN NFEM weighted average":"weighted-average","CBN NFEM closing rate":"closing"};if(!map[r.fxtype])fail("Unrecognized monitor FX type");add("fx",{id:"monitor-fx-"+date,base:"USD",quote:"NGN",date:past(r.fxdate,as),rate,rateType:map[r.fxtype],provider:"Imported personal report",source:url(r.fxsource),rights:"personal-permitted"})}
  }
  return {data:normalize(next,as),added}
 }
 return {EX,CC,empty,normalize,session,history,movement,fxQuote,conversion,inverseConversion,latestNotices,threshold,display,dec,demo,addMonitor}
}
const AfriYieldResearch=makeResearch();
if(typeof module==="object"&&module.exports)module.exports=AfriYieldResearch;
