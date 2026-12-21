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

/** Crisp blocky obsidian-magma voxel box with top highlight, shade & dark ink outline */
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
    const hh = Math.max(2.2, Math.min(5, h * 0.22));
    ctx.fillRect(x + 1.4, y + 1.4, Math.max(2, w - 2.8), hh);
  }
  ctx.stroke();
}

/**
 * 6★ Rùa Thủ thành — Ancient Magma Turtle + Dorsal Laser Cannon & AA Missile Pods (Kích thước 5, Hỗ trợ)
 * - Colossal cracked basalt-obsidian shell glowing with pulsing molten magma fissures
 * - Heavy turret-mounted Plasma Laser Cannon on back with visible 10s charge-up coils & recoil
 * - Twin side-mounted Anti-Air Missile Pods (passive: blocks 40% damage targeting ally base, non-stacking)
 * - Wise elder turtle head ("Cụ rùa") with glowing magma rune eyes & ash-stone beard crest
 * - Upside-down volcanic shell defeat pose
 */
export function drawChibiRuaThuThanh(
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
  const isWindup = !isDying && state === 'WINDUP';
  const isStrike = !isDying && state === 'STRIKE';

  // Continuous 5s cannon charge envelope:
  // 0.00..0.72 WINDUP (visible escalating plasma charge inside cannon coils & muzzle!)
  // 0.72..0.77 FIRE   (peak recoil + blazing muzzle flare)
  // 0.77..0.88 VENT   (smooth barrel recovery)
  let chargeLevel = 0.22 + Math.sin(time * 2.8) * 0.08;
  let recoilX = 0;
  let muzzleFlare = 0;
  let bodyRecoil = 0;

  if (isWindup) {
    chargeLevel = Math.max(0.15, Math.min(1, attackProgress / 0.72));
    if (chargeLevel > 0.65) {
      // Intense pre-fire tremble when nearly charged
      bodyRecoil = Math.sin(time * 42) * 1.1 * ((chargeLevel - 0.65) / 0.35);
    }
  } else if (isStrike) {
    const t = Math.max(0, Math.min(1, (attackProgress - 0.72) / 0.16));
    if (t < 0.32) {
      const k = easeOutCubic(t / 0.32);
      recoilX = -12 * k;
      bodyRecoil = -4.8 * k;
      muzzleFlare = 1.1 - k * 0.15;
      chargeLevel = 1;
    } else {
      const k = easeInOutCubic((t - 0.32) / 0.68);
      recoilX = -12 * (1 - k);
      bodyRecoil = -4.8 * (1 - k);
      muzzleFlare = Math.max(0, 0.95 * (1 - k));
      chargeLevel = Math.max(0.25, 1 - k * 0.75);
    }
  }

  // Slow venerable magma-fortress stride (5m/s)
  const walkFreq = 6.2;
  const walkWave = isWalking ? Math.sin(time * walkFreq) : 0;
  const walkBob = isWalking ? Math.abs(walkWave) * -2.6 : 0;
  const idleBob = !isDying && !isWalking ? Math.sin(time * 1.9) * 1.0 : 0;
  const bodyTilt = isWalking ? walkWave * 0.032 : 0;

  const dp = isDying ? Math.max(0, Math.min(1, deathProgress)) : 0;
  const flipRot = isDying ? -Math.PI * easeOutCubic(Math.min(1, dp * 1.55)) : 0;
  const flipY = isDying ? -26 * Math.sin(Math.min(1, dp * 1.55) * Math.PI * 0.5) : 0;

  const magmaPulse = 0.68 + Math.sin(time * 3.8) * 0.32;

  ctx.save();
  ctx.translate(bodyRecoil, walkBob + idleBob + flipY);
  ctx.rotate(isDying ? flipRot : bodyTilt);

  // Subtle defensive AA-shield aura halo behind shell when alive
  if (!isDying) {
    ctx.save();
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.14 + Math.sin(time * 2.4) * 0.06})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, -34, 52, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Cracked obsidian stubby tail with magma tip
  ctx.save();
  ctx.translate(-39, -15);
  drawBox(ctx, -8, -4, 12, 8.5, '#292524', '#57534E', '#0C0A09', 2, 2.1);
  ctx.fillStyle = '#F97316';
  ctx.fillRect(-6.5, -1.6, 3.2, 3.2);
  ctx.restore();

  // Back heavy volcanic pillar legs
  ctx.save();
  ctx.translate(-25, -12.5);
  ctx.rotate((isWalking ? -walkWave * 0.24 : 0) + (isDying ? Math.sin(time * 7) * 0.18 : 0));
  drawBox(ctx, -11.5, 0, 20, 14, '#1C1917', '#44403C', '#09090B', 3.2, 2.3);
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(-3, 4.5, 6, 2);
  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(5.2, 10.2, 3.2, 3);
  ctx.restore();

  ctx.save();
  ctx.translate(22, -12.5);
  ctx.rotate((isWalking ? walkWave * 0.24 : 0) + (isDying ? -Math.sin(time * 7) * 0.18 : 0));
  drawBox(ctx, -8, 0, 21, 14, '#1C1917', '#44403C', '#09090B', 3.2, 2.3);
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(-1, 4.5, 6, 2);
  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(9.2, 10.2, 3.2, 3);
  ctx.restore();

  // ===== COLOSSAL MAGMA-OBSIDIAN SHELL =====
  // Scorched basalt-amber plastron underbelly
  drawBox(ctx, -40, -25, 80, 17.5, '#57534E', '#A8A29E', '#1C1917', 5.5, 2.5);
  // Glowing lava seams in plastron
  ctx.fillStyle = `rgba(249, 115, 22, ${0.75 * magmaPulse})`;
  ctx.fillRect(-18, -22, 2.5, 12);
  ctx.fillRect(0, -22.5, 2.5, 12.5);
  ctx.fillRect(18, -22, 2.5, 12);

  // Main fortified volcanic carapace dome
  drawBox(ctx, -41.5, -51.5, 83, 29, '#292524', '#57534E', '#0C0A09', 8.5, 2.7);
  // Molten lava armor skirt border rim
  drawBox(ctx, -43, -27.5, 86, 6.2, '#EA580C', '#FDE047', '#9A3412', 2.4, 2.1);

  // Glowing pulsing magma fissure network across the stone shell
  ctx.save();
  ctx.strokeStyle = `rgba(249, 115, 22, ${0.82 * magmaPulse})`;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -29);
  ctx.lineTo(-22, -39);
  ctx.lineTo(-10, -34);
  ctx.lineTo(0, -45);
  ctx.lineTo(14, -36);
  ctx.lineTo(28, -42);
  ctx.moveTo(-10, -34);
  ctx.lineTo(-4, -27);
  ctx.moveTo(14, -36);
  ctx.lineTo(19, -27);
  ctx.stroke();

  ctx.strokeStyle = `rgba(254, 240, 138, ${0.85 * magmaPulse})`;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();

  // Upper volcanic bastion terrace (platform holding the Laser Cannon!)
  drawBox(ctx, -31, -60, 62, 13, '#334155', '#64748B', '#0F172A', 4.5, 2.4);

  // ===== SIDE-MOUNTED ANTI-AIR MISSILE PODS (Passive: 40% base dmg shield) =====
  ctx.save();
  ctx.translate(-22, -49);
  drawBox(ctx, -11, -13, 21, 13, '#475569', '#94A3B8', '#1E293B', 2.6, 2);
  // 4 mini AA interceptor warhead tips peeking out
  for (const mx of [-7.5, -2.5, 2.5, 6.8]) {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(mx - 1.5, -16.5, 3, 4.2);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(mx - 1.5, -13.5, 3, 2.5);
  }
  // Tiny cyan radar light blinking
  ctx.fillStyle = Math.sin(time * 6) > 0 ? '#38BDF8' : '#0284C7';
  ctx.beginPath();
  ctx.arc(-6, -6.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ===== DORSAL VOLCANIC SIEGE MORTAR (Fires parabolic magma shells, 30m AoE!) =====
  ctx.save();
  ctx.translate(4, -62);

  // Heavy iron elevation cradle & baseplate
  drawBox(ctx, -18, -7, 36, 13, '#1E293B', '#475569', '#090D16', 3, 2.2);
  // Hydraulic rear recoil piston
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.lineTo(2, -16);
  ctx.stroke();

  // Elevated thick mortar tube rotating upward ~-42°
  ctx.save();
  const mortarRecoil = recoilX * 0.85;
  ctx.translate(-2 + Math.cos(-0.74) * mortarRecoil, -10 + Math.sin(-0.74) * mortarRecoil);
  ctx.rotate(-0.74);

  // Heavy furnace breech chamber
  drawBox(ctx, -14, -10.5, 22, 21, '#292524', '#57534E', '#0C0A09', 4, 2.3);
  // Glowing lava core charge window in breech
  ctx.fillStyle = '#0C0A09';
  ctx.fillRect(-9, -6, 11, 12);
  ctx.fillStyle = chargeLevel > 0.8 ? '#FEF08A' : chargeLevel > 0.5 ? '#FB923C' : '#EA580C';
  ctx.fillRect(-8, -5, Math.max(2, 9 * chargeLevel), 10);

  // Stubby heavy siege mortar barrel
  drawBox(ctx, 6, -8.5, 28, 17, '#475569', '#94A3B8', '#1E293B', 2.4, 2.3);

  // 2 glowing magma reinforcement bands wrapping around mortar barrel
  for (let c = 0; c < 2; c++) {
    const cx = 12 + c * 9.5;
    const bandOn = chargeLevel >= (c + 1) * 0.35;
    ctx.fillStyle = bandOn ? (chargeLevel > 0.85 ? '#FEF08A' : '#F97316') : '#1E293B';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx, -10.2, 4.4, 20.4);
    ctx.strokeRect(cx, -10.2, 4.4, 20.4);
  }

  // Thick flared siege mortar muzzle lip
  drawBox(ctx, 31, -11, 6.5, 22, '#334155', '#CBD5E1', '#0F172A', 2, 2.2);
  // Dark bore interior glowing with hot magma before shot
  ctx.fillStyle = chargeLevel > 0.6 ? '#EA580C' : '#090D16';
  ctx.fillRect(35.2, -7.2, 2.5, 14.4);

  // Hot muzzle smoke / molten launch flare when firing
  if (!isDying && (chargeLevel > 0.45 || muzzleFlare > 0.05)) {
    const orbR = 4 + (chargeLevel > 0.45 ? (chargeLevel - 0.45) * 10 : 0) + muzzleFlare * 14;
    const grad = ctx.createRadialGradient(40, 0, 1, 40, 0, orbR * 1.45);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.42, '#FEF08A');
    grad.addColorStop(0.75, 'rgba(249, 115, 22, 0.72)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(40, 0, orbR * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end elevated mortar tube
  ctx.restore(); // end mortar mount

  // ===== FRONT HEAVY LAVA-ARMORED PILLAR LEGS =====
  ctx.save();
  ctx.translate(-27, -11);
  ctx.rotate((isWalking ? walkWave * 0.28 : -0.02) + (isDying ? Math.sin(time * 8 + 1) * 0.2 : 0));
  drawBox(ctx, -10.5, -1, 22, 14.5, '#292524', '#57534E', '#0C0A09', 3.4, 2.4);
  ctx.fillStyle = `rgba(249, 115, 22, ${0.8 * magmaPulse})`;
  ctx.fillRect(-5, 4.5, 11, 2.2);
  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(6.5, 10.2, 3.4, 3.2);
  ctx.fillRect(2, 10.2, 3.2, 3.2);
  ctx.restore();

  ctx.save();
  ctx.translate(25, -11);
  ctx.rotate((isWalking ? -walkWave * 0.28 : 0.04) + (isDying ? -Math.sin(time * 8 + 1) * 0.2 : 0));
  drawBox(ctx, -7, -1, 23.5, 14.5, '#292524', '#57534E', '#0C0A09', 3.4, 2.4);
  ctx.fillStyle = `rgba(249, 115, 22, ${0.8 * magmaPulse})`;
  ctx.fillRect(-2, 4.5, 12, 2.2);
  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(11.5, 10.2, 3.4, 3.2);
  ctx.fillRect(7, 10.2, 3.2, 3.2);
  ctx.restore();

  // ===== ANCIENT ELDER MAGMA TURTLE HEAD ("Cụ rùa nham thạch") =====
  ctx.save();
  const headY = -31 + (isWalking ? Math.sin(time * walkFreq * 2) * 0.8 : 0);
  ctx.translate(38, headY);
  ctx.rotate(angry ? 0.06 : 0);

  // Armored ancient stone neck
  drawBox(ctx, -9.5, -6.5, 13, 13, '#292524', '#57534E', '#0C0A09', 2.8, 2.1);

  // Heavy wise blocky elder head
  drawBox(ctx, -3, -14.5, 24.5, 20.5, '#44403C', '#78716C', '#1C1917', 4.4, 2.5);

  // Elder ash-stone chin beard ridges ("Cụ rùa" signature look!)
  drawBox(ctx, 2, 4.5, 15, 6.2, '#A8A29E', '#E7E5E4', '#57534E', 2.2, 1.8);
  ctx.fillStyle = '#57534E';
  ctx.fillRect(6, 5.5, 1.8, 4.5);
  ctx.fillRect(11.5, 5.5, 1.8, 4.5);

  // Glowing forehead magma-rune crown bar
  ctx.fillStyle = '#EA580C';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.5;
  rr(ctx, 1, -14.2, 15.5, 4.2, 1.4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(5, -13, 7.5, 1.8);

  // Wise glowing magma-gold eyes
  if (blink && !angry && !isDying) {
    ctx.fillStyle = '#FB923C';
    ctx.fillRect(9.5, -6.5, 7, 2.2);
  } else {
    ctx.fillStyle = '#0C0A09';
    ctx.fillRect(8.5, -9, 7.4, 6.4);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(9.6, -8.2, 5.4, 4.8);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(11.2, -7.2, 2.6, 2.6);
  }

  // Venerable stern elder stone brow
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(7.5, -10.8);
  ctx.lineTo(18, -8.4);
  ctx.stroke();

  // Side cheek glowing fissure
  ctx.fillStyle = `rgba(249, 115, 22, ${0.85 * magmaPulse})`;
  ctx.fillRect(0.5, -2.5, 4.5, 2);

  ctx.restore(); // end head
  ctx.restore(); // end body
}
