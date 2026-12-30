import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface CourseHeroAnimationProps {
  courseId: string;
  category?: 'welding' | 'fabrication' | 'civil';
  variant?: 'background' | 'stage' | 'hero';
  pauseWhenOffscreen?: boolean;
}

export const CourseHeroAnimation: React.FC<CourseHeroAnimationProps> = ({
  courseId,
  category = 'welding',
  variant = 'hero',
  pauseWhenOffscreen = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    const particles: Particle[] = [];
    const isStage = variant === 'stage' || variant === 'hero';
    const isHero = variant === 'hero';

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGrid = (accent = 'rgba(148, 163, 184, 0.1)') => {
      const step = Math.max(24, Math.min(44, Math.round(Math.min(width, height) / 7)));
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      for (let x = step; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = step; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    };

    const spawnSpark = (
      x: number,
      y: number,
      count: number,
      speedMin: number,
      speedMax: number,
      colors: string[],
      angleMin = -Math.PI * 0.9,
      angleMax = -Math.PI * 0.1
    ) => {
      for (let i = 0; i < count; i++) {
        if (particles.length > 90) break;
        const a = angleMin + Math.random() * (angleMax - angleMin);
        const s = speedMin + Math.random() * (speedMax - speedMin);
        particles.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 0,
          maxLife: 28 + Math.random() * 44,
          size: 1.4 + Math.random() * 2.1,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    const updateAndDrawParticles = (gravity = 0.09, drawStreak = true) => {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const px = p.x;
        const py = p.y;
        p.vy += gravity;
        p.x += p.vx;
        p.y += p.vy;
        const alpha = Math.pow(1 - p.life / p.maxLife, 0.85);
        ctx.globalAlpha = alpha;
        if (drawStreak) {
          ctx.beginPath();
          ctx.moveTo(px - p.vx * 1.35, py - p.vy * 1.35);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawStageBackdrop = (tint: string) => {
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        10,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      bg.addColorStop(0, tint);
      bg.addColorStop(1, '#071323');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
    };

    // Stylized Workshop Trainee / Student with PPE, grounded silhouette & true 2-bone IK arm
    const drawTrainee = (opts: {
      x: number; // shoulder center X
      y: number; // shoulder center Y
      scale: number;
      facing: 1 | -1;
      headgear: 'welding' | 'hardhat' | 'goggles';
      handX: number;
      handY: number;
      rimColor: string;
      secondHand?: 'support' | 'signal' | 'down';
      drawFrontOverlay?: () => void;
    }) => {
      const { x, y, scale, facing, headgear, handX, handY, rimColor, secondHand = 'down', drawFrontOverlay } = opts;
      const u = Math.max(0.5, Math.min(1.18, scale));

      const torsoH = 56 * u;
      const torsoTopW = 28 * u;
      const torsoBotW = 34 * u;
      const headY = y - 24 * u;

      // Upper arm + forearm segment lengths for true IK elbow
      const L1 = 33 * u;
      const L2 = 33 * u;
      const maxReach = (L1 + L2) * 0.96;

      // Shoulder socket slightly forward of torso center
      const sx = x + facing * 6 * u;
      const sy = y + 8 * u;
      const dx = handX - sx;
      const dy = handY - sy;
      const rawDist = Math.hypot(dx, dy) || 1;
      const d = Math.max(Math.abs(L1 - L2) + 2, Math.min(rawDist, maxReach));
      const ux = dx / rawDist;
      const uy = dy / rawDist;
      const hx = sx + ux * d;
      const hy = sy + uy * d;

      // Law of cosines for exact elbow bend (always bends naturally downward/back)
      const cosAngle = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
      const a = L1 * cosAngle;
      const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      const midX = sx + ux * a;
      const midY = sy + uy * a;
      // Pick the lower of the two perpendicular candidates so elbows drop realistically
      const cand1X = midX - uy * h;
      const cand1Y = midY + ux * h;
      const cand2X = midX + uy * h;
      const cand2Y = midY - ux * h;
      const ex = cand1Y >= cand2Y ? cand1X : cand2X;
      const ey = cand1Y >= cand2Y ? cand1Y : cand2Y;

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Subtle back/secondary arm
      const backSX = x - facing * 6 * u;
      const backSY = y + 6 * u;
      ctx.strokeStyle = 'rgba(13, 25, 42, 0.94)';
      ctx.lineWidth = 10.5 * u;
      if (secondHand === 'signal') {
        const wave = Math.sin(time * 2.4) * 7 * u;
        const sigX = x + facing * (26 * u) + wave * 0.4;
        const sigY = y - 34 * u + wave;
        ctx.beginPath();
        ctx.moveTo(backSX, backSY);
        ctx.lineTo(x + facing * 13 * u, y - 6 * u);
        ctx.lineTo(sigX, sigY);
        ctx.stroke();
        ctx.fillStyle = '#E59E24';
        ctx.beginPath();
        ctx.arc(sigX, sigY, 5 * u, 0, Math.PI * 2);
        ctx.fill();
      } else if (secondHand === 'support') {
        const supX = x + facing * 20 * u;
        const supY = y + 28 * u;
        ctx.beginPath();
        ctx.moveTo(backSX, backSY);
        ctx.lineTo(x + facing * 14 * u, y + 19 * u);
        ctx.lineTo(supX, supY);
        ctx.stroke();
      }

      // Grounded lower legs/pants extending down smoothly to bottom of frame
      const waistY = y + torsoH - 2 * u;
      const legBottomY = Math.max(height + 6, waistY + 42 * u);
      ctx.fillStyle = 'rgba(8, 17, 30, 0.96)';
      ctx.beginPath();
      ctx.moveTo(x - torsoBotW * 0.46, waistY);
      ctx.lineTo(x + torsoBotW * 0.46, waistY);
      ctx.lineTo(x + torsoBotW * 0.56, legBottomY);
      ctx.lineTo(x - torsoBotW * 0.52, legBottomY);
      ctx.closePath();
      ctx.fill();

      // Organic coverall jacket torso with rounded shoulders
      ctx.fillStyle = 'rgba(13, 25, 42, 0.97)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = Math.max(1.1, 1.4 * u);
      ctx.beginPath();
      ctx.moveTo(x - torsoBotW * 0.48, y + torsoH);
      ctx.quadraticCurveTo(x - torsoTopW * 0.62, y + torsoH * 0.38, x - torsoTopW * 0.46, y + 2 * u);
      ctx.quadraticCurveTo(x, y - 5 * u, x + torsoTopW * 0.46, y + 2 * u);
      ctx.quadraticCurveTo(x + torsoTopW * 0.62, y + torsoH * 0.38, x + torsoBotW * 0.48, y + torsoH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle glowing rim light along front torso edge facing the arc
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = Math.max(1.4, 2.0 * u);
      ctx.beginPath();
      ctx.moveTo(x + facing * torsoTopW * 0.42, y + 3 * u);
      ctx.quadraticCurveTo(x + facing * torsoTopW * 0.56, y + torsoH * 0.38, x + facing * torsoBotW * 0.46, y + torsoH - 2 * u);
      ctx.stroke();

      // High-vis safety vest stripes for hardhat trades
      if (headgear === 'hardhat') {
        ctx.fillStyle = 'rgba(229, 158, 36, 0.85)';
        ctx.fillRect(x - torsoBotW * 0.42, y + 26 * u, torsoBotW * 0.84, 3.8 * u);
        ctx.fillRect(x - torsoBotW * 0.45, y + 38 * u, torsoBotW * 0.9, 3.8 * u);
        ctx.fillRect(x + facing * 4 * u - 1.9 * u, y + 2 * u, 3.8 * u, 25 * u);
      }

      // Neck / collar
      ctx.fillStyle = 'rgba(13, 25, 42, 0.98)';
      ctx.fillRect(x - 5.5 * u, y - 12 * u, 11 * u, 14 * u);

      // Head & Trade-Specific PPE Headgear tilted toward the work target
      const lookAngle = Math.atan2(handY - headY, (handX - x) * facing);
      const clampedTilt = Math.max(-0.22, Math.min(0.45, lookAngle * 0.55));
      ctx.save();
      ctx.translate(x + facing * 2 * u, headY);
      ctx.rotate(facing * clampedTilt);

      // Head base
      ctx.fillStyle = 'rgba(16, 30, 48, 0.98)';
      ctx.beginPath();
      ctx.arc(0, 0, 12.2 * u, 0, Math.PI * 2);
      ctx.fill();

      if (headgear === 'welding') {
        // Curved industrial welding helmet shell
        ctx.fillStyle = '#0F172A';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.lineWidth = Math.max(1.1, 1.4 * u);
        ctx.beginPath();
        ctx.arc(0, -2 * u, 13.8 * u, Math.PI * 0.82, Math.PI * 2.12);
        ctx.lineTo(facing * 16.5 * u, 10 * u);
        ctx.quadraticCurveTo(facing * 12 * u, 17 * u, facing * 2 * u, 14 * u);
        ctx.lineTo(-facing * 10 * u, 9 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm glowing front shield rim
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = Math.max(1.6, 2.2 * u);
        ctx.beginPath();
        ctx.moveTo(facing * 11.5 * u, -9.5 * u);
        ctx.lineTo(facing * 16.5 * u, 9.5 * u);
        ctx.stroke();

        // Auto-darkening visor window reflecting arc light
        ctx.fillStyle = rimColor;
        ctx.fillRect(
          facing === 1 ? 6 * u : -15 * u,
          -4.5 * u,
          9 * u,
          6.2 * u
        );
      } else if (headgear === 'hardhat') {
        ctx.fillStyle = '#E59E24';
        ctx.beginPath();
        ctx.arc(0, -3 * u, 13.5 * u, Math.PI, 0, false);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(facing === 1 ? -14 * u : -18 * u, -3.5 * u, 32 * u, 3.8 * u);
        ctx.fillStyle = 'rgba(255, 251, 235, 0.45)';
        ctx.beginPath();
        ctx.arc(facing * 4 * u, -8 * u, 5 * u, Math.PI * 1.1, Math.PI * 1.85);
        ctx.fill();
      } else {
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(0, -3.5 * u, 13 * u, Math.PI, 0, false);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(facing === 1 ? -2 * u : -16 * u, -4 * u, 18 * u, 3 * u);
        ctx.fillStyle = rimColor;
        ctx.beginPath();
        ctx.arc(facing * 7.5 * u, -1 * u, 4.2 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = Math.max(1, 1.3 * u);
        ctx.stroke();
      }
      ctx.restore();

      // Draw optional tool/rod layer right between arm and glove so grip looks realistic
      if (drawFrontOverlay) drawFrontOverlay();

      // Articulated 2-segment jacket sleeve (Shoulder → Elbow → Hand)
      ctx.strokeStyle = 'rgba(13, 25, 42, 0.98)';
      ctx.lineWidth = Math.max(8, 12 * u);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Soft rim light along forearm facing the tool glow
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = Math.max(1.2, 1.9 * u);
      ctx.beginPath();
      ctx.moveTo(ex, ey - 2.2 * u);
      ctx.lineTo(hx, hy - 2.2 * u);
      ctx.stroke();

      // Leather glove cuff + palm gripping the tool handle directly at (hx, hy)
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = 'rgba(255, 243, 199, 0.75)';
      ctx.lineWidth = Math.max(1, 1.2 * u);
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(4.2, 5.6 * u), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    };

    // 1. 6G Inclined Pipe Arc Welding (45° Fixed Position)
    const drawWelding6G = () => {
      if (isStage) drawStageBackdrop('rgba(30, 58, 95, 0.55)');
      drawGrid('rgba(229, 158, 36, 0.09)');
      const s = Math.min(width, height);
      const isDeskHero = isHero && width >= 1024;
      const cx = isDeskHero ? width * 0.66 : width * 0.40;
      const cy = height * (isStage ? 0.56 : width < 640 ? 0.34 : 0.54);
      const pipeLen = isDeskHero ? Math.min(width * 0.32, s * 0.92) : Math.min(width * 0.56, s * 0.88);
      const pipeR = Math.max(18, Math.min(38, s * 0.125));
      const tilt = -Math.PI / 4;

      // 45° reference baseline
      if (isStage) {
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(229, 158, 36, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - pipeR * 2.1, cy + pipeR * 1.45);
        ctx.lineTo(cx + pipeR * 2.1, cy + pipeR * 1.45);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      // Steel pipe body with metallic highlight
      const pipeGrad = ctx.createLinearGradient(0, -pipeR, 0, pipeR);
      pipeGrad.addColorStop(0, 'rgba(71, 85, 105, 0.85)');
      pipeGrad.addColorStop(0.32, 'rgba(148, 163, 184, 0.45)');
      pipeGrad.addColorStop(0.75, 'rgba(30, 41, 59, 0.9)');
      pipeGrad.addColorStop(1, 'rgba(15, 23, 42, 0.95)');
      ctx.fillStyle = pipeGrad;
      ctx.fillRect(-pipeLen / 2, -pipeR, pipeLen, pipeR * 2);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-pipeLen / 2, -pipeR, pipeLen, pipeR * 2);

      // Pipe center groove bevel line
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -pipeR);
      ctx.lineTo(0, pipeR);
      ctx.stroke();

      // Animated weld bead collar
      const prog = (time * 0.16) % 1;
      const beadY = -pipeR + prog * (pipeR * 2);
      const grad = ctx.createLinearGradient(0, -pipeR, 0, beadY);
      grad.addColorStop(0, 'rgba(217, 119, 6, 0.48)');
      grad.addColorStop(0.75, 'rgba(245, 158, 11, 0.95)');
      grad.addColorStop(1, 'rgba(255, 252, 235, 1)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(5, pipeR * 0.24);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -pipeR);
      ctx.lineTo(0, beadY);
      ctx.stroke();
      ctx.restore();

      // Exact world coordinates of the glowing arc contact point on the 45° pipe collar
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const worldX = cx - beadY * sinT;
      const worldY = cy + beadY * cosT;

      const flicker = 0.8 + Math.sin(time * 26) * 0.13 + Math.cos(time * 43) * 0.07;

      // Grounded trainee standing right next to the 6G pipe; hand locked to the electrode stinger
      const u = Math.max(0.62, Math.min(1.12, s / 210));
      const traineeX = Math.min(width - 30 * u, cx + pipeLen * 0.36 + 52 * u);
      const traineeY = Math.max(46 * u, Math.min(height - 56 * u, cy - 4 * u));
      // Hand sits comfortably between the glowing arc and the student's shoulder
      const handX = worldX + 36 * u;
      const handY = worldY - 12 * u;

      drawTrainee({
        x: traineeX,
        y: traineeY,
        scale: u,
        facing: -1,
        headgear: 'welding',
        handX,
        handY,
        rimColor: `rgba(251, 191, 36, ${0.82 * flicker})`,
        secondHand: 'support',
        drawFrontOverlay: () => {
          // Welding rod connects straight from the arc contact point to the student's gloved hand (zero gap!)
          const rx = handX - worldX;
          const ry = handY - worldY;
          const rLen = Math.hypot(rx, ry) || 1;
          const uxR = rx / rLen;
          const uyR = ry / rLen;

          // Subtle cable trailing down from the electrode holder
          ctx.strokeStyle = 'rgba(30, 41, 59, 0.9)';
          ctx.lineWidth = Math.max(2.5, 3.6 * u);
          ctx.beginPath();
          ctx.moveTo(handX + 8 * u, handY + 4 * u);
          ctx.quadraticCurveTo(traineeX - 6 * u, traineeY + 48 * u, traineeX + 18 * u, height + 6);
          ctx.stroke();

          // Coated electrode rod
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.96)';
          ctx.lineWidth = Math.max(2.2, 3 * u);
          ctx.beginPath();
          ctx.moveTo(worldX + uxR * 3, worldY + uyR * 3);
          ctx.lineTo(handX - uxR * 8 * u, handY - uyR * 8 * u);
          ctx.stroke();

          // Insulated amber/black stinger (electrode holder)
          ctx.strokeStyle = '#E59E24';
          ctx.lineWidth = Math.max(4.5, 6 * u);
          ctx.beginPath();
          ctx.moveTo(handX - uxR * 10 * u, handY - uyR * 10 * u);
          ctx.lineTo(handX + uxR * 10 * u, handY + uyR * 10 * u);
          ctx.stroke();
        },
      });

      // Electric arc glow & cross flare layered cleanly on top so light washes onto helmet & glove
      const glow = ctx.createRadialGradient(worldX, worldY, 0, worldX, worldY, s * 0.56 * flicker);
      glow.addColorStop(0, `rgba(255, 253, 238, ${0.86 * flicker})`);
      glow.addColorStop(0.14, `rgba(125, 211, 252, ${0.44 * flicker})`);
      glow.addColorStop(0.32, `rgba(245, 158, 11, ${0.34 * flicker})`);
      glow.addColorStop(0.65, `rgba(229, 158, 36, ${0.09 * flicker})`);
      glow.addColorStop(1, 'rgba(7, 19, 35, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Core arc star
      const fl = (9 + flicker * 11) * (s / 280);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.92 * flicker})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(worldX - fl, worldY);
      ctx.lineTo(worldX + fl, worldY);
      ctx.moveTo(worldX, worldY - fl * 0.85);
      ctx.lineTo(worldX, worldY + fl * 0.85);
      ctx.stroke();

      if (!prefersReducedMotion && Math.random() < 0.8) {
        spawnSpark(worldX, worldY, 2, 1.4, Math.min(4.6, s * 0.017), ['#FFFDF0', '#FBBF24', '#F59E0B', '#BAE6FD']);
      }
      updateAndDrawParticles(0.1, true);
    };

    // 2. Argon TIG Welding (Clean Electric Cyan Gas Shield Cone)
    const drawArgonTIG = () => {
      if (isStage) drawStageBackdrop('rgba(14, 58, 92, 0.55)');
      drawGrid('rgba(56, 189, 248, 0.09)');
      const s = Math.min(width, height);
      const isDeskHero = isHero && width >= 1024;
      const startX = isDeskHero ? width * 0.48 : width * 0.1;
      const endX = isDeskHero ? width * 0.94 : width * 0.9;
      const seamY = height * (isStage ? 0.62 : width < 640 ? 0.3 : 0.58);
      const prog = (time * 0.14) % 1;
      const arcX = startX + (endX - startX) * prog;
      const pulse = 0.88 + Math.sin(time * 18) * 0.1;
      const plateH = Math.max(24, s * 0.16);

      // Brushed stainless workpiece
      const plate = ctx.createLinearGradient(0, seamY, 0, seamY + plateH);
      plate.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
      plate.addColorStop(1, 'rgba(15, 23, 42, 0.4)');
      ctx.fillStyle = plate;
      ctx.fillRect(startX - 16, seamY, endX - startX + 32, plateH);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX - 16, seamY);
      ctx.lineTo(endX + 16, seamY);
      ctx.stroke();

      // Mirror-smooth argon stack-of-dimes ripples
      const step = Math.max(8, Math.round(s * 0.036));
      for (let bx = startX; bx < arcX; bx += step) {
        const heat = Math.max(0, 1 - (arcX - bx) / (width * 0.55));
        ctx.strokeStyle =
          heat > 0.5
            ? `rgba(125, 211, 252, ${0.5 + heat * 0.5})`
            : `rgba(165, 180, 252, ${0.35 + heat * 0.35})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(bx, seamY, Math.max(4, step * 0.5), -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }

      // Shielding gas dome cone
      const cone = ctx.createRadialGradient(arcX, seamY, 2, arcX, seamY, s * 0.5 * pulse);
      cone.addColorStop(0, `rgba(255, 255, 255, ${0.88 * pulse})`);
      cone.addColorStop(0.18, `rgba(56, 189, 248, ${0.54 * pulse})`);
      cone.addColorStop(0.48, `rgba(14, 165, 233, ${0.18 * pulse})`);
      cone.addColorStop(1, 'rgba(7, 19, 35, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, width, height);

      // Expanding argon gas rings
      for (let r = 0; r < 2; r++) {
        const rp = (time * 0.55 + r * 0.5) % 1;
        ctx.beginPath();
        ctx.arc(arcX, seamY, 10 + rp * s * 0.28, Math.PI, Math.PI * 2);
        ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - rp) * 0.5})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // Tungsten torch & ceramic cup
      const torchH = Math.max(54, s * 0.32);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(arcX, seamY - 3);
      ctx.lineTo(arcX + torchH * 0.38, seamY - torchH);
      ctx.stroke();
      ctx.fillStyle = 'rgba(244, 114, 182, 0.85)'; // pink ceramic TIG cup
      ctx.save();
      ctx.translate(arcX + torchH * 0.14, seamY - torchH * 0.38);
      ctx.rotate(0.36);
      ctx.fillRect(-7, -14, 14, 22);
      ctx.restore();

      if (!prefersReducedMotion && Math.random() < 0.35) {
        spawnSpark(arcX, seamY, 1, 1.0, 2.5, ['#E0F2FE', '#7DD3FC', '#FFFFFF']);
      }

      const tigScale = Math.min(1.0, s / 280);
      const torchTopX = arcX + torchH * 0.34;
      const torchTopY = seamY - torchH * 0.82;
      drawTrainee({
        x: Math.min(width - 26 * tigScale, torchTopX + 42 * tigScale),
        y: seamY - 12 * tigScale,
        scale: tigScale,
        facing: -1,
        headgear: 'welding',
        handX: torchTopX,
        handY: torchTopY,
        rimColor: `rgba(125, 211, 252, ${0.85 * pulse})`,
        secondHand: 'support',
      });

      updateAndDrawParticles(0.05, true);
    };

    // 3. MIG Welding (Continuous Wire Feed + Steady Amber Spray)
    const drawMIG = () => {
      if (isStage) drawStageBackdrop('rgba(56, 38, 18, 0.5)');
      drawGrid('rgba(245, 158, 11, 0.09)');
      const s = Math.min(width, height);
      const isDeskHero = isHero && width >= 1024;
      const startX = isDeskHero ? width * 0.48 : width * 0.1;
      const endX = isDeskHero ? width * 0.94 : width * 0.9;
      const seamY = height * (isStage ? 0.64 : width < 640 ? 0.31 : 0.6);
      const prog = (time * 0.18) % 1;
      const arcX = startX + (endX - startX) * prog;
      const flicker = 0.82 + Math.sin(time * 36) * 0.14;

      // Steel joint plate
      ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
      ctx.fillRect(startX - 16, seamY, endX - startX + 32, Math.max(24, s * 0.16));
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX - 16, seamY);
      ctx.lineTo(endX + 16, seamY);
      ctx.stroke();

      // Continuous thick amber weld bead
      const bg = ctx.createLinearGradient(startX, seamY, arcX, seamY);
      bg.addColorStop(0, 'rgba(120, 113, 108, 0.45)');
      bg.addColorStop(0.7, 'rgba(245, 158, 11, 0.92)');
      bg.addColorStop(1, 'rgba(255, 250, 230, 1)');
      ctx.strokeStyle = bg;
      ctx.lineWidth = Math.max(6, s * 0.03);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, seamY);
      ctx.lineTo(arcX, seamY);
      ctx.stroke();

      // Dashed continuous wire feed entering contact tip
      const gunH = Math.max(58, s * 0.34);
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -time * 130;
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.92)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(arcX - gunH * 0.46, seamY - gunH);
      ctx.lineTo(arcX, seamY);
      ctx.stroke();
      ctx.restore();

      // MIG nozzle sleeve
      ctx.save();
      ctx.translate(arcX - gunH * 0.32, seamY - gunH * 0.7);
      ctx.rotate(-0.44);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
      ctx.fillRect(-7, -22, 14, 30);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-6, 4, 12, 6);
      ctx.restore();

      const glow = ctx.createRadialGradient(arcX, seamY, 0, arcX, seamY, s * 0.54 * flicker);
      glow.addColorStop(0, `rgba(255, 250, 224, ${0.8 * flicker})`);
      glow.addColorStop(0.2, `rgba(251, 191, 36, ${0.46 * flicker})`);
      glow.addColorStop(0.55, `rgba(217, 119, 6, ${0.14 * flicker})`);
      glow.addColorStop(1, 'rgba(7, 19, 35, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      if (!prefersReducedMotion) {
        spawnSpark(arcX, seamY, 2, 1.5, Math.min(4.8, s * 0.017), ['#FEF3C7', '#FBBF24', '#FB923C'], -Math.PI * 0.55, -Math.PI * 0.05);
      }

      const migScale = Math.min(1.0, s / 280);
      const gunGripX = arcX - gunH * 0.36;
      const gunGripY = seamY - gunH * 0.8;
      drawTrainee({
        x: Math.max(26 * migScale, gunGripX - 42 * migScale),
        y: seamY - 12 * migScale,
        scale: migScale,
        facing: 1,
        headgear: 'welding',
        handX: gunGripX,
        handY: gunGripY,
        rimColor: `rgba(251, 191, 36, ${0.8 * flicker})`,
        secondHand: 'support',
      });

      updateAndDrawParticles(0.1, true);
    };

    // 4. Gas Welding (Oxy-Acetylene Dual Flame)
    const drawGasWelding = () => {
      if (isStage) drawStageBackdrop('rgba(62, 30, 16, 0.5)');
      drawGrid('rgba(251, 146, 60, 0.08)');
      const s = Math.min(width, height);
      const isDeskHero = isHero && width >= 1024;
      const cx = isDeskHero ? width * 0.72 : width * 0.5;
      const cy = height * (isStage ? 0.62 : width < 640 ? 0.31 : 0.56);
      const swayX = Math.sin(time * 0.85) * Math.min(isDeskHero ? width * 0.12 : width * 0.24, 90);
      const fx = cx + swayX;
      const fy = cy;
      const fPulse = 1 + Math.sin(time * 22) * 0.1 + Math.cos(time * 31) * 0.06;
      const fScale = Math.max(0.85, s / 260);

      // Heated steel joint
      const halfLine = isDeskHero ? width * 0.2 : width * 0.38;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
      ctx.fillRect(cx - halfLine, cy, halfLine * 2, Math.max(20, s * 0.12));
      const heatPool = ctx.createRadialGradient(fx, fy, 4, fx, fy, 65 * fScale);
      heatPool.addColorStop(0, 'rgba(254, 215, 170, 0.95)');
      heatPool.addColorStop(0.45, 'rgba(249, 115, 22, 0.6)');
      heatPool.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = heatPool;
      ctx.beginPath();
      ctx.arc(fx, fy, 65 * fScale, 0, Math.PI * 2);
      ctx.fill();

      // Warm outer orange flame plume
      const outer = ctx.createRadialGradient(fx, fy - 24 * fScale, 4, fx, fy - 24 * fScale, s * 0.55 * fPulse);
      outer.addColorStop(0, 'rgba(251, 146, 60, 0.58)');
      outer.addColorStop(0.42, 'rgba(234, 88, 12, 0.24)');
      outer.addColorStop(1, 'rgba(7, 19, 35, 0)');
      ctx.fillStyle = outer;
      ctx.fillRect(0, 0, width, height);

      // Torch & Dual Flame Cones
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(fScale, fScale);
      ctx.rotate(-0.45);
      ctx.beginPath();
      ctx.moveTo(-16, -54);
      ctx.quadraticCurveTo(0, 14 * fPulse, 16, -54);
      ctx.closePath();
      ctx.fillStyle = 'rgba(249, 115, 22, 0.78)';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-8, -50);
      ctx.quadraticCurveTo(0, -2 * fPulse, 8, -50);
      ctx.closePath();
      ctx.fillStyle = 'rgba(125, 211, 252, 0.95)';
      ctx.fill();

      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(-5.5, -88, 11, 40);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(-7, -96, 14, 10);
      ctx.restore();

      if (!prefersReducedMotion && Math.random() < 0.45) {
        spawnSpark(fx, fy, 1, 0.8, 2.0, ['#FDBA74', '#F97316', '#FEF08A'], -Math.PI * 0.75, -Math.PI * 0.25);
      }

      const gasScale = Math.min(1.0, s / 280);
      const gasHandX = fx - Math.sin(0.45) * 86 * fScale;
      const gasHandY = fy - Math.cos(0.45) * 86 * fScale;
      drawTrainee({
        x: Math.max(26 * gasScale, gasHandX - 40 * gasScale),
        y: fy - 12 * gasScale,
        scale: gasScale,
        facing: 1,
        headgear: 'goggles',
        handX: gasHandX,
        handY: gasHandY,
        rimColor: 'rgba(251, 146, 60, 0.85)',
        secondHand: 'support',
      });

      updateAndDrawParticles(-0.025, false);
    };

    // 5. Pipe Fitting (Precision Alignment & Snapping Flanges)
    const drawPipeFitting = () => {
      if (isStage) drawStageBackdrop('rgba(16, 48, 82, 0.55)');
      drawGrid('rgba(56, 189, 248, 0.09)');
      const s = Math.min(width, height);
      const isDeskHero = isHero && width >= 1024;
      const cx = isDeskHero ? width * 0.72 : width * 0.5;
      const cy = height * (isStage ? 0.5 : width < 640 ? 0.28 : 0.52);
      const maxGap = Math.max(18, Math.min(44, (isDeskHero ? width * 0.05 : width * 0.08)));
      const gap = (Math.sin(time * 1.1) * 0.5 + 0.5) * maxGap + 4;
      const pR = Math.max(18, Math.min(34, s * 0.13));
      const pLen = Math.min(isDeskHero ? width * 0.16 : width * 0.34, s * 0.56);
      const flW = Math.max(9, pR * 0.36);

      // Dashed alignment centerline
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = 'rgba(229, 158, 36, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(Math.max(14, cx - pLen - maxGap - 30), cy);
      ctx.lineTo(Math.min(width - 14, cx + pLen + maxGap + 30), cy);
      ctx.stroke();
      ctx.restore();

      const drawPipeHalf = (x: number, flangeX: number) => {
        const pGrad = ctx.createLinearGradient(0, cy - pR, 0, cy + pR);
        pGrad.addColorStop(0, 'rgba(71, 85, 105, 0.85)');
        pGrad.addColorStop(0.35, 'rgba(186, 230, 253, 0.38)');
        pGrad.addColorStop(1, 'rgba(15, 23, 42, 0.92)');
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.68)';
        ctx.lineWidth = 1.8;
        ctx.fillRect(x, cy - pR, pLen, pR * 2);
        ctx.strokeRect(x, cy - pR, pLen, pR * 2);

        ctx.fillStyle = 'rgba(229, 158, 36, 0.62)';
        ctx.fillRect(flangeX, cy - pR - 12, flW, pR * 2 + 24);
        ctx.strokeRect(flangeX, cy - pR - 12, flW, pR * 2 + 24);

        // Bolt studs
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(flangeX + flW * 0.25, cy - pR - 8, flW * 0.5, 4);
        ctx.fillRect(flangeX + flW * 0.25, cy + pR + 4, flW * 0.5, 4);
      };

      drawPipeHalf(cx - gap - pLen, cx - gap - flW);
      drawPipeHalf(cx + gap, cx + gap);

      // Lock-on alignment pulse when flanges meet
      if (gap < 15) {
        const alpha = (15 - gap) / 15;
        ctx.beginPath();
        ctx.arc(cx, cy, 14 + alpha * s * 0.26, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(229, 158, 36, ${alpha * 0.9})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      // Trainee guiding left pipe flange into alignment
      const pfScale = Math.min(0.95, s / 290);
      drawTrainee({
        x: Math.max(24 * pfScale, cx - gap - flW - 36 * pfScale),
        y: cy + 16 * pfScale,
        scale: pfScale,
        facing: 1,
        headgear: 'hardhat',
        handX: cx - gap - flW * 0.5,
        handY: cy - pR * 0.4,
        rimColor: 'rgba(125, 211, 252, 0.7)',
        secondHand: 'support',
      });
    };

    // 6. Pipe Fabrication (Isometric Spool Drawing Itself)
    const drawPipeFabrication = () => {
      if (isStage) drawStageBackdrop('rgba(18, 46, 78, 0.55)');
      drawGrid('rgba(229, 158, 36, 0.085)');
      const isDeskHero = isHero && width >= 1024;
      const padX = isDeskHero ? width * 0.5 : width * 0.14;
      const w = isDeskHero ? width * 0.42 : width - padX * 2;
      const padY = height * (isStage ? 0.2 : 0.16);
      const h = height * (isStage ? 0.62 : 0.5);

      const pts = [
        [padX, padY + h * 0.92],
        [padX + w * 0.28, padY + h * 0.62],
        [padX + w * 0.52, padY + h * 0.78],
        [padX + w * 0.52, padY + h * 0.25],
        [padX + w, padY + h * 0.05],
      ];

      // Ghost blueprint path
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = Math.max(10, Math.min(width, height) * 0.055);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      // Glowing progressive isometric spool line
      const totalSegs = pts.length - 1;
      const drawProg = (time * 0.28) % 1.25;
      const activePos = Math.min(totalSegs, drawProg * totalSegs);
      ctx.strokeStyle = 'rgba(229, 158, 36, 0.95)';
      ctx.lineWidth = Math.max(4.5, Math.min(width, height) * 0.025);
      ctx.beginPath();
      let tipX = pts[0][0];
      let tipY = pts[0][1];
      ctx.moveTo(tipX, tipY);
      for (let i = 0; i < totalSegs; i++) {
        const segT = Math.max(0, Math.min(1, activePos - i));
        if (segT <= 0) break;
        tipX = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * segT;
        tipY = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * segT;
        ctx.lineTo(tipX, tipY);
      }
      ctx.stroke();

      // Flange & elbow joint rings
      pts.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = '#0F243E';
        ctx.fill();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Active drafting laser point
      const pulse = 7 + Math.sin(time * 9) * 3;
      ctx.beginPath();
      ctx.arc(tipX, tipY, pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 243, 199, 1)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tipX, tipY, pulse * 2.1, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(229, 158, 36, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Trainee inspecting & marking spool fabrication line
      const fabScale = Math.min(0.92, Math.min(width, height) / 300);
      drawTrainee({
        x: Math.min(width - 24 * fabScale, padX + w * 0.85),
        y: padY + h * 0.58,
        scale: fabScale,
        facing: -1,
        headgear: 'hardhat',
        handX: Math.min(width - 10, Math.max(tipX, padX + w * 0.5)),
        handY: tipY,
        rimColor: 'rgba(251, 191, 36, 0.72)',
      });
    };

    // 7. Steel Fitting (H-Beam / 90° Gusset Plate Bolt Alignment)
    const drawSteelFitting = () => {
      if (isStage) drawStageBackdrop('rgba(24, 42, 68, 0.55)');
      drawGrid('rgba(148, 163, 184, 0.095)');
      const s = Math.min(width, height);
      const isDeskHero = isHero && width >= 1024;
      const colW = Math.max(28, s * 0.14);
      const colH = Math.min(height * 0.72, s * 0.76);
      const beamLen = Math.min(isDeskHero ? width * 0.24 : width * 0.46, s * 0.78);
      const beamH = Math.max(32, s * 0.16);
      const maxSlide = Math.max(18, Math.min(36, width * 0.07));
      const slide = (Math.sin(time * 0.95) * 0.5 + 0.5) * maxSlide;
      const totalW = colW + maxSlide + beamLen;
      const colX = isDeskHero ? width * 0.72 - totalW * 0.5 : (width - totalW) * 0.5;
      const cy = height * (isStage ? 0.5 : width < 640 ? 0.29 : 0.54);
      const joinX = colX + colW;

      // Vertical H-beam column
      ctx.fillStyle = 'rgba(30, 58, 95, 0.88)';
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.fillRect(colX, cy - colH / 2, colW, colH);
      ctx.strokeRect(colX, cy - colH / 2, colW, colH);

      // Horizontal I-beam sliding in
      ctx.fillStyle = 'rgba(51, 65, 85, 0.86)';
      ctx.fillRect(joinX + slide, cy - beamH / 2, beamLen, beamH);
      ctx.strokeRect(joinX + slide, cy - beamH / 2, beamLen, beamH);
      // Center web line
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.3)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(joinX + slide, cy - beamH * 0.32);
      ctx.lineTo(joinX + slide + beamLen, cy - beamH * 0.32);
      ctx.moveTo(joinX + slide, cy + beamH * 0.32);
      ctx.lineTo(joinX + slide + beamLen, cy + beamH * 0.32);
      ctx.stroke();

      // 90° square calibration marker
      const sq = Math.max(18, s * 0.09);
      ctx.strokeStyle = 'rgba(229, 158, 36, 0.95)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(joinX, cy - beamH / 2 - sq);
      ctx.lineTo(joinX + sq, cy - beamH / 2 - sq);
      ctx.lineTo(joinX + sq, cy - beamH / 2);
      ctx.stroke();

      // Bolt targets
      const locked = slide < 7;
      const bolts = [
        [joinX + 10 + slide, cy - beamH * 0.2],
        [joinX + 10 + slide, cy + beamH * 0.2],
        [joinX + 26 + slide, cy - beamH * 0.2],
        [joinX + 26 + slide, cy + beamH * 0.2],
      ];
      bolts.forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = locked ? '#FBBF24' : 'rgba(148, 163, 184, 0.72)';
        ctx.fill();
      });

      // Trainee fitting & bolting the steel beam joint
      const sfScale = Math.min(0.92, s / 300);
      drawTrainee({
        x: Math.min(width - 24 * sfScale, joinX + slide + beamLen * 0.58),
        y: cy + beamH * 0.42 + 6 * sfScale,
        scale: sfScale,
        facing: -1,
        headgear: 'hardhat',
        handX: joinX + slide + 16,
        handY: cy + 4,
        rimColor: locked ? 'rgba(251, 191, 36, 0.9)' : 'rgba(148, 163, 184, 0.65)',
        secondHand: 'support',
      });
    };

    // 8. Steel Fabrication (Structural Truss & Traveling Tack-Weld Pulse)
    const drawSteelFabrication = () => {
      if (isStage) drawStageBackdrop('rgba(22, 46, 72, 0.55)');
      drawGrid('rgba(229, 158, 36, 0.085)');
      const isDeskHero = isHero && width >= 1024;
      const sx = isDeskHero ? width * 0.48 : width * 0.08;
      const w = isDeskHero ? width * 0.46 : width * 0.84;
      const topY = height * (isStage ? 0.28 : width < 640 ? 0.15 : 0.34);
      const botY = height * (isStage ? 0.72 : width < 640 ? 0.43 : 0.72);
      const bays = width < 420 ? 4 : 6;
      const step = w / bays;

      // Top & bottom structural chords
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(sx, topY);
      ctx.lineTo(sx + w, topY);
      ctx.moveTo(sx, botY);
      ctx.lineTo(sx + w, botY);
      ctx.stroke();

      // Webbing diagonals
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 2;
      for (let i = 0; i < bays; i++) {
        const x1 = sx + i * step;
        const x2 = x1 + step;
        ctx.beginPath();
        ctx.moveTo(x1, botY);
        ctx.lineTo(x1, topY);
        ctx.moveTo(x1, i % 2 === 0 ? botY : topY);
        ctx.lineTo(x2, i % 2 === 0 ? topY : botY);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(sx + w, botY);
      ctx.lineTo(sx + w, topY);
      ctx.stroke();

      // Traveling weld-tack node pulse
      const activeIdx = Math.floor((time * 2.1) % (bays + 1));
      for (let i = 0; i <= bays; i++) {
        const nx = sx + i * step;
        const ny = i % 2 === 0 ? topY : botY;
        const isActive = i === activeIdx;
        ctx.beginPath();
        ctx.arc(nx, ny, isActive ? 9 + Math.sin(time * 18) * 3 : 4.2, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? '#FFF3C7' : 'rgba(229, 158, 36, 0.65)';
        ctx.fill();
        if (isActive) {
          ctx.beginPath();
          ctx.arc(nx, ny, 24, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // Trainee tack-welding/inspecting structural truss nodes
      const sFabScale = Math.min(0.9, Math.min(width, height) / 310);
      const activeX = sx + activeIdx * step;
      const activeY = activeIdx % 2 === 0 ? topY : botY;
      const onRight = activeX < sx + w * 0.6;
      drawTrainee({
        x: onRight
          ? Math.min(width - 24 * sFabScale, activeX + 46 * sFabScale)
          : Math.max(24 * sFabScale, activeX - 46 * sFabScale),
        y: Math.min(height - 52 * sFabScale, botY - 4 * sFabScale),
        scale: sFabScale,
        facing: onRight ? -1 : 1,
        headgear: 'welding',
        handX: activeX,
        handY: activeY,
        rimColor: 'rgba(251, 191, 36, 0.85)',
      });
    };

    // 9. Plumbing (Pressurized Water Flow Network & Valve Wheel)
    const drawPlumbing = () => {
      if (isStage) drawStageBackdrop('rgba(12, 52, 82, 0.55)');
      drawGrid('rgba(56, 189, 248, 0.09)');
      const s = Math.min(width, height);
      const isDeskHero = isHero && width >= 1024;
      const yTop = height * (isStage ? 0.34 : width < 640 ? 0.16 : 0.34);
      const yBot = height * (isStage ? 0.68 : width < 640 ? 0.42 : 0.68);
      const xStart = isDeskHero ? width * 0.48 : width * 0.06;
      const xMid = isDeskHero ? width * 0.71 : width * 0.46;
      const p1 = [
        [xStart, yTop],
        [xMid, yTop],
        [xMid, yBot],
        [width * 0.94, yBot],
      ];

      // Pipe casing
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
      ctx.lineWidth = Math.max(12, s * 0.075);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      p1.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      // Pressurized cyan flow pulse
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.98)';
      ctx.lineWidth = Math.max(4, s * 0.022);
      ctx.setLineDash([14, 20]);
      ctx.lineDashOffset = -time * 95;
      ctx.beginPath();
      p1.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.restore();

      // Rotating Gate Valve Wheel at elbow
      const vr = Math.max(16, s * 0.1);
      ctx.save();
      ctx.translate(xMid, yTop);
      ctx.rotate(time * 0.9);
      ctx.fillStyle = 'rgba(15, 36, 62, 0.9)';
      ctx.beginPath();
      ctx.arc(0, 0, vr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-vr, 0);
      ctx.lineTo(vr, 0);
      ctx.moveTo(0, -vr);
      ctx.lineTo(0, vr);
      ctx.stroke();
      ctx.restore();

      // Trainee turning the gate valve wheel
      const plScale = Math.min(0.95, s / 290);
      const handAng = time * 0.9;
      drawTrainee({
        x: Math.max(24 * plScale, xMid - vr - 38 * plScale),
        y: yTop + 18 * plScale,
        scale: plScale,
        facing: 1,
        headgear: 'hardhat',
        handX: xMid + Math.cos(handAng) * vr * 0.85,
        handY: yTop + Math.sin(handAng) * vr * 0.85,
        rimColor: 'rgba(125, 211, 252, 0.78)',
        secondHand: 'support',
      });
    };

    // 10. Rigging & Lifting (Swinging Crane Cable, Hook & Suspended Steel Beam)
    const drawRigging = () => {
      if (isStage) drawStageBackdrop('rgba(28, 46, 68, 0.55)');
      drawGrid('rgba(229, 158, 36, 0.085)');
      const s = Math.min(width, height);
      const isDeskHero = isHero && width >= 1024;
      const pivotX = isDeskHero ? width * 0.72 : width * 0.5;
      const pivotY = 12;
      const angle = Math.sin(time * 0.9) * 0.18;
      const cableLen = isStage ? height * 0.44 : width < 640 ? Math.min(height * 0.25, 165) : height * 0.48;
      const hookX = pivotX + Math.sin(angle) * cableLen;
      const hookY = pivotY + Math.cos(angle) * cableLen;

      // Overhead crane girder track
      const trackHalf = isDeskHero ? width * 0.2 : width * 0.4;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.62)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pivotX - trackHalf, pivotY);
      ctx.lineTo(pivotX + trackHalf, pivotY);
      ctx.stroke();

      // Trolley carriage
      ctx.fillStyle = '#E59E24';
      ctx.fillRect(pivotX - 18, pivotY - 5, 36, 12);

      // Swing path arc
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(229, 158, 36, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, cableLen, Math.PI * 0.36, Math.PI * 0.64);
      ctx.stroke();
      ctx.restore();

      // Main hoist wire cable
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY + 6);
      ctx.lineTo(hookX, hookY);
      ctx.stroke();

      // Pulley hook block
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(hookX - 11, hookY - 7, 22, 16);

      // Rigging slings & suspended I-beam load
      const beamY = hookY + Math.max(32, s * 0.19);
      const halfBeam = Math.min(width * 0.32, s * 0.42);
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hookX, hookY + 9);
      ctx.lineTo(hookX - halfBeam * 0.72, beamY);
      ctx.moveTo(hookX, hookY + 9);
      ctx.lineTo(hookX + halfBeam * 0.72, beamY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(30, 58, 95, 0.92)';
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
      ctx.lineWidth = 1.8;
      ctx.fillRect(hookX - halfBeam, beamY, halfBeam * 2, Math.max(16, s * 0.085));
      ctx.strokeRect(hookX - halfBeam, beamY, halfBeam * 2, Math.max(16, s * 0.085));

      // Center-of-gravity crosshair
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hookX, beamY + Math.max(8, s * 0.042), 11, 0, Math.PI * 2);
      ctx.stroke();

      // Rigger trainee giving hand signal beside the lifted beam
      const rgScale = Math.min(0.92, s / 300);
      drawTrainee({
        x: Math.max(26 * rgScale, pivotX - halfBeam - 34 * rgScale),
        y: Math.min(height - 54 * rgScale, beamY - 22 * rgScale),
        scale: rgScale,
        facing: 1,
        headgear: 'hardhat',
        handX: pivotX - halfBeam + 6,
        handY: beamY + 6,
        rimColor: 'rgba(251, 191, 36, 0.75)',
        secondHand: 'signal',
      });
    };

    const drawScene = () => {
      ctx.clearRect(0, 0, width, height);
      switch (courseId) {
        case 'welding-1g-6g':
          drawWelding6G();
          break;
        case 'argon-welding-tig':
          drawArgonTIG();
          break;
        case 'mig-welding':
          drawMIG();
          break;
        case 'gas-welding':
          drawGasWelding();
          break;
        case 'pipe-fitting':
          drawPipeFitting();
          break;
        case 'pipe-fabrication':
          drawPipeFabrication();
          break;
        case 'steel-fitting':
          drawSteelFitting();
          break;
        case 'steel-fabrication':
          drawSteelFabrication();
          break;
        case 'plumbing':
          drawPlumbing();
          break;
        case 'rigging':
          drawRigging();
          break;
        default:
          if (category === 'fabrication') drawPipeFabrication();
          else if (category === 'civil') drawPlumbing();
          else drawWelding6G();
          break;
      }
    };

    resize();

    if (prefersReducedMotion) {
      time = 0.55;
      drawScene();
      const handleReducedResize = () => {
        resize();
        drawScene();
      };
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleReducedResize) : null;
      if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
      window.addEventListener('resize', handleReducedResize);
      return () => {
        ro?.disconnect();
        window.removeEventListener('resize', handleReducedResize);
      };
    }

    let isIntersecting = !pauseWhenOffscreen;
    let isRunning = false;

    const render = () => {
      if (!isIntersecting) {
        isRunning = false;
        animationId = 0;
        return;
      }
      time += 0.016;
      drawScene();
      animationId = window.requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (isRunning) return;
      isRunning = true;
      animationId = window.requestAnimationFrame(render);
    };

    const stopLoop = () => {
      if (animationId) {
        window.cancelAnimationFrame(animationId);
        animationId = 0;
      }
      isRunning = false;
    };

    // Draw an initial crisp frame right away so even offscreen/cached cards look sharp
    time = 0.55;
    drawScene();

    let io: IntersectionObserver | null = null;
    if (pauseWhenOffscreen && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isIntersecting = Boolean(entry?.isIntersecting);
          if (isIntersecting) startLoop();
          else stopLoop();
        },
        { rootMargin: '80px' }
      );
      io.observe(canvas);
    } else {
      startLoop();
    }

    const handleResize = () => {
      resize();
      if (!isRunning) drawScene();
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', handleResize);

    return () => {
      stopLoop();
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [courseId, category, variant, pauseWhenOffscreen]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
