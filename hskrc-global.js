
(function(){
  "use strict";

  const LABELS = {
    en:{
      archives:"Archives", museum:"Digital museum", heritage:"Map & timeline", community:"Research community", participation:"Contribute", entries:"Entries", home:"Home", knowledge:"Knowledge Base", fatimids:"Fatimid era", library:"Library", articles:"Articles",
      researchers:"Researchers", sources:"Sources", explorer:"Explorer", people:"People", women:"Women", men:"Men", imams:"Imams", about:"About", founder:"Founder & CEO",
      impact:"Community Impact", sustainability:"Sustainability & Learning", involved:"Get Involved", support:"Support", contact:"Feedback", account:"Account", myAccount:"My Account", more:"More", lang:"فارسی", themeOn:"Dark", themeOff:"Light"
    },
    fa:{
      archives:"آرشیف", museum:"موزیم دیجیتال", heritage:"نقشه و خط زمانی", community:"جامعه پژوهشی", participation:"مشارکت عمومی", entries:"مدخل‌ها", home:"خانه", knowledge:"پایگاه دانش", fatimids:"فاطمیان", library:"کتابخانه", articles:"مقالات",
      researchers:"پژوهشگران", sources:"منابع", explorer:"کاوشگر", people:"شخصیت‌ها", women:"زنان", men:"مردان", imams:"امامان", about:"درباره", founder:"بنیان‌گذار و مدیرعامل",
      impact:"تأثیر اجتماعی", sustainability:"پایداری و آموزش", involved:"مشارکت", support:"حمایت", contact:"بازخورد", account:"حساب کاربری", myAccount:"حساب من", more:"بیشتر", lang:"English", themeOn:"تاریک", themeOff:"روشن"
    }
  };


  const storage = {
    getItem(key){ try { return window.localStorage.getItem(key); } catch (_) { return null; } },
    setItem(key,value){ try { window.localStorage.setItem(key,value); } catch (_) {} }
  };
  const THEME_KEY="hskrc_theme";

  function currentTheme(){
    const saved=storage.getItem(THEME_KEY);
    return saved==="dark" ? "dark" : "light";
  }

  function applyTheme(next, persist=true){
    const theme=next==="light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme",theme);
    document.documentElement.style.colorScheme=theme;
    if(persist) storage.setItem(THEME_KEY,theme);

    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute("content",theme==="light" ? "#ffffff" : "#111111");
  }

  // Light mode is the default HSKRC design; a saved dark preference is preserved.
  applyTheme(currentTheme(),false);

  function storedSessionActive(){
    try{
      const raw=storage.getItem("sb-uwuklryzxexpofcxrbnm-auth-token");
      if(!raw) return false;
      const data=JSON.parse(raw);

      const accessToken =
        data?.access_token ||
        data?.currentSession?.access_token ||
        data?.session?.access_token;

      const expiresAt =
        data?.expires_at ||
        data?.currentSession?.expires_at ||
        data?.session?.expires_at;

      if(!accessToken) return false;
      if(expiresAt && Number(expiresAt) * 1000 <= Date.now()) return false;

      return true;
    }catch(_){
      return false;
    }
  }

  function lang(){
    return storage.getItem("hskrc_language")==="fa" ? "fa" : "en";
  }

  function fileName(){
    const p=location.pathname.split("/").filter(Boolean).pop() || "index.html";
    return p.toLowerCase();
  }

  function sitePath(path){
    return location.pathname.includes("/generated-articles/")
      ? "../" + path
      : path;
  }

  function activeSection(){
    if(location.pathname.includes("/generated-articles/")) return "articles";
    const f=fileName();
    if(f.startsWith("firqah-80-")) return "people";
    if(f==="official-statements.html" || f.startsWith("statement-")) return "statements";
    if(f==="collections.html"){
      const key=location.hash.slice(1);
      return ["monthly","board","finance"].includes(key)?key:"media";
    }
    if(f==="desk.html"){
      const key=location.hash.slice(1);
      return ["review","join"].includes(key)?key:"desk";
    }
    if(f==="management.html") return "management";
    if(f==="editorial-policy.html") return "standards";
    if(f==="research-transparency.html") return "transparency";
    if(f==="afghanistan-ismaili-heritage.html") return "afghanistan";
    if(f==="archives.html") return "archives";
    if(f==="audiovisual.html") return "av";
    if(f==="museum.html") return "museum";
    if(f==="heritage-map.html") return "heritage";
    if(f==="research-community.html") return "community";
    if(f==="contribute.html") return "participation";
    if(f==="entries.html") return "entries";
    if(f==="index.html" || f==="hskrc") return "home";
    if(f==="library.html" || f==="book.html") return "library";
    if(f==="articles.html" || f==="article.html") return "articles";
    if(f==="researchers.html" || f==="researcher.html") return "researchers";
    if(f==="sources.html" || f==="source.html") return "sources";
    if(f==="research-explorer.html") return "explorer";
    if(f==="academic-register.html" || f==="academic-standards.html") return "academic";
    if(f==="women-ismaili.html") return "women";
    if(f==="men-ismaili.html") return "men";
    if(f==="imams-ismaili.html") return "imams";
    if(["people.html","ibn-sina.html","nasir-khusraw.html","qadi-al-numan.html","abu-yaqub-al-sijistani.html","hamid-al-din-al-kirmani.html"].includes(f)) return "people";
    if(["fatimids.html","fatimid-cairo.html","fatimid-al-azhar.html","fatimid-dar-al-ilm.html","fatimid-rulers.html","fatimid-cities.html","fatimid-scholars.html","fatimid-al-muayyad.html","fatimid-architecture.html","fatimid-al-hakim.html","fatimid-al-aqmar.html","fatimid-walls.html","fatimid-source-guide.html","fatimid-culture.html"].includes(f)) return "fatimids";
    if(f==="knowledge-node.html") return "knowledge";
    if(f==="about.html") return "about";
    if(f==="founder.html") return "founder";
    if(f==="community-impact.html") return "impact";
    if(f==="sustainability-learning.html") return "sustainability";
    if(f==="get-involved.html") return "involved";
    if(f==="support.html") return "support";
    if(f==="contact.html") return "contact";
    if(f==="account.html" || f==="auth.html") return "account";

    const knowledgePages=[
      "alamut-knowledge-base.html","hassan-sabbah.html","alamut.html","lambesar.html",
      "navizarshah.html","shams-kelaye.html","qostinlar.html","shirkuh.html","ilan.html"
    ];
    if(knowledgePages.includes(f)) return "knowledge";
    return "";
  }

  // One shared, bilingual information architecture for all public pages.
  const NAV_GROUPS = [
    {key:"collections", en:"Collections", fa:"مجموعه‌ها", links:[
      ["library","library.html","Digital library","کتابخانه دیجیتال"],
      ["archives","archives.html","Digital archive","آرشیف دیجیتال"],
      ["av","audiovisual.html","Audiovisual archive","آرشیف صوتی و ویدیویی"],
      ["media","collections.html#media","Media & manuscripts","رسانه و نسخه‌های خطی"],
      ["museum","museum.html","Digital museum","موزیم دیجیتال"],
      ["heritage","heritage-map.html","Map & timeline","نقشه و خط زمانی"],
      ["afghanistan","afghanistan-ismaili-heritage.html","Afghanistan heritage","میراث افغانستان"],
      ["entries","entries.html","Encyclopaedic entries","مدخل‌های دانشنامه‌ای"],
      ["people","people.html","Historical figures","شخصیت‌های تاریخی"],
      ["women","women-ismaili.html","Women","زنان"],
      ["men","men-ismaili.html","Men","مردان"],
      ["imams","imams-ismaili.html","Imams","امامان"],
      ["knowledge","alamut-knowledge-base.html","Alamut knowledge base","پایگاه دانش الموت"],
      ["fatimids","fatimids.html","Fatimid era","دورهٔ فاطمیان"]
    ]},
    {key:"research", en:"Research", fa:"پژوهش", links:[
      ["articles","articles.html","Articles & publications","مقالات و انتشارات"],
      ["desk","desk.html","Research desk","میز پژوهش"],
      ["explorer","research-explorer.html","Research explorer","کاوشگر پژوهش"],
      ["sources","sources.html","Source registry","بانک منابع"],
      ["researchers","researchers.html","Researchers","پژوهشگران"],
      ["review","desk.html#review","Peer review & submissions","داوری علمی و ارسال مقاله"],
      ["academic","academic-register.html","Research integrity","اعتبار پژوهشی"],
      ["management","management.html","Editorial workspace","محیط مدیریت و نشر"]
    ]},
    {key:"news", en:"News & statements", fa:"اخبار و بیانیه‌ها", links:[
      ["statements","official-statements.html","Official statements","بیانیه‌های رسمی"],
      ["monthly","collections.html#monthly","Monthly digest","خبرنامهٔ ماهانه"]
    ]},
    {key:"about", en:"About", fa:"درباره مرکز", links:[
      ["about","about.html","Mission & about HSKRC","مأموریت و معرفی مرکز"],
      ["founder","founder.html","Founder & CEO","بنیان‌گذار و مدیرعامل"],
      ["board","collections.html#board","Academic board","هیئت علمی"],
      ["finance","collections.html#finance","Public reports","گزارش‌های عمومی"],
      ["standards","editorial-policy.html","Editorial standards","معیارهای نشر"],
      ["transparency","research-transparency.html","Research transparency","شفافیت پژوهشی"],
      ["impact","community-impact.html","Community impact","تأثیر اجتماعی"],
      ["sustainability","sustainability-learning.html","Sustainability & learning","پایداری و آموزش"]
    ]},
    {key:"involved", en:"Get involved", fa:"مشارکت", links:[
      ["involved","get-involved.html","Ways to participate","راه‌های مشارکت"],
      ["participation","contribute.html","Contribute a source","ارسال منبع"],
      ["community","research-community.html","Research community","جامعه پژوهشی"],
      ["join","desk.html#join","Research collaboration","همکاری پژوهشی"],
      ["support","support.html","Support","حمایت"],
      ["contact","contact.html","Contact & feedback","تماس و بازخورد"]
    ]}
  ];

  // Long dropdowns use labelled, thematic columns rather than one long list.
  // The existing NAV_GROUPS remain the source of truth for every destination.
  const NAV_SECTIONS = {
    collections:[
      {en:"Library & archives",fa:"کتابخانه و آرشیف",keys:["library","archives","av","media","museum","heritage","afghanistan"]},
      {en:"History & people",fa:"تاریخ و شخصیت‌ها",keys:["entries","people","women","men","imams","knowledge","fatimids"]}
    ],
    research:[
      {en:"Research tools",fa:"ابزارهای پژوهش",keys:["desk","explorer","sources","researchers"]},
      {en:"Publications & review",fa:"انتشارات و داوری",keys:["articles","review","academic","management"]}
    ],
    about:[
      {en:"The centre",fa:"درباره مرکز",keys:["about","founder","impact","sustainability"]},
      {en:"Governance & reports",fa:"نشر و گزارش‌دهی",keys:["board","finance","standards","transparency"]}
    ]
  };

  function renderNavPanel(group, language){
    const linkMarkup=([key,href,en,fa])=>navLink(key,href,language==="fa"?fa:en);
    const sections=NAV_SECTIONS[group.key];
    if(!sections) return `<div class="hskrc-nav-panel">${group.links.map(linkMarkup).join("")}</div>`;
    const byKey=new Map(group.links.map(link=>[link[0],link]));
    const assigned=new Set(sections.flatMap(section=>section.keys));
    const extras=group.links.filter(link=>!assigned.has(link[0]));
    return `<div class="hskrc-nav-panel hskrc-nav-panel-wide">${sections.map((section,i)=>{
      const id=`hskrc-nav-section-${group.key}-${i}`;
      const links=section.keys.map(key=>byKey.get(key)).filter(Boolean);
      if(i===sections.length-1) links.push(...extras);
      return `<section class="hskrc-nav-section" aria-labelledby="${id}">
        <p class="hskrc-nav-section-label" id="${id}" data-en="${section.en}" data-fa="${section.fa}">${section[language]}</p>
        ${links.map(linkMarkup).join("")}
      </section>`;
    }).join("")}</div>`;
  }

  function navLink(key, href, label){
    const active=activeSection()===key;
    return `<a ${active ? 'aria-current="page"' : ""} class="hskrc-global-navlink${active ? " is-active" : ""}" data-hskrc-key="${key}" href="${sitePath(href)}">${label}</a>`;
  }

  function renderNavGroup(group){
    const language=lang();
    const selected=group.links.some(([key])=>activeSection()===key);
    return `<details class="hskrc-nav-group${selected?" is-current":""}" data-nav-group="${group.key}" name="hskrc-navigation">
      <summary>${group[language]}</summary>
      ${renderNavPanel(group,language)}
    </details>`;
  }

  function syncNavState(){
    const active=activeSection();
    document.querySelectorAll("#hskrcPrimaryNav [data-hskrc-key]").forEach(link=>{
      const on=link.dataset.hskrcKey===active;
      link.classList.toggle("is-active",on);
      if(on) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    });
    document.querySelectorAll("#hskrcPrimaryNav .hskrc-nav-group").forEach(group=>{
      group.classList.toggle("is-current",Boolean(group.querySelector(".is-active")));
    });
  }

  function renderHeader(){
    const L=LABELS[lang()];
    const loggedIn=storedSessionActive();
    const accountText=loggedIn ? L.myAccount : L.account;
    const accountHref=loggedIn ? sitePath("account.html") : sitePath("auth.html");
    const header=document.createElement("header");
    header.className="hskrc-global-header hskrc-institution-header";
    header.innerHTML=`
      <div class="hskrc-global-shell hskrc-masthead">
        <a class="hskrc-global-brand" href="${sitePath("index.html")}" aria-label="HSKRC Home">
          <img class="hskrc-global-emblem" src="${sitePath("assets/hskrc-logo.svg")}" alt="" width="52" height="52">
          <span class="hskrc-global-brandcopy">
            <strong>HSKRC</strong>
            <small data-en="Hassan Sabbah Knowledge &amp; Research Centre" data-fa="مرکز دانش و پژوهش حسن صباح">${lang()==="fa"?"مرکز دانش و پژوهش حسن صباح":"Hassan Sabbah Knowledge &amp; Research Centre"}</small>
          </span>
        </a>
        <div class="hskrc-global-actions">
          <a class="hskrc-utility-link" href="${sitePath("desk.html")}" data-en="Research desk" data-fa="میز پژوهش">${lang()==="fa"?"میز پژوهش":"Research desk"}</a>
          <a class="hskrc-utility-link" href="${sitePath("contact.html")}" data-en="Contact" data-fa="تماس">${lang()==="fa"?"تماس":"Contact"}</a>
          <a id="hskrcGlobalAccount" class="hskrc-global-account${activeSection()==="account"?" is-active":""}" href="${accountHref}">${accountText}</a>
          <button id="hskrcGlobalTheme" class="hskrc-global-theme" type="button" aria-pressed="${currentTheme()==="dark"}">
            <span class="hskrc-global-theme-icon" aria-hidden="true">${currentTheme()==="dark"?"☾":"☀"}</span>
            <span id="hskrcGlobalThemeLabel">${currentTheme()==="dark"?L.themeOn:L.themeOff}</span>
          </button>
          <button id="hskrcGlobalLang" class="hskrc-global-lang" type="button">${L.lang}</button>
        </div>
      </div>
      <div class="hskrc-institution-navband">
        <div class="hskrc-institution-navrow">
          <button class="hskrc-menu-toggle" id="hskrcMenuToggle" aria-expanded="false" aria-controls="hskrcPrimaryNav" type="button">${lang()==="fa"?"منو":"Menu"} <span aria-hidden="true">☰</span></button>
          <nav id="hskrcPrimaryNav" class="hskrc-global-nav hskrc-grouped-nav" dir="${lang()==="fa"?"rtl":"ltr"}" aria-label="${lang()==="fa"?"منوی اصلی":"Primary navigation"}">
            ${navLink("home","index.html",L.home)}
            ${NAV_GROUPS.map(renderNavGroup).join("")}
          </nav>
          <a class="hskrc-institution-search" href="${sitePath("research-explorer.html")}" aria-label="${lang()==="fa"?"جست‌وجو":"Search"}"><span class="hskrc-search-glyph" aria-hidden="true"></span><span data-en="Search" data-fa="جست‌وجو">${lang()==="fa"?"جست‌وجو":"Search"}</span></a>
        </div>
      </div>`;
    document.body.insertBefore(header,document.body.firstChild);
    const main=document.querySelector("main");
    if(main){
      if(!main.id) main.id="hskrcMain";
      main.tabIndex=-1;
      const skip=document.createElement("a");
      skip.className="hskrc-skip-link";skip.href="#"+main.id;
      skip.textContent=lang()==="fa"?"رفتن به محتوا":"Skip to content";
      document.body.insertBefore(skip,header);
    }
    document.body.classList.add("hskrc-shared-ready","hskrc-nav-grouped");
  }

  function renderFooter(){
    const fa=lang()==="fa";
    let footer=document.querySelector(".hskrc-global-footer");
    if(!footer){footer=document.createElement("footer");footer.className="hskrc-global-footer";document.body.appendChild(footer);}
    const links=[
      ["collections.html","Media & public records","رسانه و اسناد عمومی"],["desk.html","Research desk","میز پژوهش"],["archives.html","Digital archive","آرشیف دیجیتال"],["museum.html","Digital museum","موزیم دیجیتال"],["heritage-map.html","Map and timeline","نقشه و خط زمانی"],["research-community.html","Research community","جامعه پژوهشی"],["contribute.html","Public contribution","مشارکت عمومی"],
      ["entries.html","Encyclopaedic entries","مدخل‌های دانشنامه‌ای"],["library.html","Digital library","کتابخانه دیجیتال"],["articles.html","Articles & research","مقالات و پژوهش"],
      ["afghanistan-ismaili-heritage.html","Afghanistan Heritage","میراث افغانستان"],["people.html","Historical figures","شخصیت‌های تاریخی"],["sources.html","Sources","منابع"],
      ["about.html","About HSKRC","درباره HSKRC"],["project-overview.html","Project overview","نمای کلی پروژه"],
      ["get-involved.html","Contribute","مشارکت"],["contact.html","Contact & feedback","تماس و بازخورد"],
      ["research-transparency.html","Research transparency","شفافیت پژوهشی"],["academic-register.html","Research status","اعتبار پژوهشی"],["academic-standards.html","Research standards","معیارهای علمی"],["editorial-policy.html","Editorial policy","سیاست نشر"],["privacy.html","Privacy","حریم خصوصی"],["terms.html","Terms","شرایط استفاده"]
    ];
    const footerGroups=[
      {en:"Collections & heritage",fa:"مجموعه‌ها و میراث",indices:[0,2,3,4,7,8,10,11]},
      {en:"Research & participation",fa:"پژوهش و مشارکت",indices:[1,5,6,9,12,15,16]},
      {en:"About & governance",fa:"معرفی و اداره مرکز",indices:[13,14,17,18,19,20,21,22]}
    ];
    footer.classList.add("hskrc-institution-footer");
    footer.innerHTML=`<div class="hskrc-global-footer-inner">
      <div class="hskrc-footer-intro"><a class="hskrc-footer-brand" href="${sitePath("index.html")}"><img src="${sitePath("assets/hskrc-logo.svg")}" alt="" width="48" height="48"><strong>HSKRC</strong></a><p>${fa?"مرکز مستقل دانش و پژوهش حسن صباح؛ تحقیقات علمی، گردآوری منابع و مستندسازی میراث فکری.":"Hassan Sabbah Knowledge & Research Centre. Independent research, source collection and documentation of intellectual heritage."}</p>
      <a class="hskrc-global-founder" href="${sitePath("founder.html")}">${fa?"بنیان‌گذار و مدیرعامل: کمال برلاس":"Founded by Kamal Barlas"}</a></div>
      <nav class="hskrc-footer-links" aria-label="${fa?"پیوندهای پایانی":"Footer navigation"}">${footerGroups.map(group=>`<div class="hskrc-footer-group"><h3>${fa?group.fa:group.en}</h3>${group.indices.map(index=>{const [url,en,per]=links[index];return `<a href="${sitePath(url)}">${fa?per:en}</a>`;}).join("")}</div>`).join("")}</nav>
      <div class="hskrc-global-copy">© ${new Date().getFullYear()} HSKRC · ${fa?"تمام حقوق محفوظ است.":"All rights reserved."}</div></div>`;
  }

  function legacyLanguageButton(){
    const candidates=[
      document.getElementById("languageToggle"),
      document.getElementById("languageButton"),
      document.getElementById("lang")
    ].filter(Boolean);
    return candidates.find(el => el.id!=="hskrcGlobalLang") || null;
  }

  function fallbackApplyLanguage(next){
    storage.setItem("hskrc_language",next);
    const fixed=document.body?.dataset?.fixedContentLanguage;
    const pageLang=fixed || next;
    document.documentElement.lang=pageLang;
    document.documentElement.dir=pageLang==="fa" ? "rtl" : "ltr";
    document.querySelectorAll("[data-en][data-fa]").forEach(el=>{
      const val=next==="fa" ? el.getAttribute("data-fa") : el.getAttribute("data-en");
      if(val!==null) el.textContent=val;
    });
  }

  function syncGlobalLabels(){
    const L=LABELS[lang()];
    const language=lang();
    document.querySelectorAll(".hskrc-institution-header [data-en][data-fa]").forEach(el=>el.textContent=el.dataset[language]);
    const search=document.querySelector(".hskrc-institution-search");
    if(search) search.setAttribute("aria-label",language==="fa"?"جست‌وجو":"Search");
    const home=document.querySelector('#hskrcPrimaryNav [data-hskrc-key="home"]');
    if(home) home.textContent=L.home;
    NAV_GROUPS.forEach(group=>{
      const details=document.querySelector(`#hskrcPrimaryNav [data-nav-group="${group.key}"]`);
      if(!details) return;
      details.querySelector("summary").textContent=group[language];
      details.querySelectorAll(".hskrc-nav-section-label").forEach(label=>{
        label.textContent=language==="fa"?label.dataset.fa:label.dataset.en;
      });
      group.links.forEach(([key,href,en,fa])=>{
        const link=details.querySelector(`[data-hskrc-key="${key}"]`);
        if(link) link.textContent=language==="fa"?fa:en;
      });
    });
    const b=document.getElementById("hskrcGlobalLang");
    if(b) b.textContent=L.lang;
    const menu=document.getElementById("hskrcMenuToggle");
    if(menu) menu.firstChild.textContent=lang()==="fa"?"منو ":"Menu ";
    const skip=document.querySelector(".hskrc-skip-link");
    if(skip) skip.textContent=lang()==="fa"?"رفتن به محتوا":"Skip to content";
    document.querySelectorAll("[data-placeholder-en][data-placeholder-fa]").forEach(el=>el.placeholder=el.dataset[lang()==="fa"?"placeholderFa":"placeholderEn"]);
    const nav=document.getElementById("hskrcPrimaryNav");
    if(nav){
      nav.dir=lang()==="fa"?"rtl":"ltr";
      nav.closest(".hskrc-global-header").dir=nav.dir;
      nav.setAttribute("aria-label",lang()==="fa"?"منوی اصلی":"Primary navigation");
    }
    renderFooter();
    document.querySelector(".hskrc-global-footer").dir=lang()==="fa"?"rtl":"ltr";
    syncAccount();
    syncThemeButton();
  }

  function syncThemeButton(){
    const btn=document.getElementById("hskrcGlobalTheme");
    const label=document.getElementById("hskrcGlobalThemeLabel");
    if(!btn || !label) return;
    const dark=currentTheme()==="dark";
    const L=LABELS[lang()];
    const icon=btn.querySelector(".hskrc-global-theme-icon");
    label.textContent=dark ? L.themeOn : L.themeOff;
    if(icon) icon.textContent=dark ? "☾" : "☀";
    btn.setAttribute("aria-pressed",String(dark));
    btn.setAttribute("aria-label",lang()==="fa" ? (dark ? "فعال‌کردن حالت روشن" : "فعال‌کردن حالت تاریک") : (dark ? "Turn dark mode off" : "Turn dark mode on"));
  }

  function bindTheme(){
    const btn=document.getElementById("hskrcGlobalTheme");
    if(!btn) return;
    syncThemeButton();
    btn.addEventListener("click",()=>{
      const next=currentTheme()==="dark" ? "light" : "dark";
      applyTheme(next,true);
      syncThemeButton();
    });
  }

  function bindLanguage(){
    const btn=document.getElementById("hskrcGlobalLang");
    if(!btn) return;
    btn.addEventListener("click",()=>{
      const old=legacyLanguageButton();
      if(old){
        old.click();
      }else{
        fallbackApplyLanguage(lang()==="fa" ? "en" : "fa");
      }
      setTimeout(syncGlobalLabels,0);
      setTimeout(syncGlobalLabels,80);
    });
  }

  function bindGroupedNavigation(){
    const groups=[...document.querySelectorAll("#hskrcPrimaryNav .hskrc-nav-group")];
    const closeGroups=(except=null)=>groups.forEach(group=>{
      if(group!==except) group.open=false;
    });
    groups.forEach(group=>group.addEventListener("toggle",()=>{
      if(group.open) closeGroups(group);
    }));
    document.addEventListener("click",event=>{
      if(!event.target.closest(".hskrc-nav-group")) closeGroups();
    });
    document.addEventListener("keydown",event=>{
      if(event.key!=="Escape") return;
      const open=groups.find(group=>group.open);
      if(open){
        event.preventDefault();
        open.open=false;
        open.querySelector("summary").focus();
      }
    });
    window.addEventListener("hashchange",syncNavState);
    return closeGroups;
  }

  async function syncAccount(){
    const a=document.getElementById("hskrcGlobalAccount");
    if(!a) return;

    const L=LABELS[lang()];

    // Fast path: Supabase persists the login session in localStorage.
    // This works even on static pages that do not load the Supabase SDK.
    if(storedSessionActive()){
      a.href=sitePath("account.html");
      a.textContent=L.myAccount;
      return;
    }

    a.href=sitePath("auth.html");
    a.textContent=L.account;


  }

  function addPageClass(){
    const sec=activeSection();
    if(sec) document.body.classList.add(`hskrc-page-${sec}`);
  }

  function init(){
    if(document.querySelector("body > .hskrc-global-header")) return;
    addPageClass();
    renderHeader();
    if(!legacyLanguageButton() && document.querySelector("main [data-en][data-fa]")) fallbackApplyLanguage(lang());
    renderFooter();
    syncGlobalLabels();
    bindLanguage();
    bindTheme();
    const closeGroups=bindGroupedNavigation();
    const menuToggle=document.getElementById("hskrcMenuToggle");
    const primaryNav=document.getElementById("hskrcPrimaryNav");
    const closeMenu=()=>{menuToggle.setAttribute("aria-expanded","false");primaryNav.classList.remove("is-open");closeGroups();};
    primaryNav.addEventListener("click",e=>{if(e.target.closest("a[href]")) closeMenu();});
    window.matchMedia("(max-width: 760px)").addEventListener("change",closeMenu);
    menuToggle.addEventListener("click",()=>{
      const open=menuToggle.getAttribute("aria-expanded")!=="true";
      menuToggle.setAttribute("aria-expanded",String(open));primaryNav.classList.toggle("is-open",open);
      if(!open) closeGroups();
    });
    document.addEventListener("keydown",e=>{
      if(!e.defaultPrevented && e.key==="Escape" && menuToggle.getAttribute("aria-expanded")==="true"){
        menuToggle.setAttribute("aria-expanded","false");primaryNav.classList.remove("is-open");menuToggle.focus();
      }
    });
    syncAccount();

    window.addEventListener("storage",(e)=>{
      if(e.key==="hskrc_language"){
        if(!legacyLanguageButton()) fallbackApplyLanguage(lang());
        else if(document.documentElement.lang!==lang()) return;
        syncGlobalLabels();
        syncAccount();
      }
      if(e.key===THEME_KEY){
        applyTheme(currentTheme(),false);
        syncThemeButton();
      }
    });
  }

  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",init,{once:true});
  }else{
    init();
  }
})();


/* =========================================================
   HSKRC SAME-TAB INTERNAL NAVIGATION
   Force normal clicks on internal HSKRC links to stay in the
   current browser tab. External source links are unaffected.
   ========================================================= */
document.addEventListener("click", function(event) {
  if (event.defaultPrevented) return;
  if (event.button !== 0) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const anchor = event.target.closest("a[href]");
  if (!anchor) return;

  const rawHref = anchor.getAttribute("href");
  if (!rawHref) return;

  if (
    rawHref.startsWith("#") ||
    rawHref.startsWith("mailto:") ||
    rawHref.startsWith("tel:") ||
    rawHref.startsWith("javascript:")
  ) {
    return;
  }

  let url;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch (_) {
    return;
  }

  const sameOrigin = url.origin === window.location.origin;
  const insideHSKRC = url.pathname.includes("/HSKRC/");

  if (sameOrigin && insideHSKRC) {
    event.preventDefault();
    window.location.assign(url.href);
  }
}, true);


/* =========================================================
   HSKRC SEO HELPERS
   Shared canonical/metadata utilities for dynamic pages.
   ========================================================= */
(function(){
  "use strict";

  const SITE_URL = "https://hskrc.org";

  window.HSKRCArticleUrl = function(article){
    if(!article || !article.id) return "articles.html";
    const slug = String(article.title || "")
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 90);
    const stem = slug ? `${slug}-${String(article.id).slice(0,8)}` : String(article.id);
    return `generated-articles/${stem}.html`;
  };

  function upsertMeta(selector, attr, value, content){
    let el = document.head.querySelector(selector);
    if(!el){
      el = document.createElement("meta");
      el.setAttribute(attr, value);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content || "");
    return el;
  }

  function setCanonical(url){
    let el = document.head.querySelector('link[rel="canonical"]');
    if(!el){
      el = document.createElement("link");
      el.rel = "canonical";
      document.head.appendChild(el);
    }
    el.href = url;
  }

  window.HSKRCSEO = {
    setDynamic(options){
      if(!options) return;

      const title = options.title || "HSKRC";
      const description = String(options.description || "Hassan Sabbah Knowledge & Research Centre")
        .replace(/\s+/g," ")
        .trim()
        .slice(0, 180);
      const canonical = options.canonical || window.location.href.split("#")[0];
      const lang = document.documentElement.lang || "en";

      document.title = title;
      setCanonical(canonical);

      upsertMeta('meta[name="description"]',"name","description",description);
      upsertMeta('meta[property="og:type"]',"property","og:type",options.ogType || "website");
      upsertMeta('meta[property="og:site_name"]',"property","og:site_name","HSKRC");
      upsertMeta('meta[property="og:title"]',"property","og:title",title);
      upsertMeta('meta[property="og:description"]',"property","og:description",description);
      upsertMeta('meta[property="og:url"]',"property","og:url",canonical);
      const socialImage = options.image || (SITE_URL + "/hskrc-social-preview.png");
      upsertMeta('meta[property="og:image"]',"property","og:image",socialImage);
      upsertMeta('meta[property="og:image:alt"]',"property","og:image:alt","HSKRC — Hassan Sabbah Knowledge & Research Centre");
      upsertMeta('meta[name="twitter:card"]',"name","twitter:card","summary_large_image");
      upsertMeta('meta[name="twitter:title"]',"name","twitter:title",title);
      upsertMeta('meta[name="twitter:description"]',"name","twitter:description",description);
      upsertMeta('meta[name="twitter:image"]',"name","twitter:image",socialImage);

      const pageId = canonical + "#webpage";
      const entity = options.entity ? {...options.entity} : null;
      if(entity && !entity["@id"]) entity["@id"] = canonical + "#entity";
      if(entity && !entity.url) entity.url = canonical;

      const page = {
        "@type": options.pageType || "WebPage",
        "@id": pageId,
        "url": canonical,
        "name": title,
        "description": description,
        "inLanguage": lang,
        "isPartOf": {"@id": SITE_URL + "/#website"},
        "publisher": {"@id": SITE_URL + "/#organization"}
      };
      if(entity) page.mainEntity = {"@id": entity["@id"]};

      const graph = [
        page,
        ...(entity ? [entity] : []),
        {
          "@type":"Organization",
          "@id":SITE_URL + "/#organization",
          "name":"HSKRC",
          "alternateName":"Hassan Sabbah Knowledge & Research Centre",
          "url":SITE_URL + "/",
          "founder":{"@id":SITE_URL + "/founder.html#kamal-barlas"}
        },
        {
          "@type":"Person",
          "@id":SITE_URL + "/founder.html#kamal-barlas",
          "name":"Kamal Barlas",
          "alternateName": ["کمال برلاس"],
          "jobTitle":["Founder","Chief Executive Officer"],
          "url":SITE_URL + "/founder.html",
          "worksFor":{"@id":SITE_URL + "/#organization"}
        },
        {
          "@type":"WebSite",
          "@id":SITE_URL + "/#website",
          "url":SITE_URL + "/",
          "name":"HSKRC",
          "alternateName":"Hassan Sabbah Knowledge & Research Centre",
          "publisher":{"@id":SITE_URL + "/#organization"}
        }
      ];

      let holder = document.getElementById("hskrcDynamicStructuredData");
      if(!holder){
        holder = document.createElement("script");
        holder.id = "hskrcDynamicStructuredData";
        holder.type = "application/ld+json";
        document.head.appendChild(holder);
      }
      holder.textContent = JSON.stringify({"@context":"https://schema.org","@graph":graph});
    }
  };
})();


