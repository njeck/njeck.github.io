"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const base=path.resolve(__dirname,"..");
const read=(file)=>fs.readFileSync(path.join(base,file),"utf8");
test("static HTML has strict script CSP and no inline JavaScript",()=>{
 const html=read("index.html");
 assert.match(html,/http-equiv="Content-Security-Policy"/);
 assert.match(html,/script-src 'self' https:\/\/cdn\.jsdelivr\.net/);
 assert.doesNotMatch(html,/<script>([\s\S]*?)<\/script>/);
 const expected=["financial.js","app.js","config.js","i18n.js","auth.js"];
 for(const file of expected)assert.ok(html.includes('src="./'+file+'"'),"Missing "+file);
 assert.ok(html.indexOf('src="./financial.js"')<html.indexOf('src="./app.js"'));
 assert.ok(html.includes('id="accountNewPasswordForm"'));
});
test("browser app uses validated shared math and account namespaces",()=>{
 const app=read("app.js");
 assert.match(app,/Finance\.shareMetrics/);
 assert.match(app,/Finance\.growthProjection/);
 assert.match(app,/Finance\.csvCell/);
 assert.match(app,/Finance\.portfolioTotals/);
 assert.match(app,/switchScope:function/);
 assert.match(app,/LEGACY_KEY\+"\.user\."/);
 assert.doesNotMatch(app,/\binnerHTML\b/);
});
test("no service or privileged credentials are embedded",()=>{
 const config=read("config.js");
 assert.match(config,/supabaseUrl: ""/);
 assert.match(config,/supabaseAnonKey: ""/);
 for(const file of ["app.js","auth.js","config.js"]){
   const source=read(file);
   assert.doesNotMatch(source,/sk_live_[a-zA-Z0-9]{16,}/);
   assert.doesNotMatch(source,/sb_secret_[a-zA-Z0-9]{16,}/);
 }
});
test("backend policy defines per-user RLS and atomic update",()=>{
 const sql=read("supabase-schema.sql");
 assert.match(sql,/enable row level security/i);
 assert.match(sql,/with check \(user_id = \(select auth\.uid\(\)\)\)/i);
 assert.match(sql,/security invoker/i);
 assert.match(sql,/revoke all on function public\.save_my_portfolio\(jsonb\) from anon/i);
 assert.match(sql,/grant execute on function public\.save_my_portfolio\(jsonb\) to authenticated/i);
});
test("public configuration and market data remain honest",()=>{
 const config=read("config.js");
 assert.ok(config.includes('supabaseUrl: ""'));
 const index=read("index.html");
 assert.match(index,/Manual data · Not live/);
 assert.match(index,/Account registration is not activated yet/);
});
