// Releases pages: an index (releases/index.html) and one page per release (releases/<tag>/index.html),
// generated from ../data/releases.json (refreshed by fetch-releases.mjs). No network access at build time.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked, Renderer } from 'marked';
import { layout, icon, esc, hl, REPO } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_FILE = path.resolve(here, '..', 'data', 'releases.json');

export function stageFromTag(tag) {
  const t = String(tag).toLowerCase();
  if (/-dev(\d+|\.|$)/.test(t)) return 'Early dev build';
  if (/-alpha/.test(t)) return 'Alpha';
  if (/-beta/.test(t)) return 'Beta';
  if (/-rc\d*$/.test(t)) return 'Release candidate';
  return 'Stable';
}
const STAGE_CLASS = { 'Early dev build': 'dev', 'Alpha': 'warn', 'Beta': 'todo', 'Release candidate': 'todo', 'Stable': 'ok' };
export const stageOf = r => r.stage || stageFromTag(r.tag);
const stageBadge = r => { const s = stageOf(r); return '<span class="status ' + (STAGE_CLASS[s] || 'todo') + '">' + esc(s) + '</span>'; };

const isHidden = r => r.draft === true || r.unreleased === true;

// Published releases, newest first.
export function loadReleases() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const d = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  return (d.releases || []).filter(r => !isHidden(r))
    .sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
}
export const latestRelease = () => loadReleases()[0] || null;

export function formatDate(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/London' }).format(new Date(iso));
}
const isoDay = iso => iso ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date(iso)) : '';
const ghTag = tag => REPO + '/releases/tag/' + encodeURIComponent(tag);
const ghAsset = (tag, name) => REPO + '/releases/download/' + encodeURIComponent(tag) + '/' + encodeURIComponent(name);
const slugOk = tag => /^[A-Za-z0-9._-]+$/.test(tag);
const displayName = r => r.name && r.name !== r.tag ? r.name : '';

function size(n) {
  if (!n && n !== 0) return '';
  if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
  if (n >= 1024) return Math.round(n / 1024) + ' KB';
  return n + ' B';
}

// Release notes markdown -> HTML. Links stay as written (they are absolute GitHub links);
// relative links are resolved against the repo at the release tag.
function notesHtml(md, tag) {
  const r = new Renderer();
  r.link = function (t) {
    let href = t.href;
    if (!/^([a-z]+:|#|\/\/)/i.test(href)) href = REPO + '/blob/' + tag + '/' + href.replace(/^\.?\//, '');
    const ext = /^https?:/.test(href);
    return '<a href="' + esc(href) + '"' + (ext ? ' rel="noopener"' : '') + '>' + this.parser.parseInline(t.tokens) + '</a>';
  };
  r.heading = function (t) {
    const inner = this.parser.parseInline(t.tokens);
    const depth = Math.min(t.depth + 1, 4); // notes' h1/h2 become h2/h3 under the page's "Changelog" h2
    const id = 'cl-' + t.text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s+/g, '-');
    return '<h' + depth + ' id="' + id + '">' + inner + '<a class="anchor" href="#' + id + '" aria-label="Link to this section">#</a></h' + depth + '>\n';
  };
  r.table = function (t) { return '<div class="table-wrap">' + Renderer.prototype.table.call(this, t) + '</div>'; };
  r.code = t => '<pre><code>' + esc(t.text) + '</code></pre>\n';
  r.image = t => '';
  // drop a leading heading that just repeats the release title
  md = (md || '').replace(/^\s*#{1,2}\s+[^\n]*\n/, m => m.includes(tag) ? '' : m);
  return new Marked({ renderer: r, gfm: true }).parse(md);
}

const related = (root, items) => '<nav class="related" aria-label="Related topics"><p class="related-h">Related topics</p><ul>' + items.map(([h, l]) => '<li><a href="' + (h.startsWith('http') ? h : root + h) + '"' + (h.startsWith('http') ? ' rel="noopener"' : '') + '>' + l + ' <span aria-hidden="true">&rarr;</span></a></li>').join('') + '</ul></nav>';

function card(r, latest) {
  const name = displayName(r);
  return '<li class="rel-item reveal"><a class="card rel-card" href="' + esc(r.tag) + '/">' +
    '<div class="rel-top">' + stageBadge(r) + (latest ? '<span class="rel-latest">Latest</span>' : '') + '<time datetime="' + isoDay(r.publishedAt) + '">' + formatDate(r.publishedAt) + '</time></div>' +
    '<h2>' + (name ? esc(name) : esc(r.tag)) + '</h2>' +
    (name ? '<p class="rel-tag"><code>' + esc(r.tag) + '</code></p>' : '') +
    '<p class="rel-sum">' + esc(r.summary || '') + '</p>' +
    '<span class="more">Release details ' + icon('arrow') + '</span>' +
  '</a></li>';
}

export function releasesIndex() {
  const rels = loadReleases();
  const root = '../';
  const stages = [...new Set(rels.map(stageOf))];
  const body = '<section class="phead"><div class="hero-bg"><div class="grid-px"></div></div><div class="wrap"><span class="kicker">Releases</span><h1>Every <span class="grad">Keystone release</span></h1><p>All ' + rels.length + ' Keystone releases, newest first, from the early dev builds to the current alpha. Open a release for its description, changelog and downloads.</p></div></section>\n' +
'<section class="s rel-list-s"><div class="wrap">\n' +
  '<p class="rel-legend reveal">Stages: ' + stages.map(s => '<span class="status ' + (STAGE_CLASS[s] || 'todo') + '">' + esc(s) + '</span>').join(' ') + '</p>\n' +
  '<ol class="rel-list">' + rels.map((r, i) => card(r, i === 0)).join('\n') + '</ol>\n' +
  '<p class="note-p reveal">Downloads for every release are hosted on <a href="' + REPO + '/releases" rel="noopener">GitHub Releases</a>. Keystone is alpha software: back up worlds before playing.</p>\n' +
  related(root, [['downloads.html', 'Downloads'], ['roadmap.html', 'Roadmap'], ['docs/players.html', 'Player guide'], ['docs/versions-26x.html', 'Minecraft 26.x notes']]) +
'</div></section>';
  return layout({ title: 'Releases · Keystone', desc: 'Every Keystone Loader release, newest first, with a summary, stage and changelog for each one.', root, active: 'releases', path: 'releases/', body });
}

function assetList(r) {
  if (!r.assets || !r.assets.length) return '';
  return '<ul class="rel-assets">' + r.assets.map(a => '<li><a href="' + ghAsset(r.tag, a.name) + '" rel="noopener">' + icon('download') + '<code>' + esc(a.name) + '</code></a><span>' + size(a.size) + '</span></li>').join('') + '</ul>';
}

function commitList(r, prev) {
  if (!r.commits || !r.commits.length) return '';
  const cmp = prev ? REPO + '/compare/' + encodeURIComponent(prev.tag) + '...' + encodeURIComponent(r.tag) : REPO + '/commits/' + encodeURIComponent(r.tag);
  return '<details class="rel-commits"><summary>' + r.commits.length + ' commits ' + (prev ? 'since ' + esc(prev.tag) : 'up to this release') + ' <span>(merge commits not listed)</span></summary>\n' +
  '<ol>' + r.commits.map(c => '<li><a href="' + REPO + '/commit/' + esc(c.sha) + '" rel="noopener"><code>' + esc(c.sha) + '</code></a> <span>' + esc(c.subject) + '</span></li>').join('') + '</ol>\n' +
  '<p class="note-p"><a href="' + cmp + '" rel="noopener">' + (prev ? 'Compare ' + esc(prev.tag) + '...' + esc(r.tag) : 'Commit history') + ' on GitHub</a></p></details>';
}

export function releasePage(r, rels) {
  const root = '../../';
  const i = rels.indexOf(r);
  const newer = rels[i - 1] || null;   // list is newest first
  const older = rels[i + 1] || null;
  const prev = r.previous ? rels.find(x => x.tag === r.previous) || null : older;
  const latest = i === 0;
  const name = displayName(r);
  const notes = r.notesOverride ?? r.notes ?? '';
  const since = prev ? 'Changes since <a href="../' + esc(prev.tag) + '/">' + esc(prev.tag) + '</a>' + (displayName(prev) ? ' (' + esc(displayName(prev)) + ')' : '') + ', as described in this release\'s notes on GitHub.' : 'The first Keystone release, as described in its notes on GitHub.';

  const headSec = '<section class="phead rel-head"><div class="hero-bg"><div class="grid-px"></div></div><div class="wrap">\n' +
    '<p class="rel-crumb"><a href="../">Releases</a> <span aria-hidden="true">/</span> <span>' + esc(r.tag) + '</span></p>\n' +
    '<div class="rel-top">' + stageBadge(r) + (latest ? '<span class="rel-latest">Latest</span>' : '') + '<time datetime="' + isoDay(r.publishedAt) + '">' + formatDate(r.publishedAt) + '</time></div>\n' +
    '<h1>' + (name ? esc(name) : esc(r.tag)) + '</h1>\n' +
    '<p class="rel-tag big"><code>' + esc(r.tag) + '</code>' + (r.commit ? ' &middot; commit <a href="' + REPO + '/commit/' + esc(r.commit) + '" rel="noopener"><code>' + esc(r.commit) + '</code></a>' : '') + '</p>\n' +
    '<div class="cta rel-cta">\n' +
      '<a class="btn primary" href="' + ghTag(r.tag) + '" rel="noopener">' + icon('github') + ' View ' + esc(r.tag) + ' on GitHub</a>\n' +
      '<a class="btn ghost" href="#downloads">' + icon('download') + ' Downloads</a>\n' +
      (latest ? '<a class="btn ghost" href="' + root + 'downloads.html">Install guide</a>' : '') + '\n' +
    '</div>\n' +
  '</div></section>';

  const about = '<section class="s rel-about" id="about"><div class="wrap rel-grid">\n' +
    '<div class="prose reveal"><h2 id="description">About this release<a class="anchor" href="#description" aria-label="Link to this section">#</a></h2><p>' + esc(r.description || r.summary || '') + '</p></div>\n' +
    '<aside class="rel-facts reveal" aria-label="Release facts"><dl>\n' +
      '<dt>Version</dt><dd><code>' + esc(r.tag) + '</code></dd>\n' +
      '<dt>Stage</dt><dd>' + esc(stageOf(r)) + '</dd>\n' +
      '<dt>Released</dt><dd>' + formatDate(r.publishedAt) + '</dd>\n' +
      (prev ? '<dt>Previous release</dt><dd><a href="../' + esc(prev.tag) + '/">' + esc(prev.tag) + '</a></dd>' : '') + '\n' +
      (r.minecraft && r.minecraft.length ? '<dt>Supported Minecraft</dt><dd><ul class="rel-mc">' + r.minecraft.map(v => '<li>' + esc(v) + '</li>').join('') + '</ul></dd>' : '') + '\n' +
    '</dl></aside>\n' +
  '</div></section>';

  const changelog = '<section class="s alt" id="changelog"><div class="wrap"><div class="prose rel-notes reveal">\n' +
    '<h2 id="changelog-h">Changelog<a class="anchor" href="#changelog-h" aria-label="Link to this section">#</a></h2>\n' +
    '<p class="rel-since">' + since + '</p>\n' +
    (notes ? notesHtml(notes, r.tag) : '<p>No release notes were published for this release.</p>') + '\n' +
    commitList(r, prev) + '\n' +
  '</div></div></section>';

  const downloads = '<section class="s" id="downloads"><div class="wrap reveal">\n' +
    '<h2 class="title" id="downloads-h">Downloads</h2>\n' +
    '<p class="sub">' + (r.assets && r.assets.length ? r.assets.length + ' files are attached to ' + esc(r.tag) + ' on GitHub.' : 'Files for this release are on its GitHub release page.') + ' ' + (latest ? 'For step-by-step install instructions, see the <a href="' + root + 'downloads.html">downloads page</a>.' : 'This is an older release; the <a href="../' + esc(rels[0].tag) + '/">latest release</a> is ' + esc(rels[0].tag) + '.') + '</p>\n' +
    assetList(r) + '\n' +
    '<div class="cta"><a class="btn ghost" href="' + ghTag(r.tag) + '" rel="noopener">' + icon('github') + ' ' + esc(r.tag) + ' on GitHub</a></div>\n' +
  '</div></section>';

  const pager = '<section class="s rel-pager-s"><div class="wrap"><nav class="pager" aria-label="Other releases">\n' +
    (older ? '<a href="../' + esc(older.tag) + '/"><small>&larr; Older release</small>' + esc(displayName(older) || older.tag) + '<br><code>' + esc(older.tag) + '</code></a>' : '<span></span>') + '\n' +
    (newer ? '<a class="next" href="../' + esc(newer.tag) + '/"><small>Newer release &rarr;</small>' + esc(displayName(newer) || newer.tag) + '<br><code>' + esc(newer.tag) + '</code></a>' : '<a class="next" href="../"><small>All releases &rarr;</small>Releases</a>') + '\n' +
  '</nav>\n' +
  related(root, [['releases/', 'All releases'], ['downloads.html', 'Downloads'], ['roadmap.html', 'Roadmap'], ['docs/compat.html', 'Compatibility']]) + '\n' +
  '</div></section>';

  const title = r.tag + (name ? ' · ' + name : '') + ' · Keystone releases';
  return layout({ title, desc: r.summary || ('Keystone ' + r.tag + ' release notes.'), root, active: 'releases', path: 'releases/' + r.tag + '/', body: headSec + about + changelog + downloads + pager });
}

// Writes releases/index.html and releases/<tag>/index.html; removes pages of releases that are no longer published.
export function writeReleases(out) {
  const rels = loadReleases();
  for (const r of rels) if (!slugOk(r.tag)) throw new Error('Unexpected release tag: ' + r.tag);
  const dir = path.join(out, 'releases');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), releasesIndex());
  for (const r of rels) {
    fs.mkdirSync(path.join(dir, r.tag), { recursive: true });
    fs.writeFileSync(path.join(dir, r.tag, 'index.html'), releasePage(r, rels));
  }
  return rels;
}

export function releaseSearchEntries(rels) {
  const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const out = [{ p: 'releases/', t: 'Releases', h: 'Every Keystone release', a: '', x: rels.map(r => r.tag + ' ' + displayName(r) + ' ' + (r.summary || '')).join(' ').slice(0, 900) }];
  for (const r of rels) out.push({ p: 'releases/' + r.tag + '/', t: 'Releases', h: r.tag + (displayName(r) ? ' · ' + displayName(r) : ''), a: '', x: strip((r.summary || '') + ' ' + (r.description || '') + ' ' + (r.notesOverride ?? r.notes ?? '')).slice(0, 900) });
  return out;
}
