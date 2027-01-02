/* Shared HSKRC live analytics display. Values are estimates from Cloudflare RUM. */
(function(){
  "use strict";
  const endpoint="https://uwuklryzxexpofcxrbnm.supabase.co/functions/v1/cloudflare-stats";
  const visits=document.getElementById("hskrcLiveVisits")||document.getElementById("impactAllTimeVisits");
  const views=document.getElementById("hskrcLivePageViews")||document.getElementById("impactAllTimePageViews");
  const status=document.getElementById("hskrcLiveStatus")||document.getElementById("impactTrafficStatus");
  if(!visits||!views||!status) return;
  // Previously published legacy counter; keep the recorded historical display floor separate from measured data.
  const historicalPageViewMinimum=4994;
  let data=null, requestFailed=false, pending=false;
  const getLang=()=>document.documentElement.lang.toLowerCase().startsWith("fa")?"fa":"en";
  function numeric(v){return (typeof v==="number"||(typeof v==="string"&&v.trim()!==""))&&Number.isSafeInteger(Number(v))&&Number(v)>=0;}
  function validDate(v){return typeof v==="string"&&Number.isFinite(Date.parse(v));}
  function validPayload(v){return v&&numeric(v.visits)&&numeric(v.pageViews)&&validDate(v.analyticsStartDate)&&validDate(v.updatedAt);}
  function renderGrowthGoal(fa,locale,number){
    const panel=document.querySelector("[data-hskrc-growth-target]");
    if(!panel)return;
    const target=Number(panel.dataset.hskrcGrowthTarget);
    const goal=panel.querySelector("#hskrcGrowthTargetNumber"), bar=panel.querySelector("#hskrcGrowthProgress"), note=panel.querySelector("#hskrcGrowthProgressText");
    if(!goal||!bar||!note||!Number.isSafeInteger(target)||target<=0)return;
    goal.textContent=number.format(target);
    bar.setAttribute("aria-label",fa?"پیشرفت به سوی هدف بازدید صفحات":"Progress toward the page-view growth target");
    if(!data){bar.removeAttribute("value");note.textContent=fa?"در انتظار آمار اندازه‌گیری‌شدهٔ Cloudflare…":"Awaiting measured Cloudflare statistics…";return;}
    const measured=Number(data.pageViews), ratio=measured/target;
    bar.value=Math.min(target,measured);
    const percentage=new Intl.NumberFormat(locale,{style:"percent",maximumFractionDigits:1}).format(ratio);
    note.textContent=fa?number.format(measured)+" بازدید اندازه‌گیری‌شدهٔ Cloudflare · "+percentage+" از هدف":number.format(measured)+" measured Cloudflare page views · "+percentage+" of target";
    if(requestFailed||data.stale===true||Date.now()-Date.parse(data.updatedAt)>15*60*1000)note.textContent+=fa?" (آخرین آمار موجود)":" (last available figures)";
  }
  function render(){
    const fa=getLang()==="fa";
    const locale=fa?"fa-AF":"en-AU";
    const number=new Intl.NumberFormat(locale,{maximumFractionDigits:0});
    renderGrowthGoal(fa,locale,number);
    if(!data){
      visits.textContent="—";
      views.textContent=number.format(historicalPageViewMinimum);
      status.textContent=requestFailed?(fa?"آمار فعلاً در دسترس نیست.":"Statistics temporarily unavailable."):(fa?"در حال دریافت آمار Cloudflare…":"Loading Cloudflare statistics…");
      return;
    }
    visits.textContent=number.format(Number(data.visits));
    views.textContent=number.format(Math.max(historicalPageViewMinimum,Number(data.pageViews)));
    const start=new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeZone:"UTC",calendar:"gregory"}).format(new Date(data.analyticsStartDate+"T00:00:00Z"));
    const updated=new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeStyle:"short",timeZone:"Australia/Melbourne",calendar:"gregory"}).format(new Date(data.updatedAt));
    const stale=requestFailed||data.stale===true||Date.now()-Date.parse(data.updatedAt)>15*60*1000;
    status.textContent=fa?
      "دورهٔ ثبت: از "+start+" · آخرین ثبت: "+updated+" (ملبورن) · Cloudflare Web Analytics؛ آمار تقریبی و نه افراد یکتا.":
      "Monitoring since "+start+" · Last recorded: "+updated+" (Melbourne) · Cloudflare Web Analytics; estimates, not unique people.";
    status.textContent+=fa?" · بازدید صفحات طبق اندازه‌گیری فعلی Cloudflare: "+number.format(Number(data.pageViews))+"؛ حداقل تاریخی شمارنده: "+number.format(historicalPageViewMinimum)+".":" · Currently measured Cloudflare page views: "+number.format(Number(data.pageViews))+"; historical counter minimum: "+number.format(historicalPageViewMinimum)+".";
    if(stale) status.textContent+=fa?" · به‌روزرسانی متوقف؛ آخرین آمار موجود.":" · Refresh delayed; showing last available figures.";
    status.classList.toggle("ok",!stale);
  }
  async function refresh(){
    if(pending||document.hidden)return;
    pending=true;
    try{
      const response=await fetch(endpoint,{method:"GET",cache:"no-store",headers:{"Accept":"application/json"}});
      if(!response.ok)throw new Error("Unavailable");
      const result=await response.json();
      if(!validPayload(result))throw new Error("Invalid analytics");
      data=result;requestFailed=false;
    }catch(_){requestFailed=true;}
    finally{pending=false;render();}
  }
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
  render();refresh();setInterval(refresh,60000);
})();
