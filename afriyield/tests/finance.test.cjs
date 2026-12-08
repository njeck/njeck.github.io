"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const f=require("../financial.js");
const approx=(actual,expected,tolerance=0.000001)=>assert.ok(Math.abs(actual-expected)<tolerance,"Expected close numerical match");
const rates={NGN:1360,XAF:580,USD:1,GHS:13,KES:130};
const dangote={id:"sample-dangref",symbol:"DANGREF",name:"Dangote Petroleum Refinery (example)",currency:"NGN",qty:440,cost:525,current:629};
test("Dangote example: cost, market value, profit, dividends, and scenario",()=>{
 const x=f.shareMetrics({qty:440,buy:525,current:629,dividend:16,tax:10,scenario:20,usdRate:1360});
 assert.equal(x.cost,231000);assert.equal(x.market,276760);assert.equal(x.profit,45760);
 approx(x.percentage,19.80952380952381);
 assert.equal(x.grossDividend,7040);assert.equal(x.netDividend,6336);
 assert.equal(x.scenarioValue,332112);approx(x.marketUsd,203.5);
});
test("negative returns and full downside are displayed",()=>{
 const x=f.shareMetrics({qty:440,buy:525,current:300,scenario:-100,usdRate:1360});
 assert.equal(x.profit,-99000);assert.equal(x.scenarioValue,0);
});
test("tax and input boundaries",()=>{
 assert.equal(f.shareMetrics({qty:10,buy:0,current:200,dividend:12,tax:100,usdRate:1360}).netDividend,0);
 assert.equal(f.shareMetrics({qty:0,buy:525,current:600,usdRate:1360}).percentage,0);
 assert.throws(()=>f.shareMetrics({qty:5,buy:525,current:600,tax:101,usdRate:1360}),RangeError);
});
test("currency conversion uses editable rates, rejects zero and Infinity",()=>{
 approx(f.convert(231000,"NGN","USD",rates),169.85294117647058);
 approx(f.convert(231000,"NGN","XAF",rates),98514.70588235294);
 assert.equal(f.convert(100,"USD","NGN",rates),136000);
 assert.equal(f.convert(12,"USD","USD",rates),12);
 assert.throws(()=>f.convert(12,"NGN","USD",{...rates,NGN:0}),RangeError);
 assert.throws(()=>f.convert(12,"NGN","USD",{...rates,NGN:Infinity}),RangeError);
});
test("portfolio cost and gain respect currency conversion",()=>{
 const extra={id:"xaf",symbol:"TEST",name:"Sample",currency:"XAF",qty:10,cost:100,current:110};
 const summary=f.portfolioTotals([dangote,extra],rates,"NGN");
 approx(summary.cost,231000+1000*1360/580);
 approx(summary.value,276760+1100*1360/580);
 assert.ok(summary.gain>45760);
});
test("invalid holdings fail validation",()=>{
 assert.equal(f.validateHolding(dangote),true);
 for(const bad of [
  {...dangote,qty:0},{...dangote,qty:-1},{...dangote,qty:"NaN"},
  {...dangote,cost:Infinity},{...dangote,current:-0.01},
  {...dangote,symbol:"A".repeat(30)},{...dangote,name:""},
  {...dangote,currency:"BTC"},{...dangote,id:""},
  {...dangote,qty:1_000_000_001}
 ])assert.equal(f.validateHolding(bad),false);
 assert.throws(()=>f.portfolioTotals([{...dangote,qty:0}],rates));
 assert.throws(()=>f.portfolioTotals(new Array(101).fill(dangote),rates));
});
test("compounding at zero return equals total contributions",()=>{
 const x=f.growthProjection({start:231000,monthly:10000,annual:0,years:5});
 assert.equal(x.total,831000);assert.equal(x.growth,0);assert.equal(x.months,60);
});
test("positive and negative growth, and invalid assumptions",()=>{
 const up=f.growthProjection({start:231000,monthly:10000,annual:8,years:5});
 const down=f.growthProjection({start:231000,monthly:10000,annual:-10,years:5});
 assert.ok(up.total>831000);assert.ok(down.total<831000);
 assert.throws(()=>f.growthProjection({start:0,monthly:100,annual:-100,years:2}),RangeError);
});
test("CSV cells neutralize spreadsheet formula injection",()=>{
 const escaped=["=1+1","+cmd","-5+4","@SUM(1,2)","\t=HYPERLINK(1)"," \r\n=2","\uFEFF=2","\u200B=2"];
 for(const value of escaped){
  const cell=f.csvCell(value);
  assert.ok(cell.startsWith("\"'"),"Formula must be neutralized");
 }
 assert.equal(f.csvCell("Acme,\n\"shares\""),"\"Acme,\n\"\"shares\"\"\"");
 assert.equal(f.csvCell(231000),"\"231000\"");
 assert.equal(f.csvCell(-99000),"\"-99000\"");
 assert.equal(f.validateHolding({...dangote,qty:true}),false);
});
