// Roadmap page: one card per feature, grouped by release stage (colour-coded, with a legend and stage headers).
// The content mirrors docs/ROADMAP.md, README.md and docs/PLAYERS.md on this branch. Edit the STAGES data below to change it.
import { layout, icon, head, pageHead, callout } from './lib.mjs';

// card: [id, title, one-line description (HTML), tag, optional [href, label]]
export const STAGES = [
  {
    id: 'released', key: 'released', icon: 'check', title: 'Released', when: 'Up to v0.1.0-alpha.2 · 20 Dec 2026',
    blurb: 'Shipped in the public alphas: v0.1.0-alpha.1 (29 Nov 2026) and <a href="https://github.com/Oscarletics/Keystone-Loader/releases/tag/v0.1.0-alpha.2" rel="noopener">v0.1.0-alpha.2, "The API Update"</a> (20 Dec 2026).',
    cards: [
      ['api-design', 'Stable API and mod format', 'A Java 8 API with its own types, <code>keystone.mod.json</code> and a validator.', 'Phase 1', ['docs/mod-format.html', 'Mod format']],
      ['core-26x', 'Core loader on 26.3', 'Classloading, Mixin, networking handshake, Mods screen and error screens, client and server.', 'Phase 2'],
      ['adapters', '1.21.1 and 1.20.1', 'Runtime remapping to Mojang names; the same jar runs on all three versions.', 'Phase 3'],
      ['python', 'Python mods', 'GraalPy 24.2.2 (Python 3.11), downloaded on demand and SHA-256 checked.', 'Phase 4', ['docs/python-mods.html', 'Python mods']],
      ['installer', 'Installer and packages', 'GUI and command-line installer, Windows exe, Prism and server zips for 26.3, 1.21.1 and 1.20.1.', 'alpha.1', ['downloads.html', 'Downloads']],
      ['devkit', 'Gradle plugin and templates', '<code>dev.keystone.mod</code>, <code>keystone-check</code>, Java and Python templates, javadoc.', 'alpha.1', ['docs/first-mod.html', 'First mod']],
      ['compat-263', 'Fabric and NeoForge on 26.3', 'Content mods on the 26.3 client and server (Project Tester PASS of <code>b832415</code>), with known gaps.', 'Phase 5', ['docs/compat.html', 'Compatibility']],
      ['compat-121', 'JEI, Farmer\u2019s Delight and Sodium', 'NeoForge 1.21.1 mods pass probes and real-input QA; Sodium works via its Fabric build; basic Forge on 1.20.1.', 'Phase 5', ['docs/players.html#known-caveats', 'Known caveats']],
      ['native-26-12', 'Native Keystone on 26.1\u201326.2', 'Java and Python mods run on 26.1, 26.1.1, 26.1.2 and 26.2, client and server. Converted mods are refused with a message.', 'alpha.2', ['docs/versions-26x.html', '26.x notes']],
      ['packages-26-12', 'Installer and packages for 26.1\u201326.2', 'The installer, Prism zips and server zips cover all five 26.x versions; shipped with alpha.2 for all nine versions.', 'alpha.2', ['downloads.html', 'Downloads']],
      ['api-events', 'Events and interactions', 'Use item, block and entity interact, damage, death, chat, craft, client tick and chunk load/unload.', 'Stage 1', ['docs/api.html#events', 'Events']],
      ['api-blockentities', 'Block entities and block states', 'Ticking block entities, block properties, <code>onUse</code> and sneak-use handling.', 'Stage 1', ['docs/api.html', 'API']],
      ['api-gui', 'Menus, screens and HUD', 'Container menus, simple screens and HUD overlays from a mod, on every version.', 'Stage 2', ['docs/api.html#menus-screens-and-hud', 'Menus and HUD']],
      ['api-items', 'Tools, armour, sounds, particles, keys', 'Tool and armour tiers, sound events, custom particles, mob effects and Controls-menu key bindings.', 'Stage 3', ['docs/api.html#tools-armour-sounds-particles-effects-and-keys', 'Tools and more']],
      ['api-entities', 'Custom entities and AI', 'Mobs with spawn eggs, simple AI goals, custom models, thrown projectiles and biome spawns.', 'Stage 4', ['docs/api.html', 'API']],
      ['api-config', 'Saved data, config screen and sync', 'Persistent data on worlds, players, entities and block entities; an in-game config screen with server sync.', 'Stage 5', ['docs/api.html#config-files-the-config-screen-and-server-sync', 'Config']],
      ['api-data', 'Recipes, tags, loot and advancements', 'Shaped, shapeless, cooking and stonecutting recipes, tags, loot tables and injections, advancements.', 'Stage 6', ['docs/api.html#data-worldgen-enchantments-rendering-and-other-mods-stage-6', 'Stage 6 API']],
      ['api-worldgen', 'Worldgen and biome changes', 'Ore veins, flower patches, features, spawn changes and <code>Worldgen.place</code>, which loads the chunks it needs.', 'Stage 6'],
      ['api-enchant', 'Enchantments', 'Data-driven on 1.21.1 and 26.x, exact weights on 1.20.1; Keystone tools are enchantable and <code>canApply</code> checks a stack.', 'Stage 6'],
      ['api-render', 'Rendering hooks', 'Block-entity and entity render hooks, item properties, tints and render layers.', 'Stage 6'],
      ['api-crossmod', 'Cross-mod hooks', '<code>Mods.provide</code> / <code>call</code> and queued messages between mods.', 'Stage 6'],
      ['starloom', 'Starloom showcase', 'One small mod, in Java and in Python, that uses all of the Stage 1\u20136 APIs together.', 'Example', ['https://github.com/Oscarletics/Keystone-Loader/tree/main/examples/starloom', 'Source']],
      ['python-parity', 'Python parity', 'The same API surface through the <code>keystone</code> Python package, plus installer flags for the Python examples.', 'Stage 1\u20136', ['docs/python-mods.html', 'Python mods']],
      ['settings', 'Keystone settings screen', 'An in-game page (Mods &gt; Keystone Settings) with Privacy &amp; Diagnostics, Compatibility Cache and Mods &amp; Info tabs.', 'alpha.2', ['docs/players.html#keystone-settings', 'Keystone Settings']],
      ['local-crash', 'Local crash reports', 'Opt-in reports saved on your computer, with an export button; nothing is uploaded.', 'alpha.2', ['docs/players.html#troubleshooting-and-crash-reports', 'Crash reports']],
    ],
  },
  {
    id: 'next', key: 'next', icon: 'download', title: 'Next release: The Compatibility Update', when: 'Planned for v0.1.0-alpha.3',
    blurb: 'What the next alpha is planned to focus on. Plans can change before it ships.',
    cards: [
      ['compat-26x', 'Fuller Fabric and NeoForge support on 26.x', 'Work towards converted Fabric and NeoForge mods running on more of the 26 line (26.1, 26.1.1, 26.1.2, 26.2, 26.4 and 26.4.1), where they are refused with a message today, and closing remaining shim gaps.', 'Planned', ['docs/versions-26x.html', '26.x notes']],
      ['universal-python', 'Universal Python Prism packs', 'One Prism pack per Minecraft version with Python support included, instead of separate standard and Python packs, plus a toggle in Keystone Settings to turn Python support off.', 'Planned', ['docs/python-mods.html', 'Python mods']],
      ['isolation', 'Mod failure isolation', 'One broken mod is skipped or switched off while the game keeps running.', 'Planned'],
      ['installer-refresh', 'Refreshed native installer', 'A refreshed installer that fits the new Keystone look, planned as a native Rust app for Windows alongside the universal jar.', 'Planned', ['downloads.html', 'Downloads']],
    ],
  },
  {
    id: 'planned', key: 'planned', icon: 'route', title: 'Planned', when: 'Alpha, then beta',
    blurb: 'Written down in the roadmap, not built yet.',
    cards: [
      ['api-docs', 'API docs for outside developers', 'Guides and javadoc good enough to write a mod without help.', 'Alpha'],
      ['phase5', 'Finish the compatibility gaps', 'Farmer\u2019s Delight emulated events, Alchemy Upgrade icons and custom ingredient codecs.', 'Phase 5', ['docs/players.html#known-caveats', 'Known caveats']],
      ['ai', 'AI porting tool', 'A free port report, then AI-assisted ports of NeoForge mods to the native API.', 'Late alpha'],
      ['telemetry', 'Crash upload and usage stats', 'Anonymous and opt-in, off by default; needs a small backend.', 'Beta'],
      ['blocklist', 'Signed mod blocklist', 'Disable known malicious mods; works even with telemetry off.', 'Beta'],
      ['dashboard', 'Public insights dashboard', 'Aggregate mod, loader and version stats with a minimum install threshold.', 'Beta'],
      ['frozen-api', 'Frozen API', 'No breaking changes between betas, with complete guides and javadoc.', 'Beta'],
    ],
  },
  {
    id: 'later', key: 'later', icon: 'sparkles', title: 'Later and ideas', when: '1.0 and beyond',
    blurb: 'Goals for the stable release and things we would like but have not scheduled.',
    cards: [
      ['older-versions', 'Older Minecraft versions', 'Adapters for 1.19.x, 1.18.2, 1.16.5 and possibly 1.12.2.', 'Phase 6'],
      ['compat-26-12', 'Fabric and NeoForge across the 26 line', 'Compatibility on 26.x beyond 26.3 is planned to start with the Compatibility Update (see Next release).', 'Idea'],
      ['py-extras', 'Python type stubs and hot reload', 'Not done yet; Python mods have tracebacks and a bundled runtime today.', 'Idea'],
      ['fast-adapters', 'Fast adapters for new releases', 'Tooling and generated glue so a new Minecraft version is supported soon after it ships.', '1.0'],
      ['signed', 'Signed releases', 'Part of the \u201Csafety and trust in production\u201D criteria for 1.0.', '1.0'],
      ['prism', 'Prism Launcher integration', 'A goal, not a gate: Keystone first has to be proven and widely used.', 'Idea'],
    ],
  },
];

const card = (st, [id, title, desc, tag, link]) => `<li class="rm-card" id="${id}">
      <h3>${title}</h3>
      <p>${desc}</p>
      <div class="rm-foot"><span class="rm-tag"><span class="rm-ico" aria-hidden="true"></span>${tag}</span><span class="visually-hidden"> Stage: ${st.title}.</span>${link ? `<a class="rm-link" href="${link[0]}"${/^https?:/.test(link[0]) ? ' rel="noopener"' : ''}>${link[1]} ${icon('arrow')}</a>` : ''}</div>
    </li>`;

const stageSection = st => `<section class="rm-stage s-${st.key}" id="${st.id}" aria-labelledby="${st.id}-h">
  <div class="wrap">
    <header class="rm-head">
      <span class="rm-badge" aria-hidden="true">${icon(st.icon)}</span>
      <div class="rm-title"><h2 id="${st.id}-h">${st.title} <span class="rm-count">${st.cards.length} ${st.cards.length === 1 ? 'feature' : 'features'}</span></h2><p>${st.blurb}</p></div>
      <span class="rm-when">${st.when}</span>
    </header>
    <ul class="rm-grid">
    ${st.cards.map(c => card(st, c)).join('\n    ')}
    </ul>
  </div>
</section>`;

export function stageSummary() { return STAGES.map(s => ({ id: s.id, key: s.key, title: s.title, count: s.cards.length, icon: s.icon })); }

export function roadmap() {
  const total = STAGES.reduce((n, s) => n + s.cards.length, 0);
  const legend = `<section class="s rm-top" id="stages"><div class="wrap">
  <div class="rm-legend reveal" role="group" aria-label="Roadmap legend: release stages">
    <p class="rm-legend-title">Legend <span>Each colour is a release stage. Every card also names its stage in text, so colour is never the only cue.</span></p>
    <ul>${STAGES.map(s => `<li><a class="rm-key s-${s.key}" href="#${s.id}"><span class="rm-badge" aria-hidden="true">${icon(s.icon)}</span><span class="rm-key-t"><b>${s.title.replace('Next release: The Compatibility Update', 'Next release')}</b><small>${s.cards.length} features</small></span></a></li>`).join('')}</ul>
  </div>
  ${callout('info', '<strong>The API update is released</strong> in <a href="https://github.com/Oscarletics/Keystone-Loader/releases/tag/v0.1.0-alpha.2" rel="noopener">v0.1.0-alpha.2</a> (20 Dec 2026), together with the Keystone Settings screen and opt-in local crash reports; its cards sit under <a href="#released">Released</a>. The next release is planned to be <a href="#next">The Compatibility Update</a> (v0.1.0-alpha.3). Current status of every item comes from the repo\u2019s <a href="docs/roadmap-full.html">roadmap document</a> (' + total + ' features below).')}
</div></section>`;

  const stages = STAGES.map(stageSection).join('\n');

  const gates = `<section class="s alt" id="gates"><div class="wrap">
  ${head('How stages are defined', 'What alpha, beta and 1.0 <span class="grad">require</span>', 'Release stages are defined by what a player or mod developer can rely on, not only by how much exists.')}
  <div class="rm-gates">
    <article class="rm-gate reveal"><h3>Alpha <small>v0.1.0-alpha.N</small></h3><p>Started with alpha.1 (29 Nov 2026) once Fabric and NeoForge content mods worked on the 26.3 client and server.</p><ul class="checks"><li>Farmer\u2019s Delight and Sodium (Fabric build) work pretty well, with known caveats</li><li>Project Tester passed the 26.3 work with real-input QA</li><li>Shipped since: the settings screen and local crash reports (alpha.2). Still open: failure isolation</li></ul></article>
    <article class="rm-gate reveal" style="--rd:.08s"><h3>Beta <small>v0.N.0-beta.N</small></h3><p>Starts when all four hold.</p><ul class="checks"><li>The versions most people play, plus new releases soon after they ship</li><li>A frozen API, with complete guides and javadoc</li><li>Most ordinary NeoForge and Fabric content mods work</li><li>No known crashes or data-loss bugs in the tested set</li></ul></article>
    <article class="rm-gate reveal" style="--rd:.16s"><h3>Release <small>v1.0.0</small></h3><p>On top of the beta criteria.</p><ul class="checks"><li>Small and medium mods work without changes; very large ones are ported</li><li>Fast adapters for new Minecraft releases</li><li>1.18, 1.16 and possibly 1.12.2 added</li><li>Failure isolation, blocklist and telemetry running; releases signed</li></ul></article>
  </div>
  <p class="note-p">The full, dated write-up, including risks, testing strategy and licensing notes, is in the <a href="docs/roadmap-full.html">roadmap document</a>.</p>
</div></section>`;

  return layout({ title: 'Roadmap · Keystone', desc: 'The Keystone roadmap as one card per feature, grouped by release stage: released (including The API Update, v0.1.0-alpha.2), next release (The Compatibility Update), planned and later.', active: 'roadmap', path: 'roadmap.html',
    body: pageHead('Roadmap', 'What\u2019s <span class="grad">shipped</span>, what\u2019s next', 'One card per feature, grouped by release stage. Released work is in the public alphas, up to v0.1.0-alpha.2; everything else is planned.') + legend + stages + gates });
}
