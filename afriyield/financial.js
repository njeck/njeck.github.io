/* AfriYield shared financial math.
   No market feed, predictions, brokerage integration or secrets.
   CommonJS for Node tests; browser attaches window.AfriYieldFinance. */
(function(root,factory){
  "use strict";
  const finance=factory();
  if(typeof module==="object"&&module.exports)module.exports=finance;
  if(root)root.AfriYieldFinance=finance;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const CURRENCIES=Object.freeze(["NGN","XAF","USD","GHS","KES"]);
  const MAX_SHARES=1_000_000_000;
  const MAX_PRICE=1_000_000_000_000;
  function finite(value,label){
    if((typeof value!=="string"&&typeof value!=="number")
      ||(typeof value==="string"&&!value.trim()))throw new RangeError(label+" is required");
    const number=Number(value);
    if(!Number.isFinite(number))throw new RangeError(label+" must be finite");
    return number;
  }
  function between(value,min,max,label){
    const number=finite(value,label);
    if(number<min||number>max)throw new RangeError(label+" out of range");
    return number;
  }
  const isNumeric=value=>((typeof value==="number"||typeof value==="string"&&value.trim()!=="")&&Number.isFinite(Number(value)));
  function validateHolding(item){
    return Boolean(item&&typeof item==="object"
      &&typeof item.id==="string"&&item.id.length>0&&item.id.length<=100
      &&typeof item.symbol==="string"&&/^[A-Za-z0-9._-]{1,15}$/.test(item.symbol)
      &&typeof item.name==="string"&&item.name.trim().length>0&&item.name.length<=70
      &&CURRENCIES.includes(item.currency)
      &&isNumeric(item.qty)&&Number(item.qty)>0&&Number(item.qty)<=MAX_SHARES
      &&isNumeric(item.cost)&&Number(item.cost)>=0&&Number(item.cost)<=MAX_PRICE
      &&isNumeric(item.current)&&Number(item.current)>=0&&Number(item.current)<=MAX_PRICE);
  }
  function rate(currency,rates){
    if(currency==="USD")return 1;
    if(!CURRENCIES.includes(currency))throw new RangeError("Unsupported currency: "+currency);
    if(!rates||!(currency in rates))throw new RangeError("Missing currency rate: "+currency);
    return between(rates[currency],0.0000001,1_000_000_000,"Rate for "+currency);
  }
  function convert(amount,from,to,rates){
    const a=finite(amount,"Amount");
    if(!CURRENCIES.includes(from)||!CURRENCIES.includes(to))throw new RangeError("Unsupported currency");
    if(from===to)return a;
    const result=a/rate(from,rates)*rate(to,rates);
    if(!Number.isFinite(result))throw new RangeError("Conversion overflow");
    return result;
  }
  function portfolioTotals(items,rates,baseCurrency="NGN"){
    if(!Array.isArray(items)||items.length>100)throw new RangeError("Portfolio must have up to 100 entries");
    let cost=0,value=0;
    for(const item of items){
      if(!validateHolding(item))throw new RangeError("Invalid portfolio holding");
      cost+=convert(Number(item.qty)*Number(item.cost),item.currency,baseCurrency,rates);
      value+=convert(Number(item.qty)*Number(item.current),item.currency,baseCurrency,rates);
    }
    if(!Number.isFinite(cost)||!Number.isFinite(value))throw new RangeError("Portfolio overflow");
    return {cost,value,gain:value-cost,percentage:cost===0?0:((value-cost)/cost)*100};
  }
  function shareMetrics({qty,buy,current,dividend=0,tax=0,scenario=0,usdRate=1360}){
    const units=between(qty,0,MAX_SHARES,"Shares");
    const b=between(buy,0,MAX_PRICE,"Purchase price");
    const p=between(current,0,MAX_PRICE,"Reference price");
    const d=between(dividend,0,MAX_PRICE,"Dividend per share");
    const withholding=between(tax,0,100,"Withholding");
    const change=between(scenario,-100,10000,"Scenario");
    const ngnPerUsd=between(usdRate,0.0000001,1_000_000_000,"FX");
    const cost=units*b,market=units*p,profit=market-cost,grossDividend=units*d;
    const netDividend=grossDividend*(1-withholding/100);
    const scenarioValue=market*(1+change/100);
    if(![cost,market,profit,grossDividend,netDividend,scenarioValue].every(Number.isFinite))
      throw new RangeError("Calculation overflow");
    return {cost,market,profit,percentage:cost===0?0:profit/cost*100,grossDividend,netDividend,scenarioValue,marketUsd:market/ngnPerUsd};
  }
  function growthProjection({start,monthly,annual,years}){
    let amount=between(start,0,MAX_PRICE,"Starting balance");
    const contribution=between(monthly,0,MAX_PRICE,"Contribution");
    const annualPct=between(annual,-99,100,"Annual percentage");
    const duration=between(years,1,50,"Years");
    const months=Math.round(duration*12);
    const r=Math.pow(1+annualPct/100,1/12)-1;
    for(let i=0;i<months;i++){amount=amount*(1+r)+contribution}
    const contributed=Number(start)+months*contribution;
    if(!Number.isFinite(amount)||!Number.isFinite(contributed))throw new RangeError("Growth overflow");
    return {total:amount,contributed,growth:amount-contributed,months};
  }
  function csvCell(value){
    if(typeof value==="number"&&Number.isFinite(value))return '"' +String(value)+'"';
    let cell=String(value??"");
    // Stop spreadsheet formula execution even with whitespace/control characters before = + - @.
    // Numeric negative values are still text-safe CSV cells when prefixed.
    if(/^[\s\uFEFF\u200B-\u200D]*[=+\-@]/u.test(cell))cell="'"+cell;
    return '"'+cell.replace(/"/g,'""')+'"';
  }
  return Object.freeze({CURRENCIES,validateHolding,rate,convert,portfolioTotals,shareMetrics,growthProjection,csvCell});
});