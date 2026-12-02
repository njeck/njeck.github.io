/* AfriYield Phase 2 Auth: Supabase Auth + opt-in RLS portfolio synchronization.
   All credentials are handled by Supabase Auth. This public script never stores passwords. */
(function(){
  "use strict";
  const config=window.AFRIYIELD_AUTH_CONFIG||{};
  const $=id=>document.getElementById(id);
  const t=str=>window.AfriYieldI18n?.t(str)||str;
  let client=null, user=null, mode="signin", working=false, ready=false, recovery=false;
  function scope(){window.AfriYieldPortfolio?.switchScope(user?.id||null)}
  const feedback=(msg,isError=false)=>{const n=$("accountFeedback");n.textContent=t(msg);n.classList.toggle("error",isError)};
  const configured=()=>{
    if(typeof config.supabaseUrl!=="string"||typeof config.supabaseAnonKey!=="string"||config.supabaseAnonKey.length<25)return false;
    try{
      const url=new URL(config.supabaseUrl);
      return url.protocol==="https:"&&url.hostname.endsWith(".supabase.co")&&!url.username&&!url.password&&url.pathname==="/";
    }catch(e){return false}
  };
  function ui(){
    $("accountButton").textContent=user?t("My account"):t("Sign in");
    $("accountProviderNotice").hidden=ready;
    $("accountForms").hidden=!ready||Boolean(user);
    $("accountLoggedIn").hidden=!ready||!user;
    if(user){$("accountEmail").textContent=user.email||""}
    $("accountSignInTab").setAttribute("aria-selected",String(mode==="signin"));
    $("accountSignUpTab").setAttribute("aria-selected",String(mode==="signup"));
    $("accountSubmit").textContent=t(mode==="signin"?"Log in":"Create account");
    $("accountPassword").autocomplete=mode==="signup"?"new-password":"current-password";
    $("accountRecoveryPanel").hidden=!ready||!recovery;
    $("accountForgotPassword").hidden=!ready||mode!=="signin";
  
  }
  function setMode(next){mode=next;feedback("");$("accountForm").reset();ui()}
  $("accountButton").addEventListener("click",()=>{$("accountDialog").showModal();ui()});
  $("accountClose").addEventListener("click",()=>$("accountDialog").close());
  $("accountSignInTab").addEventListener("click",()=>setMode("signin"));
  $("accountSignUpTab").addEventListener("click",()=>setMode("signup"));
  $("accountForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!client||working)return;
    const email=$("accountLoginEmail").value.trim(),password=$("accountPassword").value;
    if(!email||!password){feedback("Email and password are required.",true);return}
    if(mode==="signup"&&password.length<10){feedback("Password must contain at least 10 characters.",true);return}
    working=true;$("accountSubmit").disabled=true;feedback("");
    try{
      if(mode==="signup"){
        const redirectTo=location.origin+location.pathname;
        const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo:redirectTo}});
        if(error)throw error;
        feedback(data.session?"Account created. Please confirm your email if requested.":"Check your inbox to confirm your email address.");
      }else{
        const {error}=await client.auth.signInWithPassword({email,password});
        if(error)throw error;
        feedback("");
      }
    }catch(err){feedback(err.message||"Authentication failed.",true)}
    finally{working=false;$("accountSubmit").disabled=false}
  });
  $("accountForgotPassword").addEventListener("click",async()=>{
    if(!client||working)return;
    const email=$("accountLoginEmail").value.trim();
    if(!email){feedback("Enter your email address first.",true);return}
    working=true;
    try{
      const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
      if(error)throw error;
      feedback("If an account exists, a password reset link will be sent.");
    }catch(e){feedback(e.message||"Password reset request failed.",true)}
    finally{working=false}
  });
  $("accountNewPasswordForm").addEventListener("submit",async(e)=>{
    e.preventDefault();if(!client||!recovery||working)return;
    const password=$("accountNewPassword").value;
    if(password.length<10){feedback("Password must contain at least 10 characters.",true);return}
    working=true;
    try{
      const {error}=await client.auth.updateUser({password});
      if(error)throw error;
      recovery=false;$("accountNewPasswordForm").reset();ui();
      feedback("Password updated. You can now continue.");
    }catch(e){feedback(e.message||"Password update failed.",true)}
    finally{working=false}
  });
  $("accountLogout").addEventListener("click",async()=>{
    if(!client||working)return;
    try{const {error}=await client.auth.signOut();if(error)throw error;user=null;recovery=false;scope();ui();feedback("Signed out successfully.")}
    catch(e){feedback(e.message,true)}
  });
  $("cloudSave").addEventListener("click",async()=>{
    if(!user||!client||working)return;
    if(!window.AfriYieldPortfolio){feedback("Portfolio unavailable.",true);return}
    const holdings=window.AfriYieldPortfolio.list();
    if(!confirm("Save the "+holdings.length+" holdings currently in this browser to your account? This replaces any previously saved cloud portfolio."))return;
    working=true;$("cloudSave").disabled=true;feedback("");
    try{const {data,error}=await client.rpc("save_my_portfolio",{p_holdings:holdings});if(error)throw error;feedback("Saved "+data+" holdings to your account.")}
    catch(e){feedback("Could not save securely. Ensure the SQL setup is complete. "+(e.message||""),true)}
    finally{working=false;$("cloudSave").disabled=false}
  });
  $("cloudLoad").addEventListener("click",async()=>{
    if(!user||!client||working)return;
    if(!confirm("Replace this browser's portfolio with the saved account portfolio? Export a CSV backup first if you want to keep the local data."))return;
    working=true;$("cloudLoad").disabled=true;feedback("");
    try{
      const {data,error}=await client.from("portfolio_holdings").select("holding_id,symbol,company_name,currency,quantity,cost_per_share,reference_price").order("symbol");
      if(error)throw error;
      const rows=data.map(row=>({id:row.holding_id,symbol:row.symbol,name:row.company_name,currency:row.currency,qty:Number(row.quantity),cost:Number(row.cost_per_share),current:Number(row.reference_price)}));
      window.AfriYieldPortfolio.replace(rows);
      feedback("Loaded "+rows.length+" holdings from your account.");
    }catch(e){feedback("Could not load your portfolio. "+(e.message||""),true)}
    finally{working=false;$("cloudLoad").disabled=false}
  });
  window.addEventListener("afriyield:language",()=>ui());
  async function boot(){
    ui();
    if(!configured())return;
    try{
      const script=document.createElement("script");
      script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js";
      script.crossOrigin="anonymous";
      const loaded=new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=()=>reject(Error("Authentication provider library could not be loaded"))});
      document.head.append(script);await loaded;
      if(!window.supabase?.createClient)throw Error("Authentication library missing");
      client=window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey,{
        auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true,flowType:"pkce"}
      });
      ready=true;
      const {data,error}=await client.auth.getUser();
      if(!error)user=data.user;
      scope();
      ui();
      client.auth.onAuthStateChange((event,session)=>{
        user=session?.user||null;
        if(event==="PASSWORD_RECOVERY")recovery=true;
        if(event==="SIGNED_OUT")recovery=false;
        scope();ui();
      });
    }catch(err){ready=false;ui();feedback("Authentication setup error: "+(err.message||""),true)}
  }
  boot();
})();
