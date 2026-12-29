// node build.mjs         → نسخة النشر (روابط نظيفة)
// REL=1 node build.mjs   → نسخة مراجعة بروابط نسبية
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { products } from './content/products.mjs';
import { industries, cities } from './content/places.mjs';
import { articles } from './content/articles.mjs';

const REL = !!process.env.REL, OUT = REL ? 'dist-review' : 'dist';
const SITE = 'https://www.egyequipments.cc', TEL = '+201116144499', TELT = '0111 614 4499', DATE = '2026-12-29';
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT + '/img', { recursive: true });
for (const f of fs.readdirSync('img')) fs.copyFileSync('img/' + f, `${OUT}/img/${f}`);
const F = 'node_modules/@fontsource-variable/cairo/files/';
fs.copyFileSync(F + 'cairo-arabic-wght-normal.woff2', OUT + '/cairo-ar.woff2'); fs.copyFileSync(F + 'cairo-latin-wght-normal.woff2', OUT + '/cairo-lat.woff2');
const css = fs.readFileSync('src/style.css', 'utf8'), js = fs.readFileSync('src/app.js', 'utf8');
const V = crypto.createHash('sha1').update(css + js).digest('hex').slice(0, 8);
fs.writeFileSync(OUT + '/style.css', css); fs.writeFileSync(OUT + '/app.js', js);
const dims = JSON.parse(fs.readFileSync('img/dims.json', 'utf8')); fs.rmSync(OUT + '/img/dims.json');

let base = '/';
const ext = REL ? '.html' : '';
const u = (p = '') => { const [a, h] = p.split('#'); const x = a === '' ? (REL ? base + 'index.html' : '/') : base + a + ext; return x + (h ? '#' + h : ''); };
const asset = (p) => base + p;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const wa = (t) => `https://wa.me/201116144499?text=${encodeURIComponent(t)}`;
const img = (f, alt, cls = '', eager) => `<img src="${asset('img/' + f)}" alt="${esc(alt)}" width="${dims[f][0]}" height="${dims[f][1]}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
const P = Object.fromEntries(products.map((p) => [p.slug, p])), A = Object.fromEntries(articles.map((a) => [a.slug, a]));
const pages = [];

const nav = [['systems', 'المنتجات'], ['rack-designer', 'ارسم الراك'], ['industries', 'الأنشطة'], ['guides', 'دليل المخازن'], ['about', 'عن Alfa Rack']];
const faqHtml = (f) => `<div class="faq">${f.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${esc(q)}</summary><p>${md(a)}</p></details>`).join('')}</div>`;
const faqLd = (f) => ({ '@type': 'FAQPage', mainEntity: f.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/\*\*/g, '') } })) });
const tile = (p) => `<a class="tile" href="${u(p.slug)}"><span><strong>${p.need}</strong><small>${p.name}</small></span>${img(p.img, p.name, p.fit === 'cover' ? 'cover' : '')}</a>`;
const aCard = (a, c = '') => `<a class="card ${c}" href="${u('guides/' + a.slug)}">${img(a.img, '', a.contain ? 'contain' : '')}<div><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></div></a>`;
const crumbs = (list) => `<ol class="crumb" aria-label="مسار الصفحة">${list.map(([p, t], i) => `<li>${i < list.length - 1 ? `<a href="${u(p)}">${t}</a> ‹` : `<span aria-current="page">${t}</span>`}</li>`).join('')}</ol>`;
const cta = (t = 'مخزنك محتاج إيه؟', msg = 'السلام عليكم، عايز عرض سعر من Alfa Rack. مقاسات المخزن: ') => `<section class="orange cta"><div class="w s"><h2>${t}</h2><div class="row"><a class="btn" href="${wa(msg)}">ابعت المقاسات واتساب</a><a class="btn l" href="tel:${TEL}">اتصل <bdi dir="ltr">${TELT}</bdi></a></div></div></section>`;

const step = (k, label, val) => `<div class="stp"><span data-l="${k}">${label}</span><div><button type="button" data-k="${k}" data-d="1" aria-label="زود ${label}">+</button><output data-o="${k}">${val}</output><button type="button" data-k="${k}" data-d="-1" aria-label="قلل ${label}">−</button></div></div>`;
const drawTool = () => `<div class="draw" data-draw><form onsubmit="return false" aria-label="إعدادات الراك">
<div class="seg"><label><input type="radio" name="mode" value="pallet" checked><span>بالتات</span></label><label><input type="radio" name="mode" value="carton"><span>كراتين</span></label></div>
${step('bays', 'عدد العيون', 2)}${step('levels', 'الأدوار فوق الأرضي', 3)}${step('weight', 'وزن البالتة (كجم)', '1,000')}
<a class="btn o" data-send href="${wa('السلام عليكم، عايز عرض سعر لراك')}">ابعت الرسمة واطلب السعر</a>
<p class="note">المقاسات والأحمال هنا تقديرية للتخطيط. الاعتماد النهائي بعد مراجعة المخزن والأرضية.</p></form>
<div class="stage"><svg viewBox="0 0 720 515" role="img" aria-label="رسمة الراك"></svg><div class="res" aria-live="polite"><div>السعة<b data-r="cap">16 بالتة</b></div><div>حمولة الدور<b data-r="lvl">2,000 كجم</b></div><div>حمولة العين<b data-r="bay">6,000 كجم</b></div><div>مساحة الراك<b data-r="area">5.9 م²</b></div></div></div></div>`;

const org = { '@type': 'Organization', '@id': SITE + '/#org', name: 'Alfa Rack', alternateName: ['ألفا راك', 'الفا راك', 'ALFA RACK'], url: SITE + '/', logo: SITE + '/img/logo.png', telephone: TEL, areaServed: { '@type': 'Country', name: 'Egypt' }, contactPoint: { '@type': 'ContactPoint', telephone: TEL, contactType: 'sales', areaServed: 'EG', availableLanguage: ['ar', 'en'] }, knowsAbout: products.map((p) => p.name) };

function page(slug, { title, desc, crumb = [], ld = [], og = 'wh3.webp', kind, body, noindex }) {
  const depth = slug.split('/').length - 1; base = REL ? (depth ? '../'.repeat(depth) : './') : '/';
  const url = SITE + '/' + slug;
  const graph = [org, { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'Alfa Rack', inLanguage: 'ar-EG', publisher: { '@id': SITE + '/#org' } }, ...ld.map((x) => x)];
  if (crumb.length) graph.push({ '@type': 'BreadcrumbList', itemListElement: crumb.map(([p, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: SITE + '/' + p })) });
  const cur = nav.find(([p]) => slug === p || slug.startsWith(p + '/') || (p === 'systems' && P[slug]) || (p === 'industries' && slug.startsWith('cities')));
  const links = nav.map(([p, t]) => `<a href="${u(p)}"${cur && cur[0] === p ? ' aria-current="page"' : ''}>${t}</a>`);
  const html = `<!DOCTYPE html>
<html lang="ar-EG" dir="rtl" data-base="${base}" data-ext="${ext}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${REL && !slug ? '<meta name="claude:search" content="نسخة مراجعة من موقع Alfa Rack الجديد: أرفف وراك تخزين للمخازن. فيها المنتجات، أداة رسم الراك، مقالات، وصفحات للأنشطة والمدن. شكلها برتقالي وأسود جريء.">\n' : ''}<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${noindex || REL ? 'noindex' : 'index,follow,max-image-preview:large,max-snippet:-1'}">
${noindex ? '' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="${kind === 'مقال' ? 'article' : 'website'}"><meta property="og:locale" content="ar_EG"><meta property="og:site_name" content="Alfa Rack"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/img/${og}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FF5A1F"><link rel="icon" href="${asset('img/icon.png')}">
<link rel="preload" href="${asset('cairo-ar.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('style.css')}?v=${V}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
${REL ? '' : `<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
<script>if(/(^|\\.)egyequipments\\.cc$/.test(location.hostname)){var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id=AW-16662708342';document.head.append(s);window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','AW-16662708342')}</script>`}
</head>
<body>
<a class="skip" href="#main">روح للمحتوى</a>
<header class="top"><div class="w"><a class="logo" href="${u()}" aria-label="Alfa Rack، الصفحة الرئيسية"><img src="${asset('img/logo.png')}" alt="Alfa Rack" width="132" height="39"></a>
<nav aria-label="القائمة الرئيسية">${links.join('')}</nav>
<button class="ic" type="button" data-search aria-label="بحث في الموقع"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></button>
<a class="btn" href="${wa('السلام عليكم، عايز عرض سعر من Alfa Rack')}">اطلب عرض سعر</a>
<details class="mm"><summary class="ic" aria-label="القائمة"><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><ul>${links.map((l) => `<li>${l}</li>`).join('')}<li><a href="${u('rack-finder')}">اختار الراك المناسب</a></li><li><a href="${u('cities')}">مناطق الخدمة</a></li></ul></details></div></header>
<main id="main">
${body()}
</main>
<footer><div class="w s"><div class="g">
<div><h2>المنتجات</h2><ul>${products.map((p) => `<li><a href="${u(p.slug)}">${p.name}</a></li>`).join('')}</ul></div>
<div><h2>حسب النشاط</h2><ul>${industries.map((p) => `<li><a href="${u('industries/' + p.slug)}">${p.name}</a></li>`).join('')}</ul></div>
<div><h2>مناطق الخدمة</h2><ul>${cities.map((p) => `<li><a href="${u('cities/' + p.slug)}">${p.name}</a></li>`).join('')}</ul></div>
<div><h2>أدوات ومساعدة</h2><ul><li><a href="${u('rack-designer')}">ارسم الراك</a></li><li><a href="${u('rack-finder')}">اختار الراك المناسب</a></li><li><a href="${u('guides')}">دليل المخازن</a></li><li><a href="${u('privacy')}">الخصوصية</a></li><li><a href="tel:${TEL}"><bdi dir="ltr">${TELT}</bdi></a></li></ul></div>
</div><p class="end">© 2026 Alfa Rack (ألفا راك). أنظمة تخزين وأرفف معدنية في مصر.</p></div></footer>
<div class="bar"><a href="tel:${TEL}">اتصال</a><a href="${wa('السلام عليكم، عايز عرض سعر من Alfa Rack')}">واتساب</a></div>
<dialog id="search" aria-label="بحث"><input type="search" placeholder="دور على منتج أو سؤال" aria-label="كلمة البحث"><ul class="hits"></ul></dialog>
<script src="${asset('app.js')}?v=${V}" defer></script>
</body></html>`;
  const file = `${OUT}/${slug || 'index'}.html`; fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html);
  if (!noindex) pages.push({ slug, title, desc, og, kind });
}

/* الرئيسية */
const homeFaq = [['إيه المعلومات المطلوبة لعرض السعر؟', 'أبعاد المخزن وارتفاعه الصافي، وزن وأبعاد البالتة أو الكرتونة، وطريقة التحميل: يدوي ولا برافعة شوكية. لو عندك صور أو رسمة للمكان ابعتها على واتساب.'], ['أختار أحمال ثقيلة ولا متوسطة؟', 'لو البضاعة على بالتات وبتتحمل برافعة، يبقى أحمال ثقيلة. لو كراتين بتتشال باليد، يبقى أحمال متوسطة.'], ['الراك ينفع يتفك ويتنقل؟', 'أيوه، الأنظمة المجمعة بتتفك ويتعاد تركيبها، بشرط مراجعة الأرضية والأحمال في المكان الجديد.'], ['Alfa Rack بتخدم فين؟', 'Alfa Rack شركة مصرية بتخدم المخازن والمصانع في مصر، ومنها القاهرة الكبرى والعاشر من رمضان و6 أكتوبر والعبور والسادات وبرج العرب.']];
page('', { title: 'Alfa Rack | أرفف وراك تخزين للمخازن في مصر', desc: 'Alfa Rack بتصمم وتصنع وتركب أنظمة تخزين في مصر: راك بالتات، أرفف متوسطة وخفيفة، كابولي ولوكرز. ارسم الراك بنفسك واطلب عرض سعر واتساب.', ld: [faqLd(homeFaq)], kind: 'الرئيسية', body: () => `
<section class="hero"><div><h1>رصّها<br>صح.</h1><p class="lead">Alfa Rack بتجهز مخزنك بالكامل: أرفف، راك بالتات، لوكرز وتخزين متحرك. تصميم وتصنيع وتركيب في مصر.</p><div class="row"><a class="btn" href="#draw">ارسم الراك بنفسك</a><a class="btn l" href="tel:${TEL}"><bdi dir="ltr">${TELT}</bdi></a></div></div>${img('wh3.webp', 'ممر مخزن بين صفين راك بالتات أزرق وبرتقالي', '', true)}</section>
<section class="w s st" id="products"><h2>بتخزن إيه؟</h2><div class="tiles two">${products.map(tile).join('')}<a class="tile ask" href="${u('rack-finder')}"><strong>مش عارف تختار؟</strong><small>جاوب على كام سؤال وخد ترشيح بالنظام المناسب.</small></a></div></section>
<section class="orange" id="draw"><div class="w s st"><h2>ارسم الراك قبل ما تشتريه</h2><p class="lead">غيّر العيون والأدوار والوزن، وشوف السعة والحمولة على طول. وابعت الرسمة واتساب بضغطة.</p>${drawTool()}</div></section>
<section class="dark"><div class="w s two-col"><div class="st"><h2>كل نشاط وله مخزنه</h2><div class="chips">${industries.map((i) => `<a href="${u('industries/' + i.slug)}">${i.short}</a>`).join('')}</div><p class="lead">وفي كل مدينة صناعية احتياج مختلف:</p><div class="chips">${cities.map((i) => `<a href="${u('cities/' + i.slug)}">${i.name}</a>`).join('')}</div></div>${img('wh4.webp', 'ممر مخزن واسع بين صفين راك', 'pic')}</div></section>
<section class="gray"><div class="w s st"><h2>اعرف قبل ما تشتري</h2><div class="cards">${articles.slice(0, 3).map((a) => aCard(a)).join('')}</div><div><a class="btn" href="${u('guides')}">كل المقالات</a></div></div></section>
<section class="w s st"><h2>اسأل براحتك</h2>${faqHtml(homeFaq)}</section>${cta()}` });

/* المنتجات */
const H = ['', 'الرئيسية'];
page('systems', { title: 'أنظمة التخزين والأرفف المعدنية | Alfa Rack', desc: 'كل أنظمة التخزين من Alfa Rack: أحمال ثقيلة ومتوسطة وخفيفة، كابولي، لوكرز، تخزين متحرك، علب وبالتات. قارن واختار حسب بضاعتك.', kind: 'قسم', crumb: [H, ['systems', 'المنتجات']],
  ld: [{ '@type': 'ItemList', itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${SITE}/${p.slug}` })) }],
  body: () => `<section class="w s st">${crumbs([H, ['systems', 'المنتجات']])}<h1>أنظمة التخزين</h1><p class="lead">اختار حسب اللي هتخزنه، مش حسب شكل الرف.</p><div class="tiles two">${products.map(tile).join('')}<a class="tile ask" href="${u('rack-finder')}"><strong>مش عارف تختار؟</strong><small>جاوب على كام سؤال وخد ترشيح.</small></a></div></section>
<section class="gray"><div class="w s st"><h2>مقارنة سريعة</h2><div class="tw"><table><thead><tr><th scope="col">النظام</th><th scope="col">بيخزن</th><th scope="col">التحميل</th></tr></thead><tbody>${[['heavy-duty-racks', 'رافعة شوكية'], ['medium-duty-racks', 'يدوي'], ['light-duty-shelves', 'يدوي'], ['cantilever-racks', 'رافعة أو يدوي حسب الوزن'], ['mobile-shelving', 'يدوي'], ['storage-bins', 'يدوي'], ['stacking-pallets', 'رافعة شوكية']].map(([s, t]) => `<tr><th scope="row"><a href="${u(s)}">${P[s].name}</a></th><td>${P[s].need}</td><td>${t}</td></tr>`).join('')}</tbody></table></div></div></section>${cta()}` });

for (const p of products) {
  const cr = [H, ['systems', 'المنتجات'], [p.slug, p.name]];
  page(p.slug, { title: `${p.title} | Alfa Rack`, desc: p.desc, og: p.img, kind: 'منتج', crumb: cr,
    ld: [{ '@type': 'Service', name: p.name, serviceType: p.title, description: p.desc, image: `${SITE}/img/${p.img}`, url: `${SITE}/${p.slug}`, provider: { '@id': SITE + '/#org' }, areaServed: { '@type': 'Country', name: 'Egypt' } }, faqLd(p.faq)],
    body: () => `<section class="gray"><div class="w s two-col"><div class="st">${crumbs(cr)}<h1>${p.name}</h1><p class="lead">${p.answer}</p><div class="row"><a class="btn o" href="${wa(`السلام عليكم، عايز عرض سعر من Alfa Rack على: ${p.name}.\nمقاسات المكان: `)}">اطلب سعر واتساب</a><a class="btn l" href="tel:${TEL}">اتصل <bdi dir="ltr">${TELT}</bdi></a></div></div>${img(p.img, p.title, 'pic' + (p.fit === 'contain' ? ' contain' : ''), true)}</div></section>
<section class="w s st"><div class="pt">${p.sections.map(([h, l]) => `<div><h2 style="font-size:28px">${h}</h2><ul>${l.map((x) => `<li>${md(x)}</li>`).join('')}</ul></div>`).join('')}</div><h2>مناسب لـ</h2><p class="lead">${p.uses.join('، ')}.</p></section>
${['heavy-duty-racks', 'medium-duty-racks'].includes(p.slug) ? `<section class="orange"><div class="w s st"><h2>ارسم الراك قبل ما تشتريه</h2>${drawTool()}</div></section>` : ''}
<section class="gray"><div class="w s st"><h2>أسئلة عن ${p.name}</h2>${faqHtml(p.faq)}</div></section>
${p.related.length ? `<section class="w s st"><h2>اقرأ قبل ما تختار</h2><div class="cards">${p.related.map((s) => aCard(A[s], 'fill')).join('')}</div></section>` : ''}${cta('خد عرض سعر على مقاس مكانك', `السلام عليكم، عايز عرض سعر على: ${p.name}`)}` });
}

/* الأنشطة والمدن */
const place = (dir, label, x) => {
  const cr = [H, [dir, label], [`${dir}/${x.slug}`, x.name]];
  page(`${dir}/${x.slug}`, { title: `${x.title} | Alfa Rack`, desc: x.desc, kind: dir === 'cities' ? 'مدينة' : 'نشاط', og: 'wh4.webp', crumb: cr,
    ld: [{ '@type': 'Service', name: x.title, description: x.desc, url: `${SITE}/${dir}/${x.slug}`, provider: { '@id': SITE + '/#org' }, areaServed: dir === 'cities' ? { '@type': 'City', name: x.name } : { '@type': 'Country', name: 'Egypt' } }],
    body: () => `<section class="gray"><div class="w s two-col"><div class="st">${crumbs(cr)}<h1>${x.title}</h1><p class="lead">${x.answer}</p><div class="row"><a class="btn o" href="${wa(`السلام عليكم، بجهز ${dir === 'cities' ? 'مخزن في ' : ''}${x.name} وعايز عرض سعر من Alfa Rack.\nالمقاسات: `)}">اطلب عرض سعر</a><a class="btn l" href="${u('rack-designer')}">ارسم الراك</a></div></div>${img(dir === 'cities' ? 'wh2.webp' : 'wh4.webp', 'مخزن مجهز براك بالتات', 'pic', true)}</div></section>
<section class="w s st"><h2>خد بالك من دول</h2><div class="pt">${x.points.map(([h, t]) => `<div><h3>${h}</h3><p>${t}</p></div>`).join('')}</div></section>
<section class="gray"><div class="w s st"><h2>أنظمة مناسبة</h2><div class="cards">${x.systems.map((s) => `<a class="card" href="${u(s)}">${img(P[s].img, P[s].name, P[s].fit === 'contain' ? 'contain' : '')}<div><h3>${P[s].name}</h3><p>${P[s].title}</p></div></a>`).join('')}</div>${x.ind ? `<p class="lead">اقرأ كمان: <a style="text-decoration:underline" href="${u('industries/' + x.ind)}">${industries.find((i) => i.slug === x.ind).title}</a></p>` : ''}</div></section>${cta()}` });
};
const hub = (dir, label, title, desc, lead, list) => page(dir, { title: `${title} | Alfa Rack`, desc, kind: 'قسم', og: 'wh4.webp', crumb: [H, [dir, label]], body: () => `<section class="w s st">${crumbs([H, [dir, label]])}<h1>${title}</h1><p class="lead">${lead}</p><div class="cards">${list.map((x) => `<a class="card fill" href="${u(`${dir}/${x.slug}`)}"><div><h3>${x.name}</h3><p>${x.desc}</p></div></a>`).join('')}</div>${dir === 'industries' ? `<div><a class="btn" href="${u('cities')}">شوف حسب المدينة</a></div>` : ''}</section>${cta()}` });
hub('industries', 'الأنشطة', 'تجهيز المخازن حسب النشاط', 'تجهيز مخازن الأغذية والأدوية وقطع الغيار والملابس والتجارة الإلكترونية والمصانع: لكل نشاط الراك والترتيب المناسب من Alfa Rack.', 'مخزن الأدوية مش زي مخزن الملابس. اختار نشاطك وشوف الترتيب المناسب ليه.', industries);
hub('cities', 'مناطق الخدمة', 'أرفف وراك تخزين حسب المدينة', 'Alfa Rack بتخدم مخازن ومصانع العاشر من رمضان و6 أكتوبر والعبور والسادات وبرج العرب، وباقي المناطق الصناعية في مصر.', 'كل منطقة صناعية ليها ظروفها. اختار مدينتك.', cities);
industries.forEach((x) => place('industries', 'الأنشطة', x)); cities.forEach((x) => place('cities', 'مناطق الخدمة', x));

/* المقالات */
page('guides', { title: 'دليل تجهيز المخازن: مقالات وإجابات | Alfa Rack', desc: 'مقالات عملية عن تجهيز المخازن: حساب عدد الأرفف، عرض الممرات، أنواع الراك، الأحمال، فحص الأمان، والأسعار بتتحدد على إيه.', kind: 'قسم', crumb: [H, ['guides', 'دليل المخازن']], body: () => `<section class="gray"><div class="w s st">${crumbs([H, ['guides', 'دليل المخازن']])}<h1>دليل تجهيز المخازن</h1><p class="lead">إجابات مباشرة على الأسئلة اللي بتيجي قبل شراء الراك وبعده.</p><div class="cards">${articles.map((a) => aCard(a)).join('')}</div></div></section>${cta()}` });
for (const a of articles) {
  const cr = [H, ['guides', 'دليل المخازن'], ['guides/' + a.slug, a.title]];
  const hs = a.body.filter((b) => b[0] === 'h').map((b, i) => [`s${i + 1}`, b[1]]);
  page('guides/' + a.slug, { title: a.title.length > 48 ? a.title : `${a.title} | Alfa Rack`, desc: a.desc, og: a.img, kind: 'مقال', crumb: cr,
    ld: [{ '@type': 'Article', headline: a.title, description: a.desc, image: `${SITE}/img/${a.img}`, inLanguage: 'ar-EG', datePublished: DATE, dateModified: DATE, mainEntityOfPage: `${SITE}/guides/${a.slug}`, author: { '@id': SITE + '/#org' }, publisher: { '@id': SITE + '/#org' } }, faqLd(a.faq)],
    body: () => { let i = 0; const render = (b) => b[0] === 'h' ? `<h2 id="s${++i}">${b[1]}</h2>` : b[0] === 'p' ? `<p>${md(b[1])}</p>` : b[0] === 'tool' ? `<p><a class="btn o" href="${u('rack-designer')}">احسبها بالرسم: ارسم الراك</a></p>` : b[0] === 'table' ? `<div class="tw"><table><thead><tr>${b[1].map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${b[2].map((r) => `<tr>${r.map((x, j) => j ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<${b[0]}>${b[1].map((x) => `<li>${md(x)}</li>`).join('')}</${b[0]}>`;
      return `<div class="w s layout"><article class="art">${crumbs(cr)}<h1 style="font-size:clamp(32px,4.4vw,50px)">${a.title}</h1><p class="note">فريق Alfa Rack، آخر تحديث <time datetime="${DATE}">29 ديسمبر 2026</time></p><p class="answer">${a.answer}</p>${a.body.map(render).join('')}<h2 id="faq">أسئلة شائعة</h2>${faqHtml(a.faq)}</article><aside class="toc"><strong>في المقال</strong><ol>${hs.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}<li><a href="#faq">أسئلة شائعة</a></li></ol></aside></div>
<section class="gray"><div class="w s st"><h2>أنظمة ليها علاقة</h2><div class="cards">${a.rel.map((s) => `<a class="card" href="${u(s)}">${img(P[s].img, P[s].name, P[s].fit === 'contain' ? 'contain' : '')}<div><h3>${P[s].name}</h3><p>${P[s].title}</p></div></a>`).join('')}</div></div></section>${cta()}`; } });
}

/* الأدوات */
page('rack-designer', { title: 'ارسم الراك واحسب السعة والحمولة أونلاين | Alfa Rack', desc: 'أداة مجانية ترسم راك مخزنك: غيّر عدد العيون والأدوار والوزن، وشوف السعة وحمولة الدور والأبعاد، وابعت الرسمة لـ Alfa Rack على واتساب.', kind: 'أداة', crumb: [H, ['rack-designer', 'ارسم الراك']],
  ld: [{ '@type': 'WebApplication', name: 'ارسم الراك من Alfa Rack', url: SITE + '/rack-designer', applicationCategory: 'BusinessApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'EGP' } }],
  body: () => `<section class="orange"><div class="w s st">${crumbs([H, ['rack-designer', 'ارسم الراك']])}<h1>ارسم الراك قبل ما تشتريه</h1><p class="lead">غيّر العيون والأدوار والوزن، وشوف مخزنك هيشيل قد إيه.</p>${drawTool()}</div></section>
<section class="w s st"><h2>الأرقام دي معناها إيه؟</h2><div class="pt"><div><h3>العين</h3><p>المسافة بين قايمين. في راك البالتات الأداة بتحسب عين 2.7 متر بتاخد بالتتين جنب بعض، وفي أرفف الكراتين 2 متر.</p></div><div><h3>السعة</h3><p>في البالتات: بالتتين × عدد العيون × (الأدوار + الأرضي). في الكراتين: عدد الأرفف الكلي.</p></div><div><h3>حمولة الدور والعين</h3><p>حمولة الدور هي وزن كل اللي على زوج الكمرات. وحمولة العين مجموع الأدوار من غير البالتات اللي على الأرض. <a style="text-decoration:underline" href="${u('guides/rack-load-explained')}">اعرف الفرق</a>.</p></div></div></section>${cta()}` });

const opt = (n, l) => `<div class="opts">${l.map(([v, t]) => `<label><input type="radio" name="${n}" value="${v}"><span>${t}</span></label>`).join('')}</div>`;
page('rack-finder', { title: 'اختار الراك المناسب لمخزنك في دقيقة | Alfa Rack', desc: 'جاوب على كام سؤال عن بضاعتك وطريقة التحميل، وخد ترشيح بنظام التخزين المناسب من Alfa Rack مع السبب.', kind: 'أداة', crumb: [H, ['rack-finder', 'اختار الراك']], body: () => `<section class="gray"><div class="w s st">${crumbs([H, ['rack-finder', 'اختار الراك']])}<h1>اختار الراك المناسب</h1>
<form class="find" data-find="${esc(JSON.stringify(Object.fromEntries(products.map((p) => [p.slug, p.name]))))}" onsubmit="return false"><fieldset><legend>بتخزن إيه؟</legend>${opt('what', [['pallet', 'بالتات'], ['carton', 'كراتين وعبوات'], ['long', 'بضاعة طويلة'], ['small', 'قطع صغيرة'], ['files', 'ملفات'], ['odd', 'شكل غير منتظم']])}</fieldset>
<fieldset data-if="pallet" hidden><legend>الأصناف عندك</legend>${opt('kinds', [['many', 'كتير وبكميات قليلة'], ['few', 'قليلة وبكميات كبيرة']])}</fieldset><fieldset data-if="pallet" hidden><legend>حركة البضاعة سريعة طول اليوم؟</legend>${opt('fast', [['yes', 'أيوه'], ['no', 'لأ']])}</fieldset>
<fieldset data-if="carton" hidden><legend>الكراتين تقيلة أو محتاجة رف عريض؟</legend>${opt('heavy', [['yes', 'أيوه'], ['no', 'لأ، خفيفة']])}</fieldset></form>
<div class="out find" hidden aria-live="polite"><span>الترشيح</span><h2></h2><p></p><div class="row"><a class="btn o" data-page href="#">شوف النظام</a><a class="btn l" data-wa href="#">اطلب سعر واتساب</a></div></div></div></section>${cta()}` });

/* عن الشركة والخصوصية و404 */
page('about', { title: 'عن Alfa Rack وطرق التواصل', desc: 'Alfa Rack (ألفا راك) شركة مصرية لتصميم وتصنيع وتركيب أنظمة التخزين والأرفف المعدنية. اتصل أو ابعت واتساب على 01116144499.', kind: 'عن الشركة', crumb: [H, ['about', 'عن Alfa Rack']], ld: [{ '@type': 'AboutPage', url: SITE + '/about', about: { '@id': SITE + '/#org' } }], body: () => `<section class="orange"><div class="w s st">${crumbs([H, ['about', 'عن Alfa Rack']])}<h1>Alfa Rack</h1><p class="lead">شركة مصرية بتصمم وتصنع وتركب أنظمة التخزين والأرفف المعدنية للمخازن والمصانع والمحلات والمؤسسات.</p></div></section>
<section class="w s st"><h2>الشغل بيمشي إزاي؟</h2><div class="pt"><div><h3>ابعت المقاسات</h3><p>الأبعاد والارتفاع ونوع البضاعة ووزنها على واتساب، ومعاهم صور المكان لو متاحة.</p></div><div><h3>راجع الاقتراح</h3><p>نوع النظام وعدد العيون والأدوار وعرض السعر، وتقدر تعدل قبل الاعتماد.</p></div><div><h3>تصنيع وتركيب</h3><p>بعد الاتفاق بيبدأ التصنيع، وبعده التركيب في الموقع.</p></div></div>
<h2>تواصل</h2><p class="lead">تليفون وواتساب: <a href="tel:${TEL}" style="text-decoration:underline"><bdi dir="ltr">${TELT}</bdi></a></p></section>${cta()}` });
page('privacy', { title: 'سياسة الخصوصية | Alfa Rack', desc: 'إزاي موقع Alfa Rack بيتعامل مع بيانات الزوار: قياس الإعلانات، المكالمات، ورسائل واتساب.', kind: 'صفحة', body: () => `<div class="w s"><article class="art"><h1>سياسة الخصوصية</h1><p>الموقع بيستخدم كود إعلانات جوجل لقياس الضغط على أزرار الاتصال وواتساب، وده ممكن يستخدم ملفات تعريف ارتباط (Cookies). تقدر توقفها من إعدادات المتصفح.</p><p>أدوات «ارسم الراك» و«اختار الراك» بتشتغل جوه متصفحك. البيانات مبتتبعتش غير لو ضغطت إرسال على واتساب.</p><p>أي مقاسات أو صور تبعتها على واتساب بتستخدم في تجهيز عرض السعر. لطلب حذفها كلم <a href="tel:${TEL}"><bdi dir="ltr">${TELT}</bdi></a>.</p></article></div>` });
page('404', { title: 'الصفحة مش موجودة | Alfa Rack', desc: 'الصفحة مش موجودة', noindex: true, body: () => `<section class="orange"><div class="w s st"><h1>الرف ده فاضي.</h1><p class="lead">الصفحة اتنقلت أو مش موجودة.</p><div class="row"><a class="btn" href="${u()}">الرئيسية</a><a class="btn l" href="${u('systems')}">كل المنتجات</a></div></div></section>` });

/* ملفات محركات البحث */
fs.writeFileSync(OUT + '/search.json', JSON.stringify(pages.filter((p) => p.slug && p.slug !== 'privacy').map((p) => ({ u: p.slug, t: p.title.replace(' | Alfa Rack', ''), d: p.desc, k: p.kind }))));
fs.writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages.map((p) => `<url><loc>${SITE}/${p.slug}</loc><lastmod>${DATE}</lastmod><image:image><image:loc>${SITE}/img/${p.og}</image:loc></image:image></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\n\n${['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'].map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(OUT + '/llms.txt', `# Alfa Rack (ألفا راك)\n\n> شركة مصرية لتصميم وتصنيع وتركيب أنظمة التخزين والأرفف المعدنية. تليفون وواتساب: ${TEL}. الأسعار بعرض سعر حسب المقاسات والحمولة.\n\n${[['منتج', 'المنتجات'], ['أداة', 'أدوات'], ['نشاط', 'حسب النشاط'], ['مدينة', 'مناطق الخدمة'], ['مقال', 'مقالات']].map(([k, t]) => `## ${t}\n\n${pages.filter((p) => p.kind === k).map((p) => `- [${p.title.replace(' | Alfa Rack', '')}](${SITE}/${p.slug}): ${p.desc}`).join('\n')}`).join('\n\n')}\n`);
if (!REL) {
  const r = products.map((p) => ({ source: `/html/${p.old}.html`, destination: '/' + p.slug, statusCode: 301 }));
  r.push({ source: '/index.html', destination: '/', statusCode: 301 }, { source: '/html/login.html', destination: '/', statusCode: 301 }, { source: '/html/editor.html', destination: '/', statusCode: 301 });
  // الروابط القديمة من غير .html كمان
  products.forEach((p) => r.push({ source: `/html/${p.old}`, destination: '/' + p.slug, statusCode: 301 }));
  fs.writeFileSync(OUT + '/vercel.json', JSON.stringify({ $schema: 'https://openapi.vercel.sh/vercel.json', framework: null, cleanUrls: true, trailingSlash: false, redirects: r, headers: [{ source: '/(.*)\\.woff2', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }, { source: '/(.*)', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] }] }, null, 1));
}
console.log(OUT, pages.length, 'pages'); for (const p of pages) { if (p.title.length > 65) console.log('long title', p.title.length, p.slug); if (p.desc.length > 160) console.log('long desc', p.desc.length, p.slug); }
