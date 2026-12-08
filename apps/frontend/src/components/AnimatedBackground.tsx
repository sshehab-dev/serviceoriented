'use client';

import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
}

export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const palette = [
      'rgba(16, 185, 129, 0.55)', // Emerald
      'rgba(14, 165, 233, 0.50)', // Sky
      'rgba(99, 102, 241, 0.45)', // Indigo
    ];

    const count = Math.min(55, Math.max(28, Math.floor((width * height) / 26000)));
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      r: 1.8 + Math.random() * 2.4,
      color: palette[idx % palette.length],
    }));

    const mouse = { x: -9999, y: -9999 };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('resize', onResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Subtle attraction/repulsion ripple near cursor
        const dxm = p.x - mouse.x;
        const dym = p.y - mouse.y;
        const distMouse = Math.hypot(dxm, dym);
        if (distMouse > 0 && distMouse < 130) {
          p.x += (dxm / distMouse) * 0.8;
          p.y += (dym / distMouse) * 0.8;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.22;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(16, 185, 129, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-slate-50 via-emerald-50/60 to-sky-50/70"
    >
      {/* Flowing Aurora Orbs */}
      <div className="animate-aurora-a absolute -left-24 -top-24 h-[540px] w-[540px] rounded-full bg-gradient-to-br from-emerald-300/45 via-teal-200/35 to-transparent blur-3xl" />
      <div className="animate-aurora-b absolute -right-24 top-1/4 h-[580px] w-[580px] rounded-full bg-gradient-to-bl from-sky-300/45 via-indigo-200/30 to-transparent blur-3xl" />
      <div className="animate-aurora-c absolute -bottom-32 left-1/3 h-[520px] w-[520px] rounded-full bg-gradient-to-tr from-teal-300/45 via-cyan-200/30 to-transparent blur-3xl" />

      {/* Interactive Constellation Particles Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
