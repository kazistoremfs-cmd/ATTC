import React, { useEffect, useRef } from 'react';

interface ClickSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface ArcFlash {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
}

const SPARK_COLORS = ['#FFFDF2', '#FEF3C7', '#FBBF24', '#F59E0B', '#FB923C', '#BAE6FD'];

export const WeldingClickEffect: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let dpr = 1;
    let width = 0;
    let height = 0;
    let animationId = 0;
    let isRunning = false;

    const sparks: ClickSpark[] = [];
    const flashes: ArcFlash[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw electric arc flashes & heat rings
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life += 1;
        if (f.life >= f.maxLife) {
          flashes.splice(i, 1);
          continue;
        }
        const t = f.life / f.maxLife;
        const alpha = Math.pow(1 - t, 1.5);

        // Soft glowing electric arc bloom
        const r = f.radius * (0.45 + t * 0.9);
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        grad.addColorStop(0, `rgba(255, 253, 240, ${alpha * 0.95})`);
        grad.addColorStop(0.22, `rgba(125, 211, 252, ${alpha * 0.6})`);
        grad.addColorStop(0.48, `rgba(245, 158, 11, ${alpha * 0.42})`);
        grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Crisp white cross-star flare during initial strike
        if (t < 0.55) {
          const ft = 1 - t / 0.55;
          const flareLen = 14 + ft * 18;
          ctx.strokeStyle = `rgba(255, 255, 255, ${ft * 0.92})`;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(f.x - flareLen, f.y);
          ctx.lineTo(f.x + flareLen, f.y);
          ctx.moveTo(f.x, f.y - flareLen * 0.85);
          ctx.lineTo(f.x, f.y + flareLen * 0.85);
          ctx.stroke();
        }

        // Expanding heat shock ring
        ctx.strokeStyle = `rgba(251, 191, 36, ${alpha * 0.55})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 6 + t * 38, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw directional welding spark streaks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const px = s.x;
        const py = s.y;
        s.vy += 0.16; // realistic spark gravity
        s.vx *= 0.985;
        s.x += s.vx;
        s.y += s.vy;

        const progress = s.life / s.maxLife;
        const alpha = Math.pow(1 - progress, 0.9);
        ctx.globalAlpha = alpha;

        // Glowing streak tail
        ctx.beginPath();
        ctx.moveTo(px - s.vx * 1.45, py - s.vy * 1.45);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * (1 - progress * 0.4);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Bright molten tip dot
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (sparks.length > 0 || flashes.length > 0) {
        animationId = window.requestAnimationFrame(render);
      } else {
        isRunning = false;
        animationId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const spawnWeldingBurst = (x: number, y: number) => {
      flashes.push({
        x,
        y,
        life: 0,
        maxLife: 16,
        radius: 44,
      });

      const count = width < 640 ? 18 : 24;
      for (let i = 0; i < count; i++) {
        if (sparks.length >= 140) sparks.shift();
        // Full 360° burst with slight upward bias so sparks fan naturally
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.0 + Math.random() * 5.2;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          life: 0,
          maxLife: 22 + Math.random() * 30,
          size: 1.5 + Math.random() * 2.1,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
        });
      }

      if (!isRunning) {
        isRunning = true;
        animationId = window.requestAnimationFrame(render);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      spawnWeldingBurst(e.clientX, e.clientY);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      if (animationId) window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] w-full h-full pointer-events-none"
    />
  );
};
