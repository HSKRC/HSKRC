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

const bucket="hskrc-private-intake";
const attachCols="submission_id,owner_id,original_name,mime_type,byte_size,object_path,scan_status";
const mimeList=["application/pdf","image/jpeg","image/png","audio/mpeg","audio/wav"];
const uuidOk=v=>/^[a-f0-9-]{36}$/i.test(v);
function optionList(select,items){select.replaceChildren();for(const [val,name] of items){let o=el("option",name);o.value=val;select.append(o)}}
function panelMessage(id,e,f){const x=$(id);if(x)x.textContent=tr(e,f)}
function formBusy(form,fn,message){form.addEventListener("submit",async e=>{e.preventDefault();const b=form.querySelector('button[type=submit]');b.disabled=true;try{await fn(new FormData(form))}catch(e){panelMessage(message,"The action could not be completed. Check access and try again.","عملیات انجام نشد؛ دسترسی را بررسی و دوباره تلاش کنید.")}finally{b.disabled=false}})}
async function downloadPrivate(db,f){
 const blob=checked(await db.storage.from(bucket).download(f.object_path));
 const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download=f.original_name.replace(/[\\/]/g,"_");a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function headerValid(file){
 const b=new Uint8Array(await file.slice(0,12).arrayBuffer());const s=String.fromCharCode(...b);
 if(file.type==="application/pdf")return s.startsWith("%PDF-");
 if(file.type==="image/jpeg")return b[0]===255&&b[1]===216&&b[2]===255;
 if(file.type==="image/png")return b[0]===137&&s.slice(1,4)==="PNG";
 if(file.type==="audio/wav")return s.startsWith("RIFF")&&s.slice(8,12)==="WAVE";
 if(file.type==="audio/mpeg")return s.startsWith("ID3")||(b[0]===255&&(b[1]&224)===224);
 return false;
}
function attachmentCard(db,f,admin=false){
 const c=el("article",undefined,"v2-card");c.append(el("h3",f.original_name),el("p",Math.ceil(f.byte_size/1024)+" KB · "+f.scan_status),el("small",f.submission_id));
 const b=localized("button","Download private file","دریافت فایل خصوصی","v2-link");b.type="button";b.addEventListener("click",async()=>{if(f.scan_status!=="cleared"&&!confirm(tr("This file has not passed manual inspection. Download only for safe scanning, not for opening or publication.","این فایل بررسی دستی نشده است. فقط برای اسکن امن دریافت کنید، نه برای بازکردن یا نشر.")))return;b.disabled=true;try{await downloadPrivate(db,f)}catch(e){alert(tr("Attachment unavailable.","پیوست در دسترس نیست."))}finally{b.disabled=false}});c.append(b);return c;
}
async function privateIntake(db,user){
 const section=$("#private-intake");if(!section)return;section.hidden=false;const form=$("#private-upload-form"),select=$("#private-upload-submission"),out=$("#private-own-files");let current=[];
 async function refresh(){const submissions=checked(await db.from("hskrc_workspace_submissions").select("id,title,status").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(100));current=checked(await db.from("hskrc_workspace_attachments").select(attachCols).eq("owner_id",user.id));
 optionList(select,submissions.filter(s=>["received","needs_revision"].includes(s.status)&&!current.some(f=>f.submission_id===s.id&&f.scan_status!=="pending")).map(s=>[s.id,s.title+" · "+statusText(s.status)]));
 out.replaceChildren();for(const f of current)out.append(attachmentCard(db,f));if(!submissions.length)out.append(localized("p","Submit a research contribution first.","ابتدا پیشنهاد پژوهشی ثبت کنید."));}
 $("#private-intake-refresh").addEventListener("click",()=>refresh().catch(err));
 formBusy(form,async fd=>{const sid=fd.get("submission"),file=fd.get("file");if(!uuidOk(sid)||!(file instanceof File)||file.name.length>200||file.size<1||file.size>10485760||!mimeList.includes(file.type)||!await headerValid(file)){panelMessage("#private-intake-status","Use a valid supported file of no more than 10 MB.","یک فایل معتبر از انواع مجاز تا ۱۰ مگابایت انتخاب کنید.");return}
 let row=current.find(f=>f.submission_id===sid);if(row&&(row.original_name!==file.name||row.mime_type!==file.type||row.byte_size!==file.size)){panelMessage("#private-intake-status","An attachment is already registered. Retry the same file or contact an administrator.","پیوستی قبلاً ثبت شده است. همان فایل را دوباره تلاش کنید یا با مدیر تماس بگیرید.");return}
 if(!row){row=checked(await db.from("hskrc_workspace_attachments").insert({submission_id:sid,original_name:file.name.slice(0,200),mime_type:file.type,byte_size:file.size}).select(attachCols).single());current.push(row)}
 checked(await db.storage.from(bucket).upload(row.object_path,file,{contentType:file.type,upsert:false}));form.reset();await refresh();panelMessage("#private-intake-status","File uploaded privately; pending manual inspection.","فایل به‌صورت خصوصی بارگذاری شد؛ منتظر بررسی دستی.")},"#private-intake-status");await refresh();
}
async function reviewerManagement(db,user,isAdmin){
 const admin=$("#reviewer-administration"),reviewer=$("#assigned-reviewer-panel");if(!admin||!reviewer)return;
 const membership=checked(await db.from("hskrc_workspace_roles").select("role,active").eq("user_id",user.id).maybeSingle());
 if(membership?.active){
 reviewer.hidden=false;const out=$("#assigned-reviewer-list");const assigns=checked(await db.from("hskrc_workspace_assignments").select("submission_id").eq("reviewer_id",user.id).eq("active",true));
 const ids=assigns.map(x=>x.submission_id);if(!ids.length)out.append(localized("p","No assigned reviews.","داوری اختصاص‌یافته وجود ندارد."));
 else{const [ss,rr,ff]=await Promise.all([db.from("hskrc_workspace_submissions").select("id,title,description,source_reference,rights").in("id",ids),db.from("hskrc_workspace_peer_reviews").select("submission_id,outcome,comments").eq("reviewer_id",user.id),db.from("hskrc_workspace_attachments").select(attachCols).in("submission_id",ids)]);const rows=checked(ss),reviews=checked(rr),files=checked(ff);
 for(const s of rows){const c=el("article",undefined,"v2-card");c.append(el("h3",s.title),el("p",s.description),el("p",s.source_reference),el("p",s.rights));const f=files.find(x=>x.submission_id===s.id&&x.scan_status==="cleared");if(f)c.append(attachmentCard(db,f));const old=reviews.find(x=>x.submission_id===s.id);if(old){c.append(el("p",old.outcome+" · "+old.comments));out.append(c);continue}
 const form=el("form",undefined,"v2-form"),outcome=el("select"),comments=el("textarea"),conflict=el("textarea");outcome.name="outcome";optionList(outcome,[["recommend",tr("Recommend","پیشنهاد تأیید")],["revise",tr("Request revision","درخواست اصلاح")],["decline",tr("Decline","پیشنهاد رد")]]);comments.name="comments";comments.required=true;comments.maxLength=8000;comments.minLength=10;comments.placeholder=tr("Scholarly review (minimum 10 characters)","داوری علمی (حداقل ۱۰ حرف)");conflict.name="conflict_declaration";conflict.required=true;conflict.maxLength=2000;conflict.placeholder=tr("Conflict of interest declaration (or none)","اظهار تعارض منافع (یا ندارد)");const b=localized("button","Submit independent review","ثبت داوری مستقل","v2-link");b.type="submit";form.append(outcome,comments,conflict,b);c.append(form);out.append(c);formBusy(form,async fd=>{checked(await db.from("hskrc_workspace_peer_reviews").insert({submission_id:s.id,outcome:fd.get("outcome"),comments:fd.get("comments").trim(),conflict_declaration:fd.get("conflict_declaration").trim()}));form.replaceChildren(localized("p","Review recorded; final decision belongs to HSKRC administration.","داوری ثبت شد؛ تصمیم نهایی با مدیریت HSKRC است."))},"#assigned-reviewer-status")}
 }}
 if(!isAdmin)return;admin.hidden=false;let roles=[],submissions=[],assignments=[],profiles=[];
 const refresh=async()=>{
 const res=await Promise.all([db.from("profiles").select("id,first_name,last_name").order("first_name").limit(250),db.from("hskrc_workspace_roles").select("user_id,role,active").limit(250),db.from("hskrc_workspace_submissions").select("id,title,owner_id").order("created_at",{ascending:false}).limit(100),db.from("hskrc_workspace_assignments").select("submission_id,reviewer_id,active").limit(500),db.from("hskrc_workspace_peer_reviews").select("submission_id,reviewer_id,outcome,comments,conflict_declaration").limit(250),db.from("hskrc_workspace_attachments").select(attachCols).limit(100)]);
 profiles=checked(res[0]);roles=checked(res[1]);submissions=checked(res[2]);assignments=checked(res[3]);const reviews=checked(res[4]),files=checked(res[5]);const name=id=>{let p=profiles.find(x=>x.id===id);return p?([p.first_name,p.last_name].filter(Boolean).join(" ")||id):id};const title=id=>submissions.find(s=>s.id===id)?.title||id;
 optionList($("#workspace-role-users"),profiles.map(p=>[p.id,name(p.id)]));optionList($("#workspace-assign-reviewers"),roles.filter(r=>r.active).map(r=>[r.user_id,name(r.user_id)+" · "+r.role]));optionList($("#workspace-assign-submissions"),submissions.map(s=>[s.id,s.title]));
 const list=$("#workspace-role-list");list.replaceChildren();for(const r of roles){const c=el("article",undefined,"v2-card");c.append(el("h3",name(r.user_id)),el("p",r.role+" · "+(r.active?tr("Active","فعال"):tr("Inactive","غیرفعال"))));const b=localized("button",r.active?"Revoke workspace access":"Reactivate",r.active?"لغو دسترسی محیط کاری":"فعال‌سازی مجدد","v2-link");b.type="button";b.addEventListener("click",async()=>{b.disabled=true;try{checked(await db.from("hskrc_workspace_roles").update({active:!r.active}).eq("user_id",r.user_id).select("user_id"));await refresh()}catch(e){err()}finally{b.disabled=false}});c.append(b);list.append(c)}
 const al=$("#workspace-assignment-list");al.replaceChildren();for(const a of assignments){const c=el("article",undefined,"v2-card");c.append(el("h3",title(a.submission_id)),el("p",name(a.reviewer_id)+" · "+(a.active?tr("Active","فعال"):tr("Inactive","غیرفعال"))));if(a.active){const b=localized("button","Revoke assignment","لغو تعیین داور","v2-link");b.type="button";b.addEventListener("click",async()=>{try{checked(await db.from("hskrc_workspace_assignments").update({active:false}).eq("submission_id",a.submission_id).eq("reviewer_id",a.reviewer_id).select("submission_id"));await refresh()}catch(e){err()}});c.append(b)}al.append(c)}
 const pl=$("#workspace-peer-review-list");pl.replaceChildren();for(const r of reviews){const c=el("article",undefined,"v2-card");c.append(el("h3",title(r.submission_id)),el("p",name(r.reviewer_id)+" · "+r.outcome),el("p",r.comments),el("p",r.conflict_declaration));pl.append(c)}
 const fl=$("#workspace-admin-attachments");fl.replaceChildren();for(const f of files){const c=attachmentCard(db,f,true);const b=localized("button","Confirm manually inspected and cleared","تأیید بررسی دستی و پاک بودن فایل","v2-link");b.type="button";b.addEventListener("click",async()=>{if(!confirm(tr("Confirm only if you have actually inspected this file with a trusted scanner.","تنها در صورتی تأیید کنید که فایل را واقعاً با ضدبدافزار معتبر بررسی کرده‌اید.")))return;try{const parts=f.object_path.split("/");const items=checked(await db.storage.from(bucket).list(parts.slice(0,-1).join("/")));if(!items.some(x=>x.name===parts.at(-1)))throw Error("File missing");checked(await db.from("hskrc_workspace_attachments").update({scan_status:"cleared"}).eq("submission_id",f.submission_id).select("submission_id"));await refresh()}catch(e){err()}});const r=localized("button","Mark rejected","رد فایل","v2-link");r.type="button";r.addEventListener("click",async()=>{try{checked(await db.from("hskrc_workspace_attachments").update({scan_status:"rejected"}).eq("submission_id",f.submission_id).select("submission_id"));await refresh()}catch(e){err()}});c.append(b,r);fl.append(c)}
 };
 formBusy($("#workspace-role-form"),async fd=>{const id=fd.get("user_id"),role=fd.get("role");if(!uuidOk(id))throw Error("No account");if(!confirm(tr("Grant this account limited workspace review access?","آیا دسترسی محدود داوری محیط کاری به این حساب داده شود؟")))return;const old=roles.find(r=>r.user_id===id);if(old)checked(await db.from("hskrc_workspace_roles").update({role,active:true}).eq("user_id",id).select("user_id"));else checked(await db.from("hskrc_workspace_roles").insert({user_id:id,role,active:true}));await refresh()},"#reviewer-admin-status");
 formBusy($("#workspace-assign-form"),async fd=>{const submission_id=fd.get("submission_id"),reviewer_id=fd.get("reviewer_id");if(!uuidOk(submission_id)||!uuidOk(reviewer_id))throw Error("Invalid assignment");if(assignments.some(a=>a.submission_id===submission_id&&a.reviewer_id===reviewer_id))checked(await db.from("hskrc_workspace_assignments").update({active:true}).eq("submission_id",submission_id).eq("reviewer_id",reviewer_id).select("submission_id"));else checked(await db.from("hskrc_workspace_assignments").insert({submission_id,reviewer_id}));await refresh();panelMessage("#reviewer-admin-status","Reviewer assigned.","داور تعیین شد.")},"#reviewer-admin-status");await refresh();
}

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
  privateIntake(db,user).catch(err);
  let parentID=null;
  const form=$("#workspace-submit"),out=$("#workspace-my-submissions");form.hidden=false;
  async function refresh(){const rows=checked(await db.from("hskrc_workspace_submissions").select("id,title,kind,description,rights,source_reference,revision_of,status,review_note,created_at").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(100));out.replaceChildren();for(const x of rows){const c=el("article",undefined,"v2-card");c.append(el("h3",x.title),el("p",statusText(x.status)),el("p",x.review_note||""),el("small",x.id));
 if(x.revision_of)c.append(el('p',tr('Revision of ','نسخه اصلاحی ')+x.revision_of))
 if(x.status==='needs_revision'&&!rows.some(r=>r.revision_of===x.id)){
 const b=localized('button','Prepare revision','آماده‌سازی نسخهٔ اصلاحی','v2-link');b.type='button'
 b.onclick=()=>{if(!confirm(tr('Replace the current form contents with this version?','محتوای فعلی فرم با این نسخه جایگزین شود؟')))return
 form.reset();parentID=x.id;for(const k of ['kind','title','description','rights','source_reference'])form.elements.namedItem(k).value=x[k]||''
 const info=el('p',tr('Revising: ','اصلاح اثر: ')+x.title);info.id='revision-info';const reset=localized('button','Cancel revision','لغو اصلاح');reset.type='button';reset.onclick=()=>form.reset();info.append(reset);form.prepend(info);form.scrollIntoView()
 };c.append(b)}
 out.append(c)}if(!rows.length)out.append(localized("p","No research contributions yet.","هنوز پیشنهادی ثبت نشده است."))}
  form.addEventListener('reset',()=>{parentID=null;document.getElementById('revision-info')?.remove()})
  formHandler(form,async fd=>{const v=Object.fromEntries(fd);if(v.description.trim().length<10){say("Please enter at least 10 characters.","حداقل ۱۰ حرف درج کنید.");return}const row=checked(await db.from("hskrc_workspace_submissions").insert({revision_of:parentID,kind:v.kind,title:v.title.trim(),description:v.description.trim(),source_reference:v.source_reference.trim(),rights:v.rights.trim(),review_consent:fd.has("review_consent"),publish_consent:fd.has("publish_consent")}).select("id").single());form.reset();await refresh();say("Submission recorded: "+row.id,"پیشنهاد ثبت شد: "+row.id)});await refresh();
 }
 if($("#workspace-administration")){
  const allowed=checked(await db.rpc("is_admin"));reviewerManagement(db,user,allowed).catch(err);if(!allowed){say("Administration is restricted to HSKRC managers. Assigned reviewers can use the separate review panel below.","مدیریت منحصر به مدیران مجاز است. داوران تعیین‌شده از پنل جداگانه زیر استفاده کنند.");return}
  $("#workspace-admin").hidden=false;
  const sub=$("#workspace-admin-submissions"),ex=$("#workspace-admin-exhibits"),form=$("#workspace-exhibit-form");
  const audit=$("#workspace-audit-events");let auditRows=[];
  async function loadAudit(){if(!audit)return; auditRows=checked(await db.from("hskrc_workspace_audit").select("id,actor_id,entity_type,entity_id,action,old_status,new_status,created_at").order("created_at",{ascending:false}).limit(100));audit.replaceChildren();if(!auditRows.length)audit.append(localized("p","No audited workspace activity yet.","هنوز فعالیتی در تاریخچه ثبت نشده است."));for(const row of auditRows){const card=el("article",undefined,"v2-card");card.append(el("h3",row.entity_type+" · "+row.action),el("p",(row.old_status||"—")+" → "+row.new_status),el("small",row.created_at+" · "+row.entity_id));audit.append(card)}}
  $("#workspace-audit-export")?.addEventListener("click",()=>{const a=el("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(auditRows,null,2)],{type:"application/json"}));a.download="hskrc-workspace-audit.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});

  async function loadAdmin(){
   const rows=checked(await db.from("hskrc_workspace_submissions").select("id,revision_of,title,kind,description,source_reference,rights,review_consent,publish_consent,status,review_note,created_at").order("created_at",{ascending:false}).limit(100));sub.replaceChildren();if(!rows.length)sub.append(localized("p","No submissions to review.","پیشنهادی برای بررسی موجود نیست."));
   for(const x of rows){const c=el("article",undefined,"v2-card");c.append(el("h3",x.title),el("p",x.description),el("p",x.source_reference),el("p",x.rights),localized("p",x.publish_consent?"Public publication consent provided":"Public publication consent not provided",x.publish_consent?"رضایت نشر عمومی ثبت شده است":"رضایت نشر عمومی ثبت نشده است"));const s=el("select");s.setAttribute("aria-label",tr("Review status","وضعیت بررسی"));for(const [v,labels] of Object.entries(allStatus).filter(([v])=>!["draft","published"].includes(v))){const o=localized("option",...labels);o.value=v;s.append(o)}s.value=x.status;const n=el("textarea");n.setAttribute("aria-label",tr("Review note","یادداشت بررسی"));n.maxLength=4000;n.value=x.review_note||"";const b=localized("button","Save review","ثبت بررسی","v2-link");b.type="button";b.addEventListener("click",async()=>{if(x.kind==='research'&&['approved','rejected','needs_revision'].includes(s.value)&&!n.value.trim()){n.focus();say('Add a decision note.','دلیل تصمیم را بنویسید.');return}
 b.disabled=true;try{const result=checked(await db.from("hskrc_workspace_submissions").update({status:s.value,review_note:n.value}).eq("id",x.id).select("id"));if(!result.length)throw Error("No row updated");await loadAudit();say("Review saved. Public publication is separate.","بررسی ثبت شد. نشر عمومی مرحله جداگانه است.")}catch(e){err()}finally{b.disabled=false}});if(x.revision_of)c.append(el("p",tr("Previous submission: ","نسخه قبلی: ")+x.revision_of))
 if(x.kind==="research")c.append(localized('p','For approval, check declarations and an independent recommendation. Record a reason for every decision. Publication needs separate permission.','برای تأیید، تضاد منافع و توصیهٔ داور مستقل را بررسی کنید. دلیل هر تصمیم را بنویسید. نشر به اجازهٔ جداگانه نیاز دارد.'))
 c.append(s,n,b);sub.append(c)}
   const items=checked(await db.from("hskrc_workspace_exhibits").select("id,title,title_fa,status,record_path").order("created_at",{ascending:false}).limit(100));ex.replaceChildren();for(const x of items){const c=el("article",undefined,"v2-card");c.append(localized("h3",x.title,x.title_fa||x.title),el("p",statusText(x.status)));const b=localized("button",x.status==="published"?"Return to draft":"Publish",x.status==="published"?"بازگشت به پیش‌نویس":"نشر","v2-link");b.type="button";b.addEventListener("click",async()=>{b.disabled=true;try{const next=x.status==="published"?"draft":"published";const result=checked(await db.from("hskrc_workspace_exhibits").update({status:next}).eq("id",x.id).select("id"));if(!result.length)throw Error("No row updated");await loadAdmin()}catch(e){err()}finally{b.disabled=false}});c.append(b);ex.append(c)}
   await loadAudit();
  }
  formHandler(form,async fd=>{const v=Object.fromEntries(fd);if(!pathOk(v.record_path))throw Error("Invalid path");checked(await db.from("hskrc_workspace_exhibits").insert({title:v.title.trim(),title_fa:v.title_fa.trim(),description:v.description.trim(),description_fa:v.description_fa.trim(),record_path:v.record_path,status:v.status}));form.reset();await loadAdmin();say("Exhibition saved.","نمایشگاه ثبت شد.")});await loadAdmin();
 }
}
start().catch(err);
})();