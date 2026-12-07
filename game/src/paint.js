// paint.js - every brush stroke of the lamp room: the storm window, the sea,
// the great brass lamp, the chest, the drum, Tomas waiting by the door and
// Mara herself. All shapes are drawn from the config palette and the seeded
// fields, so the painting is the same on every visit.

import { BEAM_SWEEP_FRAMES, FLOOR_Y, PALETTE } from "./config.js";

export function paintRoom(ctx, view) {
  paintWallAndFloor(ctx, view);
  paintStormWindow(ctx, view);
  paintLamp(ctx, view);
  paintChest(ctx, view);
  paintOilDrum(ctx, view);
  paintTomas(ctx, view);
  paintMara(ctx, view);
  paintHotspotMarkers(ctx, view);
  if (view.state.flags.lampLit) {
    paintBeam(ctx, view);
  }
}

function paintWallAndFloor(ctx, view) {
  const { width, height } = view;
  ctx.fillStyle = "#5b4a3a";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#6b5844";
  for (let x = 0; x < width; x += 64) {
    ctx.fillRect(x, 0, 2, FLOOR_Y);
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, FLOOR_Y, width, height - FLOOR_Y);
  ctx.fillStyle = PALETTE.woodLight;
  for (let y = FLOOR_Y + 14; y < height; y += 26) {
    ctx.fillRect(0, y, width, 3);
  }
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, FLOOR_Y, width, 6);
}

function paintStormWindow(ctx, view) {
  const x = 60, y = 70, w = 250, h = 210;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#ffffff";
  for (const star of view.stars) {
    if (star.x < w && star.y < 110) {
      ctx.globalAlpha = 0.35 + 0.3 * ((view.frame + star.twinkle) % 40) / 40;
      ctx.fillRect(x + star.x * 0.24, y + star.y * 0.5, star.r, star.r);
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(x, y + 118, w, h - 118);
  ctx.strokeStyle = PALETTE.seaFoam;
  ctx.lineWidth = 2;
  for (const fleck of view.foam) {
    const fy = y + 132 + ((view.frame + fleck.phase) % 54);
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(x + (fleck.x % w), fy);
    ctx.lineTo(x + ((fleck.x + fleck.w) % w), fy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(160,200,220,0.8)";
  ctx.lineWidth = 2;
  for (const wave of view.waves) {
    const wx = x + ((wave.x + view.frame * wave.drift) % w);
    ctx.beginPath();
    ctx.moveTo(wx, y + wave.y);
    ctx.quadraticCurveTo(wx + wave.w / 2, y + wave.y - 5, wx + wave.w, y + wave.y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(207,230,239,0.55)";
  ctx.lineWidth = 1;
  for (const drop of view.rain) {
    const rx = x + (drop.x % w);
    const ry = y + ((drop.y + view.frame * drop.speed) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + drop.len);
    ctx.stroke();
  }
  ctx.fillStyle = "#241a12";
  ctx.beginPath();
  ctx.moveTo(x + 168, y + h);
  ctx.lineTo(x + 206, y + 128);
  ctx.lineTo(x + 232, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y - 8, w + 16, 10);
  ctx.fillRect(x - 8, y + h - 2, w + 16, 10);
  ctx.fillRect(x - 8, y - 8, 10, h + 16);
  ctx.fillRect(x + w - 2, y - 8, 10, h + 16);
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
}

function paintLamp(ctx, view) {
  const cx = 693;
  ctx.fillStyle = PALETTE.towerStone;
  ctx.fillRect(600, 250, 186, 14);
  ctx.fillStyle = PALETTE.towerShade;
  ctx.fillRect(600, 264, 186, 188);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 34, 196, 68, 58);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 44, 188, 88, 12);
  ctx.fillRect(cx - 44, 250, 88, 10);
  const lit = view.state.flags.lampLit;
  ctx.fillStyle = lit ? PALETTE.lampCore : "#9db4bd";
  ctx.fillRect(cx - 30, 202, 60, 44);
  if (lit) {
    const glow = ctx.createRadialGradient(cx, 224, 6, cx, 224, 120);
    glow.addColorStop(0, "rgba(255,217,122,0.85)");
    glow.addColorStop(1, "rgba(255,217,122,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 130, 94, 260, 260);
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.fillRect(cx - 12, 210, 24, 28);
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 6, 168, 12, 22);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 30, 168);
  ctx.lineTo(cx + 30, 168);
  ctx.lineTo(cx, 138);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2e2018";
  ctx.fillRect(640, 300, 106, 66);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(648, 308, 90, 50);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillText("KEEPER'S", 656, 326);
  ctx.fillText("LOG", 656, 342);
}

function paintBeam(ctx, view) {
  const sweep = (view.frame % BEAM_SWEEP_FRAMES) / BEAM_SWEEP_FRAMES;
  const angle = -0.5 + sweep * 0.35;
  ctx.save();
  ctx.translate(693, 224);
  ctx.rotate(angle);
  const grad = ctx.createLinearGradient(0, 0, 300, 0);
  grad.addColorStop(0, "rgba(255,230,150,0.5)");
  grad.addColorStop(1, "rgba(255,230,150,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(300, -52);
  ctx.lineTo(300, 52);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintChest(ctx, view) {
  const x = 96, y = 330;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x, y + 26, 170, 82);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x, y + 26, 170, 12);
  ctx.fillRect(x, y + 62, 170, 8);
  ctx.fillStyle = view.state.flags.chestOpened ? "#2e2018" : PALETTE.woodLight;
  if (view.state.flags.chestOpened) {
    ctx.fillRect(x + 6, y - 16, 158, 40);
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(x + 52, y + 2, 66, 18);
  } else {
    ctx.fillRect(x - 4, y, 178, 30);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 76, y + 40, 18, 24);
  ctx.fillStyle = "#241a12";
  ctx.fillRect(x + 82, y + 47, 6, 8);
}

function paintOilDrum(ctx, view) {
  const x = 806, y = 330;
  ctx.fillStyle = "#3f4a52";
  ctx.fillRect(x, y + 8, 96, 110);
  ctx.fillStyle = "#55636d";
  ctx.fillRect(x, y + 34, 96, 10);
  ctx.fillRect(x, y + 76, 96, 10);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 34, y, 28, 12);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x + 18, y + 50, 60, 20);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 10px Georgia, serif";
  ctx.fillText("LAMP OIL", x + 24, y + 64);
}

function paintFigure(ctx, x, groundY, coat, shade, skin, hair, scarf) {
  ctx.fillStyle = shade;
  ctx.fillRect(x - 16, groundY - 62, 13, 62);
  ctx.fillRect(x + 4, groundY - 62, 13, 62);
  ctx.fillStyle = coat;
  ctx.fillRect(x - 24, groundY - 128, 48, 74);
  ctx.fillStyle = shade;
  ctx.fillRect(x - 24, groundY - 70, 48, 10);
  ctx.fillStyle = skin;
  ctx.fillRect(x - 30, groundY - 122, 10, 46);
  ctx.fillRect(x + 21, groundY - 122, 10, 46);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x, groundY - 146, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(x, groundY - 154, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 17, groundY - 156, 34, 7);
  if (scarf) {
    ctx.fillStyle = scarf;
    ctx.fillRect(x - 15, groundY - 132, 30, 8);
  }
}

function paintTomas(ctx, view) {
  paintFigure(ctx, 376, FLOOR_Y + 0, PALETTE.npcCoat, PALETTE.npcShade, PALETTE.skinTone, "#191410", "#d9a441");
  ctx.fillStyle = "#191410";
  ctx.fillRect(350, 288, 52, 8);
  ctx.fillRect(362, 276, 28, 12);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(404, 356, 26, 34);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "9px Georgia, serif";
  ctx.fillText("ANA", 409, 370);
}

function paintMara(ctx, view) {
  const x = view.state.maraX;
  const bob = view.walking ? ((view.frame >> 2) % 2) * 2 : 0;
  paintFigure(ctx, x, FLOOR_Y - bob, PALETTE.coatRed, PALETTE.coatShade, PALETTE.skinTone, PALETTE.hairDark, null);
  ctx.fillStyle = PALETTE.hairDark;
  ctx.fillRect(x + (view.state.facing > 0 ? 8 : -22), FLOOR_Y - 150 - bob, 14, 34);
}

function paintHotspotMarkers(ctx, view) {
  ctx.font = "bold 12px Georgia, serif";
  for (const spot of view.hotspots) {
    const active = view.hover && view.hover.id === spot.id;
    const cx = spot.x + spot.w / 2;
    const cy = spot.y - 10;
    ctx.fillStyle = active ? PALETTE.lampCore : "rgba(20,14,8,0.72)";
    const labelW = ctx.measureText(spot.label).width + 18;
    ctx.fillRect(cx - labelW / 2, cy - 14, labelW, 20);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - labelW / 2, cy - 14, labelW, 20);
    ctx.fillStyle = active ? "#241a12" : PALETTE.lampGlow;
    ctx.textAlign = "center";
    ctx.fillText(spot.label, cx, cy + 1);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, spot.y + spot.h + 8 > 530 ? spot.y + 6 : spot.y + spot.h - 6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = "left";
}
