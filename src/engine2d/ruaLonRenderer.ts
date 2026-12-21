import { ActorAnimState } from '../types/game';

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 2.8
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Crisp blocky Minecraft/chibi voxel box with bevel highlight, shade & dark ink outline */
function drawBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  hi?: string,
  shade?: string,
  r = 2.8,
  lw = 2.1
) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lw;
  rr(ctx, x, y, w, h, r);
  ctx.fill();

  if (shade) {
    ctx.fillStyle = shade;
    const sh = Math.max(2.2, h * 0.26);
    ctx.fillRect(x + 1.4, y + h - sh, Math.max(2, w - 2.8), sh - 0.8);
  }
  if (hi) {
    ctx.fillStyle = hi;
    const hh = Math.max(2, Math.min(5, h * 0.23));
    ctx.fillRect(x + 1.4, y + 1.4, Math.max(2, w - 2.4), hh);
  }
  ctx.stroke();
}

/**
 * 3★ Rùa lớn — Giant Ancient Tank Turtle (Kích thước 2, Đỡ đòn)
 * - Towering multi-tiered deep-jade & emerald-teal fortress carapace with amber-bronze trim
 * - Raised dorsal ridge keel, carved scute tiles, mossy corner crest & thick cream-gold plastron
 * - Heavy clawed pillar flippers, noble chunky head with bold brow & hinged jaw BITE attack
 * - Dramatic upside-down giant dome shell defeat pose
 */
export function drawChibiRuaLon(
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

  // Heavyweight 3-phase Chomp/Bite attack (fits cleanly inside the 2s interval):
  let lungeX = 0;
  let hopY = 0;
  let neckExt = 0;
  let headTilt = 0;
  let jawOpen = 0;
  let chompProg = -1;
  let bodyTiltAtk = 0;

  if (isAtk) {
    if (attackProgress < 0.34) {
      const e = easeOutCubic(attackProgress / 0.34);
      lungeX = -6.5 * e;
      hopY = -2 * e;
      neckExt = -2 * e;
      headTilt = -0.26 * e;
      jawOpen = e;
      bodyTiltAtk = -0.09 * e;
    } else if (attackProgress < 0.56) {
      const t = (attackProgress - 0.34) / 0.22;
      const snap = easeInCubic(Math.min(1, t * 1.65));
      lungeX = -6.5 + 21 * Math.sin(t * Math.PI * 0.65);
      hopY = -2 + 1.4 * t;
      neckExt = -2 + 10.5 * Math.sin(t * Math.PI * 0.72);
      headTilt = -0.26 + 0.42 * snap;
      jawOpen = Math.max(0, 1 - snap * 1.15);
      bodyTiltAtk = -0.09 + 0.19 * snap;
      chompProg = t;
    } else {
      const e = easeInOutCubic((attackProgress - 0.56) / 0.44);
      lungeX = 12 * (1 - e);
      neckExt = 6.5 * (1 - e);
      headTilt = 0.16 * (1 - e);
      bodyTiltAtk = 0.1 * (1 - e);
    }
  }

  // Confident lumbering big-turtle waddle (10m/s swift heavy stride)
  const walkFreq = 9.2;
  const walkWave = isWalking ? Math.sin(time * walkFreq) : 0;
  const walkBob = isWalking ? Math.abs(walkWave) * -2.8 : 0;
  const idleBob = !isDying && !isWalking && !isAtk ? Math.sin(time * 2.5) * 1.1 : 0;
  const bodyTilt = isWalking ? walkWave * 0.045 : bodyTiltAtk;

  // Defeat pose: flips heavily onto its giant domed fortress shell
  const dp = isDying ? Math.max(0, Math.min(1, deathProgress)) : 0;
  const flipRot = isDying ? -Math.PI * easeOutCubic(Math.min(1, dp * 1.7)) : 0;
  const flipY = isDying ? -17 * Math.sin(Math.min(1, dp * 1.7) * Math.PI * 0.5) : 0;

  ctx.save();
  ctx.translate(lungeX, walkBob + idleBob + hopY + flipY);
  ctx.rotate(isDying ? flipRot : bodyTilt);

  // Stubby armored tail
  ctx.save();
  ctx.translate(-26, -10);
  drawBox(ctx, -6.5, -3, 9, 6.5, '#2E7D5B', '#48A97D', '#1B513B', 1.8, 1.8);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(-5.5, -1.2, 2.5, 2.5);
  ctx.restore();

  // Back heavy pillar flippers (behind shell)
  ctx.save();
  ctx.translate(-17, -8.5);
  ctx.rotate((isWalking ? -walkWave * 0.3 : 0) + (isDying ? Math.sin(time * 8) * 0.22 : 0));
  drawBox(ctx, -8.5, 0, 15, 10, '#236B4C', '#38916A', '#154430', 2.6, 2);
  ctx.fillStyle = '#E5DFC5';
  ctx.fillRect(3.2, 7.2, 2.6, 2.6);
  ctx.restore();

  ctx.save();
  ctx.translate(15, -8.5);
  ctx.rotate((isWalking ? walkWave * 0.3 : 0) + (isDying ? -Math.sin(time * 8) * 0.22 : 0));
  drawBox(ctx, -5.5, 0, 15.5, 10, '#236B4C', '#38916A', '#154430', 2.6, 2);
  ctx.fillStyle = '#E5DFC5';
  ctx.fillRect(6.5, 7.2, 2.6, 2.6);
  ctx.restore();

  // ===== GIANT ANCIENT FORTRESS TURTLE SHELL =====
  drawBox(ctx, -27.5, -15, 55, 10.5, '#E4D3A2', '#FAF0CE', '#B49A61', 3.2, 2.2);
  ctx.fillStyle = '#927844';
  ctx.fillRect(-13, -13, 2, 7);
  ctx.fillRect(0, -13.5, 2, 7.5);
  ctx.fillRect(12, -13, 2, 7);

  drawBox(ctx, -29, -18.5, 58, 5, '#D97706', '#FCD34D', '#92400E', 2.2, 1.9);
  ctx.fillStyle = '#FEF3C7';
  for (const rx of [-22, -11, 0, 11, 22]) {
    ctx.fillRect(rx - 1, -17, 2.2, 2);
  }

  drawBox(ctx, -28, -33.5, 56, 17, '#1F7A5B', '#3CC394', '#124D3A', 5.5, 2.4);
  drawBox(ctx, -21, -41.5, 42, 11, '#268C68', '#52D8A6', '#165842', 4.2, 2.2);
  drawBox(ctx, -13, -46, 26, 7.2, '#2DA177', '#6EE7B7', '#176048', 3.2, 2);

  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.6;
  rr(ctx, -5, -47.2, 10, 4.5, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-3.2, -46.2, 6.4, 1.5);

  ctx.fillStyle = '#14533F';
  ctx.fillRect(-16.5, -38.5, 8.5, 5.2);
  ctx.fillRect(-4.2, -39, 8.5, 5.8);
  ctx.fillRect(8, -38.5, 8.5, 5.2);

  ctx.fillStyle = '#6EE7B7';
  rr(ctx, -23.5, -29.5, 10, 6.5, 1.8);
  ctx.fill();
  rr(ctx, -10.5, -30.5, 10, 7.2, 1.8);
  ctx.fill();
  rr(ctx, 2, -30.5, 10, 7.2, 1.8);
  ctx.fill();
  rr(ctx, 14.5, -29.5, 9.5, 6.5, 1.8);
  ctx.fill();

  ctx.fillStyle = '#0E3E2E';
  ctx.fillRect(-22, -26.2, 7, 2.2);
  ctx.fillRect(-9, -26.8, 7, 2.4);
  ctx.fillRect(3.5, -26.8, 7, 2.4);
  ctx.fillRect(15.8, -26.2, 6.8, 2.2);

  if (!isDying) {
    const sway = Math.sin(time * 2.8) * 0.08;
    ctx.save();
    ctx.translate(-14, -41.5);
    ctx.rotate(-0.35 + sway);
    ctx.fillStyle = '#84CC16';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-2.5, -4, 4.8, 2.6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#BEF264';
    ctx.beginPath();
    ctx.ellipse(2.6, -5.2, 4.2, 2.2, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Front Heavy Clawed Pillar Flippers
  ctx.save();
  ctx.translate(-16, -7);
  ctx.rotate((isWalking ? walkWave * 0.36 : -0.04) + (isDying ? Math.sin(time * 9 + 1) * 0.25 : 0));
  drawBox(ctx, -7.5, -1, 16, 10.5, '#349870', '#5CD0A1', '#1D5E45', 2.8, 2.1);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(5.2, 6.8, 2.4, 2.6);
  ctx.fillRect(1.8, 6.8, 2.4, 2.6);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(-6, -0.6, 13, 2.5);
  ctx.restore();

  ctx.save();
  ctx.translate(16.5, -7);
  ctx.rotate((isWalking ? -walkWave * 0.36 : 0.06) + (isDying ? -Math.sin(time * 9 + 1) * 0.25 : 0));
  drawBox(ctx, -5.5, -1, 17.5, 10.5, '#349870', '#5CD0A1', '#1D5E45', 2.8, 2.1);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(8.5, 6.8, 2.6, 2.6);
  ctx.fillRect(5.0, 6.8, 2.5, 2.6);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(-4, -0.6, 14.5, 2.5);
  ctx.restore();

  // ===== NOBLE CHUNKY GIANT TURTLE HEAD WITH HINGED CHOMP JAW =====
  ctx.save();
  ctx.translate(24.5 + neckExt, -17.5 + (isWalking ? Math.sin(time * walkFreq * 2) * 0.8 : 0));
  ctx.rotate(headTilt);

  drawBox(ctx, -7, -5.5, 10, 10.5, '#2A8762', '#4FBF92', '#19543D', 2.2, 1.8);

  if (jawOpen > 0.05) {
    ctx.fillStyle = '#7F1D1D';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(1, -2, 16.5, 4 + jawOpen * 8.5, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(9.5, 2.2 + jawOpen * 5.2, 4.8, 2, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower jaw (drops down to chomp!)
  ctx.save();
  ctx.translate(1, 2.1);
  ctx.rotate(jawOpen * 0.56);
  drawBox(ctx, -2, 0, 18.2, 6.2, '#E4D3A2', '#FAF0CE', '#B49A61', 2.2, 1.9);
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(9.2, -2, 2.6, 2.4);
    ctx.fillRect(13, -2, 2.6, 2.4);
  }
  ctx.restore();

  // Upper head
  ctx.save();
  ctx.rotate(-jawOpen * 0.2);
  drawBox(ctx, -3, -11.5, 19.5, 14.2, '#34A175', '#68D9AA', '#1B6146', 3.6, 2.2);
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(10.5, 2.2, 2.8, 3);
    ctx.fillRect(14, 2.2, 2.4, 2.6);
  }

  // Golden-amber forehead crest plate
  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.4;
  rr(ctx, 1.5, -10.8, 11.5, 3.6, 1.2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(3, -10, 8.5, 1.2);

  // Expressive warm amber-gold eye
  if (blink && !angry && !isDying) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(7.5, -3.5, 6, 2.1);
  } else {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(7.2, -5.8, 5.8, 5.8);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(9.5, -5.3, 3.3, 5.0);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(10.1, -2.5, 1.6, 1.6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(10.2, -4.9, 1.5, 1.5);
  }

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = angry ? 2.4 : 1.9;
  ctx.beginPath();
  if (angry && !isDying) {
    ctx.moveTo(6, -7.8);
    ctx.lineTo(14.5, -5.6);
  } else {
    ctx.moveTo(6.5, -7);
    ctx.lineTo(13.8, -6.4);
  }
  ctx.stroke();

  ctx.fillStyle = '#1E6E4F';
  ctx.fillRect(0.5, -2.5, 4, 2);
  ctx.restore();

  // Heavy emerald-gold bite flash arc
  if (chompProg >= 0 && chompProg <= 1) {
    const a = Math.sin(chompProg * Math.PI);
    ctx.save();
    ctx.translate(19 + chompProg * 5, 1);
    ctx.globalAlpha = Math.max(0.15, a);
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 4.2 * (1 - chompProg * 0.42);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -4.5, 9.8, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 6.2, 9.8, Math.PI + 0.25, Math.PI * 2 - 0.25);
    ctx.stroke();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, 1);
    ctx.lineTo(7.2, 1);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end head
  ctx.restore(); // end body
}
