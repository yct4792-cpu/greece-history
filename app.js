{
const NOW = new Date().getFullYear();
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;
let LANG = 'zh'; try { if (localStorage.getItem('gr-lang') === 'en') LANG = 'en'; } catch (e) {}
const EN = LANG === 'en';
const T = (zh, en) => EN ? (en ?? zh) : zh;
document.documentElement.lang = EN ? 'en' : 'zh-CN';
if (EN) {
  document.title = 'History of Greece';
  for (const el of document.querySelectorAll('[data-en]')) el.innerHTML = el.dataset.en;
  for (const el of document.querySelectorAll('[data-en-ph]')) el.placeholder = el.dataset.enPh;
}
$('langBtn').textContent = EN ? '中文' : 'English';
$('langBtn').onclick = () => { try { localStorage.setItem('gr-lang', EN ? 'zh' : 'en'); } catch (e) {} location.reload(); };

const G = Object.fromEntries(GROUPS.map(g => [g.id, {...g, n: T(g.n, GROUPS_EN[g.id])}]));
// 时期
for (const d of DYN) { const e = DYN_EN[d.id] || {}; d.zn = d.n; d.zfull = d.full; if (EN) { d.n = e.n; d.full = e.full; d.cap = e.cap; d.f = e.f; d.l = e.l; d.d = e.d; d.h = e.h; } }
const D = Object.fromEntries(DYN.map(d => [d.id, d]));
const col = d => G[d.g].c;
const PRESENT = new Set(['rep3']);
const fy = (y, ap) => { if (y == null) return '—'; if (EN) return (ap ? 'c. ' : '') + (y < 0 ? (-y) + ' BC' : String(y)); return (ap ? '约' : '') + (y < 0 ? '前' + (-y) : String(y)); };
const span = (s, e, ap, present) => {
  if (s == null && e == null) return T('年代不详', 'date unknown');
  const a = fy(s, ap), b = e == null ? (present ? T('今', 'present') : '—') : fy(e, ap && e < 0);
  return s === e ? a : a + '—' + b.replace(/^(约|c\. )/, '');
};
const yrs = (s, e) => { if (s == null) return null; const t = e ?? NOW; return t - s - (s < 0 && t > 0 ? 1 : 0); };
const nY = (n, ap) => EN ? (ap ? 'c. ' : '') + n + ' yrs' : (ap ? '约' : '') + n + '年';
const dYears = d => yrs(d.s, d.e);
const dSpan = d => span(d.s, d.e, d.approx, PRESENT.has(d.id));
const CNN = n => EN ? (CN_EN[n] || n) : n;
const CATN = c => EN ? ({'政治':'Politics','战争':'War','文化':'Culture','科学':'Science','宗教':'Religion','经济':'Economy'}[c] || c) : c;
const KN = k => EN ? (PKINDS_EN[k] || k) : k;

// 统治者
const RL = [];
for (const d of DYN) (RUL[d.id] || []).forEach((r, k) => { const e = (RUL_EN[d.id] || [])[k] || [];
  RL.push({i: RL.length, k, dy: d.id, zt: r[0], en: r[1], t: EN ? r[1] : r[0], s: r[2], e: r[3], role: EN ? e[0] : r[4], note: EN ? e[1] : r[5], ap: !!r[6], q: r[7] || r[0]}); });
const byDyn = id => RL.filter(r => r.dy === id);
const short = t => t.replace(/（.*?）/g, '');
const isNow = r => r.e == null && r.s != null && PRESENT.has(r.dy);
const reign = r => (r.s == null || (r.e == null && !isNow(r))) ? null : yrs(r.s, r.e);
const reignTxt = r => { const n = reign(r); return n == null ? '' : n === 0 ? T('不足1年', '<1 yr') : nY(n); };
const rSpan = r => span(r.s, r.e, r.ap, isNow(r));
const rSub = r => EN ? r.zt : r.en;
// 事件
const ALLEV = EVT.map((e, i) => ({s: e[0], e: e[1], zt: e[2], dy: e[3], c: e[4], zd: e[5], q: e[6] || e[2], et: EVT_EN[i][0], ed: EVT_EN[i][1], en: EVT_EN[i][2]}))
  .concat(EVT_MORE.map(e => ({s: e[0], e: e[1], zt: e[2], dy: e[3], c: e[4], zd: e[5], q: e[6], et: e[7], ed: e[8], en: e[9]})));
const EV = ALLEV.map((e, i) => ({...e, i, t: EN ? e.et : e.zt, d: EN ? e.ed : e.zd})).sort((a, b) => a.s - b.s || a.i - b.i);
const EVI = Object.fromEntries(EV.map(e => [e.i, e]));
const evYear = e => e.e ? span(e.s, e.e, e.s < -700) : fy(e.s, e.s < -700);
// 名人、法律、地名
const PP = PPL.map((p, i) => ({i, zn: p[0], en: p[1], n: EN ? p[1] : p[0], b: p[2], x: p[3], k: p[4], dy: p[5], d: EN ? PPL_EN[i] : p[6], q: p[7] || p[0], ap: !!p[8]}));
const pYears = p => (p.b == null ? '?' : fy(p.b, p.ap)) + '—' + (p.x == null ? (p.b > 1900 ? '' : '?') : fy(p.x, p.ap && p.x < 0).replace(/^(约|c\. )/, ''));
const LW = LAWS.map((l, i) => ({i, y: l[0], t: EN ? LAWS_EN[i][0] : l[1], dy: l[2], who: EN ? LAWS_EN[i][1] : l[3], d: EN ? LAWS_EN[i][2] : l[4], q: l[5] || l[1], en: LAWS_EN[i][0]})).sort((a, b) => a.y - b.y);
const LWI = Object.fromEntries(LW.map(l => [l.i, l]));
const PK = Object.keys(PL);
const PLACE = k => { const p = PL[k], e = PL_EN[k]; return {k, zan: p[0], an: EN ? e[0] : p[0], ao: p[1], mn: EN ? p[3] : p[2], me: p[3], zmn: p[2], ct: EN ? (CT_EN[p[4]] || p[4]) : p[4], lon: p[5], lat: p[6], d: EN ? e[1] : p[7]}; };
const plName = k => EN ? PL_EN[k][0] : PL[k][0];
const plMod = k => EN ? PL[k][3] : PL[k][2];
const cnOf = (s, e) => { e = e ?? NOW; return CN.filter(c => c[1] <= e && (c[2] ?? NOW) >= s).map(c => CNN(c[0])); };
const ST = STORIES.map((s, i) => ({...s, i, title: EN ? s.t[1] : s.t[0], text: EN ? s.s[1] : s.s[0]}));
const SEP = EN ? ', ' : '、';

// ===== 维基百科与链接 =====
const wikiUrl = (lang, title) => `https://${lang}.wikipedia.org/wiki/${enc(title.replace(/ /g, '_'))}`;
const wikiSearch = (lang, q) => `https://${lang}.wikipedia.org/wiki/Special:Search?search=${enc(q)}&go=Go`;
const baike = q => 'https://baike.baidu.com/item/' + enc(q.replace(/\s*[（(].*?[)）]\s*/g, '').trim());
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + enc(q);
const links = (q, en) => `<div class="links"><button type="button" class="lk" data-wiki="zh|${esc(q)}">${T('读中文维基', 'Chinese Wikipedia')}</button>${en ? `<button type="button" class="lk" data-wiki="en|${esc(en)}">${T('读英文维基', 'Read on Wikipedia')}</button>` : ''}<a class="alt" href="${baike(q)}" target="_blank" rel="noopener">${T('百度百科', 'Baidu Baike')}</a><a class="alt" href="${ytSearch((en || q) + ' history')}" target="_blank" rel="noopener">${T('YouTube 视频', 'YouTube')}</a></div><p class="small">${T('“读维基”在本页弹窗中直接加载全文；其他链接在新窗口打开。检索词：', '"Read" loads the full article in this window; other links open a new tab. Search terms: ')}${esc(q)}${en ? ' / ' + esc(en) : ''}</p>`;
const API = lang => `https://${lang}.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*`;
const getJSON = (url, ms = 12000) => new Promise((res, rej) => { const c = typeof AbortController !== 'undefined' ? new AbortController() : null; const t = setTimeout(() => { c && c.abort(); rej(new Error('timeout')); }, ms); fetch(url, c ? {signal: c.signal} : {}).then(r => r.json()).then(j => { clearTimeout(t); res(j); }, e => { clearTimeout(t); rej(e); }); });
const thumbCache = new Map();
const wikiThumb = (lang, q, size = 640) => {
  const key = lang + '|' + q + '|' + size; if (thumbCache.has(key)) return thumbCache.get(key);
  const p = getJSON(API(lang) + `&action=query&generator=search&gsrlimit=1&gsrsearch=${enc(q)}&prop=pageimages&piprop=thumbnail&pithumbsize=${size}`)
    .then(j => { const pg = j.query && j.query.pages && j.query.pages[0]; return pg && pg.thumbnail ? {src: pg.thumbnail.source, title: pg.title} : null; }).catch(() => null);
  thumbCache.set(key, p); return p;
};
const heroHTML = id => `<figure class="hero" id="${id}" hidden></figure>`;
const fillHero = (id, lang, q) => { wikiThumb(lang, q).then(t => { const f = document.getElementById(id); if (!f || !t) return; f.hidden = false; f.innerHTML = `<img src="${esc(t.src)}" alt="${esc(t.title)}" loading="lazy" referrerpolicy="no-referrer"><figcaption>${T('图片：维基百科', 'Image: Wikipedia')} · ${esc(t.title)}</figcaption>`; }); };
const pageCache = new Map();
const loadPage = async (lang, q, exact) => {
  const key = lang + '|' + q; if (pageCache.has(key)) return pageCache.get(key);
  const parse = title => getJSON(API(lang) + `&action=parse&redirects=1&prop=text|displaytitle|langlinks&disableeditsection=1&disabletoc=1&page=${enc(title)}` + (lang === 'zh' ? '&variant=zh-cn' : ''));
  let j = await parse(q);
  if (j.error && !exact) {
    const s = await getJSON(API(lang) + `&action=query&list=search&srlimit=1&srsearch=${enc(q)}`);
    const hit = s.query && s.query.search && s.query.search[0];
    if (!hit) throw new Error('notfound');
    j = await parse(hit.title);
  }
  if (j.error) throw new Error('notfound');
  const out = {title: j.parse.title, html: j.parse.text, ll: Object.fromEntries((j.parse.langlinks || []).map(l => [l.lang, l.title]))};
  pageCache.set(key, out); return out;
};
const STOPH = /^(References|Notes|Citations|Sources|Further reading|External links|See also|Bibliography|Footnotes|参考文献|参考资料|参考|注释|注解|外部链接|参见|延伸阅读|相关条目|文献|脚注)/;
const cleanWiki = (html, lang) => {
  const doc = new DOMParser().parseFromString(`<div id="r">${html}</div>`, 'text/html');
  const root = doc.getElementById('r');
  root.querySelectorAll('script,style,link,meta,iframe,object,embed,form,input,button,.mw-editsection,.reference,.reflist,.references,.mw-references-wrap,.navbox,.navbox-styles,.vertical-navbox,.metadata,.ambox,.noprint,.mw-empty-elt,.sistersitebox,.portalbox,.hatnote,#coordinates,.printfooter,.mw-kartographer-maplink,.navigation-not-searchable,sup.noprint').forEach(n => n.remove());
  const po = root.querySelector('.mw-parser-output') || root;
  let cut = false;
  for (const el of [...po.children]) {
    if (!cut) { const h = el.matches('h2') ? el : el.matches('.mw-heading2') ? el.querySelector('h2') : null; if (h && STOPH.test(h.textContent.trim())) cut = true; }
    if (cut) el.remove();
  }
  root.querySelectorAll('*').forEach(el => { for (const a of [...el.attributes]) if (/^on/i.test(a.name) || a.name === 'style' && /expression|url\(/i.test(a.value)) el.removeAttribute(a.name); });
  root.querySelectorAll('img').forEach(img => { const s = img.getAttribute('src') || ''; if (s.startsWith('//')) img.setAttribute('src', 'https:' + s); else if (s.startsWith('/')) img.setAttribute('src', `https://${lang}.wikipedia.org` + s); img.removeAttribute('srcset'); img.setAttribute('loading', 'lazy'); img.setAttribute('referrerpolicy', 'no-referrer'); if (!/^https:\/\//.test(img.getAttribute('src'))) img.remove(); });
  root.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href') || ''; const m = h.match(/^\/wiki\/([^#?]+)/);
    if (m && !/^(File|Special|Help|Wikipedia|Template|Category|Portal|Talk|文件|File|Special|Help|模板|Category|Portal|Wikipedia|Talk|分类|帮助|特殊):/i.test(decodeURIComponent(m[1]))) { a.setAttribute('data-wk', decodeURIComponent(m[1]).replace(/_/g, ' ')); a.setAttribute('data-wl', lang); a.setAttribute('href', '#'); }
    else if (/^(https?:)?\/\//.test(h)) { a.setAttribute('href', h.startsWith('//') ? 'https:' + h : h); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
    else if (m) { a.setAttribute('href', `https://${lang}.wikipedia.org${h}`); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
    else a.removeAttribute('href'); });
  root.querySelectorAll('table').forEach(t => { const w = doc.createElement('div'); w.className = 'wtable'; t.replaceWith(w); w.appendChild(t); });
  return root.innerHTML;
};
const resolveEnToZh = async enTitle => { try { const j = await getJSON(API('en') + `&action=query&redirects=1&prop=langlinks&lllang=zh&titles=${enc(enTitle)}`); const pg = j.query.pages[0]; return pg.langlinks && pg.langlinks[0] ? pg.langlinks[0].title : null; } catch (e) { return null; } };

// ===== 主题 =====
let chart = null, relChart = null;
const setTheme = dark => {
  document.documentElement.classList.toggle('dark', dark);
  $('themeBtn').textContent = dark ? T('浅色', 'Light') : T('深色', 'Dark');
  $('themeBtn').setAttribute('aria-pressed', dark);
  try { localStorage.setItem('gr-theme', dark ? 'dark' : 'light'); } catch (e) {}
  if (chart) drawMap(); if (relChart) drawRel();
};
let dark0 = false; try { dark0 = localStorage.getItem('gr-theme') === 'dark'; } catch (e) {}
setTheme(dark0);
$('themeBtn').onclick = () => setTheme(!document.documentElement.classList.contains('dark'));

// ===== 标签 =====
const VIEWS = ['overview','timeline','dynasties','rulers','events','stories','map','people','rels','media','laws','world','charts','sources'];
const show = v => {
  const [v0, arg] = (v || '').split(':');
  v = VIEWS.includes(v0) ? v0 : 'overview';
  for (const x of VIEWS) $('v-' + x).classList.toggle('on', x === v);
  for (const b of $('tabs').children) { const on = b.dataset.v === v; b.setAttribute('aria-selected', on); if (on && b.scrollIntoView) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
  if (v === 'timeline') drawGantt();
  if (v === 'map') { if (arg) $('mapSel').value = arg; initMap(); }
  if (v === 'rels') initRel();
  if (v === 'media') initMedia();
};
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; location.hash = b.dataset.v; window.scrollTo({top: 0}); };
addEventListener('hashchange', () => show(location.hash.slice(1)));

// ===== 总览 =====
const LINE = ['neolithic','minoan','mycenaean','dark','archaic','classical','hellenistic','roman','b_const','b_theo','b_leo','b_just','b_her','b_isau','b_nike','b_amor','b_mac','b_duk','b_kom','b_ang','b_nic','b_pal','ottoman','revolution','k_otto','k_glucks','rep2','k_restored','junta','rep3'];
$('ribbon').innerHTML = LINE.map(id => { const d = D[id]; const n = Math.max(1, dYears(d));
  return `<button type="button" data-d="${id}" style="background:${col(d)};flex:${Math.pow(n, .45).toFixed(2)} 1 0" aria-label="${esc(d.full)}"><b>${esc(d.n)}</b><i>${esc(fy(d.s, d.approx))}</i></button>`; }).join('');
$('legend').innerHTML = GROUPS.map(g => `<span style="--c:${g.c}">${esc(G[g.id].n)}</span>`).join('');
$('stats').innerHTML = [[DYN.length, T('个时期与政权', 'periods & states')], [RL.length, T('位统治者与领导人', 'rulers & leaders')], [EV.length, T('件历史大事', 'events')], [ST.length, T('个历史故事', 'stories')], [PP.length, T('位名人', 'famous people')], [PK.length, T('个古今地名', 'places')], [VIDEOS.length, T('段视频', 'videos')], [T('约9000', 'c. 9,000'), T('年（新石器时代至今）', 'years of history')]]
  .map(([a, b]) => `<div class="stat"><b>${a}</b><span>${b}</span></div>`).join('');
$('groups').innerHTML = GROUPS.map(g => { const ds = DYN.filter(d => d.g === g.id);
  const s = Math.min(...ds.map(d => d.s)), e = ds.some(d => d.e == null) ? null : Math.max(...ds.map(d => d.e));
  const nr = RL.filter(r => D[r.dy].g === g.id).length, ne = EV.filter(x => D[x.dy].g === g.id).length;
  return `<div class="gcard" style="--c:${g.c}"><h4>${esc(G[g.id].n)}</h4><div class="small">${esc(span(s, e, g.id === 'bronze' || g.id === 'archaic', true))} · ${T(`${ds.length}个时期/政权 · ${nr}位统治者 · ${ne}件大事`, `${ds.length} periods/states · ${nr} rulers · ${ne} events`)}</div><div class="chips">${ds.map(d => `<button type="button" class="chip" data-d="${d.id}">${esc(d.n)}</button>`).join('')}</div></div>`; }).join('');

// ===== 时间轴 =====
const SEG = [[-7000, -3000, .02], [-3000, -800, .12], [-800, -30, .55], [-30, 1453, .36], [1453, 1821, .3], [1821, NOW + 1, 2.2]];
$('ganttScale').textContent = T('比例：前7000—前3000年每百年约2像素；前3000—前800年每百年约12像素；前800—前30年每百年约55像素；前30—1453年每百年约36像素；1453—1821年每百年约30像素；1821年以后每百年约220像素。', 'Scale per century: 2 px (7000–3000 BC), 12 px (3000–800 BC), 55 px (800–30 BC), 36 px (30 BC–1453), 30 px (1453–1821), 220 px (after 1821).');
const Y = y => { let p = 0; for (const [a, b, k] of SEG) { if (y <= b) return p + (Math.max(y, a) - a) * k; p += (b - a) * k; } return p; };
const items = DYN.slice().sort((a, b) => a.s - b.s || (b.e ?? NOW) - (a.e ?? NOW));
const laneEnd = [], lane = {};
for (const d of items) { const e = d.e ?? NOW; let L = laneEnd.findIndex(x => x <= d.s); if (L < 0) { L = laneEnd.length; laneEnd.push(e); } else laneEnd[L] = e; lane[d.id] = L; }
const NL = laneEnd.length;
const TICKS = [-7000, -5000, -3000, -2000, -1600, -1100, -800, -480, -323, -146, 1, 200, 330, 600, 800, 1000, 1204, 1453, 1600, 1821, 1900, 1974, 2000];
let gw = 0;
const drawGantt = () => {
  const g = $('gantt'); const W0 = g.parentElement.clientWidth; if (!W0 || W0 === gw) return; gw = W0;
  const ax = 56, lw = Math.max(58, (W0 - ax) / NL), W = ax + lw * NL, H = Y(NOW + 1) + 10;
  g.style.height = H + 'px'; g.style.width = W + 'px';
  let h = TICKS.map(t => `<div class="tick" style="top:${Y(t).toFixed(1)}px"><span>${esc(fy(t))}</span></div>`).join('');
  for (const d of items) {
    const top = Y(d.s), ht = Math.max(16, Y(d.e ?? NOW) - top), tiny = ht < 34;
    h += `<button type="button" class="bar${d.period ? ' period' : ''}${tiny ? ' tiny' : ''}" data-d="${d.id}" style="top:${top.toFixed(1)}px;height:${ht.toFixed(1)}px;left:${(ax + lane[d.id] * lw).toFixed(1)}px;width:${(lw - 3).toFixed(1)}px;background-color:${col(d)}" aria-label="${esc(d.full + ' ' + dSpan(d))}"><b>${esc(d.n)}</b>${tiny ? '' : esc(dSpan(d))}</button>`;
  }
  g.innerHTML = h;
};
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if ($('v-timeline').classList.contains('on')) { gw = 0; drawGantt(); } }).observe($('v-timeline'));

// ===== 时期 =====
$('dynList').innerHTML = GROUPS.map(g => `<div class="ghead" style="--c:${g.c}">${esc(G[g.id].n)}</div><div class="dgrid">${DYN.filter(d => d.g === g.id).map(d => {
  const n = dYears(d), nr = byDyn(d.id).length;
  return `<button type="button" class="dcard" style="--c:${col(d)}" data-d="${d.id}"><h4>${esc(d.full)}</h4><div class="en">${esc(EN ? d.zfull : d.en)}</div><div class="yr">${esc(dSpan(d))} · ${nY(n, d.approx)}</div><div class="meta">${T('中心：', 'Centre: ')}${esc(d.cap)}<br>${d.period ? T('时期名称', 'Period name') : T('首位：', 'First: ') + esc(d.f)} · ${T(`收录统治者${nr}位`, `${nr} rulers listed`)}</div></button>`; }).join('')}</div>`).join('');

// ===== 统治者 =====
$('rd').innerHTML = `<option value="">${T('全部时期', 'All periods')}</option>` + GROUPS.map(g => `<optgroup label="${esc(G[g.id].n)}">${DYN.filter(d => d.g === g.id && byDyn(d.id).length).map(d => `<option value="${d.id}">${esc(d.full)}</option>`).join('')}</optgroup>`).join('');
const rRow = r => { const d = D[r.dy];
  return `<button type="button" class="row" style="--c:${col(d)}" data-r="${r.i}"><span><span class="t">${esc(r.t)}</span><span class="s">${esc(r.role)} · ${esc(rSub(r))}</span></span><span class="y"><b>${esc(rSpan(r))}</b>${esc(reignTxt(r))}</span></button>`; };
const drawRulers = () => {
  const q = $('rq').value.trim().toLowerCase(), dy = $('rd').value, so = $('rs').value;
  let list = RL.filter(r => (!dy || r.dy === dy) && (!q || [r.zt, r.en, r.role, r.note, D[r.dy].n, D[r.dy].zn].join(' ').toLowerCase().includes(q)));
  $('rcount').textContent = T(`共 ${list.length} 位`, `${list.length} people`);
  if (so === 'l') { list = list.filter(r => reign(r) != null && !r.ap).sort((a, b) => reign(b) - reign(a)); $('rulerList').innerHTML = `<div class="rlist">${list.map(rRow).join('')}</div>`; return; }
  let h = '', cur = '';
  for (const r of list) { if (r.dy !== cur) { if (cur) h += '</div>'; cur = r.dy; const d = D[cur]; h += `<div class="ghead" style="--c:${col(d)}">${esc(d.full)}<span class="small">${esc(dSpan(d))}</span></div><div class="rlist">`; } h += rRow(r); }
  if (cur) h += '</div>';
  $('rulerList').innerHTML = h || `<p class="small">${T('没有找到匹配的统治者。', 'No matching rulers.')}</p>`;
};
for (const id of ['rq', 'rd', 'rs']) $(id).addEventListener('input', drawRulers);
drawRulers();

// ===== 大事 =====
let ecat = '';
$('eg').innerHTML = `<option value="">${T('全部阶段', 'All stages')}</option>` + GROUPS.map(g => `<option value="${g.id}">${esc(G[g.id].n)}</option>`).join('');
const drawCats = () => { $('ecats').innerHTML = ['', ...CATS].map(c => `<button type="button" class="chip${c === ecat ? ' sel' : ''}" data-c="${c}" aria-pressed="${c === ecat}">${c ? CATN(c) : T('全部类别', 'All categories')}</button>`).join(''); };
const evCard = e => { const d = D[e.dy];
  return `<button type="button" class="ev" style="--c:${col(d)}" data-e="${e.i}"><div class="yr">${esc(evYear(e))}<span class="tag">${esc(d.n)}</span><span class="tag">${esc(CATN(e.c))}</span></div><div class="tt">${esc(e.t)}</div><div class="en">${esc(EN ? e.zt : e.et)}</div><div class="ds">${esc(e.d)}</div></button>`; };
const drawEvents = () => {
  const q = $('eq').value.trim().toLowerCase(), g = $('eg').value;
  const list = EV.filter(e => (!ecat || e.c === ecat) && (!g || D[e.dy].g === g) && (!q || (e.zt + e.zd + e.et + e.ed + D[e.dy].n).toLowerCase().includes(q)));
  $('ecount').textContent = T(`共 ${list.length} 件`, `${list.length} events`);
  $('evList').innerHTML = list.map(evCard).join('') || `<p class="small">${T('没有找到匹配的事件。', 'No matching events.')}</p>`;
};
$('ecats').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; ecat = b.dataset.c; drawCats(); drawEvents(); };
$('eq').addEventListener('input', drawEvents); $('eg').addEventListener('input', drawEvents);
drawCats(); drawEvents();

// ===== 故事 =====
$('stList').innerHTML = ST.slice().sort((a, b) => (a.y ?? -1300) - (b.y ?? -1300)).map(s => `<button type="button" class="pcard" style="--c:${col(D[s.dy])}" data-s="${s.i}"><h4>${esc(s.title)}</h4><div class="yr">${s.y == null ? T('神话传说', 'Myth') : esc(fy(s.y, s.y < -700))} · ${esc(D[s.dy].n)}</div><div class="en">${esc(EN ? s.t[0] : s.t[1])}</div><div class="ds">${esc(s.text)}</div></button>`).join('');

// ===== 名人 =====
let pkind = '';
const drawKinds = () => { $('pkinds').innerHTML = ['', ...PKINDS].map(c => `<button type="button" class="chip${c === pkind ? ' sel' : ''}" data-k="${c}" aria-pressed="${c === pkind}">${c ? KN(c) : T('全部', 'All')}</button>`).join(''); };
const drawPeople = () => {
  const q = $('pq').value.trim().toLowerCase();
  const list = PP.filter(p => (!pkind || p.k === pkind) && (!q || [p.zn, p.en, p.d, p.k].join(' ').toLowerCase().includes(q))).sort((a, b) => (a.b ?? 0) - (b.b ?? 0));
  $('pcount').textContent = T(`共 ${list.length} 位`, `${list.length} people`);
  $('pList').innerHTML = list.map(p => `<button type="button" class="pcard" style="--c:${col(D[p.dy])}" data-p="${p.i}"><h4>${esc(p.n)}</h4><div class="yr">${esc(pYears(p))} · ${esc(KN(p.k))}</div><div class="en">${esc(EN ? p.zn : p.en)}</div><div class="ds">${esc(p.d)}</div></button>`).join('') || `<p class="small">${T('没有找到匹配的人物。', 'No matching people.')}</p>`;
};
$('pkinds').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; pkind = b.dataset.k; drawKinds(); drawPeople(); };
$('pq').addEventListener('input', drawPeople);
drawKinds(); drawPeople();

// ===== 法律 =====
$('lawList').innerHTML = LW.map(l => `<button type="button" class="ev" style="--c:${col(D[l.dy])}" data-l="${l.i}"><div class="yr">${esc(fy(l.y, l.y < -700))}<span class="tag">${esc(D[l.dy].n)}</span></div><div class="tt">${esc(l.t)}</div><div class="ds">${esc(l.who)}${T('：', ': ')}${esc(l.d)}</div></button>`).join('');

// ===== 同期 =====
$('wtable').tBodies[0].innerHTML = WORLD.map((w, i) => { const x = EN ? WORLD_EN[i] : [w[1], w[2], w[3]]; return `<tr><td>${esc(fy(w[0], w[0] < -700))}</td><td>${esc(x[0])}</td><td>${esc(x[1])}</td><td class="cn">${esc(x[2])}</td></tr>`; }).join('');
$('cntable').tBodies[0].innerHTML = DYN.filter(d => d.id !== 'occupation').map(d => `<tr><td class="name"><button type="button" data-d="${d.id}">${esc(d.full)}</button></td><td>${esc(dSpan(d))}</td><td>${esc(cnOf(d.s, d.e).join(SEP))}</td></tr>`).join('');

// ===== 地图 =====
const GROW = [[1832, ['Peloponnese','Attica','Central Greece','West Greece','Cyclades'], T('1832年独立时的疆域', '1832: borders at independence'), '#0d5eaf'], [1864, ['Ionian Islands'], T('1864年伊奥尼亚群岛', '1864: Ionian Islands'), '#3b82c4'], [1881, ['Thessalia','Arta'], T('1881年色萨利与阿尔塔', '1881: Thessaly and Arta'), '#16a34a'], [1913, ['West Macedonia','Centre Macedonia','Mount Athos','East Macedonia','Epirus','Crete','North Aegean'], T('1912—1914年巴尔干战争所得', '1912–1914: Balkan Wars gains'), '#d97706'], [1920, ['Thrace'], T('1919—1920年西色雷斯', '1919–1920: Western Thrace'), '#9333ea'], [1947, ['Dodecanese'], T('1947年多德卡尼斯群岛', '1947: Dodecanese'), '#dc2626']];
const AREA = {"West Macedonia":9918,"Arta":1082,"Epirus":7724,"Centre Macedonia":19753,"East Macedonia":6226,"Thrace":8325,"Mount Athos":342,"Thessalia":14259,"Central Greece":15431,"Attica":3745,"Peloponnese":15207,"West Greece":10846,"Crete":7931,"Cyclades":2404,"Dodecanese":2492,"North Aegean":3806,"Ionian Islands":2231};
const MAPD = DYN.filter(d => d.map);
$('mapSel').innerHTML = `<option value="_grow">${T('近代希腊领土扩张（1832—1947）', 'Growth of modern Greece (1832–1947)')}</option>` + GROUPS.map(g => `<optgroup label="${esc(G[g.id].n)}">${MAPD.filter(d => d.g === g.id).map(d => `<option value="${d.id}">${esc(d.full)} (${esc(dSpan(d))})</option>`).join('')}</optgroup>`).join('');
$('mapSel').value = 'classical';
const FB = {};
for (const f of MEDGEO.features) { let a = [180, 90, -180, -90]; const walk = c => { if (typeof c[0] === 'number') { a[0] = Math.min(a[0], c[0]); a[1] = Math.min(a[1], c[1]); a[2] = Math.max(a[2], c[0]); a[3] = Math.max(a[3], c[1]); } else c.forEach(walk); }; walk(f.geometry.coordinates); FB[f.properties.name] = a; }
const ZHN = Object.fromEntries(MEDGEO.features.map(f => [f.properties.name, EN ? f.properties.name : f.properties.zh]));
const mix = (hex, t, base) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const a = p(hex), b = p(base); return '#' + a.map((x, i) => Math.round(x * t + b[i] * (1 - t)).toString(16).padStart(2, '0')).join(''); };
const isDark = () => document.documentElement.classList.contains('dark');
const drawMap = () => {
  if (!chart) return;
  const dk = isDark();
  const land = dk ? '#2a2a2a' : '#f4f1ea', base = dk ? '#1d1a15' : '#ffffff', ink = dk ? '#f1ece3' : '#1c1a17';
  const v = $('mapSel').value; const regions = []; let pts = [], info = '', bb = null;
  const grow = bb2 => { bb = bb ? [Math.min(bb[0], bb2[0]), Math.min(bb[1], bb2[1]), Math.max(bb[2], bb2[2]), Math.max(bb[3], bb2[3])] : bb2.slice(); };
  if (v === '_grow') {
    let sum = 0; const leg = [];
    for (const [y, rs, label, c] of GROW) { rs.forEach(n => regions.push({name: n, itemStyle: {areaColor: c}})); sum += rs.reduce((a, n) => a + AREA[n], 0); leg.push(`<span><span class="sw" style="background:${c}"></span>${esc(label)}${T(`（累计约${sum.toLocaleString()}平方公里）`, ` (total c. ${sum.toLocaleString()} km²)`)}</span>`); }
    bb = [19, 34.6, 30, 42]; pts = ['athens', 'nafplio', 'corfu', 'thessaloniki', 'ioannina', 'candia', 'rhodes'];
    info = `<b>${T('近代希腊领土扩张', 'Growth of modern Greece')}</b><div class="growleg">${leg.join('')}</div><p class="small">${T('按今日行政区粗略划分：阿尔塔一带、东马其顿与西色雷斯、基克拉泽斯与多德卡尼斯的分界为近似。1920—1923年希腊一度控制东色雷斯和士麦那地区，1923年《洛桑条约》后归还土耳其，图中未画出。', 'Drawn roughly on today\'s regions; the Arta district, East Macedonia/Western Thrace and Cyclades/Dodecanese boundaries are approximate. Greece briefly held Eastern Thrace and the Smyrna zone in 1920–1923; these are not shown.')}</p>`;
  } else {
    const d = D[v], c = col(d), m = d.map;
    (m.r || []).forEach(n => { regions.push({name: n, itemStyle: {areaColor: c}}); grow(FB[n]); });
    (m.c || []).forEach(n => { if (FB[n]) { regions.push({name: n, itemStyle: {areaColor: mix(c, .38, dk ? '#2a2a2a' : '#ffffff')}}); grow(FB[n]); } });
    pts = m.p || [];
    info = `<b style="color:${c}">${esc(d.full)}</b> · ${esc(dSpan(d))}<br><span class="small">${T('核心地区：', 'Core area: ')}${esc((m.r || []).length === ALLGR.length ? T('希腊全境', 'all of Greece') : (m.r || []).map(n => ZHN[n]).join(SEP) || '—')}${(m.c || []).length ? T('；势力所及今日国家：', '; modern countries within reach: ') + esc(m.c.map(n => ZHN[n] || n).join(SEP)) : ''}</span><div class="chips"><button type="button" class="chip" data-d="${d.id}">${T('阅读详情：', 'Read: ')}${esc(d.n)}</button></div>`;
  }
  pts.forEach(k => { const p = PL[k]; grow([p[5] - .6, p[6] - .6, p[5] + .6, p[6] + .6]); });
  if (!bb) bb = [19, 34.6, 30, 42];
  const pad = Math.max(.6, (bb[2] - bb[0]) * .06);
  const data = pts.map(k => { const p = PLACE(k); return {name: p.an, value: [p.lon, p.lat], k, mn: p.mn}; });
  chart.setOption({
    backgroundColor: 'transparent',
    tooltip: {trigger: 'item', confine: true, formatter: x => x.seriesType === 'scatter' ? `<b>${esc(x.data.name)}</b><br>${T('今：', 'Today: ')}${esc(x.data.mn)}` : esc(ZHN[x.name] || x.name)},
    geo: {map: 'med', roam: true, boundingCoords: [[bb[0] - pad, bb[3] + pad], [bb[2] + pad, bb[1] - pad]], scaleLimit: {min: .5, max: 30},
      itemStyle: {areaColor: land, borderColor: dk ? '#555' : '#b9b2a6', borderWidth: .5},
      emphasis: {itemStyle: {areaColor: dk ? '#3a352c' : '#e8e1d4'}, label: {show: false}}, label: {show: false}, regions},
    series: [{type: 'scatter', coordinateSystem: 'geo', data, symbolSize: 9, itemStyle: {color: dk ? '#ffd27a' : '#b8281f', borderColor: base, borderWidth: 1.5},
      label: {show: true, formatter: x => x.data.name.replace(/（.*?）|\s*\(.*?\)/g, '').split(/／| \/ /)[0], position: 'right', fontSize: 11, color: ink, textBorderColor: base, textBorderWidth: 2}, labelLayout: {hideOverlap: true}, z: 5}]
  }, {notMerge: true});
  $('mapInfo').innerHTML = info + `<div class="chips">${pts.map(k => `<button type="button" class="chip" data-g="${k}">${esc(plName(k))} → ${esc(plMod(k))}</button>`).join('')}</div>`;
};
const noEcharts = el => { el.innerHTML = `<p class="small" style="padding:12px">${T('图表组件没有加载成功，请刷新重试。', 'The chart library did not load; please reload.')}</p>`; };
const initMap = () => {
  if (!window.echarts) return noEcharts($('mapbox'));
  if (!chart) { echarts.registerMap('med', MEDGEO); chart = echarts.init($('mapbox'), null, {renderer: 'canvas'}); chart.on('click', x => { if (x.seriesType === 'scatter') open('g', x.data.k); }); if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => chart && chart.resize()).observe($('mapbox')); }
  drawMap();
};
$('mapSel').addEventListener('input', drawMap);
$('mapReset').onclick = () => { if (chart) { chart.clear(); drawMap(); } };
const drawPlaces = () => {
  const q = $('plq').value.trim().toLowerCase();
  const list = PK.map(PLACE).filter(p => !q || [p.zan, p.an, p.ao, p.zmn, p.me, p.ct, p.d].join(' ').toLowerCase().includes(q));
  $('plcount').textContent = T(`共 ${list.length} 处`, `${list.length} places`);
  $('pltable').tBodies[0].innerHTML = list.map(p => `<tr><td class="name"><button type="button" data-g="${p.k}">${esc(p.an)}</button></td><td>${esc(p.ao)}</td><td>${esc(p.mn)}${EN ? '' : `<div class="en">${esc(p.me)}</div>`}</td><td>${esc(p.ct)}</td><td class="cn">${esc(p.d)}</td></tr>`).join('');
};
$('plq').addEventListener('input', drawPlaces); drawPlaces();

// ===== 关系图 =====
const findPerson = en => { const p = PP.find(x => x.en === en); if (p) return ['p', p.i]; const r = RL.find(x => x.en === en); if (r) return ['r', r.i]; return null; };
$('relSel').innerHTML = RELS.map((g, i) => `<option value="${i}">${esc(EN ? g.t[1] : g.t[0])}</option>`).join('');
const RC = ['#0d5eaf', '#c2410c', '#16a34a', '#6b4c9a', '#9b2c2c', '#b7791f'];
const drawRelList = g => { const nm = Object.fromEntries(g.nodes.map(n => [n[0], EN ? n[2] : n[1]]));
  $('relList').innerHTML = g.links.map(l => { const f = findPerson(l[0]) || findPerson(l[1]); return `<div class="row" style="--c:${RC[g.nodes.find(n => n[0] === l[0])[3] % RC.length]};padding-left:0"><span><span class="t">${esc(nm[l[0]])} → ${esc(nm[l[1]])}</span><span class="s">${esc(EN ? l[3] : l[2])}</span></span><span class="y"></span></div>`; }).join(''); };
const drawRel = () => {
  const g = RELS[+$('relSel').value || 0]; $('relDesc').textContent = EN ? g.d[1] : g.d[0]; drawRelList(g);
  if (!relChart) return;
  const dk = isDark(), ink = dk ? '#f1ece3' : '#1c1a17';
  const deg = {}; g.links.forEach(l => { deg[l[0]] = (deg[l[0]] || 0) + 1; deg[l[1]] = (deg[l[1]] || 0) + 1; });
  relChart.setOption({
    backgroundColor: 'transparent', color: RC,
    tooltip: {confine: true, formatter: x => x.dataType === 'edge' ? `${esc(x.data.sn)} → ${esc(x.data.tn)}<br>${esc(x.data.rel)}` : `<b>${esc(x.data.name)}</b><br>${esc(x.data.sub)}`},
    legend: [{data: g.cats.map(c => EN ? c[1] : c[0]), bottom: 4, left: 4, textStyle: {color: ink, fontSize: 11}, itemWidth: 12, itemHeight: 10}],
    series: [{type: 'graph', layout: 'force', roam: true, draggable: true, focusNodeAdjacency: true,
      force: {repulsion: 230, edgeLength: [50, 120], gravity: .08},
      categories: g.cats.map(c => ({name: EN ? c[1] : c[0]})),
      label: {show: true, position: 'right', fontSize: 11, color: ink, textBorderColor: dk ? '#16140f' : '#fff', textBorderWidth: 2},
      edgeSymbol: ['none', 'arrow'], edgeSymbolSize: 7,
      lineStyle: {color: dk ? '#8a8172' : '#a59d90', width: 1.2, curveness: .12, opacity: .85},
      emphasis: {lineStyle: {width: 2.5}, label: {fontWeight: 'bold'}},
      edgeLabel: {show: false, formatter: x => x.data.rel, fontSize: 10, color: ink},
      data: g.nodes.map(n => ({id: n[0], name: EN ? n[2] : n[1], sub: EN ? n[1] : n[2], category: n[3], symbolSize: 12 + Math.min(16, (deg[n[0]] || 1) * 2.5)})),
      links: g.links.map(l => ({source: l[0], target: l[1], rel: EN ? l[3] : l[2], sn: EN ? g.nodes.find(n => n[0] === l[0])[2] : g.nodes.find(n => n[0] === l[0])[1], tn: EN ? g.nodes.find(n => n[0] === l[1])[2] : g.nodes.find(n => n[0] === l[1])[1]}))}]
  }, {notMerge: true});
};
const initRel = () => {
  if (!window.echarts) { drawRel(); return noEcharts($('relbox')); }
  if (!relChart) { relChart = echarts.init($('relbox'), null, {renderer: 'canvas'}); relChart.on('click', x => { if (x.dataType !== 'node') return; const f = findPerson(x.data.id); if (f) open(f[0], f[1]); else open('w', [EN ? 'en' : 'zh', x.data.id, 1]); }); if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => relChart && relChart.resize()).observe($('relbox')); }
  drawRel();
};
$('relSel').addEventListener('input', drawRel);

// ===== 图片与视频 =====
const vCard = v => `<div class="vcard"><button type="button" class="vframe" data-yt="${v[0]}" aria-label="${T('播放：', 'Play: ')}${esc(EN ? v[2] : v[1])}"><img src="https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="play">${T('播放', 'Play')}</span></button><div class="vt">${esc(EN ? v[2] : v[1])}${EN ? '' : `<div class="en">${esc(v[2])}</div>`}<div><button type="button" class="chip" data-d="${v[3]}">${esc(D[v[3]].n)}</button> <a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">${T('在 YouTube 打开', 'Open on YouTube')}</a></div></div></div>`;
let mediaDone = false;
const initMedia = () => {
  if (mediaDone) return; mediaDone = true;
  $('mediaNote').innerHTML = T('图片和维基百科内容从网上实时载入，视频由 YouTube 提供，点“播放”后才会加载。如果在 claude.ai 私人页面里看不到，是因为该页面的安全设置挡住了外部内容；请用 GitHub 网页版：', 'Pictures and Wikipedia text load live from the web, and videos come from YouTube and load only when you tap Play. If they do not appear on the private claude.ai page, its security settings are blocking outside content; use the GitHub version: ') + '<a href="https://yct4792-cpu.github.io/greece-history/" target="_blank" rel="noopener">yct4792-cpu.github.io/greece-history</a>';
  $('vList').innerHTML = VIDEOS.map(vCard).join('');
  $('gList').innerHTML = GALLERY.map((x, i) => `<button type="button" class="gcell" data-gal="${i}"><span class="ph" id="gp${i}">${T('载入中…', 'Loading…')}</span><span>${esc(EN ? x[2] : x[1])}</span></button>`).join('');
  for (let k = 0; k < GALLERY.length; k += 20) {
    const part = GALLERY.slice(k, k + 20);
    getJSON(API('en') + `&action=query&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=500&titles=${enc(part.map(x => x[0]).join('|'))}`).then(j => {
      const map = {}; (j.query.normalized || []).forEach(n => map[n.to] = n.from); (j.query.redirects || []).forEach(n => map[n.to] = map[n.from] || n.from);
      for (const pg of j.query.pages || []) { const orig = map[pg.title] || pg.title; const i = GALLERY.findIndex(x => x[0] === orig); const el = document.getElementById('gp' + i); if (el) el.innerHTML = pg.thumbnail ? `<img src="${esc(pg.thumbnail.source)}" alt="${esc(GALLERY[i][2])}" loading="lazy" referrerpolicy="no-referrer">` : T('暂无图片', 'No image'); }
      part.forEach((x, n) => { const el = document.getElementById('gp' + (k + n)); if (el && el.textContent === T('载入中…', 'Loading…')) el.textContent = T('暂无图片', 'No image'); });
    }).catch(() => part.forEach((x, n) => { const el = document.getElementById('gp' + (k + n)); if (el) el.textContent = T('图片无法载入', 'Picture blocked'); }));
  }
};
const playYT = btn => { const id = btn.dataset.yt; btn.outerHTML = `<div class="vframe"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`; };

// ===== 图表 =====
const bars = (el, rows, max) => { max = max || Math.max(...rows.map(r => r.v));
  $(el).innerHTML = rows.map(r => `<button type="button" class="brow" style="--c:${r.c}" ${r.a || ''}><span class="lb">${esc(r.l)}</span><span class="tr"><span class="fl" style="display:block;width:${Math.max(1.5, r.v / max * 100).toFixed(1)}%"></span></span><span class="v">${esc(r.t ?? r.v)}</span></button>`).join(''); };
const main = DYN.filter(d => !d.period);
bars('c1', main.map(d => ({l: d.n, v: dYears(d), t: (d.approx ? T('约', '~') : '') + dYears(d), c: col(d), a: `data-d="${d.id}"`})));
const MON = /王|皇|苏丹|专制君主|僭主|统治者/, NOTMON = /总理|首相|总统|摄政|将军/;
const top = RL.filter(r => { const zr = RUL[r.dy][r.k][4]; return reign(r) != null && !r.ap && MON.test(zr) && !NOTMON.test(zr); }).sort((a, b) => reign(b) - reign(a)).slice(0, 20);
bars('c2', top.map(r => ({l: short(r.t), v: reign(r), t: reign(r), c: col(D[r.dy]), a: `data-r="${r.i}"`})));
bars('c3', DYN.filter(d => byDyn(d.id).length).map(d => ({l: d.n, v: byDyn(d.id).length, c: col(d), a: `data-d="${d.id}"`})));
bars('c4', DYN.filter(d => d.id.startsWith('b_')).map(d => ({l: d.n, v: dYears(d), c: col(d), a: `data-d="${d.id}"`})));
bars('c5', GROUPS.map(g => ({l: G[g.id].n, v: EV.filter(e => D[e.dy].g === g.id).length, c: g.c})));
const CC = ['#0d5eaf', '#9b2c2c', '#2f6f6a', '#c2410c', '#6b4c9a', '#b7791f', '#57534e', '#16a34a', '#be185d'];
bars('c6', CATS.map((c, i) => ({l: CATN(c), v: EV.filter(e => e.c === c).length, c: CC[i]})));
let acc = 0; bars('c7', GROW.map(([y, rs, label, c]) => { acc += rs.reduce((a, n) => a + AREA[n], 0); return {l: String(y), v: acc, t: Math.round(acc / 1000) + T('千', 'k'), c}; }));
bars('c8', PKINDS.map((k, i) => ({l: KN(k), v: PP.filter(p => p.k === k).length, c: CC[i]})));
$('dtable').tBodies[0].innerHTML = DYN.map(d => `<tr><td class="name"><button type="button" data-d="${d.id}">${esc(d.full)}</button></td><td>${esc(dSpan(d))}</td><td>${nY(dYears(d), d.approx)}</td><td>${byDyn(d.id).length}</td><td>${esc(d.cap)}</td><td>${esc(d.f)}</td><td>${esc(d.l)}</td></tr>`).join('');

// ===== 资料 =====
const SRC = [
  [T('维基百科：希腊历史', 'Chinese Wikipedia: History of Greece'), wikiSearch('zh', '希腊历史')],
  ['English Wikipedia: History of Greece', 'https://en.wikipedia.org/wiki/History_of_Greece'],
  ['English Wikipedia: List of Byzantine emperors', 'https://en.wikipedia.org/wiki/List_of_Byzantine_emperors'],
  ['English Wikipedia: List of heads of state of Greece', 'https://en.wikipedia.org/wiki/List_of_heads_of_state_of_Greece'],
  ['English Wikipedia: List of prime ministers of Greece', 'https://en.wikipedia.org/wiki/List_of_prime_ministers_of_Greece'],
  ['English Wikipedia: Territorial evolution of Greece', 'https://en.wikipedia.org/wiki/Territorial_evolution_of_Greece'],
  [T('希腊共和国总统府（英文）', 'Presidency of the Hellenic Republic'), 'https://www.presidency.gr/en/president/'],
  [T('希腊政府总理府（英文）', 'Office of the Prime Minister of Greece'), 'https://www.primeminister.gr/en/'],
  [T('Perseus 数字图书馆（古希腊原典与英译）', 'Perseus Digital Library (Greek texts and translations)'), 'https://www.perseus.tufts.edu/hopper/'],
  [T('希腊文化部古迹网站 Odysseus（英文）', 'Odysseus, Greek Ministry of Culture sites portal'), 'http://odysseus.culture.gr/index_en.html'],
  [T('大英博物馆：古希腊藏品', 'British Museum: Ancient Greece and Rome'), 'https://www.britishmuseum.org/collection/galleries/ancient-greece-and-rome'],
  [T('中国哲学书电子化计划：《史记·大宛列传》（大夏）', 'Chinese Text Project: Shiji, Account of Dayuan (Daxia)'), 'https://ctext.org/shiji/da-wan-lie-zhuan/zhs'],
  [T('Natural Earth 地图数据（公有领域）', 'Natural Earth map data (public domain)'), 'https://www.naturalearthdata.com/']
];
$('srcBody').innerHTML = (EN ? `
<h3>What this page covers</h3>
<div class="scroll"><table><thead><tr><th>Content</th><th>Count</th><th>Notes</th></tr></thead><tbody>
<tr><td>Periods and states</td><td>${DYN.length}</td><td>From the Neolithic to the Third Republic; Byzantium split by dynasty, plus Hellenistic kingdoms, Byzantine successor states and Frankish and Venetian rule</td></tr>
<tr><td>Rulers and leaders</td><td>${RL.length}</td><td>Macedonian, Ptolemaic and Seleucid kings, all Byzantine emperors, main Ottoman sultans, modern kings, presidents and prime ministers</td></tr>
<tr><td>Events</td><td>${EV.length}</td><td>Politics, war, culture, science, religion, economy</td></tr>
<tr><td>Stories</td><td>${ST.length}</td><td>Famous stories and legends with links to read more</td></tr>
<tr><td>People</td><td>${PP.length}</td><td>Nine fields</td></tr>
<tr><td>Laws and reforms</td><td>${LW.length}</td><td>From Draco to the 2024 marriage law</td></tr>
<tr><td>Places</td><td>${PK.length}</td><td>Greek cities in Greece, Asia Minor, Italy, Egypt and Central Asia</td></tr>
<tr><td>Relationship maps</td><td>${RELS.length}</td><td>Teachers and pupils, families, allies and rivals</td></tr>
<tr><td>Videos and pictures</td><td>${VIDEOS.length} / ${GALLERY.length}</td><td>Videos from YouTube; pictures loaded live from Wikipedia</td></tr>
</tbody></table></div>
<div class="note"><b>Thinner or unverified parts:</b><ul>
<li>Only representative figures for the Spartan kings, Athenian leaders, tyrants of Syracuse, later Ptolemies and Seleucids, the Despotate of Epirus, Trebizond, the Duchy of Athens and the Indo-Greeks.</li>
<li>19 Ottoman sultans with close links to Greece; a few short reigns are left out.</li>
<li>Only the main Greek prime ministers before 1974 (there were well over a hundred); the lists of presidents and prime ministers since 1974 are complete.</li>
<li>Minoan, Mycenaean and Dark Age dates are archaeological estimates; the Thera eruption is still dated between about 1600 and 1500 BC.</li>
<li>Many ancient birth and death dates are approximate, and some figures (Homer, Aesop, Lycurgus) may not have existed.</li>
<li>Map extents are rough sketches on modern borders; the area of modern Greece is estimated from today's regions.</li>
<li>Stories mix history and legend, as each one says; YouTube videos were found by search in December 2026 and may be removed or blocked from embedding.</li>
</ul></div>
<h3>Notes on dates</h3>
<ul><li>Ancient Greeks dated by Olympiads or by the names of archons, so conversions are often off by a year; the Athenian year began in summer, hence dates like 508/507 BC.</li>
<li>The Byzantine Empire is usually dated from the dedication of Constantinople in 330 (some use 395 or 476) to 1453. "Byzantine" is a later label; its people called themselves Romans.</li>
<li>Greece used the Julian calendar until 1923, so dates such as 25 March 1821 follow the calendar of the time.</li>
<li>Key dates were checked against at least two sources: Wikipedia lists in English and Chinese, the Greek Presidency's website and recent news.</li></ul>` : `
<h3>本页收录范围</h3>
<div class="scroll"><table><thead><tr><th>内容</th><th>数量</th><th>说明</th></tr></thead><tbody>
<tr><td>时期与政权</td><td>${DYN.length}</td><td>从新石器时代到第三共和国，拜占庭按王朝细分，并收录希腊化诸王国、拜占庭继承国和法兰克、威尼斯统治</td></tr>
<tr><td>统治者与领导人</td><td>${RL.length}</td><td>马其顿、托勒密、塞琉古等王室，拜占庭全部皇帝，奥斯曼主要苏丹，近代国王、总统与总理</td></tr>
<tr><td>历史大事</td><td>${EV.length}</td><td>政治、战争、文化、科学、宗教、经济六类</td></tr>
<tr><td>历史故事</td><td>${ST.length}</td><td>著名故事与传说，附延伸阅读</td></tr>
<tr><td>名人</td><td>${PP.length}</td><td>九类人物</td></tr>
<tr><td>法律与改革</td><td>${LW.length}</td><td>从德拉古法到2024年同性婚姻法</td></tr>
<tr><td>古今地名</td><td>${PK.length}</td><td>含希腊本土、小亚细亚、意大利、埃及、中亚的希腊城市</td></tr>
<tr><td>人物关系图</td><td>${RELS.length}</td><td>师承、家族、盟友与对手</td></tr>
<tr><td>视频与图片</td><td>${VIDEOS.length} / ${GALLERY.length}</td><td>视频来自 YouTube；图片从维基百科实时载入</td></tr>
</tbody></table></div>
<div class="note"><b>较简略或未完全核实的部分：</b><ul>
<li>斯巴达双王、雅典领导人、叙拉古僭主、托勒密和塞琉古后期君主、伊庇鲁斯专制国、特拉布宗、雅典公国、印度—希腊王国只收录代表性人物。</li>
<li>奥斯曼苏丹收录了与希腊关系较大的19位，省略了几位短暂在位者。</li>
<li>1974年以前的希腊首相只收录主要人物（总数超过一百任）；1974年以后的总理和总统为完整名单。</li>
<li>米诺斯、迈锡尼、黑暗时代的年代都是考古学约数；锡拉火山爆发的年代在约前1600年和约前1500年之间仍有争论。</li>
<li>古代人物的生卒年多为约数，部分（如荷马、伊索、来库古）是否真有其人也有争议。</li>
<li>地图上的范围是按今日国界和希腊行政区画的粗略示意；近代领土面积是按今日大区面积估算的。</li>
<li>故事里历史与传说并存，每个故事都写明了出处和可信程度；YouTube 视频是2026年12月搜索找到的，日后可能被删除或禁止嵌入。</li>
</ul></div>
<h3>年代说明</h3>
<ul><li>公元前的年代写作“前××”。古希腊以奥林匹亚纪年或执政官名纪年，换算成公历常有一年误差，例如雅典执政官年从夏季开始，所以常写作“前508/507年”。</li>
<li>拜占庭帝国一般以330年君士坦丁堡落成为起点（也有以395年或476年为起点的），以1453年君士坦丁堡陷落为终点。“拜占庭”是后人的叫法，当时的人自称“罗马人”。</li>
<li>1923年以前希腊使用儒略历，例如独立战争纪念日3月25日按当时的历法记录。</li>
<li>主要年代已用两种以上资料核对：英文和中文维基百科的列表、希腊总统府网站，以及近期新闻报道。</li></ul>`) + `
<h3>${T('资料链接（点开阅读原文）', 'Links to sources')}</h3>
<ul class="srcs">${SRC.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>
<h3>${T('使用方法', 'How to use')}</h3>
<ul>${EN ? '<li>Every pop-up has "Read on Wikipedia" buttons that load the full article inside this page, with its pictures; links inside the article keep opening in the same window, and "Back" returns.</li><li>Use the "中文 / English" button at the top to switch language; names are shown in both.</li><li>The Maps tab shows each period\'s territory and old and modern place names; the Relationships tab shows who was linked to whom.</li><li>The Dark button switches to a dark view; light is the default.</li>' : '<li>每个弹窗都有“读中文维基”“读英文维基”按钮，点了会在本页弹窗里直接加载维基百科全文和图片；文中的链接也在同一窗口继续打开，“返回”回到上一项。</li><li>右上角“English / 中文”可切换语言，人名、地名等关键词两种语言都会显示。</li><li>“地图”标签按时期看疆域和古今地名；“关系图”标签看人物之间的关系。</li><li>右上角可切换深色模式，默认为浅色。</li>'}</ul>`;

// ===== 弹窗 =====
const hist = [];
const modal = $('modal'), body = $('mbody');
let hid = 0;
const setHead = (title, c) => { $('mttl').textContent = title; $('shead').style.borderTopColor = c; $('mBack').style.visibility = hist.length < 2 ? 'hidden' : 'visible'; };
const rChip = r => `<button type="button" class="chip" data-r="${r.i}">${esc(short(r.t))}<span class="small"> ${esc(rSpan(r))}</span></button>`;
const eChip = e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(e.t)}</button>`;
const pChip = p => `<button type="button" class="chip" data-p="${p.i}">${esc(p.n)}</button>`;
const lChip = l => `<button type="button" class="chip" data-l="${l.i}">${esc(fy(l.y))} ${esc(l.t)}</button>`;
const gChip = k => `<button type="button" class="chip" data-g="${k}">${esc(plName(k))}${T('（今', ' (now ')}${esc(plMod(k))}${T('）', ')')}</button>`;
const dChip = d => `<button type="button" class="chip" data-d="${d.id}">${esc(d.full)}</button>`;
const sChip = s => `<button type="button" class="chip" data-s="${s.i}">${esc(s.title)}</button>`;
const vChip = v => `<button type="button" class="chip" data-v="${v[0]}">▶ ${esc(EN ? v[2] : v[1])}</button>`;
const overlap = (s, e) => r => r.s != null && r.s <= e && (r.e ?? NOW) >= s;
const render = ([type, id]) => {
  const hero = 'h' + (++hid);
  if (type === 'd') {
    const d = D[id], rs = byDyn(id), es = EV.filter(e => e.dy === id), idx = DYN.indexOf(d);
    const ps = PP.filter(p => p.dy === id), ls = LW.filter(l => l.dy === id), cn = cnOf(d.s, d.e), ss = ST.filter(s => s.dy === id), vs = VIDEOS.filter(v => v[3] === id);
    setHead(d.full, col(d));
    body.innerHTML = `${heroHTML(hero)}<h2>${esc(d.full)}</h2><div class="en">${esc(EN ? d.zfull : d.en)}</div><div class="sub">${esc(G[d.g].n)} · ${esc(dSpan(d))} (${nY(dYears(d), d.approx)})</div>
<div class="facts"><div class="w"><span>${T('中心/都城', 'Centre / capital')}</span>${esc(d.cap)}</div><div><span>${T('首位统治者', 'First ruler')}</span>${esc(d.f)}</div><div><span>${T('末位统治者', 'Last ruler')}</span>${esc(d.l)}</div><div><span>${T('存续', 'Duration')}</span>${nY(dYears(d), d.approx)}</div><div><span>${T('本页收录统治者', 'Rulers listed')}</span>${rs.length}</div><div class="w"><span>${T('同期中国', 'China at the time')}</span>${esc(cn.join(SEP) || '—')}</div></div>
<p>${esc(d.d)}</p><h3>${T('要点', 'Key points')}</h3><ul>${d.h.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
${d.map ? `<div class="chips"><button type="button" class="chip sel" data-map="${d.id}">${T('在地图上看范围', 'See it on the map')}</button></div>` : ''}
${ss.length ? `<h3>${T('故事', 'Stories')}</h3><div class="chips">${ss.map(sChip).join('')}</div>` : ''}
${vs.length ? `<h3>${T('视频', 'Videos')}</h3><div class="chips">${vs.map(vChip).join('')}</div>` : ''}
${rs.length ? `<h3>${T(`统治者（${rs.length}位）`, `Rulers (${rs.length})`)}</h3><div class="chips">${rs.map(rChip).join('')}</div>` : ''}
${es.length ? `<h3>${T(`相关大事（${es.length}件）`, `Events (${es.length})`)}</h3><div class="chips">${es.map(eChip).join('')}</div>` : ''}
${ps.length ? `<h3>${T('这一时期的名人', 'People of this period')}</h3><div class="chips">${ps.map(pChip).join('')}</div>` : ''}
${ls.length ? `<h3>${T('法律与改革', 'Laws and reforms')}</h3><div class="chips">${ls.map(lChip).join('')}</div>` : ''}
${d.map && d.map.p && d.map.p.length ? `<h3>${T('主要地点', 'Main places')}</h3><div class="chips">${d.map.p.map(gChip).join('')}</div>` : ''}
${links(d.q, d.en)}<div class="nav2"><button type="button" data-d="${DYN[idx - 1]?.id || ''}" ${idx ? '' : 'disabled'}>‹ ${esc(DYN[idx - 1]?.n || '')}</button><button type="button" data-d="${DYN[idx + 1]?.id || ''}" ${idx < DYN.length - 1 ? '' : 'disabled'}>${esc(DYN[idx + 1]?.n || '')} ›</button></div>`;
    fillHero(hero, 'en', d.en);
  } else if (type === 'r') {
    const r = RL[id], d = D[r.dy], sib = byDyn(r.dy), k = sib.indexOf(r), pv = sib[k - 1], nx = sib[k + 1];
    const s = r.s, e = r.e ?? (isNow(r) ? NOW : r.s);
    const same = s != null ? EV.filter(x => x.s >= s && x.s <= e) : EV.filter(x => x.dy === r.dy);
    const ppl = s != null ? PP.filter(p => p.b != null && p.b <= e && (p.x ?? NOW) >= s) : [];
    setHead(r.t, col(d));
    body.innerHTML = `${heroHTML(hero)}<h2>${esc(r.t)}</h2><div class="en">${esc(rSub(r))}</div><div class="sub">${esc(r.role)} · ${dChip(d)}</div>
<div class="facts"><div><span>${T('在位/任期', 'Reign / term')}</span>${esc(rSpan(r))}</div><div><span>${T('时长', 'Length')}</span>${esc(reignTxt(r) || T('不详', 'unknown'))}</div><div><span>${T('本表第几位', 'Position in list')}</span>${T(`第${k + 1}位（共${sib.length}位）`, `${k + 1} of ${sib.length}`)}</div><div><span>${T('身份', 'Role')}</span>${esc(r.role)}</div>${s != null ? `<div class="w"><span>${T('同期中国', 'China at the time')}</span>${esc(cnOf(s, e).join(SEP))}</div>` : ''}</div>
<p>${esc(r.note)}</p>${r.ap ? `<p class="small">${T('年代为约数或出自传说。', 'Dates are approximate or legendary.')}</p>` : ''}
${same.length ? `<h3>${T('在位期间的大事', 'Events in this reign')}</h3><div class="chips">${same.slice(0, 16).map(eChip).join('')}</div>` : ''}
${ppl.length ? `<h3>${T('同时代的名人', 'Contemporaries')}</h3><div class="chips">${ppl.slice(0, 14).map(pChip).join('')}</div>` : ''}
${links(r.q, r.en)}<div class="nav2"><button type="button" data-r="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹ ${T('前一位', 'Previous')}${pv ? T('：', ': ') + esc(short(pv.t)) : ''}</button><button type="button" data-r="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>${T('后一位', 'Next')}${nx ? T('：', ': ') + esc(short(nx.t)) : ''} ›</button></div>`;
    fillHero(hero, 'en', r.en);
  } else if (type === 'e') {
    const e = EVI[id], d = D[e.dy], k = EV.indexOf(e), pv = EV[k - 1], nx = EV[k + 1];
    const ys = e.s, ye = e.e ?? e.s;
    const who = RL.filter(overlap(ys, ye)).filter(r => !r.ap || ys > -700);
    const ppl = PP.filter(p => p.b != null && p.b <= ye && (p.x ?? NOW) >= ys);
    const wl = WORLD.map((w, i) => [w, i]).filter(([w]) => Math.abs(w[0] - ys) <= Math.max(15, Math.abs(ys) > 1000 && ys < 0 ? 80 : 15));
    setHead(e.t, col(d));
    body.innerHTML = `${heroHTML(hero)}<h2>${esc(e.t)}</h2><div class="en">${esc(EN ? e.zt : e.et)}</div><div class="sub">${esc(evYear(e))} · ${esc(CATN(e.c))} · ${dChip(d)}</div>
<p>${esc(e.d)}</p>
<div class="facts"><div class="w"><span>${T('同期中国', 'China at the time')}</span>${esc(cnOf(ys, ye).join(SEP))}</div></div>
${wl.length ? `<h3>${T('同期世界', 'Around the world')}</h3><ul>${wl.map(([w, i]) => { const x = EN ? WORLD_EN[i] : [w[1], w[2], w[3]]; return `<li>${esc(x[1])}; ${esc(x[2])}</li>`; }).join('')}</ul>` : ''}
${who.length ? `<h3>${T('当时在位的统治者', 'Rulers at the time')}</h3><div class="chips">${who.slice(0, 14).map(rChip).join('')}</div>` : ''}
${ppl.length ? `<h3>${T('同时代的名人', 'Contemporaries')}</h3><div class="chips">${ppl.slice(0, 12).map(pChip).join('')}</div>` : ''}
${links(e.q, e.en)}<div class="nav2"><button type="button" data-e="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹ ${T('上一件', 'Previous')}</button><button type="button" data-e="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>${T('下一件', 'Next')} ›</button></div>`;
    fillHero(hero, 'en', e.en);
  } else if (type === 'p') {
    const p = PP[id], d = D[p.dy], s = p.b ?? p.x, e = p.x ?? NOW;
    const who = s != null ? RL.filter(overlap(s, e)).filter(r => !r.ap) : [];
    const es = s != null ? EV.filter(x => x.s >= s && x.s <= e) : [];
    const rels = RELS.filter(g => g.nodes.some(n => n[0] === p.en));
    setHead(p.n, col(d));
    body.innerHTML = `${heroHTML(hero)}<h2>${esc(p.n)}</h2><div class="en">${esc(EN ? p.zn : p.en)}</div><div class="sub">${esc(KN(p.k))} · ${esc(pYears(p))} · ${dChip(d)}</div>
<p>${esc(p.d)}</p>${p.ap ? `<p class="small">${T('生卒年为约数。', 'Dates are approximate.')}</p>` : ''}
${s != null ? `<div class="facts"><div class="w"><span>${T('同期中国', 'China at the time')}</span>${esc(cnOf(s, e).join(SEP))}</div></div>` : ''}
${rels.length ? `<div class="chips">${rels.map(g => `<button type="button" class="chip sel" data-rel="${RELS.indexOf(g)}">${T('关系图：', 'Map: ')}${esc(EN ? g.t[1] : g.t[0])}</button>`).join('')}</div>` : ''}
${who.length ? `<h3>${T('同时代的统治者', 'Rulers in their lifetime')}</h3><div class="chips">${who.slice(0, 14).map(rChip).join('')}</div>` : ''}
${es.length ? `<h3>${T('生前的大事', 'Events in their lifetime')}</h3><div class="chips">${es.slice(0, 14).map(eChip).join('')}</div>` : ''}
${links(p.q, p.en)}`;
    fillHero(hero, 'en', p.en);
  } else if (type === 'l') {
    const l = LWI[id], d = D[l.dy];
    const es = EV.filter(x => Math.abs(x.s - l.y) <= 10);
    setHead(l.t, col(d));
    body.innerHTML = `<h2>${esc(l.t)}</h2><div class="sub">${esc(fy(l.y, l.y < -700))} · ${dChip(d)}</div>
<div class="facts"><div class="w"><span>${T('主持者', 'By')}</span>${esc(l.who)}</div><div class="w"><span>${T('同期中国', 'China at the time')}</span>${esc(cnOf(l.y, l.y).join(SEP))}</div></div>
<p>${esc(l.d)}</p>
${es.length ? `<h3>${T('前后十年的大事', 'Events within ten years')}</h3><div class="chips">${es.map(eChip).join('')}</div>` : ''}
${links(l.q, l.en)}`;
  } else if (type === 'g') {
    const p = PLACE(id), ds = DYN.filter(d => d.map && (d.map.p || []).includes(id));
    const nm = p.zan.replace(/（.*?）/g, '').split('／'), enm = PL_EN[id][0].replace(/\s*\(.*?\)/g, '').split(' / ');
    const es = EV.filter(e => nm.some(n => n.length > 1 && (e.zt + e.zd).includes(n)) || enm.some(n => n.length > 3 && (e.et + e.ed).includes(n)));
    setHead(p.an, '#0d5eaf');
    body.innerHTML = `${heroHTML(hero)}<h2>${esc(p.an)}</h2><div class="en">${esc(p.ao)}</div><div class="sub">${T('今：', 'Today: ')}${esc(p.mn)}${EN ? '' : `（${esc(p.me)}）`} · ${esc(p.ct)}</div>
<div class="facts"><div class="w"><span>${T('说明', 'Note')}</span>${esc(p.d)}</div><div><span>${T('经度', 'Longitude')}</span>${p.lon}°E</div><div><span>${T('纬度', 'Latitude')}</span>${p.lat}°N</div></div>
${ds.length ? `<h3>${T('相关时期（点开看地图）', 'Related periods (open the map)')}</h3><div class="chips">${ds.map(d => `<button type="button" class="chip" data-map="${d.id}">${esc(d.n)}</button>`).join('')}</div>` : ''}
${es.length ? `<h3>${T('相关大事', 'Related events')}</h3><div class="chips">${es.slice(0, 14).map(eChip).join('')}</div>` : ''}
${links(nm[0], enm[0])}
<div class="links"><a class="alt" href="https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=11/${p.lat}/${p.lon}" target="_blank" rel="noopener">${T('在 OpenStreetMap 上看今天的位置', 'See it today on OpenStreetMap')}</a></div>`;
    fillHero(hero, 'en', enm[0]);
  } else if (type === 's') {
    const s = ST[id], d = D[s.dy], vs = VIDEOS.filter(v => v[3] === s.dy);
    setHead(s.title, col(d));
    body.innerHTML = `${heroHTML(hero)}<h2>${esc(s.title)}</h2><div class="en">${esc(EN ? s.t[0] : s.t[1])}</div><div class="sub">${s.y == null ? T('神话传说', 'Myth') : esc(fy(s.y, s.y < -700))} · ${dChip(d)}</div>
<div class="story"><p>${esc(s.text)}</p></div>
${vs.length ? `<h3>${T('相关视频', 'Related videos')}</h3><div class="chips">${vs.map(vChip).join('')}</div>` : ''}
${links(s.q, s.en)}<div class="nav2"><button type="button" data-s="${id > 0 ? id - 1 : ''}" ${id > 0 ? '' : 'disabled'}>‹ ${T('上一个故事', 'Previous story')}</button><button type="button" data-s="${id < ST.length - 1 ? id + 1 : ''}" ${id < ST.length - 1 ? '' : 'disabled'}>${T('下一个故事', 'Next story')} ›</button></div>`;
    fillHero(hero, 'en', s.en);
  } else if (type === 'v') {
    const v = VIDEOS.find(x => x[0] === id);
    setHead(EN ? v[2] : v[1], col(D[v[3]]));
    body.innerHTML = `<div class="vcard"><div class="vframe"><iframe src="https://www.youtube-nocookie.com/embed/${v[0]}?rel=0" title="YouTube" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><div class="vt">${esc(v[2])}</div></div>
<p class="small">${T('视频由 YouTube 提供。如果播放不了，可能是上传者不允许嵌入，或你所在的页面挡住了外部内容。', 'Video provided by YouTube. If it will not play, the uploader may not allow embedding, or this page blocks outside content.')}</p>
<div class="links"><a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">${T('在 YouTube 打开', 'Open on YouTube')}</a></div><div class="chips">${dChip(D[v[3]])}</div>`;
  } else if (type === 'w') {
    const [lang, q, fromEn] = id;
    setHead(q, '#0d5eaf');
    const tag = 'w' + hid;
    body.innerHTML = `<div id="${tag}"><p class="small">${T('正在从维基百科载入……', 'Loading from Wikipedia…')}</p></div>`;
    (async () => {
      let L = lang, Q = q, exact = false;
      if (fromEn && lang === 'zh') { const z = await resolveEnToZh(q); if (z) { Q = z; exact = true; } else L = 'en'; }
      try {
        const pg = await loadPage(L, Q, exact);
        const box = document.getElementById(tag); if (!box) return;
        const other = L === 'zh' ? 'en' : 'zh', ot = pg.ll[other];
        $('mttl').textContent = pg.title;
        box.innerHTML = `<h2>${esc(pg.title)}</h2><div class="sub">${L === 'zh' ? T('中文维基百科', 'Chinese Wikipedia') : T('英文维基百科', 'English Wikipedia')} · CC BY-SA 4.0</div>
<div class="links">${ot ? `<button type="button" class="lk" data-wiki="${other}|${esc(ot)}|x">${other === 'en' ? T('看英文版：', 'English: ') : T('看中文版：', 'Chinese: ')}${esc(ot)}</button>` : ''}<a class="alt" href="${wikiUrl(L, pg.title)}" target="_blank" rel="noopener">${T('在新窗口打开原文', 'Open original in new tab')}</a></div>
<div class="wk">${cleanWiki(pg.html, L)}</div>
<p class="small">${T('内容来自维基百科，按 CC BY-SA 4.0 许可使用；已去掉参考文献等部分，完整内容请看原文。', 'Text from Wikipedia under CC BY-SA 4.0; references and similar sections are omitted. See the original for the full article.')}</p>`;
      } catch (err) {
        const box = document.getElementById(tag); if (!box) return;
        box.innerHTML = `<p>${err.message === 'notfound' ? T('维基百科上没有找到这个条目。', 'No matching Wikipedia article was found.') : T('这里无法直接载入维基百科（可能是网络问题，或当前页面的安全设置挡住了外部内容，例如 claude.ai 私人页面）。可以在新窗口打开，或使用 GitHub 网页版。', 'Wikipedia could not be loaded here (a network problem, or this page\'s security settings block outside content, as on the private claude.ai page). Open it in a new tab, or use the GitHub version.')}</p>
<div class="links"><a href="${wikiSearch(L, Q)}" target="_blank" rel="noopener">${T('在新窗口打开维基百科', 'Open Wikipedia in a new tab')}</a><a class="alt" href="https://yct4792-cpu.github.io/greece-history/" target="_blank" rel="noopener">${T('GitHub 网页版', 'GitHub version')}</a></div>`;
      }
    })();
  }
  body.scrollTop = 0;
};
const open = (type, id) => {
  if (id === '' || id == null) return;
  hist.push([type, id]); render(hist[hist.length - 1]);
  if (!modal.classList.contains('on')) { modal.classList.add('on'); document.body.style.overflow = 'hidden'; $('mClose').focus({preventScroll: true}); }
};
const close = () => { modal.classList.remove('on'); hist.length = 0; document.body.style.overflow = ''; };
$('mClose').onclick = close;
$('mBack').onclick = () => { if (hist.length > 1) { hist.pop(); render(hist[hist.length - 1]); } };
modal.addEventListener('click', e => { if (e.target === modal) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) close(); });
document.addEventListener('click', e => {
  const yt = e.target.closest('[data-yt]'); if (yt && yt.tagName === 'BUTTON') { playYT(yt); return; }
  const m = e.target.closest('[data-map]');
  if (m) { close(); $('mapSel').value = m.dataset.map; if (location.hash === '#map') show('map'); else location.hash = 'map'; window.scrollTo({top: 0}); return; }
  const rl = e.target.closest('[data-rel]');
  if (rl) { close(); $('relSel').value = rl.dataset.rel; if (location.hash === '#rels') show('rels'); else location.hash = 'rels'; window.scrollTo({top: 0}); drawRel(); return; }
  const wk = e.target.closest('[data-wk]'); if (wk) { e.preventDefault(); open('w', [wk.dataset.wl, wk.dataset.wk, 0]); return; }
  const w = e.target.closest('[data-wiki]'); if (w) { const [l, q, x] = w.dataset.wiki.split('|'); open('w', [l, q, 0]); return; }
  const gal = e.target.closest('[data-gal]'); if (gal) { open('w', [EN ? 'en' : 'zh', GALLERY[+gal.dataset.gal][0], 1]); return; }
  const b = e.target.closest('[data-d],[data-r],[data-e],[data-p],[data-l],[data-g],[data-s],[data-v]'); if (!b || b.disabled) return;
  const ds = b.dataset;
  if (ds.d !== undefined) open('d', ds.d);
  else if (ds.r !== undefined) open('r', ds.r === '' ? '' : +ds.r);
  else if (ds.e !== undefined) open('e', ds.e === '' ? '' : +ds.e);
  else if (ds.p !== undefined) open('p', +ds.p);
  else if (ds.l !== undefined) open('l', +ds.l);
  else if (ds.s !== undefined) open('s', ds.s === '' ? '' : +ds.s);
  else if (ds.v !== undefined) open('v', ds.v);
  else open('g', ds.g);
});
show(location.hash.slice(1));
}
