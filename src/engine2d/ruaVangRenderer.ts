import { ActorAnimState } from '../types/game';

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 3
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
  r = 3,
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

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
) {
  if (alpha <= 0.04) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 4★ Rùa Vàng — Royal Gold Treasure Turtle (Kích thước 3, Hỗ trợ)
 * - Gleaming solid-gold multi-tiered carapace shell inlaid with emerald & ruby gemstones
 * - Diagonal metallic gold luster sweep + floating coin/starlight sparkles
 * - Heavy gilded plastron belly rim, clawed pillar flippers with gold cuffs
 * - Noble blocky turtle head with jewel crown strip & animated hinged jaw BITE attack
 * - Upside-down golden dome defeat pose
 */
export function drawChibiRuaVang(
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

  // Snappy 3-phase Bite attack over 2s interval:
  // 0.00..0.34 WINDUP (coil back, neck rises, jaw opens wide!)
  // 0.34..0.56 CHOMP  (powerful forward lunge, jaws snap shut + golden bite flash!)
  // 0.56..1.00 RECOVER (smoothly settle back to noble stance)
  let lungeX = 0;
  let hopY = 0;
  let neckExt = 0;
  let headTilt = 0;
  let jawOpen = 0; // 0 = closed, 1 = wide open
  let chompProg = -1; // 0..1 crisp bite slash
  let bodyTiltAtk = 0;

  if (isAtk) {
    if (attackProgress < 0.34) {
      const e = easeOutCubic(attackProgress / 0.34);
      lungeX = -7 * e;
      hopY = -2.2 * e;
      neckExt = -2.5 * e;
      headTilt = -0.26 * e;
      jawOpen = e;
      bodyTiltAtk = -0.09 * e;
    } else if (attackProgress < 0.56) {
      const t = (attackProgress - 0.34) / 0.22;
      const snap = easeInCubic(Math.min(1, t * 1.65));
      lungeX = -7 + 23 * Math.sin(t * Math.PI * 0.65);
      hopY = -2.2 + 1.5 * t;
      neckExt = -2.5 + 11.5 * Math.sin(t * Math.PI * 0.72);
      headTilt = -0.26 + 0.42 * snap;
      jawOpen = Math.max(0, 1 - snap * 1.15);
      bodyTiltAtk = -0.09 + 0.19 * snap;
      chompProg = t;
    } else {
      const e = easeInOutCubic((attackProgress - 0.56) / 0.44);
      lungeX = 13.5 * (1 - e);
      neckExt = 7 * (1 - e);
      headTilt = 0.16 * (1 - e);
      bodyTiltAtk = 0.1 * (1 - e);
    }
  }

  // Confident regal waddle (7m/s steady golden stride)
  const walkFreq = 8.4;
  const walkWave = isWalking ? Math.sin(time * walkFreq) : 0;
  const walkBob = isWalking ? Math.abs(walkWave) * -2.6 : 0;
  const idleBob = !isDying && !isWalking && !isAtk ? Math.sin(time * 2.4) * 1.1 : 0;
  const bodyTilt = isWalking ? walkWave * 0.04 : bodyTiltAtk;

  // Defeat pose: flips onto gleaming golden dome
  const dp = isDying ? Math.max(0, Math.min(1, deathProgress)) : 0;
  const flipRot = isDying ? -Math.PI * easeOutCubic(Math.min(1, dp * 1.7)) : 0;
  const flipY = isDying ? -20 * Math.sin(Math.min(1, dp * 1.7) * Math.PI * 0.5) : 0;

  ctx.save();
  ctx.translate(lungeX, walkBob + idleBob + hopY + flipY);
  ctx.rotate(isDying ? flipRot : bodyTilt);

  // Stubby golden-tipped tail
  ctx.save();
  ctx.translate(-31, -11);
  drawBox(ctx, -7, -3.5, 10, 7, '#CA8A04', '#FACC15', '#854D0E', 1.8, 1.9);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-5.8, -1.5, 2.8, 2.4);
  ctx.restore();

  // Back heavy pillar flippers (emerald-olive skin + gold cuff bands)
  ctx.save();
  ctx.translate(-20, -9.5);
  ctx.rotate((isWalking ? -walkWave * 0.28 : 0) + (isDying ? Math.sin(time * 8) * 0.2 : 0));
  drawBox(ctx, -9.5, 0, 17, 11, '#B45309', '#F59E0B', '#78350F', 2.8, 2.1);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(4, 7.8, 2.8, 2.8);
  ctx.restore();

  ctx.save();
  ctx.translate(18, -9.5);
  ctx.rotate((isWalking ? walkWave * 0.28 : 0) + (isDying ? -Math.sin(time * 8) * 0.2 : 0));
  drawBox(ctx, -6.5, 0, 17.5, 11, '#B45309', '#F59E0B', '#78350F', 2.8, 2.1);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(7.5, 7.8, 2.8, 2.8);
  ctx.restore();

  // ===== ROYAL GOLDEN TREASURE CARAPACE SHELL =====
  // Thick ivory-gold plastron underbelly shield
  drawBox(ctx, -32.5, -17, 65, 12, '#F5E1A4', '#FFFBEB', '#C29B3C', 3.5, 2.3);
  ctx.fillStyle = '#A16207';
  ctx.fillRect(-16, -15, 2.2, 8);
  ctx.fillRect(0, -15.5, 2.2, 8.5);
  ctx.fillRect(14, -15, 2.2, 8);

  // Heavy burnished-bronze royal skirt trim with emerald studs
  drawBox(ctx, -34.5, -21.5, 69, 6, '#B45309', '#FDE047', '#713F12', 2.4, 2.1);
  for (const gx of [-25, -12.5, 0, 12.5, 25]) {
    ctx.fillStyle = gx === 0 ? '#EF4444' : '#10B981';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(gx - 2.4, -20.2, 4.8, 3.4, 1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = gx === 0 ? '#FECACA' : '#A7F3D0';
    ctx.fillRect(gx - 1.2, -19.6, 1.8, 1.3);
  }

  // Main giant gleaming gold dome (Tier 1)
  drawBox(ctx, -33, -39, 66, 20, '#EAB308', '#FEF08A', '#A16207', 6.5, 2.5);

  // Upper royal treasure vault dome (Tier 2)
  drawBox(ctx, -25, -48.5, 50, 13, '#FACC15', '#FEF9C3', '#B45309', 4.8, 2.3);

  // Golden dorsal crown ridge (Tier 3)
  drawBox(ctx, -15, -54, 30, 8.5, '#FDE047', '#FFFFFF', '#CA8A04', 3.5, 2.1);

  // Center ruby treasure crest on peak
  ctx.fillStyle = '#EF4444';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -56.5);
  ctx.lineTo(5.8, -51);
  ctx.lineTo(0, -46);
  ctx.lineTo(-5.8, -51);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FECACA';
  ctx.beginPath();
  ctx.moveTo(0, -54.5);
  ctx.lineTo(2.4, -51.5);
  ctx.lineTo(0, -49.5);
  ctx.lineTo(-2.4, -51.5);
  ctx.closePath();
  ctx.fill();

  // Carved hexagonal/blocky golden scute plates + ruby/emerald accents
  ctx.fillStyle = '#A16207';
  ctx.fillRect(-19, -45, 9.5, 6);
  ctx.fillRect(9.5, -45, 9.5, 6);
  ctx.fillStyle = '#FEF9C3';
  rr(ctx, -27.5, -34, 11.5, 8, 2);
  ctx.fill();
  rr(ctx, -12, -35.5, 11, 8.5, 2);
  ctx.fill();
  rr(ctx, 1.5, -35.5, 11, 8.5, 2);
  ctx.fill();
  rr(ctx, 16, -34, 11.5, 8, 2);
  ctx.fill();

  // Inlaid jewel medallions on golden flank scutes
  ctx.fillStyle = '#059669';
  rr(ctx, -24.2, -31.8, 5, 3.6, 1);
  ctx.fill();
  ctx.fillStyle = '#DC2626';
  rr(ctx, -8.8, -33, 4.8, 3.8, 1);
  ctx.fill();
  rr(ctx, 4.5, -33, 4.8, 3.8, 1);
  ctx.fill();
  ctx.fillStyle = '#059669';
  rr(ctx, 19.2, -31.8, 5, 3.6, 1);
  ctx.fill();

  // Diagonal shimmering gold luster sweep across shell
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-32, -38, 64, 18.5, 6);
  ctx.clip();
  const sweepX = -46 + ((time * 32) % 108);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.beginPath();
  ctx.moveTo(sweepX, -42);
  ctx.lineTo(sweepX + 11, -42);
  ctx.lineTo(sweepX - 6, -18);
  ctx.lineTo(sweepX - 17, -18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Front Heavy Gilded Clawed Pillar Flippers
  ctx.save();
  ctx.translate(-19, -8);
  ctx.rotate((isWalking ? walkWave * 0.34 : -0.04) + (isDying ? Math.sin(time * 9 + 1) * 0.22 : 0));
  drawBox(ctx, -8.5, -1, 18.5, 12, '#D97706', '#FCD34D', '#78350F', 3, 2.2);
  drawBox(ctx, -8, -1.2, 17, 4, '#FEF08A', '#FFFFFF', '#CA8A04', 1.4, 1.5);
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(6, 8, 2.8, 3);
  ctx.fillRect(2, 8, 2.8, 3);
  ctx.restore();

  ctx.save();
  ctx.translate(19.5, -8);
  ctx.rotate((isWalking ? -walkWave * 0.34 : 0.06) + (isDying ? -Math.sin(time * 9 + 1) * 0.22 : 0));
  drawBox(ctx, -6, -1, 20, 12, '#D97706', '#FCD34D', '#78350F', 3, 2.2);
  drawBox(ctx, -5, -1.2, 18, 4, '#FEF08A', '#FFFFFF', '#CA8A04', 1.4, 1.5);
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(9.5, 8, 2.8, 3);
  ctx.fillRect(5.5, 8, 2.8, 3);
  ctx.restore();

  // ===== NOBLE ROYAL-GOLD HEAD WITH HINGED CHOMP JAW =====
  ctx.save();
  ctx.translate(29.5 + neckExt, -20.5 + (isWalking ? Math.sin(time * walkFreq * 2) * 0.8 : 0));
  ctx.rotate(headTilt);

  // Thick armored golden neck
  drawBox(ctx, -8.5, -6, 12, 11.5, '#D97706', '#FACC15', '#854D0E', 2.4, 1.9);

  // Bright mouth interior visible when opening wide to BITE!
  if (jawOpen > 0.05) {
    ctx.fillStyle = '#7F1D1D';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(1.5, -2.2, 19.5, 4.5 + jawOpen * 9.5, 2.2);
    ctx.fill();
    ctx.stroke();
    // Cute bright tongue
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(11, 2.8 + jawOpen * 6, 5.5, 2.2, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower hinged jaw (drops downward sharply to telegraph bite!)
  ctx.save();
  ctx.translate(1.5, 2.5);
  ctx.rotate(jawOpen * 0.56);
  drawBox(ctx, -2, 0, 21, 7.2, '#F5E1A4', '#FFFBEB', '#B4882E', 2.4, 2);
  // Crisp lower white fangs/beak ridge
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(10.5, -2.2, 3, 2.8);
    ctx.fillRect(15, -2.2, 3, 2.8);
  }
  ctx.restore();

  // Upper head cranium (tilts slightly back while opening mouth)
  ctx.save();
  ctx.rotate(-jawOpen * 0.2);
  drawBox(ctx, -3.5, -14, 23, 17, '#F59E0B', '#FEF08A', '#B45309', 4, 2.3);

  // Crisp upper white chomp fangs/beak tips
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1;
    ctx.fillRect(12.2, 2.4, 3.2, 3.4);
    ctx.strokeRect(12.2, 2.4, 3.2, 3.4);
    ctx.fillRect(16.2, 2.4, 2.8, 3);
    ctx.strokeRect(16.2, 2.4, 2.8, 3);
  }

  // Miniature golden royal crown band on forehead
  drawBox(ctx, -2, -16.8, 18.5, 5.5, '#FDE047', '#FFFFFF', '#CA8A04', 1.8, 1.7);
  ctx.fillStyle = '#10B981';
  ctx.fillRect(6, -15.4, 3.6, 2.8);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(1.5, -15.2, 2.4, 2.2);
  ctx.fillRect(11.6, -15.2, 2.4, 2.2);

  // Sparkling amber-dark eye
  if (blink && !angry && !isDying) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(8.5, -6, 6.8, 2.2);
  } else {
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(8.2, -8.5, 6.6, 6.5);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(10.8, -7.9, 3.6, 5.4);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(11.4, -4.6, 1.8, 1.8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(11.6, -7.4, 1.6, 1.6);
  }

  // Bold expressive brow
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = angry ? 2.5 : 2;
  ctx.beginPath();
  if (angry && !isDying) {
    ctx.moveTo(7, -10.5);
    ctx.lineTo(16.5, -7.8);
  } else {
    ctx.moveTo(7.5, -9.8);
    ctx.lineTo(15.8, -9.2);
  }
  ctx.stroke();

  ctx.restore(); // end upper head

  // ===== GOLDEN CHOMP BITE FLASH ARC =====
  if (chompProg >= 0 && chompProg <= 1) {
    const a = Math.sin(chompProg * Math.PI);
    ctx.save();
    ctx.translate(22 + chompProg * 6, 1);
    ctx.globalAlpha = Math.max(0.15, a);
    // Upper jaw arc
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4.6 * (1 - chompProg * 0.45);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -5, 11, 0.25, Math.PI - 0.25);
    ctx.stroke();
    // Lower jaw arc
    ctx.beginPath();
    ctx.arc(0, 7, 11, Math.PI + 0.25, Math.PI * 2 - 0.25);
    ctx.stroke();
    // White fang spark
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-7, 1);
    ctx.lineTo(8, 1);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end head

  // Gentle floating golden starlight sparkles around Rùa Vàng
  if (!isDying) {
    drawSparkle(ctx, -28, -46 + Math.sin(time * 3.1) * 3, 5.2, '#FEF08A', 0.65 + Math.sin(time * 4.5) * 0.3);
    drawSparkle(ctx, 22, -52 + Math.cos(time * 2.7) * 3.5, 4.4, '#FFFFFF', 0.6 + Math.cos(time * 4.2) * 0.35);
    drawSparkle(ctx, 0, -61 + Math.sin(time * 3.8 + 1) * 2.5, 4.0, '#FACC15', 0.55 + Math.sin(time * 5.2) * 0.35);
  }

  ctx.restore(); // end body
}
