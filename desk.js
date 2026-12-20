(()=>{
const $=id=>document.getElementById(id), fa=()=>document.documentElement.lang.startsWith('fa'), L=(a,b)=>fa()?b:a
const add=(p,t,s='',attr={})=>{const e=document.createElement(t);e.textContent=s;Object.assign(e,attr);p.append(e);return e}
const link=(p,s,href)=>add(p,'a',s,{href}), button=(p,s,onclick)=>add(p,'button',s,{type:'button',onclick})
const norm=s=>String(s).toLowerCase().normalize('NFKC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ًٌٍَُِّْ]/g,'').replace(/[‌\s-]+/g,' ').trim()
const words=['alamut الموت','hassan sabbah حسن صباح','ismaili اسماعیلی','afghanistan افغانستان','persian فارسی دری','fatimid فاطمی','manuscript نسخه خطی نسخ خطی','bamyan بامیان','shibar شیبر','fortress قلعه','oral history تاریخ شفاهی','tusi طوسی','iran ایران','egypt مصر','syria سوریه','india هند','tajikistan تاجیکستان']
const rows=[],errors=[]
const param=new URLSearchParams(location.search)
const text=(p,s)=>p.querySelector(s)?.textContent.trim()||''
const files=['library','sources','articles','archives']
async function collect(file,k){
 const res=await fetch(file+'.html');if(!res.ok)throw Error()
 const d=new DOMParser().parseFromString(await res.text(),'text/html')
 if(k===2){
 const urls=[...new Set([...d.querySelectorAll('a[href^="generated-articles/"]')].map(a=>a.href))]
 if(!urls.length)throw Error()
 for(let i=0;i<urls.length;i+=3)await Promise.all(urls.slice(i,i+3).map(async url=>{
 try{
 const res=await fetch(url);if(!res.ok)throw Error()
 const page=new DOMParser().parseFromString(await res.text(),'text/html')
 const title=text(page,'h1'),body=text(page,'article .content'),meta=text(page,'article .meta').replace(/\s+/g,' ')
 if(!title||!body)throw Error()
 const author=meta.split('·')[0].trim(),date=page.documentElement.innerHTML.match(/"datePublished"\s*:\s*"(\d{4}-\d\d-\d\d)/)?.[1]||''
 const reviewed=page.querySelector('.scholarly-record time')?.dateTime||''
 const raw=norm(title+' '+meta+' '+body),tags=words.filter(g=>g.split(' ').some(w=>w.length>2&&norm(title).includes(w)))
 rows.push({title,author,meta,date,reviewed,year:date.slice(0,4),url,k,raw,search:raw+' '+tags.join(' '),tags})
 }catch{errors.push('article '+(urls.indexOf(url)+1))}
 }))
 return
 }
 const nodes=d.querySelectorAll(['article.book','article[id^="HSKRC-SRC"]','article.article-card','article.v2-card'][k])
 if(!nodes.length)throw Error()
 for(const p of nodes){
 const a=p.querySelector('a[href]');if(!a)continue
 const url=new URL(a.getAttribute('href'),location.href);if(url.origin!==location.origin||rows.some(r=>r.url===url.href))continue
 const title=text(p,'h2,h3'),author=text(p,'.author')||(k===2?p.querySelectorAll('p')[1]?.textContent.trim():'')||''
 const meta=text(p,'.meta'),year=meta.match(/\b[12]\d{3}\b/)?.[0]||''
 const other=p.querySelector('a[href^="https://"]')?.href||''
 const alt=text(p,'p[lang="fa"] a')||p.querySelector('h3 [data-fa],h3[data-fa]')?.dataset.fa||''
 const raw=norm([title,author,meta,alt,p.dataset.search||'',text(p,'.book-description'),p.id,other].join(' '))
 const tags=words.filter(g=>g.split(' ').some(w=>w.length>2&&raw.includes(w)))
 rows.push({title,author,meta,year,url:url.href,other,alt,k,raw,search:raw+' '+tags.join(' '),tags})
 }}
function save(data,name){const url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function cite(p,r){
 const box=add(p,'details');add(box,'summary',L('Cite & export','ارجاع و دریافت فایل'))
 add(box,'small',L('Draft from catalogue data. Check author order, dates and edition.','پیش‌نویس بر اساس فهرست. ترتیب نام، سال و چاپ را بررسی کنید.'))
 const menu=add(box,'select','');menu.setAttribute('aria-label',L('Format','قالب'))
 ;['APA','Chicago','BibTeX','RIS'].forEach(v=>add(menu,'option',v))
 const preview=add(box,'pre'),y=r.year||'n.d.',a=r.author?r.author+'. ':'',u=r.other||r.url
 const data={title:r.title,author:r.author,year:r.year,url:u}
 const formats=[a+'('+y+'). '+r.title+'. '+u,a+'“'+r.title+'.” '+y+'. '+u,
 '@misc{HSKRC'+rows.indexOf(r)+',\n'+Object.entries(data).filter(([,v])=>v).map(([k,v])=>'  '+k+' = {'+v.replace(/[{}]/g,'').replace(/[&%#_$]/g,'\\$&')+'}').join(',\n')+'\n}',
 ['TY  - GEN','TI  - '+r.title,r.author&&'AU  - '+r.author,r.year&&'PY  - '+r.year,'UR  - '+u,'ER  - '].filter(Boolean).join('\r\n')]
 menu.onchange=()=>preview.textContent=formats[menu.selectedIndex];menu.onchange()
 button(box,L('Download','دریافت'),()=>save(preview.textContent,'HSKRC-'+rows.indexOf(r)+['.txt','.txt','.bib','.ris'][menu.selectedIndex]))
}
const names=()=>fa()?['کتاب','منبع','مقاله','آرشیف']:['Books','Sources','Articles','Archives']
function init(){
 const q=$('query');q.value=param.get('q')||'';q.placeholder=L('Title, author, source ID or article text','عنوان، نویسنده، شناسه منبع یا متن مقاله');q.setAttribute('aria-label',q.placeholder)
 function filter(label,values){let e=add($('filters'),'select');e.setAttribute('aria-label',label);add(e,'option',label,{value:''});values.forEach((v,i)=>add(e,'option',v,{value:String(i)}));e.onchange=draw;return e}
 const authors=[...new Set(rows.map(r=>r.author).filter(Boolean))].sort()
 const countries=words.slice(-5).concat(words[3])
 const kind=filter(L('Collection','مجموعه'),names()),who=filter(L('Author','نویسنده'),authors),country=filter(L('Country mentioned','کشور یادشده'),countries.map(g=>g.split(' ')[+fa()])),lang=filter(L('Title script','خط عنوان'),['فارسی / العربية','Latin']),centuries=[...new Set(rows.filter(r=>r.year).map(r=>Math.ceil(+r.year/100)))].sort((a,b)=>b-a),century=filter(L('Publication century (CE)','قرن نشر میلادی'),centuries)
 const order=filter(L('Default order','ترتیب عادی'),[L('Latest dated works','تازه‌ترین آثار تاریخ‌دار')])
 button($('filters'),L('Reset','پاک کردن'),()=>{q.value='';$('filters').querySelectorAll('select').forEach(e=>e.value='');draw()})
 function draw(){
 const found=rows.filter(r=>(!kind.value||r.k===+kind.value)&&(!who.value||r.author===authors[who.value])&&(!country.value||r.tags.includes(countries[country.value]))&&(!lang.value||Number(!/[\u0600-\u06ff]/.test(r.title))===+lang.value)&&(!century.value||Math.ceil(+r.year/100)===centuries[century.value])&&norm(q.value).split(' ').every(w=>r.search.includes(w)))
 if(order.value)found.sort((a,b)=>(b.date||b.year).localeCompare(a.date||a.year))
 $('hits').textContent='';$('statusText').textContent=L('Public catalogue snapshot · ','فهرست عمومی · ')+found.length+' / '+rows.length+(errors.length?L(' · Failed to load ',' · بارگذاری نشد ')+errors.join(', '):'')
 for(const r of found){
 const p=add($('hits'),'article');add(p,'small',[names()[r.k],r.meta].filter(Boolean).join(' · '));link(add(p,'h3','',{dir:'auto'}),fa()&&r.alt?r.alt:r.title,r.url)
 if(r.author)add(p,'p',r.author,{dir:'auto'})
 if(r.reviewed)add(p,'small',L('Citation record revision · ','بازنگری شناسنامهٔ ارجاع · ')+r.reviewed)
 if(r.k===2&&q.value.trim()){let i=r.raw.indexOf(norm(q.value));if(i>=0)add(p,'p','…'+r.raw.slice(Math.max(0,i-45),i+105)+'…',{dir:'auto'})}
 if(r.other)link(p,L('Original source ↗','منبع اصلی ↗'),r.other)
 cite(p,r)
 const related=rows.filter(t=>t!==r&&((r.author&&r.author!=='HSKRC'&&t.author===r.author)||r.tags.some(g=>g!==words[4]&&g!==words[2]&&t.tags.includes(g)))).slice(0,3)
 if(related.length){let d=add(p,'details');add(d,'summary',L('Related by author or topic','مرتبط از نظر نویسنده یا موضوع'));for(let t of related)link(add(d,'p'),t.title,t.url)}
 }}
 q.oninput=draw
 for(let [en,faText] of [['Manuscripts','نسخه‌های خطی'],['Oral history','تاریخ شفاهی'],['Afghanistan','افغانستان']])button($('quick'),L(en,faText),()=>{q.value=en==='Manuscripts'?'manuscript':en;draw()})
 link($('quick'),L('Museum','موزیم'),'museum.html');link($('quick'),L('Documents & photographs','اسناد و تصاویر'),'afghanistan-ismaili-heritage.html#oral-history')
 draw()
}

function sections(){
 for(let [id,en,faTitle] of [['find','Catalogue','فهرست'],['textsearch','Full text','جست‌وجوی متن'],['review','Peer review','داوری علمی'],['join','Participate','همکاری'],['report','Activity report','گزارش فعالیت']]){
 link($('jump'),L(en,faTitle),'#'+id);if(id!=='find')add($(id),'h2',L(en,faTitle))}
 const f=$('textsearch')
 add(f,'p',L('Choose an authorised UTF-8 text file. Search runs on your device.','فایل متنی مجاز با کُدگذاری UTF-8 انتخاب کنید. جست‌وجو در دستگاه شما انجام می‌شود.'))
 const file=add(f,'input','',{type:'file',accept:'.txt,text/plain'}),term=add(f,'input','',{type:'search',placeholder:L('Word or phrase','واژه یا عبارت')})
 file.setAttribute('aria-label',L('Text file','فایل متنی'));term.setAttribute('aria-label',term.placeholder)
 const output=add(f,'div','');output.setAttribute('role','status')
 button(f,L('Search file','جست‌وجوی فایل'),async()=>{
 const doc=file.files[0],key=norm(term.value);output.textContent=''
 if(!doc||!key||doc.size>8000000||!/\.txt$/i.test(doc.name))return output.textContent=L('Enter a phrase and choose a .txt file up to 8 MB.','عبارت و یک فایل txt تا ۸ مگابایت انتخاب کنید.')
 try{let n=0;for(let [i,line] of (await doc.text()).split('\n').entries()){let x=norm(line),j=x.indexOf(key);if(j>=0&&++n<=40)add(output,'p',(i+1)+' · '+x.slice(Math.max(0,j-65),j+key.length+80),{dir:'auto'})}
 add(output,'strong',n+L(' matching lines · first 40 shown',' سطر یافت شد · نمایش تا ۴۰ سطر'))}catch{output.textContent=L('Cannot read file','فایل خوانده نشد')}})
 link($('review'),L('Review assignments and decisions','تعیین داور و تصمیم نهایی'),'management.html');link($('quick'),L('Audiovisual archive','آرشیف چندرسانه‌ای'),'collections.html');const review=$('review')
 add(review,'p',L('Working form for reviewers. Declare conflicts before accepting. Use a record ID, omit private details and return your report to the assigning editor. Editorial decisions require separate confirmation.','فرم کاری داوران. پیش از پذیرش، تضاد منافع را اعلام کنید. شناسه اثر را بنویسید، اطلاعات خصوصی را حذف کنید و گزارش را به ویراستار مسئول برگردانید. تصمیم نهایی نیاز به تأیید جداگانه دارد.'))
 const form=add(review,'form','',{className:'panel'})
 const fields=['Record ID|شناسه اثر','Conflicts of interest|تضاد منافع','Methods and evidence|روش و شواهد','Sources and page references|منابع و شماره صفحه','Required revisions|اصلاحات لازم'].map((s,i)=>{const l=add(form,'label',s.split('|')[+fa()]);return add(l,i?'textarea':'input','',{required:true,maxLength:1500})})
 const decision=add(add(form,'label',L('Recommendation ','پیشنهاد ')),'select')
 ;(fa()?['اصلاحات عمده','اصلاحات جزئی','پذیرش','رد','انصراف از داوری']:['Major revisions','Minor revisions','Accept','Reject','Recuse']).forEach(v=>add(decision,'option',v))
 add(form,'button',L('Download review draft','دریافت پیش‌نویس داوری'))
 form.onsubmit=e=>{e.preventDefault();save(['HSKRC · '+new Date().toISOString().slice(0,10),...fields.map(i=>i.parentNode.firstChild.textContent+'\n'+i.value),decision.value].join('\n\n'),'review.txt')}
 const join=add($('join'),'div','',{className:'grid'})
 const choices=[
 ['Academic advisory board','هیئت مشورتی علمی','Field, affiliation, proposed contribution','رشته، وابستگی علمی و زمینهٔ مشورت'],
 ['Volunteer researcher','پژوهشگر داوطلب','Languages, research interests and availability','زبان‌ها، زمینهٔ پژوهش و وقت همکاری'],
 ['University & library partnerships','همکاری دانشگاه‌ها و کتابخانه‌ها','Institution, collection and proposed joint project','نهاد، مجموعه و پروژهٔ مشترک پیشنهادی'],
 ['Review an article','درخواست داوری مقاله','Article link, discipline and conflicts','پیوند مقاله، رشته و تضاد منافع'],
 ['DOI / ORCID','شناسهٔ DOI یا ORCID','Record URL and existing public identifier for verification','پیوند اثر یا پروفایل و شناسهٔ عمومی موجود برای بررسی'],
 ['Monthly digest','خبرنامهٔ ماهانه','Sign in to subscribe or unsubscribe.','برای عضویت یا لغو آن وارد حساب شوید.'],
 ['Manuscripts, images, audio & video','نسخه‌های خطی، تصاویر، صدا و ویدیو','Describe origin, permission and access limits. Do not send sensitive material.','منشأ، اجازه و حدود دسترسی را شرح دهید. اسناد حساس نفرستید.']]
 choices.forEach(([a,b,c,d],i)=>{let p=add(join,'article');add(p,'h3',L(a,b));add(p,'p',L(c,d));link(p,i===5?L('Manage subscription','مدیریت عضویت'):L('Open request form','باز کردن فرم درخواست'),i===5?'collections.html#monthly':'contact.html?desk='+i)})
 link($('join'),L('RSS · published articles','خوراک RSS مقالات منتشرشده'),'research-feed.xml')
 const ids=add($('join'),'details')
 add(ids,'summary',L('Open an ORCID or DOI','باز کردن شناسهٔ پژوهشگر یا اثر'))
 const id=add(ids,'input','',{placeholder:'0000-0000-0000-000X / 10.…'});id.setAttribute('aria-label','ORCID / DOI')
 const dest=add(ids,'span')
 id.oninput=()=>{
 dest.textContent=''
 const s=id.value.trim().replace(/^https?:\/\/(?:orcid.org|doi.org)\//i,'')
 if(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(s))link(dest,' ORCID ↗','https://orcid.org/'+s)
 else if(/^10\.\d{4,9}\/\S+$/.test(s))link(dest,' DOI ↗','https://doi.org/'+s.split('/').map(encodeURIComponent).join('/'))
 else dest.textContent=L(' Check format',' قالب شناسه را بررسی کنید')
 }
 const report=$('report')
 add(report,'p',L('Public catalogue snapshot on ','وضعیت فهرست عمومی در ')+new Date().toLocaleDateString(fa()?'fa-AF':'en-AU'))
 files.forEach((v,i)=>link(add(report,'p'),names()[i]+' · '+(errors.includes(v)?'—':rows.filter(r=>r.k===i).length),v+'.html'))
 add(report,'p',L('Counts describe catalogue entries, not annual output. No verified financial figures are included.','شمارش مربوط به مدخل‌های فهرست است. آمار سالانه و ارقام مالی تأییدشده در این گزارش درج نشده‌اند.'))
 const years=[...new Set(rows.filter(r=>r.date).map(r=>r.year))].sort().reverse()
 for(const y of years){const group=rows.filter(r=>r.date&&r.year===y).sort((a,b)=>b.date.localeCompare(a.date));add(report,'h3',L('Dated article pages','صفحات مقالات تاریخ‌دار')+' · '+y+' ('+group.length+')');for(const r of group)link(add(report,'div'),r.date+' · '+r.title,r.url)}
 link(report,L('Projects','پروژه‌ها'),'project-overview.html');add(report,'span',' · ');link(report,L('Revisions','بازنگری‌ها'),'research-revisions.html')
 const finances=add(report,'details')
 add(finances,'summary',L('Financial worksheet · private draft','کاربرگ مالی · پیش‌نویس شخصی'))
 add(finances,'p',L('Enter approved totals in AUD. Values stay on this device and clear on reload.','مبالغ تأییدشده را به دالر استرالیا درج کنید. ارقام فقط در این صفحه می‌مانند و با بارگذاری مجدد پاک می‌شوند.'))
 const inputs=[L('Year','سال'),L('Income','درآمد'),L('Expenses','مصارف')].map((label,i)=>add(add(finances,'label',label+' '),'input','',{type:'number',min:i?'0':'1900',step:i?'0.01':'1'}))
 const balance=add(finances,'output')
 finances.oninput=()=>{balance.textContent=inputs.every(e=>e.value!==''&&e.validity.valid)?L('Balance ','تفاوت ')+new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'}).format(inputs[1].value-inputs[2].value):''}
 button(report,L('Print snapshot','چاپ گزارش'),()=>window.print())
}
Promise.all(files.map((v,i)=>collect(v,i).catch(()=>errors.push(v)))).then(()=>{
 rows.sort((a,b)=>a.k-b.k||a.title.localeCompare(b.title,'en'))
 sections();init()
 const id=location.hash.slice(1);if(id&&$(id))$(id).scrollIntoView()
 const current=fa();new MutationObserver(()=>{if(fa()!==current){if(document.querySelector('#review textarea:not(:empty)')||[...document.querySelectorAll('#review input,#review textarea,#report input')].some(x=>x.value)){return}location.reload()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})
})()
