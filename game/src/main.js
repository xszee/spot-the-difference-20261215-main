// Lantern Harbor — a spot-the-difference hunt across three harbor evenings.
// Click either picture where it disagrees with its twin. Keyboard players
// steer a brass crosshair with the arrow keys and press Enter to mark.
import { LEVELS } from "./differences.js";
import { drawHarborPanel } from "./harbor-scene.js";
import { playFind, playMiss, playHint, playClear, unlockAudio } from "./sound.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;
const PANELS = [
  { x: 20, y: 142, w: 594, h: 532 },
  { x: 646, y: 142, w: 594, h: 532 },
];

const params = new URLSearchParams(location.search);
const state = {
  levelIndex: Math.min(LEVELS.length - 1, Math.max(0, Number(params.get("level") || 0))),
  found: new Set(),
  score: 0,
  mistakes: 0,
  hintsLeft: 3,
  combo: 0,
  timeLeft: 0,
  message: "Two harbors, one dusk. Click where they disagree.",
  messageUntil: 0,
  sparkles: [],
  misses: [],
  hintPulse: null,
  crosshair: { panel: 0, x: 50, y: 50, visible: false },
  finished: false,
  startedAt: performance.now(),
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.combo = 0;
  state.timeLeft = level().timeLimit;
  state.finished = false;
  state.sparkles = [];
  state.misses = [];
  state.hintPulse = null;
  if (!keepScore) state.score = 0;
  say(`${level().name} — ${level().diffs.length} differences hide in the twin harbors.`);
}

function say(text, seconds = 4) {
  state.message = text;
  state.messageUntil = performance.now() + seconds * 1000;
}

// Screenshot states: ?shot=play pre-finds a few differences so the cover
// shows markers, several still hidden, and the remaining counter.
function applyShotState() {
  const shot = params.get("shot");
  if (!shot) return;
  const preFind = shot === "end" ? level().diffs.length : shot === "play" ? 4 : 0;
  level().diffs.slice(0, preFind).forEach((d) => state.found.add(d.id));
  state.score = preFind * 250;
  state.timeLeft = Math.max(37, level().timeLimit - 83);
  if (shot === "end") {
    state.finished = true;
    say("Harbor cleared! Every difference found before the tide turned.", 9999);
  } else if (shot === "play") {
    say("Found: the lighthouse beam went dark. 6 still hide in the dusk.", 9999);
  }
}

function panelPoint(panel, diff) {
  return {
    x: panel.x + (diff.x / 100) * panel.w,
    y: panel.y + (diff.y / 100) * panel.h,
    r: (diff.r / 100) * panel.w,
  };
}

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2;
    state.sparkles.push({
      x, y,
      vx: Math.cos(angle) * (0.6 + (i % 5) * 0.35),
      vy: Math.sin(angle) * (0.6 + (i % 5) * 0.35) - 0.4,
      life: 1,
    });
  }
}

function markAt(panelIndex, nx, ny) {
  if (state.finished) return;
  unlockAudio();
  const hit = level().diffs.find((d) => {
    if (state.found.has(d.id)) return false;
    const dx = d.x - nx;
    const dy = (d.y - ny) * (PANELS[0].w / PANELS[0].h);
    return Math.hypot(dx, dy) <= d.r;
  });
  if (hit) {
    state.found.add(hit.id);
    state.combo += 1;
    const gained = 200 + state.combo * 50;
    state.score += gained;
    playFind(state.combo);
    PANELS.forEach((panel) => {
      const p = panelPoint(panel, hit);
      burst(p.x, p.y);
    });
    if (remaining() === 0) {
      state.finished = true;
      state.score += Math.round(state.timeLeft) * 5;
      playClear();
      say(state.levelIndex < LEVELS.length - 1
        ? "Harbor cleared! Press N for the next evening."
        : "All three evenings cleared — master of the twin harbors!", 9999);
    } else {
      say(`Found: ${hit.label}. +${gained} · ${remaining()} still hiding.`);
    }
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    playMiss();
    const panel = PANELS[panelIndex];
    state.misses.push({
      x: panel.x + (nx / 100) * panel.w,
      y: panel.y + (ny / 100) * panel.h,
      life: 1,
    });
    say("Not there — the harbors agree. −5 seconds.");
  }
}

function useHint() {
  if (state.finished || state.hintsLeft <= 0) {
    say(state.hintsLeft <= 0 ? "No lantern hints left this evening." : state.message);
    return;
  }
  const hidden = level().diffs.filter((d) => !state.found.has(d.id));
  if (!hidden.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 100);
  const target = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintPulse = { diff: target, until: performance.now() + 2600 };
  playHint();
  say(`A lantern swings toward one hiding place… (${state.hintsLeft} hints left)`);
}

canvas.addEventListener("pointerdown", (event) => {
  const box = canvas.getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * W;
  const y = ((event.clientY - box.top) / box.height) * H;
  PANELS.forEach((panel, i) => {
    if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
      markAt(i, ((x - panel.x) / panel.w) * 100, ((y - panel.y) / panel.h) * 100);
    }
  });
});

window.addEventListener("keydown", (event) => {
  const c = state.crosshair;
  const step = event.shiftKey ? 1.2 : 3.2;
  if (event.key === "ArrowLeft") { c.x = Math.max(1, c.x - step); c.visible = true; }
  else if (event.key === "ArrowRight") { c.x = Math.min(99, c.x + step); c.visible = true; }
  else if (event.key === "ArrowUp") { c.y = Math.max(1, c.y - step); c.visible = true; }
  else if (event.key === "ArrowDown") { c.y = Math.min(99, c.y + step); c.visible = true; }
  else if (event.key === "Tab") { c.panel = 1 - c.panel; c.visible = true; event.preventDefault(); }
  else if (event.key === "Enter" || event.key === " ") { markAt(c.panel, c.x, c.y); event.preventDefault(); }
  else if (event.key.toLowerCase() === "h") useHint();
  else if (event.key.toLowerCase() === "r") startLevel(state.levelIndex, true);
  else if (event.key.toLowerCase() === "n" && state.finished && state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1, true);
  } else if (["1", "2", "3"].includes(event.key)) {
    startLevel(Number(event.key) - 1, true);
  }
});

document.getElementById("hintBtn").addEventListener("click", useHint);
document.getElementById("restartBtn").addEventListener("click", () => startLevel(state.levelIndex, true));
document.getElementById("nextBtn").addEventListener("click", () => {
  if (state.levelIndex < LEVELS.length - 1) startLevel(state.levelIndex + 1, true);
});

function drawHud(now) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#17142e");
  grad.addColorStop(1, "#241d42");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText("Lantern Harbor", 26, 52);
  ctx.fillStyle = "#cfc6ec";
  ctx.font = "19px Georgia, serif";
  ctx.fillText("spot the difference · twin harbors at dusk", 28, 80);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff3d6";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText(`${state.found.size} found · ${remaining()} remain`, W / 2, 50);
  // Progress pips, one per difference.
  level().diffs.forEach((d, i) => {
    const x = W / 2 - (level().diffs.length - 1) * 17 + i * 34;
    ctx.beginPath();
    ctx.arc(x, 78, 9, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(d.id) ? "#ffd98a" : "rgba(207,198,236,0.25)";
    ctx.fill();
    if (state.found.has(d.id)) {
      ctx.fillStyle = "#5e4630";
      ctx.font = "bold 12px Georgia, serif";
      ctx.fillText("✓", x, 82);
    }
  });
  ctx.textAlign = "right";
  const mins = Math.floor(state.timeLeft / 60);
  const secs = String(Math.floor(state.timeLeft % 60)).padStart(2, "0");
  ctx.fillStyle = state.timeLeft < 30 ? "#ff9a8a" : "#fff3d6";
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillText(`${mins}:${secs}`, W - 26, 50);
  ctx.fillStyle = "#cfc6ec";
  ctx.font = "19px Georgia, serif";
  ctx.fillText(`score ${state.score} · hints ${state.hintsLeft} · misses ${state.mistakes}`, W - 26, 80);
  ctx.textAlign = "left";
  ctx.fillStyle = "#e8a13c";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText(level().name, 26, 112);
  ctx.textAlign = "right";
  ctx.fillStyle = "#cfc6ec";
  ctx.font = "17px Georgia, serif";
  ctx.fillText(now < state.messageUntil ? state.message : "Click a difference in either picture.", W - 26, 112);
}

function drawMarkers(now) {
  level().diffs.forEach((d) => {
    if (!state.found.has(d.id)) return;
    PANELS.forEach((panel) => {
      const p = panelPoint(panel, d);
      const pulse = 1 + Math.sin(now / 320) * 0.05;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.92 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffd98a";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.92 * pulse + 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,217,138,0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#ffd98a";
      ctx.beginPath();
      ctx.arc(p.x + p.r * 0.65, p.y - p.r * 0.65, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5e4630";
      ctx.font = "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("✓", p.x + p.r * 0.65, p.y - p.r * 0.65 + 4.5);
    });
  });
  if (state.hintPulse && now < state.hintPulse.until) {
    const grow = 1 + Math.sin(now / 130) * 0.35;
    PANELS.forEach((panel) => {
      const p = panelPoint(panel, state.hintPulse.diff);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.5 * grow, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(140,230,255,0.9)";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }
  state.misses = state.misses.filter((m) => m.life > 0);
  state.misses.forEach((m) => {
    m.life -= 0.02;
    ctx.strokeStyle = `rgba(255,110,95,${Math.max(0, m.life)})`;
    ctx.lineWidth = 4;
    const s = 13;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
    ctx.stroke();
  });
  state.sparkles = state.sparkles.filter((s) => s.life > 0);
  state.sparkles.forEach((s) => {
    s.x += s.vx; s.y += s.vy; s.vy += 0.03; s.life -= 0.025;
    ctx.fillStyle = `rgba(255,217,138,${Math.max(0, s.life)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  const c = state.crosshair;
  if (c.visible) {
    const panel = PANELS[c.panel];
    const x = panel.x + (c.x / 100) * panel.w;
    const y = panel.y + (c.y / 100) * panel.h;
    ctx.strokeStyle = "#8ce6ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.moveTo(x - 28, y); ctx.lineTo(x - 10, y);
    ctx.moveTo(x + 10, y); ctx.lineTo(x + 28, y);
    ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 10);
    ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 28);
    ctx.stroke();
  }
}

function drawFooter() {
  ctx.textAlign = "center";
  ctx.fillStyle = "#a99fd0";
  ctx.font = "17px Georgia, serif";
  ctx.fillText(
    "Mouse: click a difference in either harbor   ·   Keys: arrows + Enter mark · Tab switches picture · H hint · R restart · 1–3 evenings",
    W / 2, H - 22);
  if (state.combo >= 2 && !state.finished) {
    ctx.fillStyle = "#ffd98a";
    ctx.font = "italic 14px Georgia, serif";
    ctx.fillText(
      `Combo ×${state.combo} — next find earns +${(state.combo + 1) * 50} bonus points`,
      W / 2, H - 4);
  }
  if (state.finished) {
    ctx.fillStyle = "rgba(23,20,46,0.72)";
    ctx.fillRect(W / 2 - 330, H / 2 - 74, 660, 132);
    ctx.strokeStyle = "#ffd98a";
    ctx.lineWidth = 3;
    ctx.strokeRect(W / 2 - 330, H / 2 - 74, 660, 132);
    ctx.fillStyle = "#ffd98a";
    ctx.font = "bold 38px Georgia, serif";
    ctx.fillText("Harbor Cleared!", W / 2, H / 2 - 18);
    ctx.fillStyle = "#fff3d6";
    ctx.font = "21px Georgia, serif";
    ctx.fillText(`All ${level().diffs.length} differences found · score ${state.score}`, W / 2, H / 2 + 20);
  }
}

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (!state.finished && !params.get("shot")) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft === 0) {
      state.finished = true;
      say("The tide turned — press R to hunt this evening again.", 9999);
    }
  }
  drawHud(now);
  const changed = new Set(level().diffs.map((d) => d.id));
  drawHarborPanel(ctx, PANELS[0], level(), new Set());
  drawHarborPanel(ctx, PANELS[1], level(), changed);
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(23,20,46,0.65)";
  ctx.fillRect(PANELS[0].x + 8, PANELS[0].y + 8, 118, 26);
  ctx.fillRect(PANELS[1].x + 8, PANELS[1].y + 8, 212, 26);
  ctx.fillStyle = "#ffe3a1";
  ctx.fillText("THE HARBOR", PANELS[0].x + 16, PANELS[0].y + 26);
  ctx.fillText("ITS TWIN — SOMETHING'S OFF", PANELS[1].x + 16, PANELS[1].y + 26);
  drawMarkers(now);
  drawFooter();
  requestAnimationFrame(frame);
}

startLevel(state.levelIndex, false);
applyShotState();
requestAnimationFrame(frame);
