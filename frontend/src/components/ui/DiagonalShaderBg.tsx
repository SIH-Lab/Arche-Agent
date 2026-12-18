"use client";

import React, { useEffect, useRef } from "react";

interface DiagonalShaderBgProps {
  className?: string;
  subtle?: boolean;
}

/**
 * Live 60fps animated diagonal prism louver shader matching Kairox's luminous copper,
 * cool ice-blue, and dark obsidian specular bands. Honors prefers-reduced-motion.
 */
export function DiagonalShaderBg({ className = "", subtle = false }: DiagonalShaderBgProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animId = 0;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };

    resize();
    window.addEventListener("resize", resize);

    const blades = [
      { pos: -0.78, w: 0.14, palette: "ice", intensity: 0.55 },
      { pos: -0.62, w: 0.15, palette: "silver", intensity: 0.65 },
      { pos: -0.45, w: 0.16, palette: "ice", intensity: 0.85 },
      { pos: -0.28, w: 0.15, palette: "copper", intensity: 0.92 },
      { pos: -0.11, w: 0.16, palette: "copper", intensity: 1.0 },
      { pos: 0.06, w: 0.15, palette: "silver", intensity: 0.95 },
      { pos: 0.22, w: 0.17, palette: "ice", intensity: 0.95 },
      { pos: 0.39, w: 0.15, palette: "ice", intensity: 0.78 },
      { pos: 0.55, w: 0.16, palette: "copper", intensity: 0.88 },
      { pos: 0.72, w: 0.15, palette: "silver", intensity: 0.65 },
    ];

    const draw = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const elapsed = motionQuery.matches ? 0 : (now - startTime) * 0.00045;
      const scale = subtle ? 0.68 : 1;

      ctx.fillStyle = "#08080a";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.45);
      ctx.rotate(-0.72);
      const span = Math.hypot(w, h) * 1.45;

      blades.forEach((b, idx) => {
        const wave = Math.sin(elapsed + idx * 0.75);
        const shift = wave * 0.025;
        const glow = (0.85 + 0.15 * Math.cos(elapsed * 1.3 + idx)) * b.intensity * scale;
        const x0 = (b.pos + shift) * span;
        const bw = b.w * span;

        const g = ctx.createLinearGradient(x0, 0, x0 + bw, 0);
        // Razor dark shadow crease on left edge of louver
        g.addColorStop(0.0, "#050507");
        g.addColorStop(0.05, "rgba(10, 10, 13, 0.96)");

        if (b.palette === "copper") {
          g.addColorStop(0.11, `rgba(255, 240, 230, ${0.42 * glow})`);
          g.addColorStop(0.24, `rgba(205, 134, 108, ${0.78 * glow})`);
          g.addColorStop(0.52, `rgba(148, 89, 70, ${0.58 * glow})`);
          g.addColorStop(0.84, "rgba(26, 20, 19, 0.92)");
        } else if (b.palette === "ice") {
          g.addColorStop(0.11, `rgba(244, 251, 255, ${0.52 * glow})`);
          g.addColorStop(0.24, `rgba(159, 208, 222, ${0.72 * glow})`);
          g.addColorStop(0.54, `rgba(88, 122, 136, ${0.48 * glow})`);
          g.addColorStop(0.84, "rgba(18, 22, 26, 0.92)");
        } else {
          g.addColorStop(0.11, `rgba(255, 255, 255, ${0.55 * glow})`);
          g.addColorStop(0.26, `rgba(195, 202, 208, ${0.52 * glow})`);
          g.addColorStop(0.58, `rgba(74, 78, 84, ${0.42 * glow})`);
          g.addColorStop(0.86, "rgba(14, 14, 17, 0.94)");
        }
        g.addColorStop(1.0, "#050507");

        ctx.fillStyle = g;
        ctx.fillRect(x0, -span, bw + 1, span * 2);

        // Crisp 1.5px specular ridge along each louver highlight
        ctx.fillStyle = `rgba(255, 255, 255, ${0.14 * glow})`;
        ctx.fillRect(x0 + bw * 0.105, -span, 1.5, span * 2);
      });

      ctx.restore();

      // Subtle atmospheric bottom-left scrim so light white H1 reads effortlessly
      const scrim = ctx.createRadialGradient(
        w * 0.25,
        h * 0.84,
        w * 0.04,
        w * 0.35,
        h * 0.72,
        Math.max(w, h) * 0.65
      );
      scrim.addColorStop(0, "rgba(7, 7, 9, 0.78)");
      scrim.addColorStop(0.55, "rgba(7, 7, 9, 0.38)");
      scrim.addColorStop(1, "rgba(7, 7, 9, 0.08)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, w, h);

      if (!motionQuery.matches) {
        animId = requestAnimationFrame(draw);
      }
    };

    animId = requestAnimationFrame(draw);
    const onMotionChange = () => {
      cancelAnimationFrame(animId);
      animId = requestAnimationFrame(draw);
    };
    motionQuery.addEventListener?.("change", onMotionChange);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      motionQuery.removeEventListener?.("change", onMotionChange);
    };
  }, [subtle]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden arche-shader-fallback ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
