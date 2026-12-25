// VELVET TIDE game loop: movement with real ride/terrain rules, quest chain,
// NPC talk, pearl collecting, day/night, map toggle and screenshot presets.
import { WORLD, LANDMARKS, NPCS, RIDES, PEARLS, QUESTS, biomeAt } from "./world-data.js";
import { drawWorld, drawHud, drawBigMap } from "./render.js";
const cv = document.getElementById("game"), ctx = cv.getContext("2d");
const params = new URLSearchParams(location.search);
const st = {
  px: 1880, py: 1620, t: 0, night: false, map: false, ride: null,
  quest: QUESTS[0], pearls: 0, gold: 0, speech: "", speechUntil: 0, shotCam: null,
};
// Screenshot presets (?shot=cover|map|night|ride): real game state, posed.
const shot = params.get("shot");
if (shot === "cover") { st.px = 1650; st.py = 1500; st.quest = QUESTS[28]; }
if (shot === "map") { st.map = true; st.px = 1650; st.py = 1500; st.quest = QUESTS[28]; }
if (shot === "night") { st.night = true; st.px = 1650; st.py = 1500; st.quest = QUESTS[28]; }
if (shot === "ride") {
  st.ride = RIDES[0]; st.px = 2550; st.py = 1880; st.quest = QUESTS[4];
  st.speech = "Saffron Sail Skiff: fast on lagoon, blocked by glass dunes — pick your water!";
}
const keys = new Set();
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase(); keys.add(k);
  if (k === "m") st.map = !st.map;
  if (k === "n") st.night = !st.night;
  if (k === "e") talk();
  if (k === "r") toggleRide();
  if (k.startsWith("arrow")) e.preventDefault();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
cv.addEventListener("pointerdown", (e) => { // click-to-sail toward a point
  const r = cv.getBoundingClientRect();
  st.clickTarget = { x: st.px + (e.clientX - r.left - cv.width / 2), y: st.py + (e.clientY - r.top - cv.height / 2) };
});
function nearest(list, maxD) {
  let best = null, bd = maxD;
  for (const o of list) { const d = Math.hypot(o.x - st.px, o.y - st.py); if (d < bd) { bd = d; best = o; } }
  return best;
}
function talk() {
  const n = nearest(NPCS, 190);
  st.speech = n ? `${n.name}: “${n.speech}”` : "No one near. Walk to a named folk and press E.";
  st.speechUntil = st.t + 6;
}
function toggleRide() {
  if (st.ride) { st.speech = `You dismount the ${st.ride.name}. On foot, every terrain opens.`; st.ride = null; }
  else {
    const rd = nearest(RIDES, 210);
    if (rd) { st.ride = rd; st.speech = `Riding ${rd.name}: fast on ${rd.fast}, blocked by ${rd.blocked}. R to dismount.`; }
    else st.speech = "No mount near. Green squares on the map (M) mark all 20 rides.";
  }
  st.speechUntil = st.t + 6;
}
// Terrain rule, enforced: a ride refuses its blocked biome, flies on its fast
// biome, and plods elsewhere; on foot everything is crossable at base speed.
export function speedAt(ride, x, y) {
  if (!ride) return 3.4;
  const b = biomeAt(x, y).id;
  if (b === ride.blocked) return 0;
  return ride.speed * (b === ride.fast ? 2.2 : 1);
}
function step(dt) {
  st.t += dt;
  let dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  let dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  if (!dx && !dy && st.clickTarget) {
    const vx = st.clickTarget.x - st.px, vy = st.clickTarget.y - st.py, d = Math.hypot(vx, vy);
    if (d < 14) st.clickTarget = null; else { dx = vx / d; dy = vy / d; }
  }
  const len = Math.hypot(dx, dy);
  if (len) {
    const sp = speedAt(st.ride, st.px, st.py) * 62 * dt;
    const nx = Math.max(40, Math.min(WORLD.w - 40, st.px + dx / len * sp));
    const ny = Math.max(40, Math.min(WORLD.h - 40, st.py + dy / len * sp));
    if (speedAt(st.ride, nx, ny) > 0) { st.px = nx; st.py = ny; }
    else if (st.t > st.speechUntil) {
      st.speech = `${st.ride.name} refuses the ${biomeAt(nx, ny).name}. Dismount (R) or route around!`;
      st.speechUntil = st.t + 3;
    }
  }
  for (const p of PEARLS) if (!p.taken && Math.hypot(p.x - st.px, p.y - st.py) < 34) { p.taken = true; st.pearls++; }
  const target = LANDMARKS[st.quest.target];
  if (Math.hypot(target.x - st.px, target.y - st.py) < 95) {
    st.gold += st.quest.reward; st.pearls += st.quest.pearls;
    const done = st.quest;
    st.quest = QUESTS[(st.quest.id + 1) % QUESTS.length];
    st.speech = `Quest complete at ${target.name}! +${done.reward} gold. Next: ${st.quest.title}`;
    st.speechUntil = st.t + 7;
  }
  if (st.speech && st.t > st.speechUntil && !shot) st.speech = "";
  if (!shot && Math.floor(st.t) % 90 === 89 && dt > 0) st.night = Math.floor(st.t / 90) % 2 === 1; // slow day cycle
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) step(dt); else st.t += dt;
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (st.map) drawBigMap(ctx, st, cv.width, cv.height);
  else { drawWorld(ctx, st, cv.width, cv.height); drawHud(ctx, st, cv.width, cv.height); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__velvetTide = st; // for playtest harnesses
