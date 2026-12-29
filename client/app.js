const WA = '201116144499';
const wa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const nf = (n) => n.toLocaleString('en-US');
const BASE = document.documentElement.dataset.base;
const EXT = document.documentElement.dataset.ext;

/* البحث */
const dlg = document.querySelector('#search');
if (dlg) {
  const box = dlg.querySelector('input'), list = dlg.querySelector('ul');
  const norm = (s) => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, '');
  let idx;
  const show = () => {
    const words = norm(box.value).split(/\s+/).filter(Boolean);
    const hits = (idx || []).filter((p) => words.every((w) => norm(p.t + ' ' + p.d).includes(w))).slice(0, 8);
    list.replaceChildren(...hits.map((p) => {
      const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small');
      a.href = BASE + p.u + EXT; a.textContent = p.t + ' '; s.textContent = p.k; a.append(s); li.append(a); return li;
    }));
    if (!hits.length && idx) { const li = document.createElement('li'); li.textContent = 'مفيش نتيجة. جرب كلمة تانية أو اسأل على واتساب.'; list.append(li); }
  };
  document.querySelector('[data-search]').addEventListener('click', async () => {
    dlg.showModal();
    if (!idx) idx = await fetch(BASE + 'search.json').then((r) => r.json()).catch(() => []);
    show();
  });
  box.addEventListener('input', show);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

/* ارسم الراك */
document.querySelectorAll('[data-draw]').forEach((root) => {
  const LIM = { bays: [1, 6, 1], levels: [1, 6, 1], weight: null };
  const MODES = {
    pallet: { bay: 2.7, step: 1.6, depth: 1.1, w: 1000, wl: [250, 1500, 250], unit: 'بالتة', per: 2, wLabel: 'وزن البالتة', name: 'راك أحمال ثقيلة', slug: 'heavy-duty-racks' },
    carton: { bay: 2, step: 0.6, depth: 0.6, w: 150, wl: [50, 500, 50], unit: 'رف', per: 1, wLabel: 'الوزن على الرف', name: 'أرفف أحمال متوسطة', slug: 'medium-duty-racks' }
  };
  const st = { mode: 'pallet', bays: 2, levels: 3, weight: 1000 };
  const svg = root.querySelector('svg'), $ = (s) => root.querySelector(s);
  const box = (x, y, w, h, d, c, cls) => {
    const e = d * 0.55;
    return `<g class="${cls}"><path d="M${x} ${y - h}l${d} ${-e}h${w}l${-d} ${e}z" fill="${c[1]}"/><path d="M${x + w} ${y - h}l${d} ${-e}v${h}l${-d} ${e}z" fill="${c[2]}"/><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c[0]}"/><rect x="${x + w * 0.42}" y="${y - h}" width="${w * 0.14}" height="${h}" fill="${c[1]}"/></g>`;
  };
  const C1 = ['#C9965C', '#E3BA85', '#956839'], C2 = ['#F3F4F6', '#fff', '#B9BFC9'];
  let prev = 0;
  function draw() {
    const m = MODES[st.mode];
    const W = st.bays * m.bay, H = st.levels * m.step + (st.mode === 'pallet' ? 1.1 : 0.1);
    const s = Math.min(560 / (W + m.depth * 0.6), 370 / (H + m.depth * 0.35));
    const d = m.depth * s * 0.6, e = d * 0.55, bw = m.bay * s, lh = m.step * s, w = W * s, h = H * s;
    const x0 = (720 - w - d) / 2 + 14, y0 = 440, p = Math.max(5, Math.min(12, s * 0.12)), bh = Math.max(5, Math.min(13, s * 0.13));
    let o = `<ellipse cx="${x0 + (w + d) / 2}" cy="${y0 + 2}" rx="${(w + d) / 2 + 30}" ry="12" fill="#F3C9B5"/>`;
    for (let i = 0; i <= st.bays; i++) o += `<rect x="${x0 + i * bw + d}" y="${y0 - h - e}" width="${p}" height="${h}" fill="#183A92"/>`;
    for (let i = 0; i <= st.bays; i++) { // شكالات الجنب
      let z = ''; const n = Math.max(2, Math.round(h / 60)); for (let k = 0; k <= n; k++) z += `${k ? 'L' : 'M'}${x0 + i * bw + p / 2 + (k % 2 ? d : 0)} ${y0 - (h * k) / n - (k % 2 ? e : 0)}`;
      o += `<path d="${z}" fill="none" stroke="#2F62E0" stroke-width="${p * 0.35}"/>`;
    }
    for (let l = 1; l <= st.levels; l++) o += `<rect x="${x0 + d}" y="${y0 - l * lh - e}" width="${w}" height="${bh}" fill="#A63A12"/>`;
    let count = 0;
    const first = st.mode === 'pallet' ? 0 : 1;
    for (let l = first; l <= st.levels; l++) {
      const y = y0 - l * lh;
      if (st.mode === 'carton') o += `<path d="M${x0} ${y}l${d} ${-e}h${w}l${-d} ${e}z" fill="#FFB394"/>`;
      for (let b = 0; b < st.bays; b++) {
        const n = st.mode === 'pallet' ? 2 : 3, cw = (bw - p) * (st.mode === 'pallet' ? 0.41 : 0.24), gap = (bw - p - n * cw) / (n + 0.35);
        for (let k = 0; k < n; k++) {
          if (st.mode === 'carton' && l === st.levels && k === 2) continue;
          const alt = (l + b + k) % 3 === 0, id = l * 100 + b;
          o += box(x0 + p + b * bw + gap * 0.6 + k * (cw + gap), y, cw, lh * (alt ? 0.55 : 0.66), d * 0.72, alt ? C2 : C1, id > prev || prev === 0 ? 'pop' : '');
        }
        count += m.per;
      }
      o += l ? `<rect x="${x0}" y="${y}" width="${w}" height="${bh}" fill="#FF5A1F"/>` : '';
    }
    for (let i = 0; i <= st.bays; i++) o += `<rect x="${x0 + i * bw - (i === st.bays ? 0 : 0)}" y="${y0 - h}" width="${p}" height="${h}" fill="#2F62E0"/><rect x="${x0 + i * bw - p * 0.5}" y="${y0 - 3}" width="${p * 2}" height="5" fill="#1A1A1A"/>`;
    const dim = 'stroke="#1A1A1A" stroke-width="1.5" fill="none"', tx = 'font-family="Cairo,sans-serif" font-weight="800" font-size="19" fill="#1A1A1A" text-anchor="middle"';
    o += `<path ${dim} d="M${x0} 462v18M${x0 + w + p} 462v18M${x0} 471H${x0 + w + p}"/><text ${tx} x="${x0 + w / 2}" y="502" direction="ltr">${W.toFixed(1)} m</text>`;
    o += `<path ${dim} d="M${x0 - 28} ${y0 - h}h18M${x0 - 28} ${y0}h18M${x0 - 19} ${y0 - h}V${y0}"/><text ${tx} transform="translate(${x0 - 34} ${y0 - h / 2}) rotate(-90)" direction="ltr">${H.toFixed(1)} m</text>`;
    svg.innerHTML = o; prev = 1;
    const lvl = st.weight * m.per, bayL = lvl * st.levels;
    $('[data-o=bays]').textContent = st.bays; $('[data-o=levels]').textContent = st.levels; $('[data-o=weight]').textContent = nf(st.weight);
    $('[data-l=weight]').textContent = m.wLabel + ' (كجم)';
    $('[data-l=levels]').textContent = st.mode === 'pallet' ? 'الأدوار فوق الأرضي' : 'عدد الأرفف';
    $('[data-r=cap]').textContent = `${nf(count)} ${m.unit}`; $('[data-r=lvl]').textContent = `${nf(lvl)} كجم`; $('[data-r=bay]').textContent = `${nf(bayL)} كجم`; $('[data-r=area]').textContent = `${(W * m.depth).toFixed(1)} م²`;
    svg.setAttribute('aria-label', `راك ${st.bays} عين و${st.levels} دور، السعة ${count} ${m.unit}`);
    $('[data-send]').href = wa(`السلام عليكم، رسمت راك على موقع Alfa Rack وعايز عرض سعر:\n- النظام: ${m.name}\n- عدد العيون: ${st.bays}\n- ${st.mode === 'pallet' ? 'الأدوار فوق الأرضي' : 'عدد الأرفف'}: ${st.levels}\n- ${m.wLabel}: ${st.weight} كجم\n- السعة التقديرية: ${count} ${m.unit}\n- الأبعاد التقريبية: ${W.toFixed(1)} م طول × ${H.toFixed(1)} م ارتفاع`);
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const k = b.dataset.k, [lo, hi, step] = k === 'weight' ? MODES[st.mode].wl : LIM[k];
    st[k] = Math.min(hi, Math.max(lo, st[k] + step * +b.dataset.d)); draw();
  });
  root.addEventListener('change', (e) => { if (e.target.name === 'mode') { st.mode = e.target.value; st.weight = MODES[st.mode].w; prev = 0; draw(); } });
  draw();
});

/* اختار الراك المناسب */
const find = document.querySelector('[data-find]');
if (find) {
  const NAMES = JSON.parse(find.dataset.find), out = document.querySelector('.out');
  const run = () => {
    const f = Object.fromEntries(new FormData(find));
    if (!f.what || (f.what === 'pallet' && !(f.kinds && f.fast)) || (f.what === 'carton' && !f.heavy)) { out.hidden = true; }
    find.querySelectorAll('[data-if]').forEach((x) => { x.hidden = x.dataset.if !== f.what; });
    let slug, why;
    if (f.what === 'pallet') {
      if (!f.kinds || !f.fast) return;
      slug = 'heavy-duty-racks';
      why = f.kinds === 'many' ? 'نوع Selective، لأن أصنافك كتير ومحتاج توصل لأي بالتة مباشرة.' : f.fast === 'yes' ? 'نوع Shuttle يستاهل الدراسة، لأن عندك كميات كبيرة من أصناف قليلة وحركة سريعة.' : 'نوع Drive-in، لأن عندك كميات كبيرة من نفس الصنف وحركة هادية. ولو البضاعة ليها صلاحية، راجع ترتيب الخروج الأول.';
    } else if (f.what === 'carton') {
      if (!f.heavy) return;
      slug = f.heavy === 'yes' ? 'medium-duty-racks' : 'light-duty-shelves';
      why = f.heavy === 'yes' ? 'كراتين تقيلة أو رف عريض محتاجين كمرات تشيل السطح.' : 'البضاعة خفيفة والتحميل باليد، فمفيش داعي تدفع في نظام أتقل.';
    } else if (f.what) {
      slug = { long: 'cantilever-racks', small: 'storage-bins', files: 'mobile-shelving', odd: 'stacking-pallets' }[f.what];
      why = { long: 'من غير قوائم أمامية، فالبضاعة الطويلة بتدخل وتخرج بسهولة.', small: 'كل صنف في خانة باينة ومرقمة. حطها على أرفف خفيفة أو متوسطة.', files: 'بيلغي الممرات الثابتة ويكبّر سعة الأوضة. لو الملفات قليلة، الأرفف الخفيفة تكفي.', odd: 'الحمل بيمشي في الحديد مش على البضاعة، فتقدر ترص فوق بعض.' }[f.what];
    } else return;
    out.hidden = false;
    out.querySelector('h2').textContent = NAMES[slug]; out.querySelector('p').textContent = why;
    out.querySelector('[data-page]').href = BASE + slug + EXT;
    out.querySelector('[data-wa]').href = wa(`السلام عليكم، موقع Alfa Rack رشحلي: ${NAMES[slug]}.\nعايز أعرف التفاصيل وعرض السعر. مقاسات المخزن: `);
  };
  find.addEventListener('change', run);
}

/* قياس الضغط على الاتصال وواتساب (إعلانات جوجل) */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="wa.me/"],a[href^="tel:"]');
  if (!a || typeof gtag !== 'function') return;
  if (a.href.includes('wa.me/')) gtag('event', 'conversion', { send_to: 'AW-16662708342/xtvLCL-BwcwZEPaAs4k-' });
  else gtag('event', 'phone_click', { page_path: location.pathname });
}, true);
