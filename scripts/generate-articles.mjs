import fs from "node:fs/promises";
import path from "node:path";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

const SITE_URL = "https://hskrc.org";
const OUTPUT_DIR = "generated-articles";

// Bilingual article generation is data-driven via language_code and translation_group. GA4 is embedded in every generated page.

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    "SUPABASE_URL or SUPABASE_ANON_KEY is missing."
  );
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function stripHtml(value = "") {
  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function makeDescription(article) {
  const text = stripHtml(
    article.excerpt ||
    article.content ||
    ""
  );

  if (!text) {
    return "Research article published by HSKRC.";
  }

  if (text.length <= 160) {
    return text;
  }

  return text.slice(0, 157).trimEnd() + "...";
}

function makeSlug(article) {
  const titleSlug = String(article.title || "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);

  if (titleSlug) {
    return `${titleSlug}-${article.id.slice(0, 8)}`;
  }

  return article.id;
}

function isoDate(value) {
  if (!value) return undefined;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date.toISOString();
}

function coverUrl(article) {
  if (!article.cover_path) {
    return null;
  }

  if (/^https?:\/\//i.test(article.cover_path)) {
    return article.cover_path;
  }

  const cleanPath = String(article.cover_path)
    .replace(/^\/+/, "");

  return (
    `${SUPABASE_URL}/storage/v1/object/public/` +
    `article-covers/${cleanPath}`
  );
}

function escapeMarkdownHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function markdownInline(value) {
  const links = [];
  let text = escapeMarkdownHtml(value);
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_match, label, url) => {
    const key = "@@LINK" + links.length + "@@";
    links.push('<a href="' + escapeMarkdownHtml(url) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>');
    return key;
  });
  text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*([^\*\n]+)\*(?!\*)/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
  text = text.replace(/(?<!["'=])https?:\/\/[^\s&lt;&]+/g, url => {
    const key = "@@LINK" + links.length + "@@";
    links.push('<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + url + '</a>');
    return key;
  });
  return text.replace(/@@LINK(\d+)@@/g, (_match, id) => links[Number(id)]);
}
function renderMarkdownBody(value) {
  const raw = String(value || "");
  // Leave already structured article HTML unchanged; convert plain Markdown only.
  if (!/^\s*#{1,6}\s/m.test(raw) || /<(?:h[1-6]|section|article|div)\b/i.test(raw)) return raw;
  const out = [];
  let paragraph = [];
  let list = null;
  function flushParagraph() {
    if (paragraph.length) {
      out.push("<p>" + markdownInline(paragraph.join(" ")) + "</p>");
      paragraph = [];
    }
  }
  function closeList() {
    if (list) { out.push("</" + list + ">"); list = null; }
  }
  for (const line of raw.replace(/\r\n/g, "\n").split("\n")) {
    const text = line.trim();
    if (!text) { flushParagraph(); closeList(); continue; }
    const heading = text.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      flushParagraph(); closeList();
      const n = Math.max(2, Math.min(6, heading[1].length));
      out.push("<h" + n + ">" + markdownInline(heading[2]) + "</h" + n + ">");
      continue;
    }
    const bullet = text.match(/^[-*]\s+(.+)$/);
    const numbered = text.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const tag = bullet ? "ul" : "ol";
      if (list !== tag) { closeList(); out.push("<" + tag + ">"); list = tag; }
      out.push("<li>" + markdownInline((bullet || numbered)[1]) + "</li>");
      continue;
    }
    if (text === "---") { flushParagraph(); closeList(); out.push("<hr>"); continue; }
    closeList(); paragraph.push(text);
  }
  flushParagraph(); closeList();
  return out.join("\n");
}

function linkRegisteredBibliography(html) {
  const references = [
    [/The Isma&#39;ilis: Their History and Doctrines/i, "HSKRC-SRC-0001"],
    [/Dustur al-munajjimin/i, "HSKRC-SRC-0007"],
    [/Wafi A\. Momin.+Texts, Scribes and Transmission/i, "HSKRC-SRC-0018"],
    [/Karim Javan.+Catalogue of Persian Manuscripts/i, "HSKRC-SRC-0020"],
    [/Institute of Ismaili Studies, Alamut/i, "HSKRC-SRC-0014"],
    [/Institute of Ismaili Studies, Ismaili Special Collections/i, "HSKRC-SRC-0019"],
    [/UNESCO, Charter on the Preservation of Digital Heritage/i, "HSKRC-SRC-0017"]
  ];
  return html.replace(/<li>([^<]+)<\/li>/g, (full, item) => {
    if (item.includes("sources.html#")) return full;
    const match = references.find(([pattern]) => pattern.test(item));
    return match ? '<li>' + item + ' <a href="../sources.html#' + match[1] + '" aria-label="HSKRC source record ' + match[1] + '">[' + match[1] + ']</a></li>' : full;
  });
}

function articleBody(content = "", language = "en") {
  const body = String(content || "");
  if (/class=["']editorial-note["']/.test(body) || body.includes("data-hskrc-editorial-status")) return body;
  const note = language === "fa"
    ? "یادداشت تحریریه: این مقاله در آرشیف HSKRC نشر شده است؛ داوری مستقل دانشگاهی برای این نسخه ثبت نشده است. ادعاهای تاریخی باید با منابع ذکرشده بررسی شوند و نظر نویسنده از سند اولیه تفکیک گردد."
    : "Editorial status: HSKRC archive article. No independent scholarly peer-review record is documented for this version. Historical claims should be checked against the cited sources and distinguished from interpretation.";
  return '<aside data-hskrc-editorial-status="unverified-review" style="padding:14px 18px;margin:16px 0;border:1px solid rgba(160,160,160,.3);border-radius:10px;font-size:.93em;line-height:1.7"><p>' + note + '</p><p><a href="../editorial-policy.html#evidence-levels">HSKRC evidence standards</a></p></aside>' + linkRegisteredBibliography(renderMarkdownBody(body));
}

function buildHtml(article, slug, translations = {}) {
  const canonical =
    `${SITE_URL}/${OUTPUT_DIR}/${slug}.html`;

  const title =
    article.title || "HSKRC Research Article";

  const description =
    makeDescription(article);

  const author =
    article.author || "HSKRC";

  const category =
    article.category || "Research";

  const published =
    isoDate(
      article.published_at ||
      article.created_at
    );

  const modified =
    isoDate(
      article.updated_at ||
      article.published_at ||
      article.created_at
    );

  const image =
    coverUrl(article);

  /*
    Prefer explicit translation metadata from
    Supabase. Fall back to script detection for
    legacy rows.
  */
  const lang =
    article.language_code === "fa" ||
    article.language_code === "en"
      ? article.language_code
      : (
          /[\u0600-\u06FF]/.test(
            `${title} ${description}`
          )
            ? "fa"
            : "en"
        );

  const dir =
    lang === "fa"
      ? "rtl"
      : "ltr";


  const alternateEn =
    translations.en
      ? `${SITE_URL}/${OUTPUT_DIR}/${makeSlug(translations.en)}.html`
      : null;


  const alternateFa =
    translations.fa
      ? `${SITE_URL}/${OUTPUT_DIR}/${makeSlug(translations.fa)}.html`
      : null;


  const languageSwitchHtml =
    (alternateEn || alternateFa)
      ? `<div class="article-language-pair notranslate" translate="no" aria-label="${lang === "fa" ? "زبان مقاله" : "Article language"}">
  ${alternateEn
    ? `<a class="notranslate ${lang === "en" ? "active" : ""}" translate="no" lang="en" href="${escapeHtml(alternateEn)}">English</a>`
    : `<span class="disabled" aria-disabled="true">English</span>`}
  ${alternateFa
    ? `<a class="notranslate ${lang === "fa" ? "active" : ""}" translate="no" lang="fa-AF" href="${escapeHtml(alternateFa)}">دری</a>`
    : `<span class="disabled" aria-disabled="true">دری</span>`}
</div>`
      : "";

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        "url": canonical,
        "name": `${title} | HSKRC`,
        "description": description,
        "inLanguage": lang,
        "isPartOf": {
          "@id": `${SITE_URL}/#website`
        },
        "mainEntity": {
          "@id": `${canonical}#article`
        },
        "publisher": {
          "@id": `${SITE_URL}/#organization`
        }
      },
      {
        "@type": "Article",
        "@id": `${canonical}#article`,
        "url": canonical,
        "headline": title,
        "description": description,
        "inLanguage": lang,
        "articleSection": category,
        "mainEntityOfPage": {
          "@id": `${canonical}#webpage`
        },
        "author": {
          "@type": "Organization",
          "name": author
        },
        "publisher": {
          "@id": `${SITE_URL}/#organization`
        },
        ...(published
          ? {
              "datePublished": published
            }
          : {}),
        ...(modified
          ? {
              "dateModified": modified
            }
          : {}),
        ...(image
          ? {
              "image": [image]
            }
          : {})
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        "name": "HSKRC",
        "alternateName":
          "Hassan Sabbah Knowledge & Research Centre",
        "url": `${SITE_URL}/`,
        "founder": {
          "@id":
            `${SITE_URL}/founder.html#kamal-barlas`
        }
      },
      {
        "@type": "Person",
        "@id":
          `${SITE_URL}/founder.html#kamal-barlas`,
        "name": "Kamal Barlas",
        "alternateName": ["کمال برلاس"],
        "jobTitle": [
          "Founder",
          "Chief Executive Officer"
        ],
        "url":
          `${SITE_URL}/founder.html`,
        "worksFor": {
          "@id":
            `${SITE_URL}/#organization`
        }
      },
      {
        "@type": "WebSite",
        "@id":
          `${SITE_URL}/#website`,
        "url":
          `${SITE_URL}/`,
        "name":
          "HSKRC",
        "alternateName":
          "Hassan Sabbah Knowledge & Research Centre",
        "publisher": {
          "@id":
            `${SITE_URL}/#organization`
        }
      }
    ]
  };

  const schemaJson =
    JSON.stringify(schema)
      .replace(/</g, "\\u003c");

  const publishedText =
    published
      ? new Date(
          published
        ).toLocaleDateString(
          lang === "fa"
            ? "fa-AF-u-ca-gregory"
            : "en-AU",
          {
            calendar: "gregory",
            year: "numeric",
            month: "long",
            day: "numeric"
          }
        )
      : "";

  return `<!doctype html>
<html lang="${lang}" dir="${dir}" data-theme="light">
<head><meta name="color-scheme" content="light">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-J5SGW38HSK"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-J5SGW38HSK');
</script>


<meta charset="utf-8">

<meta name="google" content="notranslate">
<meta http-equiv="Content-Language" content="en, fa">

<meta
  name="viewport"
  content="width=device-width,initial-scale=1"
>

<title>${escapeHtml(title)} | HSKRC</title>

<meta
  name="description"
  content="${escapeHtml(description)}"
>

<meta
  name="robots"
  content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
>

<meta
  name="author"
  content="HSKRC"
>

<link
  rel="canonical"
  href="${escapeHtml(canonical)}"
>

${alternateEn
  ? `<link rel="alternate" hreflang="en" href="${escapeHtml(alternateEn)}">`
  : ""}
${alternateFa
  ? `<link rel="alternate" hreflang="fa" href="${escapeHtml(alternateFa)}">`
  : ""}
<link rel="alternate" hreflang="x-default" href="${escapeHtml(alternateEn || alternateFa || canonical)}">

<meta
  property="og:type"
  content="article"
>

<meta
  property="og:site_name"
  content="HSKRC"
>

<meta
  property="og:title"
  content="${escapeHtml(title)} | HSKRC"
>

<meta
  property="og:description"
  content="${escapeHtml(description)}"
>

<meta
  property="og:url"
  content="${escapeHtml(canonical)}"
>

${image
  ? `<meta
  property="og:image"
  content="${escapeHtml(image)}"
>`
  : ""}

${published
  ? `<meta
  property="article:published_time"
  content="${escapeHtml(published)}"
>`
  : ""}

${modified
  ? `<meta
  property="article:modified_time"
  content="${escapeHtml(modified)}"
>`
  : ""}

<meta
  property="article:section"
  content="${escapeHtml(category)}"
>

<meta
  name="twitter:card"
  content="${image
    ? "summary_large_image"
    : "summary"}"
>

<meta
  name="twitter:title"
  content="${escapeHtml(title)} | HSKRC"
>

<meta
  name="twitter:description"
  content="${escapeHtml(description)}"
>

${image
  ? `<meta
  name="twitter:image"
  content="${escapeHtml(image)}"
>`
  : ""}

<link
  rel="stylesheet"
  href="../hskrc-global.css?v=20261228-light-only"
>

<script type="application/ld+json">
${schemaJson}
</script>

<style>

body {
  margin: 0;
  background: #0d1117;
  color: #f1f5f9;
  font-family:
    Inter,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    Arial,
    sans-serif;
  line-height: 1.75;
}

html[dir="rtl"] body {
  font-family:
    Tahoma,
    Arial,
    sans-serif;
}

.wrap {
  max-width: 1000px;
  margin: auto;
  padding: 24px;
}

header {
  border-bottom:
    1px solid
    rgba(255,255,255,.10);
}

nav {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  align-items: center;
}

nav a,
footer a {
  color: #f1f5f9;
  text-decoration: none;
}

nav a:hover,
footer a:hover {
  text-decoration: underline;
}

.brand {
  font-weight: 800;
  margin-right: auto;
}

html[dir="rtl"] .brand {
  margin-right: 0;
  margin-left: auto;
}

article {
  max-width: 850px;
  margin: 50px auto;
}

h1 {
  line-height: 1.18;
  font-size:
    clamp(
      32px,
      5vw,
      54px
    );
  margin-bottom: 16px;
}

.meta {
  color: #9ca3af;
  margin-bottom: 22px;
}

.article-language-pair {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 28px;
  padding: 4px;
  border: 1px solid rgba(255,255,255,.10);
  border-radius: 10px;
  background: rgba(255,255,255,.025);
}

.article-language-pair a,
.article-language-pair span {
  min-width: 72px;
  padding: 7px 11px;
  border-radius: 7px;
  color: #c4ccd7;
  text-decoration: none;
  text-align: center;
  font-size: 13px;
  font-weight: 800;
}

.article-language-pair a:hover,
.article-language-pair a.active {
  color: #c9a45c;
  background: rgba(201,164,92,.12);
}

.article-language-pair a.active {
  box-shadow: inset 0 0 0 1px rgba(201,164,92,.30);
}

.article-language-pair .disabled {
  opacity: .45;
}

.cover {
  width: 100%;
  max-height: 560px;
  object-fit: cover;
  border-radius: 18px;
  margin: 12px 0 30px;
}

.content {
  font-size: 18px;
}

.content img {
  max-width: 100%;
  height: auto;
}

.content a {
  color: #c9a45c;
}

.content p {
  margin:
    0 0 1.25em;
}

.content h2,
.content h3 {
  line-height: 1.35;
  margin-top: 1.6em;
}

footer {
  border-top:
    1px solid
    rgba(255,255,255,.10);
  margin-top: 60px;
  color: #9ca3af;
}

</style>

<script src="../hskrc-global.js?v=20261228-light-only" defer></script>
<!-- Cloudflare Web Analytics: public HSKRC page -->
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"64eb5ce85bc34352b46b995fbba45cf8"}'></script>

</head>

<body class="notranslate" translate="no" data-fixed-content-language="${lang}">

<header>
  <div class="wrap">

    <nav>

      <a
        class="brand"
        href="../index.html"
      >
        HSKRC
      </a>

      <a href="../articles.html">
        Articles
      </a>

      <a href="../research-explorer.html">
        Research
      </a>

      <a href="../library.html">
        Library
      </a>

      <a href="../about.html">
        About
      </a>

      <a href="../founder.html">
        Founder &amp; CEO
      </a>

    </nav>

  </div>
</header>

<main class="wrap">

<article>

<h1>
${escapeHtml(title)}
</h1>

<div class="meta">

${escapeHtml(author)}

${publishedText
  ? ` · ${escapeHtml(publishedText)}`
  : ""}

${category
  ? ` · ${escapeHtml(category)}`
  : ""}

</div>

${languageSwitchHtml}

${image
  ? `<img
  class="cover"
  src="${escapeHtml(image)}"
  alt="${escapeHtml(title)}"
>`
  : ""}

<div class="content">
${articleBody(article.content, lang)}
</div>

</article>

</main>

<footer>

  <div class="wrap">

    Founded by

    <a href="../founder.html">
      <strong>
        Kamal Barlas
      </strong>
    </a>
    — Founder &amp; CEO
    · © 2026 HSKRC

  </div>

</footer>

</body>

</html>`;
}

async function fetchArticles() {

  const endpoint =
    `${SUPABASE_URL}/rest/v1/articles` +
    `?select=id,title,author,category,excerpt,content,cover_path,published,published_at,created_at,updated_at,language_code,translation_group` +
    `&published=eq.true` +
    `&order=published_at.desc`;

  const response =
    await fetch(
      endpoint,
      {
        headers: {
          apikey:
            SUPABASE_ANON_KEY,

          Authorization:
            `Bearer ${SUPABASE_ANON_KEY}`,

          Accept:
            "application/json"
        }
      }
    );

  if (!response.ok) {

    const body =
      await response.text();

    throw new Error(
      `Supabase request failed: ` +
      `${response.status} ${body}`
    );
  }

  return response.json();
}

function xmlEscape(value = "") {

  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

async function updateSitemap(
  generated
) {

  const sitemapPath =
    "sitemap.xml";

  let sitemap = "";

  try {

    sitemap =
      await fs.readFile(
        sitemapPath,
        "utf8"
      );

  } catch {

    sitemap =
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
</urlset>`;

  }

  /*
    Keep the main biographical directories in the sitemap even when article
    pages are regenerated. These pages are maintained separately from the
    generated article collection.
  */
  const directoryUrls = [
    `${SITE_URL}/women-ismaili.html`,
    `${SITE_URL}/men-ismaili.html`,
    `${SITE_URL}/imams-ismaili.html`
  ];

  for (const url of directoryUrls) {
    const loc = `<loc>${xmlEscape(url)}</loc>`;
    if (!sitemap.includes(loc)) {
      sitemap = sitemap.replace(
        "</urlset>",
        `\n  <url>\n    ${loc}\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n</urlset>`
      );
    }
  }

  /*
    Remove generated article entries from
    previous runs so duplicates are not
    created.
  */
  sitemap =
    sitemap.replace(
      /\s*<url>\s*<loc>https:\/\/hskrc\.org\/generated-articles\/[\s\S]*?<\/url>/g,
      ""
    );

  const entries =
    generated
      .map(
        ({
          url,
          lastmod
        }) => `
  <url>
    <loc>${xmlEscape(url)}</loc>
    ${lastmod
      ? `<lastmod>${xmlEscape(
          lastmod.slice(0, 10)
        )}</lastmod>`
      : ""}
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
      )
      .join("");

  sitemap =
    sitemap.replace(
      "</urlset>",
      `${entries}\n</urlset>`
    );

  await fs.writeFile(
    sitemapPath,
    sitemap,
    "utf8"
  );
}

async function main() {

  console.log(
    "Fetching published HSKRC articles..."
  );

  const articles =
    await fetchArticles();

  // Keep source revisions when published database articles are regenerated.
  const overrides = JSON.parse(await fs.readFile("editorial/article-overrides.json", "utf8"));
  for (const article of articles) {
    if (overrides[article.id]) Object.assign(article, overrides[article.id]);
  }

  console.log(
    `Found ${articles.length} published article(s).`
  );

  await fs.rm(
    OUTPUT_DIR,
    {
      recursive: true,
      force: true
    }
  );

  await fs.mkdir(
    OUTPUT_DIR,
    {
      recursive: true
    }
  );

  const translationGroups =
    new Map();


  for (
    const article of articles
  ) {

    const groupId =
      String(
        article.translation_group ||
        article.id
      );


    if (
      !translationGroups.has(
        groupId
      )
    ) {

      translationGroups.set(
        groupId,
        {}
      );

    }


    const detectedLanguage =
      article.language_code === "fa" ||
      article.language_code === "en"
        ? article.language_code
        : (
            /[\u0600-\u06FF]/.test(
              String(article.title || "")
            )
              ? "fa"
              : "en"
          );


    translationGroups
      .get(
        groupId
      )[detectedLanguage] =
        article;

  }


  const generated = [];

  for (
    const article of articles
  ) {

    const slug =
      makeSlug(article);

    const filename =
      `${slug}.html`;

    const outputPath =
      path.join(
        OUTPUT_DIR,
        filename
      );

    const groupId =
      String(
        article.translation_group ||
        article.id
      );


    const html =
      buildHtml(
        article,
        slug,
        translationGroups.get(
          groupId
        ) || {}
      );

    await fs.writeFile(
      outputPath,
      html,
      "utf8"
    );

    const url =
      `${SITE_URL}/${OUTPUT_DIR}/${filename}`;

    generated.push({
      url,

      lastmod:
        isoDate(
          article.updated_at ||
          article.published_at ||
          article.created_at
        )
    });

    console.log(
      `Generated: ${url}`
    );
  }

  await updateSitemap(
    generated
  );

  console.log(
    "sitemap.xml updated."
  );

  console.log(
    "SEO article generation completed."
  );
}

main().catch(
  error => {

    console.error(error);

    process.exit(1);

  }
);

