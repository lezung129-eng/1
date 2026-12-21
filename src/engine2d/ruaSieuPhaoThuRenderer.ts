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

/** Crisp futuristic Mecha voxel armor plate with metallic bevel, shade & dark ink outline */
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
  ctx.strokeStyle = '#0B1120';
  ctx.lineWidth = lw;
  rr(ctx, x, y, w, h, r);
  ctx.fill();

  if (shade) {
    ctx.fillStyle = shade;
    const sh = Math.max(2.4, h * 0.25);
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
 * 7★ Rùa Siêu Pháo Thủ — Apex Blue Mecha Hyper-Cannon Turtle (Kích thước 7, Hỗ trợ)
 * - Sleek royal-blue, cobalt & titanium-white heavy Mecha carapace armor
 * - Continuously flowing electric-cyan energy conduits coursing across shell, limbs & cannon
 * - Colossal extra-long Hyper Railgun Cannon with dual accelerator rails & 4 progressive charge coils
 * - Floating holographic energy stabilizer fins & twin upgraded AA Missile Pods (90% base damage shield!)
 * - Cyber-visor armored mecha turtle head with glowing cyan energy optics
 */
export function drawChibiRuaSieuPhaoThu(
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

  // Crisp 5s hyper-cannon charge & fire envelope:
  // 0.00..0.72 WINDUP (rapid visible energy buildup along rails & muzzle orb!)
  // 0.72..0.77 FIRE   (massive cannon kickback + dazzling cyan-white blast!)
  // 0.77..0.88 VENT   (smooth recovery + cooling shimmer)
  let chargeLevel = 0.28 + Math.sin(time * 3.4) * 0.1;
  let recoilX = 0;
  let muzzleFlare = 0;
  let bodyRecoil = 0;

  if (isWindup) {
    chargeLevel = Math.max(0.18, Math.min(1, attackProgress / 0.72));
    if (chargeLevel > 0.65) {
      bodyRecoil = Math.sin(time * 48) * 1.4 * ((chargeLevel - 0.65) / 0.35);
    }
  } else if (isStrike) {
    const t = Math.max(0, Math.min(1, (attackProgress - 0.72) / 0.16));
    if (t < 0.28) {
      const k = easeOutCubic(t / 0.28);
      recoilX = -15 * k;
      bodyRecoil = -6 * k;
      muzzleFlare = 1.15 - k * 0.15;
      chargeLevel = 1;
    } else {
      const k = easeInOutCubic((t - 0.28) / 0.72);
      recoilX = -15 * (1 - k);
      bodyRecoil = -6 * (1 - k);
      muzzleFlare = Math.max(0, 1.0 * (1 - k));
      chargeLevel = Math.max(0.28, 1 - k * 0.72);
    }
  }

  // Slow colossal apex-mecha tread stride (5m/s)
  const walkFreq = 5.8;
  const walkWave = isWalking ? Math.sin(time * walkFreq) : 0;
  const walkBob = isWalking ? Math.abs(walkWave) * -2.6 : 0;
  const idleBob = !isDying && !isWalking ? Math.sin(time * 2.1) * 1.1 : 0;
  const bodyTilt = isWalking ? walkWave * 0.025 : 0;

  const dp = isDying ? Math.max(0, Math.min(1, deathProgress)) : 0;
  const flipRot = isDying ? -Math.PI * easeOutCubic(Math.min(1, dp * 1.5)) : 0;
  const flipY = isDying ? -28 * Math.sin(Math.min(1, dp * 1.5) * Math.PI * 0.5) : 0;

  const flowDash = -(time * 52);
  const energyPulse = 0.72 + Math.sin(time * 5.2) * 0.28;

  ctx.save();
  ctx.translate(bodyRecoil, walkBob + idleBob + flipY);
  ctx.rotate(isDying ? flipRot : bodyTilt);

  // ===== HOLOGRAPHIC CYBER-BLUE AEGIS SHIELD ARC (90% passive visual!) =====
  if (!isDying) {
    ctx.save();
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.28 + Math.sin(time * 3.5) * 0.1})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -time * 26;
    ctx.beginPath();
    ctx.arc(0, -38, 60, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    ctx.strokeStyle = `rgba(96, 165, 250, ${0.18 + Math.cos(time * 2.8) * 0.07})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 10]);
    ctx.lineDashOffset = time * 20;
    ctx.beginPath();
    ctx.arc(0, -38, 67, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Floating holographic wing-stabilizer fins behind turret
  if (!isDying) {
    const finFloat = Math.sin(time * 3.2) * 2.5;
    ctx.save();
    ctx.translate(-32, -56 + finFloat);
    ctx.rotate(-0.22);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.26)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-24, -18);
    ctx.lineTo(-10, -24);
    ctx.lineTo(14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Armored Mecha thruster tail
  ctx.save();
  ctx.translate(-44, -16);
  drawBox(ctx, -9, -4, 14, 9, '#1E3A8A', '#3B82F6', '#0F172A', 2, 2.1);
  ctx.fillStyle = '#22D3EE';
  ctx.fillRect(-11, -1.8, 3.5, 4.6);
  ctx.restore();

  // Back heavy Mecha hydraulic legs
  ctx.save();
  ctx.translate(-28, -13);
  ctx.rotate((isWalking ? -walkWave * 0.22 : 0) + (isDying ? Math.sin(time * 7) * 0.16 : 0));
  drawBox(ctx, -12, 0, 22, 15, '#172554', '#2563EB', '#0B1120', 3.4, 2.3);
  ctx.fillStyle = '#22D3EE';
  ctx.fillRect(-4, 4.5, 10, 2.5);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(6, 11, 4, 3);
  ctx.restore();

  ctx.save();
  ctx.translate(25, -13);
  ctx.rotate((isWalking ? walkWave * 0.22 : 0) + (isDying ? -Math.sin(time * 7) * 0.16 : 0));
  drawBox(ctx, -8.5, 0, 23, 15, '#172554', '#2563EB', '#0B1120', 3.4, 2.3);
  ctx.fillStyle = '#22D3EE';
  ctx.fillRect(-2, 4.5, 10, 2.5);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(10.5, 11, 4, 3);
  ctx.restore();

  // ===== SLEEK BLUE MECHA ENERGY-CORE CARAPACE SHELL =====
  // Titanium-white armored plastron belly chassis
  drawBox(ctx, -44, -26, 88, 18.5, '#CBD5E1', '#F8FAFC', '#475569', 5.5, 2.5);
  // Flowing cyan coolant vents in belly
  ctx.fillStyle = `rgba(34, 211, 238, ${0.8 * energyPulse})`;
  ctx.fillRect(-22, -21, 5, 10);
  ctx.fillRect(-2.5, -21.5, 5, 10.5);
  ctx.fillRect(17, -21, 5, 10);

  // Main colossal cobalt-blue Mecha armored dome
  drawBox(ctx, -46, -54, 92, 31, '#1D4ED8', '#60A5FA', '#1E3A8A', 9, 2.7);
  // Glowing electric-cyan skirt reactor rail
  drawBox(ctx, -48, -28.5, 96, 6.2, '#0284C7', '#67E8F9', '#0C4A6E', 2.4, 2.1);

  // Titanium shoulder armor side plates
  drawBox(ctx, -41, -49, 21, 17, '#E2E8F0', '#FFFFFF', '#64748B', 3.5, 2.1);
  drawBox(ctx, 20, -49, 21, 17, '#E2E8F0', '#FFFFFF', '#64748B', 3.5, 2.1);

  // Animated flowing cyan energy conduits coursing across shell!
  ctx.save();
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = flowDash;
  ctx.beginPath();
  ctx.moveTo(-36, -34);
  ctx.lineTo(-16, -44);
  ctx.lineTo(0, -40);
  ctx.lineTo(18, -46);
  ctx.lineTo(36, -34);
  ctx.moveTo(-16, -44);
  ctx.lineTo(-8, -28);
  ctx.moveTo(18, -46);
  ctx.lineTo(10, -28);
  ctx.stroke();

  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Central glowing circular Mecha Reactor Core on flank
  ctx.save();
  ctx.translate(0, -39);
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const rg = ctx.createRadialGradient(0, 0, 1, 0, 0, 7);
  rg.addColorStop(0, '#FFFFFF');
  rg.addColorStop(0.45, '#22D3EE');
  rg.addColorStop(1, '#0284C7');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2 + energyPulse * 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Upper turret superstructure platform
  drawBox(ctx, -34, -62.5, 68, 13.5, '#0F172A', '#3B82F6', '#020617', 4.5, 2.4);

  // ===== TWIN UPGRADED ANTI-AIR INTERCEPTOR MISSILE PODS (Passive: 90% base shield!) =====
  ctx.save();
  ctx.translate(-24, -52);
  drawBox(ctx, -13, -15, 24, 15, '#1E40AF', '#60A5FA', '#0F172A', 2.8, 2.1);
  // 4 sleek blue-white interceptor missiles peeking out
  for (const mx of [-9.5, -3.5, 2.5, 8]) {
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(mx - 1.6, -19.5, 3.2, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(mx - 1.6, -15.5, 3.2, 3);
  }
  ctx.fillStyle = Math.sin(time * 9) > 0 ? '#67E8F9' : '#0EA5E9';
  ctx.beginPath();
  ctx.arc(-6, -7, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ===== MODERN ANGULAR STEALTH HYPER RAILGUN CANNON =====
  const poly = (
    pts: [number, number][],
    fill: string,
    stroke = '#090D16',
    lw = 2.0
  ) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'miter';
      ctx.stroke();
    }
  };

  ctx.save();
  ctx.translate(4 + recoilX, -70);

  // Sharp beveled trapezoidal turret pedestal
  poly(
    [
      [-21, 12],
      [-15, -1],
      [14, -1],
      [21, 12],
    ],
    '#0F172A',
    '#090D16',
    2.2
  );
  // Hydraulic diagonal piston strut inside mount
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, 10);
  ctx.lineTo(-2, 1);
  ctx.moveTo(10, 10);
  ctx.lineTo(3, 1);
  ctx.stroke();

  // Rear counterweight capacitor fin (sharp swept angle)
  poly(
    [
      [-31, -8],
      [-22, -21],
      [-10, -21],
      [-10, -1],
      [-27, -1],
    ],
    '#1E3A8A',
    '#090D16',
    2.1
  );
  // Glowing vertical cooling vents on rear fin
  ctx.fillStyle = `rgba(34, 211, 238, ${0.65 + chargeLevel * 0.35})`;
  ctx.fillRect(-24, -15, 2.5, 9);
  ctx.fillRect(-19, -15, 2.5, 9);

  // Main stealth-faceted armored breech housing
  poly(
    [
      [-16, -20],
      [14, -20],
      [25, -13],
      [25, -1],
      [16, 4],
      [-16, 4],
      [-22, -4],
    ],
    '#1E40AF',
    '#090D16',
    2.3
  );
  // Angular titanium-white upper bevel plate
  poly(
    [
      [-14, -18.5],
      [12.5, -18.5],
      [20.5, -12.5],
      [9, -11],
      [-14, -11],
    ],
    '#F1F5F9',
    '#334155',
    1.1
  );
  // Tactical dark gunmetal lower cheek fairing
  poly(
    [
      [-14, -1],
      [18, -1],
      [15, 3],
      [-14, 3],
    ],
    '#0F172A',
    '#090D16',
    1.2
  );

  // Slanted futuristic holographic charge meter window inside breech
  poly(
    [
      [-11, -9.8],
      [11, -9.8],
      [8.5, -3.5],
      [-13, -3.5],
    ],
    '#020617',
    '#38BDF8',
    1.3
  );
  const meterW = Math.max(2.5, 21 * chargeLevel);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-10.5, -9);
  ctx.lineTo(-10.5 + meterW, -9);
  ctx.lineTo(-12.2 + meterW, -4.4);
  ctx.lineTo(-12.2, -4.4);
  ctx.closePath();
  ctx.fillStyle =
    chargeLevel > 0.82 ? '#FFFFFF' : chargeLevel > 0.48 ? '#67E8F9' : '#38BDF8';
  ctx.fill();
  ctx.restore();

  // Upper razor-sharp angled accelerator rail (extending far forward!)
  poly(
    [
      [22, -16],
      [63, -13.5],
      [73, -10.5],
      [68, -7.8],
      [22, -7.8],
    ],
    '#CBD5E1',
    '#090D16',
    2.0
  );
  // Metallic white edge highlight along top spine
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(24, -14.2);
  ctx.lineTo(62, -12.1);
  ctx.stroke();

  // Lower razor-sharp angled accelerator rail
  poly(
    [
      [22, -3.2],
      [68, -3.2],
      [73, -0.5],
      [63, 2.5],
      [22, 5],
    ],
    '#94A3B8',
    '#090D16',
    2.0
  );
  // Dark slate underside trim on lower rail
  poly(
    [
      [24, 1],
      [61, -0.8],
      [66, 0.8],
      [61, 2.4],
      [24, 4.4],
    ],
    '#1E293B',
    '#090D16',
    1.1
  );

  // Split angular electromagnetic muzzle brake prongs at tip
  poly(
    [
      [64, -15.5],
      [77, -12],
      [74, -8.5],
      [65, -8.5],
    ],
    '#2563EB',
    '#090D16',
    1.8
  );
  poly(
    [
      [65, -2.5],
      [74, -2.5],
      [77, 1],
      [64, 4.5],
    ],
    '#1E40AF',
    '#090D16',
    1.8
  );

  // Exposed high-energy glowing plasma channel between rails
  ctx.fillStyle = '#082F49';
  ctx.fillRect(22, -7.8, 49, 4.6);
  ctx.fillStyle = chargeLevel > 0.8 ? '#FFFFFF' : '#22D3EE';
  ctx.globalAlpha = 0.5 + chargeLevel * 0.5;
  ctx.fillRect(22, -6.9, 49 * Math.max(0.28, chargeLevel), 2.8);
  ctx.globalAlpha = 1;

  // Flowing high-speed laser pulse streaks down rail corridor
  ctx.save();
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -time * 105;
  ctx.beginPath();
  ctx.moveTo(22, -5.5);
  ctx.lineTo(71, -5.5);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 4 slanted angular magnetic rail-accelerator chevron fins along barrel
  for (let c = 0; c < 4; c++) {
    const cx = 27 + c * 10;
    const coilOn = chargeLevel >= (c + 1) * 0.22;
    const col = coilOn ? (chargeLevel > 0.84 ? '#FFFFFF' : '#22D3EE') : '#1E293B';
    // Top angled chevron fin
    poly(
      [
        [cx - 1.5, -17.5],
        [cx + 3.2, -17.5],
        [cx + 1.2, -8.5],
        [cx - 3.2, -8.5],
      ],
      col,
      '#090D16',
      1.3
    );
    // Bottom angled chevron fin
    poly(
      [
        [cx - 3.2, -2.5],
        [cx + 1.2, -2.5],
        [cx + 3.2, 6.2],
        [cx - 1.5, 6.2],
      ],
      col,
      '#090D16',
      1.3
    );
  }

  // Intense electric-blue/white plasma sphere charging at angular muzzle tip (x = 76)
  if (!isDying && chargeLevel > 0.14) {
    const orbR = 3.5 + chargeLevel * 9.5 + muzzleFlare * 12;
    const grad = ctx.createRadialGradient(76, -5.5, 1, 76, -5.5, orbR * 1.55);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.4, chargeLevel > 0.72 ? '#67E8F9' : '#38BDF8');
    grad.addColorStop(0.75, 'rgba(37, 99, 235, 0.55)');
    grad.addColorStop(1, 'rgba(37, 99, 235, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(76, -5.5, orbR * 1.55, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end modern angular railgun

  // ===== FRONT HEAVY BLUE-WHITE MECHA TREAD LEGS =====
  ctx.save();
  ctx.translate(-30, -11);
  ctx.rotate((isWalking ? walkWave * 0.26 : -0.02) + (isDying ? Math.sin(time * 8 + 1) * 0.18 : 0));
  drawBox(ctx, -11.5, -1, 24, 15.5, '#1D4ED8', '#60A5FA', '#0F172A', 3.6, 2.4);
  drawBox(ctx, -9.5, 1, 20, 4.2, '#E2E8F0', '#FFFFFF', '#64748B', 1.5, 1.4);
  ctx.fillStyle = `rgba(34, 211, 238, ${0.85 * energyPulse})`;
  ctx.fillRect(-5, 6.8, 12, 2.4);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(7.5, 11.2, 4, 3.2);
  ctx.fillRect(2.5, 11.2, 4, 3.2);
  ctx.restore();

  ctx.save();
  ctx.translate(28, -11);
  ctx.rotate((isWalking ? -walkWave * 0.26 : 0.04) + (isDying ? -Math.sin(time * 8 + 1) * 0.18 : 0));
  drawBox(ctx, -8, -1, 26, 15.5, '#1D4ED8', '#60A5FA', '#0F172A', 3.6, 2.4);
  drawBox(ctx, -6, 1, 22, 4.2, '#E2E8F0', '#FFFFFF', '#64748B', 1.5, 1.4);
  ctx.fillStyle = `rgba(34, 211, 238, ${0.85 * energyPulse})`;
  ctx.fillRect(-2, 6.8, 13, 2.4);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(13, 11.2, 4, 3.2);
  ctx.fillRect(8, 11.2, 4, 3.2);
  ctx.restore();

  // ===== SLEEK BLUE MECHA TURTLE HEAD + CYBER VISOR =====
  ctx.save();
  const headY = -32.5 + (isWalking ? Math.sin(time * walkFreq * 2) * 0.8 : 0);
  ctx.translate(42, headY);
  ctx.rotate(angry ? 0.05 : 0);

  // Hydraulic armored neck
  drawBox(ctx, -10.5, -7, 14, 14, '#1E3A8A', '#3B82F6', '#0F172A', 2.8, 2.1);

  // Angular white-blue Mecha head helmet
  drawBox(ctx, -3, -15.5, 26.5, 21.5, '#1D4ED8', '#60A5FA', '#0F172A', 4.6, 2.5);
  // Titanium faceplate jaw armor
  drawBox(ctx, 2, 1.5, 20, 7, '#E2E8F0', '#FFFFFF', '#64748B', 2.2, 1.9);
  ctx.fillStyle = '#22D3EE';
  ctx.fillRect(10, 3.6, 8, 2);

  // Finned Mecha crest antenna atop helmet
  ctx.fillStyle = '#38BDF8';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -15.5);
  ctx.lineTo(14, -22);
  ctx.lineTo(16, -15.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing horizontal Cyber-Cyan Visor Optic
  ctx.fillStyle = '#090D16';
  ctx.fillRect(7.5, -9.8, 14.5, 7);
  if (blink && !angry && !isDying) {
    ctx.fillStyle = '#22D3EE';
    ctx.fillRect(9.5, -7.2, 10.5, 2);
  } else {
    ctx.fillStyle = '#22D3EE';
    ctx.fillRect(9, -8.5, 11.5, 4.4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(12.5, -7.8, 6, 2.6);
  }

  // Cheek cyan vent line
  ctx.fillStyle = '#67E8F9';
  ctx.fillRect(0.5, -2.5, 5, 2.2);

  ctx.restore(); // end head
  ctx.restore(); // end body
}
