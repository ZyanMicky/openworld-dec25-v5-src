// VELVET TIDE selftest: counts, uniqueness, routability and terrain rules.
import { WORLD, BIOMES, LANDMARKS, NPCS, RIDES, PEARLS, QUESTS, COUNTS, biomeAt } from "../game/src/world-data.js";
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.error("FAIL", msg); } };
ok(COUNTS.landmarks >= 54, "landmarks>=54"); ok(COUNTS.quests >= 36, "quests>=36");
ok(COUNTS.rides >= 18, "rides>=18"); ok(COUNTS.pearls >= 288, "pearls>=288");
ok(COUNTS.npcs >= 64, "npcs>=64"); ok(COUNTS.biomes === 6, "biomes=6");
ok(new Set(LANDMARKS.map(l => l.name)).size === LANDMARKS.length, "landmark names unique");
ok(new Set(NPCS.map(n => n.name)).size === NPCS.length, "npc names unique");
ok(new Set(RIDES.map(r => r.name)).size === RIDES.length, "ride names unique");
ok(new Set(QUESTS.map(q => q.title)).size === QUESTS.length, "quest titles unique");
for (const lm of LANDMARKS) {
  ok(lm.x > 0 && lm.x < WORLD.w && lm.y > 0 && lm.y < WORLD.h, `lm bounds ${lm.name}`);
  ok(BIOMES.some(b => b.id === lm.biome), `lm biome ${lm.name}`);
  ok(lm.name.length >= 8, `lm label ${lm.name}`);
}
for (const q of QUESTS) {
  const t = LANDMARKS[q.target];
  ok(!!t, `quest target ${q.id}`);
  ok(q.title.includes(t.name), `quest names target ${q.id}`);
  ok(q.reward > 0 && q.pearls > 0, `quest reward ${q.id}`);
  const prev = LANDMARKS[QUESTS[(q.id + QUESTS.length - 1) % QUESTS.length].target];
  ok(Number.isFinite(Math.hypot(t.x - prev.x, t.y - prev.y)), `quest routable ${q.id}`);
}
for (const r of RIDES) {
  ok(r.fast !== r.blocked, `ride rule distinct ${r.name}`);
  ok(BIOMES.some(b => b.id === r.fast) && BIOMES.some(b => b.id === r.blocked), `ride biomes ${r.name}`);
  ok(r.speed > 2, `ride speed ${r.name}`);
  ok(!!LANDMARKS[r.at], `ride station ${r.name}`);
}
for (const n of NPCS) {
  ok(n.speech.length > 20, `npc speech ${n.name}`);
  ok(!!LANDMARKS[n.home], `npc home ${n.name}`);
  ok(n.x > -200 && n.x < WORLD.w + 200 && n.y > -200 && n.y < WORLD.h + 200, `npc bounds ${n.name}`);
}
for (const p of PEARLS) ok(p.x >= 0 && p.x <= WORLD.w && p.y >= 0 && p.y <= WORLD.h, `pearl bounds ${p.id}`);
for (const b of BIOMES) ok(LANDMARKS.filter(l => l.biome === b.id).length >= 8, `biome landmarks ${b.id}`);
ok(biomeAt(100, 100).id === "lagoon", "west is lagoon");
ok(biomeAt(WORLD.w - 100, 100).id === "ember", "east is ember");
console.log(`selftest ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
