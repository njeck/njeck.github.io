import test from "node:test";
import assert from "node:assert/strict";
import {createApiServer} from "../server.mjs";
import {once} from "node:events";

async function start(){
 const server=createApiServer({allowedOrigins:"https://njeck.github.io"});
 server.listen(0,"127.0.0.1");await once(server,"listening");
 return {server,url:"http://127.0.0.1:"+server.address().port};
}
test("health responds safely and displays no market values",async t=>{
 const {server,url}=await start();t.after(()=>server.close());
 const res=await fetch(url+"/healthz");assert.equal(res.status,200);
 assert.equal((await res.json()).status,"ok");
 assert.equal(res.headers.get("x-content-type-options"),"nosniff");
 assert.equal(res.headers.get("cache-control"),"no-store");
});
test("market quote API does not fabricate a price without licensed data",async t=>{
 const {server,url}=await start();t.after(()=>server.close());
 const res=await fetch(url+"/v1/quotes/DANGREF");
 assert.equal(res.status,503);const payload=await res.json();
 assert.equal(payload.error,"market_data_not_configured");
 assert.equal("price" in payload,false);
});
test("status truthfully discloses unavailable capabilities",async t=>{
 const {server,url}=await start();t.after(()=>server.close());
 const res=await fetch(url+"/v1/status");const body=await res.json();
 assert.equal(body.liveQuotes,false);assert.equal(body.fxRates,false);assert.equal(body.brokerIntegration,false);
});
test("CORS grants only the configured origin",async t=>{
 const {server,url}=await start();t.after(()=>server.close());
 const permitted=await fetch(url+"/healthz",{headers:{Origin:"https://njeck.github.io"}});
 const rejected=await fetch(url+"/healthz",{headers:{Origin:"https://evil.example"}});
 assert.equal(permitted.headers.get("access-control-allow-origin"),"https://njeck.github.io");
 assert.equal(rejected.headers.has("access-control-allow-origin"),false);
 const preflight=await fetch(url+"/healthz",{method:"OPTIONS",headers:{Origin:"https://njeck.github.io"}});
 assert.equal(preflight.status,204);
 const deniedPreflight=await fetch(url+"/healthz",{method:"OPTIONS",headers:{Origin:"https://evil.example"}});
 assert.equal(deniedPreflight.status,403);
});
test("method and unknown path return structured errors",async t=>{
 const {server,url}=await start();t.after(()=>server.close());
 const post=await fetch(url+"/v1/status",{method:"POST"});
 assert.equal(post.status,405);
 const unknown=await fetch(url+"/v1/missing");assert.equal(unknown.status,404);
 const head=await fetch(url+"/healthz",{method:"HEAD"});assert.equal(head.status,200);assert.equal(await head.text(),"");
});
