import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('assets/official-statements.js','utf8');
class Node {
  constructor(tag='div',value=''){this.tag=tag;this._text=value;this.children=[];this.dataset={};this.events={};this.hidden=false;this.value='';}
  set textContent(v){this._text=v;this.children=[]} get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ')}
  append(...xs){for(const x of xs){this.children=this.children.filter(c=>c!==x);this.children.push(x);}}
  replaceChildren(...xs){this.children=xs}
  addEventListener(name,cb){this.events[name]=cb} querySelectorAll(){return this.children.filter(c=>c.tag==='article')}
  scrollIntoView(){}
}
const newer={reference:'HSKRC-ST-2027-002',issued_on:'2027-01-03',category:'announcement',version:'1.0',title_en:'A new announcement',title_fa:'اطلاعیه جدید',summary_en:'Summary',summary_fa:'خلاصه',body_en:'<script>not executed</script>\n\nNew paragraph',body_fa:'متن',sources:'Example source'};
function setup(mode,rows,error=false,ref=newer.reference,clipboardWorks=true){
 const ids={};for(const id of ['archive-status','count','filters','search','category','year','sort','empty','description','canonical'])ids[id]=new Node();
 if(mode==='archive'){ids.records=new Node();const preserved=new Node('article','Preserved legacy statement بیانیه');preserved.dataset={category:'statement',date:'2026-12-27',reference:'HSKRC-ST-2026-001'};ids.records.append(preserved);ids.sort.value='desc';}else{ids['dynamic-statement']=new Node();ids['dynamic-statement'].hidden=false;}
 const document={getElementById:id=>ids[id],createElement:tag=>new Node(tag),addEventListener(name,cb){ids[name]=cb;}};
 const query={select(){return this},eq(){return this},order:async()=>({data:rows,error:error?new Error('offline'):null}),maybeSingle:async()=>({data:rows[0],error:error?new Error('offline'):null})};
 const context={document,window:{supabase:{createClient:()=>({from:()=>query})},prompt:(label,url)=>{ids.prompted=url;}},Option:class extends Node{constructor(text,value){super('option',text);this.value=value}},location:{href:'https://hskrc.org/official-statements.html',search:'?ref='+ref,hash:'',replace(){}},URL,URLSearchParams,navigator:{clipboard:{writeText:async url=>{if(!clipboardWorks)throw Error('blocked');ids.copied=url;}}},setTimeout:()=>{},console};
 vm.runInNewContext(source,context);
 return ids;
}
const tick=()=>new Promise(r=>setImmediate(r));
const ids=setup('archive',[newer]);await tick();assert.equal(ids.records.children.length,2);assert.equal(ids.records.children[0].dataset.reference,newer.reference);assert.equal(ids.count.textContent,'2 / 2 · بیانیه');
ids.search.value='اطلاعیه';ids.search.events.input();assert.equal(ids.count.textContent,'1 / 2 · بیانیه');
ids.search.value='not found';ids.search.events.input();assert.equal(ids.empty.hidden,false);
ids.search.value='';ids.year.value='2026';ids.year.events.change();assert.equal(ids.count.textContent,'1 / 2 · بیانیه');
ids.year.value='';ids.sort.value='asc';ids.sort.events.change();assert.equal(ids.records.children[0].dataset.reference,'HSKRC-ST-2026-001');
const offline=setup('archive',[],true);await tick();assert.equal(offline.records.children.length,1);assert.match(offline['archive-status'].textContent,/preserved archive/);
const detail=setup('detail',[newer]);await tick();assert.match(detail['dynamic-statement'].textContent,/not executed/);assert.equal(detail['dynamic-statement'].children.some(x=>x.tag==='script'),false);assert.equal(detail.canonical.href,'https://hskrc.org/statement.html?ref='+newer.reference);
const missing=setup('detail',[]);await tick();assert.match(missing['archive-status'].textContent,/not found/);
const invalid=setup('detail',[],false,'invalid');await tick();assert.match(invalid['archive-status'].textContent,/Invalid/);
console.log('Passed: archive sorting, English/Dari filtering, year filter, empty state, offline preserved record, dynamic detail, missing and invalid reference.');

const copy = ids.records.children.find(a=>a.dataset.reference===newer.reference).children.at(-1).children.find(b=>b.dataset.copyLink);
assert.equal(copy.dataset.copyLink,'statement.html?ref='+newer.reference);
ids.click({target:{closest:selector=>selector==='[data-copy-link]'?copy:null}});await tick();assert.equal(ids.copied,'https://hskrc.org/statement.html?ref='+newer.reference);assert.match(copy.textContent,/Copied/);
const detailCopy=detail['dynamic-statement'].children.find(n=>n.className==='actions').children.find(b=>b.dataset.copyLink);assert.equal(detailCopy.dataset.copyLink,copy.dataset.copyLink);
const blocked=setup('archive',[newer],false,newer.reference,false);await tick();const legacyButton=new Node('button');legacyButton.dataset.copyLink='statement-2026-001.html';blocked.click({target:{closest:selector=>selector==='[data-copy-link]'?legacyButton:null}});await tick();assert.equal(blocked.prompted,'https://hskrc.org/statement-2026-001.html');
console.log('Passed: per-statement canonical clipboard links and manual-copy fallback.');
