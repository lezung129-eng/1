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

/** Fast crisp basalt rock block with top bevel, bottom shade & outline (zero multi-roundRect lag!) */
function drawStoneBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = '#4B403B',
  hi = '#75645C',
  shade = '#2E2623',
  radius = 3.5,
  lineWidth = 2.1
) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#191210';
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y, w, h, radius);
  ctx.fill();

  if (shade) {
    ctx.fillStyle = shade;
    const sh = Math.max(3, h * 0.26);
    ctx.fillRect(x + 1.5, y + h - sh, Math.max(2, w - 3), sh - 1);
  }

  if (hi) {
    ctx.fillStyle = hi;
    const hh = Math.max(2, Math.min(5.5, h * 0.22));
    ctx.fillRect(x + 1.5, y + 1.5, Math.max(2, w - 3), hh);
  }

  ctx.stroke();
}

/** Fast ornate gold trim plate with crisp dark outline and highlight */
function drawGoldPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 2.5,
  lineWidth = 1.8
) {
  ctx.fillStyle = '#D97706';
  ctx.strokeStyle = '#191210';
  ctx.lineWidth = lineWidth;
  rr(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(x + 1, y + 1, Math.max(2, w - 2), Math.max(2, h * 0.45));
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(x + 2, y + 1.5, Math.max(2, w - 6), Math.max(1, Math.min(2.2, h * 0.2)));
  ctx.stroke();
}

/** Jagged glowing fiery orange crystal spike matching the concept sheet */
function drawCrystalSpike(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  angle = 0,
  glow = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Subtle molten outer bloom when alive
  if (glow > 0.25) {
    ctx.fillStyle = `rgba(251, 146, 60, ${0.28 * glow})`;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.5, w * 0.95, h * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main faceted crystal shape
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0);
  ctx.lineTo(-w * 0.35, -h * 0.58);
  ctx.lineTo(0, -h);
  ctx.lineTo(w * 0.42, -h * 0.55);
  ctx.lineTo(w * 0.5, 0);
  ctx.closePath();
  ctx.fillStyle = glow > 0.15 ? '#EA580C' : '#574942';
  ctx.fill();

  // Bright lit left facet
  ctx.beginPath();
  ctx.moveTo(-w * 0.38, -1);
  ctx.lineTo(-w * 0.26, -h * 0.56);
  ctx.lineTo(0, -h + 1);
  ctx.lineTo(0, -1);
  ctx.closePath();
  ctx.fillStyle = glow > 0.15 ? '#FB923C' : '#78675F';
  ctx.fill();

  // Bright incandescent tip
  if (glow > 0.15) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.16, -h * 0.62);
    ctx.lineTo(0, -h + 1.2);
    ctx.lineTo(w * 0.14, -h * 0.6);
    ctx.closePath();
    ctx.fillStyle = glow > 0.8 ? '#FEF08A' : '#FDBA74';
    ctx.fill();
  }

  ctx.strokeStyle = '#191210';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, 0);
  ctx.lineTo(-w * 0.35, -h * 0.58);
  ctx.lineTo(0, -h);
  ctx.lineTo(w * 0.42, -h * 0.55);
  ctx.lineTo(w * 0.5, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

/** Glowing forked molten lava vein line */
function drawLavaLine(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  width: number,
  pulse: number,
  glow = 1
) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer orange magma glow
  ctx.strokeStyle = glow > 0.2 ? `rgba(234, 88, 12, ${0.95 * glow})` : 'rgba(69, 34, 24, 0.8)';
  ctx.lineWidth = width + (glow > 0.2 ? 1.6 : 0.4);
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  // Inner bright yellow-white core
  if (glow > 0.25) {
    ctx.strokeStyle = `rgba(254, 240, 138, ${Math.min(1, (0.65 + pulse * 0.35) * glow)})`;
    ctx.lineWidth = Math.max(1, width * 0.48);
    ctx.stroke();
  }
  ctx.restore();
}

/** Commanding volcanic citadel gold-trimmed shoulder pauldron with towering molten crystals */
function drawPauldron(
  ctx: CanvasRenderingContext2D,
  side: -1 | 1,
  time: number,
  glow: number
) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
  ctx.save();
  ctx.scale(side, 1);

  // Towering jagged volcanic magma crystal spires erupting from shoulder citadel
  drawCrystalSpike(ctx, 13, -8, 8.5, 19, 0.58, glow);
  drawCrystalSpike(ctx, 6, -12, 7.5, 16, 0.24, glow);
  drawCrystalSpike(ctx, -2, -13, 6, 11, -0.1, glow);

  // Outer forged royal-gold crest rim (angled slightly upward for titanic width!)
  drawGoldPlate(ctx, -11, -12, 26, 18, 4.5, 2.2);
  // Deep obsidian-basalt armored shoulder shell
  drawStoneBox(ctx, -8, -9, 20, 12, '#2B2120', '#543E38', '#140E0D', 3, 1.7);
  // Glowing molten shoulder vent strip
  drawLavaLine(
    ctx,
    [
      [-5, -5],
      [2, -1],
      [8, -5],
    ],
    2.2,
    pulse,
    glow
  );
  // Chiseled gold crown tooth & corner rivets
  drawGoldPlate(ctx, 9, -6, 6, 9, 1.5, 1.5);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-9, -10, 2.4, 2.4);
  ctx.fillRect(11, -10, 2.4, 2.4);
  ctx.fillRect(11, 2, 2.4, 2.4);

  ctx.restore();
}

/** Colossal siege gauntlet forearm with obsidian plates, molten veins, royal gold cuff & crystal fins */
function drawGolemArm(
  ctx: CanvasRenderingContext2D,
  side: -1 | 1,
  time: number,
  glow: number,
  fieryFist = false,
  isFront = true
) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.8 + (isFront ? 0 : 1.5));
  const darkFill = isFront ? '#2E2220' : '#211817';
  const hiFill = isFront ? '#5B433C' : '#402F2A';
  const shadeFill = isFront ? '#160F0E' : '#100B0A';

  // Heavy obsidian upper bicep
  drawStoneBox(ctx, -6.5, 0, 13, 13.5, darkFill, hiFill, shadeFill, 3, 2);
  drawLavaLine(
    ctx,
    [
      [-2, 3],
      [2, 7.5],
      [-1, 11.5],
    ],
    1.8,
    pulse,
    glow
  );

  // Oversized brutal siege forearm bracer
  drawStoneBox(ctx, -10, 10.5, 20, 18.5, darkFill, hiFill, shadeFill, 4.5, 2.3);
  // Outer armored gold elbow flange
  drawGoldPlate(ctx, side * 7 - 2.5, 11, 5, 7, 1.5, 1.5);
  // Towering molten crystal fins along outer forearm
  drawCrystalSpike(ctx, side * 10.5, 16, 6, 13, side * 1.12, glow);
  drawCrystalSpike(ctx, side * 10, 24, 5, 10.5, side * 1.32, glow);

  // Forged royal-gold armored wrist collar with glowing runes
  drawGoldPlate(ctx, -10.5, 22.5, 21, 6.5, 2, 2);
  ctx.fillStyle = glow > 0.35 ? '#F97316' : '#574942';
  ctx.fillRect(-7, 24.5, 3, 2.5);
  ctx.fillRect(-1.5, 24.5, 3, 2.5);
  ctx.fillRect(4, 24.5, 3, 2.5);
  if (glow > 0.5) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-6.5, 25, 2, 1.5);
    ctx.fillRect(-1, 25, 2, 1.5);
    ctx.fillRect(4.5, 25, 2, 1.5);
  }

  // Deep blazing lava veins splitting down forearm
  drawLavaLine(
    ctx,
    [
      [-4.5, 13],
      [1, 16.5],
      [4.5, 22],
    ],
    2.0,
    pulse,
    glow
  );

  // Swirling solar-magma vortex around fist during Wind-up!
  if (fieryFist) {
    ctx.save();
    ctx.fillStyle = 'rgba(220, 38, 38, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 35, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(249, 115, 22, 0.44)';
    ctx.beginPath();
    ctx.arc(0, 35, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.65)';
    ctx.beginPath();
    ctx.arc(0, 35, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 35, 17, time * 9, time * 9 + Math.PI * 1.15);
    ctx.stroke();
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, 35, 21, -time * 7, -time * 7 + Math.PI * 1.25);
    ctx.stroke();
    ctx.restore();
  }

  // Colossal armored molten fist
  drawStoneBox(ctx, -11, 27.5, 22, 15.5, darkFill, hiFill, shadeFill, 4.5, 2.3);
  // Finger knuckle dividers
  ctx.fillStyle = '#120C0B';
  ctx.fillRect(-5.5, 35, 2.2, 7.5);
  ctx.fillRect(-0.5, 35, 2.2, 7.5);
  ctx.fillRect(4.5, 35, 2.2, 7.5);
  // Gold knuckle bar plate
  drawGoldPlate(ctx, -9.5, 29, 19, 3.6, 1, 1.4);
  // Incandescent magma knuckles
  drawLavaLine(
    ctx,
    [
      [-8, 33.5],
      [0, 35.5],
      [8, 33],
    ],
    2.1,
    pulse,
    glow
  );
  if (glow > 0.35) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-2.5, 33, 5, 2.4);
  }
}

/** Draw a pile of cracked obsidian-basalt rubble, shattered crown & dimming core for Death collapse */
function drawRubbleCollapse(
  ctx: CanvasRenderingContext2D,
  time: number,
  shatterT: number
) {
  const glow = Math.max(0.08, 0.62 * (1 - shatterT));

  // Rising smoke & faint ember ash wisps drifting off shattered Titan
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const cycle = (time * 0.65 + i * 0.19) % 1;
    const sx = -26 + i * 11 + Math.sin(time * 2.2 + i) * 4;
    const sy = -10 - cycle * 40;
    const sr = 4.5 + cycle * 11;
    ctx.fillStyle = `rgba(148, 163, 184, ${(1 - cycle) * 0.34})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Scattered obsidian shards around base
  const shards: [number, number, number, number][] = [
    [-40, -4, 10, 5],
    [-30, -3, 13, 6],
    [22, -4, 11, 5],
    [36, -3, 9, 4],
    [-7, -2, 12, 4],
    [10, -3, 10, 5],
  ];
  for (const [sx, sy, sw, sh] of shards) {
    drawStoneBox(ctx, sx, sy, sw, sh, '#2B2120', '#543E38', '#140E0D', 1.5, 1.5);
  }

  // Main mound of cracked volcanic obsidian boulders
  drawStoneBox(ctx, -30, -17, 22, 16, '#241A19', '#4A3631', '#120C0B', 4, 2);
  drawStoneBox(ctx, -19, -28, 24, 24, '#2E2220', '#5A423B', '#140E0D', 4.5, 2.2);
  drawStoneBox(ctx, -8, -19, 21, 17, '#261B1A', '#4D3833', '#120C0B', 4, 2);
  drawStoneBox(ctx, -23, -13, 17, 12, '#352724', '#5F463E', '#160F0E', 3, 1.8);
  // Broken royal-gold citadel pauldron fragment lying in rubble
  drawGoldPlate(ctx, -25, -24, 14, 7, 2, 1.7);
  // Shattered dimming core crystal spikes
  drawCrystalSpike(ctx, -14, -26, 6.5, 12, -0.45, glow);
  drawCrystalSpike(ctx, 2, -17, 5, 9, 0.72, glow);

  // Dimming magma heart veins inside mound
  drawLavaLine(
    ctx,
    [
      [-15, -21],
      [-10, -14],
      [-3, -18],
    ],
    1.8,
    0.4,
    glow
  );

  // Fallen severed siege gauntlet resting flat on the right
  ctx.save();
  ctx.translate(18, -9);
  ctx.rotate(0.18);
  drawStoneBox(ctx, -9, -4.5, 19, 11, '#2E2220', '#5A423B', '#140E0D', 3, 1.9);
  drawGoldPlate(ctx, 3, -5, 6.5, 12, 2, 1.7);
  drawStoneBox(ctx, 9.5, -5.5, 12, 13, '#2E2220', '#5A423B', '#140E0D', 3, 1.9);
  ctx.restore();

  // Fallen Titan crowned head lying tilted
  ctx.save();
  ctx.translate(7, -14);
  ctx.rotate(0.32);
  drawStoneBox(ctx, -8.5, -7.5, 17, 15, '#2E2220', '#5A423B', '#140E0D', 3, 1.9);
  drawGoldPlate(ctx, -7, -8.5, 14, 3, 1, 1.4);
  ctx.fillStyle = glow > 0.16 ? `rgba(251, 146, 60, ${glow})` : '#1F1816';
  ctx.fillRect(-5.5, -2, 4, 2.5);
  ctx.fillRect(1.5, -2, 4, 2.5);
  ctx.fillRect(-4, 3.2, 8, 2);
  ctx.restore();
}

/** Helper: layered flickering flame tongue (crimson -> orange -> yellow-white core) */
function drawFlameTongue(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sway: number,
  intensity = 1
) {
  ctx.save();
  ctx.translate(x, y);
  // Outer crimson flame
  ctx.fillStyle = `rgba(220, 38, 38, ${Math.min(0.95, 0.82 * intensity)})`;
  ctx.beginPath();
  ctx.moveTo(-w * 0.55, 0);
  ctx.quadraticCurveTo(-w * 0.65, -h * 0.45, sway, -h);
  ctx.quadraticCurveTo(w * 0.65, -h * 0.45, w * 0.55, 0);
  ctx.closePath();
  ctx.fill();
  // Mid bright orange flame
  ctx.fillStyle = `rgba(249, 115, 22, ${Math.min(1, 0.92 * intensity)})`;
  ctx.beginPath();
  ctx.moveTo(-w * 0.36, 0);
  ctx.quadraticCurveTo(-w * 0.42, -h * 0.38, sway * 0.72, -h * 0.78);
  ctx.quadraticCurveTo(w * 0.42, -h * 0.38, w * 0.36, 0);
  ctx.closePath();
  ctx.fill();
  // Inner incandescent yellow-white core
  ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(1, 0.9 * intensity)})`;
  ctx.beginPath();
  ctx.moveTo(-w * 0.18, 0);
  ctx.quadraticCurveTo(-w * 0.2, -h * 0.26, sway * 0.42, -h * 0.48);
  ctx.quadraticCurveTo(w * 0.2, -h * 0.26, w * 0.18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 6★ Golem Quỷ Lửa — Blazing Fire Demon Golem ("Quỷ lửa rực cháy")
 * Smooth 4-phase eased fire-breath attack envelope (0..0.36 of the 4s cycle, zero snaps!):
 * - 0.00..0.11 (0.44s) CHARGE: smoothly inhales/leans back, condenses fireball in jaw
 * - 0.11..0.15 (0.16s) ERUPT: smoothly whips forward, shoots 15m cone from 0 -> full length
 * - 0.15..0.28 (0.52s) BLAST: roaring inferno torrent with ember streaks & micro-recoil
 * - 0.28..0.36 (0.32s) RECOVER: smoothly tapers cone to 0 and returns to idle breathing
 */
function drawChibiFireDemonGolem(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean
) {
  const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
  const easeInCubic = (x: number) => x * x * x;
  const easeInOutCubic = (x: number) =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  const isDying = state === 'DYING';
  const isAttacking = !isDying && (state === 'WINDUP' || state === 'STRIKE') && attackProgress < 0.36;

  let atkPhase: 'NONE' | 'CHARGE' | 'ERUPT' | 'BLAST' | 'RECOVER' = 'NONE';
  let phaseT = 0;
  if (isAttacking) {
    if (attackProgress < 0.11) {
      atkPhase = 'CHARGE';
      phaseT = attackProgress / 0.11;
    } else if (attackProgress < 0.15) {
      atkPhase = 'ERUPT';
      phaseT = (attackProgress - 0.11) / 0.04;
    } else if (attackProgress < 0.28) {
      atkPhase = 'BLAST';
      phaseT = (attackProgress - 0.15) / 0.13;
    } else {
      atkPhase = 'RECOVER';
      phaseT = (attackProgress - 0.28) / 0.08;
    }
  }

  // Continuous eased pose parameters (zero hard snaps between any adjacent phases!)
  const mouthCharge =
    atkPhase === 'CHARGE'
      ? easeOutCubic(phaseT)
      : atkPhase === 'ERUPT'
        ? 1 - phaseT
        : 0;
  const blastLenFactor =
    atkPhase === 'ERUPT'
      ? easeOutCubic(phaseT)
      : atkPhase === 'BLAST'
        ? 1
        : atkPhase === 'RECOVER'
          ? 1 - easeInOutCubic(phaseT)
          : 0;
  const jawOpen =
    atkPhase === 'CHARGE'
      ? 5.2 * easeOutCubic(phaseT)
      : atkPhase === 'ERUPT'
        ? 5.2 + 4.2 * easeOutCubic(phaseT)
        : atkPhase === 'BLAST'
          ? 9.4 + Math.sin(time * 26) * 0.5
          : atkPhase === 'RECOVER'
            ? 9.4 * (1 - easeInOutCubic(phaseT))
            : 0;

  const blastPulse = 0.5 + 0.5 * Math.sin(time * 32);
  const pulse = 0.5 + 0.5 * Math.sin(time * 6.5);
  const isWalking = !isDying && !isAttacking && state === 'WALK';
  const walkPhase = isWalking ? time * 9.5 : 0;
  const walkSwing = isWalking ? Math.sin(walkPhase) * 0.5 : 0;
  const walkBobY = isWalking ? Math.abs(Math.sin(walkPhase)) * -3.5 + 1.5 : 0;

  const lean = isDying
    ? 0.28
    : atkPhase === 'CHARGE'
      ? -0.15 * easeOutCubic(phaseT)
      : atkPhase === 'ERUPT'
        ? -0.15 + 0.34 * easeInCubic(phaseT)
        : atkPhase === 'BLAST'
          ? 0.19 + Math.sin(time * 24) * 0.015
          : atkPhase === 'RECOVER'
            ? 0.19 * (1 - easeInOutCubic(phaseT))
            : isWalking
              ? 0.1 + Math.sin(walkPhase * 2) * 0.02
              : 0;
  const lungeX =
    atkPhase === 'CHARGE'
      ? -6 * easeOutCubic(phaseT)
      : atkPhase === 'ERUPT'
        ? -6 + 16 * easeInCubic(phaseT)
        : atkPhase === 'BLAST'
          ? 10 + Math.sin(phaseT * Math.PI) * 2
          : atkPhase === 'RECOVER'
            ? 10 * (1 - easeInOutCubic(phaseT))
            : 0;
  const atkBobY =
    atkPhase === 'CHARGE'
      ? -2.2 * easeOutCubic(phaseT)
      : atkPhase === 'ERUPT'
        ? -2.2 + 5.2 * easeInCubic(phaseT)
        : atkPhase === 'BLAST'
          ? 3.0
          : atkPhase === 'RECOVER'
            ? 3.0 * (1 - easeInOutCubic(phaseT))
            : 0;
  const backArmRot =
    atkPhase === 'CHARGE'
      ? -0.35 * easeOutCubic(phaseT)
      : atkPhase === 'ERUPT'
        ? -0.35 - 0.25 * easeOutCubic(phaseT)
        : atkPhase === 'BLAST'
          ? -0.6
          : atkPhase === 'RECOVER'
            ? -0.6 * (1 - easeInOutCubic(phaseT))
            : -walkSwing * 0.6;
  const frontArmRot =
    atkPhase === 'CHARGE'
      ? -0.38 * easeOutCubic(phaseT)
      : atkPhase === 'ERUPT'
        ? -0.38 + 0.96 * easeInCubic(phaseT)
        : atkPhase === 'BLAST'
          ? 0.58 + Math.sin(time * 20) * 0.04
          : atkPhase === 'RECOVER'
            ? 0.58 * (1 - easeInOutCubic(phaseT))
            : walkSwing * 0.55;
  const breath = isDying ? 0 : Math.sin(time * 3.6) * 1.4;
  const magmaGlow = isDying
    ? 0.35
    : 1.15 + mouthCharge * 0.3 + blastLenFactor * 0.35;

  // Blazing radial heat halo behind body
  if (!isDying) {
    ctx.save();
    const auraR = 46 + pulse * 6 + blastLenFactor * 9 + mouthCharge * 5;
    ctx.fillStyle = `rgba(220, 38, 38, ${0.18 + pulse * 0.07})`;
    ctx.beginPath();
    ctx.ellipse(0, -38, auraR, auraR * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(249, 115, 22, ${0.22 + pulse * 0.08})`;
    ctx.beginPath();
    ctx.ellipse(0, -40, auraR * 0.72, auraR * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Roaring back inferno crown / mane behind silhouette
    const backFlames: [number, number, number, number][] = [
      [-23, -34, 15, 28],
      [-14, -46, 17, 36],
      [-3, -52, 19, 42],
      [9, -49, 17, 37],
      [21, -38, 15, 29],
    ];
    for (let i = 0; i < backFlames.length; i++) {
      const [fx, fy, fw, fh] = backFlames[i];
      const wave = Math.sin(time * 13 + i * 1.7) * 5;
      const boost =
        1 + blastLenFactor * 0.28 + mouthCharge * 0.16 + Math.sin(time * 17 + i) * 0.14;
      drawFlameTongue(ctx, fx, fy + walkBobY * 0.4, fw, fh * boost, wave, 1.05);
    }

    // Floating blazing ember sparks drifting upward
    for (let i = 0; i < 8; i++) {
      const cycle = (time * 0.95 + i * 0.13) % 1;
      const ex = -28 + i * 8 + Math.sin(time * 4.5 + i * 2.1) * 6;
      const ey = -18 - cycle * 74;
      const er = (1 - cycle) * 2.9 + 0.8;
      ctx.fillStyle =
        i % 3 === 0
          ? `rgba(254, 240, 138, ${(1 - cycle) * 0.95})`
          : i % 3 === 1
            ? `rgba(249, 115, 22, ${(1 - cycle) * 0.9})`
            : `rgba(239, 68, 68, ${(1 - cycle) * 0.85})`;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Fiery footstep ember glow while walking
  if (isWalking) {
    const stepWave = Math.abs(Math.sin(walkPhase));
    if (stepWave < 0.3) {
      const a = (1 - stepWave / 0.3) * 0.55;
      ctx.fillStyle = `rgba(249, 115, 22, ${a})`;
      ctx.beginPath();
      ctx.ellipse(Math.sin(walkPhase) > 0 ? 11 : -11, -1, 13, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  ctx.translate(lungeX, walkBobY + atkBobY);
  ctx.rotate(lean);

  // Back Leg
  ctx.save();
  ctx.translate(-9.5, -20);
  ctx.rotate(-walkSwing - blastLenFactor * 0.16);
  drawStoneBox(ctx, -6.5, 0, 13, 20, '#2B1614', '#5A2A20', '#160A09', 3, 2);
  drawLavaLine(
    ctx,
    [
      [-2, 4],
      [2, 10],
      [-1, 16],
    ],
    2.0,
    pulse,
    magmaGlow
  );
  drawGoldPlate(ctx, -6.5, 13, 13, 3.4, 1, 1.5);
  ctx.fillStyle = '#F97316';
  ctx.fillRect(-5, 17, 10, 2.5);
  ctx.restore();

  // Front Leg
  ctx.save();
  ctx.translate(9.5, -20);
  ctx.rotate(walkSwing + blastLenFactor * 0.16);
  drawStoneBox(ctx, -6.5, 0, 13, 20, '#381C18', '#6B3124', '#1A0B0A', 3, 2);
  drawLavaLine(
    ctx,
    [
      [2, 4],
      [-2, 10],
      [1, 16],
    ],
    2.1,
    pulse,
    magmaGlow
  );
  drawGoldPlate(ctx, -6.5, 13, 13, 3.4, 1, 1.5);
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(-5, 17, 10, 2.5);
  ctx.restore();

  // Upper Body
  ctx.save();
  ctx.translate(0, -19 + breath * 0.5);

  // Back Arm with blazing gauntlet
  ctx.save();
  ctx.translate(18.5, -30);
  ctx.rotate(backArmRot);
  drawStoneBox(ctx, -5.5, 0, 11, 19, '#2D1614', '#5C2B20', '#160A09', 3, 2);
  drawLavaLine(ctx, [[0, 4], [2, 12]], 1.9, pulse, magmaGlow);
  drawGoldPlate(ctx, -6.5, 14, 13, 4.5, 1.5, 1.6);
  drawStoneBox(ctx, -7, 18, 14, 11, '#3A1C18', '#6E3224', '#1A0B0A', 3, 2);
  if (!isDying) {
    drawFlameTongue(ctx, 2, 20, 9, 13 + pulse * 4, Math.sin(time * 16 + 1) * 3, 0.95);
  }
  ctx.restore();

  // Back Pauldron engulfed in flames
  ctx.save();
  ctx.translate(18.5, -30);
  if (!isDying) {
    drawFlameTongue(ctx, 3, -7, 13, 22 + Math.sin(time * 15) * 4, Math.sin(time * 12) * 4, 1);
  }
  drawCrystalSpike(ctx, 6, -9, 6.5, 12, 0.42, magmaGlow);
  drawStoneBox(ctx, -8.5, -8.5, 19, 13.5, '#351A16', '#6A3023', '#180B09', 3.5, 2);
  drawGoldPlate(ctx, -8.5, 1, 19, 3.6, 1, 1.4);
  ctx.restore();

  // Torso (Charred Demon Rock splitting open with raging incandescent furnace core!)
  drawStoneBox(ctx, -19, -34, 38, 35, '#351A16', '#6A3023', '#190B09', 5, 2.3);
  drawStoneBox(ctx, -12, -26, 24, 18, '#1A0908', undefined, undefined, 3, 1.7);
  ctx.fillStyle = magmaGlow > 0.4 ? '#DC2626' : '#451A1A';
  ctx.fillRect(-10, -24, 20, 14);
  ctx.fillStyle = magmaGlow > 0.4 ? '#F97316' : '#7C2D12';
  ctx.fillRect(-8.5, -22.5, 17, 11);
  ctx.fillStyle =
    magmaGlow > 0.4 ? `rgba(254, 240, 138, ${0.72 + pulse * 0.28})` : '#9A3412';
  ctx.fillRect(-6, -20.5, 12, 7.5);
  ctx.fillStyle = '#2B1512';
  ctx.fillRect(-12, -19, 24, 2.4);
  ctx.fillRect(-12, -13.5, 24, 2.2);
  ctx.fillRect(-2.2, -26, 4.4, 18);

  // Ornate dark-gold belt with blazing ruby-fire buckle
  drawGoldPlate(ctx, -17, -6, 34, 5.4, 1.5, 1.8);
  ctx.fillStyle = magmaGlow > 0.4 ? '#EF4444' : '#574942';
  ctx.fillRect(-4, -5.2, 8, 3.8);
  if (magmaGlow > 0.4) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-2, -4.4, 4, 2.2);
  }

  drawLavaLine(ctx, [[-16, -30], [-11, -24], [-14, -15]], 2.0, pulse, magmaGlow);
  drawLavaLine(ctx, [[16, -30], [11, -24], [14, -15]], 2.0, pulse, magmaGlow);
  drawLavaLine(ctx, [[-10, -32], [-4, -27]], 1.7, pulse, magmaGlow);
  drawLavaLine(ctx, [[10, -32], [4, -27]], 1.7, pulse, magmaGlow);

  // Head + Blazing Demon Crown + Swept-Back Flaming Horns + Furnace Jaw
  ctx.save();
  ctx.translate(2, -35);
  ctx.rotate(
    atkPhase === 'CHARGE'
      ? -0.14 * easeOutCubic(phaseT)
      : atkPhase === 'ERUPT'
        ? -0.14 + 0.24 * easeOutCubic(phaseT)
        : atkPhase === 'BLAST'
          ? 0.1
          : atkPhase === 'RECOVER'
            ? 0.1 * (1 - easeInOutCubic(phaseT))
            : 0
  );

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    if (!isDying) {
      drawFlameTongue(ctx, 18, -33, 9, 16 + Math.sin(time * 16 + side) * 3, side * 5, 1);
    }
    ctx.beginPath();
    ctx.moveTo(8, -22);
    ctx.quadraticCurveTo(24, -26, 22, -42);
    ctx.quadraticCurveTo(15, -31, 4, -25);
    ctx.closePath();
    ctx.fillStyle = '#2B1512';
    ctx.fill();
    ctx.strokeStyle = '#120706';
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.fillStyle = magmaGlow > 0.35 ? '#F97316' : '#574942';
    ctx.fillRect(10, -30, 5.5, 3);
    ctx.fillStyle = magmaGlow > 0.35 ? '#FEF08A' : '#78675F';
    ctx.fillRect(14, -36, 4.5, 2.5);
    ctx.restore();
  }

  const headY = -27;
  if (!isDying) {
    drawFlameTongue(ctx, -6, headY + 2, 11, 18 + Math.sin(time * 15 + 0.5) * 4, -3, 1);
    drawFlameTongue(ctx, 0, headY + 1, 14, 24 + Math.sin(time * 18) * 5, Math.sin(time * 11) * 3, 1.15);
    drawFlameTongue(ctx, 6, headY + 2, 11, 17 + Math.sin(time * 14 + 2) * 4, 3, 1);
  }
  drawStoneBox(ctx, -13.5, headY, 27, 26, '#381C18', '#6D3225', '#180B09', 4.5, 2.2);
  drawCrystalSpike(ctx, 0, headY + 1, 6, 10, 0, magmaGlow);
  drawLavaLine(
    ctx,
    [
      [-7, headY + 4],
      [0, headY + 7],
      [7, headY + 4],
    ],
    1.7,
    pulse,
    magmaGlow
  );
  drawStoneBox(ctx, -14, headY + 5.5, 28, 5.5, '#4A221B', '#7C3728', '#1C0D0B', 2, 1.6);

  for (const ex of [-7.5, 2.5]) {
    const ey = headY + 11.5;
    if (blink && !angry && blastLenFactor < 0.05) {
      ctx.fillStyle = '#F97316';
      ctx.fillRect(ex, ey + 1.5, 5, 1.8);
    } else {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(ex - 1, ey - 1, 6.8, 5.5);
      ctx.fillStyle = '#FB923C';
      ctx.fillRect(ex, ey, 4.8, 3.6);
      ctx.fillStyle = blastLenFactor > 0.1 || mouthCharge > 0.25 ? '#FFFFFF' : '#FEF08A';
      ctx.fillRect(ex + 0.8, ey + 0.6, 3.2, 2.4);
    }
  }

  ctx.fillStyle = '#120706';
  rr(ctx, -8.5, headY + 18, 18, 5 + jawOpen, 1.5);
  ctx.fill();
  if (magmaGlow > 0.35) {
    ctx.fillStyle = blastLenFactor > 0.15 ? '#FEF08A' : '#F97316';
    ctx.fillRect(-7, headY + 19, 15, 3 + jawOpen * 0.82);
  }
  if (mouthCharge > 0.04) {
    ctx.fillStyle = `rgba(249, 115, 22, ${0.4 + mouthCharge * 0.45})`;
    ctx.beginPath();
    ctx.arc(5, headY + 21 + jawOpen * 0.35, 4 + mouthCharge * 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(254, 240, 138, ${0.65 + mouthCharge * 0.35})`;
    ctx.beginPath();
    ctx.arc(5, headY + 21 + jawOpen * 0.35, 2.2 + mouthCharge * 5.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smoothly expanding & tapering 15m roaring fire breath cone!
  if (blastLenFactor > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, blastLenFactor * 1.15);
    ctx.translate(10, headY + 21);
    const len = (108 + blastPulse * 18) * blastLenFactor;
    const spread = (26 + blastPulse * 7) * (0.35 + blastLenFactor * 0.65);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.82)';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(len, -spread);
    ctx.lineTo(len + 14 * blastLenFactor, 0);
    ctx.lineTo(len, spread);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(249, 115, 22, 0.92)';
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.lineTo(len * 0.86, -spread * 0.72);
    ctx.lineTo(len * 0.96, 0);
    ctx.lineTo(len * 0.86, spread * 0.72);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(0, -2.2);
    ctx.lineTo(len * 0.62, -spread * 0.36);
    ctx.lineTo(len * 0.7, 0);
    ctx.lineTo(len * 0.62, spread * 0.36);
    ctx.lineTo(0, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, -1.2);
    ctx.lineTo(len * 0.36, -spread * 0.16);
    ctx.lineTo(len * 0.42, 0);
    ctx.lineTo(len * 0.36, spread * 0.16);
    ctx.lineTo(0, 1.2);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const t = (time * 5.6 + i * 0.21) % 1;
      const sx = 10 + t * len * 0.92;
      const sy = Math.sin(i * 2.7 + time * 14) * spread * t * 0.65;
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 + (1 - t) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // end head

  // Front Arm + Blazing Gauntlet + Flaming Pauldron
  ctx.save();
  ctx.translate(-16.5, -30);
  ctx.rotate(frontArmRot);
  drawStoneBox(ctx, -6.5, 0, 13, 21, '#381C18', '#6D3225', '#180B09', 3, 2);
  drawLavaLine(ctx, [[-2, 4], [2, 12]], 2.1, pulse, magmaGlow);
  drawCrystalSpike(ctx, -7.5, 13, 5, 10, -1.12, magmaGlow);
  drawGoldPlate(ctx, -7, 15, 14, 4.6, 1.5, 1.7);
  drawStoneBox(ctx, -7.5, 19, 15, 12, '#3A1C18', '#703324', '#180B09', 3.5, 2.1);
  drawLavaLine(ctx, [[-4.5, 24], [3.5, 26]], 2.0, pulse, magmaGlow);
  if (!isDying) {
    drawFlameTongue(ctx, -3, 20, 11, 16 + pulse * 5, Math.sin(time * 15) * 3.5, 1.05);
    drawFlameTongue(ctx, 4, 24, 8, 12 + pulse * 4, Math.sin(time * 18 + 1) * 3, 0.9);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(-16.5, -30);
  if (!isDying) {
    drawFlameTongue(ctx, -4, -7, 14, 24 + Math.sin(time * 16 + 0.8) * 5, -Math.sin(time * 12) * 4, 1.1);
  }
  drawCrystalSpike(ctx, -6, -9, 6.5, 13, -0.45, magmaGlow);
  drawStoneBox(ctx, -10.5, -8.5, 20, 14.5, '#3A1C18', '#703324', '#180B09', 3.5, 2);
  drawGoldPlate(ctx, -10.5, 1, 20, 4, 1, 1.5);
  ctx.restore();

  ctx.restore(); // end upper body
  ctx.restore(); // end lunge/bob/lean
}

/**
 * 7★ Golem Titan Lava — Commanding Molten Obsidian & Royal Gold Titan ("Titan lava uy lực")
 * Keeps all 4 rows of buttery-smooth multi-action animations:
 * - Row 1: Idle & Walk (orbiting solar-magma halo, towering back spires, stomping heavy steps)
 * - Row 2: Basic Attack Swing & Push (Wind-up magma vortex fist -> Heavy Swing arc -> Impact starburst -> Steam Recover)
 * - Row 3: Death / Defeat (Stagger -> Crumble kneel -> Collapse obsidian rubble pile)
 * - Row 4: 7★ Special Summon (Lightning arms raised -> Earth Shatter dual slam)
 */
export function drawChibiTitanGolem(
  ctx: CanvasRenderingContext2D,
  time: number,
  state: ActorAnimState,
  attackProgress: number,
  angry: boolean,
  blink: boolean,
  deathProgress = 0,
  summonProgress = 0,
  star = 7
) {
  if (star <= 6) {
    drawChibiFireDemonGolem(ctx, time, state, attackProgress, angry, blink);
    return;
  }
  const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
  const easeInCubic = (x: number) => x * x * x;
  const easeInOutCubic = (x: number) =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  const isDying = state === 'DYING';
  const dp = isDying ? Math.max(0, Math.min(1, deathProgress)) : 0;
  const sp = Math.max(0, Math.min(1, summonProgress));
  const isSummoning = !isDying && sp > 0 && sp < 1;

  const summonPhase: 'NONE' | 'LIGHTNING' | 'SLAM' = isSummoning
    ? sp < 0.54
      ? 'LIGHTNING'
      : 'SLAM'
    : 'NONE';

  if (isDying && dp >= 0.66) {
    const shatterT = (dp - 0.66) / 0.34;
    drawRubbleCollapse(ctx, time, shatterT);
    return;
  }

  const staggerT = isDying ? Math.min(1, dp / 0.28) : 0;
  const crumbleT = isDying ? Math.max(0, Math.min(1, (dp - 0.28) / 0.36)) : 0;
  const kneel = crumbleT > 0 ? easeOutCubic(crumbleT) : 0;

  const magmaGlow = isDying
    ? Math.max(0.28, 1 - dp * 0.85)
    : summonPhase === 'LIGHTNING'
      ? 1.55
      : 1.15;
  const pulse = 0.5 + 0.5 * Math.sin(time * 4.4);

  const isWalking = !isDying && !isSummoning && state === 'WALK';
  const breath = isDying || isSummoning ? 0 : Math.sin(time * 3.1) * 1.8;
  const walkPhase = isWalking ? time * 5.2 : 0;
  const walkSwing = isWalking ? Math.sin(walkPhase) * 0.4 : 0;
  const walkBobY = isWalking ? Math.abs(Math.sin(walkPhase)) * -3.6 + 1.8 : 0;
  const walkLean = isWalking ? 0.05 + Math.sin(walkPhase * 2) * 0.02 : 0;

  // Crisp, snappy attack envelope inside the first 22.5% of the 6s cycle (0..1.35s)
  const isAttacking =
    !isDying && !isSummoning && (state === 'WINDUP' || state === 'STRIKE') && attackProgress < 0.225;
  let atkPhase: 'NONE' | 'WINDUP' | 'SWING' | 'IMPACT' | 'RECOVER' = 'NONE';
  let phaseT = 0;
  if (isAttacking) {
    if (attackProgress < 0.085) {
      atkPhase = 'WINDUP';
      phaseT = attackProgress / 0.085;
    } else if (attackProgress < 0.118) {
      atkPhase = 'SWING';
      phaseT = (attackProgress - 0.085) / 0.033;
    } else if (attackProgress < 0.15) {
      atkPhase = 'IMPACT';
      phaseT = (attackProgress - 0.118) / 0.032;
    } else {
      atkPhase = 'RECOVER';
      phaseT = (attackProgress - 0.15) / 0.075;
    }
  }

  // ===== SUMMON LIGHTNING AURA & EARTH SHATTER CRACKS =====
  if (summonPhase === 'LIGHTNING') {
    ctx.save();
    const auraAlpha = 0.3 + Math.sin(time * 28) * 0.1;
    ctx.fillStyle = `rgba(250, 204, 21, ${auraAlpha * 0.7})`;
    ctx.beginPath();
    ctx.ellipse(0, -46, 56, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(254, 240, 138, ${auraAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, -46, 32, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2.8;
    for (const side of [-1, 1]) {
      const jitter = Math.sin(time * 40 + side) * 4;
      ctx.beginPath();
      ctx.moveTo(side * 24, -84);
      ctx.lineTo(side * (35 + jitter), -58);
      ctx.lineTo(side * 27, -42);
      ctx.lineTo(side * (39 - jitter), -18);
      ctx.lineTo(side * 29, -2);
      ctx.stroke();
    }
    ctx.restore();
  } else if (summonPhase === 'SLAM') {
    const slamT = Math.min(1, (sp - 0.54) / 0.35);
    const slamEase = easeOutCubic(slamT);
    ctx.save();
    ctx.strokeStyle = '#140E0D';
    ctx.lineWidth = 3.4;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 16, -2);
      ctx.lineTo(dir * (30 + slamEase * 20), 4);
      ctx.lineTo(dir * (44 + slamEase * 26), -1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dir * 26, 2);
      ctx.lineTo(dir * (38 + slamEase * 16), 8);
      ctx.stroke();
    }
    const glowFade = 1 - slamEase * 0.65;
    ctx.fillStyle = `rgba(249, 115, 22, ${0.46 * glowFade})`;
    ctx.beginPath();
    ctx.ellipse(0, -2, 44 + slamEase * 20, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(254, 240, 138, ${0.76 * glowFade})`;
    ctx.beginPath();
    ctx.ellipse(0, -2, 26 + slamEase * 11, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const dist = 26 + ((i * 7) % 18) + slamEase * 24;
      const lift = Math.sin(slamT * Math.PI) * (16 + (i % 3) * 10);
      drawStoneBox(ctx, side * dist - 3, -6 - lift, 6.5, 5, '#3A2B28', '#6B4F46', '#140E0D', 1, 1.3);
    }
    ctx.restore();
  }

  // ===== MAJESTIC ORBITING SOLAR-MAGMA HALO & HEAT AURA BEHIND TITAN =====
  if (!isDying) {
    ctx.save();
    ctx.translate(0, -48 + kneel * 12 + breath * 0.35);
    // Warm volcanic radiance behind broad shoulders
    ctx.fillStyle = `rgba(234, 88, 12, ${0.14 + pulse * 0.06})`;
    ctx.beginPath();
    ctx.ellipse(0, 2, 44, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ancient golden volcanic sun-ring hovering behind Titan crown
    const haloR = summonPhase === 'LIGHTNING' ? 35 : 30 + pulse * 1.5;
    ctx.strokeStyle =
      summonPhase === 'LIGHTNING'
        ? '#FEF08A'
        : `rgba(251, 191, 36, ${0.65 + pulse * 0.25})`;
    ctx.lineWidth = summonPhase === 'LIGHTNING' ? 4 : 3;
    ctx.beginPath();
    ctx.arc(0, -4, haloR, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();
    ctx.strokeStyle = `rgba(249, 115, 22, ${0.5 + pulse * 0.25})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -4, haloR + 4.5, Math.PI * 0.92, Math.PI * 2.08);
    ctx.stroke();
    // 5 orbiting golden rune shards around halo arc
    for (let i = 0; i < 5; i++) {
      const ang = Math.PI * (1.05 + i * 0.225) + Math.sin(time * 1.6 + i) * 0.04;
      const rx = Math.cos(ang) * (haloR + 2);
      const ry = -4 + Math.sin(ang) * (haloR + 2);
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(ang + Math.PI / 2);
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#F97316';
      ctx.strokeStyle = '#140E0D';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(3, 0);
      ctx.lineTo(0, 4);
      ctx.lineTo(-3, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Soft rising steam/lava ember plumes on Idle, Recover & Stagger
  if (!isSummoning && (state === 'IDLE' || atkPhase === 'RECOVER' || isDying)) {
    ctx.save();
    const isRecover = atkPhase === 'RECOVER';
    const count = isRecover ? 5 : 4;
    for (let i = 0; i < count; i++) {
      const cycle = (time * (isRecover ? 1.3 : 0.85) + i * (1 / count)) % 1;
      const sx = -24 + i * (48 / Math.max(1, count - 1)) + Math.sin(time * 2.8 + i) * 4;
      const sy = -62 + kneel * 16 - cycle * (isRecover ? 36 : 28);
      const sr = isRecover ? 4 + cycle * 9 : 2.2 + (1 - cycle) * 2.2;
      const alpha = (1 - cycle) * (isRecover ? 0.44 : 0.82);
      ctx.fillStyle = isRecover
        ? `rgba(226, 232, 240, ${alpha})`
        : i % 2 === 0
          ? `rgba(254, 240, 138, ${alpha})`
          : `rgba(249, 115, 22, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Heavy molten footstep shock dust on Walk footfalls
  if (isWalking) {
    const stepWave = Math.abs(Math.sin(walkPhase));
    if (stepWave < 0.26) {
      const a = (1 - stepWave / 0.26) * 0.48;
      ctx.fillStyle = `rgba(249, 115, 22, ${a * 0.8})`;
      ctx.beginPath();
      ctx.ellipse(Math.sin(walkPhase) > 0 ? 13 : -13, -1, 13, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Unified smooth body vertical drop, lunge & lean (zero discontinuous snap-jumps!)
  const staggerJitter = isDying && dp < 0.28 ? Math.sin(time * 52) * 2.4 * (1 - staggerT * 0.3) : 0;
  const slamCrouch =
    summonPhase === 'SLAM'
      ? 14 * easeOutCubic(Math.min(1, (sp - 0.54) / 0.22))
      : summonPhase === 'LIGHTNING'
        ? -2 * Math.sin(sp * Math.PI)
        : 0;
  const atkBobY =
    atkPhase === 'WINDUP'
      ? -2.5 * easeOutCubic(phaseT)
      : atkPhase === 'SWING'
        ? 6 * easeInCubic(phaseT)
        : atkPhase === 'IMPACT'
          ? 6 * (1 - phaseT * 0.25)
          : atkPhase === 'RECOVER'
            ? 4.5 * (1 - easeInOutCubic(phaseT))
            : 0;
  const atkLungeX =
    atkPhase === 'WINDUP'
      ? -6 * easeOutCubic(phaseT)
      : atkPhase === 'SWING'
        ? -6 + 18 * easeInCubic(phaseT)
        : atkPhase === 'IMPACT'
          ? 12 + 3 * Math.sin(phaseT * Math.PI)
          : atkPhase === 'RECOVER'
            ? 12 * (1 - easeInOutCubic(phaseT))
            : 0;
  const torsoDropY = kneel * 16 + slamCrouch + walkBobY + atkBobY;
  const torsoLean = isDying
    ? kneel * 0.28 - (1 - kneel) * 0.1 * staggerT
    : summonPhase === 'SLAM'
      ? 0.24 * easeOutCubic(Math.min(1, (sp - 0.54) / 0.25))
      : atkPhase === 'WINDUP'
        ? -0.18 * easeOutCubic(phaseT)
        : atkPhase === 'SWING'
          ? -0.18 + 0.42 * easeInCubic(phaseT)
          : atkPhase === 'IMPACT'
            ? 0.24 - 0.04 * phaseT
            : atkPhase === 'RECOVER'
              ? 0.2 * (1 - easeInOutCubic(phaseT))
              : walkLean;

  ctx.save();
  ctx.translate(staggerJitter + atkLungeX, 0);

  // ===== ARMORED TITAN LEGS (heavy obsidian greaves + royal gold knee guards + wide sabatons) =====
  // Back Leg
  ctx.save();
  if (isDying && kneel > 0.02) {
    ctx.translate(-10.5 - kneel * 6, -20 + kneel * 8);
    ctx.rotate(kneel * 1.1);
    drawStoneBox(ctx, -6.5, 0, 13, 13, '#211817', '#402F2A', '#100B0A', 3, 2);
    drawStoneBox(ctx, -7, 10, 14, 11, '#211817', '#402F2A', '#100B0A', 3, 2);
  } else {
    const legAngle =
      summonPhase === 'SLAM'
        ? -0.32
        : atkPhase === 'SWING'
          ? -0.32 * easeInCubic(phaseT)
          : atkPhase === 'IMPACT'
            ? -0.32
            : atkPhase === 'RECOVER'
              ? -0.32 * (1 - easeInOutCubic(phaseT))
              : -walkSwing;
    ctx.translate(-11.5, -21 + slamCrouch * 0.35 + walkBobY * 0.35);
    ctx.rotate(legAngle);
    drawStoneBox(ctx, -7, 0, 14, 14, '#241A19', '#4A3631', '#120C0B', 3, 2);
    drawLavaLine(
      ctx,
      [
        [-2, 3],
        [2, 9],
      ],
      1.7,
      pulse,
      magmaGlow
    );
    drawStoneBox(ctx, -7.5, 11, 15, 10.5, '#2E2220', '#543E38', '#140E0D', 3, 2);
    drawGoldPlate(ctx, -7, 9.5, 14, 4, 1.2, 1.5);
    drawGoldPlate(ctx, -7.5, 16.5, 15, 3.2, 1, 1.4);
  }
  ctx.restore();

  // Front Leg
  ctx.save();
  if (isDying && kneel > 0.02) {
    ctx.translate(10.5 + kneel * 2, -20 + kneel * 6);
    ctx.rotate(-kneel * 0.68);
    drawStoneBox(ctx, -7, 0, 14, 12, '#2E2220', '#5A423B', '#140E0D', 3, 2);
    ctx.save();
    ctx.translate(0, 10);
    ctx.rotate(kneel * 0.68);
    drawStoneBox(ctx, -7, 0, 14, 11, '#2E2220', '#5A423B', '#140E0D', 3, 2);
    drawGoldPlate(ctx, -6.5, 6, 14, 3.5, 1, 1.4);
    ctx.restore();
  } else {
    const legAngle =
      summonPhase === 'SLAM'
        ? 0.32
        : atkPhase === 'SWING'
          ? 0.3 * easeInCubic(phaseT)
          : atkPhase === 'IMPACT'
            ? 0.3
            : atkPhase === 'RECOVER'
              ? 0.3 * (1 - easeInOutCubic(phaseT))
              : walkSwing;
    ctx.translate(11.5, -21 + slamCrouch * 0.35 + walkBobY * 0.35);
    ctx.rotate(legAngle);
    drawStoneBox(ctx, -7, 0, 14, 14, '#2E2220', '#5A423B', '#140E0D', 3, 2);
    drawLavaLine(
      ctx,
      [
        [1, 3],
        [-2, 9],
      ],
      1.7,
      pulse,
      magmaGlow
    );
    drawStoneBox(ctx, -7.5, 11, 15.5, 10.5, '#352724', '#634840', '#140E0D', 3, 2);
    drawGoldPlate(ctx, -7, 9.5, 14.5, 4.2, 1.2, 1.5);
    drawGoldPlate(ctx, -7.5, 16.5, 15.5, 3.4, 1, 1.5);
  }
  ctx.restore();

  // ===== UPPER BODY GROUP =====
  ctx.save();
  ctx.translate(0, -21 + torsoDropY + breath * 0.55);
  ctx.rotate(torsoLean);

  // Back Volcanic Spine Crystals erupting behind shoulders
  drawCrystalSpike(ctx, -12, -36, 7.5, 16, -0.35, magmaGlow);
  drawCrystalSpike(ctx, 13, -36, 7.5, 16, 0.35, magmaGlow);

  // Back Arm
  ctx.save();
  const backArmRot =
    summonPhase === 'LIGHTNING'
      ? -2.35
      : summonPhase === 'SLAM'
        ? -0.22
        : isDying
          ? -0.2 + kneel * 0.35
          : atkPhase === 'WINDUP'
            ? -0.52 * easeOutCubic(phaseT)
            : atkPhase === 'SWING'
              ? -0.52 + 1.08 * easeInCubic(phaseT)
              : atkPhase === 'IMPACT'
                ? 0.56
                : atkPhase === 'RECOVER'
                  ? 0.56 * (1 - easeInOutCubic(phaseT))
                  : -walkSwing * 0.65;
  ctx.translate(20, -32);
  ctx.rotate(backArmRot);
  drawGolemArm(ctx, 1, time, magmaGlow, false, false);
  ctx.restore();

  // Back Pauldron
  ctx.save();
  ctx.translate(20, -32);
  drawPauldron(ctx, 1, time, magmaGlow);
  ctx.restore();

  // ===== COLOSSAL OBSIDIAN & ROYAL-GOLD TORSO =====
  // Broad upper chestplate silhouette
  drawStoneBox(ctx, -22, -39, 44, 39, '#2B2120', '#543E38', '#140E0D', 6, 2.5);
  // Chiseled angled breastplate wings
  drawStoneBox(ctx, -19, -35, 16, 15, '#352724', '#634840', '#18100F', 3, 1.7);
  drawStoneBox(ctx, 3, -35, 16, 15, '#352724', '#634840', '#18100F', 3, 1.7);
  // Ornate royal-gold collar gorget framing head
  drawGoldPlate(ctx, -16, -40, 32, 5.2, 2, 1.8);

  // Iconic pulsing Solar-Magma Heart Reactor embedded in center of chest!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, -33);
  ctx.lineTo(9, -24);
  ctx.lineTo(0, -14);
  ctx.lineTo(-9, -24);
  ctx.closePath();
  ctx.fillStyle = '#140B0A';
  ctx.fill();
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 2.1;
  ctx.stroke();
  if (magmaGlow > 0.3) {
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(6.2, -24);
    ctx.lineTo(0, -17);
    ctx.lineTo(-6.2, -24);
    ctx.closePath();
    ctx.fillStyle = '#EA580C';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -27.5);
    ctx.lineTo(3.6, -24);
    ctx.lineTo(0, -20);
    ctx.lineTo(-3.6, -24);
    ctx.closePath();
    ctx.fillStyle = `rgba(254, 240, 138, ${0.75 + pulse * 0.25})`;
    ctx.fill();
  }
  ctx.restore();

  // Branching white-gold lava rivers radiating from Titan Heart Reactor
  drawLavaLine(
    ctx,
    [
      [0, -14],
      [-2, -9],
      [1, -6],
    ],
    2.4,
    pulse,
    magmaGlow
  );
  drawLavaLine(
    ctx,
    [
      [-9, -24],
      [-15, -28],
      [-19, -22],
    ],
    2.0,
    pulse,
    magmaGlow
  );
  drawLavaLine(
    ctx,
    [
      [9, -24],
      [15, -28],
      [19, -22],
    ],
    2.0,
    pulse,
    magmaGlow
  );
  drawLavaLine(
    ctx,
    [
      [-6, -18],
      [-14, -13],
    ],
    1.7,
    pulse,
    magmaGlow
  );
  drawLavaLine(
    ctx,
    [
      [6, -18],
      [14, -13],
    ],
    1.7,
    pulse,
    magmaGlow
  );

  // Heavy royal-gold waist belt + armored hip tassets (gives heroic titan silhouette!)
  drawGoldPlate(ctx, -20, -7, 40, 6.5, 2, 2);
  // Center waist tasset banner
  drawStoneBox(ctx, -6, -1, 12, 10, '#2B2120', '#543E38', '#140E0D', 2, 1.7);
  drawGoldPlate(ctx, -4.5, 1, 9, 6.5, 1.2, 1.4);
  ctx.fillStyle = magmaGlow > 0.3 ? '#F97316' : '#574942';
  ctx.fillRect(-2, 2.5, 4, 3.5);
  // Side armored hip faulds
  for (const sx of [-19, 9]) {
    drawStoneBox(ctx, sx, -1.5, 10, 8, '#2E2220', '#5A423B', '#140E0D', 2, 1.6);
    drawGoldPlate(ctx, sx, 4, 10, 2.6, 1, 1.2);
  }
  // Center belt buckle gem
  drawStoneBox(ctx, -5.5, -8.5, 11, 9, '#241A19', '#4D3833', '#120C0B', 2, 1.6);
  ctx.fillStyle = magmaGlow > 0.3 ? '#FEF08A' : '#574942';
  ctx.fillRect(-2.5, -5.5, 5, 3);

  // ===== MAJESTIC CROWNED TITAN HEAD =====
  ctx.save();
  ctx.translate(1, -40 + (isDying ? kneel * 3.5 : breath * 0.25));
  ctx.rotate(
    isDying
      ? kneel * 0.26
      : summonPhase === 'LIGHTNING'
        ? -0.08
        : atkPhase === 'IMPACT'
          ? 0.08
          : isWalking
            ? Math.sin(walkPhase * 2) * -0.03
            : 0
  );

  // 5-spire towering volcanic crystal crown!
  drawCrystalSpike(ctx, -11, -24, 5.5, 10, -0.42, magmaGlow);
  drawCrystalSpike(ctx, 11, -24, 5.5, 10, 0.42, magmaGlow);
  drawCrystalSpike(ctx, -6, -27, 6.8, 13.5, -0.2, magmaGlow);
  drawCrystalSpike(ctx, 6, -27, 6.8, 13.5, 0.2, magmaGlow);
  drawCrystalSpike(ctx, 0, -28, 8.8, 18.5, 0, magmaGlow);
  // Royal-gold diadem band across forehead
  drawGoldPlate(ctx, -12.5, -28.5, 25, 5, 1.5, 1.8);

  const headY = -27;
  // Angular carved obsidian helm
  drawStoneBox(ctx, -13.5, headY, 27, 26, '#2E2220', '#5A423B', '#140E0D', 4.5, 2.3);
  // Sculpted angular royal-gold brow visor
  drawStoneBox(ctx, -14.5, headY + 5, 29, 6, '#3D2D29', '#6B4F46', '#160F0E', 2, 1.8);
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(-13, headY + 5.5, 26, 2);
  drawLavaLine(
    ctx,
    [
      [-11, headY + 13],
      [-6.5, headY + 18.5],
    ],
    1.5,
    pulse,
    magmaGlow
  );
  drawLavaLine(
    ctx,
    [
      [11, headY + 13],
      [6.5, headY + 18.5],
    ],
    1.5,
    pulse,
    magmaGlow
  );

  // Fierce blazing slit eyes
  const isRoar = summonPhase === 'LIGHTNING';
  for (const ex of [-7.5, 2.5]) {
    const ey = headY + 11.5;
    if (blink && !angry && !isRoar) {
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(ex, ey + 1.5, 5, 1.8);
    } else {
      ctx.fillStyle = isRoar ? '#FFFFFF' : '#EA580C';
      ctx.fillRect(ex - 0.8, ey - 0.6, 6.2, 4.8);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(ex + 0.5, ey + 0.5, 3.8, 2.6);
    }
  }

  // Roaring furnace jaw vent
  const mouthOpen = isRoar ? 6 : isDying ? 3.5 : 3;
  ctx.fillStyle = '#120C0B';
  rr(ctx, -8, headY + 18, 16, mouthOpen + 1.5, 1.5);
  ctx.fill();
  ctx.fillStyle = isRoar ? '#FFFFFF' : magmaGlow > 0.35 ? '#F97316' : '#7C2D12';
  ctx.fillRect(-6.5, headY + 19, 13, mouthOpen - 0.4);
  if (isRoar || (!isDying && magmaGlow >= 0.8)) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(-4.5, headY + 19.5, 9, Math.max(1.2, mouthOpen - 1.6));
  }
  ctx.restore();

  // ===== FRONT GIANT ARM & PAULDRON (smooth continuous curves, zero snap-jump!) =====
  let frontArmRot = walkSwing * 0.58;
  let frontArmX = 0;

  if (summonPhase === 'LIGHTNING') {
    frontArmRot = 2.35;
  } else if (summonPhase === 'SLAM') {
    frontArmRot = 0.22;
  } else if (isDying) {
    frontArmRot = -0.3 + kneel * 0.35;
    frontArmX = kneel * 6;
  } else if (atkPhase === 'WINDUP') {
    const e = easeOutCubic(phaseT);
    frontArmRot = 1.72 * e;
    frontArmX = -9 * e;
  } else if (atkPhase === 'SWING') {
    const e = easeInCubic(phaseT);
    frontArmRot = 1.72 - 3.32 * e;
    frontArmX = -9 + 25 * e;
  } else if (atkPhase === 'IMPACT') {
    const bounce = Math.sin(phaseT * Math.PI) * 0.08;
    frontArmRot = -1.6 + bounce;
    frontArmX = 16 - phaseT * 2;
  } else if (atkPhase === 'RECOVER') {
    const e = easeInOutCubic(phaseT);
    frontArmRot = -1.6 * (1 - e);
    frontArmX = 14 * (1 - e);
  }

  // Front Sweeping Fiery Crescent Trail during Heavy Swing!
  if (atkPhase === 'SWING') {
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, Math.sin(phaseT * Math.PI * 0.85));
    ctx.strokeStyle = 'rgba(234, 88, 12, 0.92)';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(8, -22, 48, 2.2, 0.1, true);
    ctx.stroke();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(8, -22, 50, 2.1, 0.15, true);
    ctx.stroke();
    ctx.restore();
  }

  // Bright Jagged Impact Starburst during Impact!
  if (atkPhase === 'IMPACT') {
    ctx.save();
    const fade = 1 - phaseT;
    ctx.globalAlpha = fade;
    ctx.translate(48, -24);
    ctx.scale(0.85 + phaseT * 0.4, 0.85 + phaseT * 0.4);
    const spikes = 10;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? 24 + (i % 4 === 0 ? 9 : 0) : 10;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = '#F97316';
    ctx.fill();
    ctx.scale(0.66, 0.66);
    ctx.fillStyle = '#FEF08A';
    ctx.fill();
    ctx.scale(0.5, 0.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(-18.5 + frontArmX, -32);
  ctx.rotate(frontArmRot);
  drawGolemArm(ctx, -1, time, magmaGlow, atkPhase === 'WINDUP', true);
  ctx.restore();

  ctx.save();
  ctx.translate(-18.5 + frontArmX * 0.35, -32);
  drawPauldron(ctx, -1, time, magmaGlow);
  ctx.restore();

  if (isDying && dp > 0.1) {
    for (let i = 0; i < 4; i++) {
      const rx = -22 + i * 16;
      const ry = -38 + ((dp * 95 + i * 19) % 44);
      drawStoneBox(ctx, rx, ry, 5, 4, '#3A2B28', '#6B4F46', '#140E0D', 1, 1.1);
    }
  }

  ctx.restore(); // end upper body group
  ctx.restore(); // end stagger jitter / lunge
}
