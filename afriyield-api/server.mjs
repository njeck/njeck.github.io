// AfriYield API skeleton for Render (Node 22+, zero runtime dependencies).
// This service deliberately publishes NO market prices until a licensed provider is configured.
import {createServer} from "node:http";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";

const DEFAULT_ORIGINS=["https://njeck.github.io"];

function allowedOrigins(value){
  return (value||DEFAULT_ORIGINS.join(",")).split(",").map(x=>x.trim()).filter(Boolean).filter(x=>{
    try{const u=new URL(x);return u.protocol==="https:"&&u.origin===x}catch{return false}
  });
}
export function createApiServer(settings={}){
  const origins=new Set(allowedOrigins(settings.allowedOrigins??process.env.ALLOWED_ORIGINS));
  return createServer((req,res)=>{
    const requestOrigin=req.headers.origin||"";
    const cors=origins.has(requestOrigin);
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Referrer-Policy","no-referrer");
    res.setHeader("Cache-Control","no-store");
    res.setHeader("Vary","Origin");
    res.setHeader("Content-Security-Policy","default-src 'none'; frame-ancestors 'none'");
    if(cors){
      res.setHeader("Access-Control-Allow-Origin",requestOrigin);
      res.setHeader("Access-Control-Allow-Methods","GET, HEAD, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers","Content-Type");
      res.setHeader("Access-Control-Max-Age","300");
    }
    function reply(status,payload){
      const json=JSON.stringify(payload);
      res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});
      res.end(req.method==="HEAD"?"":json);
    }
    if(req.method==="OPTIONS"){
      if(!cors)return reply(403,{error:"origin_not_allowed"});
      return res.writeHead(204).end();
    }
    if(req.method!=="GET"&&req.method!=="HEAD"){
      res.setHeader("Allow","GET, HEAD, OPTIONS");
      return reply(405,{error:"method_not_allowed"});
    }
    let path;
    try{path=new URL(req.url||"/","http://localhost").pathname}catch{return reply(400,{error:"invalid_path"})}
    if(path==="/healthz")return reply(200,{status:"ok",service:"afriyield-api"});
    if(path==="/v1/status")return reply(200,{
      service:"afriyield-api",
      version:"0.1.0",
      liveQuotes:false,
      fxRates:false,
      brokerIntegration:false,
      note:"Educational platform. No licensed market-data connector has been activated."
    });
    if(path==="/v1/quotes"||path.startsWith("/v1/quotes/")){
      res.setHeader("Retry-After","86400");
      return reply(503,{error:"market_data_not_configured",message:"No licensed real-time or delayed quote provider is connected. Do not interpret calculations as market prices."});
    }
    return reply(404,{error:"not_found"});
  });
}
const currentScript=process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url);
if(currentScript){
  const port=Number(process.env.PORT||10000);
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error("Invalid PORT");
  const server=createApiServer();
  server.listen(port,"0.0.0.0",()=>console.log("AfriYield API listening (market data disabled)"));
  process.on("SIGTERM",()=>server.close(()=>process.exit(0)));
}
