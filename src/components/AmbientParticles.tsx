"use client";

import React, { useEffect, useRef } from "react";

export type ParticleTheme = "coffee" | "jasmine" | "seashells" | "underwater";

interface AmbientParticlesProps {
  theme: ParticleTheme;
  reducedMotion: boolean;
  density?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  vAngle: number;
  alpha: number;
  phase: number;
  variant: number;
}

export function AmbientParticles({
  theme,
  reducedMotion,
  density = 24,
  className = "",
}: AmbientParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let isVisible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const width = () => canvas.getBoundingClientRect().width || 800;
    const height = () => canvas.getBoundingClientRect().height || 600;

    const particles: Particle[] = Array.from({ length: density }, (_, i) => ({
      x: Math.random() * width(),
      y: Math.random() * height(),
      vx:
        theme === "underwater"
          ? (Math.random() - 0.5) * 0.25
          : (Math.random() - 0.35) * 0.45,
      vy:
        theme === "underwater"
          ? -(0.22 + Math.random() * 0.45)
          : theme === "coffee"
          ? 0.25 + Math.random() * 0.45
          : theme === "jasmine"
          ? 0.18 + Math.random() * 0.35
          : 0.12 + Math.random() * 0.25,
      size:
        theme === "coffee"
          ? 6 + Math.random() * 6
          : theme === "jasmine"
          ? 7 + Math.random() * 7
          : theme === "seashells"
          ? 8 + Math.random() * 7
          : 3 + Math.random() * 5,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.016,
      alpha: 0.32 + Math.random() * 0.45,
      phase: i * 0.7 + Math.random() * Math.PI * 2,
      variant: i % 3,
    }));

    const drawCoffeeBean = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      const isCherry = p.variant === 0;
      ctx.fillStyle = isCherry ? "#8E2828" : p.variant === 1 ? "#5C351E" : "#3E2212";
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();

      // Specular sheen
      ctx.fillStyle = isCherry
        ? "rgba(255,205,190,0.38)"
        : "rgba(235,195,145,0.22)";
      ctx.beginPath();
      ctx.ellipse(-p.size * 0.28, -p.size * 0.2, p.size * 0.35, p.size * 0.18, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Center crease for roasted bean
      if (!isCherry) {
        ctx.strokeStyle = "rgba(24,11,5,0.75)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-p.size * 0.75, 0);
        ctx.bezierCurveTo(-p.size * 0.2, -p.size * 0.28, p.size * 0.2, p.size * 0.28, p.size * 0.75, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawJasmine = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      const petals = 5;
      for (let k = 0; k < petals; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI * 2) / petals);
        ctx.fillStyle = k % 2 === 0 ? "#FFFDF7" : "#F5EFE0";
        ctx.beginPath();
        ctx.ellipse(p.size * 0.55, 0, p.size * 0.55, p.size * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Golden heart
      ctx.fillStyle = "#E6B85C";
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawSeashell = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      // Scallop / pearlescent fan shell
      const grad = ctx.createLinearGradient(-p.size, -p.size, p.size, p.size);
      grad.addColorStop(0, "#FFF6E9");
      grad.addColorStop(0.55, "#F2CFA7");
      grad.addColorStop(1, "#D8A17E");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, p.size * 0.5);
      ctx.arc(0, p.size * 0.2, p.size * 0.9, Math.PI * 1.15, Math.PI * 1.85);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(130,84,54,0.35)";
      ctx.lineWidth = 0.8;
      for (let r = -2; r <= 2; r++) {
        ctx.beginPath();
        ctx.moveTo(0, p.size * 0.45);
        ctx.lineTo(r * p.size * 0.24, -p.size * 0.55);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawUnderwater = (t: number) => {
      const w = width();
      const h = height();
      // Soft diagonal underwater sun shafts
      ctx.save();
      for (let s = 0; s < 5; s++) {
        const baseX = (w / 5) * s + Math.sin(t * 0.0005 + s) * 32;
        const grad = ctx.createLinearGradient(baseX, 0, baseX + 120, h * 0.85);
        grad.addColorStop(0, "rgba(135, 245, 255, 0.11)");
        grad.addColorStop(0.6, "rgba(18, 164, 181, 0.04)");
        grad.addColorStop(1, "rgba(18, 164, 181, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(baseX - 35, 0);
        ctx.lineTo(baseX + 55, 0);
        ctx.lineTo(baseX + 190, h);
        ctx.lineTo(baseX + 45, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = p.alpha * 0.8;
        ctx.strokeStyle = "rgba(180, 250, 255, 0.7)";
        ctx.fillStyle = "rgba(165, 243, 252, 0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.arc(p.x - p.size * 0.3, p.y - p.size * 0.3, p.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const renderFrame = (time: number) => {
      const w = width();
      const h = height();
      ctx.clearRect(0, 0, w, h);

      if (theme === "underwater") {
        drawUnderwater(time);
      } else {
        for (const p of particles) {
          if (theme === "coffee") drawCoffeeBean(p);
          else if (theme === "jasmine") drawJasmine(p);
          else drawSeashell(p);
        }
      }

      if (!reducedMotion) {
        for (const p of particles) {
          p.x += p.vx + Math.sin(time * 0.001 + p.phase) * 0.22;
          p.y += p.vy;
          p.angle += p.vAngle;

          if (p.y > h + 24) {
            p.y = -20;
            p.x = Math.random() * w;
          } else if (p.y < -24) {
            p.y = h + 20;
            p.x = Math.random() * w;
          }
          if (p.x > w + 24) p.x = -20;
          if (p.x < -24) p.x = w + 20;
        }
      }
    };

    if (reducedMotion) {
      renderFrame(0);
      return () => {
        ro.disconnect();
        io.disconnect();
      };
    }

    const loop = (time: number) => {
      if (isVisible) {
        renderFrame(time);
      }
      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      io.disconnect();
    };
  }, [theme, reducedMotion, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
