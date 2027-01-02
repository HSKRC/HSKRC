
(function(){
  "use strict";

  const LABELS = {
    en:{
      archives:"Archives", museum:"Digital museum", heritage:"Map & timeline", community:"Research community", participation:"Contribute", entries:"Entries", home:"Home", knowledge:"Knowledge Base", fatimids:"Fatimid era", library:"Library", articles:"Articles",
      researchers:"Researchers", sources:"Sources", explorer:"Explorer", people:"People", women:"Women", men:"Men", imams:"Imams", about:"About", founder:"Founder & CEO",
      impact:"Community Impact", sustainability:"Sustainability & Learning", involved:"Get Involved", support:"Support", contact:"Feedback", account:"Account", myAccount:"My Account", more:"More", lang:"فارسی"
    },
    fa:{
      archives:"آرشیف", museum:"موزیم دیجیتال", heritage:"نقشه و خط زمانی", community:"جامعه پژوهشی", participation:"مشارکت عمومی", entries:"مدخل‌ها", home:"خانه", knowledge:"پایگاه دانش", fatimids:"فاطمیان", library:"کتابخانه", articles:"مقالات",
      researchers:"پژوهشگران", sources:"منابع", explorer:"کاوشگر", people:"شخصیت‌ها", women:"زنان", men:"مردان", imams:"امامان", about:"درباره", founder:"بنیان‌گذار و مدیرعامل",
      impact:"تأثیر اجتماعی", sustainability:"پایداری و آموزش", involved:"مشارکت", support:"حمایت", contact:"بازخورد", account:"حساب کاربری", myAccount:"حساب من", more:"بیشتر", lang:"English"
    }
  };


  const storage = {
    getItem(key){ try { return window.localStorage.getItem(key); } catch (_) { return null; } },
    setItem(key,value){ try { window.localStorage.setItem(key,value); } catch (_) {} }
  };
  // HSKRC uses a single light appearance. Replace old saved dark preferences.
  const THEME_KEY="hskrc_theme";
  function enforceLightTheme(){
    document.documentElement.setAttribute("data-theme","light");
    document.documentElement.style.colorScheme="light";
    if(storage.getItem(THEME_KEY)!=="light") storage.setItem(THEME_KEY,"light");
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute("content","#fdfcf8");
  }
  enforceLightTheme();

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
    if(f==="research-priorities.html") return "priorities";
    if(f==="afghanistan-ismaili-heritage.html") return "afghanistan";
    if(f==="archives.html") return "archives";
    if(f==="ismaili-manuscripts.html") return "manuscripts";
    if(f==="ismaili-fortresses.html") return "fortresses";
    if(f.startsWith("fatimid-")) return "fatimids";
    if(f==="audiovisual.html") return "av";
    if(f==="museum.html") return "museum";
    if(f==="heritage-map.html") return "heritage";
    if(f==="research-community.html") return "community";
    if(f==="contribute.html") return "participation";
    if(f==="entries.html") return "entries";
    if(f==="index.html" || f==="hskrc") return "home";
    if(f==="library.html" || f==="book.html") return "library";
    if(f==="articles.html" || f==="article.html") return "articles";
    if(f==="ismaili-scientific-heritage.html" || f.startsWith("heritage-") && f!=="heritage-map.html") return "scientificHeritage";
    if(f==="researchers.html" || f==="researcher.html") return "researchers";
    if(f==="sources.html" || f==="source.html") return "sources";
    if(f==="research-explorer.html") return "explorer";
    if(f==="academic-register.html" || f==="academic-standards.html") return "academic";
    if(f==="women-ismaili.html") return "women";
    if(f==="men-ismaili.html") return "men";
    if(f==="imams-ismaili.html") return "imams";
    if(["people.html","ibn-sina.html","nasir-khusraw.html","qadi-al-numan.html","abu-yaqub-al-sijistani.html","hamid-al-din-al-kirmani.html"].includes(f)) return "people";
    if(["fatimids.html","fatimid-territorial-extent.html","fatimid-cairo.html","fatimid-al-azhar.html","fatimid-dar-al-ilm.html","fatimid-rulers.html","fatimid-cities.html","fatimid-scholars.html","fatimid-al-muayyad.html","fatimid-architecture.html","fatimid-al-hakim.html","fatimid-al-aqmar.html","fatimid-walls.html","fatimid-source-guide.html","fatimid-culture.html"].includes(f)) return "fatimids";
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
  {
    "key": "research",
    "en": "Research",
    "fa": "پژوهش",
    "links": [
      [
        "articles",
        "articles.html",
        "Articles & publications",
        "مقالات و انتشارات"
      ],
      [
        "priorities",
        "research-priorities.html",
        "Research priorities",
        "اولویت‌های پژوهشی"
      ],
      [
        "researchers",
        "researchers.html",
        "Researchers",
        "پژوهشگران"
      ],
      [
        "sources",
        "sources.html",
        "Source registry",
        "بانک منابع"
      ],
      [
        "desk",
        "desk.html",
        "Research desk",
        "میز پژوهش"
      ],
      [
        "explorer",
        "research-explorer.html",
        "Research explorer",
        "کاوشگر پژوهش"
      ],
      [
        "review",
        "desk.html#review",
        "Peer review & submissions",
        "داوری علمی و ارسال مقاله"
      ],
      [
        "academic",
        "academic-register.html",
        "Research integrity",
        "اعتبار پژوهشی"
      ],
      [
        "management",
        "management.html",
        "Editorial workspace",
        "محیط مدیریت و نشر"
      ]
    ]
  },
  {
    "key": "collections",
    "en": "Library & collections",
    "fa": "کتابخانه و مجموعه‌ها",
    "links": [
      [
        "library",
        "library.html",
        "Digital library",
        "کتابخانه دیجیتال"
      ],
      [
        "manuscripts",
        "ismaili-manuscripts.html",
        "Manuscript catalogue",
        "فهرست نسخه‌های خطی"
      ],
      [
        "archives",
        "archives.html",
        "Digital archive",
        "آرشیف دیجیتال"
      ],
      [
        "media",
        "collections.html#media",
        "Media & manuscripts",
        "رسانه و نسخه‌های خطی"
      ],
      [
        "museum",
        "museum.html",
        "Digital museum",
        "موزیم دیجیتال"
      ],
      [
        "av",
        "audiovisual.html",
        "Audiovisual archive",
        "آرشیف صوتی و ویدیویی"
      ]
    ]
  },
  {
    "key": "heritage",
    "en": "History & heritage",
    "fa": "تاریخ و میراث",
    "links": [
      [
        "entries",
        "entries.html",
        "Encyclopaedic entries",
        "مدخل‌های دانشنامه‌ای"
      ],
      [
        "knowledge",
        "alamut-knowledge-base.html",
        "Alamut knowledge base",
        "پایگاه دانش الموت"
      ],
      [
        "fatimids",
        "fatimids.html",
        "Fatimid era",
        "دورهٔ فاطمیان"
      ],
      [
        "afghanistan",
        "afghanistan-ismaili-heritage.html",
        "Afghanistan heritage",
        "میراث افغانستان"
      ],
      [
        "scientificHeritage",
        "ismaili-scientific-heritage.html",
        "Scientific heritage",
        "میراث علمی اسماعیلیان"
      ],
      [
        "fortresses",
        "ismaili-fortresses.html",
        "Historical fortresses",
        "قلعه‌های تاریخی"
      ],
      [
        "heritage",
        "heritage-map.html",
        "Map & timeline",
        "نقشه و خط زمانی"
      ],
      [
        "people",
        "people.html",
        "Historical figures",
        "شخصیت‌های تاریخی"
      ],
      [
        "imams",
        "imams-ismaili.html",
        "Imams",
        "امامان"
      ],
      [
        "women",
        "women-ismaili.html",
        "Women",
        "زنان"
      ],
      [
        "men",
        "men-ismaili.html",
        "Men",
        "مردان"
      ]
    ]
  },
  {
    "key": "news",
    "en": "News",
    "fa": "اخبار",
    "links": [
      [
        "statements",
        "official-statements.html",
        "Official statements",
        "بیانیه‌های رسمی"
      ],
      [
        "monthly",
        "collections.html#monthly",
        "Monthly digest",
        "خبرنامهٔ ماهانه"
      ]
    ]
  },
  {
    "key": "about",
    "en": "About & community",
    "fa": "درباره و جامعه",
    "links": [
      [
        "about",
        "about.html",
        "Mission & about HSKRC",
        "مأموریت و معرفی مرکز"
      ],
      [
        "founder",
        "founder.html",
        "Founder & CEO",
        "بنیان‌گذار و مدیرعامل"
      ],
      [
        "board",
        "collections.html#board",
        "Academic board",
        "هیئت علمی"
      ],
      [
        "impact",
        "community-impact.html",
        "Community impact",
        "تأثیر اجتماعی"
      ],
      [
        "sustainability",
        "sustainability-learning.html",
        "Sustainability & learning",
        "پایداری و آموزش"
      ],
      [
        "finance",
        "collections.html#finance",
        "Public reports",
        "گزارش‌های عمومی"
      ],
      [
        "standards",
        "editorial-policy.html",
        "Editorial standards",
        "معیارهای نشر"
      ],
      [
        "transparency",
        "research-transparency.html",
        "Research transparency",
        "شفافیت پژوهشی"
      ],
      [
        "involved",
        "get-involved.html",
        "Ways to participate",
        "راه‌های مشارکت"
      ],
      [
        "participation",
        "contribute.html",
        "Contribute a source",
        "ارسال منبع"
      ],
      [
        "community",
        "research-community.html",
        "Research community",
        "جامعه پژوهشی"
      ],
      [
        "join",
        "desk.html#join",
        "Research collaboration",
        "همکاری پژوهشی"
      ],
      [
        "support",
        "support.html",
        "Support",
        "حمایت"
      ],
      [
        "contact",
        "contact.html",
        "Contact & feedback",
        "تماس و بازخورد"
      ]
    ]
  }
];
  const NAV_SECTIONS = {
  "research": [
    {
      "en": "Research resources",
      "fa": "منابع پژوهشی",
      "keys": [
        "articles",
        "priorities",
        "researchers",
        "sources",
        "desk",
        "explorer"
      ]
    },
    {
      "en": "Publishing & review",
      "fa": "نشر و داوری",
      "keys": [
        "review",
        "academic",
        "management"
      ]
    }
  ],
  "collections": [
    {
      "en": "Library & manuscripts",
      "fa": "کتابخانه و نسخه‌های خطی",
      "keys": [
        "library",
        "manuscripts",
        "archives",
        "media"
      ]
    },
    {
      "en": "Digital collections",
      "fa": "مجموعه‌های دیجیتال",
      "keys": [
        "museum",
        "av"
      ]
    }
  ],
  "heritage": [
    {
      "en": "Historical studies",
      "fa": "مطالعات تاریخی",
      "keys": [
        "entries",
        "knowledge",
        "fatimids",
        "afghanistan",
        "scientificHeritage",
        "fortresses",
        "heritage"
      ]
    },
    {
      "en": "People",
      "fa": "شخصیت‌ها",
      "keys": [
        "people",
        "imams",
        "women",
        "men"
      ]
    }
  ],
  "news": [
    {
      "en": "Updates",
      "fa": "تازه‌ها",
      "keys": [
        "statements",
        "monthly"
      ]
    }
  ],
  "about": [
    {
      "en": "The centre",
      "fa": "درباره مرکز",
      "keys": [
        "about",
        "founder",
        "board",
        "impact",
        "sustainability"
      ]
    },
    {
      "en": "Governance",
      "fa": "اداره و شفافیت",
      "keys": [
        "finance",
        "standards",
        "transparency"
      ]
    },
    {
      "en": "Get involved",
      "fa": "مشارکت",
      "keys": [
        "involved",
        "participation",
        "community",
        "join",
        "support",
        "contact"
      ]
    }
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

  // Scoped, compact site navigation.
  function installMinimalNavigationStyle(){
    if(document.getElementById('hskrcMinimalNavStyle')) return;
    const style=document.createElement('style');
    style.id='hskrcMinimalNavStyle';
    style.textContent="\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header{--ih-surface:#fff;--ih-text:#183b34;--ih-muted:#5e7069;--ih-line:#e1e7e3;--ih-nav:#fff;--ih-nav-text:#183b34;--ih-nav-hover:#edf5f1;--ih-gold:#96733a;border-top:2px solid #a88a54!important;border-bottom:1px solid #dfe6e1!important;box-shadow:none!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-masthead{min-height:78px!important;padding:9px 0!important;width:min(1320px,calc(100% - 64px))!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-emblem{width:44px!important;height:44px!important;flex-basis:44px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-brandcopy strong{font-size:21px!important;letter-spacing:.07em!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-brandcopy small{font-size:12px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-actions :is(a,button){border:0!important;border-radius:0!important;font-size:14px!important;font-weight:500!important;padding:8px 12px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-actions :is(a,button):hover{background:#edf5f1!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-actions .hskrc-global-lang{border-inline-start:1px solid #dfe6e1!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-institution-navband{background:#fff!important;border-top:1px solid #e5ebe7!important;border-bottom:0!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-institution-navrow{width:min(1320px,calc(100% - 64px));min-height:49px;gap:16px}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav.hskrc-grouped-nav{gap:0!important;--hskrc-nav-selected:#edf5f1;--hskrc-nav-line:#e1e7e3;--hskrc-nav-accent:#96733a}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-group > summary{min-height:49px!important;padding:10px clamp(10px,1.65vw,24px)!important;font:550 15px/1.4 system-ui,Tahoma,sans-serif!important;color:#183b34!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-group:is([open],.is-current) > summary,html:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-group > summary:hover{background:#f1f6f3!important;box-shadow:inset 0 -2px #96733a!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-panel{padding:24px 28px!important;border:1px solid #dfe6e1!important;border-top:2px solid #96733a!important;box-shadow:0 14px 28px #17382f16!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:32px!important;max-height:min(65vh,550px)!important;background:#fff!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav [data-nav-group=\"about\"] .hskrc-nav-panel{grid-template-columns:repeat(3,minmax(0,1fr))!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav [data-nav-group=\"news\"] .hskrc-nav-panel{grid-template-columns:minmax(0,1fr)!important;width:min(100%,420px)!important;inset-inline-start:auto!important;inset-inline-end:0!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-section-label{font:650 13px/1.5 system-ui,Tahoma,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#65766f!important;padding:0 10px 10px!important;margin-bottom:7px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-section + .hskrc-nav-section{padding-inline-start:24px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-panel a.hskrc-global-navlink{font:500 15px/1.45 system-ui,Tahoma,sans-serif!important;min-height:42px!important;border:0!important;padding:8px 10px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-panel a.hskrc-global-navlink:is(:hover,.is-active){background:#edf5f1!important;color:#183b34!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-institution-search{color:#183b34!important;border-inline-start:1px solid #e1e7e3!important;padding:8px 10px 8px 18px!important;font-weight:550!important;background:transparent!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-institution-search:hover{background:#edf5f1!important}\n@media(max-width:1060px){html:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-masthead,html:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-institution-navrow{width:calc(100% - 32px)!important}html:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-group > summary{padding-inline:10px!important;font-size:14px!important}}\n@media(max-width:900px){\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-masthead{width:calc(100% - 24px)!important;min-height:66px!important;gap:8px!important;flex-wrap:nowrap!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-brand{gap:8px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-brandcopy strong{font-size:18px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-brandcopy small{display:none!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-emblem{width:36px!important;height:36px!important;flex-basis:36px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-actions .hskrc-utility-link{display:none!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-actions :is(a,button){padding:6px 8px!important;font-size:13px!important;min-height:44px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-institution-navrow{width:calc(100% - 24px)!important;min-height:46px;gap:0;flex-wrap:wrap}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-menu-toggle{display:flex!important;color:#183b34!important;background:transparent!important;border:0!important;margin:0!important;min-height:46px!important;font:550 15px/1.4 system-ui,Tahoma,sans-serif!important;order:0!important;align-items:center!important;gap:10px!important;box-shadow:none!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-institution-search{order:1!important;border:0!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav.hskrc-grouped-nav{display:none!important;width:100%!important;flex:1 0 100%!important;order:2!important;overflow:auto!important;max-height:65dvh!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav.hskrc-grouped-nav.is-open{display:grid!important;grid-template-columns:1fr!important;gap:0!important;padding:0 0 10px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-group > summary{justify-content:space-between!important;width:100%!important;height:auto!important;min-height:46px!important;padding:10px 8px!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-group[open] .hskrc-nav-panel{display:grid!important;position:static!important;width:100%!important;max-width:100%!important;grid-template-columns:1fr!important;gap:12px!important;padding:12px!important;max-height:none!important;overflow:visible!important;border:0!important;border-inline-start:2px solid #96733a!important;box-shadow:none!important}\nhtml:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header #hskrcPrimaryNav .hskrc-nav-section + .hskrc-nav-section{border-inline-start:0!important;border-block-start:1px solid #e1e7e3!important;padding-inline-start:0!important;padding-block-start:12px!important}\n}\n@media(max-width:360px){html:root[data-theme] body.hskrc-shared-ready > .hskrc-global-header.hskrc-institution-header.hskrc-minimal-header .hskrc-global-actions :is(a,button){padding:6px!important;font-size:12px!important}}\n";
    document.head.appendChild(style);
  }

  function renderHeader(){
    const L=LABELS[lang()];
    const loggedIn=storedSessionActive();
    const accountText=loggedIn ? L.myAccount : L.account;
    const accountHref=loggedIn ? sitePath("account.html") : sitePath("auth.html");
    const header=document.createElement("header");
    header.className="hskrc-global-header hskrc-institution-header hskrc-minimal-header";
    installMinimalNavigationStyle();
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
          <button id="hskrcGlobalLang" class="hskrc-global-lang" type="button">${L.lang}</button>
        </div>
      </div>
      <div class="hskrc-institution-navband">
        <div class="hskrc-institution-navrow">
          <button class="hskrc-menu-toggle" id="hskrcMenuToggle" aria-expanded="false" aria-controls="hskrcPrimaryNav" type="button">${lang()==="fa"?"منو":"Menu"} <span aria-hidden="true">☰</span></button>
          <nav id="hskrcPrimaryNav" class="hskrc-global-nav hskrc-grouped-nav" dir="${lang()==="fa"?"rtl":"ltr"}" aria-label="${lang()==="fa"?"منوی اصلی":"Primary navigation"}">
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
      ["research-transparency.html","Research transparency","شفافیت پژوهشی"],["academic-register.html","Research status","اعتبار پژوهشی"],["academic-standards.html","Research standards","معیارهای علمی"],["editorial-policy.html","Editorial policy","سیاست نشر"],["privacy.html","Privacy","حریم خصوصی"],["terms.html","Terms","شرایط استفاده"],["research-priorities.html","Research priorities","اولویت‌های پژوهشی"]
    ];
    const footerGroups=[
      {en:"Collections & heritage",fa:"مجموعه‌ها و میراث",indices:[0,2,3,4,7,8,10,11]},
      {en:"Research & participation",fa:"پژوهش و مشارکت",indices:[23,1,5,6,9,12,15,16]},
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
    const closeGroups=bindGroupedNavigation();
    const menuToggle=document.getElementById("hskrcMenuToggle");
    const primaryNav=document.getElementById("hskrcPrimaryNav");
    const closeMenu=()=>{menuToggle.setAttribute("aria-expanded","false");primaryNav.classList.remove("is-open");closeGroups();};
    primaryNav.addEventListener("click",e=>{if(e.target.closest("a[href]")) closeMenu();});
    window.matchMedia("(max-width: 900px)").addEventListener("change",closeMenu);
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
      if(e.key===THEME_KEY) enforceLightTheme();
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



/* HSKRC shared knowledge-centre reading and collection design. */
(function(){
  var current=document.currentScript;
  var origin=current&&current.src ? current.src : new URL(location.pathname.includes("/generated-articles/")?"../hskrc-global.js":"hskrc-global.js",location.href).href;
  if(!document.querySelector('link[data-hskrc-ency-site]')){
    var link=document.createElement('link');
    link.rel='stylesheet';link.href=new URL('hskrc-site-encyclopedia.css?v=20270101b',origin).href;link.setAttribute('data-hskrc-ency-site','');document.head.appendChild(link);
  }
  if(!document.querySelector('script[data-hskrc-ency-site]')){
    var script=document.createElement('script');
    script.src=new URL('hskrc-site-encyclopedia.js?v=20270101b',origin).href;script.defer=true;script.setAttribute('data-hskrc-ency-site','');document.head.appendChild(script);
  }
})();

/* HSKRC Web Analytics fallback for new public pages without the static beacon. */
(function(){
  "use strict";
  if(!["hskrc.org","www.hskrc.org"].includes(location.hostname)) return;
  const privatePages=new Set(["academic-admin.html","admin.html","content-admin.html","statements-admin.html","account.html","auth.html","unsubscribe.html"]);
  if(privatePages.has((location.pathname.split("/").pop()||"index.html").toLowerCase())) return;
  function ensureBeacon(){
    if(document.querySelector('script[src*="static.cloudflareinsights.com/beacon.min.js"]')) return;
    const script=document.createElement("script");
    script.src="https://static.cloudflareinsights.com/beacon.min.js";
    script.defer=true;
    script.setAttribute("data-cf-beacon","{\"token\":\"64eb5ce85bc34352b46b995fbba45cf8\"}");
    document.head.appendChild(script);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",ensureBeacon,{once:true});
  else ensureBeacon();
})();
