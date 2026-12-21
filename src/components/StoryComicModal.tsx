import { BookOpen, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { STAGES } from '../data/gameData';
import { drawChibiCharacter } from '../engine2d/chibiRenderer';
import {
  drawBiomeSkyBackdrop,
  drawClassicPlainsLobbyBackdrop,
} from '../engine2d/lobbyBackdrop';
import { drawObsidianRuinPortal } from '../engine2d/worldMapRenderer';

interface StoryComicModalProps {
  onClose: () => void;
}

interface SpeechBubble {
  speaker: string;
  text: string;
  /** % position inside the 880x420 logical comic frame */
  left: number;
  top: number;
  tailSide: 'left' | 'right' | 'center';
  tone?: 'hero' | 'villain' | 'alert';
}

interface StoryPageMeta {
  id: number;
  title: string;
  narration: string;
  bubbles: SpeechBubble[];
  durationMs: number;
}

const STORY_PAGES: StoryPageMeta[] = [
  {
    id: 1,
    title: 'Trang 1 · Đồng Bằng Yên Bình',
    narration: 'Ngày xưa, lục địa BlockDorado là vùng đất đồng bằng yên bình và rực rỡ nắng vàng.',
    bubbles: [
      {
        speaker: 'Bom',
        text: 'Sáng nay đẹp trời quá! Đi dạo thôi nào!',
        left: 29,
        top: 26,
        tailSide: 'left',
        tone: 'hero',
      },
      {
        speaker: 'Golem Lứt',
        text: 'Khoan đã… mặt đất đang rung nhẹ kìa!',
        left: 69,
        top: 28,
        tailSide: 'right',
        tone: 'alert',
      },
    ],
    durationMs: 7000,
  },
  {
    id: 2,
    title: 'Trang 2 · Cổng Obsidian Thức Tỉnh',
    narration: 'Cánh cổng Obsidian cổ đại giữa lòng lục địa bất ngờ nứt vỡ, giải phóng binh đoàn quái vật.',
    bubbles: [
      {
        speaker: 'Bom',
        text: 'Cổng đá cổ đại… nứt rồi!!',
        left: 24,
        top: 23,
        tailSide: 'left',
        tone: 'alert',
      },
      {
        speaker: 'Golem Lứt',
        text: 'Quái vật từ bóng tối đang tràn ra!',
        left: 74,
        top: 23,
        tailSide: 'right',
        tone: 'alert',
      },
    ],
    durationMs: 7500,
  },
  {
    id: 3,
    title: 'Trang 3 · Hang Mỏ & Đầm Lầy',
    narration: 'Từ hang mỏ sâu thẳm, đầm lầy tăm tối đến đảo nấm tím… bóng tối nhanh chóng lan khắp năm vùng đất.',
    bubbles: [
      {
        speaker: 'Phù thủy',
        text: 'Hê hê… cả năm vùng đất đã thuộc về ta!',
        left: 72,
        top: 22,
        tailSide: 'right',
        tone: 'villain',
      },
    ],
    durationMs: 7000,
  },
  {
    id: 4,
    title: 'Trang 4 · Đột Kích Pháo Đài Rừng Sâu',
    narration: 'Dù kẻ địch đông đảo, Bom và Golem Lứt không hề lùi bước — sát cánh giải phóng từng tấc đất.',
    bubbles: [
      {
        speaker: 'Bom',
        text: 'Không lùi bước! Xông lên nào!!',
        left: 24,
        top: 21,
        tailSide: 'left',
        tone: 'hero',
      },
      {
        speaker: 'Golem Lứt',
        text: 'Cứ tiến lên đi, tớ đỡ đòn tuyến đầu!',
        left: 56,
        top: 17,
        tailSide: 'left',
        tone: 'hero',
      },
    ],
    durationMs: 7500,
  },
  {
    id: 5,
    title: 'Trang 5 · Đáy Biển & Cánh Cổng Mở',
    narration: 'Vượt qua 5 vùng đất đầu, cổng đá mở lối tới sa mạc, băng tuyết, lâu đài đáy biển và Đấu Trường PvP Online!',
    bubbles: [
      {
        speaker: 'Bom',
        text: 'Sức mạnh tăng vọt rồi! Lâu đài biển ở ngay trước mắt!',
        left: 33,
        top: 22,
        tailSide: 'left',
        tone: 'hero',
      },
      {
        speaker: 'Golem Lứt',
        text: 'Cánh cổng đã sáng — ta sẵn sàng tiến xa hơn!',
        left: 70,
        top: 25,
        tailSide: 'right',
        tone: 'hero',
      },
    ],
    durationMs: 7800,
  },
  {
    id: 6,
    title: 'Trang 6 · Huyền Thoại BlockDorado',
    narration: 'Hành trình huyền thoại bắt đầu từ hôm nay. Hãy dẫn dắt đội hình của bạn bảo vệ thế giới này!',
    bubbles: [
      {
        speaker: 'Bom',
        text: 'Cậu sẵn sàng đồng hành cùng bọn tớ chưa?',
        left: 29,
        top: 24,
        tailSide: 'left',
        tone: 'hero',
      },
      {
        speaker: 'Golem Lứt',
        text: 'Lên đường bảo vệ BlockDorado thôi nào!!',
        left: 71,
        top: 24,
        tailSide: 'right',
        tone: 'hero',
      },
    ],
    durationMs: 8000,
  },
];

const COMIC_W = 880;
const COMIC_H = 420;

const STAGE_PLAINS = STAGES[0];
const STAGE_CAVE = STAGES[1];
const STAGE_SWAMP = STAGES[2];
const STAGE_FOREST = STAGES[4];
const STAGE_OCEAN = STAGES[9];

/** Draw bold comic-book starburst SFX badge (e.g., RẦM!!, XOẠT!, BÙM!) */
function drawComicSfx(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  angle = -0.14,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Spiky starburst backing
  const spikes = 10;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 52 : 34;
    const a = (i * Math.PI) / spikes;
    const px = Math.cos(a) * r * 1.15;
    const py = Math.sin(a) * r * 0.65;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Punchy comic lettering
  ctx.font = '900 26px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 6;
  ctx.strokeText(text, 0, 1);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

/** Crisp comic speed-lines radiating from center */
function drawSpeedLines(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, alpha = 0.25, color = '#FFFFFF') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + Math.sin(t * 2 + i) * 0.02;
    const r0 = 115 + (i % 3) * 28;
    const r1 = 560;
    ctx.lineWidth = i % 2 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

/** Simple contact shadow oval under any comic character */
function drawShadow(ctx: CanvasRenderingContext2D, x: number, y: number, w = 52) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Render each animated comic scene using 100% native BlockDorado Chibi + Biome art */
function drawStoryScene(
  ctx: CanvasRenderingContext2D,
  pageIdx: number,
  t: number,
  reducedMotion: boolean
) {
  const animT = reducedMotion ? 0 : t;
  const groundY = COMIC_H * 0.74;

  // Clip inner panel area for thick comic gutter frame
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(10, 10, COMIC_W - 20, COMIC_H - 20, 16);
  ctx.clip();

  if (pageIdx === 0) {
    // PAGE 1: Serene morning classic Plains lobby with Bom & Golem Lứt
    const { platTop } = drawClassicPlainsLobbyBackdrop({
      ctx,
      w: COMIC_W,
      h: COMIC_H,
      t: animT,
      reducedMotion,
    });
    const y = platTop + 14;
    const bob = Math.sin(animT * 2.5) * 2;
    drawShadow(ctx, 310, y, 62);
    drawShadow(ctx, 560, y, 62);

    drawChibiCharacter(ctx, {
      kind: 'bom',
      x: 310,
      y: y + bob * 0.4,
      facing: 1,
      state: 'IDLE',
      time: animT,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.25,
      tierLevel: 6001,
    });
    drawChibiCharacter(ctx, {
      kind: 'golem_lut',
      x: 560,
      y: y - bob * 0.4,
      facing: -1,
      state: 'IDLE',
      time: animT + 0.8,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.28,
      tierLevel: 3001,
    });
  } else if (pageIdx === 1) {
    // PAGE 2: Dramatic cracked Obsidian portal erupts with dark mobs!
    const shakeX = reducedMotion ? 0 : Math.sin(animT * 36) * 2.8;
    const shakeY = reducedMotion ? 0 : Math.cos(animT * 29) * 2;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    const g = ctx.createLinearGradient(0, 0, 0, COMIC_H);
    g.addColorStop(0, '#160B2E');
    g.addColorStop(0.65, '#3B1566');
    g.addColorStop(1, '#1E1B2E');
    ctx.fillStyle = g;
    ctx.fillRect(-10, -10, COMIC_W + 20, COMIC_H + 20);

    // Subtle ground ridge
    ctx.fillStyle = '#292524';
    ctx.fillRect(-10, groundY, COMIC_W + 20, COMIC_H - groundY + 20);
    ctx.fillStyle = '#44403C';
    ctx.fillRect(-10, groundY, COMIC_W + 20, 14);

    drawSpeedLines(ctx, COMIC_W / 2, groundY - 68, animT, 0.22, '#E9D5FF');

    // Giant central activated cracked Obsidian portal!
    ctx.save();
    ctx.translate(COMIC_W / 2, groundY - 46);
    ctx.scale(1.65, 1.65);
    drawObsidianRuinPortal(ctx, 0, 0, true, animT, reducedMotion);
    ctx.restore();

    // Enemies bursting forth in front of portal
    drawShadow(ctx, 370, groundY + 22, 54);
    drawShadow(ctx, 445, groundY + 30, 54);
    drawShadow(ctx, 515, groundY + 22, 54);
    drawChibiCharacter(ctx, {
      kind: 'creeper',
      x: 370,
      y: groundY + 20,
      facing: -1,
      state: 'WALK',
      time: animT,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.08,
    });
    drawChibiCharacter(ctx, {
      kind: 'enderman',
      x: 445,
      y: groundY + 28,
      facing: -1,
      state: 'STRIKE',
      time: animT + 0.5,
      attackProgress: (animT * 0.8) % 1,
      recoil: 0,
      flash: 0,
      scale: 1.18,
    });
    drawChibiCharacter(ctx, {
      kind: 'zombie',
      x: 515,
      y: groundY + 20,
      facing: 1,
      state: 'WALK',
      time: animT + 1.1,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.06,
    });

    // Heroes surprised on left and right edges
    drawShadow(ctx, 155, groundY + 24, 58);
    drawShadow(ctx, 725, groundY + 24, 58);
    drawChibiCharacter(ctx, {
      kind: 'bom',
      x: 155,
      y: groundY + 22,
      facing: 1,
      state: 'RECOIL',
      time: animT,
      attackProgress: 0,
      recoil: 0.4,
      flash: 0,
      scale: 1.18,
      tierLevel: 6001,
    });
    drawChibiCharacter(ctx, {
      kind: 'golem_lut',
      x: 725,
      y: groundY + 22,
      facing: -1,
      state: 'RECOIL',
      time: animT,
      attackProgress: 0,
      recoil: 0.35,
      flash: 0,
      scale: 1.22,
      tierLevel: 3001,
    });

    const pop = reducedMotion ? 1 : 0.96 + Math.sin(animT * 7) * 0.06;
    drawComicSfx(ctx, 'RẦM!!', COMIC_W / 2, 108, '#F59E0B', -0.08, pop);
    ctx.restore();
  } else if (pageIdx === 2) {
    // PAGE 3: Split 2-panel comic page — Cave (Left) & Swamp (Right)!
    const midX = COMIC_W / 2;

    // LEFT PANEL: CAVE
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, midX - 5, COMIC_H);
    ctx.clip();
    drawBiomeSkyBackdrop({
      ctx,
      w: midX,
      h: COMIC_H,
      groundY,
      t: animT,
      stage: STAGE_CAVE,
      reducedMotion,
    });
    ctx.fillStyle = STAGE_CAVE.groundDirt;
    ctx.fillRect(0, groundY, midX, COMIC_H - groundY);
    ctx.fillStyle = STAGE_CAVE.groundTop;
    ctx.fillRect(0, groundY, midX, 16);
    drawShadow(ctx, 145, groundY + 18, 52);
    drawShadow(ctx, 295, groundY + 18, 56);
    drawChibiCharacter(ctx, {
      kind: 'skeleton',
      x: 145,
      y: groundY + 16,
      facing: 1,
      state: 'IDLE',
      time: animT,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.24,
    });
    drawChibiCharacter(ctx, {
      kind: 'cave_spider',
      x: 295,
      y: groundY + 16,
      facing: -1,
      state: 'WALK',
      time: animT + 0.6,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.15,
    });
    ctx.restore();

    // RIGHT PANEL: SWAMP
    ctx.save();
    ctx.beginPath();
    ctx.rect(midX + 5, 0, midX, COMIC_H);
    ctx.clip();
    ctx.translate(midX, 0);
    drawBiomeSkyBackdrop({
      ctx,
      w: midX,
      h: COMIC_H,
      groundY,
      t: animT,
      stage: STAGE_SWAMP,
      reducedMotion,
    });
    ctx.fillStyle = STAGE_SWAMP.groundDirt;
    ctx.fillRect(0, groundY, midX, COMIC_H - groundY);
    ctx.fillStyle = STAGE_SWAMP.groundTop;
    ctx.fillRect(0, groundY, midX, 16);
    drawShadow(ctx, 150, groundY + 20, 56);
    drawShadow(ctx, 300, groundY + 18, 58);
    drawChibiCharacter(ctx, {
      kind: 'slime_medium',
      x: 150,
      y: groundY + 18,
      facing: -1,
      state: 'WALK',
      time: animT,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.22,
    });
    drawChibiCharacter(ctx, {
      kind: 'witch',
      x: 300,
      y: groundY + 16,
      facing: -1,
      state: 'STRIKE',
      time: animT + 0.4,
      attackProgress: (animT * 0.7) % 1,
      recoil: 0,
      flash: 0,
      scale: 1.32,
    });
    ctx.restore();

    // Crisp thick comic gutter divider bar!
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(midX - 6, 0, 12, COMIC_H);
    ctx.fillStyle = '#FAF0D7';
    ctx.fillRect(midX - 2, 0, 4, COMIC_H);

    // Small biome tag stamps inside top-left of each split panel
    const tag = (tx: number, label: string, bg: string) => {
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(tx, 20, 118, 28, 8);
      ctx.fill();
      ctx.stroke();
      ctx.font = '800 13px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx + 59, 34);
    };
    tag(24, 'HANG MỎ', '#334155');
    tag(midX + 18, 'ĐẦM LẦY', '#14532D');
  } else if (pageIdx === 3) {
    // PAGE 4: Epic clash outside Pillager Outpost in the Forest!
    drawBiomeSkyBackdrop({
      ctx,
      w: COMIC_W,
      h: COMIC_H,
      groundY,
      t: animT,
      stage: STAGE_FOREST,
      reducedMotion,
    });
    ctx.fillStyle = STAGE_FOREST.groundDirt;
    ctx.fillRect(0, groundY, COMIC_W, COMIC_H - groundY);
    ctx.fillStyle = STAGE_FOREST.groundTop;
    ctx.fillRect(0, groundY, COMIC_W, 18);

    drawSpeedLines(ctx, 430, groundY - 40, animT, 0.14, '#FEF08A');

    // Heroes charging from left (Golem Lứt 3★ tank + Bom 6★ charge)
    const atkP = reducedMotion ? 0.55 : (animT * 1.4) % 1;
    drawShadow(ctx, 180, groundY + 18, 56);
    drawShadow(ctx, 320, groundY + 20, 62);
    drawChibiCharacter(ctx, {
      kind: 'golem_lut',
      x: 180,
      y: groundY + 16,
      facing: 1,
      state: 'STRIKE',
      time: animT,
      attackProgress: atkP,
      recoil: 0,
      flash: 0,
      scale: 1.24,
      tierLevel: 3001,
    });
    drawChibiCharacter(ctx, {
      kind: 'bom',
      x: 320,
      y: groundY + 18,
      facing: 1,
      state: 'STRIKE',
      time: animT + 0.3,
      attackProgress: atkP,
      recoil: 0,
      flash: 0,
      scale: 1.26,
      tierLevel: 6020,
    });

    // Flying glowing arrow trail from Kanh toward Pillager
    const arrX = 240 + (reducedMotion ? 190 : ((animT * 360) % 280));
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.fillRect(arrX, groundY - 38, 38, 6);
    ctx.strokeRect(arrX, groundY - 38, 38, 6);

    // Enemies defending Pillager Outpost
    drawShadow(ctx, 560, groundY + 20, 60);
    drawShadow(ctx, 685, groundY + 22, 66);
    drawChibiCharacter(ctx, {
      kind: 'pillager',
      x: 560,
      y: groundY + 18,
      facing: -1,
      state: 'RECOIL',
      time: animT,
      attackProgress: 0,
      recoil: 0.3,
      flash: atkP > 0.7 ? 0.55 : 0,
      scale: 1.28,
    });
    drawChibiCharacter(ctx, {
      kind: 'ravager',
      x: 685,
      y: groundY + 20,
      facing: -1,
      state: 'WINDUP',
      time: animT + 0.6,
      attackProgress: 0.4,
      recoil: 0,
      flash: 0,
      scale: 1.15,
    });

    drawComicSfx(ctx, 'XOẠT!', 435, groundY - 95, '#EF4444', -0.18, reducedMotion ? 1 : 0.94 + Math.sin(animT * 8) * 0.06);
  } else if (pageIdx === 4) {
    // PAGE 5: Deep underwater Ocean Castle showdown & powered-up heroes!
    drawBiomeSkyBackdrop({
      ctx,
      w: COMIC_W,
      h: COMIC_H,
      groundY,
      t: animT,
      stage: STAGE_OCEAN,
      reducedMotion,
    });
    ctx.fillStyle = STAGE_OCEAN.groundDirt;
    ctx.fillRect(0, groundY, COMIC_W, COMIC_H - groundY);
    ctx.fillStyle = STAGE_OCEAN.groundTop;
    ctx.fillRect(0, groundY, COMIC_W, 18);

    // Floating bubbles
    ctx.strokeStyle = 'rgba(204, 251, 241, 0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const bx = (i * 59 + Math.sin(animT * 1.5 + i) * 16) % COMIC_W;
      const by = COMIC_H - ((i * 73 + animT * 42) % COMIC_H);
      ctx.beginPath();
      ctx.arc(bx, by, 4 + (i % 3) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Powered-up 6★ Bom & 3★ Golem Lứt
    drawShadow(ctx, 210, groundY + 22, 62);
    drawShadow(ctx, 360, groundY + 22, 68);
    drawChibiCharacter(ctx, {
      kind: 'golem_lut',
      x: 210,
      y: groundY + 20,
      facing: 1,
      state: 'IDLE',
      time: animT,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.28,
      tierLevel: 3040,
      buffed: true,
    });
    drawChibiCharacter(ctx, {
      kind: 'bom',
      x: 360,
      y: groundY + 20,
      facing: 1,
      state: 'STRIKE',
      time: animT + 0.5,
      attackProgress: (animT * 0.9) % 1,
      recoil: 0,
      flash: 0,
      scale: 1.42,
      tierLevel: 6040,
      buffed: true,
    });

    // Guardian & Elder Guardian floating menacingly near Ocean Castle
    const hover = Math.sin(animT * 2.2) * 8;
    drawChibiCharacter(ctx, {
      kind: 'guardian',
      x: 590,
      y: groundY - 30 + hover,
      facing: -1,
      state: 'IDLE',
      time: animT,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.05,
    });
    drawChibiCharacter(ctx, {
      kind: 'elder_guardian',
      x: 720,
      y: groundY - 46 - hover * 0.7,
      facing: -1,
      state: 'WINDUP',
      time: animT + 0.4,
      attackProgress: 0.3,
      recoil: 0,
      flash: 0,
      scale: 1.15,
    });
  } else {
    // PAGE 6: Heroic Finale! 7★ Bom & 3★ Golem Lứt standing triumphant under radiant Plains sky
    const { platTop } = drawClassicPlainsLobbyBackdrop({
      ctx,
      w: COMIC_W,
      h: COMIC_H,
      t: animT,
      reducedMotion,
    });
    drawSpeedLines(ctx, COMIC_W / 2, platTop - 50, animT, 0.16, '#FEF08A');

    // Golden aura burst behind heroes
    const aura = ctx.createRadialGradient(COMIC_W / 2, platTop - 40, 20, COMIC_W / 2, platTop - 40, 260);
    aura.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
    aura.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, COMIC_W, COMIC_H);

    const y = platTop + 14;
    drawShadow(ctx, 325, y, 76);
    drawShadow(ctx, 555, y, 76);
    drawChibiCharacter(ctx, {
      kind: 'bom',
      x: 325,
      y,
      facing: 1,
      state: 'IDLE',
      time: animT,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.48,
      tierLevel: 7060,
      buffed: true,
    });
    drawChibiCharacter(ctx, {
      kind: 'golem_lut',
      x: 555,
      y,
      facing: -1,
      state: 'IDLE',
      time: animT + 0.6,
      attackProgress: 0,
      recoil: 0,
      flash: 0,
      scale: 1.38,
      tierLevel: 3040,
      buffed: true,
    });

    // Celebration golden confetti squares
    const confColors = ['#FACC15', '#38BDF8', '#F43F5E', '#4ADE80', '#FFFFFF'];
    for (let i = 0; i < 24; i++) {
      const cx = (i * 41 + Math.sin(animT * 2 + i) * 20) % COMIC_W;
      const cy = ((i * 53 + animT * (48 + (i % 4) * 14)) % (COMIC_H + 20)) - 10;
      ctx.fillStyle = confColors[i % confColors.length];
      ctx.fillRect(cx, cy, 8, 6);
    }

    drawComicSfx(ctx, 'CHIẾN!', COMIC_W / 2, 76, '#F59E0B', 0.03, reducedMotion ? 1 : 0.96 + Math.sin(animT * 4) * 0.04);
  }

  ctx.restore();

  // Crisp comic-book ink border frame
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(10, 10, COMIC_W - 20, COMIC_H - 20, 16);
  ctx.stroke();

  ctx.strokeStyle = '#FAF0D7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(14, 14, COMIC_W - 28, COMIC_H - 28, 12);
  ctx.stroke();
}

export function StoryComicModal({ onClose }: StoryComicModalProps) {
  const [pageIdx, setPageIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [pageElapsed, setPageElapsed] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pageStartRef = useRef(performance.now());
  const page = STORY_PAGES[pageIdx];

  // Reset elapsed clock whenever changing page
  useEffect(() => {
    pageStartRef.current = performance.now();
    setPageElapsed(0);
  }, [pageIdx]);

  // Keyboard controls (Esc, Left, Right, Space)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        setPageIdx((p) => (p + 1) % STORY_PAGES.length);
      } else if (e.key === 'ArrowLeft') {
        setPageIdx((p) => (p - 1 + STORY_PAGES.length) % STORY_PAGES.length);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((pl) => !pl);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Main live animation + auto-advance progress loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    const start = performance.now();
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let lastTick = performance.now();

    const frame = (now: number) => {
      const dt = now - lastTick;
      lastTick = now;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const tw = COMIC_W * dpr;
        const th = COMIC_H * dpr;
        if (canvas.width !== tw || canvas.height !== th) {
          canvas.width = tw;
          canvas.height = th;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, COMIC_W, COMIC_H);
        drawStoryScene(ctx, pageIdx, (now - start) / 1000, reducedMotion);
      }

      if (isPlaying) {
        setPageElapsed((prev) => {
          const next = prev + Math.min(dt, 100);
          if (next >= STORY_PAGES[pageIdx].durationMs) {
            setPageIdx((p) => (p < STORY_PAGES.length - 1 ? p + 1 : p));
            if (pageIdx === STORY_PAGES.length - 1) {
              setIsPlaying(false);
            }
            return STORY_PAGES[pageIdx].durationMs;
          }
          return next;
        });
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [pageIdx, isPlaying]);

  const progressPct = Math.min(100, (pageElapsed / page.durationMs) * 100);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-slate-950/92 backdrop-blur-xs flex flex-col items-center justify-center p-2 sm:p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Truyện tranh cốt truyện BlockDorado"
    >
      <div className="w-full max-w-[940px] flex flex-col gap-2">
        {/* Top Comic Header Bar */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-400 border-2 border-[#0F172A] shadow-[0_2px_0_#0F172A] flex items-center justify-center text-slate-950">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="font-display font-bold text-sm sm:text-base text-amber-300 leading-tight">
                {page.title}
              </div>
              <div className="text-[10px] font-mono-num text-slate-300 leading-none">
                Trang {pageIdx + 1}/{STORY_PAGES.length}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="voxel-btn w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Comic Panel Stage */}
        <div className="relative w-full aspect-[880/420] rounded-2xl bg-[#0F172A] shadow-[0_8px_0_rgba(2,6,23,0.9)] overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-full block cursor-pointer"
            onClick={() => {
              if (pageIdx < STORY_PAGES.length - 1) {
                setPageIdx((p) => p + 1);
              } else {
                setIsPlaying((pl) => !pl);
              }
            }}
          />

          {/* Comic Speech Balloons */}
          {page.bubbles.map((b, i) => {
            const bgCls =
              b.tone === 'villain'
                ? 'bg-purple-100 border-purple-950 text-purple-950'
                : b.tone === 'alert'
                  ? 'bg-amber-100 border-amber-950 text-slate-950'
                  : 'bg-[#FFFDF5] border-[#0F172A] text-[#0F172A]';
            const tailCls =
              b.tailSide === 'left'
                ? 'left-5 -bottom-2'
                : b.tailSide === 'right'
                  ? 'right-5 -bottom-2'
                  : 'left-1/2 -translate-x-1/2 -bottom-2';
            return (
              <div
                key={`${page.id}-${i}`}
                style={{ left: `${b.left}%`, top: `${b.top}%` }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 max-w-[34%] sm:max-w-[235px] px-2.5 sm:px-3 py-1.5 rounded-2xl border-[2.5px] shadow-[0_3px_0_#0F172A] ${bgCls}`}
              >
                <div className="font-display font-extrabold text-[9px] sm:text-[10.5px] uppercase tracking-wide text-amber-700 leading-none mb-0.5">
                  {b.speaker}
                </div>
                <div className="font-display font-bold text-[10px] sm:text-xs leading-snug">
                  {b.text}
                </div>
                <span
                  aria-hidden="true"
                  className={`absolute w-3.5 h-3.5 rotate-45 border-r-[2.5px] border-b-[2.5px] ${bgCls} ${tailCls}`}
                />
              </div>
            );
          })}

          {/* Bottom Comic Narration Caption Box */}
          <div className="pointer-events-none absolute inset-x-4 bottom-4 sm:inset-x-8 sm:bottom-5">
            <div className="mx-auto max-w-[740px] px-3.5 py-2 rounded-xl bg-[#FEF3C7]/96 border-[2.5px] border-[#0F172A] shadow-[0_3px_0_#0F172A] text-center">
              <p className="font-display font-bold text-[11px] sm:text-sm text-[#3E2411] leading-snug">
                {page.narration}
              </p>
            </div>
          </div>

          {/* Slim Auto-Advance Progress Strip */}
          <div className="pointer-events-none absolute inset-x-3 bottom-1 h-1 rounded-full bg-slate-900/60 overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-amber-400 transition-[width] duration-75"
            />
          </div>
        </div>

        {/* Bottom Playback Controls */}
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => setPageIdx((p) => (p - 1 + STORY_PAGES.length) % STORY_PAGES.length)}
            className="voxel-btn px-3 sm:px-4 py-1.5 rounded-xl bg-slate-800 text-white font-display font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Trước
          </button>

          {/* Center Chapter Dots + Play/Pause */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                if (!isPlaying && pageIdx === STORY_PAGES.length - 1 && pageElapsed >= page.durationMs - 100) {
                  setPageIdx(0);
                }
                setIsPlaying((pl) => !pl);
              }}
              className="voxel-btn w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center cursor-pointer"
              title={isPlaying ? 'Tạm dừng' : 'Phát tiếp'}
            >
              {isPlaying ? <Pause className="w-4.5 h-4.5 fill-current" /> : <Play className="w-4.5 h-4.5 fill-current ml-0.5" />}
            </button>

            <div className="flex items-center gap-1.5">
              {STORY_PAGES.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPageIdx(idx)}
                  aria-label={`Trang ${idx + 1}`}
                  className={`h-2.5 rounded-full border-2 border-[#0F172A] transition-all cursor-pointer ${
                    idx === pageIdx
                      ? 'w-7 bg-amber-400'
                      : 'w-2.5 bg-slate-600 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (pageIdx < STORY_PAGES.length - 1) setPageIdx((p) => p + 1);
              else onClose();
            }}
            className="voxel-btn px-3 sm:px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-display font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            {pageIdx < STORY_PAGES.length - 1 ? 'Tiếp' : 'Xong'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
