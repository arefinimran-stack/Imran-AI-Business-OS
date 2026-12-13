(() => {
const URL="https://efdkkegrcxjjuuigecbf.supabase.co",KEY="sb_publishable_s2UyJyiMyE_Z7dz6Z9EN9A_hAirQFdo",ORG="9ff3ac28-aff3-4c56-95ba-09c99ccbd598";
const $=id=>document.getElementById(id),auth=$("auth-dialog"),account=$("account-dialog"),form=$("auth-form"),msg=$("auth-message");
let sb,user=null,admin=false,role="",mode="signin";
const say=(el,s)=>{el.textContent=s};
function setMode(m){mode=m;$("auth-title").textContent=m==="signup"?"Create your account.":"Welcome back.";$("auth-subtitle").textContent=m==="signup"?"Register for secure client access.":"Sign in to access your account.";$("full-name-wrap").hidden=m!=="signup";form.elements.password.autocomplete=m==="signup"?"new-password":"current-password";$("auth-submit").textContent=m==="signup"?"Create account":"Sign in securely";$("forgot-password").hidden=m==="signup";document.querySelectorAll("[data-auth-mode]").forEach(b=>b.classList.toggle("active",b.dataset.authMode===m));say(msg,"")}
function openAuth(m){setMode(m);auth.showModal()}
function slug(s){return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90)||"article"}
function paragraphs(target,body){target.replaceChildren();String(body||"").split(/\r?\n\s*\r?\n/).filter(Boolean).forEach(t=>{const p=document.createElement("p");p.textContent=t.trim();target.append(p)})}
function readArticle(a){$("article-dialog-title").textContent=a.title;$("article-dialog-category").textContent=a.category||"Legal Awareness";$("article-dialog-date").textContent=a.published_at?new Date(a.published_at).toLocaleDateString():"";paragraphs($("article-dialog-body"),a.body);$("article-dialog").showModal()}
function card(a,index=0){
 const el=document.createElement("article");el.className="lounge-card"+(index===0?" is-featured":"");
 const art=document.createElement("div");art.className="article-card-art";
 const artLabel=document.createElement("small");artLabel.textContent="THE ADVISOR · INSIGHT SERIES";
 const artMark=document.createElement("strong");const category=String(a.category||"").toLowerCase();
 artMark.textContent=category.includes("property")?"⌂":category.includes("investment")?"◎":category.includes("litigation")?"⚖":category.includes("corporate")?"⌘":"§";
 art.append(artLabel,artMark);
 const c=document.createElement("span");c.className="category";c.textContent=a.category||"Legal Awareness";
 const h=document.createElement("h3");h.textContent=a.title;
 const p=document.createElement("p");p.textContent=a.excerpt||String(a.body||"").slice(0,180);
 const meta=document.createElement("small");meta.className="article-card-meta";
 const words=String(a.body||"").trim().split(/\s+/).filter(Boolean).length;
 const minutes=Math.max(1,Math.ceil(words/190));
 meta.textContent=(a.published_at?new Date(a.published_at).toLocaleDateString():"THE ADVISOR")+" · "+minutes+" min read";
 const b=document.createElement("button");b.textContent="Read the insight ↗";b.onclick=()=>readArticle(a);
 el.append(art,c,h,p,meta,b);return el;
}
async function loadArticles(){const target=$("lounge-articles"),status=$("lounge-status");const {data,error}=await sb.from("advisor_lounge_posts").select("id,title,excerpt,body,category,language,status,published_at").eq("status","published").order("published_at",{ascending:false}).limit(12);target.replaceChildren();if(error){say(status,"Articles are temporarily unavailable.");return}if(!data?.length){say(status,"The first articles are being prepared.");return}say(status,data.length+" articles available");data.forEach((a,i)=>target.append(card(a,i)))}
async function loadClientRequests(){const box=$("client-requests");if(!box||!user){if(box)box.textContent="Sign in to view your enquiries.";return}const {data,error}=await sb.from("adviser_consultation_requests").select("reference,service,status,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(20);box.replaceChildren();if(error){box.textContent="Unable to load your service requests.";return}if(!data?.length){box.textContent="No service requests have been submitted from this account yet.";return}data.forEach(r=>{const item=document.createElement("div");item.className="client-request-card";const title=document.createElement("strong");title.textContent=r.service;const ref=document.createElement("small");ref.textContent=r.reference+" · "+new Date(r.created_at).toLocaleDateString();const st=document.createElement("span");st.className="status-pill";st.textContent=r.status;item.append(title,ref,st);box.append(item)})}
async function loadCrm(){
 if(!admin)return;
 const [rq,ct]=await Promise.all([
  sb.from("adviser_consultation_requests").select("id,reference,name,email,phone,service,status,created_at").order("created_at",{ascending:false}).limit(50),
  sb.from("contacts").select("id,full_name,email,phone,contact_type,created_at").order("created_at",{ascending:false}).limit(100)
 ]);
 const requests=$("crm-requests"),contacts=$("crm-contacts"),stats=$("crm-stats"),recent=$("admin-recent-requests");
 if(!requests||!contacts)return;
 requests.replaceChildren();contacts.replaceChildren();if(recent)recent.replaceChildren();
 if(rq.error){
  requests.textContent="Unable to load service requests: "+rq.error.message;
  if(recent)recent.textContent="Your latest enquiries could not be loaded.";
 }else{
  const rows=rq.data||[];
  if(stats){
   stats.replaceChildren();
   [["Recent enquiries",rows.length],["Awaiting review",rows.filter(x=>x.status==="new").length],["In progress",rows.filter(x=>x.status==="reviewing"||x.status==="contacted").length]].forEach(([k,v],i)=>{
    const el=document.createElement("div");el.className="crm-stat";
    const n=document.createElement("strong");n.textContent=String(v);
    const l=document.createElement("span");l.textContent=k;
    const icon=document.createElement("i");icon.className="crm-stat-icon";icon.textContent=["↗","✦","◷"][i];
    el.append(icon,n,l);stats.append(el);
   });
  }
  const makeRequest=(r)=>{
   const el=document.createElement("article");el.className="crm-item";
   const top=document.createElement("div");top.className="crm-item-top";
   const who=document.createElement("strong");who.textContent=r.name+" · "+r.reference;
   const date=document.createElement("small");date.textContent=new Date(r.created_at).toLocaleString();
   top.append(who,date);
   const meta=document.createElement("small");meta.textContent=r.service+" · "+r.email+(r.phone?" · "+r.phone:"");
   const sel=document.createElement("select");sel.setAttribute("aria-label","Update status for "+r.name);
   ["new","reviewing","contacted","closed","spam"].forEach(st=>{const o=document.createElement("option");o.value=st;o.textContent=st[0].toUpperCase()+st.slice(1);sel.append(o)});
   sel.value=r.status;
   sel.onchange=async()=>{const next=sel.value;sel.disabled=true;const {error}=await sb.from("adviser_consultation_requests").update({status:next}).eq("id",r.id);if(error){say($("article-message"),"Status update failed: "+error.message);sel.value=r.status}else{r.status=next;say($("article-message"),"Enquiry status updated.");await loadCrm()}sel.disabled=false};
   el.append(top,meta,sel);return el;
  };
  if(!rows.length){
   requests.textContent="No enquiries yet. New website requests will appear here.";
   if(recent)recent.textContent="No new enquiries. Your next client request will appear here.";
  }else{
   rows.forEach(r=>requests.append(makeRequest(r)));
   if(recent)rows.slice(0,4).forEach(r=>recent.append(makeRequest(r)));
  }
 }
 if(ct.error){contacts.textContent="Unable to load contacts: "+ct.error.message}
 else{
  const people=ct.data||[];
  people.forEach(c=>{
   const el=document.createElement("article");el.className="crm-item contact-item";
   const title=document.createElement("strong");title.textContent=c.full_name;
   const detail=document.createElement("small");detail.textContent=[c.email,c.phone,c.contact_type].filter(Boolean).join(" · ");
   el.append(title,detail);contacts.append(el);
  });
  if(!people.length)contacts.textContent="No CRM contacts yet. New website enquiries will be added here.";
 }
}
function money(v,c){if(v===null||v===undefined)return "Not recorded";try{return new Intl.NumberFormat("en",{style:"currency",currency:c==="Other"?"USD":c,maximumFractionDigits:0}).format(Number(v))+(c==="Other"?" (Other currency)":"")}catch(_){return String(v)+" "+c}}
function renderBreakdown(target,items,empty){target.replaceChildren();if(!items.length){const p=document.createElement("p");p.className="insight-empty";p.textContent=empty;target.append(p);return}const max=Math.max(1,...items.map(x=>x.value));items.forEach(x=>{const row=document.createElement("div");row.className="insight-line";const label=document.createElement("span");label.textContent=x.label;const value=document.createElement("b");value.textContent=String(x.value);const track=document.createElement("div");track.className="insight-track";const fill=document.createElement("i");fill.style.width=(x.value/max*100)+"%";track.append(fill);row.append(label,value,track);target.append(row)})}
async function loadInsights(){
 if(!admin)return;
 const kpis=$("insight-kpis"),overviewKpis=$("overview-insight-kpis"),monthly=$("insight-monthly"),services=$("insight-services"),pipeline=$("insight-pipeline"),recurring=$("insight-recurring");
 if(!kpis||!monthly)return;
 kpis.replaceChildren();if(overviewKpis){overviewKpis.replaceChildren();say(overviewKpis,"Loading activity…")}say(kpis,"Loading verified activity…");
 const canFinance=["owner","admin","finance"].includes(role);
 const canManageRetainers=["owner","admin"].includes(role);
 const [rq,ct,rt,fin]=await Promise.all([
  sb.from("adviser_consultation_requests").select("created_at,service,status,country").eq("organization_id",ORG).order("created_at",{ascending:true}).limit(2000),
  sb.from("contacts").select("id,contact_type").eq("organization_id",ORG).limit(2000),
  canManageRetainers?sb.from("legal_retainer_agreements").select("plan_type,status,fee_amount,currency,start_date,end_date").eq("organization_id",ORG).limit(1000):Promise.resolve({data:[],error:null}),
  canFinance?sb.from("finance_entries").select("amount,currency,entry_type,status").eq("organization_id",ORG).eq("entry_type","income").eq("status","confirmed").limit(2000):Promise.resolve({data:[],error:null})
 ]);
 const requests=rq.error?[]:(rq.data||[]),contacts=ct.error?[]:(ct.data||[]),retainers=rt.error?[]:(rt.data||[]),income=fin.error?[]:(fin.data||[]);
 const investor=requests.filter(x=>/foreign investment|market entry|joint venture|investor|local partner/i.test(x.service||""));
 const retainerRequests=requests.filter(x=>/monthly legal representation|annual legal representation/i.test(x.service||""));
 const active=retainers.filter(x=>x.status==="active");
 const activeCurrencies={};active.forEach(x=>{if(x.fee_amount!==null){const annual=Number(x.fee_amount)*(x.plan_type==="monthly"?12:1);activeCurrencies[x.currency]=(activeCurrencies[x.currency]||0)+annual}});
 const confirmedIncome={};income.forEach(x=>{confirmedIncome[x.currency]=(confirmedIncome[x.currency]||0)+Number(x.amount||0)});
 const cards=[
  ["Website enquiries",requests.length,"Submitted service requests"],
  ["Investor interest",investor.length,"Market-entry / investment enquiries"],
  ["Retainer interest",retainerRequests.length,"Monthly and annual service requests"],
  ["Active retainers",active.length,"Recorded active agreements"]
 ];
 cards.forEach(([label,value,note])=>{const make=()=>{const el=document.createElement("div");el.className="insight-kpi";const l=document.createElement("small");l.textContent=label;const v=document.createElement("strong");v.textContent=String(value);const n=document.createElement("em");n.textContent=note;el.append(l,v,n);return el};kpis.append(make());if(overviewKpis)overviewKpis.append(make())});
 if(rq.error||ct.error){const warn=document.createElement("p");warn.className="insight-footnote";warn.textContent="Some data sources could not be read. Figures above include only sources that loaded successfully.";kpis.append(warn)}
 const now=new Date(),months=[];for(let i=5;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push({key:d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"),label:d.toLocaleDateString("en",{month:"short"}),value:0})}
 requests.forEach(r=>{const d=new Date(r.created_at),m=months.find(x=>x.key===d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"));if(m)m.value++});
 monthly.replaceChildren();const max=Math.max(1,...months.map(x=>x.value));months.forEach(m=>{const col=document.createElement("div");col.className="insight-bar";const count=document.createElement("b");count.textContent=String(m.value);const bar=document.createElement("i");bar.style.height=Math.max(3,m.value/max*88)+"%";const label=document.createElement("small");label.textContent=m.label;col.append(count,bar,label);monthly.append(col)});
 const serviceCounts={};requests.forEach(r=>{const key=r.service||"Other";serviceCounts[key]=(serviceCounts[key]||0)+1});
 renderBreakdown(services,Object.entries(serviceCounts).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([label,value])=>({label,value})),"No enquiries have been recorded yet.");
 const stages=["new","reviewing","contacted","closed"].map(stage=>({label:stage==="new"?"New enquiries":stage==="reviewing"?"Under review":stage==="contacted"?"Contacted":"Closed",value:investor.filter(x=>x.status===stage).length}));
 renderBreakdown(pipeline,stages,"No investor or market-entry enquiries have been recorded yet.");
 const recurringItems=[];
 Object.entries(activeCurrencies).forEach(([currency,value])=>recurringItems.push({label:"Annualised run-rate · "+currency,value:Math.round(value).toLocaleString("en")}));
 Object.entries(confirmedIncome).forEach(([currency,value])=>recurringItems.push({label:"Confirmed income · "+currency,value:Math.round(value).toLocaleString("en")}));
 if(!canManageRetainers)renderBreakdown(recurring,[],"Retainer and fee data is restricted to owners and administrators.");
 else renderBreakdown(recurring,recurringItems,"No active retainer fees or confirmed income have been recorded.");
}
async function loadRetainers(){
 if(!admin||!["owner","admin"].includes(role))return;
 const box=$("retainer-list");if(!box)return;box.replaceChildren();
 const {data,error}=await sb.from("legal_retainer_agreements").select("id,client_name,client_email,plan_type,status,fee_amount,currency,start_date,end_date,scope_notes").eq("organization_id",ORG).order("created_at",{ascending:false}).limit(200);
 if(error){box.textContent="Unable to load retainer records: "+error.message;return}
 if(!data?.length){box.textContent="No retainer agreements recorded yet. Add a client only after the engagement terms are agreed.";return}
 data.forEach(r=>{const el=document.createElement("article");el.className="crm-item";const top=document.createElement("div");top.className="crm-item-top";const title=document.createElement("strong");title.textContent=r.client_name+" · "+(r.plan_type==="monthly"?"Monthly Counsel":"Annual Counsel");const status=document.createElement("small");status.textContent=r.status.toUpperCase();top.append(title,status);const detail=document.createElement("small");detail.textContent=[r.client_email,r.fee_amount===null?"Fee not recorded":money(r.fee_amount,r.currency),r.start_date||"No start date",r.end_date?"Review/end "+r.end_date:""].filter(Boolean).join(" · ");const notes=document.createElement("p");notes.textContent=r.scope_notes||"No scope notes recorded.";const select=document.createElement("select");select.setAttribute("aria-label","Update retainer status for "+r.client_name);["prospect","proposed","active","paused","ended"].forEach(s=>{const o=document.createElement("option");o.value=s;o.textContent=s[0].toUpperCase()+s.slice(1);select.append(o)});select.value=r.status;select.onchange=async()=>{select.disabled=true;const {error}=await sb.from("legal_retainer_agreements").update({status:select.value,updated_at:new Date().toISOString()}).eq("id",r.id);if(error){say($("retainer-message"),"Status update failed: "+error.message);select.value=r.status}else{r.status=select.value;say($("retainer-message"),"Retainer status updated.");await loadInsights();await loadRetainers()}select.disabled=false};el.append(top,detail,notes,select);box.append(el)});
}
function setAdminTab(tab){
 if(tab==="retainers"&&!["owner","admin"].includes(role))return;
 document.querySelectorAll("[data-admin-panel]").forEach(panel=>{panel.hidden=panel.dataset.adminPanel!==tab});
 document.querySelectorAll("[data-admin-tab]").forEach(button=>{
  const active=button.dataset.adminTab===tab;
  if(button.getAttribute("role")==="tab"){button.classList.toggle("active",active);button.setAttribute("aria-selected",String(active))}
 });
 if(tab==="insights")loadInsights();
 if(tab==="retainers")loadRetainers();
}
async function loadAdmin(){if(!admin)return;const {data,error}=await sb.from("advisor_lounge_posts").select("id,title,status").order("created_at",{ascending:false}).limit(30),box=$("admin-articles");box.replaceChildren();if(error){box.textContent="Unable to load editorial drafts.";return}(data||[]).forEach(a=>{const row=document.createElement("div");row.className="admin-row";const label=document.createElement("span");label.textContent=a.title+" · "+a.status;row.append(label);if(a.status==="draft"){const b=document.createElement("button");b.textContent="Publish";b.onclick=async()=>{b.disabled=true;const {error}=await sb.from("advisor_lounge_posts").update({status:"published",published_at:new Date().toISOString()}).eq("id",a.id);if(error){say($("article-message"),error.message)}else{say($("article-message"),"Article published.");await loadArticles();await loadAdmin();await loadCrm();await loadInsights()}};row.append(b)}box.append(row)})}
async function session(u){user=u||null;role="";if(!user){admin=false;$("account-open").textContent="Sign in";$("lounge-admin").hidden=true;return}const {data}=await sb.from("organization_members").select("role,is_active").eq("organization_id",ORG).eq("user_id",user.id).eq("is_active",true).maybeSingle();role=data?.role||"";admin=!!data&&["owner","admin","staff"].includes(role);$("admin-shortcut").hidden=!admin;const retainerTab=document.querySelector('[data-admin-tab="retainers"]');if(retainerTab)retainerTab.hidden=!["owner","admin"].includes(role);$("account-open").textContent="My account";$("account-greeting").textContent="Signed in as "+user.email;$("account-details").textContent=admin?"Founder workspace access is active. View investor enquiries, practice growth and legal retainer records.":"Your client account is active. A login does not itself create a lawyer-client relationship.";$("lounge-admin").hidden=!admin;if(admin){setAdminTab("overview");await loadAdmin();await loadCrm();await loadInsights()}await loadClientRequests()}
async function init(){try{const picked=sessionStorage.getItem("advisor-service");const serviceForm=$("service-request-form");if(picked&&serviceForm){const serviceSelect=serviceForm.elements.service;const option=[...serviceSelect.options].find(o=>o.value===picked||o.textContent===picked);if(option)serviceSelect.value=option.value;sessionStorage.removeItem("advisor-service")}}catch(_){}if(!window.supabase?.createClient){say($("lounge-status"),"Account service unavailable. Refresh and try again.");return}sb=window.supabase.createClient(URL,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});await loadArticles();const {data}=await sb.auth.getSession();await session(data.session?.user);sb.auth.onAuthStateChange((_e,s)=>setTimeout(()=>session(s?.user),0))}
$("account-open").onclick=()=>user?account.showModal():openAuth("signin");$("auth-close").onclick=()=>auth.close();$("account-close").onclick=()=>account.close();$("article-close").onclick=()=>$("article-dialog").close();document.querySelectorAll("[data-auth-mode]").forEach(b=>b.onclick=()=>setMode(b.dataset.authMode));
$("admin-shortcut").onclick=()=>{account.close();location.hash="#legal-lounge";setAdminTab("overview");setTimeout(()=>document.getElementById("lounge-admin")?.scrollIntoView({behavior:"smooth",block:"start"}),100)};
document.querySelectorAll("[data-admin-tab]").forEach(button=>button.addEventListener("click",()=>setAdminTab(button.dataset.adminTab)));
$("signout-button").onclick=async()=>{const {error}=await sb.auth.signOut();if(error)say($("account-details"),error.message);else account.close()};
form.onsubmit=async e=>{e.preventDefault();const d=new FormData(form),email=String(d.get("email")).trim().toLowerCase(),password=String(d.get("password"));$("auth-submit").disabled=true;say(msg,mode==="signup"?"Creating account…":"Signing in…");try{if(mode==="signup"){const full=String(d.get("full_name")).trim();if(full.length<2)throw Error("Enter your full name.");const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:full},emailRedirectTo:location.origin}});if(error)throw error;if(data.session){say(msg,"Account created. You are signed in.");form.reset();setTimeout(()=>auth.close(),700)}else say(msg,"Registration received. Check your email to confirm the account, then sign in.")}else{const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;say(msg,"Signed in.");form.reset();setTimeout(()=>auth.close(),500)}}catch(err){say(msg,err.message||"Unable to complete request.")}finally{$("auth-submit").disabled=false}};
$("forgot-password").onclick=async()=>{const email=String(form.elements.email.value||"").trim().toLowerCase();if(!email){say(msg,"Enter your email address first.");return}const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin});say(msg,error?error.message:"If the address is registered, a password-reset email will be sent.")};
$("article-form").onsubmit=async e=>{e.preventDefault();if(!user||!admin){say($("article-message"),"Administrator access required.");return}const d=new FormData(e.target),status=e.submitter?.value==="draft"?"draft":"published",title=String(d.get("title")).trim(),payload={organization_id:ORG,slug:slug(title)+"-"+Date.now().toString(36),title,excerpt:String(d.get("excerpt")||""),body:String(d.get("body")||""),category:String(d.get("category")),language:String(d.get("language")),status,author_id:user.id,published_at:status==="published"?new Date().toISOString():null};e.submitter.disabled=true;say($("article-message"),status==="published"?"Publishing…":"Saving draft…");const {error}=await sb.from("advisor_lounge_posts").insert(payload);if(error)say($("article-message"),error.message);else{e.target.reset();say($("article-message"),status==="published"?"Published to the Legal Lounge.":"Draft saved.");await loadArticles();await loadAdmin()}e.submitter.disabled=false};
$("retainer-form").onsubmit=async e=>{e.preventDefault();if(!user||!["owner","admin"].includes(role)){say($("retainer-message"),"Owner or administrator access required.");return}const d=new FormData(e.target),fee=String(d.get("fee_amount")||"").trim(),payload={organization_id:ORG,client_name:String(d.get("client_name")).trim(),client_email:String(d.get("client_email")||"").trim()||null,plan_type:String(d.get("plan_type")),status:String(d.get("status")),fee_amount:fee===""?null:Number(fee),currency:String(d.get("currency")),start_date:String(d.get("start_date")||"")||null,end_date:String(d.get("end_date")||"")||null,scope_notes:String(d.get("scope_notes")||"").trim()||null,created_by:user.id};const b=$("retainer-save");b.disabled=true;say($("retainer-message"),"Saving private retainer record…");const {error}=await sb.from("legal_retainer_agreements").insert(payload);if(error)say($("retainer-message"),"Could not save: "+error.message);else{e.target.reset();say($("retainer-message"),"Retainer record saved.");await loadRetainers();await loadInsights()}b.disabled=false};
$("service-request-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f),btn=$("service-request-submit"),msg=$("service-request-message");btn.disabled=true;say(msg,"Submitting your enquiry securely…");try{const payload=Object.fromEntries(["name","email","phone","country","service","brief","preferred_time","website"].map(k=>[k,String(d.get(k)||"").trim()]));payload.consent=d.get("consent")==="on";const {data,error}=await sb.functions.invoke("adviser-consultation-intake",{body:payload});if(error)throw error;if(!data?.success)throw Error(data?.error||"Unable to submit your request.");say(msg,"Thank you. Your request reference is "+data.reference+". We will review your enquiry.");f.reset();if(user){f.elements.name.value=user.user_metadata?.full_name||"";f.elements.email.value=user.email||"";await loadClientRequests()} }catch(err){say(msg,err.message||"Your request could not be submitted. Please try again.")}finally{btn.disabled=false}};
init();
})();