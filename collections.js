(()=>{
const db=window.supabase.createClient("https://uwuklryzxexpofcxrbnm.supabase.co","sb_publishable_pC4zCrTiZLb0hW0oXqt0tg_i1vjIoW2");
const $=id=>document.getElementById(id),L=(en,fa)=>document.documentElement.lang==='fa'?fa:en
function el(parent,tag,label,values={}){const n=document.createElement(tag);n.textContent=label||'';Object.assign(n,values);parent.append(n);return n}
const a=(p,t,href)=>el(p,'a',t,{href}),btn=(p,t,onclick)=>el(p,'button',t,{onclick,type:'button'})
const labels=()=>({audio:L('Audio','صدا'),video:L('Video','ویدیو'),image:L('Photography','تصاویر'),manuscript:L('Manuscripts','نسخه‌های خطی'),board:L('Academic board','هیئت علمی'),finance:L('Financial reports','گزارش‌های مالی'),doi:'DOI',orcid:'ORCID'})
let data=[],error=false,user=null,admin=false,sub=false
let selectedFormat=new URLSearchParams(location.search).get('format')||'',searchTerm='';
function card(p,r){const c=el(p,'article');el(c,'small',labels()[r.kind]);el(c,'h3',L(r.title,r.title_fa));el(c,'p',L(r.description,r.description_fa));if(/^https:\/\//i.test(r.url))a(c,L('Open source ↗','مشاهدهٔ منبع ↗'),r.url)
if(admin)btn(c,r.approved?L('Withdraw','توقف نشر'):L('Publish','نشر'),async e=>{if(!confirm(L('Confirm rights, consent and accuracy before changing publication.','پیش از تغییر وضعیت نشر، اجازه، حقوق و صحت معلومات را تأیید کنید.')))return;e.target.disabled=true
const result=await db.from('hskrc_public_register').update({approved:!r.approved}).eq('id',r.id).select('id').single()
if(result.error){alert(L('Update failed','تغییر ثبت نشد'));e.target.disabled=false}else location.reload()})}
function render(){
 for(const id of ['links','filters','board','finance','ids','monthly'])$(id).textContent=''
 const names=labels(),media=Object.keys(names).slice(0,4)
 for(const [path,title] of [['#media',L('Archive','آرشیف')],['#monthly',L('Monthly digest','خبرنامه')],['#board',names.board],['#finance',names.finance],['#ids','DOI / ORCID'],['management.html',L('Editorial workflow','مدیریت داوری')],['contribute.html',L('Submit','ارسال اثر')]])a($('links'),title,path)
 const input=el($('filters'),'input','',{type:'search',placeholder:L('Title or description','عنوان یا توضیح')});input.setAttribute('aria-label',input.placeholder)
 const kind=el($('filters'),'select');kind.setAttribute('aria-label',L('Format','نوع اثر'));el(kind,'option',L('All formats','همهٔ آثار'),{value:''});for(const k of media)el(kind,'option',names[k],{value:k})
 kind.value=media.includes(selectedFormat)?selectedFormat:'';input.value=searchTerm;
 const norm=x=>x.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/‌/g,' ')
 function draw(){const rows=data.filter(r=>r.approved&&media.includes(r.kind)&&(!kind.value||r.kind===kind.value)&&norm([r.title,r.title_fa,r.description,r.description_fa].join(' ')).includes(norm(input.value.trim())))
 $('items').textContent='';$('state').textContent=error?L('Could not load records. Please retry.','بارگذاری انجام نشد. دوباره تلاش کنید.'):L('Records · ','تعداد آثار · ')+rows.length
 if(!error&&!rows.length)el($('items'),'p',L('No matching approved records are listed. You may contribute a source for review.','اثر تأییدشده مطابق این فیلتر درج نشده است؛ می‌توانید منبعی برای بررسی بفرستید.'));rows.forEach(r=>card($('items'),r))}
 input.oninput=()=>{searchTerm=input.value;draw()};kind.onchange=()=>{selectedFormat=kind.value;draw()};draw()
 for(const key of ['board','finance','ids']){const p=$(key);el(p,'h2',names[key]||'DOI / ORCID')
 const rows=data.filter(r=>r.approved&&(key==='ids'?['doi','orcid'].includes(r.kind):r.kind===key))
 if(!rows.length)el(p,'p',error?$('state').textContent:key==='board'?L('No appointments with confirmed publication consent are listed.','هنوز عضوی با تأیید انتصاب و اجازهٔ نشر معرفی نشده است.'):key==='finance'?L('No approved public financial statement is available.','هنوز گزارش مالی تأییدشده برای نشر موجود نیست.'):L('No verified identifiers are listed.','شناسهٔ تأییدشده‌ای درج نشده است.'))
 rows.forEach(r=>card(p,r));a(p,L('Contact the centre','تماس با مرکز'),key==='board'?'contact.html?desk=0':key==='ids'?'contact.html?desk=4':'contact.html')}
 const m=$('monthly');el(m,'h2',L('Monthly research digest','خبرنامهٔ ماهانهٔ پژوهش'))
 el(m,'p',L('Receive one email at your account address after a month with new articles. Cancel here at any time.','اگر مقالهٔ تازه نشر شود، در آغاز ماه بعد یک ایمیل به آدرس حساب شما می‌آید. هر وقت خواستید از همین بخش لغو کنید.'))
 if(!user)a(m,L('Sign in to manage your subscription','برای مدیریت عضویت وارد حساب شوید'),'auth.html')
 else btn(m,sub?L('Unsubscribe','لغو عضویت'):L('Subscribe by email','عضویت ایمیلی'),async e=>{
 e.target.disabled=true
 const t=db.from('hskrc_monthly')
 const r=await(sub?t.delete().eq('user_id',user.id):t.insert({user_id:user.id})).select('user_id').single()
 if(r.error){e.target.disabled=false;el(m,'p',L('Change failed. Reload and try again.','تغییر ثبت نشد. صفحه را تازه کنید.'));return}
 sub=!sub;render();el($('monthly'),'p',sub?L('Subscribed','عضویت تأیید شد'):L('Unsubscribed','عضویت لغو شد'),{role:'status'})})
}
function editor(){
 const p=$('editor');p.hidden=false;el(p,'h2',L('Editorial register · private drafts','مدیریت اسناد · پیش‌نویس‌های خصوصی'))
 data.filter(r=>!r.approved).forEach(r=>card(p,r))
 const form=el(p,'form');const s=el(el(form,'label',L('Type ','نوع ')),'select','',{name:'kind'})
 Object.entries(labels()).forEach(([k,v])=>el(s,'option',v,{value:k}))
 for(const [key,label] of Object.entries({title:'English title',title_fa:'عنوان فارسی',description:'English description',description_fa:'توضیحات فارسی',url:'Public HTTPS URL',evidence_ref:L('Internal consent / verification reference','مرجع داخلی اجازه یا تأیید')})){
 const field=el(el(form,'label',label),key.startsWith('description')?'textarea':'input','',{required:true,name:key,dir:'auto'});if(key==='url')field.type='url'}
 el(form,'button',L('Save private draft','ذخیرهٔ پیش‌نویس خصوصی'))
 form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button');b.disabled=true;const r=await db.from('hskrc_public_register').insert(Object.fromEntries(new FormData(form)));if(r.error){b.disabled=false;alert(L('Check the URL and evidence reference.','پیوند و مرجع سند را بررسی کنید.'))}else location.reload()}
}
async function init(){
 const r=await db.from('hskrc_public_register').select('id,kind,title,title_fa,description,description_fa,url,approved,created_at').order('created_at',{ascending:false})
 data=r.data||[];error=!!r.error
 user=(await db.auth.getSession()).data.session?.user
 if(user){const [role,monthly]=await Promise.all([db.rpc('is_admin'),db.from('hskrc_monthly').select('user_id').eq('user_id',user.id).maybeSingle()]);admin=role.data===true;sub=!!monthly.data}
 render();if(admin)editor()
 if(location.hash.slice(1))$(location.hash.slice(1))?.scrollIntoView()
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
}
init().catch(()=>{$('state').textContent=L('Unable to load. Please reload.','صفحه را دوباره بارگذاری کنید.')})
})()