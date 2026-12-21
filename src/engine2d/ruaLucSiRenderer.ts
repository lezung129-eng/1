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
  lw = 2.2
) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lw;
  rr(ctx, x, y, w, h, r);
  ctx.fill();

  if (shade) {
    ctx.fillStyle = shade;
    const sh = Math.max(2.4, h * 0.26);
    ctx.fillRect(x + 1.4, y + h - sh, Math.max(2, w - 2.8), sh - 0.8);
  }
  if (hi) {
    ctx.fillStyle = hi;
    const hh = Math.max(2.2, Math.min(5.5, h * 0.22));
    ctx.fillRect(x + 1.4, y + 1.4, Math.max(2, w - 2.8), hh);
  }
  ctx.stroke();
}

/**
 * 5★ Rùa Lực Sĩ — Sumo Wrestler Turtle (Kích thước 4, Đỡ đòn)
 * - Huge muscular Yokozuna sumo turtle with crimson mawashi belt, braided white tsuna rope & paper shide tassels
 * - Thick dark-jade & obsidian armored carapace dome with brass sumo studs & red-gold crest
 * - Chunky fierce turtle head with black chonmage sumo topknot bun & bold battle brow
 * - Massive sumo stomping flippers with red-white wrist wraps
 * - Signature smooth LEAP-IN -> BELLY/SHELL SLAM -> BOUNCE-BACK attack envelope (0..0.37 of 3s cycle)
 */
export function drawChibiRuaLucSi(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean,
  deathProgress = 0
) {
  const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
  const easeInOutCubic = (x: number) =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  const isDying = state === 'DYING';
  const isWalking = !isDying && state === 'WALK';
  const isAtk = !isDying && (state === 'WINDUP' || state === 'STRIKE');

  // Signature smooth 5-phase Sumo Leap-Slam-Bounce-Back envelope (inside 0..0.37 of 3s cycle):
  // 0.00..0.09 WINDUP      (deep sumo squat, arms raise up)
  // 0.09..0.19 LEAP IN     (high ballistic arc forward to +54px right onto enemies!)
  // 0.19..0.24 IMPACT HOLD (heavy belly/shell slam compression + crater ring!)
  // 0.24..0.37 BOUNCE BACK (elastic spring arc straight back to origin + soft landing squash)
  // 0.37..1.00 IDLE        (proud sumo breathing stance)
  let lungeX = 0;
  let hopY = 0;
  let bodyTiltAtk = 0;
  let sx = 1;
  let sy = 1;
  let armRaise = 0; // 0 = down/idle, 1 = raised high
  let slamRingProg = -1; // 0..1 at slam site
  let trailAlpha = 0;

  if (isAtk && attackProgress < 0.37) {
    if (attackProgress < 0.09) {
      const e = easeOutCubic(attackProgress / 0.09);
      lungeX = -6 * e;
      hopY = 3 * e;
      sx = 1 + 0.14 * e;
      sy = 1 - 0.16 * e;
      bodyTiltAtk = -0.1 * e;
      armRaise = e * 0.9;
    } else if (attackProgress < 0.19) {
      const t = (attackProgress - 0.09) / 0.1;
      lungeX = -6 + 60 * easeOutCubic(t);
      hopY = 3 - 48 * Math.sin(t * Math.PI * 0.92);
      bodyTiltAtk = -0.1 + 0.34 * t;
      sx = 0.92 + 0.1 * Math.abs(Math.cos(t * Math.PI));
      sy = 1.12 - 0.12 * t;
      armRaise = 1;
      trailAlpha = Math.sin(t * Math.PI);
    } else if (attackProgress < 0.24) {
      const t = (attackProgress - 0.19) / 0.05;
      lungeX = 54;
      hopY = 2.5 * (1 - t);
      bodyTiltAtk = 0.24 * (1 - t * 0.45);
      sx = 1.24 - 0.1 * t;
      sy = 0.78 + 0.12 * t;
      armRaise = 0.35;
      slamRingProg = t * 0.55;
    } else {
      const t = (attackProgress - 0.24) / 0.13;
      const e = easeInOutCubic(t);
      lungeX = 54 * (1 - e);
      hopY = -28 * Math.sin(t * Math.PI);
      bodyTiltAtk = 0.13 * (1 - e) - 0.08 * Math.sin(t * Math.PI);
      sx = 1 + 0.08 * Math.sin(t * Math.PI * 2);
      sy = 1 - 0.07 * Math.sin(t * Math.PI * 2);
      armRaise = 0.35 * (1 - e) + 0.25 * Math.sin(t * Math.PI);
      if (t < 0.45) {
        slamRingProg = 0.55 + (t / 0.45) * 0.45;
      }
    }
  }

  // Heavy powerful sumo waddle stomp
  const walkFreq = 8.2;
  const walkWave = isWalking ? Math.sin(time * walkFreq) : 0;
  const walkBob = isWalking ? Math.abs(walkWave) * -3.5 : 0;
  const idleBob = !isDying && !isWalking && !(isAtk && attackProgress < 0.37) ? Math.sin(time * 2.4) * 1.4 : 0;
  const bodyTilt = isWalking ? walkWave * 0.05 : bodyTiltAtk;

  // Defeat pose: flips dramatically onto giant sumo shell dome
  const dp = isDying ? Math.max(0, Math.min(1, deathProgress)) : 0;
  const flipRot = isDying ? -Math.PI * easeOutCubic(Math.min(1, dp * 1.6)) : 0;
  const flipY = isDying ? -24 * Math.sin(Math.min(1, dp * 1.6) * Math.PI * 0.5) : 0;

  // Ground slam shockwave drawn at the impact point (+54px ahead)
  if (slamRingProg >= 0 && slamRingProg <= 1) {
    ctx.save();
    ctx.translate(54, -2);
    const a = 1 - slamRingProg;
    ctx.strokeStyle = `rgba(239, 68, 68, ${a * 0.9})`;
    ctx.lineWidth = 5.5 * (1 - slamRingProg * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 + slamRingProg * 48, 8 + slamRingProg * 14, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(253, 224, 71, ${a * 0.85})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, -1, 14 + slamRingProg * 36, 5 + slamRingProg * 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Dynamic leaping motion arc trail while soaring in
  if (trailAlpha > 0.08) {
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${trailAlpha * 0.6})`;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lungeX - 38, -20 + hopY * 0.5);
    ctx.quadraticCurveTo(lungeX - 18, -42 + hopY, lungeX - 4, -24 + hopY);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(lungeX, walkBob + idleBob + hopY + flipY);
  ctx.rotate(isDying ? flipRot : bodyTilt);
  ctx.scale(sx, sy);

  // Stubby muscular tail
  ctx.save();
  ctx.translate(-34, -15);
  drawBox(ctx, -7, -3.5, 10, 7.5, '#1F7A54', '#3CB37E', '#134D35', 2, 2);
  ctx.restore();

  // Back heavy sumo legs/feet (behind shell)
  ctx.save();
  ctx.translate(-22, -11);
  ctx.rotate((isWalking ? -walkWave * 0.3 : 0) + (isDying ? Math.sin(time * 8) * 0.2 : 0));
  drawBox(ctx, -10.5, 0, 18.5, 12.5, '#196344', '#2E8B63', '#0E3B28', 3, 2.2);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(4.5, 9, 3, 3);
  ctx.restore();

  ctx.save();
  ctx.translate(18, -11);
  ctx.rotate((isWalking ? walkWave * 0.3 : 0) + (isDying ? -Math.sin(time * 8) * 0.2 : 0));
  drawBox(ctx, -7, 0, 19.5, 12.5, '#196344', '#2E8B63', '#0E3B28', 3, 2.2);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(8.5, 9, 3, 3);
  ctx.restore();

  // ===== GIANT SUMO YOKOZUNA CARAPACE SHELL =====
  // Thick proud cream-ochre sumo belly & plastron shield
  drawBox(ctx, -35.5, -24, 71, 18, '#E7D6AC', '#FDF6DC', '#B49A61', 6, 2.5);
  ctx.fillStyle = '#927844';
  ctx.fillRect(-15, -21, 2.2, 13);
  ctx.fillRect(13, -21, 2.2, 13);

  // Main giant deep-jade / obsidian fortress carapace dome
  drawBox(ctx, -36, -50, 72, 28, '#166534', '#22C55E', '#0B3B1E', 8, 2.6);
  // Upper carapace dome tier
  drawBox(ctx, -27, -59.5, 54, 14, '#15803D', '#4ADE80', '#14532D', 5.5, 2.4);
  // Crown crest ridge
  drawBox(ctx, -16, -64.5, 32, 8.5, '#1E293B', '#475569', '#090D16', 3.6, 2.1);
  // Rising sun / champion gold medallion on shell peak
  ctx.fillStyle = '#EF4444';
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -60.2, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bold carved dark-jade scute armor plates across back
  ctx.fillStyle = '#0F4A27';
  rr(ctx, -26, -45.5, 13, 10, 2.2);
  ctx.fill();
  rr(ctx, -7, -46.5, 14, 11, 2.2);
  ctx.fill();
  rr(ctx, 13, -45.5, 13, 10, 2.2);
  ctx.fill();
  ctx.fillStyle = '#86EFAC';
  ctx.fillRect(-23.5, -43.5, 8, 3);
  ctx.fillRect(-4.5, -44.5, 9, 3.2);
  ctx.fillRect(15.5, -43.5, 8, 3);

  // Brass corner studs along carapace flank
  ctx.fillStyle = '#FACC15';
  for (const sxPos of [-29, -15, 0, 15, 29]) {
    ctx.beginPath();
    ctx.arc(sxPos, -30, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // ===== ICONIC CRIMSON SUMO MAWASHI BELT + WHITE YOKOZUNA TSUNA ROPE =====
  drawBox(ctx, -37.5, -24.5, 75, 9.5, '#DC2626', '#F87171', '#7F1D1D', 3.5, 2.4);
  // Ornate gold & crimson front sumo apron (keshō-mawashi)
  drawBox(ctx, -10.5, -22, 21, 14.5, '#B91C1C', '#EF4444', '#7F1D1D', 2.4, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-8.5, -19.5, 17, 2.2);
  ctx.fillRect(-8.5, -10.5, 17, 2.5);
  // Central gold kanji-like diamond emblem
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.moveTo(0, -17.5);
  ctx.lineTo(4.2, -14.2);
  ctx.lineTo(0, -11);
  ctx.lineTo(-4.2, -14.2);
  ctx.closePath();
  ctx.fill();

  // Thick braided white Yokozuna rope (tsuna) over belt
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.8;
  for (const rx of [-31, -24, -17, -10, -3, 4, 11, 18, 25, 31]) {
    ctx.beginPath();
    ctx.roundRect(rx - 3.6, -27.5, 7.2, 5.2, 2.2);
    ctx.fill();
    ctx.stroke();
  }
  // White zig-zag shide paper lightning tassels hanging from tsuna
  for (const tx of [-18, -6, 6, 18]) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tx - 1.5, -22.8);
    ctx.lineTo(tx + 2.2, -22.8);
    ctx.lineTo(tx + 0.2, -19);
    ctx.lineTo(tx + 2.6, -18.5);
    ctx.lineTo(tx - 0.8, -14.5);
    ctx.lineTo(tx - 2.6, -15.4);
    ctx.lineTo(tx - 0.4, -18.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // ===== MASSIVE MUSCULAR SUMO FLIPPER ARMS =====
  // Left back-flank sumo arm
  ctx.save();
  ctx.translate(-24, -13);
  ctx.rotate(
    -0.1 - armRaise * 1.1 + (isWalking ? walkWave * 0.34 : 0) + (isDying ? Math.sin(time * 9 + 1) * 0.24 : 0)
  );
  drawBox(ctx, -9.5, -2, 20, 13.5, '#25855A', '#4ADE80', '#14532D', 3.5, 2.3);
  // Red sumo cloth wrist wrap
  drawBox(ctx, -9, 1.5, 19, 4.5, '#DC2626', '#F87171', '#7F1D1D', 1.5, 1.5);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(6, 9, 3, 3);
  ctx.fillRect(1.5, 9, 3, 3);
  ctx.restore();

  // Right leading sumo arm (huge!)
  ctx.save();
  ctx.translate(22, -13);
  ctx.rotate(
    0.08 + -armRaise * 1.25 + (isWalking ? -walkWave * 0.34 : 0) + (isDying ? -Math.sin(time * 9 + 1) * 0.24 : 0)
  );
  drawBox(ctx, -7, -2.5, 22, 14, '#25855A', '#4ADE80', '#14532D', 3.5, 2.3);
  drawBox(ctx, -6, 1.5, 20, 4.6, '#DC2626', '#F87171', '#7F1D1D', 1.5, 1.5);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(10.5, 9.2, 3, 3.2);
  ctx.fillRect(6, 9.2, 3, 3.2);
  ctx.restore();

  // ===== FIERCE SUMO TURTLE HEAD WITH CHONMAGE TOPKNOT BUN =====
  ctx.save();
  const headY = -31 + (isWalking ? Math.sin(time * walkFreq * 2) * 0.9 : 0);
  ctx.translate(32.5, headY);
  ctx.rotate(angry ? 0.1 : 0);

  // Thick bull neck
  drawBox(ctx, -9, -6.5, 12.5, 12.5, '#1F7A54', '#4ADE80', '#14532D', 2.6, 2);

  // Broad powerful blocky head
  drawBox(ctx, -3, -15, 23.5, 20.5, '#2A9D6B', '#6EE7B7', '#14532D', 4.4, 2.4);

  // Crimson sumo hachimaki headband across forehead
  drawBox(ctx, -3.5, -15.5, 24.5, 4.8, '#DC2626', '#F87171', '#7F1D1D', 1.6, 1.7);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(9.5, -14.2, 4, 2.2);

  // Iconic black Yokozuna Chonmage topknot hair bun!
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(1, -20.5, 13.5, 6.2, 3);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(4.5, -24, 9.5, 5.2, 2.4);
  ctx.fill();
  ctx.stroke();
  // Gold hair tie band
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(5.2, -19.8, 7, 1.8);

  // Thick blush sumo cheeks (classic adorable sumo flair!)
  ctx.fillStyle = 'rgba(248, 113, 113, 0.6)';
  ctx.beginPath();
  ctx.ellipse(6.5, -1, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy lower jaw / stern tusk smile
  ctx.fillStyle = '#E7D6AC';
  ctx.fillRect(2, 1.8, 16, 3);
  ctx.fillStyle = '#14532D';
  ctx.fillRect(8, 1.6, 10, 1.5);

  // Determined fiery amber eyes
  if (blink && !angry && !isDying) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(9, -6.5, 6.8, 2.2);
  } else {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(8.5, -9, 6.8, 6.4);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(11.4, -8.5, 3.5, 5.4);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(11.9, -5.2, 1.8, 1.8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(12.2, -8, 1.6, 1.6);
  }

  // Thick fierce black kabuki/sumo eyebrows
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = angry ? 3 : 2.5;
  ctx.beginPath();
  ctx.moveTo(7, -11.2);
  ctx.lineTo(17.5, -8.2);
  ctx.stroke();

  ctx.restore(); // end head
  ctx.restore(); // end body
}
