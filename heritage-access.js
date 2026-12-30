/* Research search works locally, without collecting data. All links remain visible without JS. */
(function(){
'use strict';
function init(){
const root=document.querySelector('.ha-main');if(!root)return;
function revealHash(){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch(_){return;}if(!id)return;const target=document.getElementById(id);if(!target)return;let p=target.parentElement,opened=false;while(p){if(p.tagName==='DETAILS'&&!p.open){p.open=true;opened=true;}p=p.parentElement;}if(opened)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
window.addEventListener('hashchange',revealHash);revealHash();
const form=root.querySelector('.ha-filter');if(!form)return;
const q=form.querySelector('#ha-q'),cat=form.querySelector('#ha-cat'),cards=[...root.querySelectorAll('.ha-card')],count=root.querySelector('.ha-count'),empty=root.querySelector('.ha-empty');
function norm(s){return String(s).toLowerCase().normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640\u0300-\u036f]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[أإآ]/g,'ا').replace(/[\u200c\u200d]/g,' ').replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x6f0)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660)).replace(/[–—-]/g,' ').replace(/\s+/g,' ').trim();}
const aliases=[
[/ibn-al-haytham/, 'ابن هیثم ابن الهیثم ابن‌هیثم حسن بن هیثم ابن‌الهیثم alhazen optics'],
[/al-muizz/, 'امام معز امام المعز معزالدین معز لدین الله al muizz al-muizz'],
[/reservoir-pen/, 'قلم خودنویس قلم مخزن دار قلم جوهردار fountain pen ink pen'],
[/tusi-/, 'خواجه نصیرالدین طوسی نصیر الدین طوسی خواجه نصیر نصیرالدین طوسی nasir al din al tusi'],
[/maragha/, 'خواجه نصیرالدین طوسی رصد خانه مراغه نجوم'],
[/ibn-yunus/, 'ابن یونس ابن‌یونس زیج نجوم astronomy'],
[/dar-al-ilm/, 'دارالعلم دار العلم دارالحکمه دار الحکمه'],
[/al-azhar/, 'دانشگاه الازهر جامع الازهر الازهر al azhar']
];
const indexed=cards.map(c=>{const href=c.querySelector('h3 a').getAttribute('href');const extra=aliases.filter(([p])=>p.test(href)).map(([,terms])=>terms).join(' ');return {c,hay:norm(c.dataset.search+' '+extra),category:c.dataset.category};});
function update(){const fa=document.documentElement.lang==='fa'||document.documentElement.lang.startsWith('fa-');q.placeholder=fa?q.dataset.placeholderFa:q.dataset.placeholderEn;const words=norm(q.value).split(' ').filter(Boolean);let n=0;indexed.forEach(({c,hay,category})=>{const match=(!cat.value||cat.value===category)&&words.every(w=>hay.includes(w));c.hidden=!match;if(match)n++;});count.textContent=fa?new Intl.NumberFormat('fa').format(n)+' موضوع از '+new Intl.NumberFormat('fa').format(cards.length)+' موضوع':n+' of '+cards.length+' topics';empty.hidden=n!==0;}
q.addEventListener('input',update);cat.addEventListener('change',update);form.addEventListener('submit',e=>{e.preventDefault();update();});form.addEventListener('reset',()=>requestAnimationFrame(()=>{update();q.focus();}));new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});form.hidden=false;update();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
