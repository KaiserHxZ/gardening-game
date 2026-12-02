// All canvas drawing for Starpetal Garden. The beds stay the hero: big plots,
// plants recognisable at every stage, and every required panel (calendar,
// seed inventory, harvest inventory, watering can) drawn large on the canvas
// so one screenshot shows the whole game at a glance.
import { CROPS, cropById, growthStageName, cropValueInSeason } from './crops.js';
import { SEASONS, DAYS_PER_SEASON, dayInSeason, seasonForDay, harvestCount } from './state.js';
import { weatherHint, pestWarning } from './weather.js';

export const LAYOUT = {
  bedX: [16, 434, 852],
  bedY: [134, 322],
  bedW: 412,
  bedH: 180,
  plotW: 124,
  plotH: 132,
};

export function plotRect(index) {
  const bed = Math.floor(index / 3);
  const slot = index % 3;
  const col = bed % 3;
  const row = Math.floor(bed / 3);
  return {
    x: LAYOUT.bedX[col] + 10 + slot * (LAYOUT.plotW + 8),
    y: LAYOUT.bedY[row] + 36,
    w: LAYOUT.plotW,
    h: LAYOUT.plotH,
  };
}

export function seedCardRect(i) {
  return { x: 430 + i * 92, y: 544, w: 84, h: 100 };
}

export function toolRect(name) {
  const order = ['seed', 'can', 'harvest'];
  const i = order.indexOf(name);
  return { x: 16 + i * 94, y: 544, w: 88, h: 100 };
}

export function endDayRect() {
  return { x: 1080, y: 16, w: 184, h: 44 };
}

export function barrelRect() {
  return { x: 880, y: 16, w: 184, h: 44 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawText(ctx, text, x, y, size, colour, align = 'left', bold = true) {
  ctx.fillStyle = colour;
  ctx.font = `${bold ? '700' : '400'} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

export function drawWateringCan(ctx, x, y, scale, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = colour;
  roundRect(ctx, 0, 0, 52, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#b8c0cc';
  ctx.fillRect(52, 8, 22, 10);
  ctx.beginPath();
  ctx.moveTo(74, 10);
  ctx.lineTo(92, -6);
  ctx.lineTo(98, 2);
  ctx.lineTo(80, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#74c0fc';
  for (const [dx, dy] of [[96, 0], [100, 8], [94, 12]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#495057';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(10, 22, 14, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawPlant(ctx, crop, growth, cx, baseY) {
  const stage = growth >= 100 ? 4 : growth >= 70 ? 3 : growth >= 35 ? 2 : growth > 0 ? 1 : 0;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (stage === 0) {
    ctx.fillStyle = crop.colour;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const height = stage === 1 ? 24 : stage === 2 ? 40 : 50;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - height);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * 13, baseY - height * 0.55, 13, 7, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 2) {
    ctx.beginPath();
    ctx.ellipse(cx - 14, baseY - height + 8, 12, 7, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 14, baseY - height + 8, 12, 7, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = '#fff0f6';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - height - 4, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(cx, baseY - height - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 4) {
    ctx.fillStyle = crop.colour;
    if (crop.shape === 'carrot') {
      ctx.beginPath();
      ctx.moveTo(cx - 12, baseY - height - 2);
      ctx.lineTo(cx + 12, baseY - height - 2);
      ctx.lineTo(cx, baseY - height + 30);
      ctx.closePath();
      ctx.fill();
    } else if (crop.shape === 'melon') {
      ctx.beginPath();
      ctx.ellipse(cx, baseY - height + 8, 26, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - height - 10);
      ctx.lineTo(cx, baseY - height + 26);
      ctx.stroke();
    } else if (crop.shape === 'vine') {
      for (const dx of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, baseY - height + 6, 9, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.shape === 'pod') {
      for (const dx of [-16, 0, 16]) {
        ctx.save();
        ctx.translate(cx + dx, baseY - height + 8);
        ctx.rotate(dx === 0 ? 0 : dx * 0.02);
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (crop.shape === 'pepper') {
      for (const dx of [-14, 12]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, baseY - height + 10, 10, 18, dx * 0.01, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (const [dx, dy] of [[-16, 0], [0, -12], [16, 0], [-8, 10], [8, 10]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, baseY - height + dy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawPlot(ctx, state, index) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const soil = plot.moisture > 60 ? '#7a5230' : plot.moisture > 30 ? '#8d6b45' : '#b09272';
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#5c3d1e';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Moisture bar along the plot's base.
  ctx.fillStyle = '#343a40';
  ctx.fillRect(r.x + 8, r.y + r.h - 18, r.w - 16, 8);
  ctx.fillStyle = '#4dabf7';
  ctx.fillRect(r.x + 8, r.y + r.h - 18, (r.w - 16) * (plot.moisture / 100), 8);
  drawText(ctx, `W ${Math.round(plot.moisture)}%`, r.x + 8, r.y + r.h - 24, 12, '#e7f5ff', 'left');
  if (!plot.crop) {
    drawText(ctx, 'EMPTY', r.x + r.w / 2, r.y + 58, 16, '#f1e6d0', 'center');
    drawText(ctx, 'plant a seed', r.x + r.w / 2, r.y + 80, 12, '#f1e6d0', 'center', false);
    return;
  }
  const crop = cropById(plot.crop);
  drawPlant(ctx, crop, plot.growth, r.x + r.w / 2, r.y + 102);
  drawText(ctx, crop.name.toUpperCase(), r.x + r.w / 2, r.y + 20, 14, '#ffffff', 'center');
  drawText(ctx, growthStageName(plot.growth), r.x + r.w / 2, r.y + 36, 12, '#fff9db', 'center', false);
  if (plot.pest) {
    ctx.fillStyle = '#ffe066';
    roundRect(ctx, r.x + r.w - 62, r.y + 48, 54, 20, 6);
    ctx.fill();
    drawText(ctx, 'PEST!', r.x + r.w - 35, r.y + 63, 12, '#212529', 'center');
  }
}

export function drawGarden(ctx, state, width, height) {
  const season = seasonForDay(state.day);
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#a5d8ff');
  sky.addColorStop(0.45, '#d3f9d8');
  sky.addColorStop(0.46, '#8ce99a');
  sky.addColorStop(1, '#69b34c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff9db';
  ctx.beginPath();
  ctx.arc(1180, 96, 26, 0, Math.PI * 2);
  ctx.fill();

  // Header: title, coins, score, day, water, weather, End Day.
  ctx.fillStyle = 'rgba(33,37,41,0.88)';
  roundRect(ctx, 8, 8, 1264, 60, 12);
  ctx.fill();
  drawText(ctx, 'STARPETAL GARDEN', 24, 48, 26, '#fff9db');
  drawText(ctx, `Coins: ${state.coins}`, 380, 48, 20, '#ffd43b');
  drawText(ctx, `★ Score ${state.score}`, 560, 48, 20, '#ffffff');
  drawText(ctx, `Day ${state.day} / 20`, 730, 48, 20, '#ffffff');
  drawText(ctx, `${state.weather}`, 880, 30, 15, '#e7f5ff', 'left', false);
  drawText(ctx, weatherHint(state.weather), 880, 52, 13, '#e7f5ff', 'left', false);
  const end = endDayRect();
  ctx.fillStyle = '#e8590c';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  drawText(ctx, 'END DAY (N)', end.x + end.w / 2, end.y + 29, 17, '#ffffff', 'center');

  // Season calendar strip: all four seasons, five day-dots each.
  ctx.fillStyle = 'rgba(255,251,235,0.95)';
  roundRect(ctx, 8, 76, 1264, 50, 10);
  ctx.fill();
  drawText(ctx, "SEASON'S CALENDAR:", 22, 107, 16, '#343a40');
  SEASONS.forEach((s, i) => {
    const x = 250 + i * 250;
    const current = s.name === season.name;
    ctx.fillStyle = current ? s.colour : '#dee2e6';
    roundRect(ctx, x, 84, 236, 34, 8);
    ctx.fill();
    if (current) {
      ctx.strokeStyle = '#212529';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    drawText(ctx, `${s.name.toUpperCase()}${current ? ' ▶' : ''}`, x + 10, 106, 15, '#212529');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const done = current ? d < dayInSeason(state.day) : SEASONS.indexOf(s) < SEASONS.indexOf(season);
      ctx.fillStyle = done ? '#212529' : '#ffffff';
      ctx.beginPath();
      ctx.arc(x + 158 + d * 15, 101, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Six beds, three plots each.
  state.plots.forEach((_, index) => {
    const bed = Math.floor(index / 3);
    if (index % 3 === 0) {
      const col = bed % 3;
      const row = Math.floor(bed / 3);
      ctx.fillStyle = '#a87c4f';
      roundRect(ctx, LAYOUT.bedX[col], LAYOUT.bedY[row], LAYOUT.bedW, LAYOUT.bedH, 12);
      ctx.fill();
      ctx.fillStyle = '#6b4a26';
      roundRect(ctx, LAYOUT.bedX[col], LAYOUT.bedY[row], LAYOUT.bedW, 26, 10);
      ctx.fill();
      drawText(ctx, `${['Bed A', 'Bed B', 'Bed C', 'Bed D', 'Bed E', 'Bed F'][bed]}  •  soil carries over`, LAYOUT.bedX[col] + 14, LAYOUT.bedY[row] + 19, 14, '#fff9db');
    }
    drawPlot(ctx, state, index);
  });

  // Bottom panel: tools + watering can in hand, seed inventory, harvest inventory.
  ctx.fillStyle = 'rgba(33,37,41,0.92)';
  roundRect(ctx, 8, 514, 1264, 138, 12);
  ctx.fill();
  drawText(ctx, 'TOOLS — IN HAND:', 22, 536, 13, '#ffd43b');
  for (const name of ['seed', 'can', 'harvest']) {
    const r = toolRect(name);
    const active = state.tool === name;
    ctx.fillStyle = active ? '#fff9db' : '#495057';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    const label = name === 'seed' ? 'SEED' : name === 'can' ? 'WATER' : 'PICK';
    const key = name === 'seed' ? 'Q' : name === 'can' ? 'W' : 'E';
    drawText(ctx, `${label} [${key}]`, r.x + r.w / 2, r.y + 20, 13, active ? '#212529' : '#ced4da', 'center');
    if (name === 'can') drawWateringCan(ctx, r.x + 18, r.y + 30, 1.0, '#4dabf7');
    if (name === 'seed') {
      ctx.fillStyle = '#94d82d';
      ctx.beginPath();
      ctx.ellipse(r.x + 44, r.y + 52, 16, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (name === 'harvest') {
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.arc(r.x + 44, r.y + 52, 17, 0, Math.PI * 2);
      ctx.fill();
    }
    drawText(ctx, active ? 'IN HAND' : '', r.x + r.w / 2, r.y + 90, 12, '#e8590c', 'center');
  }
  // The watering can in hand, drawn large beside the tools.
  drawWateringCan(ctx, 306, 566, 1.15, '#4dabf7');
  drawText(ctx, 'CAN IN HAND', 300, 640, 12, '#ffffff', 'left');
  drawText(ctx, `Tank ${state.water}/${state.waterMax}`, 300, 536, 12, '#e7f5ff', 'left', false);

  drawText(ctx, 'SEED INVENTORY (keys 1-6):', 430, 536, 13, '#94d82d');
  CROPS.forEach((crop, i) => {
    const r = seedCardRect(i);
    const selected = state.selectedCrop === crop.id && state.tool === 'seed';
    ctx.fillStyle = selected ? '#fff9db' : '#f1f3f5';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(r.x + 42, r.y + 24, 14, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, crop.name, r.x + 42, r.y + 54, 11, '#212529', 'center');
    drawText(ctx, `x${state.seeds[crop.id]} seeds`, r.x + 42, r.y + 70, 12, '#495057', 'center', false);
    drawText(ctx, `${crop.cost}c / ${crop.days}d`, r.x + 42, r.y + 84, 11, '#495057', 'center', false);
    drawText(ctx, `* ${crop.season}`, r.x + 42, r.y + 96, 11, '#e8590c', 'center', false);
  });

  drawText(ctx, `HARVEST INVENTORY — picked ${harvestCount(state)}:`, 996, 536, 13, '#ffa8a8');
  CROPS.forEach((crop, i) => {
    const x = 996 + (i % 3) * 90;
    const y = 546 + Math.floor(i / 3) * 48;
    ctx.fillStyle = '#f1f3f5';
    roundRect(ctx, x, y, 84, 40, 8);
    ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(x + 16, y + 20, 9, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, `${crop.short} x${state.harvest[crop.id]}`, x + 30, y + 25, 12, '#212529');
  });

  // Footer message + controls.
  drawText(ctx, state.message, 16, 694, 15, '#fff9db', 'left', false);
  drawText(ctx, 'Click plots • N end day • R refill / restart • M sound', 1264, 694, 13, '#dee2e6', 'right', false);

  if (state.summary) drawSummaryOverlay(ctx, state, width, height);
}

function drawSummaryOverlay(ctx, state, width, height) {
  ctx.fillStyle = 'rgba(20,24,20,0.82)';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff9db';
  roundRect(ctx, 340, 130, 600, 430, 16);
  ctx.fill();
  ctx.strokeStyle = '#e8590c';
  ctx.lineWidth = 4;
  ctx.stroke();
  drawText(ctx, 'SEASON SUMMARY', 640, 186, 28, '#e8590c', 'center');
  drawText(ctx, 'All 4 seasons are done!', 640, 220, 17, '#495057', 'center', false);
  const s = state.summary;
  drawText(ctx, `FINAL SCORE: ${s.finalScore}`, 640, 272, 30, '#212529', 'center');
  drawText(ctx, `Coins left: ${s.coins}   •   Harvest picked: ${s.harvestTotal}`, 640, 314, 17, '#495057', 'center', false);
  drawText(ctx, `Harvest value: ${s.harvestValue} coins`, 640, 344, 17, '#495057', 'center', false);
  drawText(ctx, `Season fairs earned: ${s.rewards.join(', ') || 'none'}`, 640, 374, 17, '#495057', 'center', false);
  drawText(ctx, '6 crops  •  4 seasons  •  20 days  •  pests & weather', 640, 404, 15, '#495057', 'center', false);
  ctx.fillStyle = '#2f9e44';
  roundRect(ctx, 490, 430, 300, 52, 10);
  ctx.fill();
  drawText(ctx, 'PLAY AGAIN (R)', 640, 464, 20, '#ffffff', 'center');
  drawText(ctx, 'Thanks for tending Starpetal Garden.', 640, 522, 14, '#868e96', 'center', false);
}

export function seasonNameForCrop(crop) {
  return crop.season;
}

export function valueLabel(crop, seasonName) {
  return cropValueInSeason(crop, seasonName);
}
