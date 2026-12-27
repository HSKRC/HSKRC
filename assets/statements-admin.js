(() => {
  'use strict';
  const $=id=>document.getElementById(id),form=$('editor'),workspace=$('workspace');
  if(!form)return;
  let db,active=null,authorized=false,hasPDF=false,priorStatus='draft',busy=false,activeUpdatedAt=null;
  const fields=['reference','issued_on','category','version','title_en','title_fa','summary_en','summary_fa','body_en','body_fa','sources'];
  const msg=(id,message)=>{$(id).textContent=message;};
  const lock=state=>{busy=state;for(const b of form.querySelectorAll('button'))b.disabled=state;};
  function reset(){form.reset();active=null;activeUpdatedAt=null;priorStatus='draft';hasPDF=false;form.elements.reference.readOnly=false;msg('editor-title','New statement');msg('pdf-status','No PDF attached.');msg('save-status','');}
  async function verify(){
    workspace.hidden=true;authorized=false;
    if(!window.supabase)throw Error('Authentication service unavailable.');
    if(!db)db=window.supabase.createClient('https://uwuklryzxexpofcxrbnm.supabase.co','sb_publishable_pC4zCrTiZLb0hW0oXqt0tg_i1vjIoW2');
    const {data:{session},error}=await db.auth.getSession();if(error)throw error;
    if(!session){location.href='auth.html';return false;}
    const result=await db.rpc('is_admin');if(result.error||result.data!==true)throw Error('Administrator access is required.');
    authorized=true;workspace.hidden=false;msg('admin-status','Administrator access verified.');return true;
  }
  async function list(){
    const {data,error}=await db.from('hskrc_official_statements').select('reference,title_en,status,issued_on').order('issued_on',{ascending:false});if(error)throw error;
    $('list').replaceChildren();for(const r of data??[]){const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='alt';b.textContent=r.reference+' · '+r.status;b.onclick=()=>open(r.reference);li.append(b,document.createTextNode(' '+r.title_en));$('list').append(li);}
    if(!data?.length)$('list').textContent='No additional statements yet.';
  }
  async function open(ref){
    if(!authorized||busy)return;
    try{const {data:r,error}=await db.from('hskrc_official_statements').select('*').eq('reference',ref).single();if(error)throw error;reset();active=ref;activeUpdatedAt=r.updated_at;priorStatus=r.status;hasPDF=Boolean(r.pdf_base64);for(const key of fields)form.elements[key].value=r[key]??'';form.elements.reference.readOnly=true;msg('editor-title','Edit '+ref+' · '+r.status);msg('pdf-status',hasPDF?'PDF attached. Upload only to replace it.':'No PDF attached.');form.scrollIntoView({behavior:'smooth'});}catch{msg('save-status','Could not open statement.');}
  }
  async function filePDF(file){if(file.size>5*1024*1024)throw Error('PDF exceeds 5 MiB.');const bytes=new Uint8Array(await file.arrayBuffer());if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('Choose a valid PDF file.');let binary='';for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(binary);}
  $('new').onclick=()=>{if(!busy)reset();};
  $('pdf').onchange=()=>msg('pdf-status',$('pdf').files[0]?.name||(hasPDF?'PDF attached.':'No PDF attached.'));
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!authorized||busy)return;
    const mode=e.submitter?.value==='published'?'published':'draft';
    const record=Object.fromEntries(fields.map(k=>[k,form.elements[k].value.trim()]));record.status=mode;record.updated_at=new Date().toISOString();
    if(record.reference==='HSKRC-ST-2026-001'||record.reference.split('-')[2]!==record.issued_on.slice(0,4)){msg('save-status','Use an unused reference with the issue year. The preserved legacy number cannot be reused.');return;}
    if(mode==='published'&&!hasPDF&&!$('pdf').files.length){msg('save-status','Attach a bilingual PDF before publishing.');return;}
    if(mode==='published'&&!confirm('Publish this statement and its PDF publicly on HSKRC?'))return;
    if(mode==='draft'&&priorStatus==='published'&&!confirm('Saving as draft will withdraw the statement from the public archive. Continue?'))return;
    lock(true);msg('save-status','Saving…');
    try{
      if(!await verify())return;
      if($('pdf').files[0])record.pdf_base64=await filePDF($('pdf').files[0]);
      const result=active?await db.from('hskrc_official_statements').update(record).eq('reference',active).eq('updated_at',activeUpdatedAt).select('reference,updated_at').single():await db.from('hskrc_official_statements').insert(record).select('reference,updated_at').single();
      if(result.error)throw result.error;
      active=result.data.reference;activeUpdatedAt=result.data.updated_at;priorStatus=mode;hasPDF=hasPDF||!!record.pdf_base64;form.elements.reference.readOnly=true;$('pdf').value='';msg('pdf-status',hasPDF?'PDF attached.':'No PDF attached.');msg('editor-title','Edit '+active+' · '+mode);msg('save-status',mode==='published'?'Published.':'Draft saved.');await list();
    }catch(e){msg('save-status','Save failed. Verify the reference, access, and database setup; if another administrator edited this record, reload it. '+(e.message||''));}finally{lock(false);}
  });
  (async()=>{try{if(await verify())await list();}catch(e){workspace.hidden=true;authorized=false;msg('admin-status','Access or database unavailable: '+(e.message||''));}})();
})();
