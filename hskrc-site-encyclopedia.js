/* HSKRC: shared knowledge-first presentation. No data, URLs, permissions or content
   are rewritten; original DOM content/controls are kept in place. */
(function () {
  "use strict";
  const READ = new Set([
    "hassan-sabbah.html","alamut.html","lambesar.html","navizarshah.html","shams-kelaye.html",
    "qostinlar.html","shirkuh.html","ilan.html","nasir-khusraw.html","qadi-al-numan.html",
    "abu-yaqub-al-sijistani.html","hamid-al-din-al-kirmani.html","ibn-sina.html",
    "sayed-nuruddin-ronaq-naderi.html","shamsuddin-khokushte.html","sayed-jafar-naderi.html",
    "sayed-sadat-mansoor-naderi.html","habibullah-hussaini.html","ismaili-introduction.html",
    "lakhshom-qala.html","lakhshom-heritage-project.html","founder.html","about.html",
    "privacy.html","terms.html","editorial-policy.html","project-overview.html",
    "academic-standards.html","research-priorities.html",
    "research-transparency.html","sustainability-learning.html","article.html","statement.html",
    "source.html","researcher.html","knowledge-node.html"
  ]);
  const LONG_DIRECTORY = new Set([
    "fatimids.html","ismaili-scientific-heritage.html","museum.html","archives.html",
    "women-ismaili.html","men-ismaili.html","imams-ismaili.html","afghanistan-ismaili-heritage.html",
    "ismaili-fortresses.html","alamut-knowledge-base.html","research-community.html",
    "community-impact.html","heritage-map.html","management.html","collections.html","desk.html"
  ]);
  const SERVICE = new Set(["account.html","auth.html","reset-password.html","admin.html",
    "academic-admin.html","content-admin.html","statements-admin.html","unsubscribe.html",
    "404.html","contact.html","contribute.html","get-involved.html","support.html"]);
  const DYNAMIC_READ = new Set(["article.html","statement.html","source.html","researcher.html","knowledge-node.html"]);
  const NO_TOC = new Set(["academic-register.html"]);
  const HEAD_EXCLUDE = [
    "nav","footer","aside","form","dialog","[aria-hidden=true]",".scholarly-record",
    ".state-box",".modal",".hskrc-page-contents",".ha-card",".fc-card",".book-card",
    ".person-card",".entry-card",".catalog-record",".record",".v2-card",".mu-card",
    ".article-card",".profile-card",".card-grid",".grid > .card","[role=dialog]"
  ].join(",");
  const SECTION_EXCLUDE = [
    ".scholarly-record","nav","footer","aside","form","dialog",".hskrc-page-contents",
    ".ha-grid",".fc-grid",".book-grid",".people-grid",".catalog-shelf",".catalog-grid",
    ".card-grid",".results-grid",".record",".ha-card",".fc-card",".book-card",
    ".person-card",".entry-card",".mu-card",".v2-card"
  ].join(",");
  function fileName() {
    let path=location.pathname.split("/").filter(Boolean).pop() || "index.html";
    try { path=decodeURIComponent(path); } catch(_) {}
    return path.toLowerCase();
  }
  function modeFor(main,f) {
    if (main.classList.contains("hskrc-encyclopedia")) return "existing";
    if (f==="index.html" || f==="hskrc") return "home";
    if (SERVICE.has(f) || f.startsWith("share-") || f.endsWith("-admin.html")) return "service";
    if (READ.has(f) || location.pathname.includes("/generated-articles/") ||
      /^firqah-80-/.test(f) || /^research-digest-/.test(f) ||
      /^statement-\d/.test(f) || (f.startsWith("heritage-") && f!=="heritage-map.html")) return "reading";
    return "directory";
  }
  function language(main) {
    const fixed=document.body.dataset.fixedContentLanguage;
    const tag=fixed || main.getAttribute("lang") || document.documentElement.lang || "en";
    return /^(fa|prs|ar)(-|$)/i.test(tag) || (main.getAttribute("dir")==="rtl") ? "fa" : "en";
  }
  function visible(el) {
    if (!el || el.hidden || el.closest("[hidden]")) return false;
    const st=getComputedStyle(el);
    return st.display!=="none" && st.visibility!=="hidden" && el.getClientRects().length>0;
  }
  function label(el) {
    return (el.innerText || el.textContent || "").replace(/\s+/g," ").trim();
  }
  function idForHeading(h, ordinal, main) {
    if (h.id) return h.id;
    const section=h.closest("section,article");
    if (section && section!==main && section.id && section.querySelector("h2")===h) return section.id;
    let base=(h.getAttribute("data-en") || h.textContent || "section")
      .replace(/<[^>]+>/g," ").normalize("NFKC").toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,70);
    if (!base) base="section-"+ordinal;
    const root="hskrc-section-"+base;
    let id=root, i=2;
    while (document.getElementById(id) && document.getElementById(id)!==h) id=root+"-"+i++;
    h.id=id;
    return id;
  }
  function topLevelHeading(h,main) {
    if (h.closest(SECTION_EXCLUDE)) return false;
    const section=h.closest("section");
    if (!section || !main.contains(section)) return h.parentElement===main || h.parentElement?.parentElement===main;
    if (section.querySelector("h2")!==h) return false;
    // Repeated collection cards are not included in a directory's TOC.
    return !section.parentElement.closest("article.record,.ha-grid,.fc-grid,.book-grid,.people-grid,.catalog-shelf");
  }
  function getHeadings(main,mode) {
    if (mode==="reading") return Array.from(main.querySelectorAll("h2"))
      .filter(h=>visible(h)&&!h.closest(HEAD_EXCLUDE)&&label(h).length>0).slice(0,42);
    return Array.from(main.querySelectorAll("h2"))
      .filter(h=>visible(h)&&!h.closest(HEAD_EXCLUDE)&&topLevelHeading(h,main)&&label(h).length>0).slice(0,24);
  }
  function markTitle(main) {
    const h1=Array.from(main.querySelectorAll("h1")).find(visible);
    if (h1) {
      h1.classList.add("hskrc-site-title");
      const banner=h1.closest(".women-hero,.men-hero,.imam-hero");
      if(banner) banner.classList.add("hskrc-site-people-heading");
    }
    return h1;
  }
  function isJumpNav(main) {
    // Keep a purpose-built navigation in place; only add a new index when it
    // would provide substantial navigation beyond the existing local links.
    return Array.from(main.querySelectorAll("nav:not(.hskrc-page-contents)")).some(nav=>{
      return visible(nav) && nav.querySelectorAll('a[href^="#"]:not([href="#"])').length>=4;
    });
  }
  function createIndex(main, mode) {
    const box=document.createElement("details");
    box.className="hskrc-page-contents";
    box.open=mode==="reading" && matchMedia("(min-width: 1000px)").matches;
    const summary=document.createElement("summary");
    const nav=document.createElement("nav");
    const list=document.createElement("ol");
    nav.appendChild(list);
    box.append(summary,nav);
    box.addEventListener("click",e=>{
      if (e.target.closest("a[href^='#']") && matchMedia("(max-width: 999px)").matches) box.open=false;
    });
    return {box,summary,nav,list};
  }
  function positionIndex(index,main,h1,mode) {
    if (index.box.isConnected) return;
    let block=h1;
    while (block && block.parentElement!==main) block=block.parentElement;
    // For single-article shells, the index sits ahead of the whole article on
    // narrow displays, while the desktop grid puts it in a separate column.
    if (block && block!==main && block.nextElementSibling) block.after(index.box);
    else if (block && block!==main) block.before(index.box);
    else main.prepend(index.box);
  }
  function configureHeaderOffset() {
    const header=document.querySelector("body > .hskrc-global-header");
    if (!header) return;
    const sync=()=>document.documentElement.style.setProperty("--hs-header-offset",Math.ceil(header.getBoundingClientRect().height+18)+"px");
    sync();
    if (typeof ResizeObserver==="function") new ResizeObserver(sync).observe(header);
    else window.addEventListener("resize",sync,{passive:true});
  }
  function init(){
    const main=document.querySelector("main");
    if (!main || main.dataset.hsEncyclopedia) return;
    const f=fileName(),mode=modeFor(main,f);
    main.dataset.hsEncyclopedia=mode;
    document.body.classList.add("hskrc-site-ency","hskrc-site-"+mode);
    configureHeaderOffset();
    if (mode==="existing") return;
    markTitle(main);
    if (mode==="home") {
      // The introduction precedes the featured gallery for every language;
      // moving existing elements preserves their event listeners and links.
      const hero=main.querySelector(".hskrc-institution-hero");
      const welcome=hero?.querySelector(".hskrc-institution-welcome");
      const gallery=hero?.querySelector(".hskrc-feature-gallery");
      if (hero&&welcome&&gallery&&welcome.parentElement===hero&&gallery.parentElement===hero) hero.insertBefore(welcome,gallery);
      const search=main.querySelector("#hskrc-discovery");
      if (hero&&search&&hero.parentElement===search.parentElement) hero.after(search);
      Array.from(main.querySelectorAll("section > h2, .catalog-section-heading h2")).forEach(h=>h.classList.add("hskrc-site-section-heading"));
      return;
    }
    if (mode==="service") return;
    let index=null, signature="", queued=false, previousLanguage="";
    function refresh(){
      queued=false;
      const h1=markTitle(main);
      if (!h1) return;
      const lang=language(main);
      const heads=getHeadings(main,mode);
      heads.forEach(h=>h.classList.add("hskrc-site-section-heading"));
      const wants=(mode==="reading"&&!NO_TOC.has(f)) || (mode==="directory"&&LONG_DIRECTORY.has(f)&&!isJumpNav(main));
      if (!wants||heads.length<2){
        if (index?.box.isConnected) { index.box.remove(); main.classList.remove("hskrc-has-contents"); }
        signature=""; return;
      }
      const entries=heads.map((h,i)=>({id:idForHeading(h,i+1,main),text:label(h),lang:h.getAttribute("lang")||""}));
      const sig=JSON.stringify([lang,entries]);
      if (signature===sig && index?.box.isConnected) return;
      signature=sig;
      if (!index) index=createIndex(main,mode);
      const heading=lang==="fa"?"فهرست مطالب":"Contents";
      index.summary.textContent=heading;
      index.nav.setAttribute("aria-label",heading);
      index.box.dir=lang==="fa"?"rtl":"ltr";
      index.list.replaceChildren();
      entries.forEach(item=>{
        const li=document.createElement("li"), a=document.createElement("a");
        a.href="#"+encodeURIComponent(item.id);a.textContent=item.text;
        if(item.lang) a.lang=item.lang;
        li.appendChild(a);index.list.appendChild(li);
      });
      positionIndex(index,main,h1,mode);
      main.classList.add("hskrc-has-contents");
      main.style.setProperty("--hs-reading-rows",String(Math.max(1,[...main.children].filter(x=>x!==index.box&&x.tagName!=="SCRIPT"&&x.tagName!=="STYLE"&&x.tagName!=="NOSCRIPT").length)));
      previousLanguage=lang;
    }
    function schedule(){ if(!queued){queued=true; requestAnimationFrame(refresh);} }
    refresh();
    // Refresh labels when the existing language switch changes content.
    document.getElementById("hskrcGlobalLang")?.addEventListener("click",()=>{setTimeout(schedule,0);setTimeout(schedule,120);});
    window.addEventListener("storage",e=>{if(e.key==="hskrc_language") setTimeout(schedule,100);});
    new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:["lang","dir"]});
    if(DYNAMIC_READ.has(f)){
      new MutationObserver(records=>{
        if(records.some(r=>!(r.target.nodeType===1?r.target:r.target.parentElement)?.closest(".hskrc-page-contents"))) schedule();
      }).observe(main,{childList:true,subtree:true,characterData:true});
    }
    // Keep desktop contents open and mobile contents collapsed at breakpoints.
    const mq=matchMedia("(min-width: 1000px)");
    const change=e=>{if(index&&mode==="reading") index.box.open=e.matches;};
    if(mq.addEventListener)mq.addEventListener("change",change);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
