// render.js — draws Dewdrop Hollow on a 1280x800 canvas: sky and season tints,
// six beds of soil, crops at five growth stages, the watering can in hand,
// the seed stall, the harvest basket and the seasonal calendar.

import { CROPS, CROP_ORDER, SEASONS, SEASON_COLORS, DAYS_PER_SEASON, growthStage, isRipe } from './crops.js';
import { seasonName, yearDay, FESTIVAL_GOAL } from './state.js';

export const W = 1280;
export const H = 800;

// Garden geometry, shared with input.js so clicks land where the art is.
export const GARDEN = { x: 16, y: 112, bedW: 272, bedH: 308, gapX: 24, gapY: 24 };
export const SIDEBAR = { x: 900, y: 112, w: 364 };

export function bedRect(bedIndex) {
  const col = bedIndex % 3;
  const row = Math.floor(bedIndex / 3);
  return {
    x: GARDEN.x + col * (GARDEN.bedW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.bedH + GARDEN.gapY),
    w: GARDEN.bedW,
    h: GARDEN.bedH,
  };
}

export function plotRect(bedIndex, plotIndex) {
  const bed = bedRect(bedIndex);
  const col = plotIndex % 2;
  const row = Math.floor(plotIndex / 2);
  const pad = 14;
  const pw = (bed.w - pad * 2 - 10) / 2;
  const ph = (bed.h - 44 - pad * 2 - 10) / 2;
  return {
    x: bed.x + pad + col * (pw + 10),
    y: bed.y + 44 + pad + row * (ph + 10),
    w: pw,
    h: ph,
  };
}

// Droplet particles that fall when a plot is watered.
const droplets = [];
export function splash(x, y) {
  for (let i = 0; i < 14; i++) {
    droplets.push({
      x: x - 18 + Math.random() * 36,
      y: y - 30 - Math.random() * 20,
      vy: 2 + Math.random() * 2.5,
      life: 1,
    });
  }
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

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn at (cx, baseY) with the given size, stage 0..4.
function drawPlant(ctx, crop, stage, cx, baseY, s, t) {
  const sway = Math.sin(t / 700 + cx) * 1.5;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    // A seed: two tiny leaves poking out of the soil.
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-4 * s, -3 * s, 4 * s, 2 * s, -0.5, 0, Math.PI * 2);
    ctx.ellipse(4 * s, -3 * s, 4 * s, 2 * s, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14 * s);
    ctx.stroke();
    leaf(ctx, 0, -12 * s, 14 * s, -0.7, crop.leaf);
    leaf(ctx, 0, -12 * s, 14 * s, 0.7, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -26 * s);
    ctx.stroke();
    leaf(ctx, 0, -10 * s, 18 * s, -0.9, crop.leaf);
    leaf(ctx, 0, -16 * s, 18 * s, 0.9, crop.leaf);
    leaf(ctx, 0, -22 * s, 15 * s, -0.4, crop.leaf);
    leaf(ctx, 0, -24 * s, 15 * s, 0.4, crop.leaf);
  } else {
    // Budding and ripe share the full plant; ripe adds fruit and sparkle.
    const tall = crop.id === 'sunpetal' ? 1.35 : 1;
    const stemH = 34 * s * tall;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3 * s, -stemH * 0.5, 0, -stemH);
    ctx.stroke();
    leaf(ctx, 0, -12 * s, 20 * s, -0.9, crop.leaf);
    leaf(ctx, 0, -20 * s, 20 * s, 0.9, crop.leaf);
    if (crop.id === 'radish') {
      // The red bulb sits half-buried in the soil.
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, -6 * s, 11 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(-3 * s, -8 * s, 3 * s, 2 * s, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'sunpetal') {
      const px = 0;
      const py = -stemH - 4 * s;
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(px + Math.cos(a) * 10 * s, py + Math.sin(a) * 10 * s, 6 * s, 4 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a5a1d';
      ctx.beginPath();
      ctx.arc(px, py, 7 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'moonberry') {
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-9, -30], [9, -34], [0, -26], [-5, -38], [6, -28]]) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, 5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#d8c8ff';
      ctx.beginPath();
      ctx.arc(-9 * s, -32 * s, 1.8 * s, 0, Math.PI * 2);
      ctx.arc(9 * s, -36 * s, 1.8 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'gourd') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(8 * s, -14 * s, 13 * s, 11 * s, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b86a1d';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(8 * s, -24 * s);
      ctx.quadraticCurveTo(14 * s, -30 * s, 18 * s, -26 * s);
      ctx.stroke();
    } else {
      // frostmint: pale flowers over teal leaves.
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-8, -30], [8, -32], [0, -38]]) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, 4.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (stage === 4) {
      // Ripe sparkle: the plant is ready and it shows.
      ctx.fillStyle = '#fff7ae';
      const tw = 0.6 + 0.4 * Math.sin(t / 240 + cx);
      for (const [dx, dy] of [[-16, -34], [16, -28], [0, -48]]) {
        ctx.globalAlpha = tw;
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, 2.2 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      // Budding: a small closed bud in the fruit colour.
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(0, -stemH - 2 * s, 4.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawWeed(ctx, cx, baseY, s, t) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.strokeStyle = '#6a8a3d';
  ctx.lineWidth = 2 * s;
  for (const a of [-0.5, -0.15, 0.2, 0.55]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.sin(a) * 14 * s, -14 * s, Math.sin(a) * 20 * s, -26 * s);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3d7ab8';
  roundRect(ctx, -22 * s, -14 * s, 34 * s, 22 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#2d5f8f';
  ctx.fillRect(-14 * s, -20 * s, 18 * s, 7 * s);
  ctx.strokeStyle = '#2d5f8f';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(12 * s, -8 * s);
  ctx.lineTo(30 * s, -16 * s);
  ctx.stroke();
  ctx.fillStyle = '#7fb8e8';
  ctx.beginPath();
  ctx.arc(31 * s, -16 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d5f8f';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(-24 * s, -2 * s, 9 * s, Math.PI * 0.4, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
}

export function render(ctx, state, ui, t) {
  const season = seasonName(state);
  const pal = SEASON_COLORS[season];

  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, pal.sky);
  sky.addColorStop(1, '#e8f2df');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Top bar.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#2d4a2d';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌿 Dewdrop Hollow', 16, 32);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#5a5a3d';
  ctx.fillText(`Year ${state.year} · ${season} · Day ${state.day} of ${DAYS_PER_SEASON}`, 300, 33);
  ctx.fillStyle = '#8a6a1d';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${state.coins} coins`, 880, 32);
  ctx.textAlign = 'left';

  // End Day button.
  const btn = { x: 1120, y: 12, w: 144, h: 40 };
  ctx.fillStyle = ui.hoverEndDay ? '#5da24a' : '#4d8a3d';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day', btn.x + btn.w / 2, btn.y + 21);
  ctx.textAlign = 'left';

  // Seasonal calendar strip: 28 cells, four season blocks.
  const calY = 72;
  const cellW = 37;
  const cellH = 30;
  const calX = 16;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = '#4a5a4a';
  ctx.fillText('Season calendar', calX, calY + 15);
  for (let s = 0; s < 4; s++) {
    for (let d = 0; d < 7; d++) {
      const idx = s * 7 + d;
      const x = 150 + idx * (cellW + 3);
      const isToday = idx + 1 === yearDay(state);
      const isPast = idx + 1 < yearDay(state);
      ctx.fillStyle = isToday ? '#e0642f' : isPast ? SEASON_COLORS[SEASONS[s]].leaf : '#fff';
      ctx.globalAlpha = isPast && !isToday ? 0.55 : 1;
      roundRect(ctx, x, calY, cellW, cellH, 6);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = isToday ? '#fff' : '#33402f';
      ctx.font = (isToday ? 'bold ' : '') + '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${SEASONS[s][0]}${d + 1}`, x + cellW / 2, calY + 16);
      ctx.textAlign = 'left';
    }
  }

  // Garden beds.
  state.beds.forEach((bed, bi) => {
    const r = bedRect(bi);
    ctx.fillStyle = '#8a6a45';
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
    ctx.fill();
    ctx.fillStyle = '#a8825a';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.fillStyle = '#5a4028';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`Bed ${bi + 1}`, r.x + 14, r.y + 26);
    bed.plots.forEach((plot, pi) => {
      const pr = plotRect(bi, pi);
      const damp = plot.moisture / 100;
      const soil = 96 + Math.round(40 * (1 - damp));
      ctx.fillStyle = `rgb(${soil + 30}, ${soil - 6}, ${soil - 44})`;
      roundRect(ctx, pr.x, pr.y, pr.w, pr.h, 10);
      ctx.fill();
      // Moisture bar along the plot's bottom edge.
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(pr.x + 8, pr.y + pr.h - 12, pr.w - 16, 5);
      ctx.fillStyle = '#4da6e8';
      ctx.fillRect(pr.x + 8, pr.y + pr.h - 12, (pr.w - 16) * damp, 5);
      if (plot.weed) {
        drawWeed(ctx, pr.x + pr.w / 2, pr.y + pr.h - 14, 1.1, t);
        ctx.fillStyle = '#3d5a1d';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('weed!', pr.x + pr.w / 2, pr.y + 16);
        ctx.textAlign = 'left';
      } else if (plot.crop !== null) {
        const crop = CROPS[plot.crop];
        const stage = growthStage(crop, plot.progress);
        drawPlant(ctx, crop, stage, pr.x + pr.w / 2, pr.y + pr.h - 16, 1.3, t);
        if (isRipe(plot)) {
          ctx.fillStyle = '#2d6a1d';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★ RIPE ★', pr.x + pr.w / 2, pr.y + 16);
          ctx.textAlign = 'left';
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = '12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty soil', pr.x + pr.w / 2, pr.y + pr.h / 2);
        ctx.textAlign = 'left';
      }
      // Hover ring on the plot under the mouse.
      if (ui.hoverBed === bi && ui.hoverPlot === pi) {
        ctx.strokeStyle = state.selectedTool === 'can' ? '#4da6e8' : '#ffd94d';
        ctx.lineWidth = 3;
        roundRect(ctx, pr.x + 2, pr.y + 2, pr.w - 4, pr.h - 4, 8);
        ctx.stroke();
      }
    });
  });

  // Sidebar.
  const sb = SIDEBAR;
  let sy = sb.y;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  roundRect(ctx, sb.x, sy, sb.w, 668, 14);
  ctx.fill();

  // Tools.
  ctx.fillStyle = '#2d4a2d';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🛠 Tools', sb.x + 16, sy + 26);
  const tools = [
    { id: 'can', label: 'Watering Can', key: '1' },
    { id: 'seed', label: 'Seed Pouch', key: '2' },
    { id: 'basket', label: 'Harvest Basket', key: '3' },
    { id: 'shovel', label: 'Shovel', key: '4' },
  ];
  tools.forEach((tool, i) => {
    const y = sy + 40 + i * 40;
    const sel = state.selectedTool === tool.id;
    ctx.fillStyle = sel ? '#dcefd2' : '#f2f2ea';
    roundRect(ctx, sb.x + 12, y, sb.w - 24, 34, 8);
    ctx.fill();
    if (sel) {
      ctx.strokeStyle = '#4d8a3d';
      ctx.lineWidth = 2;
      roundRect(ctx, sb.x + 12, y, sb.w - 24, 34, 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#33402f';
    ctx.font = (sel ? 'bold ' : '') + '15px system-ui, sans-serif';
    ctx.fillText(`${tool.label}  [${tool.key}]`, sb.x + 24, y + 18);
    if (sel) {
      ctx.fillStyle = '#4d8a3d';
      ctx.fillText('◀ in hand', sb.x + sb.w - 92, y + 18);
    }
  });

  // Seed stall.
  sy += 216;
  ctx.fillStyle = '#2d4a2d';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🌱 Seed Stall', sb.x + 16, sy + 4);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = sy + 16 + i * 44;
    const sel = state.selectedSeed === id;
    ctx.fillStyle = sel ? '#fff3d2' : '#fbfaf2';
    roundRect(ctx, sb.x + 12, y, sb.w - 24, 38, 8);
    ctx.fill();
    if (sel) {
      ctx.strokeStyle = '#e0a92f';
      ctx.lineWidth = 2;
      roundRect(ctx, sb.x + 12, y, sb.w - 24, 38, 8);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(sb.x + 30, y + 19, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#33402f';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(crop.name, sb.x + 46, y + 15);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#6a6a55';
    const seasonTag = crop.bestSeason === season ? '★ in season' : `${crop.bestSeason} crop`;
    ctx.fillText(`${crop.daysToGrow}d · ${crop.sellPrice}c · ${seasonTag}`, sb.x + 46, y + 31);
    ctx.fillStyle = '#33402f';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`×${state.seeds[id] ?? 0}`, sb.x + sb.w - 24, y + 22);
    ctx.textAlign = 'left';
  });

  // Harvest basket.
  sy += 16 + CROP_ORDER.length * 44 + 8;
  ctx.fillStyle = '#2d4a2d';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🧺 Harvest Basket', sb.x + 16, sy + 4);
  const got = CROP_ORDER.filter((id) => (state.harvested[id] ?? 0) > 0);
  ctx.font = '14px system-ui, sans-serif';
  if (got.length === 0) {
    ctx.fillStyle = '#6a6a55';
    ctx.fillText('Nothing harvested yet — ripe crops go here.', sb.x + 16, sy + 26);
  } else {
    got.forEach((id, i) => {
      ctx.fillStyle = CROPS[id].fruit;
      ctx.beginPath();
      ctx.arc(sb.x + 26, sy + 22 + i * 20, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#33402f';
      ctx.fillText(`${CROPS[id].name} ×${state.harvested[id]}  (+${state.harvested[id] * CROPS[id].sellPrice}c)`, sb.x + 38, sy + 27 + i * 20);
    });
  }
  const basketBottom = sy + 26 + Math.max(1, got.length) * 20;

  // Festival goal.
  const gy = Math.max(basketBottom + 14, sb.y + 668 - 52);
  ctx.fillStyle = '#f2ead8';
  roundRect(ctx, sb.x + 12, gy, sb.w - 24, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#8a6a1d';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(
    state.festival ? '🎉 Harvest Festival reached!' : `🎯 Festival goal: ${state.earned}/${FESTIVAL_GOAL} coins earned`,
    sb.x + 24,
    gy + 21,
  );

  // Message toast.
  if (state.message) {
    ctx.fillStyle = 'rgba(45,74,45,0.92)';
    const mw = Math.min(760, ctx.measureText(state.message).width + 32);
    roundRect(ctx, (W - mw) / 2, H - 44, mw, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, W / 2, H - 27);
    ctx.textAlign = 'left';
  }

  // Festival banner.
  if (state.festival) {
    ctx.fillStyle = 'rgba(255,215,77,0.95)';
    roundRect(ctx, W / 2 - 260, 150, 520, 64, 14);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 3;
    roundRect(ctx, W / 2 - 260, 150, 520, 64, 14);
    ctx.stroke();
    ctx.fillStyle = '#6a4a00';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎉 Harvest Festival! 🎉', W / 2, 190);
    ctx.textAlign = 'left';
  }

  // Water droplets in flight.
  for (let i = droplets.length - 1; i >= 0; i--) {
    const d = droplets[i];
    d.y += d.vy;
    d.life -= 0.03;
    if (d.life <= 0 || d.y > H) droplets.splice(i, 1);
    else {
      ctx.fillStyle = `rgba(77,166,232,${Math.max(0, d.life)})`;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The watering can in hand, following the mouse.
  if (state.selectedTool === 'can' && ui.mouse) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 10, 1.15);
  }
  // Seed pouch cursor: a small packet.
  if (state.selectedTool === 'seed' && ui.mouse) {
    ctx.fillStyle = '#e8c97a';
    roundRect(ctx, ui.mouse.x - 12, ui.mouse.y - 16, 24, 30, 4);
    ctx.fill();
    ctx.strokeStyle = '#8a6a1d';
    ctx.lineWidth = 1.5;
    roundRect(ctx, ui.mouse.x - 12, ui.mouse.y - 16, 24, 30, 4);
    ctx.stroke();
    ctx.fillStyle = CROPS[state.selectedSeed].fruit;
    ctx.beginPath();
    ctx.arc(ui.mouse.x, ui.mouse.y - 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}
