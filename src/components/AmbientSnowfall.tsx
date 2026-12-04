"use client";

import React, { useEffect, useRef } from "react";

interface AmbientSnowfallProps {
  className?: string;
}

interface Flake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  crystal: boolean;
  spin: number;
  spinSpeed: number;
}

function createFlake(width: number, height: number, scatterY: boolean): Flake {
  const depth = Math.random(); // 0 = far/small, 1 = near/larger
  const crystal = depth > 0.76 && Math.random() > 0.42;
  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -12 - Math.random() * 40,
    vx: (Math.random() - 0.5) * 10,
    vy: 16 + depth * 34,
    radius: crystal ? 2.6 + depth * 2.2 : 1.0 + depth * 2.3,
    alpha: 0.28 + depth * 0.56,
    swayAmp: 8 + Math.random() * 18,
    swayFreq: 0.45 + Math.random() * 0.75,
    phase: Math.random() * Math.PI * 2,
    crystal,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 0.65,
  };
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
  alpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
  ctx.lineWidth = Math.max(0.75, r * 0.24);
  ctx.lineCap = "round";

  for (let arm = 0; arm < 3; arm += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Full-bleed 60fps canvas snowfall with subtle weightless antigravity pointer drift.
 */
export function AmbientSnowfall({ className = "" }: AmbientSnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const pointer = { x: -9999, y: -9999, active: false };

    const initFlakes = () => {
      const targetCount = width < 768 ? 44 : 74;
      flakes = Array.from({ length: targetCount }, () =>
        createFlake(Math.max(1, width), Math.max(1, height), true),
      );
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        if (f.crystal) {
          drawCrystal(ctx, f.x, f.y, f.radius, f.spin, f.alpha);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const prevW = width;
      const prevH = height;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const targetCount = width < 768 ? 44 : 74;
      if (flakes.length === 0) {
        initFlakes();
      } else {
        const scaleX = prevW > 0 ? width / prevW : 1;
        const scaleY = prevH > 0 ? height / prevH : 1;
        for (const f of flakes) {
          f.x = (((f.x * scaleX) % width) + width) % width;
          f.y = (((f.y * scaleY) % height) + height) % height;
        }
        while (flakes.length < targetCount) {
          flakes.push(createFlake(width, height, true));
        }
        if (flakes.length > targetCount) {
          flakes.length = targetCount;
        }
      }
      if (reduced) {
        drawStaticFrame();
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (reduced || document.hidden) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsedSec = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        const swayX = Math.sin(elapsedSec * f.swayFreq + f.phase) * f.swayAmp;

        // Subtle weightless antigravity drift away from cursor/touch
        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const effectRadius = 115;
          if (distSq > 4 && distSq < effectRadius * effectRadius) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / effectRadius) * 68;
            f.vx += (dx / dist) * push * dt;
            f.y -= (1 - dist / effectRadius) * 28 * dt;
          }
        }

        // Gentle horizontal velocity damping back toward calm drift
        f.vx *= Math.pow(0.28, dt);
        f.x += (f.vx + swayX * 0.45) * dt;
        f.y += f.vy * dt;
        f.spin += f.spinSpeed * dt;

        if (f.x < -20) f.x = width + 20;
        if (f.x > width + 20) f.x = -20;
        if (f.y > height + 20) {
          flakes[i] = createFlake(width, height, false);
          continue;
        }

        if (f.crystal) {
          drawCrystal(ctx, f.x, f.y, f.radius, f.spin, f.alpha);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (reduced || rafId || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        start();
      }
    };
    const onMqChange = () => {
      reduced = mq.matches;
      if (reduced) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        drawStaticFrame();
      } else {
        start();
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    mq.addEventListener("change", onMqChange);

    if (!reduced) {
      start();
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener("change", onMqChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
