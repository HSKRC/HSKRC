(()=>{"use strict";
const $=s=>document.querySelector(s),tr=(e,f)=>document.documentElement.lang==="fa"?f:e;
const status=$('#workspace-status'),login=$('#workspace-login');
const say=(e,f)=>{if(status)status.textContent=tr(e,f)};
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const localized=(tag,e,f,cls)=>{let x=el(tag,tr(e,f),cls);x.dataset.en=e;x.dataset.fa=f;return x};
const link=(path,text)=>{const x=el("a",text,"v2-link");x.href=path;return x};
const pathOk=p=>typeof p==="string"&&/^[a-zA-Z0-9][a-zA-Z0-9_/-]*\.html(#[a-zA-Z0-9_-]+)?$/.test(p)&&!p.includes("..");
const allStatus={received:["Received","دریافت شد"],reviewing:["Under review","زیر بررسی"],needs_revision:["Needs revision","نیازمند اصلاح"],approved:["Approved for editorial consideration","تأیید برای ادامه روند علمی"],rejected:["Rejected","رد شد"],draft:["Draft","پیش‌نویس"],published:["Published","منتشر شد"]};
const statusText=s=>tr(...(allStatus[s]||[s,s]));
function checked(res){if(res.error)throw Error(res.error.code||"request_failed");return res.data}
function err(){say("The request was not completed. Please try again or contact HSKRC.","درخواست تکمیل نشد. دوباره تلاش کنید یا با HSKRC تماس بگیرید.")}
function formHandler(form,fn){form.addEventListener("submit",async e=>{e.preventDefault();const b=form.querySelector('button[type=submit]');b.disabled=true;try{await fn(new FormData(form));}catch(e){err()}finally{b.disabled=false}})}
async function start(){
 if(!window.supabase){err();return}
 const db=window.supabase.createClient("https://uwuklryzxexpofcxrbnm.supabase.co","sb_publishable_pC4zCrTiZLb0hW0oXqt0tg_i1vjIoW2");
 if($("#workspace-exhibits")){
   try{const list=checked(await db.from("hskrc_workspace_exhibits").select("id,title,title_fa,description,description_fa,record_path").eq("status","published").order("created_at",{ascending:false}).limit(100));const out=$("#workspace-exhibit-list");out.replaceChildren();if(!list.length)say("No additional exhibitions have been published.","هنوز نمایشگاه تکمیلی منتشر نشده است.");for(const x of list){if(!pathOk(x.record_path))continue;const c=el("article",undefined,"v2-card");c.append(localized("h3",x.title,x.title_fa||x.title),localized("p",x.description,x.description_fa||x.description),link(x.record_path,tr("Open collection","مشاهده مجموعه")));out.append(c)}}catch(e){err()}return;
 }
 const session=await db.auth.getSession();if(!session.data.session)return;
 const res=await db.auth.getUser();if(res.error||!res.data.user)return;
 const user=res.data.user;if(login)login.hidden=true;
 if($("#workspace-bookmarks")){
  const list=$("#account-bookmark-list"),cards=[...document.querySelectorAll("#v2-archive [data-save]")];let saved=new Set();
  const fetchSaved=async()=>{const data=checked(await db.from("hskrc_workspace_bookmarks").select("record_path").eq("user_id",user.id));saved=new Set(data.map(x=>x.record_path));};
  const draw=()=>{list.replaceChildren();for(const p of saved){if(!pathOk(p))continue;const c=cards.find(x=>x.dataset.save===p)?.closest("article");list.append(link(p,c?.querySelector('h3')?.textContent||p));}if(!saved.size)list.append(localized("p","No records saved in your account.","هیچ رکوردی در حساب شما ذخیره نشده است."));for(const b of document.querySelectorAll("[data-account-save]")){const has=saved.has(b.dataset.accountSave);b.dataset.en=has?"Remove from account":"Save to account";b.dataset.fa=has?"حذف از حساب":"ذخیره در حساب";b.textContent=tr(b.dataset.en,b.dataset.fa);b.setAttribute("aria-pressed",String(has));}};
  try{await fetchSaved();for(const b of cards){const p=b.dataset.save;if(!pathOk(p))continue;const x=localized("button","Save to account","ذخیره در حساب","v2-save");x.type="button";x.dataset.accountSave=p;b.parentElement.append(x);x.addEventListener("click",async()=>{x.disabled=true;try{if(saved.has(p))checked(await db.from("hskrc_workspace_bookmarks").delete().eq("user_id",user.id).eq("record_path",p));else checked(await db.from("hskrc_workspace_bookmarks").insert({user_id:user.id,record_path:p}));await fetchSaved();draw()}catch(e){err()}finally{x.disabled=false}})}draw();new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})}catch(e){err()}
 }
 if($("#workspace-contributions")){
  const form=$("#workspace-submit"),out=$("#workspace-my-submissions");form.hidden=false;
  async function refresh(){const rows=checked(await db.from("hskrc_workspace_submissions").select("id,title,status,review_note,created_at").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(100));out.replaceChildren();for(const x of rows){const c=el("article",undefined,"v2-card");c.append(el("h3",x.title),el("p",statusText(x.status)),el("p",x.review_note||""),el("small",x.id));out.append(c)}if(!rows.length)out.append(localized("p","No research contributions yet.","هنوز پیشنهادی ثبت نشده است."))}
  formHandler(form,async fd=>{const v=Object.fromEntries(fd);if(v.description.trim().length<10){say("Please enter at least 10 characters.","حداقل ۱۰ حرف درج کنید.");return}const row=checked(await db.from("hskrc_workspace_submissions").insert({kind:v.kind,title:v.title.trim(),description:v.description.trim(),source_reference:v.source_reference.trim(),rights:v.rights.trim(),review_consent:fd.has("review_consent"),publish_consent:fd.has("publish_consent")}).select("id").single());form.reset();await refresh();say("Submission recorded: "+row.id,"پیشنهاد ثبت شد: "+row.id)});await refresh();
 }
 if($("#workspace-administration")){
  const allowed=checked(await db.rpc("is_admin"));if(!allowed){say("Access is restricted to existing HSKRC administrators.","دسترسی منحصر به مدیران مجاز HSKRC است.");return}
  $("#workspace-admin").hidden=false;
  const sub=$("#workspace-admin-submissions"),ex=$("#workspace-admin-exhibits"),form=$("#workspace-exhibit-form");
  const audit=$("#workspace-audit-events");let auditRows=[];
  async function loadAudit(){if(!audit)return; auditRows=checked(await db.from("hskrc_workspace_audit").select("id,actor_id,entity_type,entity_id,action,old_status,new_status,created_at").order("created_at",{ascending:false}).limit(100));audit.replaceChildren();if(!auditRows.length)audit.append(localized("p","No audited workspace activity yet.","هنوز فعالیتی در تاریخچه ثبت نشده است."));for(const row of auditRows){const card=el("article",undefined,"v2-card");card.append(el("h3",row.entity_type+" · "+row.action),el("p",(row.old_status||"—")+" → "+row.new_status),el("small",row.created_at+" · "+row.entity_id));audit.append(card)}}
  $("#workspace-audit-export")?.addEventListener("click",()=>{const a=el("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(auditRows,null,2)],{type:"application/json"}));a.download="hskrc-workspace-audit.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});

  async function loadAdmin(){
   const rows=checked(await db.from("hskrc_workspace_submissions").select("id,title,kind,description,source_reference,rights,review_consent,publish_consent,status,review_note,created_at").order("created_at",{ascending:false}).limit(100));sub.replaceChildren();if(!rows.length)sub.append(localized("p","No submissions to review.","پیشنهادی برای بررسی موجود نیست."));
   for(const x of rows){const c=el("article",undefined,"v2-card");c.append(el("h3",x.title),el("p",x.description),el("p",x.source_reference),el("p",x.rights),localized("p",x.publish_consent?"Public publication consent provided":"Public publication consent not provided",x.publish_consent?"رضایت نشر عمومی ثبت شده است":"رضایت نشر عمومی ثبت نشده است"));const s=el("select");s.setAttribute("aria-label",tr("Review status","وضعیت بررسی"));for(const [v,labels] of Object.entries(allStatus).filter(([v])=>!["draft","published"].includes(v))){const o=localized("option",...labels);o.value=v;s.append(o)}s.value=x.status;const n=el("textarea");n.setAttribute("aria-label",tr("Review note","یادداشت بررسی"));n.maxLength=4000;n.value=x.review_note||"";const b=localized("button","Save review","ثبت بررسی","v2-link");b.type="button";b.addEventListener("click",async()=>{b.disabled=true;try{const result=checked(await db.from("hskrc_workspace_submissions").update({status:s.value,review_note:n.value}).eq("id",x.id).select("id"));if(!result.length)throw Error("No row updated");await loadAudit();say("Review saved. Public publication is separate.","بررسی ثبت شد. نشر عمومی مرحله جداگانه است.")}catch(e){err()}finally{b.disabled=false}});c.append(s,n,b);sub.append(c)}
   const items=checked(await db.from("hskrc_workspace_exhibits").select("id,title,title_fa,status,record_path").order("created_at",{ascending:false}).limit(100));ex.replaceChildren();for(const x of items){const c=el("article",undefined,"v2-card");c.append(localized("h3",x.title,x.title_fa||x.title),el("p",statusText(x.status)));const b=localized("button",x.status==="published"?"Return to draft":"Publish",x.status==="published"?"بازگشت به پیش‌نویس":"نشر","v2-link");b.type="button";b.addEventListener("click",async()=>{b.disabled=true;try{const next=x.status==="published"?"draft":"published";const result=checked(await db.from("hskrc_workspace_exhibits").update({status:next}).eq("id",x.id).select("id"));if(!result.length)throw Error("No row updated");await loadAdmin()}catch(e){err()}finally{b.disabled=false}});c.append(b);ex.append(c)}
   await loadAudit();
  }
  formHandler(form,async fd=>{const v=Object.fromEntries(fd);if(!pathOk(v.record_path))throw Error("Invalid path");checked(await db.from("hskrc_workspace_exhibits").insert({title:v.title.trim(),title_fa:v.title_fa.trim(),description:v.description.trim(),description_fa:v.description_fa.trim(),record_path:v.record_path,status:v.status}));form.reset();await loadAdmin();say("Exhibition saved.","نمایشگاه ثبت شد.")});await loadAdmin();
 }
}
start().catch(err);
})();