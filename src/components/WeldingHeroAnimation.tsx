import React, { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: 'white' | 'gold' | 'amber' | 'cyan';
  bounced: boolean;
}

export const WeldingHeroAnimation: React.FC = () => {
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
    const sparks: Spark[] = [];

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

    const getScene = () => {
      const isMobile = width < 640;
      const seamStartX = isMobile ? width * 0.08 : width * 0.52;
      const seamEndX = isMobile ? width * 0.92 : width * 0.92;
      const seamY = isMobile ? height * 0.72 : height * 0.60;
      const seamLen = Math.max(80, seamEndX - seamStartX);
      return { isMobile, seamStartX, seamEndX, seamY, seamLen };
    };

    const spawnSparks = (x: number, y: number, count: number, burst = false) => {
      for (let i = 0; i < count; i++) {
        // Spray predominantly upward and outward like real arc welding
        const angle = -Math.PI * 0.08 - Math.random() * Math.PI * 0.84;
        const speed = burst
          ? 2.2 + Math.random() * 5.2
          : 1.4 + Math.random() * 3.8;
        const hues: Array<'white' | 'gold' | 'amber' | 'cyan'> = [
          'white',
          'gold',
          'gold',
          'amber',
          'amber',
          'cyan',
        ];
        sparks.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (burst ? 1.0 : 0.4),
          life: 0,
          maxLife: 32 + Math.random() * 55,
          size: 1.6 + Math.random() * 2.1,
          hue: hues[Math.floor(Math.random() * hues.length)],
          bounced: false,
        });
      }
    };

    const drawGrid = (isMobile: boolean) => {
      const gridSize = isMobile ? 36 : 44;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    };

    const drawSteelPlates = (
      seamStartX: number,
      seamEndX: number,
      seamY: number,
      seamLen: number,
      arcX: number
    ) => {
      // Lower steel workpiece base
      const plateTop = seamY;
      const plateHeight = width < 640 ? 48 : 68;
      const plateGrad = ctx.createLinearGradient(0, plateTop, 0, plateTop + plateHeight);
      plateGrad.addColorStop(0, 'rgba(30, 52, 78, 0.85)');
      plateGrad.addColorStop(1, 'rgba(9, 22, 39, 0.1)');
      ctx.fillStyle = plateGrad;
      ctx.fillRect(seamStartX - 24, plateTop, seamLen + 48, plateHeight);

      // Subtle glowing vertical seam lines (blueprint pipe/plate segments)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(seamStartX - 24, plateTop);
      ctx.lineTo(seamEndX + 24, plateTop);
      ctx.stroke();

      // Technical cross ticks on plate
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const tx = seamStartX + (seamLen * i) / 4;
        ctx.beginPath();
        ctx.moveTo(tx, plateTop);
        ctx.lineTo(tx, plateTop + 26);
        ctx.stroke();
      }

      // Deposited weld bead trail behind the arc
      const beadStart = seamStartX;
      const beadEnd = arcX;
      if (beadEnd > beadStart + 2) {
        const beadGrad = ctx.createLinearGradient(beadStart, seamY, beadEnd, seamY);
        beadGrad.addColorStop(0, 'rgba(100, 116, 139, 0.35)');
        beadGrad.addColorStop(0.55, 'rgba(217, 119, 6, 0.65)');
        beadGrad.addColorStop(0.85, 'rgba(245, 158, 11, 0.95)');
        beadGrad.addColorStop(1, 'rgba(255, 250, 230, 1)');

        ctx.strokeStyle = beadGrad;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(beadStart, seamY);
        ctx.lineTo(beadEnd, seamY);
        ctx.stroke();

        // Crisp molten ripples along the bead
        ctx.strokeStyle = 'rgba(255, 240, 200, 0.45)';
        ctx.lineWidth = 1.5;
        for (let bx = beadStart + 10; bx < beadEnd - 4; bx += 10) {
          const heat = Math.max(0, 1 - (beadEnd - bx) / (seamLen * 0.45));
          if (heat <= 0.05) continue;
          ctx.beginPath();
          ctx.arc(bx, seamY, 4.2, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.strokeStyle = `rgba(255, 235, 175, ${heat * 0.6})`;
          ctx.stroke();
        }
      }
    };

    const drawTorchAndArc = (arcX: number, arcY: number, flicker: number, isMobile: boolean) => {
      // Wide ambient golden-blue reflection on background
      const ambientR = (isMobile ? 190 : 260) * (0.9 + flicker * 0.14);
      const ambient = ctx.createRadialGradient(arcX, arcY, 0, arcX, arcY, ambientR);
      ambient.addColorStop(0, `rgba(255, 250, 235, ${0.62 * flicker})`);
      ambient.addColorStop(0.16, `rgba(125, 211, 252, ${0.36 * flicker})`);
      ambient.addColorStop(0.36, `rgba(229, 158, 36, ${0.28 * flicker})`);
      ambient.addColorStop(0.68, `rgba(229, 158, 36, ${0.09 * flicker})`);
      ambient.addColorStop(1, 'rgba(9, 22, 39, 0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, width, height);

      // Angled Welding Electrode / TIG Torch coming down from top-right
      const rodLength = isMobile ? 62 : 84;
      const rodAngle = -Math.PI * 0.36; // tilted cleanly toward the weld direction
      const tipGap = 6;
      const rodStartX = arcX + Math.cos(rodAngle) * tipGap;
      const rodStartY = arcY + Math.sin(rodAngle) * tipGap;
      const rodEndX = arcX + Math.cos(rodAngle) * rodLength;
      const rodEndY = arcY + Math.sin(rodAngle) * rodLength;

      // Subtle torch outer glow
      ctx.strokeStyle = 'rgba(229, 158, 36, 0.25)';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rodStartX, rodStartY);
      ctx.lineTo(rodEndX, rodEndY);
      ctx.stroke();

      // Solid electrode body
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(rodStartX, rodStartY);
      ctx.lineTo(rodEndX, rodEndY);
      ctx.stroke();

      // Glowing tungsten/electrode tip
      ctx.strokeStyle = '#FFF7E6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(arcX, arcY);
      ctx.lineTo(rodStartX, rodStartY);
      ctx.stroke();

      // Electric arc core flare (white-cyan cross star)
      const flare = 12 + flicker * 14;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 * flicker})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(arcX - flare, arcY);
      ctx.lineTo(arcX + flare, arcY);
      ctx.moveTo(arcX, arcY - flare * 0.85);
      ctx.lineTo(arcX, arcY + flare * 0.85);
      ctx.stroke();

      // Core hot white bead ball
      ctx.beginPath();
      ctx.arc(arcX, arcY, 5 + flicker * 3.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * flicker})`;
      ctx.fill();

      // Pulsing arc heat ring
      const ringProgress = (time * 0.9) % 1;
      const ringR = 12 + ringProgress * (isMobile ? 64 : 110);
      ctx.beginPath();
      ctx.arc(arcX, arcY, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - ringProgress) * 0.35})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const { isMobile, seamStartX, seamEndX, seamY, seamLen } = getScene();
      drawGrid(isMobile);
      const arcX = seamStartX + seamLen * 0.62;
      drawSteelPlates(seamStartX, seamEndX, seamY, seamLen, arcX);
      drawTorchAndArc(arcX, seamY, 0.9, isMobile);
    };

    resize();

    if (prefersReducedMotion) {
      drawStaticFrame();
      const handleReducedResize = () => {
        resize();
        drawStaticFrame();
      };
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleReducedResize) : null;
      if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
      window.addEventListener('resize', handleReducedResize);
      return () => {
        ro?.disconnect();
        window.removeEventListener('resize', handleReducedResize);
      };
    }

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      const { isMobile, seamStartX, seamEndX, seamY, seamLen } = getScene();

      // Cycle torch cleanly left -> right along the steel seam (8s cycle)
      const cycle = (time * 0.125) % 1;
      // Pause briefly at end and fade smoothly to restart
      const progress = Math.min(1, cycle / 0.88);
      const arcX = seamStartX + seamLen * progress;
      const arcY = seamY;

      // Subtle natural arc flicker
      const flicker = 0.78 + Math.sin(time * 28) * 0.12 + Math.cos(time * 47) * 0.1;

      drawGrid(isMobile);
      drawSteelPlates(seamStartX, seamEndX, seamY, seamLen, arcX);
      drawTorchAndArc(arcX, arcY, flicker, isMobile);

      // Continuous welding spark shower from the moving tip
      if (cycle < 0.88) {
        if (sparks.length < 75) {
          spawnSparks(arcX, arcY, 2, false);
        }
        if (Math.random() < 0.08 && sparks.length < 85) {
          spawnSparks(arcX, arcY, 5, true);
        }
      }

      // Update & draw sparks with bright glowing streaks & bounce off steel plate
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }

        const prevX = s.x;
        const prevY = s.y;

        s.vy += 0.11; // crisp realistic gravity arc
        s.vx *= 0.992;
        s.x += s.vx;
        s.y += s.vy;

        // Bounce once off the steel plate surface
        if (!s.bounced && s.y >= seamY && s.x >= seamStartX - 30 && s.x <= seamEndX + 30) {
          s.y = seamY;
          s.vy = -Math.abs(s.vy) * 0.42;
          s.vx *= 0.85;
          s.bounced = true;
        }

        const lifeProgress = s.life / s.maxLife;
        const alpha = Math.pow(1 - lifeProgress, 0.85);

        const strokeColor =
          s.hue === 'white'
            ? `rgba(255, 252, 240, ${alpha})`
            : s.hue === 'cyan'
              ? `rgba(186, 230, 253, ${alpha * 0.9})`
              : s.hue === 'amber'
                ? `rgba(245, 158, 11, ${alpha})`
                : `rgba(251, 191, 36, ${alpha})`;

        // Longer velocity streak tail so sparks read clearly
        ctx.beginPath();
        ctx.moveTo(prevX - s.vx * 1.4, prevY - s.vy * 1.4);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = s.size * (1 - lifeProgress * 0.45);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Bright head dot
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.65 * (1 - lifeProgress * 0.35), 0, Math.PI * 2);
        ctx.fillStyle = strokeColor;
        ctx.fill();
      }

      animationId = window.requestAnimationFrame(render);
    };

    // Start with an immediate spark shower so it's visibly alive on frame 1
    const initScene = getScene();
    spawnSparks(initScene.seamStartX + initScene.seamLen * 0.1, initScene.seamY, 14, true);

    animationId = window.requestAnimationFrame(render);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(animationId);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
