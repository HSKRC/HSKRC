(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const kinds = {statement:'Official statement / بیانیه رسمی',announcement:'Announcement / اطلاعیه',clarification:'Clarification / توضیح'};
  const fields = 'reference,issued_on,category,version,title_en,title_fa,summary_en,summary_fa,status';
  const referencePattern = /^HSKRC-ST-\d{4}-\d{3,6}$/;
  const db = window.supabase?.createClient('https://uwuklryzxexpofcxrbnm.supabase.co','sb_publishable_pC4zCrTiZLb0hW0oXqt0tg_i1vjIoW2');
  const el = (tag, value, cls) => {const x=document.createElement(tag); if(value!=null)x.textContent=value;if(cls)x.className=cls;return x;};
  const link = (text, href, cls='btn alt') => {const x=el('a',text,cls);x.href=href;return x;};
  const button = (text, cls='alt') => {const x=el('button',text,cls);x.type='button';return x;};
  const detailUrl = ref => 'statement.html?ref='+encodeURIComponent(ref);
  const readableDate = value => new Date(value+'T00:00:00Z').toLocaleDateString('en-AU',{dateStyle:'long',timeZone:'UTC'});
  function status(text){const x=$('archive-status');if(x){x.textContent=text;x.hidden=!text;}}
  async function share(path){
    const url=new URL(path,location.href).href;
    try {if(navigator.share){await navigator.share({title:'HSKRC Official Statements',url});return;}if(navigator.clipboard){await navigator.clipboard.writeText(url);status('Link copied / لینک کاپی شد.');return;}}catch(e){if(e.name==='AbortError')return;}
    window.prompt('Copy link / کاپی لینک',url);
  }
  async function copyLink(b){
    const url=new URL(b.dataset.copyLink,'https://hskrc.org/').href;
    try{
      if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      const label='Copy link / کاپی لینک';
      b.textContent='Copied! / کاپی شد';
      status('Link copied / لینک کاپی شد.');
      setTimeout(()=>{b.textContent=label;},2500);
    }catch{window.prompt('Copy link / کاپی لینک',url);}
  }
  function copyButton(path){const b=button('Copy link / کاپی لینک');b.dataset.copyLink=path;return b;}
  document.addEventListener('click',e=>{const c=e.target.closest('[data-copy-link]');if(c){copyLink(c);return;}const b=e.target.closest('[data-share]');if(b)share(b.dataset.share);});
  function pdfDownload(ref,base64){
    const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=link('',url);a.download=ref+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function download(ref,b){
    b.disabled=true;
    try{const {data,error}=await db.from('hskrc_official_statements').select('pdf_base64').eq('reference',ref).eq('status','published').single();if(error||!data?.pdf_base64)throw Error('PDF unavailable');pdfDownload(ref,data.pdf_base64);}
    catch{status('PDF is temporarily unavailable / فایل پی‌دی‌اف فعلاً در دسترس نیست.');}finally{b.disabled=false;}
  }
  function meta(r){const m=el('div',null,'meta');m.append(el('span',kinds[r.category],'type'),el('span',r.reference),el('span','Version '+r.version));const t=el('time',readableDate(r.issued_on));t.dateTime=r.issued_on;m.append(t);return m;}
  function card(r){
    const a=el('article',null,'record');a.dataset.category=r.category;a.dataset.date=r.issued_on;a.dataset.reference=r.reference;
    const en=el('h3',r.title_en),fa=el('div',null,'dari');fa.lang='fa-AF';fa.dir='rtl';fa.append(el('h3',r.title_fa),el('p',r.summary_fa));a.append(meta(r),en,el('p',r.summary_en),fa);
    const actions=el('div',null,'actions'),url=detailUrl(r.reference);
    const dari=link('مطالعه به زبان دری ←',url+'#dari');dari.lang='fa-AF';dari.dir='rtl';
    const pdf=button('PDF / پی‌دی‌اف');pdf.addEventListener('click',()=>download(r.reference,pdf));const sh=button('Share / اشتراک');sh.dataset.share=url;
    actions.append(link('Read in English →',url+'#english','btn'),dari,pdf,copyButton(url),sh);a.append(actions);return a;
  }
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u0670]/g,'').replace(/\u200c/g,' ');
  async function archive(){
    const records=$('records');if(!records)return;$('filters').hidden=false;
    function filter(){
      const q=normalize($('search').value.trim()),cat=$('category').value,year=$('year').value,asc=$('sort').value==='asc';let visible=0;
      const cards=[...records.querySelectorAll('article.record')].sort((a,b)=>(asc?1:-1)*(a.dataset.date.localeCompare(b.dataset.date)||a.dataset.reference.localeCompare(b.dataset.reference)));
      for(const a of cards){const match=(!q||normalize(a.textContent).includes(q))&&(!cat||a.dataset.category===cat)&&(!year||a.dataset.date.startsWith(year));a.hidden=!match;if(match)visible++;records.append(a);}
      $('count').textContent=visible+' / '+cards.length+' · بیانیه';$('empty').hidden=visible!==0;
    }
    $('search').addEventListener('input',filter);for(const id of ['year','category','sort'])$(id).addEventListener('change',filter);filter();
    try{
      if(!db)throw Error('offline');
      const {data,error}=await db.from('hskrc_official_statements').select(fields).eq('status','published').order('issued_on',{ascending:false});if(error)throw error;
      const existing=new Set([...records.children].map(x=>x.dataset.reference));
      for(const r of data??[]){if(!referencePattern.test(r.reference)||existing.has(r.reference))continue;records.append(card(r));existing.add(r.reference);}
      const years=[...new Set([...records.children].map(x=>x.dataset.date.slice(0,4)))].sort().reverse();const prev=$('year').value;
      $('year').replaceChildren(new Option('All / همه',''),...years.map(y=>new Option(y,y)));$('year').value=years.includes(prev)?prev:'';filter();
    }catch{status('Showing the preserved archive. Additional online statements could not be loaded / آرشیف محفوظ نمایش داده می‌شود.');}
  }
  async function detail(){
    const root=$('dynamic-statement');if(!root)return;
    const ref=new URLSearchParams(location.search).get('ref');
    if(!referencePattern.test(ref??'')){status('Invalid statement reference / شماره نامعتبر.');return;}
    if(ref==='HSKRC-ST-2026-001'){location.replace('statement-2026-001.html'+location.hash);return;}
    try{
      if(!db)throw Error('offline');
      const {data:r,error}=await db.from('hskrc_official_statements').select(fields+',body_en,body_fa,sources').eq('reference',ref).eq('status','published').maybeSingle();
      if(error)throw error;if(!r){status('Statement not found or not published / بیانیه منتشر نشده یا یافت نشد.');return;}
      document.title=r.title_en+' | HSKRC';
      $('description').content=r.summary_en;
      $('canonical').href=new URL(detailUrl(ref),location.href).href;
      root.append(meta(r),el('h1',r.title_en));
      const actions=el('div',null,'actions');const pdf=button('Download PDF / دانلود');pdf.addEventListener('click',()=>download(ref,pdf));const sh=button('Share / اشتراک');sh.dataset.share=detailUrl(ref);actions.append(link('English','#english'),link('دری','#dari'),pdf,copyButton(detailUrl(ref)),sh);root.append(actions);
      for(const [id,lang,title,body] of [['english','en',r.title_en,r.body_en],['dari','fa-AF',r.title_fa,r.body_fa]]){
        const sec=el('section');sec.id=id;sec.lang=lang;if(id==='dari')sec.dir='rtl';sec.append(el('h2',title));for(const p of body.split(/\n\s*\n/))sec.append(el('p',p));root.append(sec);
      }
      if(r.sources?.trim()){const sec=el('section');sec.append(el('h2','Sources / منابع'),el('p',r.sources));root.append(sec);}
      status('');if(location.hash==='#dari'||location.hash==='#english')document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }catch{status('Statement could not be loaded. Please try again / بارگیری ممکن نشد.');}
  }
  archive();detail();
})();
