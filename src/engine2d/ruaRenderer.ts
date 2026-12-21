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

/** Crisp blocky Minecraft-style voxel box with top highlight, bottom shade & dark outline */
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
 * 1★ Rùa — Minecraft Sea Turtle
 * - Iconic blocky emerald-green scute shell with warm cream plastron belly rim
 * - Cute chunky turtle head with hinged chomp jaw for snappy BITE attack
 * - Four paddling green flippers + stubby tail
 * - Cute upside-down shell flip defeat pose
 */
export function drawChibiRua(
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

  // Snappy 3-phase Bite attack over 1s cycle:
  // 0.00..0.34 WINDUP (coil back, head rises, jaw opens wide!)
  // 0.34..0.58 CHOMP  (lunge forward, jaws snap shut with crisp green-cream bite flash!)
  // 0.58..1.00 RECOVER (smoothly return to idle)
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
      lungeX = -4.5 * e;
      hopY = -1.6 * e;
      neckExt = -1.5 * e;
      headTilt = -0.25 * e;
      jawOpen = e;
      bodyTiltAtk = -0.09 * e;
    } else if (attackProgress < 0.58) {
      const t = (attackProgress - 0.34) / 0.24;
      const snap = easeInCubic(Math.min(1, t * 1.6));
      lungeX = -4.5 + 15.5 * Math.sin(t * Math.PI * 0.68);
      hopY = -1.6 + 1.2 * t;
      neckExt = -1.5 + 8.5 * Math.sin(t * Math.PI * 0.72);
      headTilt = -0.25 + 0.42 * snap;
      jawOpen = Math.max(0, 1 - snap * 1.15);
      bodyTiltAtk = -0.09 + 0.18 * snap;
      chompProg = t;
    } else {
      const e = easeInOutCubic((attackProgress - 0.58) / 0.42);
      lungeX = 8.5 * (1 - e);
      neckExt = 5.2 * (1 - e);
      headTilt = 0.16 * (1 - e);
      bodyTiltAtk = 0.09 * (1 - e);
    }
  }

  // Gentle waddle locomotion
  const walkFreq = 10;
  const walkWave = isWalking ? Math.sin(time * walkFreq) : 0;
  const walkBob = isWalking ? Math.abs(walkWave) * -2.2 : 0;
  const idleBob = !isDying && !isWalking && !isAtk ? Math.sin(time * 3.1) * 0.9 : 0;
  const bodyTilt = isWalking ? walkWave * 0.05 : bodyTiltAtk;

  // Defeat pose: flips smoothly upside down onto its domed green shell!
  const dp = isDying ? Math.max(0, Math.min(1, deathProgress)) : 0;
  const flipRot = isDying ? -Math.PI * easeOutCubic(Math.min(1, dp * 1.8)) : 0;
  const flipY = isDying ? -11 * Math.sin(Math.min(1, dp * 1.8) * Math.PI * 0.5) : 0;

  ctx.save();
  ctx.translate(lungeX, walkBob + idleBob + hopY + flipY);
  ctx.rotate(isDying ? flipRot : bodyTilt);

  // Tiny blocky tail at rear
  ctx.save();
  ctx.translate(-17, -7);
  drawBox(ctx, -4, -2, 6, 4.5, '#4A9E43', '#6ED05F', '#2E6A2B', 1.2, 1.5);
  ctx.restore();

  // Back Flippers (behind shell)
  ctx.save();
  ctx.translate(-11, -5);
  ctx.rotate((isWalking ? -walkWave * 0.35 : 0) + (isDying ? Math.sin(time * 9) * 0.25 : 0));
  drawBox(ctx, -6, 0, 10, 6.5, '#357D32', '#52AD4B', '#21541F', 2, 1.6);
  ctx.restore();

  ctx.save();
  ctx.translate(10, -5);
  ctx.rotate((isWalking ? walkWave * 0.35 : 0) + (isDying ? -Math.sin(time * 9) * 0.25 : 0));
  drawBox(ctx, -4, 0, 11, 6.5, '#357D32', '#52AD4B', '#21541F', 2, 1.6);
  ctx.restore();

  // ===== ICONIC MINECRAFT TURTLE SHELL =====
  drawBox(ctx, -17.5, -10.5, 35, 7.5, '#DED1AE', '#F5ECCF', '#B6A57B', 2.5, 1.9);
  ctx.fillStyle = '#9F8E65';
  ctx.fillRect(-6, -8.5, 1.6, 4.5);
  ctx.fillRect(5, -8.5, 1.6, 4.5);

  drawBox(ctx, -18, -22, 36, 13.5, '#47A447', '#6FD665', '#2E6F2D', 4.2, 2.1);
  drawBox(ctx, -13, -26.5, 26, 7.5, '#3F933F', '#72D867', '#2B682A', 3, 1.8);

  ctx.fillStyle = '#2B682A';
  ctx.fillRect(-10, -23.5, 5.5, 4);
  ctx.fillRect(-2.5, -24.5, 5.5, 4.5);
  ctx.fillRect(5, -23.5, 5.5, 4);
  ctx.fillStyle = '#8BE07B';
  ctx.fillRect(-13.5, -17, 6.5, 4.2);
  ctx.fillRect(-4, -17.5, 8, 4.8);
  ctx.fillRect(7, -17, 6.5, 4.2);
  ctx.fillStyle = '#265E25';
  ctx.fillRect(-16.5, -11.5, 33, 2);

  // Front Flippers
  ctx.save();
  ctx.translate(-10, -4.5);
  ctx.rotate((isWalking ? walkWave * 0.45 : -0.05) + (isDying ? Math.sin(time * 10 + 1) * 0.3 : 0));
  drawBox(ctx, -5, -1, 11, 7, '#4CB84B', '#7AE270', '#2E732D', 2.2, 1.8);
  ctx.fillStyle = '#265E25';
  ctx.fillRect(2, 2.5, 2, 2);
  ctx.restore();

  ctx.save();
  ctx.translate(11, -4.5);
  ctx.rotate((isWalking ? -walkWave * 0.45 : 0.08) + (isDying ? -Math.sin(time * 10 + 1) * 0.3 : 0));
  drawBox(ctx, -4, -1, 12.5, 7, '#4CB84B', '#7AE270', '#2E732D', 2.2, 1.8);
  ctx.fillStyle = '#265E25';
  ctx.fillRect(4.5, 2.5, 2, 2);
  ctx.restore();

  // ===== CUTE BLOCKY MINECRAFT TURTLE HEAD WITH HINGED CHOMP JAW =====
  ctx.save();
  ctx.translate(16.5 + neckExt, -12 + (isWalking ? Math.sin(time * walkFreq * 2) * 0.6 : 0));
  ctx.rotate(headTilt);

  // Short sturdy neck
  drawBox(ctx, -5, -3.5, 7, 7, '#45A045', '#68CD61', '#2B682A', 1.8, 1.5);

  // Open mouth cavity visible during bite windup
  if (jawOpen > 0.05) {
    ctx.fillStyle = '#7F1D1D';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(0.5, -1.5, 11.8, 3.2 + jawOpen * 6.5, 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(6.5, 1.8 + jawOpen * 4.2, 3.5, 1.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower jaw (drops down to bite!)
  ctx.save();
  ctx.translate(0.5, 1.6);
  ctx.rotate(jawOpen * 0.56);
  drawBox(ctx, -1.5, 0, 13.5, 4.8, '#DED1AE', '#F5ECCF', '#A39166', 1.8, 1.6);
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(6.5, -1.5, 2, 2);
    ctx.fillRect(9.2, -1.5, 2, 2);
  }
  ctx.restore();

  // Upper head
  ctx.save();
  ctx.rotate(-jawOpen * 0.2);
  drawBox(ctx, -2, -8, 14, 10.5, '#52B94F', '#82E477', '#2E732D', 2.8, 2);
  if (jawOpen > 0.08) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(7.4, 2, 2.2, 2.5);
    ctx.fillRect(9.9, 2, 1.8, 2.1);
  }

  // Eye
  if (blink && !angry && !isDying) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(5.5, -2.5, 4.5, 1.8);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(5, -4.5, 4.6, 4.6);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(6.8, -4.2, 2.8, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(7.4, -3.8, 1.2, 1.2);
  }

  if (angry && !isDying) {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(4, -5.8);
    ctx.lineTo(10.5, -4.4);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp bite-mark chomp flash
  if (chompProg >= 0 && chompProg <= 1) {
    const a = Math.sin(chompProg * Math.PI);
    ctx.save();
    ctx.translate(14 + chompProg * 4, 0.8);
    ctx.globalAlpha = Math.max(0.15, a);
    ctx.strokeStyle = '#86EFAC';
    ctx.lineWidth = 3.2 * (1 - chompProg * 0.4);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -3.5, 7.5, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 5, 7.5, Math.PI + 0.25, Math.PI * 2 - 0.25);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4.5, 0.8);
    ctx.lineTo(5.5, 0.8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end head
  ctx.restore(); // end body
}
