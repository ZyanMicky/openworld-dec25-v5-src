// VELVET TIDE renderer: oblique 2.5D canvas world, HUD, minimap, compass and
// the full labeled map. Everything is drawn from world-data.js, no images.
import { WORLD, BIOMES, LANDMARKS, NPCS, RIDES, PEARLS, biomeAt, rng } from "./world-data.js";
const TAU = Math.PI * 2;
// Deterministic decoration: coral fans, palms, dunes, kelp, rocks per biome.
const DECOR = (() => {
  const r = rng(9911), out = [];
  for (let i = 0; i < 900; i++) out.push({ x: r() * WORLD.w, y: r() * WORLD.h, s: 0.6 + r(), k: Math.floor(r() * 5), p: r() * TAU });
  return out;
})();
function label(ctx, text, x, y, size, color, align = "center") {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width;
  ctx.fillStyle = "rgba(8,20,38,0.72)";
  const bx = align === "center" ? x - w / 2 - 7 : x - 7;
  ctx.beginPath(); ctx.roundRect(bx, y - size * 0.72, w + 14, size * 1.44, 7); ctx.fill();
  ctx.fillStyle = color; ctx.fillText(text, x, y + 1);
}
function drawTerrain(ctx, cam, vw, vh, night) {
  for (const b of BIOMES) {
    const i = BIOMES.indexOf(b), x0 = (WORLD.w / 6) * i - cam.x;
    const g = ctx.createLinearGradient(x0, 0, x0 + WORLD.w / 6, vh);
    g.addColorStop(0, night ? b.deep : b.color); g.addColorStop(1, b.deep);
    ctx.fillStyle = g; ctx.fillRect(x0 - 170, -4, WORLD.w / 6 + 340, vh + 8);
  }
  // Wavy biome borders + foam so the six regions read at a glance.
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 3; ctx.setLineDash([2, 14]);
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    for (let y = 0; y <= WORLD.h; y += 90) {
      const x = (WORLD.w / 6) * i - Math.sin(y / 420) * 160 - Math.cos(y / 190) * 60 - cam.x;
      y === 0 ? ctx.moveTo(x, y - cam.y) : ctx.lineTo(x, y - cam.y);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const d of DECOR) {
    const x = d.x - cam.x, y = d.y - cam.y;
    if (x < -60 || y < -60 || x > vw + 60 || y > vh + 60) continue;
    const b = biomeAt(d.x, d.y).id;
    ctx.save(); ctx.translate(x, y); ctx.scale(d.s, d.s);
    if (b === "coral" || b === "violet") { // coral fan
      ctx.strokeStyle = b === "coral" ? "#ffd166" : "#e0aaff"; ctx.lineWidth = 3;
      for (let a = -2; a <= 2; a++) { ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(a * 7, -8, a * 11, -22 - Math.abs(a) * -3); ctx.stroke(); }
    } else if (b === "kelp") { // kelp fronds
      ctx.strokeStyle = "#b7f0c9"; ctx.lineWidth = 4;
      for (let a = -1; a <= 1; a++) { ctx.beginPath(); ctx.moveTo(a * 8, 14); ctx.quadraticCurveTo(a * 14, -10, a * 6, -34); ctx.stroke(); }
    } else if (b === "dune") { // glass dune crest
      ctx.strokeStyle = "rgba(255,246,200,0.8)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 16, 26, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    } else if (b === "ember") { // ember rock
      ctx.fillStyle = "#5c2417"; ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(-6, -14); ctx.lineTo(10, -20); ctx.lineTo(18, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffb703"; ctx.beginPath(); ctx.arc(2, -8, 4, 0, TAU); ctx.fill();
    } else { // lagoon foam ring
      ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
}
function drawLandmark(ctx, lm, x, y, t, big) {
  const s = big ? 1.55 : 1, hue = lm.hue;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(6,24,40,0.30)"; ctx.beginPath(); ctx.ellipse(0, 26, 46, 13, 0, 0, TAU); ctx.fill();
  const body = `hsl(${hue} 72% 58%)`, dark = `hsl(${hue} 65% 36%)`, lite = `hsl(${hue} 90% 78%)`;
  if (lm.kind === "spire" || lm.kind === "tower" || lm.kind === "lighthouse") {
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-24, 26); ctx.lineTo(-9, -78); ctx.lineTo(0, -104); ctx.lineTo(10, -76); ctx.lineTo(25, 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-13, 26); ctx.lineTo(-4, -72); ctx.lineTo(4, -72); ctx.lineTo(13, 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lite; ctx.beginPath(); ctx.arc(0, -88, 11, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.arc(0, -88, 5.5 + Math.sin(t * 3) * 1.2, 0, TAU); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(30, -94); ctx.lineTo(0, -84); ctx.closePath(); ctx.fill();
  } else if (lm.kind === "arch" || lm.kind === "bridge") {
    ctx.strokeStyle = dark; ctx.lineWidth = 17; ctx.beginPath(); ctx.arc(0, 26, 44, Math.PI, TAU); ctx.stroke();
    ctx.strokeStyle = body; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 26, 44, Math.PI, TAU); ctx.stroke();
    ctx.fillStyle = lite; for (let a = 0; a <= 4; a++) { const th = Math.PI + a * Math.PI / 4; ctx.beginPath(); ctx.arc(Math.cos(th) * 44, 26 + Math.sin(th) * 44, 6, 0, TAU); ctx.fill(); }
  } else if (lm.kind === "harbor" || lm.kind === "market") {
    ctx.fillStyle = "#7a4a21"; ctx.fillRect(-52, 14, 104, 12);
    for (const dx of [-38, 0, 38]) {
      ctx.fillStyle = dark; ctx.fillRect(dx - 3, -52, 6, 68);
      ctx.fillStyle = `hsl(${(hue + dx + 360) % 360} 85% 62%)`;
      ctx.beginPath(); ctx.moveTo(dx, -52); ctx.lineTo(dx + 30, -14); ctx.lineTo(dx, -14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff8e6"; ctx.beginPath(); ctx.moveTo(dx, -52); ctx.lineTo(dx - 22, -14); ctx.lineTo(dx, -14); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-30, 26); ctx.lineTo(30, 26); ctx.lineTo(18, 40); ctx.lineTo(-18, 40); ctx.closePath(); ctx.fill();
  } else if (lm.kind === "dome" || lm.kind === "shrine") {
    ctx.fillStyle = dark; ctx.fillRect(-38, -6, 76, 34);
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -6, 38, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = lite; ctx.beginPath(); ctx.arc(-13, -30, 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#ffe66d"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -64); ctx.stroke();
    ctx.fillStyle = "#ffe66d"; ctx.beginPath(); ctx.arc(0, -68, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = "#10243e"; ctx.beginPath(); ctx.roundRect(-10, 2, 20, 26, 9); ctx.fill();
  } else { // falls
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-42, 28); ctx.lineTo(-26, -56); ctx.lineTo(26, -56); ctx.lineTo(42, 28); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, -56, 0, 30); g.addColorStop(0, "#caf0f8"); g.addColorStop(1, "#00b4d8");
    ctx.fillStyle = g; ctx.fillRect(-13, -56, 26, 84);
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3;
    for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.moveTo(dx, -52); ctx.lineTo(dx, 24); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.ellipse(0, 32, 34, 9, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function drawFigure(ctx, x, y, hue, t, hero, ride) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(6,24,40,0.35)"; ctx.beginPath(); ctx.ellipse(0, 20, ride ? 34 : 17, 7, 0, 0, TAU); ctx.fill();
  if (ride) { // mount body under the rider, colored by ride kind
    const c = { boat: "#b5651d", beast: "#2a9d8f", sled: "#e9c46a", glider: "#9b5de5" }[ride.kind];
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 12, 38, 15, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(26, -34); ctx.lineTo(30, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ef476f"; ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(-30, -26); ctx.lineTo(-32, 4); ctx.closePath(); ctx.fill();
  }
  const bob = Math.sin(t * 6 + x * 0.01) * 2;
  ctx.translate(0, bob - (ride ? 14 : 0));
  ctx.strokeStyle = "#17324f"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-8, 20); ctx.moveTo(0, 6); ctx.lineTo(9, 20); ctx.stroke();
  ctx.fillStyle = hero ? "#ffcf3f" : `hsl(${hue} 75% 55%)`;
  ctx.beginPath(); ctx.roundRect(-10, -16, 20, 24, 8); ctx.fill();
  ctx.fillStyle = hero ? "#ef476f" : `hsl(${(hue + 140) % 360} 80% 60%)`;
  ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(10, -14); ctx.lineTo(4, 4); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill(); // cape/sash
  ctx.fillStyle = "#ffd9b3"; ctx.beginPath(); ctx.arc(0, -26, 10, 0, TAU); ctx.fill();
  ctx.fillStyle = hero ? "#073b4c" : `hsl(${hue} 60% 30%)`;
  ctx.beginPath(); ctx.arc(0, -30, 10.5, Math.PI, TAU); ctx.fill(); ctx.fillRect(-13, -31, 26, 4); // hat
  if (hero) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0, -40, 4, 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function drawWorld(ctx, st, vw, vh) {
  const cam = { x: Math.max(0, Math.min(WORLD.w - vw, st.px - vw / 2)), y: Math.max(0, Math.min(WORLD.h - vh, st.py - vh / 2)) };
  if (st.shotCam) { cam.x = st.shotCam.x; cam.y = st.shotCam.y; }
  const night = st.night;
  drawTerrain(ctx, cam, vw, vh, night);
  // Quest route: dashed gold line hero -> target with marching chevrons.
  const target = LANDMARKS[st.quest.target];
  ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 5; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -st.t * 60;
  ctx.beginPath(); ctx.moveTo(st.px - cam.x, st.py - cam.y);
  ctx.quadraticCurveTo((st.px + target.x) / 2 - cam.x, Math.min(st.py, target.y) - 130 - cam.y, target.x - cam.x, target.y - cam.y);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#ffd60a"; ctx.beginPath(); ctx.arc(target.x - cam.x, target.y - cam.y - 118, 13, 0, TAU); ctx.fill();
  ctx.fillStyle = "#073b4c"; ctx.font = "900 17px system-ui"; ctx.textAlign = "center"; ctx.fillText("!", target.x - cam.x, target.y - cam.y - 112);
  // Pearls
  for (const p of PEARLS) {
    if (p.taken) continue;
    const x = p.x - cam.x, y = p.y - cam.y;
    if (x < -20 || y < -20 || x > vw + 20 || y > vh + 20) continue;
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = "#ffd6ff"; ctx.beginPath(); ctx.arc(x - 1.5, y - 1.5, 2.2, 0, TAU); ctx.fill();
  }
  // Rides waiting at harbors
  for (const rd of RIDES) {
    const x = rd.x - cam.x, y = rd.y - cam.y;
    if (x < -80 || y < -80 || x > vw + 80 || y > vh + 80 || st.ride === rd) continue;
    drawFigure(ctx, x, y, 200, st.t, false, rd);
    if (Math.hypot(rd.x - st.px, rd.y - st.py) < 340) label(ctx, `${rd.name} [R]`, x, y + 44, 14, "#ffe66d");
  }
  // Landmarks (far ones first), labels always on for the nearest dozen.
  const sorted = [...LANDMARKS].sort((a, b) => a.y - b.y);
  for (const lm of sorted) {
    const x = lm.x - cam.x, y = lm.y - cam.y;
    if (x < -130 || y < -170 || x > vw + 130 || y > vh + 130) continue;
    drawLandmark(ctx, lm, x, y, st.t, lm.id === 27);
    label(ctx, lm.name, x, y - (lm.id === 27 ? 178 : 122), lm.id === 27 ? 21 : 16, lm.id === target.id ? "#ffd60a" : "#ffffff");
  }
  // NPCs with name tags; nearest shows speech.
  for (const n of NPCS) {
    const wx = n.x + Math.sin(st.t * 0.35 + n.phase) * 34, wy = n.y + Math.cos(st.t * 0.28 + n.phase) * 24;
    const x = wx - cam.x, y = wy - cam.y;
    if (x < -60 || y < -80 || x > vw + 60 || y > vh + 60) continue;
    drawFigure(ctx, x, y, n.hue, st.t + n.phase, false, null);
    if (Math.hypot(wx - st.px, wy - st.py) < 420) label(ctx, n.name, x, y - 52, 13, "#caf0f8");
  }
  drawFigure(ctx, st.px - cam.x, st.py - cam.y, 45, st.t, true, st.ride);
  label(ctx, st.ride ? `YOU · ${st.ride.name}` : "YOU · Tide-Runner", st.px - cam.x, st.py - cam.y - 66, 15, "#ffd60a");
  if (night) {
    ctx.fillStyle = "rgba(5,10,45,0.42)"; ctx.fillRect(0, 0, vw, vh);
    const r = rng(777);
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 170; i++) { ctx.globalAlpha = 0.35 + r() * 0.65; ctx.fillRect(r() * vw, r() * vh * 0.62, 2.4, 2.4); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fefae0"; ctx.beginPath(); ctx.arc(470, 178, 34, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(5,10,45,0.42)"; ctx.beginPath(); ctx.arc(488, 166, 30, 0, TAU); ctx.fill();
    // Lantern glow around hero + landmark beacons shine through the dark.
    const g = ctx.createRadialGradient(st.px - cam.x, st.py - cam.y, 10, st.px - cam.x, st.py - cam.y, 240);
    g.addColorStop(0, "rgba(255,214,90,0.34)"); g.addColorStop(1, "rgba(255,214,90,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  }
  return cam;
}
export function drawHud(ctx, st, vw, vh) {
  const q = st.quest, target = LANDMARKS[q.target];
  const dist = Math.round(Math.hypot(target.x - st.px, target.y - st.py));
  // Title + counters (top-left)
  ctx.fillStyle = "rgba(6,24,40,0.82)"; ctx.beginPath(); ctx.roundRect(14, 12, 332, 118, 14); ctx.fill();
  ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffd60a"; ctx.font = "900 30px system-ui"; ctx.textAlign = "left";
  ctx.fillText("VELVET TIDE", 30, 46);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 15px system-ui";
  ctx.fillText("60 landmarks · 40 quests · 20 rides", 30, 72);
  ctx.fillText("320 pearls · 72 folk · 6 biomes", 30, 92);
  ctx.fillStyle = "#caf0f8"; ctx.font = "600 14.5px system-ui";
  ctx.fillText(`${biomeAt(st.px, st.py).name} · ${st.night ? "NIGHT" : "DAY"} · pearls ${st.pearls}/320 · gold ${st.gold}`, 30, 112);
  // Quest card (top-centre)
  ctx.fillStyle = "rgba(6,24,40,0.85)"; ctx.beginPath(); ctx.roundRect(vw / 2 - 280, 12, 560, 84, 14); ctx.fill();
  ctx.strokeStyle = "#06d6a0"; ctx.stroke();
  ctx.textAlign = "center"; ctx.fillStyle = "#06d6a0"; ctx.font = "900 16px system-ui";
  ctx.fillText(`QUEST ${q.id + 1}/40 · from ${q.giver}`, vw / 2, 36);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 20px system-ui";
  ctx.fillText(q.title, vw / 2, 62);
  ctx.fillStyle = "#ffd60a"; ctx.font = "700 15px system-ui";
  ctx.fillText(`follow the gold route · ${dist} paces · reward ${q.reward} gold + ${q.pearls} pearls`, vw / 2, 86);
  // Compass (top-right strip)
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const ang = Math.atan2(target.x - st.px, -(target.y - st.py));
  ctx.fillStyle = "rgba(6,24,40,0.82)"; ctx.beginPath(); ctx.roundRect(vw - 274, 12, 260, 52, 12); ctx.fill();
  ctx.strokeStyle = "#caf0f8"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.font = "800 17px system-ui";
  dirs.forEach((d, i) => {
    const off = ((i * Math.PI / 4 - ang + Math.PI * 3) % TAU) - Math.PI;
    if (Math.abs(off) > 1.25) return;
    ctx.fillStyle = d.length === 1 ? "#ffffff" : "#8ecae6";
    ctx.fillText(d, vw - 144 + off * 92, 44);
  });
  ctx.fillStyle = "#ffd60a"; ctx.beginPath();
  ctx.moveTo(vw - 144, 20); ctx.lineTo(vw - 136, 34); ctx.lineTo(vw - 152, 34); ctx.closePath(); ctx.fill();
  // Minimap (bottom-right): every landmark dot, route, hero arrow.
  const mw = 300, mh = 214, mx = vw - mw - 14, my = vh - mh - 14;
  ctx.fillStyle = "rgba(6,24,40,0.88)"; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 14); ctx.fill();
  ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 2; ctx.stroke();
  BIOMES.forEach((b, i) => { ctx.fillStyle = b.color; ctx.globalAlpha = 0.75; ctx.fillRect(mx + 8 + i * (mw - 16) / 6, my + 26, (mw - 16) / 6, mh - 36); });
  ctx.globalAlpha = 1;
  const sx = (x) => mx + 8 + (x / WORLD.w) * (mw - 16), sy = (y) => my + 26 + (y / WORLD.h) * (mh - 36);
  ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.moveTo(sx(st.px), sy(st.py)); ctx.lineTo(sx(target.x), sy(target.y)); ctx.stroke(); ctx.setLineDash([]);
  for (const lm of LANDMARKS) { ctx.fillStyle = lm.id === target.id ? "#ffd60a" : "#ffffff"; ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), lm.id === target.id ? 5 : 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = "#ef476f"; ctx.beginPath(); ctx.arc(sx(st.px), sy(st.py), 6, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 15px system-ui"; ctx.textAlign = "left";
  ctx.fillText("MAP · 60 landmarks [M]", mx + 12, my + 19);
  // Controls + speech / toast (bottom-left)
  ctx.fillStyle = "rgba(6,24,40,0.82)"; ctx.beginPath(); ctx.roundRect(14, vh - 76, 560, 62, 12); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "700 16px system-ui";
  ctx.fillText("WASD / arrows move · E talk · R ride/dismount · M map · N night", 30, vh - 48);
  ctx.fillStyle = "#caf0f8"; ctx.font = "600 14.5px system-ui";
  ctx.fillText(st.ride ? `Riding ${st.ride.name}: fast on ${st.ride.fast}, blocked by ${st.ride.blocked}` : "On foot you cross every terrain, slowly. Mounts are faster — with rules.", 30, vh - 26);
  if (st.speech) {
    ctx.fillStyle = "rgba(255,248,230,0.96)"; ctx.beginPath(); ctx.roundRect(vw / 2 - 360, vh - 150, 720, 62, 14); ctx.fill();
    ctx.strokeStyle = "#b5651d"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#073b4c"; ctx.font = "800 17px system-ui"; ctx.textAlign = "center";
    ctx.fillText(st.speech, vw / 2, vh - 118, 690);
  }
}
export function drawBigMap(ctx, st, vw, vh) {
  ctx.fillStyle = "rgba(4,16,32,0.94)"; ctx.fillRect(0, 0, vw, vh);
  const mx = 46, my = 86, mw = vw - 92, mh = vh - 150;
  BIOMES.forEach((b, i) => {
    const g = ctx.createLinearGradient(mx + i * mw / 6, my, mx + (i + 1) * mw / 6, my + mh);
    g.addColorStop(0, b.color); g.addColorStop(1, b.deep);
    ctx.fillStyle = g; ctx.fillRect(mx + i * mw / 6, my, mw / 6, mh);
    ctx.save(); ctx.translate(mx + i * mw / 6 + 17, my + mh / 2); ctx.rotate(-Math.PI / 2);
    label(ctx, b.name.toUpperCase(), 0, 0, 14, "#ffffff"); ctx.restore();
  });
  ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 3; ctx.strokeRect(mx, my, mw, mh);
  const sx = (x) => mx + (x / WORLD.w) * mw, sy = (y) => my + (y / WORLD.h) * mh;
  const target = LANDMARKS[st.quest.target];
  ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 4; ctx.setLineDash([12, 9]);
  ctx.beginPath(); ctx.moveTo(sx(st.px), sy(st.py));
  ctx.quadraticCurveTo((sx(st.px) + sx(target.x)) / 2, Math.min(sy(st.py), sy(target.y)) - 60, sx(target.x), sy(target.y));
  ctx.stroke(); ctx.setLineDash([]);
  for (const lm of LANDMARKS) {
    ctx.fillStyle = lm.id === target.id ? "#ffd60a" : "#ffffff";
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), lm.id === target.id ? 8 : 5, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#073b4c"; ctx.lineWidth = 1.5; ctx.stroke();
    label(ctx, lm.name, sx(lm.x), sy(lm.y) + (lm.id % 2 ? 19 : -17), 12.5, lm.id === target.id ? "#ffd60a" : "#ffffff");
  }
  for (const rd of RIDES) { ctx.fillStyle = "#06d6a0"; ctx.fillRect(sx(rd.x) - 4, sy(rd.y) - 4, 8, 8); }
  ctx.fillStyle = "#ef476f"; ctx.beginPath(); ctx.arc(sx(st.px), sy(st.py), 10, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
  label(ctx, "YOU", sx(st.px), sy(st.py) + 26, 15, "#ffd60a");
  ctx.fillStyle = "#ffd60a"; ctx.font = "900 30px system-ui"; ctx.textAlign = "center";
  ctx.fillText("VELVET TIDE — 60 LANDMARKS · 6 BIOMES · 20 RIDES · GOLD ROUTE", vw / 2, 52, vw - 60);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 17px system-ui";
  ctx.fillText(`Quest ${st.quest.id + 1}/40: ${st.quest.title} · press M to return to the world`, vw / 2, vh - 28);
}
