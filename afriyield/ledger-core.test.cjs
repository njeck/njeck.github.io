"use strict";
const engine=require("./ledger-core.js");
function tests(engine){
 const day="2026-12-08",base={portfolio:"Example",exchange:"NGX",symbol:"DEMO",currency:"NGN"},ev=(id,type,extra={})=>({id,type,date:"2026-12-01",...base,...extra}),q=(id,price,date="2026-12-07",status="manual",source="")=>({id,...base,price,date,status,source}),d=(events=[],quotes=[],actions=[])=>({version:1,events,quotes,actions}),run=(...x)=>engine.evaluate(d(...x),day);let passed=0;const ok=(condition,name)=>{if(!condition)throw Error("Test failed: "+name);passed++},bad=(fn,name)=>{let failed=false;try{fn()}catch{failed=true}ok(failed,name)};
 let r=run([ev("a","BUY",{qty:"100",price:"5",fee:"10"}),ev("b","BUY",{qty:"50",price:"7",fee:"5"}),ev("c","SELL",{qty:"120",price:"8",fee:"4"})],[q("p","9")]);
 ok(r.positions[0].shares===30n,"FIFO shares");ok(r.positions[0].basis===21300n,"FIFO basis");ok(r.positions[0].realized===30400n,"FIFO realized");ok(r.positions[0].unrealized===5700n,"unrealized");ok(r.positions[0].value===27000n,"gross value");
 r=run([ev("a","IPO_PENDING",{qty:"440",price:"525"})],[q("p","580.20")]);ok(r.positions[0].shares===0n&&r.totals[0].pendingBasis===23100000n,"pending excluded");
 r=run([ev("a","IPO_PENDING",{qty:"440",price:"525"}),ev("b","IPO_ALLOT",{ref:"a",qty:"100",fee:"2"})],[q("p","580.20")]);ok(r.positions[0].shares===100n&&r.pending[0].remaining===340n&&r.positions[0].basis===5250200n,"partial IPO");
 bad(()=>run([ev("a","IPO_PENDING",{qty:"10",price:"5"}),ev("b","IPO_ALLOT",{ref:"a",qty:"11"})]),"over-allot");
 bad(()=>run([ev("a","SELL",{qty:"1",price:"5"})]),"oversell");
 r=run([ev("a","BUY",{qty:"3",price:"1",fee:"0.01"}),ev("b","SELL",{qty:"1",price:"1"}),ev("c","SELL",{qty:"2",price:"1"})]);ok(r.positions[0].basis===0n&&r.positions[0].realized===-1n,"cost rounding conservation");
 r=run([ev("a","BUY",{qty:"10",price:"5"}),ev("b","SPLIT",{newUnits:"2",oldUnits:"1"})],[q("p","3")]);ok(r.positions[0].shares===20n&&r.positions[0].basis===5000n&&r.positions[0].unrealized===1000n,"split");
 bad(()=>run([ev("a","BUY",{qty:"3",price:"5"}),ev("b","SPLIT",{newUnits:"1",oldUnits:"2"})]),"fractional split");
 r=run([ev("a","BUY",{qty:"1",price:"5"})],[q("p","5"),q("q","6")]);ok(r.positions[0].quote.status==="conflict"&&r.positions[0].value===null&&r.totals[0].missing===1,"quote conflict");
 r=run([ev("a","BUY",{qty:"1",price:"5"})]);ok(r.positions[0].value===null,"no invented price");
 r=run([ev("a","BUY",{qty:"1",price:"5"}),ev("b","DIVIDEND_RECEIVED",{amount:"0.50"})],[],[{id:"n",...base,date:"2026-12-01",amount:"1",status:"proposed",source:"https://example.com/notice"}]);ok(r.positions[0].dividends===50n&&r.actions[0].status==="proposed","cash separate from announcement");
 bad(()=>run([ev("a","BUY",{qty:"1",price:"1e4"})]),"exponent invalid");
 bad(()=>run([ev("a","BUY",{qty:"1",price:"1",date:"2026-12-09"})]),"future date");
 bad(()=>run([ev("a","BUY",{qty:"1",price:"1"}),ev("a","BUY",{qty:"1",price:"1"})]),"duplicate ID");
 bad(()=>run([], [q("p","1","2026-12-07","source-linked","javascript:alert(1)")]),"unsafe source");
 bad(()=>run([ev("a","IPO_PENDING",{qty:"2",price:"5"}),ev("b","IPO_ALLOT",{ref:"a",qty:"1",portfolio:"Other"})]),"cross-portfolio allotment");
 r=run([ev("a","BUY",{qty:"1",price:"2"}),ev("b","BUY",{qty:"1",price:"3",portfolio:"Other",currency:"XAF",exchange:"BVMAC"})]);ok(r.totals.length===2,"currencies not mixed");
 r=run([ev("a","IPO_PENDING",{qty:"3",price:"5"}),ev("b","IPO_CANCEL",{ref:"a"})]);ok(r.pending[0].remaining===0n&&r.pending[0].canceled===3n&&r.positions[0].shares===0n,"cancel not refund");
 return passed
}
console.log(tests(engine)+" financial engine assertions passed");
