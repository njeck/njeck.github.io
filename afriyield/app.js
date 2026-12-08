(function(){
  "use strict";
  var Finance=window.AfriYieldFinance;
  if(!Finance)throw Error("AfriYield financial module is missing");
  var LEGACY_KEY="afriyield.holdings.v1", KEY=LEGACY_KEY+".guest", FXKEY="afriyield.fx.v1";
  var currencies=["NGN","XAF","USD","GHS","KES"];
  var sample={id:"sample-dangref",symbol:"DANGREF",name:"Dangote Petroleum Refinery (example)",currency:"NGN",qty:440,cost:525,current:525};
  var defaults={NGN:1360,XAF:580,USD:1,GHS:13,KES:130};
  var holdings=readArray(KEY,readArray(LEGACY_KEY,[sample]));
  var rates=readObject(FXKEY,defaults);
  var format=(function(){return function(n,c,decimals){var d=(typeof decimals==="number"?decimals:2);if(!Number.isFinite(n)){return "—"}return new Intl.NumberFormat("en-US",{style:"currency",currency:c,minimumFractionDigits:d,maximumFractionDigits:d}).format(n)}})();
  var el=function(id){return document.getElementById(id)};
  function readArray(key,fallback){try{var raw=localStorage.getItem(key);if(raw===null){return fallback}var data=JSON.parse(raw);return Array.isArray(data)?data:fallback}catch(e){return fallback}}
  function readObject(key,fallback){try{var obj=JSON.parse(localStorage.getItem(key));if(!obj||typeof obj!=="object"){return Object.assign({},fallback)}var result=Object.assign({},fallback);currencies.forEach(function(c){if(Number.isFinite(Number(obj[c]))&&Number(obj[c])>0){result[c]=Number(obj[c])}});return result}catch(e){return Object.assign({},fallback)}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(holdings));return true}catch(e){notify("Cannot save holdings. Check browser storage settings.");return false}}
  function saveRates(){try{localStorage.setItem(FXKEY,JSON.stringify(rates))}catch(e){notify("Cannot save rates in this browser.")}}
  function notify(message){var t=el("toast");t.textContent=message;t.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(function(){t.hidden=true},4000)}
  function money(n,c){return format(n,c,2)}
  function num(id){var x=Number(el(id).value);return Number.isFinite(x)?x:0}
  function positiveRate(c){return (c==="USD")?1:(rates[c]>0?rates[c]:defaults[c])}
  function toUSD(amount,c){return amount/positiveRate(c)}
  function convert(amount,from,to){return Finance.convert(amount,from,to,rates)}
  function validHolding(h){return Finance.validateHolding(h)}
  holdings=holdings.filter(validHolding).slice(0,100);
  // Local holdings are split by guest versus authenticated user.
  window.AfriYieldPortfolio={
    list:function(){return holdings.map(function(h){return Object.assign({},h)})},
    replace:function(items){
      if(!Array.isArray(items)||items.length>100||!items.every(validHolding))throw Error("Invalid portfolio data");
      var old=holdings;
      holdings=items.map(function(h){return Object.assign({},h)});
      if(!save()){holdings=old;throw Error("Browser storage failed")}
      render();
    },
    switchScope:function(id){
      var next=(typeof id==="string"&&/^[0-9a-f-]{36}$/i.test(id))?LEGACY_KEY+".user."+id:LEGACY_KEY+".guest";
      if(next===KEY)return;
      save();
      KEY=next;
      holdings=readArray(KEY,[]).filter(validHolding).slice(0,100);
      render();
    }
  };
  function text(tag,value,className){var node=document.createElement(tag);node.textContent=value;if(className){node.className=className}return node}
  function section(name){document.querySelectorAll(".view").forEach(function(v){v.hidden=v.id!==name});document.querySelectorAll("[data-nav]").forEach(function(n){if(n.tagName==="BUTTON"){n.classList.toggle("active",n.dataset.nav===name);n.setAttribute("aria-current",n.dataset.nav===name?"page":"false")}});location.hash=name;window.scrollTo({top:0,behavior:"instant"})}
  document.querySelectorAll("[data-nav]").forEach(function(n){n.addEventListener("click",function(ev){ev.preventDefault();section(n.dataset.nav)})});
  document.querySelectorAll("[data-go]").forEach(function(n){n.addEventListener("click",function(){section(n.dataset.go)})});
  var initial=location.hash.slice(1);section(["overview","portfolio","calculators","learn"].includes(initial)?initial:"overview");
  window.addEventListener("hashchange",function(){var v=location.hash.slice(1);if(["overview","portfolio","calculators","learn"].includes(v)&&!el(v).hidden){return}if(["overview","portfolio","calculators","learn"].includes(v)){section(v)}});
  function calculateTotals(){return Finance.portfolioTotals(holdings,rates,"NGN")}
  function render(){
    var total=calculateTotals(), pct=total.cost?total.gain/total.cost*100:0;
    el("statCost").textContent=money(total.cost,"NGN");el("statValue").textContent=money(total.value,"NGN");el("statGain").textContent=(total.gain>=0?"+":"")+money(total.gain,"NGN");
    el("statGain").className="value number "+(total.gain>=0?"positive":"negative");
    el("statGainPct").textContent=(total.gain>=0?"+":"")+pct.toFixed(2)+"% vs. invested cost";
    el("statUsd").textContent=money(toUSD(total.value,"NGN"),"USD");
    el("holdingCount").textContent=holdings.length+" holding"+(holdings.length===1?"":"s");
    var mini=el("miniHoldings");mini.replaceChildren();
    if(!holdings.length){mini.appendChild(text("li","No holdings yet. Add one to get started.","empty"))}
    holdings.slice(0,4).forEach(function(h){var li=document.createElement("li"),left=document.createElement("div"),right=document.createElement("div");left.className="head-block";left.appendChild(text("span",h.symbol.slice(0,4).toUpperCase(),"symbol"));var words=document.createElement("div");words.appendChild(text("strong",h.symbol.toUpperCase()));words.appendChild(text("div",Number(h.qty).toLocaleString("en-US")+" shares","sub"));left.appendChild(words);right.appendChild(text("strong",money(h.qty*h.current,h.currency)));li.append(left,right);mini.appendChild(li)});
    var body=el("holdingsBody");body.replaceChildren();if(!holdings.length){var empty=document.createElement("tr"),cell=text("td","You have no holdings. Select “Add holding” to begin.");cell.colSpan=7;cell.className="empty";empty.appendChild(cell);body.appendChild(empty)}
    holdings.forEach(function(h){var row=document.createElement("tr");var name=document.createElement("td");name.appendChild(text("strong",h.symbol.toUpperCase()));name.appendChild(text("span",h.name));row.appendChild(name);
      [Number(h.qty).toLocaleString("en-US"),money(h.cost,h.currency),money(h.current,h.currency),money(h.qty*h.current,h.currency)].forEach(function(value){row.appendChild(text("td",value))});
      var diff=(h.current-h.cost)*h.qty,percent=h.cost?((h.current/h.cost)-1)*100:0;var gain=text("td",(diff>=0?"+":"")+money(diff,h.currency)+" ("+(diff>=0?"+":"")+percent.toFixed(1)+"%)",diff>=0?"positive":"negative");row.appendChild(gain);
      var cell=document.createElement("td");var edit=text("button","Edit","icon-button");edit.type="button";edit.addEventListener("click",function(){openHolding(h)});var remove=text("button","Remove","icon-button");remove.type="button";remove.style.marginLeft="6px";remove.addEventListener("click",function(){if(confirm("Remove "+h.symbol+" from this browser?")){holdings=holdings.filter(function(item){return item.id!==h.id});save();render();notify("Holding removed")}});cell.append(edit,remove);row.appendChild(cell);body.appendChild(row)});
  }
  function openHolding(h){el("holdingForm").reset();el("dialogTitle").textContent=h?"Edit holding":"Add holding";el("hId").value=h?h.id:"";el("hSymbol").value=h?h.symbol:"";el("hName").value=h?h.name:"";el("hCurrency").value=h?h.currency:"NGN";el("hQty").value=h?h.qty:"";el("hCost").value=h?h.cost:"";el("hCurrent").value=h?h.current:"";el("holdingDialog").showModal()}
  el("addHolding").addEventListener("click",function(){openHolding(null)});
  el("cancelHolding").addEventListener("click",function(){el("holdingDialog").close()});
  el("holdingForm").addEventListener("submit",function(e){e.preventDefault();var h={id:el("hId").value||"holding-"+Date.now()+"-"+Math.floor(Math.random()*10000),symbol:el("hSymbol").value.trim().toUpperCase(),name:el("hName").value.trim(),currency:el("hCurrency").value,qty:num("hQty"),cost:num("hCost"),current:num("hCurrent")};if(!h.symbol||!h.name||h.qty<=0||h.qty>1e9||h.cost<0||h.current<0||h.cost>1e12||h.current>1e12){notify("Please enter valid share quantities and prices.");return}var idx=holdings.findIndex(function(x){return x.id===h.id});if(idx>=0){holdings[idx]=h}else{if(holdings.length>=100){notify("This prototype supports up to 100 holdings.");return}holdings.push(h)}save();render();el("holdingDialog").close();notify("Holding saved in this browser")});
  function csvCell(v){return Finance.csvCell(v)}
  el("exportCsv").addEventListener("click",function(){var rows=[["Ticker","Company","Currency","Shares","Buy Price","Reference Price","Cost Basis","Portfolio Value","Unrealized Gain"]];holdings.forEach(function(h){rows.push([h.symbol,h.name,h.currency,h.qty,h.cost,h.current,h.qty*h.cost,h.qty*h.current,(h.current-h.cost)*h.qty])});var blob=new Blob([rows.map(function(r){return r.map(csvCell).join(",")}).join("\r\n")],{type:"text/csv;charset=utf-8"});var url=URL.createObjectURL(blob);var a=document.createElement("a");a.href=url;a.download="afriyield-holdings.csv";a.click();setTimeout(function(){URL.revokeObjectURL(url)},1000);notify("CSV backup downloaded")});
  function calculations(){
    var result=Finance.shareMetrics({
      qty:Math.max(0,num("cQty")),buy:Math.max(0,num("cBuy")),
      current:Math.max(0,num("cPrice")),dividend:Math.max(0,num("cDividend")),
      tax:Math.max(0,Math.min(100,num("cTax"))),scenario:Math.max(-100,Math.min(10000,num("cScenario"))),
      usdRate:positiveRate("NGN")
    });
    el("calcCost").textContent=money(result.cost,"NGN");
    el("calcMarket").textContent=money(result.market,"NGN");
    el("calcReturn").textContent=(result.profit>=0?"+":"")+money(result.profit,"NGN");
    el("calcReturn").className="v number "+(result.profit>=0?"positive":"negative");
    el("calcDiv").textContent=money(result.netDividend,"NGN");
    el("calcScenarioValue").textContent=money(result.scenarioValue,"NGN");
    el("calcUsd").textContent=money(result.marketUsd,"USD");
  }
  function fxCalc(){var from=el("fxFrom").value,to=el("fxTo").value;el("fxResult").textContent=money(convert(Math.max(0,num("fxAmount")),from,to),to)}
  function growthCalc(){
    var result=Finance.growthProjection({
      start:Math.max(0,num("gStart")),monthly:Math.max(0,num("gMonthly")),
      annual:Math.max(-99,Math.min(100,num("gReturn"))),
      years:Math.max(1,Math.min(50,num("gYears")))
    });
    el("growthTotal").textContent=money(result.total,"NGN");
    el("growthGain").textContent=(result.growth>=0?"+":"")+money(result.growth,"NGN");
  }
  ["cQty","cBuy","cPrice","cDividend","cTax","cScenario"].forEach(function(id){el(id).addEventListener("input",calculations)});
  ["fxNGN","fxXAF","fxGHS","fxKES"].forEach(function(id){el(id).value=rates[id.slice(2)];el(id).addEventListener("change",function(){var code=id.slice(2),v=Number(el(id).value);if(!Number.isFinite(v)||v<=0||v>1e9){el(id).value=rates[code];notify("FX rates must be positive numbers.");return}rates[code]=v;saveRates();fxCalc();calculations();render()})});
  ["fxAmount","fxFrom","fxTo"].forEach(function(id){el(id).addEventListener("input",fxCalc);el(id).addEventListener("change",fxCalc)});
  ["gStart","gMonthly","gReturn","gYears"].forEach(function(id){el(id).addEventListener("input",growthCalc)});
  el("quizForm").addEventListener("submit",function(e){e.preventDefault();var answer=document.querySelector('input[name="quiz"]:checked');if(!answer){return}el("quizResult").textContent=answer.value==="b"?"Correct! ₦600 − ₦525 = ₦75 per share of unrealized gain.":"Not quite. The correct answer is ₦75 of unrealized gain per share; it is not a dividend or realized cash." ;el("quizResult").className="quiz-result "+(answer.value==="b"?"positive":"negative")});
  el("year").textContent=new Date().getFullYear();render();calculations();fxCalc();growthCalc();
})();
