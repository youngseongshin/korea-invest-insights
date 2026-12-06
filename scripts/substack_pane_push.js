// KII post -> Substack draft, run inside a logged-in https://<pub>.substack.com page.
//
// Why in-page: Substack auth is an HttpOnly session cookie that scripts cannot read, and
// the browser pane denies local-network access, so nothing is served from this machine.
// Everything is fetched from public CORS-open sources (raw GitHub markdown, live site SVG)
// and the page's own session authenticates the same-origin Substack API calls.
//
// Converts: SVG figures -> PNG, markdown tables -> PNG (Substack has no table node),
// [^key] -> native footnotes, bold/italic/code/links, bullets, headings, rules.
// Site-relative links (/post/..., /ko/post/...) become absolute site URLs, because Substack
// resolves a relative href against the publication domain and the link breaks.
//
// Use (javascript_tool):
//   1. open https://<pub>.substack.com/publish/post/<draftId> in the pane (logged in)
//   2. paste this file once: it defines window.__kiiRun(overrides)
//   3. window.__kiiRun({slug:'<slug>', draft:<id>, dry:true})   structure/GEO/CTA/Gmail-102KB check, no writes
//   4. window.__kiiRun({slug:'<slug>', draft:<id>})             render, upload, replace the draft body
//      (options: injectCta30:true adds a ~30% blog/Telegram CTA if absent; compactFootnotes:'auto'|true|false)
//   5. poll window.__kii -> {step, done, total, error, result, summary, hash}; never await run
//   6. await window.__kiiVerify({draft:<id>})        reread the saved draft: figure, table and
//      footnote counts must match __kii.summary, no literal markdown, no unuploaded image,
//      plus warnings for Gmail 102KB clip risk, top GEO 3-line summary, and ~30% CTA placement
//   7. await window.__kiiPublish({draft:<id>})       refuses a title that is already published,
//      defaults daily/auxiliary posts to send:false (web archive only), guards <18h email bursts,
//      publishes ({send:true} emails subscribers; pass send:false for web only), returns the URL
//      (await window.__kiiDuplicates({title, id}) runs only the duplicate check: {scanned, dup})
//   8. on a https://substack.com page, paste this file again and
//      await window.__kiiNote({title, desc, url})    posts the Note, returns its URL
//   9. record: scripts/substack_record_browser_publish.py --slug ... --substack-url ...
//      --draft-id ... --note-url ...   (post_publish_distribution.py waits for this receipt)
// Footnote numbers follow first reference. The draft stays private until you publish it.
// Literal markdown or HTML left in a text node means the converter missed a construct.
window.__kiiLintRes = [/\[\^/, /\]\(/, /<\/?\w+/, /\*\*/, /&\w+;/, /^!\[/];
// An HTML entity left in image alt text is read aloud literally by screen readers ("P&amp;L").
window.__kiiAltRe = /&#?\w+;/;
// A link that is not absolute resolves against the Substack domain, so it is a defect.
window.__kiiLinkOk = href => /^(https?:\/\/|mailto:)/i.test(href || '');
window.__kiiBadLinks = n => (n.marks || []).filter(m => m.type === 'link' && !window.__kiiLinkOk((m.attrs || {}).href))
  .map(m => 'relative link: ' + (m.attrs || {}).href);

// Daily market wraps and auxiliary briefs stay blog-only or web-only (send:false) to protect open rates (M-20261206-21).
window.__kiiAuxSlugRe = /^kr-(daily-wrap|kr-close-briefing|market-close|intelligence-brief)-/i;
window.__kiiAuxTitleRe = /^(daily\s+(korea\s+|kr\s+)?(market\s+)?wrap|kr\s+close\s+briefing|korea\s+market\s+close|daily\s+intelligence)/i;
window.__kiiIsAuxiliaryPost = ({slug = '', title = '', meta = {}} = {}) => {
  const mode = String((meta && meta.substack_mode) || '').trim().toLowerCase();
  const emailFlag = String((meta && meta.substack_email) ?? '').trim().toLowerCase();
  if (mode === 'blog_only') return {auxiliary: true, mode: 'blog_only', reason: 'frontmatter substack_mode=blog_only'};
  if (mode === 'web_only') return {auxiliary: true, mode: 'web_only', reason: 'frontmatter substack_mode=web_only'};
  if (['false', 'no', '0'].includes(emailFlag)) return {auxiliary: true, mode: 'web_only', reason: 'frontmatter substack_email=false'};
  if (window.__kiiAuxSlugRe.test(slug || '')) return {auxiliary: true, mode: 'web_only', reason: 'daily/auxiliary slug'};
  if (window.__kiiAuxTitleRe.test((title || '').trim())) return {auxiliary: true, mode: 'web_only', reason: 'daily/auxiliary title'};
  return {auxiliary: false, mode: 'email', reason: 'flagship'};
};

// Estimate Gmail HTML payload size to catch clipping near the 102KB (102,400B) ceiling before sending.
window.__kiiEstimateEmailBytes = doc => {
  const enc = new TextEncoder();
  const blen = s => enc.encode(s || '').length;
  const WRAPPER_BYTES = 18000;
  const WARN_BYTES = 95000;
  const LIMIT_BYTES = 102400;
  let bodyBytes = 0;
  let footnoteBytes = 0;
  const walkBytes = n => {
    if (!n || typeof n !== 'object') return 0;
    if (n.type === 'text') {
      let b = blen(n.text || '');
      for (const mk of n.marks || []) {
        if (mk.type === 'link') b += 72 + blen((mk.attrs || {}).href || '');
        else b += 14;
      }
      return b;
    }
    if (n.type === 'captionedImage') {
      const im = ((n.content || [])[0] || {}).attrs || {};
      return 420 + blen(im.src || '') + blen(im.alt || '');
    }
    if (n.type === 'footnoteAnchor') return 88;
    const overhead = n.type === 'paragraph' ? 32 : n.type === 'heading' ? 40 : n.type === 'list_item' ? 36
      : n.type === 'blockquote' ? 64 : n.type === 'footnote' ? 140 : 24;
    let sum = overhead;
    for (const ch of n.content || []) sum += walkBytes(ch);
    return sum;
  };
  for (const node of (doc && doc.content) || []) {
    const b = walkBytes(node);
    if (node && node.type === 'footnote') footnoteBytes += b;
    else bodyBytes += b;
  }
  const estimatedBytes = WRAPPER_BYTES + bodyBytes + footnoteBytes;
  return {
    estimatedBytes, bodyBytes, footnoteBytes, wrapperBytes: WRAPPER_BYTES,
    warnBytes: WARN_BYTES, limitBytes: LIMIT_BYTES, clipRisk: estimatedBytes > WARN_BYTES,
  };
};

// Inspect top GEO summary (date + primary source + key figures) and ~30% clickable CTA placement.
window.__kiiInspectGeoAndCta = (doc, slug = '') => {
  const all = (doc && doc.content) || [];
  const body = [];
  for (const n of all) {
    if (!n) continue;
    if (n.type === 'footnote') break;
    body.push(n);
  }
  // Drop trailing language footer + hr if present
  if (body.length >= 2 && body[body.length - 2].type === 'horizontal_rule') {
    const tailTxt = JSON.stringify(body[body.length - 1]);
    if (tailTxt.includes('This analysis is also available in')) body.splice(body.length - 2, 2);
  }
  const nodeText = n => {
    if (!n) return '';
    if (n.type === 'text') return n.text || '';
    return (n.content || []).map(nodeText).join(' ');
  };
  const nodeLinks = n => {
    const out = [];
    const walk = x => {
      if (!x) return;
      if (x.type === 'text') {
        for (const mk of x.marks || []) if (mk.type === 'link' && mk.attrs && mk.attrs.href) out.push(mk.attrs.href);
      }
      (x.content || []).forEach(walk);
    };
    walk(n);
    return out;
  };

  // GEO check across opening blocks (first 6 non-image blocks)
  const opening = body.filter(n => n.type !== 'captionedImage').slice(0, 6);
  const openText = opening.map(nodeText).join('\n');
  const hasDate = /\b202\d-\d{2}-\d{2}\b|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s*202\d\b/i.test(openText);
  const hasSource = /\b(?:source|sources|primary\s+source|data|filing|filings|dart|sec|edgar|customs|krx|ir\b|bok|motie|mfds|kipris)\b/i.test(openText);
  let bulletCount = 0;
  for (const n of opening) {
    if (n.type === 'bullet_list') bulletCount += (n.content || []).length;
    else if (n.type === 'blockquote' && /\d/.test(nodeText(n))) bulletCount += 1;
  }
  const geoPresent = hasDate && hasSource && bulletCount >= 2;

  // CTA placement check (~30% target band: 15%..45% of body blocks)
  const ctaMatches = [];
  const totalBody = Math.max(1, body.length);
  body.forEach((n, idx) => {
    const links = nodeLinks(n).filter(h =>
      /t\.me\/korea_invest_insights/i.test(h) ||
      (slug ? h.includes(`/post/${slug}`) : /koreainvestinsights\.com\/post\//i.test(h))
    );
    if (links.length) {
      const pct = Math.round(((idx + 1) / totalBody) * 100);
      ctaMatches.push({index: idx, positionPct: pct, links});
    }
  });
  const bestCta = ctaMatches.find(c => c.positionPct >= 15 && c.positionPct <= 45) || ctaMatches[0] || null;
  return {
    geoSummary: {present: geoPresent, hasDate, hasSource, bulletCount},
    cta30: {
      found: !!bestCta,
      positionPct: bestCta ? bestCta.positionPct : null,
      inTargetBand: !!(bestCta && bestCta.positionPct >= 15 && bestCta.positionPct <= 45),
      links: bestCta ? bestCta.links : [],
      bodyBlocks: body.length,
    },
  };
};

window.__kiiRun = (over = {}) => {
  const CFG = {slug: '', draft: 0, lang: 'en', dry: false, injectCta30: false, compactFootnotes: 'auto',
    ctaText: '', geoPoints: null,
    raw: 'https://raw.githubusercontent.com/youngseongshin/korea-invest-insights/main',
    site: 'https://koreainvestinsights.com', ...over};
  const LANGS = [['English', '', 'en'], ['Korean', '/ko', 'ko'], ['Japanese', '/ja', 'ja'], ['Chinese', '/zh', 'zh'],
                 ['Spanish', '/es', 'es'], ['French', '/fr', 'fr'], ['Vietnamese', '/vi', 'vi']];
  const st = window.__kii = {step: 'init', done: 0, total: 0, error: null, result: null, doc: null, hash: null};

  const INLINE = new RegExp(
    '(?<fn>\\[\\^(?<fnkey>[^\\]]+)\\])' +
    '|(?<bi>\\*\\*\\*(?<bit>.+?)\\*\\*\\*)' +
    '|(?<b>\\*\\*(?<bt>.+?)\\*\\*)' +
    '|(?<sb><strong>(?<sbt>.+?)</strong>)' +
    '|(?<i>\\*(?!\\s)(?<it>.+?)(?<!\\s)\\*)' +
    '|(?<c>`(?<ct>[^`]+)`)' +
    '|(?<l>\\[(?<lt>[^\\]]+)\\]\\((?<lu>[^)\\s]+)\\))', 'g');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Figure alt comes from an HTML attribute, so decode its entities once (&amp;lt; stays &lt;).
  const NAMED = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'"};
  const unesc = s => s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(amp|lt|gt|quot|apos));/gi, (m, d, x, n) =>
    d ? String.fromCodePoint(+d) : x ? String.fromCodePoint(parseInt(x, 16)) : NAMED[n.toLowerCase()]);

  class Numbering {
    constructor(defs) { this.defs = defs; this.order = []; }
    number(key) {
      if (!(key in this.defs)) throw new Error('footnote reference without definition: ' + key);
      if (!this.order.includes(key)) this.order.push(key);
      return this.order.indexOf(key) + 1;
    }
  }
  const addMark = (n, mark) => n.type === 'text' ? {...n, marks: [...(n.marks || []), mark]} : n;
  const absHref = u => /^\/(?!\/)/.test(u) ? CFG.site + u : u;

  function parseInline(text, nums) {
    const out = [];
    let pos = 0;
    for (const m of text.matchAll(INLINE)) {
      const g = m.groups;
      if (m.index > pos) out.push({type: 'text', text: text.slice(pos, m.index)});
      if (g.fn) out.push({type: 'footnoteAnchor', attrs: {number: nums.number(g.fnkey)}});
      else if (g.bi) parseInline(g.bit, nums).forEach(n => out.push(addMark(addMark(n, {type: 'strong'}), {type: 'em'})));
      else if (g.b || g.sb) parseInline(g.bt || g.sbt, nums).forEach(n => out.push(addMark(n, {type: 'strong'})));
      else if (g.i) parseInline(g.it, nums).forEach(n => out.push(addMark(n, {type: 'em'})));
      else if (g.c) out.push({type: 'text', text: g.ct, marks: [{type: 'code'}]});
      else if (g.l) {
        const link = {type: 'link', attrs: {href: absHref(g.lu), target: '_blank', rel: 'noopener noreferrer nofollow', class: null}};
        parseInline(g.lt, nums).forEach(n => out.push(addMark(n, link)));
      }
      pos = m.index + m[0].length;
    }
    if (pos < text.length) out.push({type: 'text', text: text.slice(pos)});
    return out.filter(n => n.type !== 'text' || n.text);
  }

  function inlineHtml(text, nums) {
    return parseInline(text, nums).map(n => {
      if (n.type === 'footnoteAnchor') return `<sup class="fn">${n.attrs.number}</sup>`;
      let s = esc(n.text);
      for (const mk of n.marks || []) {
        s = mk.type === 'strong' ? `<b>${s}</b>` : mk.type === 'em' ? `<i>${s}</i>`
          : mk.type === 'code' ? `<code>${s}</code>` : `<span class="lk">${s}</span>`;
      }
      return s;
    }).join('');
  }

  const TABLE_CSS = '#t{width:920px;padding:14px 18px 16px;box-sizing:content-box;color:#1f2328;background:#fff;' +
    'font:14px/1.45 Helvetica,Arial,sans-serif}table{border-collapse:collapse;width:100%}' +
    'th{background:#eef2f1;text-align:left;font-weight:700;padding:8px 10px;border-bottom:2px solid #0f6b57}' +
    'td{padding:7px 10px;border-bottom:1px solid #dfe5e3;vertical-align:top}' +
    'tr:nth-child(even) td{background:#f8faf9}.r{text-align:right}.c{text-align:center}' +
    'sup.fn{font-size:.72em;color:#0f6b57;font-weight:700;margin-left:1px}' +
    '.lk{color:#0b5cad;text-decoration:underline}code{font:12.5px Menlo,monospace;background:#eef2f1;padding:1px 4px;border-radius:3px}';

  function parseTable(lines) {
    const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    const rows = lines.map(cells);
    if (!rows[1].every(c => /^:?-{3,}:?$/.test(c))) throw new Error('table without separator: ' + lines[0].slice(0, 60));
    const aligns = rows[1].map(c => (c.endsWith(':') && !c.startsWith(':')) ? 'r' : (c.startsWith(':') && c.endsWith(':')) ? 'c' : 'l');
    const body = [rows[0], ...rows.slice(2)];
    for (const r of body) if (r.length !== rows[0].length) throw new Error('ragged table row: ' + r.slice(0, 2));
    return [body, aligns];
  }

  async function loadImage(src) {
    return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('image load failed')); im.src = src; });
  }
  const toPng = async (im, w, h) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
    return new Promise(res => cv.toBlob(res, 'image/png'));
  };
  async function svgToBlob(svgUrl) {
    const text = await (await fetch(svgUrl)).text();
    const m = text.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
    if (!m) throw new Error('no viewBox: ' + svgUrl);
    const w = Math.round(+m[1]), h = Math.round(+m[2]);
    const im = await loadImage(URL.createObjectURL(new Blob([text], {type: 'image/svg+xml'})));
    return {blob: await toPng(im, w * 2, h * 2), w: w * 2, h: h * 2};
  }
  async function rasterUrl(url) {
    if (/\.svg$/i.test(url)) return svgToBlob(url);
    if (!/\.png$/i.test(url)) throw new Error('unsupported image type: ' + url);
    const blob = await (await fetch(url)).blob();
    const bm = await createImageBitmap(blob);
    return {blob, w: bm.width, h: bm.height};
  }
  async function tableToBlob(rows, aligns, nums) {
    const cell = (tag, c, a) => `<${tag}${a === 'r' ? ' class="r"' : a === 'c' ? ' class="c"' : ''}>${inlineHtml(c, nums)}</${tag}>`;
    const head = rows[0].map((c, i) => cell('th', c, aligns[i])).join('');
    const body = rows.slice(1).map(r => '<tr>' + r.map((c, i) => cell('td', c, aligns[i])).join('') + '</tr>').join('');
    const inner = `<div id="t"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
    const host = document.createElement('div');
    host.style.cssText = 'all:initial;position:absolute;left:-99999px;top:0';
    const root = host.attachShadow({mode: 'open'});
    root.innerHTML = `<style>${TABLE_CSS}</style>${inner}`;
    document.body.appendChild(host);
    const h = Math.ceil(root.getElementById('t').getBoundingClientRect().height);
    host.remove();
    const w = 956;
    const scale = 1.5;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%">` +
      `<div xmlns="http://www.w3.org/1999/xhtml"><style>${TABLE_CSS}</style>${inner}</div></foreignObject></svg>`;
    const im = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    return {blob: await toPng(im, Math.round(w * scale), Math.round(h * scale)), w: Math.round(w * scale), h: Math.round(h * scale)};
  }

  const imageNode = (src, alt, w, h, bytes) => ({type: 'captionedImage', attrs: {}, content: [{type: 'image2', attrs: {
    src, srcNoWatermark: null, fullscreen: null, imageSize: null, height: h, width: w, resizeWidth: null, bytes, alt,
    title: null, type: 'image/png', href: null, belowTheFold: false, topImage: false, internalRedirect: null}}]});

  const api = async (method, path, body) => {
    const r = await fetch('/api/v1' + path, {method, credentials: 'same-origin',
      headers: {'Content-Type': 'application/json'}, body: body ? JSON.stringify(body) : undefined});
    const t = await r.text();
    if (!r.ok) throw new Error(`${method} ${path} ${r.status} ${t.slice(0, 200)}`);
    return t ? JSON.parse(t) : {};
  };
  const dataUri = blob => new Promise(res => { const f = new FileReader(); f.onload = () => res(f.result); f.readAsDataURL(blob); });
  const upload = async blob => (await api('POST', '/image', {image: await dataUri(blob), postId: CFG.draft})).url;
  const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
    .map(b => b.toString(16).padStart(2, '0')).join('');

  async function run() {
    st.step = 'fetch';
    const postUrl = `${CFG.raw}/content/post/${CFG.slug}`;
    const md = await (await fetch(`${postUrl}/index.${CFG.lang}.md`)).text();
    const fm = md.split('---');
    const meta = {};
    let listKey = null;
    for (const line of fm[1].trim().split('\n')) {
      const li = line.match(/^\s+-\s+(.+)$/);
      if (li && listKey) {
        if (!Array.isArray(meta[listKey])) meta[listKey] = [];
        meta[listKey].push(li[1].trim().replace(/^["']|["']$/g, ''));
        continue;
      }
      const k = line.indexOf(':');
      if (k > 0) {
        const key = line.slice(0, k).trim();
        const val = line.slice(k + 1).trim();
        if (!val) {
          meta[key] = [];
          listKey = key;
        } else {
          meta[key] = val.replace(/^["']|["']$/g, '');
          listKey = null;
        }
      }
    }
    const body = fm.slice(2).join('---').replace(/^\n+|\n+$/g, '');
    const defs = {}, lines = [];
    for (const l of body.split('\n')) {
      const m = l.match(/^\[\^([^\]]+)\]:\s*(.+)$/);
      if (m) defs[m[1]] = m[2].trim(); else lines.push(l);
    }
    const nums = new Numbering(defs);
    // Footer links only for languages that exist; many posts are ko+en only.
    const have = [];
    for (const l of LANGS) if ((await fetch(`${postUrl}/index.${l[2]}.md`, {method: 'HEAD'})).ok) have.push(l);
    const content = [], images = [];
    let bullets = [];
    const flush = () => { if (bullets.length) { content.push({type: 'bullet_list', content: bullets}); bullets = []; } };
    const addImage = (name, alt, w, h, blob) => {
      images.push({name, blob, content: null});
      const node = imageNode('local:' + name, alt, w, h, blob ? blob.size : 0);
      images[images.length - 1].node = node;
      content.push(node);
    };

    st.step = 'convert';
    for (let i = 0; i < lines.length;) {
      const s = lines[i].trim();
      if (!s) { flush(); i++; continue; }
      // Blog-only block (for example an interactive iframe): Substack cannot run it, so skip to the end marker.
      if (s.startsWith('<!-- blog-only')) {
        flush();
        while (i < lines.length && !lines[i].includes('<!-- /blog-only -->')) i++;
        if (i >= lines.length) throw new Error('blog-only block without end marker');
        i++; continue;
      }
      if (s.startsWith('<div') && s.includes('fig-scroll')) {
        flush();
        const im = s.match(/<img src="([^"]+)" alt="([^"]*)"/);
        if (!im) throw new Error('figure wrapper without img: ' + s.slice(0, 80));
        const stem = im[1].split('/').pop().replace(/\.svg$/, '').replace(/\./g, '-');
        const name = `fig-${String(images.length + 1).padStart(2, '0')}-${stem}.png`;
        const r = CFG.dry ? {blob: null, w: 0, h: 0} : await svgToBlob(CFG.site + im[1]);
        addImage(name, unesc(im[2]), r.w, r.h, r.blob);
        i++; continue;
      }
      const mi = s.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (mi) {
        flush();
        const stem = mi[2].split('/').pop().replace(/\.[a-z]+$/i, '').replace(/\./g, '-');
        const name = `fig-${String(images.length + 1).padStart(2, '0')}-${stem}.png`;
        const r = CFG.dry ? {blob: null, w: 0, h: 0} : await rasterUrl(mi[2].startsWith('/') ? CFG.site + mi[2] : mi[2]);
        addImage(name, unesc(mi[1]), r.w, r.h, r.blob);
        i++; continue;
      }
      if (s.startsWith('|')) {
        flush();
        let j = i;
        while (j < lines.length && lines[j].trim().startsWith('|')) j++;
        const [rows, aligns] = parseTable(lines.slice(i, j).map(l => l.trim()));
        const name = `table-${String(images.length + 1).padStart(2, '0')}.png`;
        const r = CFG.dry ? (rows.forEach(rw => rw.forEach(c => inlineHtml(c, nums))), {blob: null, w: 0, h: 0}) : await tableToBlob(rows, aligns, nums);
        addImage(name, 'Table: ' + rows[0].map(c => c.replace(/\[\^[^\]]+\]/g, '')).join(' | '), r.w, r.h, r.blob);
        i = j; continue;
      }
      if (/^[-*] /.test(s)) {
        bullets.push({type: 'list_item', content: [{type: 'paragraph', content: parseInline(s.slice(2), nums)}]});
        i++; continue;
      }
      flush();
      const hm = s.match(/^(#{1,4}) (.+)$/);
      if (hm) content.push({type: 'heading', attrs: {level: hm[1].length}, content: parseInline(hm[2], nums)});
      else if (['---', '***', '___'].includes(s)) content.push({type: 'horizontal_rule'});
      else if (s.startsWith('> ')) content.push({type: 'blockquote', content: [{type: 'paragraph', content: parseInline(s.slice(2), nums)}]});
      else content.push({type: 'paragraph', content: parseInline(s, nums)});
      i++;
    }
    flush();

    const postSlug = meta.slug || CFG.slug;
    const preCheck = window.__kiiInspectGeoAndCta({type: 'doc', content}, postSlug);

    // Prepend a 3-line GEO summary when supplied via frontmatter (geo_points) or CFG.geoPoints and not yet present.
    const geoPoints = Array.isArray(CFG.geoPoints) && CFG.geoPoints.length
      ? CFG.geoPoints
      : (Array.isArray(meta.geo_points) && meta.geo_points.length ? meta.geo_points : []);
    if (!preCheck.geoSummary.present && geoPoints.length) {
      const geoDate = meta.geo_date || String(meta.date || '').slice(0, 10) || new Date().toISOString().slice(0, 10);
      const geoSource = meta.geo_source || 'DART / KRX / company filings';
      const geoHeader = {type: 'paragraph', content: parseInline(`**Key Takeaways (${geoDate})** · Primary sources: ${geoSource}`, new Numbering({}))};
      const geoList = {type: 'bullet_list', content: geoPoints.slice(0, 3).map(pt =>
        ({type: 'list_item', content: [{type: 'paragraph', content: parseInline(String(pt), new Numbering({}))}]}))};
      content.unshift(geoHeader, geoList);
    }

    // Optional ~30% clickable CTA injection when missing from the 15%-45% body band.
    const midCheck = window.__kiiInspectGeoAndCta({type: 'doc', content}, postSlug);
    if (CFG.injectCta30 && !midCheck.cta30.inTargetBand && content.length >= 4) {
      const targetIdx = Math.max(2, Math.min(content.length - 1, Math.round(content.length * 0.30)));
      let insertIdx = targetIdx;
      const lo = Math.max(2, Math.floor(content.length * 0.20));
      const hi = Math.min(content.length - 1, Math.ceil(content.length * 0.42));
      for (let k = lo; k <= hi; k++) {
        if (content[k].type === 'heading') { insertIdx = k; break; }
      }
      const ctaMd = CFG.ctaText || (
        `Full comparison tables and bilingual archive: [Read the web edition on Korea Invest Insights](${CFG.site}/post/${postSlug}/). ` +
        `For real-time Korean intraday filing and flow alerts (e.g., DART earnings flashes and foreign net-flow shifts), join [@korea_invest_insights on Telegram](https://t.me/korea_invest_insights).`
      );
      content.splice(insertIdx, 0, {type: 'blockquote', content: [{type: 'paragraph', content: parseInline(ctaMd, new Numbering({}))}]});
    }

    const em = {type: 'em'};
    const foot = [{type: 'text', text: 'This analysis is also available in ', marks: [em]}];
    have.forEach(([name, prefix], k) => {
      if (k) foot.push({type: 'text', text: k === have.length - 1 ? (have.length === 2 ? ' and ' : ', and ') : ', ', marks: [em]});
      foot.push({type: 'text', text: name, marks: [em, {type: 'link', attrs: {
        href: `${CFG.site}${prefix}/post/${postSlug}/`, target: '_blank', rel: 'noopener noreferrer nofollow', class: null}}]});
    });
    foot.push({type: 'text', text: '.', marks: [em]});
    content.push({type: 'horizontal_rule'}, {type: 'paragraph', content: foot});

    const compactFnDef = raw => {
      // Shorten verbose footnote text and long link labels to keep Gmail HTML below 102KB.
      let out = raw.replace(/\s+/g, ' ').trim();
      // Shorten verbose markdown link labels (>48 chars) to concise labels.
      out = out.replace(/\[([^\]]{49,})\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) => {
        const shortLabel = label.slice(0, 44).replace(/\s+\S*$/, '') + '…';
        return `[${shortLabel}](${url})`;
      });
      // Trim overly long prose around or without links while keeping the first markdown link intact.
      if (out.length > 180) {
        const linkMatch = out.match(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/);
        if (linkMatch) {
          const prefix = out.slice(0, linkMatch.index).trim();
          const shortPrefix = prefix.length > 90 ? prefix.slice(0, 87).replace(/\s+\S*$/, '') + '… ' : (prefix ? prefix + ' ' : '');
          out = `${shortPrefix}${linkMatch[0]}`.trim();
        } else {
          out = out.slice(0, 177).replace(/\s+\S*$/, '') + '…';
        }
      }
      return out;
    };
    const buildFootnotes = compact => nums.order.map((key, n) => {
      const rawNode = {type: 'footnote', attrs: {number: n + 1},
        content: [{type: 'paragraph', content: parseInline(defs[key], new Numbering({}))}]};
      if (!compact) return rawNode;
      const cmpNode = {type: 'footnote', attrs: {number: n + 1},
        content: [{type: 'paragraph', content: parseInline(compactFnDef(defs[key]), new Numbering({}))}]};
      const rawSize = window.__kiiEstimateEmailBytes({type: 'doc', content: [rawNode]}).footnoteBytes;
      const cmpSize = window.__kiiEstimateEmailBytes({type: 'doc', content: [cmpNode]}).footnoteBytes;
      return cmpSize < rawSize ? cmpNode : rawNode;
    });
    const bodyOnlyLen = content.length;
    let compactedFootnotes = CFG.compactFootnotes === true;
    content.push(...buildFootnotes(compactedFootnotes));
    let emailSize = window.__kiiEstimateEmailBytes({type: 'doc', content});
    if (CFG.compactFootnotes === 'auto' && emailSize.clipRisk && nums.order.length) {
      content.splice(bodyOnlyLen);
      compactedFootnotes = true;
      content.push(...buildFootnotes(true));
      emailSize = window.__kiiEstimateEmailBytes({type: 'doc', content});
    }
    emailSize.compactedFootnotes = compactedFootnotes;

    const doc = {type: 'doc', content};
    const stripped = JSON.stringify(content.filter(n => n.type !== 'captionedImage'));
    st.hash = await sha(stripped);
    const auxPolicy = window.__kiiIsAuxiliaryPost({slug: postSlug, title: meta.title || '', meta});
    const finalChecks = window.__kiiInspectGeoAndCta(doc, postSlug);
    st.summary = {slug: postSlug, blocks: content.length, images: images.length, footnotes: nums.order.length,
      unusedDefs: Object.keys(defs).filter(k => !nums.order.includes(k)).length,
      auxPolicy, recommendedSend: !auxPolicy.auxiliary, emailSize,
      geoSummary: finalChecks.geoSummary, cta30: finalChecks.cta30};
    const bad = [];
    const lintWalk = n => {
      if (n.type === 'text') for (const re of window.__kiiLintRes) if (re.test(n.text)) bad.push(re.source + ': ' + n.text.slice(0, 80));
      if (n.type === 'text') bad.push(...window.__kiiBadLinks(n));
      if (n.type === 'image2' && window.__kiiAltRe.test(n.attrs.alt || '')) bad.push('alt entity: ' + n.attrs.alt.slice(0, 80));
      (n.content || []).forEach(lintWalk);
    };
    content.forEach(lintWalk);
    st.lint = bad.slice(0, 20);
    let desc = meta.description || '';
    if (desc.length > 240) desc = desc.slice(0, 237).replace(/\s+\S*$/, '') + '…';
    if (CFG.dry) { st.doc = doc; st.step = 'dry-done'; return; }
    if (bad.length) throw new Error('lint failed (' + bad.length + '): ' + bad[0]);

    st.total = images.length + 1;
    st.step = 'upload';
    const urls = {};
    for (const im of images) { urls['local:' + im.name] = await upload(im.blob); st.done++; }
    let cover = null;  // many posts have no cover file
    if (meta.image) {
      const cr = await fetch(`${postUrl}/${meta.image}`);
      if (cr.ok) cover = await upload(await cr.blob());
    }
    st.done++;
    const walk = n => { if (n.attrs && urls[n.attrs.src]) n.attrs.src = urls[n.attrs.src]; (n.content || []).forEach(walk); };
    walk(doc);
    st.step = 'save';
    const put = {draft_title: meta.title, draft_subtitle: desc, draft_body: JSON.stringify(doc)};
    if (cover) put.cover_image = cover;
    const r = await api('PUT', '/drafts/' + CFG.draft, put);
    st.result = {id: r.id, title: (r.draft_title || '').slice(0, 60), bodyLen: (r.draft_body || '').length};
    try { sessionStorage.setItem('kii-summary-' + CFG.draft, JSON.stringify(st.summary)); } catch (e) { /* verify takes expect */ }
    st.step = 'done';
  }
  run().catch(e => { st.error = String(e && e.stack || e).slice(0, 600); st.step = 'error'; });
  return 'started';
};

window.__kiiGetDraft = async draft => {
  const r = await fetch(`/api/v1/drafts/${draft}`, {credentials: 'same-origin'});
  if (!r.ok) throw new Error(`GET /drafts/${draft} ${r.status}`);
  return r.json();
};

// Reread the saved draft. expect defaults to the summary the last live __kiiRun for this
// draft kept in sessionStorage, so the check also works after reloading the tab.
window.__kiiVerify = async ({draft, expect, strictEmailSize = false, requireGeo = false, requireCta30 = false} = {}) => {
  const d = await window.__kiiGetDraft(draft);
  const doc = JSON.parse(d.draft_body || '{"type":"doc","content":[]}');
  const got = {blocks: (doc.content || []).length, images: 0, footnotes: 0, notUploaded: 0};
  const lint = [], links = [];
  const walk = n => {
    if (n.type === 'captionedImage') got.images++;
    if (n.type === 'footnote') got.footnotes++;
    if (n.type === 'image2' && !/^https:\/\//.test((n.attrs || {}).src || '')) got.notUploaded++;
    if (n.type === 'text') for (const re of window.__kiiLintRes) if (re.test(n.text)) lint.push(re.source + ': ' + n.text.slice(0, 80));
    if (n.type === 'text') links.push(...window.__kiiBadLinks(n));
    if (n.type === 'image2' && window.__kiiAltRe.test((n.attrs || {}).alt || '')) lint.push('alt entity: ' + n.attrs.alt.slice(0, 80));
    (n.content || []).forEach(walk);
  };
  (doc.content || []).forEach(walk);
  let want = expect || null;
  if (!want) try { want = JSON.parse(sessionStorage.getItem('kii-summary-' + draft) || 'null'); } catch (e) { want = null; }
  const postSlug = (want && want.slug) || d.slug || '';
  const emailSize = window.__kiiEstimateEmailBytes(doc);
  const {geoSummary, cta30} = window.__kiiInspectGeoAndCta(doc, postSlug);
  const auxPolicy = (want && want.auxPolicy) || window.__kiiIsAuxiliaryPost({slug: postSlug, title: d.draft_title || ''});
  const problems = [];
  const warnings = [];
  if (!d.draft_title) problems.push('no title');
  if (got.notUploaded) problems.push(got.notUploaded + ' image(s) not uploaded');
  if (lint.length) problems.push('literal markdown/HTML: ' + lint[0]);
  if (links.length) problems.push(links.length + ' ' + links[0]);
  if (want) {
    for (const k of ['blocks', 'images', 'footnotes']) if (want[k] !== got[k]) problems.push(`${k} ${got[k]} != expected ${want[k]}`);
  } else {
    problems.push('no expected summary: run __kiiRun for this draft in this tab first, or pass expect');
  }
  if (emailSize.clipRisk) {
    const msg = `Gmail 102KB clip risk (~${Math.round(emailSize.estimatedBytes / 1024)}KB > 95KB)`;
    warnings.push(msg);
    if (strictEmailSize) problems.push(msg);
  }
  if (!geoSummary.present) {
    const msg = 'top GEO 3-line summary (date + primary source + key figures) missing or incomplete';
    warnings.push(msg);
    if (requireGeo) problems.push(msg);
  }
  if (!cta30.found) {
    const msg = 'no clickable blog/Telegram CTA link found in body';
    warnings.push(msg);
    if (requireCta30) problems.push(msg);
  } else if (!cta30.inTargetBand) {
    const msg = `CTA link at ${cta30.positionPct}% (target band 15-45% around 30%)`;
    warnings.push(msg);
    if (requireCta30) problems.push(msg);
  }
  return {ok: !problems.length, problems, warnings, got, expected: want, emailSize, geoSummary, cta30,
    auxPolicy, recommendedSend: !auxPolicy.auxiliary, title: d.draft_title,
    published: !!d.is_published, slug: d.slug || null, lint: lint.slice(0, 10), links: links.slice(0, 10)};
};

// Every post of the public archive, newest first. Since 2026-11-24 the API rejects limit=50 and
// offset (HTTP 400) and answers {posts, nextCursor}; the next page is &cursor=<nextCursor>.
// A bare array (the old shape) is accepted only when it is one short page, because it has no
// cursor to follow. Fails closed: a non-200 status, an unexpected shape, a repeated cursor or
// more than maxPages pages throws, so a broken archive call can never pass as "no duplicate".
window.__kiiArchivePosts = async ({limit = 25, maxPages = 80} = {}) => {
  const all = [];
  const seen = new Set();
  let cursor = '';
  for (let n = 0; n < maxPages; n++) {
    const url = `/api/v1/archive?sort=new&limit=${limit}` + (cursor ? `&cursor=${encodeURIComponent(cursor)}` : '');
    const r = await fetch(url, {credentials: 'same-origin'});
    if (r.status !== 200) throw new Error(`archive ${r.status}: cannot check for duplicates`);
    const page = await r.json();
    const posts = Array.isArray(page) ? page : (page && Array.isArray(page.posts) ? page.posts : null);
    if (!posts) throw new Error('archive: unexpected response shape, cannot check for duplicates');
    if (posts.some(p => !p || typeof p !== 'object')) throw new Error('archive: unexpected post entry, cannot check for duplicates');
    all.push(...posts);
    if (Array.isArray(page)) {
      if (posts.length >= limit) throw new Error('archive: array response cannot be paged, cannot check for duplicates');
      return all;
    }
    const next = page.nextCursor;
    if (next === undefined || next === null || next === '') return all;
    if (typeof next !== 'string') throw new Error('archive: unexpected nextCursor, cannot check for duplicates');
    if (seen.has(next)) throw new Error('archive: cursor repeated, cannot check for duplicates');
    seen.add(next);
    cursor = next;
  }
  throw new Error(`archive: more than ${maxPages} pages, cannot check for duplicates`);
};

// Posts in the public archive whose normalized title equals this title, other than post id `id`.
window.__kiiDuplicates = async ({title, id = null} = {}) => {
  const norm = s => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const want = norm(title);
  if (!want) throw new Error('no title to check');
  const posts = await window.__kiiArchivePosts();
  return {scanned: posts.length, dup: posts.filter(p => p.id !== id && norm(p.title) === want)
    .map(p => ({id: p.id, slug: p.slug, date: p.post_date}))};
};

// Check whether another emailed post went out within minGapHours (prevents same-day inbox fatigue).
window.__kiiRecentEmailCheck = ({posts = [], excludeId = null, minGapHours = 18, nowMs = Date.now()} = {}) => {
  const cutoffMs = nowMs - minGapHours * 3600 * 1000;
  const recent = [];
  for (const p of posts) {
    if (!p || p.id === excludeId) continue;
    if (p.should_send_email === false) continue;
    const aux = window.__kiiIsAuxiliaryPost({slug: p.slug || '', title: p.title || ''});
    if (p.should_send_email === undefined && aux.auxiliary) continue;
    const ts = Date.parse(p.email_sent_at || p.post_date || '');
    if (!Number.isFinite(ts) || ts < cutoffMs || ts > nowMs + 60000) continue;
    recent.push({id: p.id, slug: p.slug, title: p.title, postDate: p.post_date, hoursAgo: +((nowMs - ts) / 3600000).toFixed(1)});
  }
  return {blocked: recent.length > 0, minGapHours, recent};
};

// Publish the draft. A title already in the public archive (another post id) stops it,
// because an orphan draft of a post that already went out was republished on 2026-10-22.
// Daily/auxiliary posts default to send:false (web archive only) and refuse send:true without forceEmail:true.
// Flagship emails also check the 18-hour email burst guard unless forceBurst:true.
window.__kiiPublish = async ({draft, send, forceEmail = false, forceBurst = false, minEmailGapHours = 18} = {}) => {
  const d = await window.__kiiGetDraft(draft);
  const title = (d.draft_title || '').trim();
  if (!title) throw new Error('draft has no title');
  let want = null;
  try { want = JSON.parse(sessionStorage.getItem('kii-summary-' + draft) || 'null'); } catch (e) { want = null; }
  const postSlug = (want && want.slug) || d.slug || '';
  const aux = (want && want.auxPolicy) || window.__kiiIsAuxiliaryPost({slug: postSlug, title});
  const effectiveSend = send === undefined ? !aux.auxiliary : !!send;
  if (d.is_published && effectiveSend) throw new Error('already published; republish a fix with send:false');
  if (effectiveSend && aux.auxiliary && !forceEmail) {
    throw new Error(`auxiliary/daily post blocked from email (${aux.reason}); use send:false for web archive or pass forceEmail:true`);
  }
  const posts = await window.__kiiArchivePosts();
  const norm = s => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const dup = posts.filter(p => p.id !== d.id && norm(p.title) === norm(title))
    .map(p => ({id: p.id, slug: p.slug, date: p.post_date}));
  if (dup.length) throw new Error('same title already published: ' + JSON.stringify(dup));
  if (effectiveSend && !forceBurst && minEmailGapHours > 0) {
    const burst = window.__kiiRecentEmailCheck({posts, excludeId: d.id, minGapHours: minEmailGapHours});
    if (burst.blocked) {
      throw new Error(`email burst guard: recent post sent ${burst.recent[0].hoursAgo}h ago (< ${minEmailGapHours}h, ${burst.recent[0].slug}); use send:false or pass forceBurst:true`);
    }
  }
  const emailSize = window.__kiiEstimateEmailBytes(JSON.parse(d.draft_body || '{"type":"doc","content":[]}'));
  const r = await fetch(`/api/v1/drafts/${draft}/publish`, {method: 'POST', credentials: 'same-origin',
    headers: {'Content-Type': 'application/json'}, body: JSON.stringify({send: effectiveSend, type: 'new'})});
  const t = await r.text();
  if (!r.ok) throw new Error(`publish ${r.status} ${t.slice(0, 200)}`);
  const after = await window.__kiiGetDraft(draft);
  if (!after.is_published || !after.slug) throw new Error('publish call returned but the draft is not published');
  return {draftId: draft, slug: after.slug, url: `${location.origin}/p/${after.slug}`, emailed: effectiveSend,
    auxPolicy: aux, emailSize, postDate: after.post_date || null};
};

// Post the Note from a substack.com page (the feed API lives on that origin).
// The text matches substack_notes.build_note_text: description hook, then the post URL.
window.__kiiNote = async ({title = '', desc = '', url, max = 420} = {}) => {
  if (location.hostname !== 'substack.com') throw new Error('open a https://substack.com page first');
  if (!/^https:\/\/[a-z0-9-]+\.substack\.com\/p\/[A-Za-z0-9-]+\/?$/.test(url || '')) throw new Error('url must be the published post');
  let hook = (desc || '').replace(/\s+/g, ' ').trim().replace(/[ .…]+$/, '') || title;
  const budget = max - url.length - 5;
  if (hook.length > budget) hook = hook.slice(0, budget - 1).replace(/\s+\S*$/, '') + '…';
  const text = `${hook}\n\n→ ${url}`;
  const r = await fetch('/api/v1/comment/feed', {method: 'POST', credentials: 'same-origin',
    headers: {'Content-Type': 'application/json'}, body: JSON.stringify({
      bodyJson: {type: 'doc', attrs: {schemaVersion: 'v1'}, content: [{type: 'paragraph', content: [{type: 'text', text}]}]},
      tabId: 'for-you', surface: 'feed', replyMinimumRole: 'everyone'})});
  const t = await r.text();
  if (!r.ok) throw new Error(`note ${r.status} ${t.slice(0, 200)}`);
  const data = t ? JSON.parse(t) : {};
  const id = data.id || (data.comment || {}).id;
  if (!id) throw new Error('note response has no id: ' + t.slice(0, 200));
  return {noteId: id, noteUrl: `https://substack.com/note/c-${id}`, text};
};
'defined'
