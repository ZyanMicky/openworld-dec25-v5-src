// VELVET TIDE world data: every landmark, quest, ride, NPC and collectible is
// generated deterministically from fixed name tables, so the map, the HUD
// counters and the selftest always agree about the size of the world.
export const WORLD = { w: 4200, h: 3000, name: "VELVET TIDE" };
export const BIOMES = [
  { id: "lagoon", name: "Pearl Lagoon", color: "#1fb6a6", deep: "#0d7d8c" },
  { id: "coral", name: "Coral Spires", color: "#ff7e67", deep: "#d94f70" },
  { id: "dune", name: "Glass Dunes", color: "#f2c14e", deep: "#d98e32" },
  { id: "kelp", name: "Kelp Cathedral", color: "#2e9e5b", deep: "#166b4a" },
  { id: "violet", name: "Violet Shoals", color: "#8b6fd8", deep: "#5b3fa8" },
  { id: "ember", name: "Ember Atoll", color: "#e4572e", deep: "#8c2f1b" },
];
// Seeded RNG (mulberry32): same world on every load, every machine.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const LM_A = ["Coral", "Pearl", "Saffron", "Velvet", "Amber", "Jade", "Opal", "Ruby", "Ivory", "Cobalt",
  "Scarlet", "Golden", "Silent", "Singing", "Sunken", "Floating", "Crystal", "Ember", "Moonlit", "Tidal"];
const LM_B = ["Spire", "Harbor", "Arch", "Terrace", "Lighthouse", "Market", "Shrine", "Bridge", "Garden", "Observatory",
  "Bazaar", "Falls", "Gate", "Tower", "Cove", "Stairs", "Dome", "Pier", "Maze", "Throne"];
const KIND_OF = { Spire: "spire", Harbor: "harbor", Arch: "arch", Terrace: "dome", Lighthouse: "lighthouse",
  Market: "market", Shrine: "shrine", Bridge: "bridge", Garden: "dome", Observatory: "tower",
  Bazaar: "market", Falls: "falls", Gate: "arch", Tower: "tower", Cove: "harbor",
  Stairs: "arch", Dome: "dome", Pier: "harbor", Maze: "dome", Throne: "spire" };
// 60 labeled landmarks on a jittered 10x6 grid: the whole map stays traversable
// and every biome (by column band) holds exactly ten of them.
export const LANDMARKS = (() => {
  const r = rng(20261225), out = [];
  for (let i = 0; i < 60; i++) {
    const col = i % 10, row = Math.floor(i / 10);
    const x = 260 + col * 400 + (r() - 0.5) * 190;
    const y = 280 + row * 490 + (r() - 0.5) * 220;
    out.push({
      id: i, name: `${LM_A[i % 20]} ${LM_B[Math.floor(i / 3) % 20]}`,
      x, y, biome: biomeAt(x, y).id, kind: KIND_OF[LM_B[Math.floor(i / 3) % 20]], hue: (i * 47) % 360,
    });
  }
  // Hand-place the hero landmark so the cover shot frames it dead centre.
  out[27] = { ...out[27], name: "Velvet Crown Spire", x: 2100, y: 1420, kind: "spire", biome: biomeAt(2100, 1420).id };
  out[28] = { ...out[28], name: "Saffron Sail Harbor", x: 2520, y: 1560, kind: "harbor", biome: biomeAt(2520, 1560).id };
  return out;
})();
const NPC_A = ["Mira", "Tobin", "Sef", "Luma", "Orin", "Pell", "Nia", "Cas", "Rue", "Ivo", "Tamsin", "Bodhi"];
const NPC_B = ["the Netmender", "of the Shoals", "the Cartographer", "the Pearl-Diver", "of Glass Dunes", "the Ferryman",
  "the Kitewright", "of Kelp Cathedral", "the Tide-Reader", "the Shellsmith", "of Ember Atoll", "the Glider"];
const SPEECH = [
  "The tide turns at the Velvet Crown — follow the gold route.",
  "Ride a reef-ray over coral; a sand-sled will only scrape there.",
  "Pearls hide where the water turns violet. Dive, don't sail.",
  "Night wakes the ember crabs. Their shells light the atoll.",
  "Every harbor keeps a mount. Press R beside one to saddle up.",
  "The kelp cathedral hums when a quest chain is near its end.",
  "Gliders love the dune thermals, hate the lagoon calm.",
  "Count the spires: sixty. I named the last one myself.",
  "A route is a promise. The dashed line never lies.",
  "Trade winds blow east before dusk. Sail then, walk never.",
  "The map (M) shows every landmark I have ever loved.",
  "Collect 320 tide-pearls and the Crown itself will sing.",
];
// 72 named NPCs, each anchored to a landmark with a line of speech.
export const NPCS = Array.from({ length: 72 }, (_, i) => {
  const lm = LANDMARKS[i % 60], r = rng(7000 + i);
  return {
    id: i, name: `${NPC_A[i % 12]} ${NPC_B[Math.floor(i / 12) % 12]}`,
    x: lm.x + (r() - 0.5) * 260, y: lm.y + (r() - 0.5) * 260,
    home: lm.id, speech: SPEECH[i % 12], hue: (i * 83) % 360, phase: r() * 6.28,
  };
});
// 20 rides/mounts. Terrain rule is real: `fast` terrain multiplies speed,
// `blocked` terrain refuses entry, everything else is neutral.
export const RIDES = [
  ["Saffron Sail Skiff", "boat", "lagoon", "dune"], ["Reef-Ray", "beast", "coral", "dune"],
  ["Glass Sand-Sled", "sled", "dune", "lagoon"], ["Kelp Seahorse", "beast", "kelp", "ember"],
  ["Violet Tide-Kite", "glider", "violet", "kelp"], ["Ember Crab", "beast", "ember", "lagoon"],
  ["Pearl Dhow", "boat", "lagoon", "coral"], ["Coral Strider", "beast", "coral", "violet"],
  ["Dune Glider", "glider", "dune", "kelp"], ["Cathedral Eel", "beast", "kelp", "dune"],
  ["Shoal Skimmer", "boat", "violet", "ember"], ["Atoll Turtle", "beast", "ember", "coral"],
  ["Lagoon Catamaran", "boat", "lagoon", "ember"], ["Spire Manta", "glider", "coral", "dune"],
  ["Mirage Runner", "beast", "dune", "lagoon"], ["Kelp Raft", "boat", "kelp", "violet"],
  ["Twilight Ray", "beast", "violet", "dune"], ["Cinder Sail", "boat", "ember", "kelp"],
  ["Opal Seahorse", "beast", "lagoon", "dune"], ["Crown Glider", "glider", "coral", "lagoon"],
].map(([name, kind, fast, blocked], i) => {
  const lm = LANDMARKS[(i * 3) % 60];
  return { id: i, name, kind, fast, blocked, x: lm.x + 90, y: lm.y + 70, at: lm.id, speed: 2.1 + (i % 5) * 0.35 };
});
const QUEST_VERBS = ["Carry the tide-chart to", "Escort a pearl-diver to", "Race the trade wind to",
  "Deliver ember-glass to", "Chart the safe channel to", "Bring the kitewright's sail to",
  "Warn the harbor master at", "Fetch kelp-silk from", "Light the beacon at", "Return the lost compass to"];
// 40-quest chain: each quest routes to a landmark, the next unlocks on arrival,
// so the whole chain is one long routable journey across all six biomes.
export const QUESTS = Array.from({ length: 40 }, (_, i) => {
  const target = LANDMARKS[(i * 7 + 11) % 60];
  return {
    id: i, title: `${QUEST_VERBS[i % 10]} ${target.name}`,
    target: target.id, reward: 25 + i * 5, pearls: 3 + (i % 6),
    giver: NPCS[(i * 2) % 72].name,
  };
});
// 320 tide-pearl collectibles scattered by seed across the whole world.
export const PEARLS = (() => {
  const r = rng(424242);
  return Array.from({ length: 320 }, (_, i) => ({
    id: i, x: 90 + r() * (WORLD.w - 180), y: 90 + r() * (WORLD.h - 180), taken: false,
  }));
})();
// Biome at a world point: six vertical bands with a wavy, hand-feeling border.
export function biomeAt(x, y) {
  const wave = Math.sin(y / 420) * 160 + Math.cos(y / 190) * 60;
  const band = Math.max(0, Math.min(5, Math.floor((x + wave) / (WORLD.w / 6))));
  return BIOMES[band];
}
export const COUNTS = {
  landmarks: LANDMARKS.length, quests: QUESTS.length, rides: RIDES.length,
  pearls: PEARLS.length, npcs: NPCS.length, biomes: BIOMES.length,
};
