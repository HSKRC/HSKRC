(()=>{
const local=()=>document.documentElement.lang==='fa',T=(en,fa)=>local()?fa:en
function make(p,t,s,attr={}){const e=document.createElement(t);e.textContent=s||'';Object.assign(e,attr);p.append(e);return e}
function install(host,source){
const box=make(host,'details','',{id:'pdfFinder'});box.style.cssText='margin:18px 0;padding:16px;border:1px solid #839e97;border-radius:12px;width:100%;box-sizing:border-box;clear:both'
const summary=make(box,'summary');summary.style.cursor='pointer'
const hint=make(box,'p')
const file=source?null:make(box,'input','',{type:'file',accept:'application/pdf,.pdf'})
if(file){file.style.maxWidth='100%';file.setAttribute('aria-label','PDF')}
const q=make(box,'input','',{type:'search',dir:'auto'});q.style.cssText='padding:9px;max-width:100%;font:inherit'
const go=make(box,'button','',{type:'button'}),stop=make(box,'button','',{type:'button',hidden:true})
const out=make(box,'p','',{role:'status'}),results=make(box,'div')
function labels(){
summary.textContent=source?T('Search this PDF','جست‌وجو در این کتاب'):T('Search a PDF on your device','جست‌وجوی PDF در دستگاه شما')
hint.textContent=T('Text PDFs only. Scanned pages need OCR. Local files stay in your browser.','ویژهٔ PDF متنی. صفحات اسکن‌شده به تشخیص متن نیاز دارند. فایل شخصی در مرورگر می‌ماند.')
q.placeholder=T('Word or phrase','واژه یا عبارت');q.setAttribute('aria-label',q.placeholder);go.textContent=T('Search PDF','جست‌وجوی PDF');stop.textContent=T('Stop','توقف')
}
labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f]/g,'').replace(/[\s‌]+/g,' ').trim()
let cancel=false,task,blob
stop.onclick=()=>{cancel=true;task?.destroy()}
window.addEventListener('pagehide',()=>{if(blob)URL.revokeObjectURL(blob)})
go.onclick=async()=>{
const term=norm(q.value),f=file?.files[0]
if(!term||(!source&&!f)){out.textContent=T('Choose a PDF and enter a phrase.','فایل و عبارت را انتخاب کنید.');return}
cancel=false;go.disabled=true;stop.hidden=false;results.textContent='';out.textContent=T('Opening PDF…','در حال باز کردن PDF…')
try{
const root='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/'
const pdf=await import(root+'build/pdf.min.mjs')
pdf.GlobalWorkerOptions.workerSrc=root+'build/pdf.worker.min.mjs'
if(blob){URL.revokeObjectURL(blob);blob=null}
const url=source?await source():(blob=URL.createObjectURL(f))
if(cancel)return
task=pdf.getDocument({url,isEvalSupported:false,enableXfa:false,cMapUrl:root+'cmaps/',cMapPacked:true,standardFontDataUrl:root+'standard_fonts/'})
const doc=await task.promise;let n=0,hasText=false
for(let page=1;page<=doc.numPages&&!cancel;page++){
const p=await doc.getPage(page),c=await p.getTextContent()
const text=norm(c.items.map(i=>i.str||'').join(' ')),i=text.indexOf(term)
if(text)hasText=true
if(i>=0){n++;const row=make(results,'p','',{dir:'auto'});make(row,'a',T('Page ','صفحهٔ ')+page,{href:url+'#page='+page,target:'_blank',rel:'noopener noreferrer'});make(row,'span',' …'+text.slice(Math.max(i-55,0),i+term.length+85)+'…')}
p.cleanup();out.textContent=page+' / '+doc.numPages
}
out.textContent=hasText?n+T(' matching pages',' صفحه یافت شد'):T('No extractable text.','متن قابل جست‌وجو یافت نشد.')
}catch{out.textContent=T('Cannot open this PDF. Check access, file format and network.','فایل باز نشد. دسترسی، نوع فایل و اینترنت را بررسی کنید.')}
finally{if(cancel)out.textContent=T('Stopped','متوقف شد');go.disabled=false;stop.hidden=true;if(task)await task.destroy().catch(()=>{});task=null}
}
}
if(document.getElementById('textsearch'))install(document.getElementById('textsearch'))
window.hskrcBookFinder=(b,client)=>{
const old=document.getElementById('pdfFinder')
if(old)old.remove()
if(!b)return
const r=document.getElementById('read')
install(r.parentElement.parentElement,async()=>{
const {data,error}=await client.storage.from('Books').createSignedUrl(b.pdf_path,1800)
if(error||!data?.signedUrl)throw Error()
return data.signedUrl})
}
})()