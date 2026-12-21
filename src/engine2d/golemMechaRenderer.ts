import { ActorAnimState } from '../types/game';

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 2.5
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Crisp beveled mecha armor block with top highlight, deep shadow, and dark voxel outline */
function drawMechaBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = '#CBD5E1',
  hi = '#F8FAFC',
  shade = '#64748B',
  radius = 2.5,
  lineWidth = 2
) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y, w, h, radius);
  ctx.fill();

  if (shade) {
    ctx.fillStyle = shade;
    const sh = Math.max(2.5, h * 0.24);
    ctx.fillRect(x + 1.2, y + h - sh, Math.max(2, w - 2.4), sh - 1);
  }
  if (hi) {
    ctx.fillStyle = hi;
    const hh = Math.max(2, Math.min(4.5, h * 0.22));
    ctx.fillRect(x + 1.2, y + 1.2, Math.max(2, w - 2.4), hh);
  }
  ctx.stroke();
}

/** Industrial caution stripe bar (yellow/slate) on heavy mecha armor */
function drawHazardTrim(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#0F172A';
  for (let sx = x + 1; sx < x + w - 2; sx += 5) {
    ctx.fillRect(sx, y, 2.2, h);
  }
}

/** Small glowing cyan thruster exhaust cone */
function drawThrusterFlame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  width: number,
  alpha = 0.9
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.moveTo(x, y - width * 0.5);
  ctx.lineTo(x - len, y);
  ctx.lineTo(x, y + width * 0.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7DD3FC';
  ctx.beginPath();
  ctx.moveTo(x, y - width * 0.3);
  ctx.lineTo(x - len * 0.72, y);
  ctx.lineTo(x, y + width * 0.3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - Math.max(3, len * 0.28), y - width * 0.16, Math.max(3, len * 0.28), width * 0.32);
  ctx.restore();
}

/**
 * 5★ Golem Mecha — Heavy Voxel Robot Mecha
 * Height = 5 blocks (clearly larger than 4-block Iron Golems, smaller than 6-block/10-block titans).
 */
export function drawChibiGolemMecha(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean,
  deathProgress = 0
) {
  ctx.save();

  let bodyBob = Math.sin(time * 3.1) * 1.3;
  let bodyTilt = 0.02;
  let legL = 0;
  let legR = 0;
  let armBackRot = 0.08 + Math.sin(time * 2.5) * 0.04;
  let armFrontRot = 0.06 - Math.sin(time * 2.5) * 0.04;
  let headPitch = 0;
  let fallAngle = 0;
  let fallY = 0;
  let thrustLen = 7 + Math.sin(time * 18) * 2.5;
  let corePulse = 0.72 + Math.sin(time * 5.2) * 0.22;

  if (state === 'WALK') {
    const stride = Math.sin(time * 8.2);
    legL = stride * 0.36;
    legR = -stride * 0.36;
    armBackRot = -stride * 0.35 + 0.06;
    armFrontRot = stride * 0.32 + 0.04;
    bodyBob = -Math.abs(Math.cos(time * 8.2)) * 2.8;
    bodyTilt = 0.06 + stride * 0.035;
    thrustLen = 14 + Math.sin(time * 28) * 4;
    corePulse = 0.85 + Math.sin(time * 9) * 0.15;
  } else if (state === 'WINDUP' || state === 'STRIKE') {
    corePulse = 1.0;
    if (attackProgress < 0.42) {
      const t = attackProgress / 0.42;
      const e = t * t * (3 - 2 * t);
      armBackRot = 0.08 - 2.35 * e;
      armFrontRot = 0.06 - 2.55 * e;
      bodyTilt = -0.18 * e;
      bodyBob = -4.2 * e;
      headPitch = -0.06 * e;
      thrustLen = 18 + e * 10;
    } else if (attackProgress < 0.66) {
      const t = (attackProgress - 0.42) / 0.24;
      const e = Math.min(1, t * 1.2);
      armBackRot = -2.27 + 3.1 * e;
      armFrontRot = -2.49 + 3.35 * e;
      bodyTilt = -0.18 + 0.42 * e;
      bodyBob = -4.2 + 8.4 * e;
      headPitch = 0.12 * e;
      thrustLen = 24 - e * 6;
    } else {
      const t = (attackProgress - 0.66) / 0.34;
      const r = 1 - t;
      armBackRot = 0.08 + 0.75 * r;
      armFrontRot = 0.06 + 0.8 * r;
      bodyTilt = 0.02 + 0.22 * r;
      bodyBob = 4.2 * r;
      headPitch = 0.12 * r;
      thrustLen = 10 + r * 6;
    }
  } else if (state === 'DYING') {
    const d = Math.max(0, Math.min(1, deathProgress));
    fallAngle = -1.36 * Math.pow(d, 1.28);
    fallY = 20 * Math.pow(d, 1.38);
    armFrontRot = 0.45 + d * 0.7;
    armBackRot = -0.35 - d * 0.45;
    thrustLen = Math.max(0, 6 * (1 - d * 1.4));
    corePulse = Math.max(0, 0.6 * (1 - d));
  }

  ctx.translate(0, fallY);
  ctx.rotate(fallAngle);

  // ===== 1. BACK ARM (heavy hydraulic gunmetal-white gauntlet) =====
  ctx.save();
  ctx.translate(18, -56 + bodyBob);
  ctx.rotate(armBackRot);
  // Shoulder pod
  drawMechaBox(ctx, -7, -6, 15, 16, '#334155', '#64748B', '#1E293B', 2.5, 2);
  drawMechaBox(ctx, -4, -12, 9, 7, '#F59E0B', '#FDE047', '#B45309', 1.5, 1.6);
  // Hydraulic elbow cylinder
  drawMechaBox(ctx, -3.5, 9, 8, 9, '#475569', '#94A3B8', '#1E293B', 1.5, 1.6);
  // Armored forearm
  drawMechaBox(ctx, -6.5, 16, 14, 26, '#94A3B8', '#CBD5E1', '#475569', 2.2, 2);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(-4, 21, 9, 3);
  // Heavy steel fist
  drawMechaBox(ctx, -7, 39, 15, 10, '#334155', '#64748B', '#0F172A', 2, 2);
  ctx.restore();

  // ===== 2. BACK LEG (hydraulic thruster boot) =====
  ctx.save();
  ctx.translate(8.5, -26);
  ctx.rotate(legR);
  // Thigh
  drawMechaBox(ctx, -7, -1, 14, 13, '#475569', '#94A3B8', '#1E293B', 2, 1.9);
  // Knee plate
  drawMechaBox(ctx, -5, 9, 12, 7, '#F59E0B', '#FDE047', '#B45309', 1.5, 1.6);
  // Shin armor
  drawMechaBox(ctx, -7.5, 13, 15, 11, '#CBD5E1', '#F8FAFC', '#64748B', 2, 1.9);
  // Wide mecha foot
  drawMechaBox(ctx, -8, 21, 18, 6.5, '#1E293B', '#475569', '#0F172A', 2, 1.9);
  ctx.restore();

  // ===== 3. FRONT LEG (armored ceramic-white shin & bolted mecha boot) =====
  ctx.save();
  ctx.translate(-9, -26);
  ctx.rotate(legL);
  // Thigh
  drawMechaBox(ctx, -7.5, -1, 15, 13, '#64748B', '#CBD5E1', '#334155', 2, 2);
  // Hydraulic shin piston
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(-5.5, 10, 3, 10);
  // Shin armor
  drawMechaBox(ctx, -8, 13, 16, 11, '#E2E8F0', '#FFFFFF', '#94A3B8', 2.2, 2);
  // Knee caution guard
  drawMechaBox(ctx, -4.5, 8.5, 13, 7, '#F59E0B', '#FDE047', '#B45309', 1.8, 1.7);
  drawHazardTrim(ctx, -3, 10.5, 10, 3);
  // Wide bolted mecha foot
  drawMechaBox(ctx, -8.5, 21, 19.5, 6.5, '#334155', '#64748B', '#0F172A', 2, 2);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(6, 23, 3.5, 2.5);
  ctx.restore();

  // ===== 4. PELVIS / TORSO =====
  ctx.save();
  ctx.translate(0, -26 + bodyBob);
  ctx.rotate(bodyTilt);

  // Back-mounted twin booster jetpack + cyan plasma flame!
  drawMechaBox(ctx, -28, -42, 13, 28, '#1E293B', '#475569', '#0F172A', 2.5, 2);
  drawMechaBox(ctx, -31, -38, 6, 8, '#334155', '#64748B', '#0F172A', 1.5, 1.5);
  drawMechaBox(ctx, -31, -26, 6, 8, '#334155', '#64748B', '#0F172A', 1.5, 1.5);
  if (thrustLen > 0.5) {
    drawThrusterFlame(ctx, -31, -34, thrustLen, 7, 0.92);
    drawThrusterFlame(ctx, -31, -22, thrustLen * 0.9, 6.5, 0.85);
  }

  // Pelvis / waist hydraulic assembly
  drawMechaBox(ctx, -14, -9, 28, 11, '#334155', '#64748B', '#0F172A', 2, 2);
  drawHazardTrim(ctx, -11, -5, 22, 3.5);

  // Main broad Mecha Chest chassis (dark slate core + crisp white ceramic plating)
  drawMechaBox(ctx, -22, -44, 44, 37, '#1E293B', '#475569', '#0F172A', 3.5, 2.3);
  // Front white armor breastplates
  drawMechaBox(ctx, -20, -42, 18, 22, '#E2E8F0', '#FFFFFF', '#94A3B8', 2.2, 1.8);
  drawMechaBox(ctx, 2, -42, 18, 22, '#E2E8F0', '#FFFFFF', '#94A3B8', 2.2, 1.8);
  // Lower abdominal steel vents
  drawMechaBox(ctx, -15, -18, 30, 9, '#475569', '#94A3B8', '#1E293B', 1.8, 1.7);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-11, -15.5, 22, 1.8);
  ctx.fillRect(-11, -12.5, 22, 1.8);

  // Amber chest flank accents
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(-21, -27, 4, 9);
  ctx.fillRect(17, -27, 4, 9);

  // Glowing Cyan Arc-Reactor Plasma Core!
  ctx.save();
  ctx.fillStyle = `rgba(56, 189, 248, ${0.32 * corePulse})`;
  ctx.beginPath();
  ctx.arc(0, -30, 12.5, 0, Math.PI * 2);
  ctx.fill();
  drawMechaBox(ctx, -7.5, -37.5, 15, 15, '#0F172A', '#334155', '#020617', 4, 2);
  ctx.fillStyle = corePulse > 0.1 ? '#0284C7' : '#334155';
  rr(ctx, -5, -35, 10, 10, 3);
  ctx.fill();
  ctx.fillStyle = corePulse > 0.1 ? '#7DD3FC' : '#475569';
  rr(ctx, -3.2, -33.2, 6.4, 6.4, 2);
  ctx.fill();
  if (corePulse > 0.4) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-1.8, -31.8, 3.6, 3.6);
  }
  ctx.restore();

  // Twin tall Mecha dorsal fins behind shoulders
  drawMechaBox(ctx, -20, -56, 7, 13, '#F59E0B', '#FDE047', '#B45309', 1.8, 1.8);
  drawMechaBox(ctx, 13, -55, 7, 12, '#475569', '#94A3B8', '#1E293B', 1.8, 1.8);

  // ===== 5. HEAD (sleek boxy Mecha helmet + glowing T-visor + comms antenna) =====
  ctx.save();
  ctx.translate(3, -44);
  ctx.rotate(headPitch);
  // Hydraulic neck collar
  drawMechaBox(ctx, -8, -5, 16, 7, '#334155', '#64748B', '#0F172A', 1.5, 1.7);
  // Main helmet block
  drawMechaBox(ctx, -12, -26, 24, 23, '#E2E8F0', '#FFFFFF', '#94A3B8', 3, 2.1);
  // Helmet crest & antenna
  drawMechaBox(ctx, -4, -30, 10, 5, '#F59E0B', '#FDE047', '#B45309', 1.2, 1.6);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-9, -39, 2.4, 14);
  ctx.fillStyle = corePulse > 0.2 ? '#38BDF8' : '#475569';
  ctx.fillRect(-10, -41.5, 4.4, 3.5);
  // Side ear sensor pod
  drawMechaBox(ctx, -14.5, -19, 4.5, 10, '#334155', '#64748B', '#0F172A', 1.2, 1.5);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(-13.5, -16, 2.5, 4);

  // Glowing Mecha Visor Slot
  ctx.fillStyle = '#0F172A';
  rr(ctx, -6, -18.5, 17, 7.5, 2);
  ctx.fill();
  if (!blink) {
    const visorMain = angry ? '#FFFFFF' : '#38BDF8';
    const visorGlow = angry ? '#7DD3FC' : '#0EA5E9';
    ctx.fillStyle = visorGlow;
    ctx.fillRect(-4.5, -16.8, 14, 4.2);
    ctx.fillStyle = visorMain;
    ctx.fillRect(-3.5, -15.8, 12, 2.4);
    // Crisp T-visor notch
    ctx.fillStyle = angry ? '#FEF08A' : '#E0F2FE';
    ctx.fillRect(1.5, -13.5, 3, 2.5);
  } else {
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(-4.5, -15.2, 14, 1.6);
  }

  // Chin vent faceplate
  drawMechaBox(ctx, -5, -9.5, 14, 5.5, '#64748B', '#94A3B8', '#334155', 1.2, 1.4);
  ctx.restore(); // end head

  ctx.restore(); // end torso/pelvis

  // ===== 6. FRONT ARM (massive armored Pile-Bunker Plasma Gauntlet!) =====
  ctx.save();
  ctx.translate(-19, -56 + bodyBob);
  ctx.rotate(armFrontRot);
  // Broad heavy Mecha shoulder pauldron
  drawMechaBox(ctx, -11, -7, 22, 19, '#E2E8F0', '#FFFFFF', '#94A3B8', 3, 2.2);
  drawHazardTrim(ctx, -9, 6, 18, 3.8);
  // Glowing shoulder strip
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(-8, -3, 16, 3.2);

  // Dark hydraulic upper joint
  drawMechaBox(ctx, -5.5, 11, 11, 10, '#334155', '#64748B', '#0F172A', 1.8, 1.8);

  // Giant armored forearm shield-gauntlet
  drawMechaBox(ctx, -9, 18, 18.5, 29, '#CBD5E1', '#F8FAFC', '#64748B', 2.8, 2.2);
  // Plasma power rail along forearm
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-2, 22, 5.5, 20);
  ctx.fillStyle = corePulse > 0.15 ? '#0EA5E9' : '#475569';
  ctx.fillRect(-0.8, 23.5, 3.2, 17);
  ctx.fillStyle = corePulse > 0.4 ? '#E0F2FE' : '#64748B';
  ctx.fillRect(0.2, 25, 1.3, 14);

  // Side piston knuckle guard
  drawMechaBox(ctx, 6.5, 23, 5, 18, '#F59E0B', '#FDE047', '#B45309', 1.4, 1.6);

  // Heavy reinforced Impact Fist
  drawMechaBox(ctx, -9.8, 43, 20, 12.5, '#334155', '#64748B', '#0F172A', 2.5, 2.2);
  ctx.fillStyle = corePulse > 0.15 ? '#38BDF8' : '#475569';
  ctx.fillRect(-6, 48, 3.5, 4);
  ctx.fillRect(-0.5, 48, 3.5, 4);
  ctx.fillRect(5, 48, 3.5, 4);
  ctx.restore();

  ctx.restore();
}
