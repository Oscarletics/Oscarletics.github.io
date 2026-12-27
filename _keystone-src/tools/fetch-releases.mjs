#!/usr/bin/env node
// Refreshes ../data/releases.json from the GitHub releases of Oscarletics/Keystone-Loader
// and the git history between release tags. Hand-written fields (summary, description,
// stage, name, minecraft, draft, notes edits) are preserved; only fetched fields are replaced.
//
// Usage (from _keystone-src/tools):
//   node fetch-releases.mjs                       # local clone /workspace/mod-loader, or the GitHub API
//   node fetch-releases.mjs --git /path/to/clone  # another local clone
//   node fetch-releases.mjs --dry-run             # print what would change, write nothing
//
// If KEYSTONE_GITHUB_TOKEN is set it is sent as a Bearer token (needed while the repo is private).
// The token is never printed or written.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.resolve(here, '..', 'data', 'releases.json');
const OWNER = 'Oscarletics', REPO = 'Keystone-Loader';
const arg = (n) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : null; };
const dry = process.argv.includes('--dry-run');
const gitDir = arg('--git') || process.env.KEYSTONE_GIT || '/workspace/mod-loader';

// Fields written by hand. A refresh never overwrites them once they exist.
const HAND = ['name', 'stage', 'summary', 'description', 'minecraft', 'draft', 'notesOverride'];

export function stageFromTag(tag) {
  const t = tag.toLowerCase();
  if (/-dev\d*$/.test(t) || /-dev\./.test(t)) return 'Early dev build';
  if (/-alpha/.test(t)) return 'Alpha';
  if (/-beta/.test(t)) return 'Beta';
  if (/-rc\d*$/.test(t)) return 'Release candidate';
  return 'Stable';
}

function curlJson(url) {
  const args = ['-sS', '-f', '-H', 'Accept: application/vnd.github+json', '-H', 'X-GitHub-Api-Version: 2022-11-28'];
  if (process.env.KEYSTONE_GITHUB_TOKEN) args.push('-H', 'Authorization: Bearer ' + process.env.KEYSTONE_GITHUB_TOKEN);
  args.push(url);
  try {
    return JSON.parse(execFileSync('curl', args, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] }));
  } catch (e) {
    throw new Error('GitHub API request failed for ' + url.replace(/\?.*/, '') + ' (HTTP error or no network)');
  }
}

function fetchReleases() {
  const all = [];
  for (let page = 1; page < 20; page++) {
    const batch = curlJson(`https://api.github.com/repos/${OWNER}/${REPO}/releases?per_page=100&page=${page}`);
    if (!Array.isArray(batch)) throw new Error('Unexpected GitHub API response');
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

const git = (...a) => execFileSync('git', ['-C', gitDir, ...a], { encoding: 'utf8', maxBuffer: 64 << 20 }).trim();
const haveGit = fs.existsSync(path.join(gitDir, '.git')) || fs.existsSync(gitDir) && (() => { try { git('rev-parse', '--git-dir'); return true; } catch { return false; } })();

function tagCommit(tag) {
  if (haveGit) { try { return git('rev-parse', '--short=7', tag + '^{commit}'); } catch {} }
  return null;
}

// Commits reachable from `tag` but not from `prev`, oldest first, merges excluded.
function commitsBetween(prev, tag) {
  if (haveGit) {
    try {
      const range = prev ? `${prev}..${tag}` : tag;
      const out = git('log', '--no-merges', '--reverse', '--format=%h%x09%cI%x09%s', range);
      return out ? out.split('\n').map(l => { const [sha, date, ...s] = l.split('\t'); return { sha, date: date.slice(0, 10), subject: s.join('\t') }; }) : [];
    } catch {}
  }
  if (!prev) return [];
  try {
    const c = curlJson(`https://api.github.com/repos/${OWNER}/${REPO}/compare/${prev}...${tag}?per_page=250`);
    return (c.commits || []).filter(x => (x.parents || []).length < 2).map(x => ({ sha: x.sha.slice(0, 7), date: (x.commit.committer?.date || '').slice(0, 10), subject: x.commit.message.split('\n')[0] }));
  } catch { return []; }
}

const existing = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, 'utf8')) : { releases: [] };
const old = new Map((existing.releases || []).map(r => [r.tag, r]));

const gh = fetchReleases();
const fetched = gh.map(r => ({
  tag: r.tag_name,
  githubName: r.name || r.tag_name,
  publishedAt: r.published_at || r.created_at,
  prerelease: !!r.prerelease,
  githubDraft: !!r.draft,
  url: r.html_url,
  notes: (r.body || '').replace(/\r\n/g, '\n').trim(),
  assets: (r.assets || []).map(a => ({ name: a.name, size: a.size, sha256: (a.digest || '').replace(/^sha256:/, '') || undefined })),
}));

// Order by publish time, oldest first, to find each release's predecessor.
fetched.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
const merged = [];
let prevPublished = null;
for (const f of fetched) {
  const o = old.get(f.tag) || {};
  const published = !(f.githubDraft || o.draft);
  const r = { tag: f.tag };
  r.name = o.name ?? defaultName(f);
  r.githubName = f.githubName;
  r.publishedAt = f.publishedAt;
  r.stage = o.stage ?? stageFromTag(f.tag);
  r.prerelease = f.prerelease;
  if (o.draft !== undefined) r.draft = o.draft;
  else if (f.githubDraft) r.draft = true;
  if (o.summary !== undefined) r.summary = o.summary;
  if (o.description !== undefined) r.description = o.description;
  if (o.minecraft !== undefined) r.minecraft = o.minecraft;
  r.previous = published ? prevPublished : (o.previous ?? prevPublished);
  r.url = f.url;
  r.commit = tagCommit(f.tag) || o.commit || null;
  r.assets = f.assets;
  r.commits = commitsBetween(r.previous, f.tag);
  r.notes = f.notes;
  if (o.notesOverride !== undefined) r.notesOverride = o.notesOverride;
  for (const k of Object.keys(o)) if (!(k in r) && !HAND.includes(k)) r[k] = o[k];
  merged.push(r);
  if (published) prevPublished = f.tag;
}
// Keep hand-added entries that are not on GitHub (for example an unreleased draft).
const ghTags = new Set(fetched.map(f => f.tag));
for (const o of existing.releases || []) if (!ghTags.has(o.tag)) merged.push(o);

merged.sort((a, b) => String(b.publishedAt || '9999').localeCompare(String(a.publishedAt || '9999')));

function defaultName(f) {
  // "Keystone 0.1.0-dev3: Python mods" -> "Python mods"; "Keystone v0.1.0-alpha.2 — The API Update" -> "The API Update"
  const n = (f.githubName || '').trim();
  const m = n.match(/[:\u2014\u2013-]\s+(.+)$/);
  if (m && n !== f.tag) return m[1].trim();
  return n;
}

const out = { ...existing, source: `https://github.com/${OWNER}/${REPO}/releases`, releases: merged };
const text = JSON.stringify(out, null, 2) + '\n';
const before = fs.existsSync(DATA) ? fs.readFileSync(DATA, 'utf8') : '';
const added = merged.filter(r => !old.has(r.tag)).map(r => r.tag);
const missingText = merged.filter(r => !r.draft && (!r.summary || !r.description)).map(r => r.tag);
console.log(`${merged.length} releases (${merged.filter(r => r.draft).length} draft/unreleased); git history from ${haveGit ? gitDir : 'GitHub API'}`);
if (added.length) console.log('new: ' + added.join(', '));
if (missingText.length) console.log('needs a hand-written summary/description: ' + missingText.join(', '));
if (dry) { console.log(before === text ? 'no changes' : 'would update ' + path.relative(process.cwd(), DATA)); }
else if (before !== text) { fs.mkdirSync(path.dirname(DATA), { recursive: true }); fs.writeFileSync(DATA, text); console.log('updated ' + DATA); }
else console.log('no changes');
