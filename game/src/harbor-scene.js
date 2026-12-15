// Paints one Lantern Harbor panel. The same scene is drawn twice;
// `changed` is a Set of difference ids that are altered in this panel,
// so the right-hand picture quietly disagrees with the left.
function px(panel, x) { return panel.x + (x / 100) * panel.w; }
function py(panel, y) { return panel.y + (y / 100) * panel.h; }
function pw(panel, w) { return (w / 100) * panel.w; }
function ph(panel, h) { return (h / 100) * panel.h; }

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

const STAR_FIELD = [
  [6, 8], [14, 5], [24, 11], [34, 6], [44, 9], [54, 5], [63, 12],
  [71, 7], [78, 16], [92, 6], [96, 20], [40, 15], [20, 17], [58, 14],
];

function drawSky(ctx, panel, level, changed) {
  const grad = ctx.createLinearGradient(0, panel.y, 0, py(panel, 62));
  grad.addColorStop(0, level.sky[0]);
  grad.addColorStop(0.55, level.sky[1]);
  grad.addColorStop(1, level.sky[2]);
  rect(ctx, panel.x, panel.y, panel.w, ph(panel, 62), grad);
  STAR_FIELD.forEach(([sx, sy], i) => {
    if (changed.has("stars") && sx > 55 && sx < 72) return;
    const tw = 1.4 + ((i * 37) % 3) * 0.7;
    circle(ctx, px(panel, sx), py(panel, sy), tw, "rgba(255,244,214,0.9)");
  });
  // Moon: a pale disc, or a crescent when the difference is active.
  const mx = px(panel, 84), my = py(panel, 14), mr = pw(panel, 5.2);
  circle(ctx, mx, my, mr * 1.7, "rgba(255,230,170,0.18)");
  circle(ctx, mx, my, mr, "#f7e3ac");
  if (changed.has("moon")) {
    circle(ctx, mx + mr * 0.55, my - mr * 0.25, mr * 0.85, level.sky[0]);
  } else {
    circle(ctx, mx - mr * 0.3, my + mr * 0.2, mr * 0.16, "#e8cf92");
    circle(ctx, mx + mr * 0.35, my - mr * 0.35, mr * 0.12, "#e8cf92");
  }
  // Distant headland hills.
  ctx.beginPath();
  ctx.moveTo(panel.x, py(panel, 62));
  ctx.quadraticCurveTo(px(panel, 22), py(panel, 44), px(panel, 44), py(panel, 58));
  ctx.quadraticCurveTo(px(panel, 66), py(panel, 46), px(panel, 100), py(panel, 60));
  ctx.lineTo(px(panel, 100), py(panel, 62));
  ctx.closePath();
  ctx.fillStyle = "rgba(38,34,74,0.75)";
  ctx.fill();
}

function drawGulls(ctx, panel, changed) {
  const gulls = [[42, 16], [48, 13], [54, 17], [37, 20]];
  gulls.forEach(([gx, gy], i) => {
    if (changed.has("gulls") && i === 1) return;
    const x = px(panel, gx), y = py(panel, gy), s = pw(panel, 2.4);
    ctx.beginPath();
    ctx.moveTo(x - s, y);
    ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.55, x, y);
    ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.55, x + s, y);
    ctx.strokeStyle = "rgba(20,18,44,0.85)";
    ctx.lineWidth = 2.2;
    ctx.stroke();
  });
}

function drawLighthouse(ctx, panel, changed) {
  const bx = px(panel, 16), base = py(panel, 64);
  // Rocky point.
  tri(ctx, px(panel, 6), base, px(panel, 16), py(panel, 52), px(panel, 27), base, "#3a3558");
  // Striped tower.
  const tw = pw(panel, 5.4), top = py(panel, 26);
  for (let i = 0; i < 5; i++) {
    const y0 = top + (base - ph(panel, 12) - top) * (i / 5);
    const y1 = top + (base - ph(panel, 12) - top) * ((i + 1) / 5);
    rect(ctx, bx - tw / 2 + i * 0.6, y0, tw - i * 1.2, y1 - y0 + 1, i % 2 ? "#e8e2d4" : "#c94f4f");
  }
  // Lamp room and roof.
  rect(ctx, bx - tw * 0.42, py(panel, 22.5), tw * 0.84, ph(panel, 3.6), "#2c2a4a");
  circle(ctx, bx, py(panel, 24.3), pw(panel, 1.5), changed.has("beam") ? "#8a86a8" : "#ffe9a3");
  tri(ctx, bx - tw * 0.6, py(panel, 22.5), bx, py(panel, 18.5), bx + tw * 0.6, py(panel, 22.5), "#2c2a4a");
  if (!changed.has("flag")) {
    rect(ctx, bx, py(panel, 15.5), 2, ph(panel, 3.4), "#2c2a4a");
    tri(ctx, bx + 2, py(panel, 15.5), bx + pw(panel, 3.4), py(panel, 16.6), bx + 2, py(panel, 17.8), "#e8a13c");
  }
  // Light beam sweeping over the water.
  if (!changed.has("beam")) {
    const beam = ctx.createLinearGradient(bx, py(panel, 24), px(panel, 72), py(panel, 44));
    beam.addColorStop(0, "rgba(255,233,163,0.5)");
    beam.addColorStop(1, "rgba(255,233,163,0)");
    tri(ctx, bx, py(panel, 23), px(panel, 74), py(panel, 38), px(panel, 74), py(panel, 52), beam);
  }
}

function drawCottage(ctx, panel, cx, wall, roof, changed, opts) {
  const w = pw(panel, 11), h = ph(panel, 12);
  const x = px(panel, cx) - w / 2, y = py(panel, 62) - h;
  rect(ctx, x, y, w, h, wall);
  tri(ctx, x - pw(panel, 1), y, px(panel, cx), y - ph(panel, 6), x + w + pw(panel, 1), y, roof);
  rect(ctx, px(panel, cx) - pw(panel, 1.1), y + h - ph(panel, 5.4), pw(panel, 2.2), ph(panel, 5.4), "#4a3226");
  const lit = opts.windows;
  lit.forEach(([wx, wy], i) => {
    const dark = changed.has("windows") && opts.darkIndex === i;
    rect(ctx, x + pw(panel, wx), y + ph(panel, wy), pw(panel, 2), ph(panel, 2.6), dark ? "#3a3f5e" : "#ffd98a");
  });
  if (opts.chimney) {
    rect(ctx, x + w * 0.72, y - ph(panel, 6.4), pw(panel, 1.6), ph(panel, 4), "#6e4a3a");
    if (!changed.has("smoke")) {
      for (let i = 0; i < 4; i++) {
        circle(ctx, x + w * 0.8 + i * pw(panel, 1.1), y - ph(panel, 7.6 + i * 2.1),
          pw(panel, 1 + i * 0.45), "rgba(235,232,245,0.55)");
      }
    }
  }
}

function drawVillage(ctx, panel, changed) {
  drawCottage(ctx, panel, 34, "#e6d7bd", "#8a4a56", changed,
    { windows: [[1.6, 2.4], [7.2, 2.4]], chimney: true, darkIndex: 0 });
  drawCottage(ctx, panel, 46, "#dcc7a8", changed.has("roof") ? "#2e7f86" : "#7a4a68", changed,
    { windows: [[1.6, 2.4], [7.2, 2.4], [4.4, 6.4]], chimney: false, darkIndex: -1 });
  drawCottage(ctx, panel, 66, "#e9dfc9", "#96506a", changed,
    { windows: [[2, 3], [6.8, 3]], chimney: false, darkIndex: -1 });
  drawCottage(ctx, panel, 92, "#d9c9ae", "#6e4a7a", changed,
    { windows: [[1.8, 2.6], [7, 2.6]], chimney: true, darkIndex: -1 });
}

function drawSea(ctx, panel, level) {
  const grad = ctx.createLinearGradient(0, py(panel, 62), 0, py(panel, 100));
  grad.addColorStop(0, level.sea);
  grad.addColorStop(1, "#12263f");
  rect(ctx, panel.x, py(panel, 62), panel.w, ph(panel, 38), grad);
  // Moon glitter path.
  for (let i = 0; i < 26; i++) {
    const y = 64 + i * 1.35;
    const spread = 2 + i * 0.55;
    const x = 84 + Math.sin(i * 2.7) * spread;
    rect(ctx, px(panel, x - spread * 0.4), py(panel, y), pw(panel, spread * 0.8), 2,
      "rgba(247,227,172,0.35)");
  }
  // Gentle wave strokes.
  ctx.strokeStyle = "rgba(190,220,245,0.28)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 18; i++) {
    const x = 4 + ((i * 53) % 92), y = 66 + ((i * 29) % 30);
    ctx.beginPath();
    ctx.moveTo(px(panel, x), py(panel, y));
    ctx.quadraticCurveTo(px(panel, x + 2), py(panel, y - 0.8), px(panel, x + 4), py(panel, y));
    ctx.stroke();
  }
}

function drawSailboat(ctx, panel, changed) {
  const x = px(panel, 58), water = py(panel, 72);
  // Hull.
  ctx.beginPath();
  ctx.moveTo(x - pw(panel, 7), water);
  ctx.lineTo(x + pw(panel, 7), water);
  ctx.lineTo(x + pw(panel, 4.6), water + ph(panel, 3.4));
  ctx.lineTo(x - pw(panel, 4.6), water + ph(panel, 3.4));
  ctx.closePath();
  ctx.fillStyle = "#7a4632";
  ctx.fill();
  rect(ctx, x - pw(panel, 7), water - 3, pw(panel, 14), 4, "#a86a44");
  // Mast and sails.
  rect(ctx, x - 1.5, py(panel, 50), 3, water - py(panel, 50), "#4a3226");
  tri(ctx, x + pw(panel, 0.6), py(panel, 51), x + pw(panel, 0.6), water - ph(panel, 1.4),
    x + pw(panel, 6.4), water - ph(panel, 1.4), changed.has("sail") ? "#c94f5e" : "#f2ead8");
  tri(ctx, x - pw(panel, 0.6), py(panel, 53), x - pw(panel, 0.6), water - ph(panel, 1.4),
    x - pw(panel, 5.2), water - ph(panel, 1.4), "#e4d9c2");
  tri(ctx, x, py(panel, 48.6), x + pw(panel, 3), py(panel, 49.8), x, py(panel, 51), "#e8a13c");
  // Reflection.
  rect(ctx, x - pw(panel, 5), water + ph(panel, 4.4), pw(panel, 10), 3, "rgba(242,234,216,0.25)");
}

function drawRowboat(ctx, panel, changed) {
  if (changed.has("boat2")) return;
  const x = px(panel, 78), water = py(panel, 64);
  ctx.beginPath();
  ctx.moveTo(x - pw(panel, 4.4), water);
  ctx.lineTo(x + pw(panel, 4.4), water);
  ctx.lineTo(x + pw(panel, 3), water + ph(panel, 2.2));
  ctx.lineTo(x - pw(panel, 3), water + ph(panel, 2.2));
  ctx.closePath();
  ctx.fillStyle = "#5e7a8a";
  ctx.fill();
  rect(ctx, x - pw(panel, 0.4), water - ph(panel, 3.4), pw(panel, 0.8), ph(panel, 3.4), "#4a3226");
  circle(ctx, x, water - ph(panel, 4), pw(panel, 1.1), "#ffd98a");
}

function drawBuoy(ctx, panel, changed) {
  const x = px(panel, 90), y = py(panel, 72);
  tri(ctx, x - pw(panel, 1.8), y + ph(panel, 2.6), x, y - ph(panel, 2.6), x + pw(panel, 1.8), y + ph(panel, 2.6),
    changed.has("buoy") ? "#3f9e6e" : "#d8544e");
  rect(ctx, x - pw(panel, 1.2), y + ph(panel, 0.6), pw(panel, 2.4), ph(panel, 1), "#f2ead8");
  circle(ctx, x, y - ph(panel, 3.2), pw(panel, 0.7), "#ffd98a");
}

function drawDock(ctx, panel, changed) {
  const top = py(panel, 88);
  rect(ctx, panel.x, top, panel.w, ph(panel, 12), "#4a3828");
  for (let i = 0; i < 12; i++) {
    rect(ctx, px(panel, i * 8.6), top, 2, ph(panel, 12), "rgba(0,0,0,0.25)");
  }
  rect(ctx, panel.x, top, panel.w, 4, "#6e5138");
  // Lantern posts along the dock.
  [12, 40, 70].forEach((lx) => {
    if (changed.has("lantern") && lx === 70) return;
    const x = px(panel, lx);
    rect(ctx, x - 2, py(panel, 79), 4, ph(panel, 9), "#33261a");
    circle(ctx, x, py(panel, 78), pw(panel, 2.6), "rgba(255,205,110,0.25)");
    rect(ctx, x - pw(panel, 1.1), py(panel, 76.4), pw(panel, 2.2), ph(panel, 3.2), "#ffd98a");
    tri(ctx, x - pw(panel, 1.5), py(panel, 76.4), x, py(panel, 74.6), x + pw(panel, 1.5), py(panel, 76.4), "#33261a");
  });
  // Crates at the left end.
  const crate = (cx, cy, s) => {
    rect(ctx, px(panel, cx), py(panel, cy), pw(panel, s), ph(panel, s * 0.82), "#9a7448");
    ctx.strokeStyle = "#6e5138";
    ctx.lineWidth = 2;
    ctx.strokeRect(px(panel, cx), py(panel, cy), pw(panel, s), ph(panel, s * 0.82));
  };
  crate(3, 82.5, 5.4);
  crate(8.8, 82.5, 5.4);
  if (!changed.has("crates")) crate(5.9, 77.6, 5.4);
  // Barrels and rope coil.
  [84, 89.5].forEach((bx) => {
    rect(ctx, px(panel, bx), py(panel, 82), pw(panel, 4), ph(panel, 6), "#7a5a3a");
    rect(ctx, px(panel, bx), py(panel, 83.8), pw(panel, 4), 3, "#4a3828");
    rect(ctx, px(panel, bx), py(panel, 86.2), pw(panel, 4), 3, "#4a3828");
  });
  ctx.beginPath();
  ctx.ellipse(px(panel, 60), py(panel, 91), pw(panel, 3), ph(panel, 1.6), 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Harbor sign with a star.
  const sx = px(panel, 52);
  rect(ctx, sx - 2, py(panel, 82), 4, ph(panel, 6), "#33261a");
  rect(ctx, sx - pw(panel, 4.6), py(panel, 76.6), pw(panel, 9.2), ph(panel, 5.2), "#5e4630");
  ctx.fillStyle = "#f2ead8";
  ctx.font = `bold ${Math.round(ph(panel, 2.6))}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.fillText("HARBOR", sx, py(panel, 79.6));
  if (!changed.has("sign")) {
    ctx.fillStyle = "#ffd98a";
    ctx.font = `${Math.round(ph(panel, 3))}px Georgia, serif`;
    ctx.fillText("★", sx, py(panel, 82.4));
  }
}

function drawCat(ctx, panel, changed) {
  if (changed.has("cat")) return;
  const x = px(panel, 28), y = py(panel, 88);
  // Sitting silhouette with curled tail and ear tufts.
  ctx.fillStyle = "#221f38";
  ctx.beginPath();
  ctx.ellipse(x, y - ph(panel, 2.2), pw(panel, 2.2), ph(panel, 2.6), 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x + pw(panel, 0.6), y - ph(panel, 5.6), pw(panel, 1.7), "#221f38");
  tri(ctx, x - pw(panel, 0.7), y - ph(panel, 6.8), x - pw(panel, 0.2), y - ph(panel, 8.4),
    x + pw(panel, 0.5), y - ph(panel, 7), "#221f38");
  tri(ctx, x + pw(panel, 1.1), y - ph(panel, 7), x + pw(panel, 1.9), y - ph(panel, 8.4),
    x + pw(panel, 2.2), y - ph(panel, 6.6), "#221f38");
  ctx.beginPath();
  ctx.moveTo(x - pw(panel, 2), y - ph(panel, 0.6));
  ctx.quadraticCurveTo(x - pw(panel, 4.6), y - ph(panel, 1.4), x - pw(panel, 4.2), y - ph(panel, 4.4));
  ctx.strokeStyle = "#221f38";
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, x + pw(panel, 1.1), y - ph(panel, 5.8), 1.8, "#ffd98a");
}

export function drawHarborPanel(ctx, panel, level, changed) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, panel.w, panel.h);
  ctx.clip();
  drawSky(ctx, panel, level, changed);
  drawGulls(ctx, panel, changed);
  drawVillage(ctx, panel, changed);
  drawSea(ctx, panel, level);
  drawLighthouse(ctx, panel, changed);
  drawRowboat(ctx, panel, changed);
  drawSailboat(ctx, panel, changed);
  drawBuoy(ctx, panel, changed);
  drawDock(ctx, panel, changed);
  drawCat(ctx, panel, changed);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,226,170,0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(panel.x, panel.y, panel.w, panel.h);
}
