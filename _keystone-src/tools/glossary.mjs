// Docs glossary: key terms and API items get a hover/focus popover with a short explanation and a
// link to the page that explains them in full. Applied at build time to the rendered docs HTML.
// Each term is annotated at most once per page, and never inside code blocks, headings, links or the popovers themselves.
import { esc } from './lib.mjs';

// [patterns, label, explanation, href (relative to docs/), link label]
// Patterns are matched case-sensitively unless they start with "(?i)".
export const GLOSSARY = [
  [['Keystone mod', 'Keystone mods', 'native mod', 'native mods', 'native Keystone mods'], 'Native Keystone mod', 'A mod built on the Keystone API, in Java or Python, with a keystone.mod.json manifest. The same jar runs on every Minecraft version Keystone supports.', 'index.html#terms-used', 'Terms used'],
  [['stable API', 'stable Keystone API', 'Keystone API'], 'Stable API', 'keystone-api: the version-independent API. It has no Minecraft types in its signatures and is meant to behave the same on every supported version.', 'api.html#principles', 'API principles'],
  [['direct access', 'direct-access', 'direct module', 'direct modules'], 'Direct access', 'Optional, version-specific code (Minecraft classes, Mixins) that a Keystone mod declares per version range in keystone.mod.json. It only loads on matching game versions.', 'mod-format.html', 'Mod format'],
  [['compatibility mode', 'compatibility layer', 'Compatibility mode'], 'Compatibility mode', 'How Keystone runs Fabric, NeoForge or Forge jars: it detects the loader, converts the jar and runs it on its original game version only.', 'compat.html', 'Compatibility layer'],
  [['converted mod', 'converted mods'], 'Converted mod', 'A Fabric, NeoForge or Forge jar rewritten by Keystone for compatibility mode. Converted jars are cached in ~/.keystone/cache/converted.', 'players.html', 'Player guide'],
  [['(?i)\\bemulated\\b'], 'Emulated', 'Keystone imitates the vanilla behaviour an event describes, but does not post every case the original loader would.', 'index.html#terms-used', 'Terms used'],
  [['(?i)\\bprobes?\\b'], 'Probe', 'An automated, scripted test in a throwaway world. It is not the same as QA, where a person plays with mouse and keyboard.', 'index.html#terms-used', 'Terms used'],
  [['(?i)\\bblocked\\b'], 'Blocked', 'Keystone refuses to load the mod on purpose and says why, for example the NeoForge and Forge builds of Sodium.', 'index.html#terms-used', 'Terms used'],
  [['keystone.mod.json'], 'keystone.mod.json', 'The manifest inside every Keystone mod jar: id, version, API range, modules, entrypoints and optional direct-access modules.', 'mod-format.html', 'Mod format'],
  [['entrypoints', 'entrypoint', 'ModInitializer'], 'Entrypoint', 'The class or Python function Keystone calls when a mod loads: "main" on both sides, "client" on the client only. A Python entrypoint is written py:package.module:function.', 'java-api-guide.html#entrypoints-and-modcontext', 'Entrypoints and ModContext'],
  [['ModContext'], 'ModContext', 'The object passed to a Java mod\'s init method. It gives access to events, commands, networking, config and the other API services.', 'java-api-guide.html#entrypoints-and-modcontext', 'Entrypoints and ModContext'],
  [['RegistryRef'], 'RegistryRef', 'A handle returned when a mod registers content. The content is bound later, in the adapter\'s registration phase, so call get() in handlers or commands rather than during init.', 'java-api-guide.html#registering-content', 'Registering content'],
  [['ItemDefinition', 'BlockDefinition'], 'Definitions', 'Version-independent descriptions of an item or block (ItemDefinition, BlockDefinition). Each adapter turns them into real game objects for its Minecraft version.', 'java-api-guide.html#registering-content', 'Registering content'],
  [['block entities', 'block entity', 'BlockEntity'], 'Block entity', 'Data and ticking logic attached to a block position, such as a chest. Stage 1 of the API lets mods register their own, with saved data.', 'java-api-guide.html#block-entities', 'Block entities'],
  [['block states', 'block state', 'BlockState'], 'Block state', 'A block plus its property values, such as facing or lit. Mods can define properties and read or change states through the API.', 'java-api-guide.html#block-states', 'Block states'],
  [['container menus', 'container menu', 'Menus'], 'Menus', 'Container menus are the server-side logic behind inventory screens, with slots that sync to the client. Added in Stage 2.', 'java-api-guide.html#container-menus', 'Container menus'],
  [['HUD overlays', 'HUD overlay', 'HUD'], 'HUD overlay', 'A mod-drawn layer on top of the in-game HUD, added in Stage 2.', 'java-api-guide.html#hud-overlays', 'HUD overlays'],
  [['key bindings', 'key binding'], 'Key bindings', 'Client-side keys a mod registers; they appear in the Controls menu. Added in Stage 3.', 'java-api-guide.html#key-bindings-client', 'Key bindings'],
  [['mob effects', 'status effects'], 'Mob effects', 'Status effects such as speed or poison. Mods can register their own since Stage 3.', 'java-api-guide.html#sounds-particles-mob-effects-and-keys-stage-3', 'Sounds, particles, effects and keys'],
  [['spawn eggs', 'spawn egg'], 'Spawn eggs', 'Items that spawn a custom entity. Custom entities and their spawn eggs arrived in Stage 4.', 'java-api-guide.html#entities-stage-4', 'Entities'],
  [['saved data', 'Saved data'], 'Saved data', 'Persistent data that a mod stores on the world, players, entities or block entities, saved with the world. Added in Stage 5.', 'java-api-guide.html#saved-data', 'Saved data'],
  [['config screen'], 'Config screen', 'An in-game screen generated from a mod\'s config, with server sync so clients use the server\'s values. Added in Stage 5.', 'api.html#config-files-the-config-screen-and-server-sync', 'Config and sync'],
  [['server sync'], 'Server sync', 'Sending the server\'s config values to clients when they join, so both sides agree.', 'api.html#config-files-the-config-screen-and-server-sync', 'Config and sync'],
  [['loot tables', 'loot table'], 'Loot tables', 'Data files that decide what blocks, mobs and chests drop. Stage 6 lets mods add loot tables and inject into existing ones.', 'java-api-guide.html#loot', 'Loot'],
  [['worldgen', 'world generation', 'Worldgen'], 'World generation', 'Placing features such as ore veins and flower patches while the world generates, plus biome changes. Added in Stage 6.', 'java-api-guide.html#world-generation-and-biomes-stage-6', 'World generation'],
  [['Worldgen.place'], 'Worldgen.place', 'Places a feature at a position from code, loading the chunks it needs.', 'java-api-guide.html#world-generation-and-biomes-stage-6', 'World generation'],
  [['enchantments', 'enchantment'], 'Enchantments', 'Data-driven on 1.21.1 and 26.x, with exact weights on 1.20.1. Keystone tools can be made enchantable. Added in Stage 6.', 'java-api-guide.html#enchantments-stage-6', 'Enchantments'],
  [['render hooks', 'rendering hooks'], 'Rendering hooks', 'Client-side hooks for drawing block entities and entities, plus item properties, tints and render layers. Added in Stage 6.', 'java-api-guide.html#client-rendering-stage-6', 'Client rendering'],
  [['cross-mod hooks', 'cross-mod', 'Mods.provide', 'Mods.call'], 'Cross-mod hooks', 'Mods.provide / Mods.call and queued messages let Keystone mods talk to each other without a hard dependency. Added in Stage 6.', 'java-api-guide.html#working-with-other-mods-stage-6', 'Working with other mods'],
  [['Brigadier'], 'Brigadier', 'Minecraft\'s command framework. Keystone mods register commands through the API, which maps onto Brigadier on each version.', 'java-api-guide.html#commands', 'Commands'],
  [['typed networking', 'networking', 'Networking'], 'Networking', 'Sending typed packets between client and server through the API, so mods do not depend on each version\'s network code.', 'java-api-guide.html#networking', 'Networking'],
  [['GraalPy'], 'GraalPy', 'The Python 3.11 runtime Keystone uses. It runs inside the game\'s JVM and is downloaded (about 198 MB) and SHA-256 checked the first time a Python mod loads.', 'python-mods.html', 'Python mods'],
  [['Starloom'], 'Starloom', 'The showcase example mod, shipped in Java and Python versions, that uses the Stage 1–6 APIs together.', 'players.html#whats-new-the-api-update', 'What\'s new'],
  [['Mixin', 'Mixins'], 'Mixin', 'A library that modifies game classes at runtime. Keystone uses it internally, and direct-access modules can use it for version-specific changes.', 'design.html', 'Design'],
  [['version adapter', 'adapter', 'adapters'], 'Version adapter', 'The part of Keystone that implements the stable API for one Minecraft version (26.x, 1.21.1, 1.20.1). Adapters ship in the loader, not in mods.', 'design.html', 'Design'],
  [['runtime remapping', 'remapping', 'remapped'], 'Runtime remapping', 'On 1.21.1 and 1.20.1 the game jar is obfuscated, so Keystone downloads Mojang\'s mappings and remaps it locally on first launch.', 'design.html', 'Design'],
  [['semver'], 'Semantic versioning', 'Version numbers as major.minor.patch. The API only makes breaking changes in a new major version.', 'api.html#versioning-and-features', 'Versioning'],
  [['handshake'], 'Handshake', 'The check when a client joins a server: a Keystone server with Keystone content refuses vanilla clients and clients with different Keystone mods.', 'faq.html', 'FAQ'],
  [['conversion cache', 'compatibility cache'], 'Conversion cache', 'Converted mod jars cached in ~/.keystone/cache/converted. Always safe to clear; converted mods are rebuilt on the next launch.', 'configuration.html#cache', 'The conversion cache'],
  [['Keystone Settings'], 'Keystone Settings', 'The in-game settings page, opened from Mods > Keystone Settings, with Privacy & Diagnostics, Compatibility Cache and Mods & Info tabs. Shipped in v0.1.0-alpha.2.', 'players.html#keystone-settings', 'Keystone Settings'],
  [['local crash reports', 'Local crash reports'], 'Local crash reports', 'Opt-in, off by default. When enabled, Keystone saves crash reports to keystone/crash-reports/ on your computer. Nothing is uploaded.', 'players.html#troubleshooting-and-crash-reports', 'Crash reports'],
  [['keystone-check'], 'keystone-check', 'A dev-kit check that verifies a mod only uses the stable API (and flags Minecraft classes outside direct modules).', 'java-api-guide.html#the-devkeystonemod-gradle-plugin-and-keystone-check', 'Gradle plugin'],
  [['dev.keystone.mod'], 'dev.keystone.mod', 'The Gradle plugin for mod projects. It adds runClient, runServer and keystoneCheck.', 'java-api-guide.html#the-devkeystonemod-gradle-plugin-and-keystone-check', 'Gradle plugin'],
  [['Stage 1–6', 'Stages 1–6'], 'Stages 1–6', 'The six stages of the API expansion released in v0.1.0-alpha.2 ("The API Update"), from events and block entities to data, worldgen, enchantments, rendering and cross-mod hooks.', '../roadmap.html#released', 'Roadmap'],
];

const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'wbr', 'col']);
const SKIP = new Set(['pre', 'code', 'a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'script', 'style', 'button', 'textarea', 'svg', 'summary', 'kbd']);

const compiled = GLOSSARY.map(([pats, label, text, href, linkText], i) => ({
  i, label, text, href, linkText,
  res: pats.map(p => p.startsWith('(?i)') ? new RegExp(p.slice(4), 'gi') : new RegExp('(?<![\\p{L}\\p{N}_])' + p.replace(/[.*+?^${}()|[\]\\\\]/g, '\\\\$&') + '(?![\\p{L}\\p{N}_])', 'gu')),
}));

let uid = 0;
function pop(g, id) {
  return `<span class="gloss-pop" role="tooltip" id="${id}"><b class="gloss-t">${esc(g.label)}</b><span class="gloss-d">${esc(g.text)}</span><span class="gloss-l">${esc(g.linkText)} &rarr;</span></span>`;
}
function wrap(g, inner, page) {
  const id = 'gloss-' + (++uid);
  const same = g.href.split('#')[0] === page + '.html';
  const href = same && !g.href.includes('#') ? null : g.href;
  const body = `${inner}${pop(g, id)}`;
  return href
    ? `<a class="gloss" href="${esc(href)}" aria-describedby="${id}">${body}</a>`
    : `<span class="gloss" tabindex="0" aria-describedby="${id}">${body}</span>`;
}

export function annotateGlossary(html, page) {
  uid = 0;
  const used = new Set();
  const stack = [];
  const tokens = html.split(/(<[^>]+>)/g);
  const out = [];
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k];
    if (!t) continue;
    if (t[0] === '<') {
      const m = t.match(/^<\/?\s*([a-zA-Z0-9]+)/);
      if (m) {
        const tag = m[1].toLowerCase();
        if (t[1] === '/') { const j = stack.lastIndexOf(tag); if (j >= 0) stack.splice(j, 1); }
        else if (!t.endsWith('/>') && !VOID.has(tag)) stack.push(tag);
      }
      // inline <code> whose whole content is a glossary term
      if (tag_of(t) === 'code' && !stack.slice(0, -1).some(s => SKIP.has(s))) {
        const inner = tokens[k + 1] || '', close = tokens[k + 2] || '';
        if (/^<\/code>/.test(close)) {
          const plain = inner.replace(/<[^>]+>/g, '');
          const g = compiled.find(g => !used.has(g.i) && g.res.some(re => { re.lastIndex = 0; const mm = re.exec(plain); return mm && mm[0] === plain; }));
          if (g) { used.add(g.i); out.push(wrap(g, t + inner + close, page)); k += 2; stack.pop(); continue; }
        }
      }
      out.push(t);
      continue;
    }
    if (stack.some(s => SKIP.has(s))) { out.push(t); continue; }
    out.push(annotateText(t, used, page));
  }
  return out.join('');
}
const tag_of = t => { const m = t.match(/^<\s*([a-zA-Z0-9]+)/); return m ? m[1].toLowerCase() : ''; };

function annotateText(text, used, page) {
  // find earliest match among unused terms; repeat
  let result = '', rest = text;
  while (rest) {
    let best = null;
    for (const g of compiled) {
      if (used.has(g.i)) continue;
      for (const re of g.res) {
        re.lastIndex = 0;
        const m = re.exec(rest);
        if (m && (!best || m.index < best.index || (m.index === best.index && m[0].length > best.len))) best = { g, index: m.index, len: m[0].length };
      }
    }
    if (!best) { result += rest; break; }
    used.add(best.g.i);
    result += rest.slice(0, best.index) + wrap(best.g, rest.slice(best.index, best.index + best.len), page);
    rest = rest.slice(best.index + best.len);
  }
  return result;
}

// "Related topics" shown at the end of each docs page, for moving between connected guides.
export const RELATED = {
  index: [['players', 'Player guide'], ['first-mod', 'Your first mod'], ['api', 'Keystone API'], ['compat', 'Compatibility layer']],
  overview: [['players', 'Player guide'], ['first-mod', 'Your first mod'], ['versions-26x', 'Minecraft 26.x notes'], ['roadmap-full', 'Full roadmap']],
  players: [['downloads', 'Downloads'], ['configuration', 'Configuration & files'], ['compat', 'Compatibility layer'], ['faq', 'FAQ & troubleshooting']],
  compat: [['players', 'Player guide'], ['versions-26x', 'Minecraft 26.x notes'], ['design', 'Design'], ['faq', 'FAQ & troubleshooting']],
  configuration: [['players', 'Player guide'], ['mod-format', 'Mod format'], ['python-mods', 'Python mods'], ['faq', 'FAQ & troubleshooting']],
  faq: [['players', 'Player guide'], ['compat', 'Compatibility layer'], ['configuration', 'Configuration & files'], ['downloads', 'Downloads']],
  'first-mod': [['java-api-guide', 'Java API guide'], ['python-api-guide', 'Python API guide'], ['mod-format', 'Mod format'], ['api', 'Keystone API']],
  api: [['java-api-guide', 'Java API guide'], ['python-api-guide', 'Python API guide'], ['mod-format', 'Mod format'], ['first-mod', 'Your first mod']],
  'java-api-guide': [['api', 'Keystone API reference'], ['python-api-guide', 'Python API guide'], ['mod-format', 'Mod format'], ['first-mod', 'Your first mod']],
  'mod-format': [['first-mod', 'Your first mod'], ['api', 'Keystone API'], ['java-api-guide', 'Java API guide'], ['configuration', 'Configuration & files']],
  'python-mods': [['python-api-guide', 'Python API guide'], ['first-mod', 'Your first mod'], ['configuration', 'Configuration & files'], ['api', 'Keystone API']],
  'python-api-guide': [['python-mods', 'Python mods'], ['java-api-guide', 'Java API guide'], ['api', 'Keystone API'], ['first-mod', 'Your first mod']],
  developing: [['design', 'Design'], ['versions-26x', 'Minecraft 26.x notes'], ['testing', 'Testing log'], ['compat', 'Compatibility layer']],
  design: [['developing', 'Developing Keystone'], ['api', 'Keystone API'], ['compat', 'Compatibility layer'], ['versions-26x', 'Minecraft 26.x notes']],
  'versions-26x': [['compat', 'Compatibility layer'], ['players', 'Player guide'], ['design', 'Design'], ['roadmap-full', 'Full roadmap']],
  'roadmap-full': [['roadmap', 'Roadmap overview'], ['versions-26x', 'Minecraft 26.x notes'], ['compat', 'Compatibility layer']],
  testing: [['compat', 'Compatibility layer'], ['developing', 'Developing Keystone'], ['roadmap-full', 'Full roadmap']],
};
export function relatedHtml(page) {
  const list = RELATED[page]; if (!list) return '';
  return `<nav class="related" aria-label="Related topics"><h2 class="related-h">Related topics</h2><ul>${list.map(([id, t]) => `<li><a href="${id === 'downloads' ? '../downloads.html' : id === 'roadmap' ? '../roadmap.html' : id + '.html'}">${esc(t)}<span aria-hidden="true">&rarr;</span></a></li>`).join('')}</ul></nav>`;
}
