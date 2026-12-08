"use strict";
function makeAssistant(E){
 const labels={overview:["Company overview","Vue de l’entreprise"],price:["Market and price","Marché et cours"],dividend:["Dividend and corporate actions","Dividendes et opérations sur titres"],statements:["Financial statements","États financiers"],risk:["Portfolio risk","Risque du portefeuille"],education:["Financial education","Éducation financière"],fraud:["Fraud awareness","Prévention des fraudes"]};
 const topics=Object.keys(labels), Lang=["en","fr"], pick=(en,fr)=>({en,fr}),fail=m=>{throw Error(m)}, txt=(s,n,max)=>{if(typeof s!=="string"||!s.trim()||s.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s))fail("Invalid "+n);return s.trim()};
 const day=s=>{if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s)fail("Invalid date");return s};
 const safeUrl=s=>{if(typeof s!=="string"||!/^https:\/\/[a-z0-9](?:[a-z0-9.-]{0,250})\.[a-z]{2,}(?:[/?#][^\s\\\u0000-\u001f\u007f]{0,1500})?$/i.test(s))fail("Invalid HTTPS evidence URL");return s};
 const fact=(id,topic,title,body,sources=[],type="record")=>({id,topic,title,body,sources,type});
 const source=(r,date=r.date)=>r.source?{label:r.provider||"Directory source",url:safeUrl(r.source),date:date||""}:null;
 const srcs=rows=>rows.map(r=>source(r)).filter(Boolean).slice(0,8);
 const price=(p,c)=>p&&p.value!==null?c+" "+E.display(p.value):null;
 const bilingual=(en,fr)=>pick(en,fr);
 function glossary(){
  return [
   fact("L-1","education",pick("Share ownership and IPOs","Actions et introductions en bourse"),pick("An IPO application is not an allotment. Shares become a recorded holding only after an actual purchase or allotment is evidenced. A pending application is not available cash or tradable shares.","Une demande de souscription n’est pas une attribution. Une position ne doit être enregistrée comme détenue qu’après preuve d’achat ou d’attribution. Une demande en attente n’est ni du cash disponible ni un titre négociable."),[],"lesson"),
   fact("L-2","price",pick("Price movement is not a cause","Variation et cause du cours"),pick("A price change measures a movement, not its cause. To explain a movement, compare dated market evidence with company announcements and other market factors; without evidence, the cause is unknown.","Une variation mesure un mouvement, pas sa cause. Pour l’expliquer, comparez les données datées aux annonces et autres facteurs du marché ; sans preuve, la cause reste inconnue."),[],"lesson"),
   fact("L-3","dividend",pick("Dividend lifecycle","Cycle de vie du dividende"),pick("An announcement may be conditional. Approval, eligibility, payment date and actual receipt are different events. Gross estimates exclude withholding tax and fees.","Une annonce peut être conditionnelle. Approbation, éligibilité, date de paiement et encaissement sont distincts. Les estimations brutes excluent retenues fiscales et frais."),[],"lesson"),
   fact("L-4","statements",pick("Revenue, profit and margin","Chiffre d’affaires, bénéfice et marge"),pick("Revenue is sales income; net profit is the result after expenses and tax. Net margin = net profit divided by revenue. Compare the same currency, scale, period and accounting basis; profit is not cash flow.","Le chiffre d’affaires correspond aux ventes ; le résultat net tient compte des charges et impôts. Marge nette = résultat net / chiffre d’affaires. Comparez devise, unité, période et référentiel identiques ; le bénéfice n’est pas la trésorerie."),[],"lesson"),
   fact("L-5","risk",pick("Concentration and currency risk","Concentration et risque de change"),pick("Concentrating in a single company or currency increases exposure to that risk. A local-currency gain can become a loss after conversion. A hypothetical stress scenario is not a forecast.","Une concentration sur une société ou une devise augmente l’exposition à ce risque. Un gain local peut devenir une perte après conversion. Un scénario de stress n’est pas une prévision."),[],"lesson"),
   fact("L-6","education",pick("Realized and unrealized return","Rendement réalisé et latent"),pick("Unrealized gain is estimated market value minus remaining cost basis. Realized gain arises from a recorded sale, after attributable costs. Dividend receipts are separate cash events.","La plus-value latente est la valeur estimée moins le coût résiduel. La plus-value réalisée découle d’une vente enregistrée, après les coûts attribuables. Les dividendes encaissés sont des flux distincts."),[],"lesson"),
   fact("L-7","fraud",pick("Fraud warning signs","Signaux d’alerte de fraude"),pick("Check a broker against its regulator’s official register and verify contact details independently. Guaranteed high returns, urgent transfers, requests for passwords or advance fees to release IPO shares are warning signs. AfriYield does not certify a broker.","Vérifiez le courtier dans le registre officiel de son régulateur et contrôlez ses coordonnées indépendamment. Rendements élevés garantis, virements urgents, mots de passe ou frais pour débloquer des titres sont des signaux d’alerte. AfriYield ne certifie aucun courtier."),[],"lesson"),
   fact("L-8","education",pick("Exchange rates and dated valuations","Taux de change et valorisations datées"),pick("A currency conversion requires a quoted rate, direction and date. Fees and conversion spreads may change the amount received. Do not treat a reference valuation as cash.","Une conversion nécessite un taux, un sens et une date. Les frais et marges de change modifient le montant reçu. Une valorisation indicative n’est pas du cash."),[],"lesson")
  ]
 }
 function statement(raw,as,i){
  if(!raw)return null;const d=day(raw.periodEnd),pub=day(raw.publication);if(d>pub||pub>as)fail("Statement dates conflict");
  const revenue=E.dec(raw.revenue,"revenue",2), signed=typeof raw.profit==="string"&&raw.profit.startsWith("-");const digits=signed?raw.profit.slice(1):raw.profit;
  const profit=/^0(?:\.0{1,2})?$/.test(digits)?0n:E.dec(digits,"net profit",2)*(signed?-1n:1n);
  const status=raw.audit;if(!["audited","unaudited","unknown"].includes(status))fail("Invalid audit status");
  const margin=(profit*10000n+(profit>=0n?revenue/2n:-(revenue/2n)))/revenue;
  const unit=raw.unit||"units";if(!["units","thousands","millions","billions"].includes(unit))fail("Invalid reporting scale");
  const currency=i.currency, money=n=>currency+" "+E.display(n)+(unit==="units"?"":" ("+unit+")");
  const amount=money(revenue),net=money(profit),mar=E.display(margin,2)+"%";
  return fact("F-statement","statements",pick("Recorded financial results","Résultats financiers saisis"),pick("Period ended "+d+"; publication "+pub+"; "+status+" (user-recorded). Revenue: "+amount+". Net profit: "+net+". Calculated net margin: "+mar+". Figures use the same stated reporting scale; independently reconcile with the filing.","Période close le "+d+" ; publication "+pub+" ; statut "+({audited:"audité",unaudited:"non audité",unknown:"inconnu"}[status])+" (saisi). Chiffre d’affaires : "+amount+". Résultat net : "+net+". Marge nette calculée : "+mar+". Montants exprimés selon la même échelle déclarée ; rapprocher du document officiel."),[{label:txt(raw.provider,"publisher",80),url:safeUrl(raw.source),date:pub}],"calculation")
 }
 function create(data,instrumentId,as,rawStatement=null){
  const d=E.normalize(data,as),i=d.instruments.find(x=>x.id===instrumentId),out=glossary();
  if(!i)return {cards:out,fictional:false,instrument:null};
  const fictional=[...d.prices,...d.sessions,...d.fx,...d.notices].some(r=>r.rights==="fictional-demo");
  out.unshift(fact("F-company","overview",pick("Recorded instrument","Titre enregistré"),pick(i.name+" · "+i.exchange+" / "+i.symbol+" · "+i.currency+". Directory entry supplied by the user, not an independent listing verification.",i.name+" · "+i.exchange+" / "+i.symbol+" · "+i.currency+". Fiche saisie par l’utilisateur, non vérifiée indépendamment."),i.source?[{label:"Directory source",url:safeUrl(i.source),date:""}]:[]));
  const p=E.history(d,i,as)[0],m=E.movement(d,i,p,as);
  if(!p||p.value===null){out.push(fact("F-price","price",pick("Price unavailable","Cours indisponible"),pick(p?"Latest date "+p.date+" is "+p.status+"; valuation withheld.":"No recorded closing observation.","Date la plus récente : "+(p?p.date+" ; "+p.status+" ; valorisation suspendue.":"aucune clôture saisie.")),p?srcs(p.rows):[],"limitation"))}
  else{const days=Math.round((Date.parse(as)-Date.parse(p.date))/86400000);
   out.push(fact("F-price","price",pick("Latest recorded reference price","Dernier cours de référence saisi"),pick(price(p,i.currency)+" on "+p.date+"; "+p.status+"; session "+p.session+"; "+days+" calendar day(s) old. Not a live or independently authenticated quote.",price(p,i.currency)+" le "+p.date+" ; "+p.status+" ; séance "+p.session+" ; ancienneté "+days+" jour(s). Ce n’est pas un cours en direct ni authentifié indépendamment."),srcs(p.rows)));
  }
  if(m.percent!==null)out.push(fact("F-move","price",pick("Previous session change","Variation par rapport à la séance précédente"),pick((m.percent>=0?"+":"")+m.percent.toFixed(2)+"% between "+m.previous.date+" and "+p.date+" on recorded evidence. The cause is not established.",(m.percent>=0?"+":"")+m.percent.toFixed(2)+" % entre "+m.previous.date+" et "+p.date+" selon les données saisies. La cause n’est pas établie."),[...srcs(p.rows),...srcs(m.previous.rows)].slice(0,8),"calculation"));
  else out.push(fact("F-move","price",pick("Daily movement withheld","Variation quotidienne indisponible"),pick("Previous-session change cannot be established: "+m.status+". Do not infer an open market day or use an arbitrary earlier price.","La variation entre séances ne peut être établie : "+m.status+". Ne pas supposer une séance ouverte ni utiliser un ancien prix arbitraire."),[],"limitation"));
  const notices=E.latestNotices(d,i,as).slice(0,8);
  if(!notices.length)out.push(fact("F-no-notice","dividend",pick("No recorded corporate notice","Aucune annonce saisie"),pick("No notice in this workspace. This does not establish that the company has made no announcement.","Aucune annonce dans cet espace. Cela ne prouve pas que la société n’a rien annoncé."),[],"limitation"));
  for(const [n,x] of notices.entries()){const a=x.amount?" · "+i.currency+" "+x.amount+" per share":"",f=x.amount?" · "+i.currency+" "+x.amount+" par action":"";
   out.push(fact("F-notice-"+(n+1),x.type==="dividend"?"dividend":"overview",pick("Corporate notice: "+x.type,"Annonce : "+x.type),pick(x.title+" · reported "+x.date+" · "+x.status+a+" · qualification "+(x.qualification||"not recorded")+" · expected payment "+(x.payment||"not recorded")+". No receipt or entitlement established.",x.title+" · publiée "+x.date+" · "+({announced:"annoncée",approved:"approuvée (saisie)",withdrawn:"retirée"}[x.status])+f+" · éligibilité "+(x.qualification||"non saisie")+" · paiement prévu "+(x.payment||"non saisi")+". Aucun encaissement ni droit individuel établi."),srcs([x])));
  }
  if(i.currency!=="USD"){const f=E.fxQuote(d,"USD",i.currency,as);out.push(fact("F-fx","risk",pick("Dated currency reference","Référence de change datée"),f.value===null?pick("USD/"+i.currency+" conversion rate unavailable: "+f.status+". No currency estimate invented.","Taux USD/"+i.currency+" indisponible : "+f.status+". Aucune conversion inventée."):pick("1 USD = "+i.currency+" "+E.display(f.value)+" on "+f.date+"; "+f.status+" reference. Not a settlement quote.","1 USD = "+i.currency+" "+E.display(f.value)+" le "+f.date+" ; référence "+f.status+". Ce n’est pas un cours de règlement."),srcs(f.rows),f.value===null?"limitation":"record"))}
  if(rawStatement){if(fictional)fail("Clear fictional demo before entering real statement data");out.push(statement(rawStatement,as,i))}
  else out.push(fact("F-no-statement","statements",pick("Financial figures not available","Chiffres financiers indisponibles"),pick("No financial statement metrics entered. Do not infer revenue, profit, valuation ratios or future earnings from a share price.","Aucune donnée financière saisie. Ne pas déduire chiffre d’affaires, résultat, ratios ou bénéfices futurs du cours."),[],"limitation"));
  return {cards:out,fictional,instrument:i}
 }
 function plan(cards,topic){
  if(!topics.includes(topic))fail("Unsupported topic");
  const chosen=cards.filter(c=>c.topic===topic);if(topic==="overview"){const add=cards.filter(c=>["F-price","F-move","F-no-statement"].includes(c.id));chosen.push(...add)}return [...new Set((chosen.length?chosen:cards.filter(c=>c.type==="lesson")).map(c=>c.id))].slice(0,10)
 }
 function checkPlan(raw,packet){if(!raw||raw.version!==1||raw.packetId!==packet.packetId||!Array.isArray(raw.selectedIds)||raw.selectedIds.length<1||raw.selectedIds.length>10||new Set(raw.selectedIds).size!==raw.selectedIds.length||!raw.selectedIds.every(id=>packet.cards.some(c=>c.id===id)))fail("AI selection does not match the current evidence packet");return raw.selectedIds}
 function packet(context,topic,language,question,id,as){
  if(!topics.includes(topic)||!Lang.includes(language)||!/^[-a-zA-Z0-9]{10,100}$/.test(id))fail("Invalid request");day(as);
  const q=question?txt(question,"question",400):"";const cards=context.cards.filter(c=>c.type==="lesson"||(!context.fictional&&c.sources.length&&c.type!=="limitation"));
  if(context.fictional)fail("Do not send fictional market records to an external model. Clear demo first.");
  return {version:1,packetId:id,asOf:as,topic,language,question:q,cards:cards.map(c=>({id:c.id,topic:c.topic,title:c.title[language],body:c.body[language],type:c.type}))}
 }
 return {labels,topics,glossary,create,plan,checkPlan,packet}
}
const AfriYieldAssistant=makeAssistant(typeof AfriYieldResearch!=="undefined"?AfriYieldResearch:require("./research-core.js"));
if(typeof module==="object"&&module.exports)module.exports=AfriYieldAssistant;
