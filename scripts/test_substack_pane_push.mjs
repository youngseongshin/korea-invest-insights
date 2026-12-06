import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_SRC = fs.readFileSync(path.join(__dirname, 'substack_pane_push.js'), 'utf8');

function createHarness(fetchImpl) {
  const store = new Map();
  const sessionStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: k => { store.delete(k); },
  };
  const win = {};
  const sandbox = {
    window: win,
    location: {origin: 'https://koreainvestinsights.substack.com', hostname: 'koreainvestinsights.substack.com'},
    sessionStorage,
    fetch: fetchImpl,
    TextEncoder,
    URL,
    crypto: globalThis.crypto,
    Date,
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(SCRIPT_SRC, sandbox);
  return {win, sessionStorage};
}

async function waitForStep(win, targetSteps, timeoutMs = 2000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (win.__kii && targetSteps.includes(win.__kii.step)) return win.__kii;
    await new Promise(r => setTimeout(r, 10));
  }
  throw new Error('timed out waiting for step; got ' + JSON.stringify(win.__kii));
}

test('__kiiIsAuxiliaryPost detects daily wraps, frontmatter flags, and flagship posts', () => {
  const {win} = createHarness(() => Promise.reject(new Error('unexpected fetch')));
  assert.equal(win.__kiiIsAuxiliaryPost({slug: 'kr-daily-wrap-2026-12-06'}).auxiliary, true);
  assert.equal(win.__kiiIsAuxiliaryPost({slug: 'kr-kr-close-briefing-2026-12-06'}).auxiliary, true);
  assert.equal(win.__kiiIsAuxiliaryPost({slug: 'deep-dive', meta: {substack_mode: 'blog_only'}}).mode, 'blog_only');
  assert.equal(win.__kiiIsAuxiliaryPost({slug: 'deep-dive', meta: {substack_mode: 'web_only'}}).mode, 'web_only');
  assert.equal(win.__kiiIsAuxiliaryPost({slug: 'deep-dive', meta: {substack_email: 'false'}}).auxiliary, true);
  assert.equal(win.__kiiIsAuxiliaryPost({slug: 'samsung-hbm4-yield-check', title: 'Samsung HBM4 Yield Check'}).auxiliary, false);
});

test('__kiiRun dry-run injects GEO 3-line summary, ~30% CTA, and clean bilingual footer', async () => {
  const md = [
    '---',
    'title: "SK Hynix HBM4 Margin Bridge"',
    'slug: "sk-hynix-hbm4-margin-bridge"',
    'description: "Unit economics and wafer supply check."',
    'date: 2026-12-06T09:00:00+09:00',
    'geo_date: 2026-12-06',
    'geo_source: "DART FY25 filing & Korea Customs"',
    'geo_points:',
    '  - "HBM4 ASP premium estimated at +28% vs HBM3E 12H."',
    '  - "Taiwan DRAM/HBM export value reached $4.2B in Nov 2026."',
    '  - "Net debt turns to net cash by Q2 2027 at 58% operating margin."',
    '---',
    'Opening thesis paragraph explaining wafer allocation.',
    '',
    '## Supply bottleneck',
    'Second paragraph on CoWoS-L packaging limits.',
    '',
    '## Pricing power',
    'Third paragraph comparing memory peers.',
    '',
    '## Valuation',
    'Fourth paragraph on EV/EBITDA bands.',
    '',
    '## Risk triggers',
    'Fifth paragraph on capex discipline.',
    '',
    '## Conclusion',
    'Final verdict paragraph.',
  ].join('\n');

  const {win} = createHarness(async (url, opts = {}) => {
    if (opts.method === 'HEAD') {
      const ok = url.endsWith('/index.en.md') || url.endsWith('/index.ko.md');
      return {ok, status: ok ? 200 : 404};
    }
    if (url.endsWith('/index.en.md')) return {ok: true, status: 200, text: async () => md};
    return {ok: false, status: 404, text: async () => ''};
  });

  win.__kiiRun({slug: 'sk-hynix-hbm4-margin-bridge', draft: 99, dry: true, injectCta30: true});
  const st = await waitForStep(win, ['dry-done', 'error']);
  assert.equal(st.error, null);
  assert.equal(st.lint.length, 0);
  assert.equal(st.summary.geoSummary.present, true);
  assert.equal(st.summary.geoSummary.bulletCount, 3);
  assert.equal(st.summary.cta30.found, true);
  assert.equal(st.summary.cta30.inTargetBand, true);
  assert.equal(st.summary.recommendedSend, true);

  const footerPara = st.doc.content.find(n => n.type === 'paragraph' && JSON.stringify(n).includes('This analysis is also available in'));
  const footerText = footerPara.content.map(c => c.text).join('');
  assert.equal(footerText, 'This analysis is also available in English and Korean.');
});

test('__kiiRun compactFootnotes auto compacts verbose footnotes when crossing 95KB Gmail threshold', async () => {
  const fnRefs = Array.from({length: 45}, (_, i) => `Claim ${i + 1}[^f${i + 1}].`).join(' ');
  const bigBody = Array.from({length: 60}, (_, i) => `Paragraph ${i + 1}: ` + 'Korea semiconductor supply chain capacity details and wafer utilization notes. '.repeat(12)).join('\n\n');
  const fnDefs = Array.from({length: 45}, (_, i) =>
    `[^f${i + 1}]: Detailed quarterly filing breakdown and historical reconciliation note number ${i + 1} covering memory wafer starts, depreciation schedules, and capex guidance across fiscal years. [Korea Financial Supervisory Service DART Annual Report Consolidated Footnote Schedule ${i + 1}](https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20261206000${String(i).padStart(3, '0')}) — extra trailing commentary repeated for archive verification.`
  ).join('\n');

  const md = [
    '---',
    'title: "Long Deep Dive"',
    'slug: "long-deep-dive"',
    'date: 2026-12-06',
    '---',
    'As of 2026-12-06, primary source DART filings:',
    '- Metric 1: 100%',
    '- Metric 2: 200%',
    '- Metric 3: 300%',
    '',
    fnRefs,
    '',
    bigBody,
    '',
    fnDefs,
  ].join('\n');

  const {win} = createHarness(async (url, opts = {}) => {
    if (opts.method === 'HEAD') return {ok: url.endsWith('/index.en.md'), status: 200};
    return {ok: true, status: 200, text: async () => md};
  });

  win.__kiiRun({slug: 'long-deep-dive', draft: 100, dry: true, compactFootnotes: 'auto'});
  const stAuto = await waitForStep(win, ['dry-done', 'error']);
  assert.equal(stAuto.error, null);
  assert.equal(stAuto.lint.length, 0);
  assert.equal(stAuto.summary.emailSize.compactedFootnotes, true);

  win.__kiiRun({slug: 'long-deep-dive', draft: 100, dry: true, compactFootnotes: false});
  const stRaw = await waitForStep(win, ['dry-done', 'error']);
  assert.equal(stRaw.summary.emailSize.compactedFootnotes, false);
  assert.ok(stAuto.summary.emailSize.footnoteBytes < stRaw.summary.emailSize.footnoteBytes);
});

test('__kiiVerify surfaces warnings and enforces optional strict flags', async () => {
  const doc = {
    type: 'doc',
    content: [
      {type: 'paragraph', content: [{type: 'text', text: 'Plain intro without date or source.'}]},
      {type: 'paragraph', content: [{type: 'text', text: 'Second paragraph without any links.'}]},
    ],
  };
  const {win, sessionStorage} = createHarness(async url => {
    if (url === '/api/v1/drafts/55') {
      return {
        ok: true, status: 200,
        json: async () => ({id: 55, draft_title: 'Plain Post', draft_body: JSON.stringify(doc), is_published: false, slug: 'plain-post'}),
      };
    }
    throw new Error('unexpected url ' + url);
  });
  sessionStorage.setItem('kii-summary-55', JSON.stringify({slug: 'plain-post', blocks: 2, images: 0, footnotes: 0}));

  const soft = await win.__kiiVerify({draft: 55});
  assert.equal(soft.ok, true);
  assert.ok(soft.warnings.some(w => w.includes('GEO')));
  assert.ok(soft.warnings.some(w => w.includes('CTA')));

  const strict = await win.__kiiVerify({draft: 55, requireGeo: true, requireCta30: true});
  assert.equal(strict.ok, false);
  assert.ok(strict.problems.length >= 2);
});

test('__kiiPublish defaults auxiliary posts to send:false, guards forceEmail, and enforces 18h burst guard', async () => {
  const publishCalls = [];
  const nowIso = new Date().toISOString();
  const fourHoursAgoIso = new Date(Date.now() - 4 * 3600 * 1000).toISOString();
  const twoHoursAgoIso = new Date(Date.now() - 2 * 3600 * 1000).toISOString();

  let archivePosts = [];
  const drafts = {
    201: {id: 201, draft_title: 'Daily Korea Market Wrap: Dec 6', slug: 'kr-daily-wrap-2026-12-06', draft_body: '{"type":"doc","content":[]}', is_published: false},
    202: {id: 202, draft_title: 'Samsung Electronics HBM4 Update', slug: 'samsung-hbm4-update', draft_body: '{"type":"doc","content":[]}', is_published: false},
  };

  const {win} = createHarness(async (url, opts = {}) => {
    if (url.startsWith('/api/v1/drafts/') && !url.endsWith('/publish')) {
      const id = Number(url.split('/').pop());
      return {ok: true, status: 200, json: async () => drafts[id]};
    }
    if (url.startsWith('/api/v1/archive')) {
      return {ok: true, status: 200, json: async () => ({posts: archivePosts, nextCursor: null})};
    }
    if (url.endsWith('/publish')) {
      const id = Number(url.split('/')[4]);
      const payload = JSON.parse(opts.body);
      publishCalls.push({id, payload});
      drafts[id] = {...drafts[id], is_published: true, post_date: nowIso};
      return {ok: true, status: 200, text: async () => '{}'};
    }
    throw new Error('unexpected fetch ' + url);
  });

  // 1) Auxiliary post refuses explicit send:true without forceEmail
  await assert.rejects(
    () => win.__kiiPublish({draft: 201, send: true}),
    /auxiliary\/daily post blocked from email/
  );

  // 2) Auxiliary post defaults to send:false when send is omitted
  const auxRes = await win.__kiiPublish({draft: 201});
  assert.equal(auxRes.emailed, false);
  assert.equal(publishCalls.at(-1).payload.send, false);

  // 3) Flagship post blocked when another emailed flagship post went out 4h ago
  archivePosts = [{id: 199, title: 'Earlier Flagship', slug: 'earlier-flagship', post_date: fourHoursAgoIso}];
  await assert.rejects(
    () => win.__kiiPublish({draft: 202}),
    /email burst guard/
  );

  // 4) Flagship post is NOT blocked by an auxiliary web-only post 2h ago
  archivePosts = [{id: 200, title: 'Daily Korea Market Wrap: Dec 5', slug: 'kr-daily-wrap-2026-12-05', post_date: twoHoursAgoIso, should_send_email: false}];
  const flagRes = await win.__kiiPublish({draft: 202});
  assert.equal(flagRes.emailed, true);
  assert.equal(publishCalls.at(-1).payload.send, true);
});
