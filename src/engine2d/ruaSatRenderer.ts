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

/** Crisp blocky voxel box with top highlight, bottom shade & dark outline */
function drawBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  hi?: string,
  shade?: string,
  r = 2.5,
  lw = 1.9
) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lw;
  rr(ctx, x, y, w, h, r);
  ctx.fill();

  if (shade) {
    ctx.fillStyle = shade;
    const sh = Math.max(2, h * 0.25);
    ctx.fillRect(x + 1.2, y + h - sh, Math.max(2, w - 2.4), sh - 0.8);
  }
  if (hi) {
    ctx.fillStyle = hi;
    const hh = Math.max(1.8, Math.min(4.5, h * 0.24));
    ctx.fillRect(x + 1.2, y + 1.2, Math.max(2, w - 2.4), hh);
  }
  ctx.stroke();
}

/**
 * 2★ Rùa Sắt — Iron-Shell Attack Turtle ("Rùa mai sắt")
 * - Gleaming forged iron carapace dome with rivets, panel seams & diagonal metallic sheen
 * - Cute Minecraft turtle head wearing a forged iron battle headband + hinged chomp jaw BITE
 * - Sturdy green flippers fitted with steel cuff guards
 * - Cute upside-down iron-shell defeat pose
 */
export function drawChibiRuaSat(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean,
  deathProgress = 0
) {
  const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
  const easeInCubic = (x: number) => x * x * x;
  const easeInOutCubic = (x: number) =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  const isDying = state === 'DYING';
  const isWalking = !isDying && state === 'WALK';
  const isAtk = !isDying && (state === 'WINDUP' || state === 'STRIKE');

  // Snappy 3-phase metallic-aqua BITE attack over 1s cycle
  let lungeX = 0;
  let hopY = 0;
  let neckExt = 0;
  let headTilt = 0;
  let jawOpen = 0;
  let chompProg = -1;
  let bodyTiltAtk = 0;

  if (isAtk) {
    if (attackProgress < 0.32) {
      const e = easeOutCubic(attackProgress / 0.32);
      lungeX = -5 * e;
      hopY = -1.8 * e;
      neckExt = -1.8 * e;
      headTilt = -0.26 * e;
      jawOpen = e;
      bodyTiltAtk = -0.1 * e;
    } else if (attackProgress < 0.56) {
      const t = (attackProgress - 0.32) / 0.24;
      const snap = easeInCubic(Math.min(1, t * 1.65));
      lungeX = -5 + 16.5 * Math.sin(t * Math.PI * 0.68);
      hopY = -1.8 + 1.3 * t;
      neckExt = -1.8 + 9 * Math.sin(t * Math.PI * 0.72);
      headTilt = -0.26 + 0.44 * snap;
      jawOpen = Math.max(0, 1 - snap * 1.15);
      bodyTiltAtk = -0.1 + 0.2 * snap;
      chompProg = t;
    } else {
      const e = easeInOutCubic((attackProgress - 0.56) / 0.44);
      lungeX = 9.5 * (1 - e);
      neckExt = 5.5 * (1 - e);
      headTilt = 0.18 * (1 - e);
      bodyTiltAtk = 0.1 * (1 - e);
    }
  }

  // Gentle waddle locomotion
  const walkFreq = 10.2;
  const walkWave = isWalking ? Math.sin(time * walkFreq) : 0;
  const walkBob = isWalking ? Math.abs(walkWave) * -2.2 : 0;
  const idleBob = !isDying && !isWalking && !isAtk ? Math.sin(time * 3.2) * 0.9 : 0;
  const bodyTilt = isWalking ? walkWave * 0.05 : bodyTiltAtk;

  // Defeat pose: flips smoothly upside down onto its domed iron shell!
  const dp = isDying ? Math.max(0, Math.min(1, deathProgress)) : 0;
  const flipRot = isDying ? -Math.PI * easeOutCubic(Math.min(1, dp * 1.8)) : 0;
  const flipY = isDying ? -11 * Math.sin(Math.min(1, dp * 1.8) * Math.PI * 0.5) : 0;

  ctx.save();
  ctx.translate(lungeX, walkBob + idleBob + hopY + flipY);
  ctx.rotate(isDying ? flipRot : bodyTilt);

  // Tiny tail
  ctx.save();
  ctx.translate(-17.5, -7);
  drawBox(ctx, -4, -2, 6, 4.5, '#3E963B', '#67CA5B', '#255F24', 1.2, 1.5);
  ctx.restore();

  // Back Flippers with iron cuff bands
  ctx.save();
  ctx.translate(-11.5, -5);
  ctx.rotate((isWalking ? -walkWave * 0.35 : 0) + (isDying ? Math.sin(time * 9) * 0.25 : 0));
  drawBox(ctx, -6, 0, 10.5, 6.5, '#327830', '#4FA848', '#1F4F1E', 2, 1.6);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(-5, 0.8, 8.5, 2.2);
  ctx.restore();

  ctx.save();
  ctx.translate(10.5, -5);
  ctx.rotate((isWalking ? walkWave * 0.35 : 0) + (isDying ? -Math.sin(time * 9) * 0.25 : 0));
  drawBox(ctx, -4, 0, 11.5, 6.5, '#327830', '#4FA848', '#1F4F1E', 2, 1.6);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(-3, 0.8, 9.5, 2.2);
  ctx.restore();

  // ===== ICONIC FORGED IRON CARAPACE SHELL =====
  drawBox(ctx, -18, -10.5, 36, 7.5, '#CBD5E1', '#F1F5F9', '#64748B', 2.5, 1.9);
  ctx.fillStyle = '#475569';
  ctx.fillRect(-6, -8.5, 1.8, 4.5);
  ctx.fillRect(5, -8.5, 1.8, 4.5);

  drawBox(ctx, -19, -23, 38, 14.5, '#94A3B8', '#E2E8F0', '#475569', 4.5, 2.2);
  drawBox(ctx, -13.5, -27.5, 27, 7.5, '#CBD5E1', '#F8FAFC', '#64748B', 3, 1.9);

  ctx.fillStyle = '#334155';
  ctx.fillRect(-7, -26.5, 1.6, 15.5);
  ctx.fillRect(6, -26.5, 1.6, 15.5);
  ctx.fillRect(-16.5, -18.5, 33, 1.5);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-18, -22, 36, 12.5, 4);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.moveTo(-10, -24);
  ctx.lineTo(-3, -24);
  ctx.lineTo(-10, -8);
  ctx.lineTo(-16, -8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, -24);
  ctx.lineTo(6, -24);
  ctx.lineTo(-1, -8);
  ctx.lineTo(-4.5, -8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#F8FAFC';
  for (const rx of [-14, -10.5, -3.5, 2.5, 9.5, 13.5]) {
    ctx.fillRect(rx, -13.2, 2.2, 2.2);
  }
  ctx.fillStyle = '#1E293B';
  for (const rx of [-13.6, -10.1, -3.1, 2.9, 9.9, 13.9]) {
    ctx.fillRect(rx, -12.8, 1.4, 1.4);
  }
  ctx.fillStyle = '#0EA5E9';
  ctx.beginPath();
  ctx.moveTo(0, -25.5);
  ctx.lineTo(3.2, -22.5);
  ctx.lineTo(0, -19.5);
  ctx.lineTo(-3.2, -22.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(-1, -23.8, 1.6, 1.6);

  ctx.fillStyle = '#334155';
  ctx.fillRect(-17.5, -11.2, 35, 2);

  // Front Flippers with steel wrist guards
  ctx.save();
  ctx.translate(-10.5, -4.5);
  ctx.rotate((isWalking ? walkWave * 0.45 : -0.04) + (isDying ? Math.sin(time * 10 + 1) * 0.3 : 0));
  drawBox(ctx, -5, -1, 11.5, 7, '#45A945', '#74DC6C', '#296828', 2.2, 1.8);
  drawBox(ctx, -4.5, -1.2, 10.5, 3, '#CBD5E1', '#FFFFFF', '#64748B', 1.2, 1.3);
  ctx.restore();

  ctx.save();
  ctx.translate(11.5, -4.5);
  ctx.rotate((isWalking ? -walkWave * 0.45 : 0.08) + (isDying ? -Math.sin(time * 10 + 1) * 0.3 : 0));
  drawBox(ctx, -4, -1, 13, 7, '#4CB84B', '#7AE270', '#2E732D', 2.2, 1.8);
  drawBox(ctx, -3, -1.3, 10.5, 3.2, '#CBD5E1', '#FFFFFF', '#64748B', 1.2, 1.3);
  ctx.restore();

  // ===== DETERMINED IRON-HEADBAND TURTLE HEAD WITH HINGED CHOMP JAW =====
  ctx.save();
  ctx.translate(17 + neckExt, -12.5 + (isWalking ? Math.sin(time * walkFreq * 2) * 0.6 : 0));
  ctx.rotate(headTilt);

  drawBox(ctx, -5, -3.5, 7, 7, '#45A045', '#68CD61', '#2B682A', 1.8, 1.5);

  if (jawOpen > 0.05) {
    ctx.fillStyle = '#7F1D1D';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(0.5, -1.5, 12.2, 3.2 + jawOpen * 6.8, 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(6.8, 1.8 + jawOpen * 4.4, 3.6, 1.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower jaw (iron-trimmed mandible!)
  ctx.save();
  ctx.translate(0.5, 1.7);
  ctx.rotate(jawOpen * 0.56);
  drawBox(ctx, -1.5, 0, 14, 4.9, '#CBD5E1', '#F8FAFC', '#64748B', 1.8, 1.6);
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(6.8, -1.6, 2.2, 2.2);
    ctx.fillRect(9.8, -1.6, 2.2, 2.2);
  }
  ctx.restore();

  // Upper head + iron battle headband
  ctx.save();
  ctx.rotate(-jawOpen * 0.2);
  drawBox(ctx, -2, -8, 14.5, 10.5, '#52B94F', '#82E477', '#2E732D', 2.8, 2);
  drawBox(ctx, -2.5, -9, 15.5, 4.2, '#CBD5E1', '#F8FAFC', '#64748B', 1.6, 1.6);
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(6, -7.8, 3.2, 2);

  if (jawOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(7.6, 2, 2.2, 2.6);
    ctx.fillRect(10.4, 2, 2, 2.2);
  }

  if (blink && !angry && !isDying) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(5.5, -2.3, 4.8, 1.8);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(5.2, -4.3, 4.8, 4.5);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(7.1, -4, 2.8, 3.9);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(7.6, -3.5, 1.2, 1.2);
  }

  if (angry && !isDying) {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(4.2, -5.2);
    ctx.lineTo(11, -3.8);
    ctx.stroke();
  }
  ctx.restore();

  // Sharp cyan-steel chomp bite flash
  if (chompProg >= 0 && chompProg <= 1) {
    const a = Math.sin(chompProg * Math.PI);
    ctx.save();
    ctx.translate(15 + chompProg * 4, 0.8);
    ctx.globalAlpha = Math.max(0.15, a);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3.6 * (1 - chompProg * 0.42);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -3.8, 8.2, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 5.4, 8.2, Math.PI + 0.25, Math.PI * 2 - 0.25);
    ctx.stroke();
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 0.8);
    ctx.lineTo(6.2, 0.8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end head
  ctx.restore(); // end body
}
