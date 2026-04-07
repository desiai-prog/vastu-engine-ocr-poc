"use client";
import { useEffect, useRef } from "react";

interface Props {
  onEnter: () => void;
}

export default function LandingScene({ onEnter }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

    let animId: number;
    let w = 0, h = 0;

    // Stars
    const STAR_COUNT = 160;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.2 + 0.2,
      speed: Math.random() * 0.00003 + 0.000005,
      opacity: Math.random() * 0.6 + 0.3,
    }));

    // Orbiting bodies: sun, moon, 3 planets
    const bodies = [
      {
        label: "sun",
        cx: 0.72, cy: 0.28,
        rx: 0.13, ry: 0.07,
        angle: 0,
        speed: 0.00018,
        radius: 18,
        draw(bx: number, by: number) {
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, 54);
          g.addColorStop(0,   "rgba(255,210,80,0.55)");
          g.addColorStop(0.4, "rgba(255,160,40,0.18)");
          g.addColorStop(1,   "rgba(255,120,20,0)");
          ctx.beginPath(); ctx.arc(bx, by, 54, 0, Math.PI * 2);
          ctx.fillStyle = g; ctx.fill();
          const c = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 18);
          c.addColorStop(0,   "#fff5c0");
          c.addColorStop(0.5, "#ffb830");
          c.addColorStop(1,   "#e07010");
          ctx.beginPath(); ctx.arc(bx, by, 18, 0, Math.PI * 2);
          ctx.fillStyle = c; ctx.fill();
        },
      },
      {
        label: "moon",
        cx: 0.28, cy: 0.68,
        rx: 0.11, ry: 0.06,
        angle: Math.PI,
        speed: -0.00013,
        radius: 13,
        draw(bx: number, by: number) {
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, 38);
          g.addColorStop(0, "rgba(180,200,240,0.25)");
          g.addColorStop(1, "rgba(180,200,240,0)");
          ctx.beginPath(); ctx.arc(bx, by, 38, 0, Math.PI * 2);
          ctx.fillStyle = g; ctx.fill();
          ctx.save();
          ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
          ctx.fillStyle = "#c8d8f0"; ctx.fill();
          ctx.beginPath(); ctx.arc(bx + 8, by - 2, 11, 0, Math.PI * 2);
          ctx.fillStyle = "#03050a"; ctx.fill();
          ctx.restore();
        },
      },
      {
        label: "p1",
        cx: 0.5, cy: 0.5, rx: 0.28, ry: 0.14,
        angle: 1.1, speed: 0.00009, radius: 6,
        draw(bx: number, by: number) {
          ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2);
          ctx.fillStyle = "#7c6adc"; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
        },
      },
      {
        label: "p2",
        cx: 0.5, cy: 0.5, rx: 0.36, ry: 0.18,
        angle: 3.7, speed: 0.00006, radius: 5,
        draw(bx: number, by: number) {
          ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#b06070"; ctx.globalAlpha = 0.65; ctx.fill(); ctx.globalAlpha = 1;
        },
      },
      {
        label: "p3",
        cx: 0.5, cy: 0.5, rx: 0.42, ry: 0.21,
        angle: 5.2, speed: 0.000045, radius: 4,
        draw(bx: number, by: number) {
          ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2);
          ctx.fillStyle = "#4aacaa"; ctx.globalAlpha = 0.65; ctx.fill(); ctx.globalAlpha = 1;
        },
      },
    ];

    // Light strobes
    const strobes = [
      { angle: -0.4,  x: 0.15, cycleLen: 7000,  phase: 0    },
      { angle:  0.3,  x: 0.80, cycleLen: 9000,  phase: 3000 },
      { angle: -0.25, x: 0.55, cycleLen: 11000, phase: 5500 },
    ];

    function resize() {
      w = canvas!.width  = window.innerWidth;
      h = canvas!.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function pulse(t: number, period: number, phase: number) {
      const x = ((t + phase) % period) / period;
      if (x < 0.3) return x / 0.3;
      if (x < 0.6) return 1 - (x - 0.3) / 0.3;
      return 0;
    }

    let start: number | null = null;

    function draw(ts: number) {
      if (!start) start = ts;
      const t = ts - start;
      ctx.clearRect(0, 0, w, h);

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0,   "#020409");
      bg.addColorStop(0.5, "#050b14");
      bg.addColorStop(1,   "#020409");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      // Stars
      for (const s of stars) {
        const sx = ((s.x + t * s.speed) % 1) * w;
        const sy = s.y * h;
        ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.opacity})`; ctx.fill();
      }

      // Strobes
      for (const sb of strobes) {
        const alpha = pulse(t, sb.cycleLen, sb.phase) * 0.055;
        if (alpha < 0.001) continue;
        ctx.save();
        ctx.translate(sb.x * w, 0); ctx.rotate(sb.angle);
        const grad = ctx.createLinearGradient(-60, 0, 60, 0);
        grad.addColorStop(0,   "rgba(255,255,255,0)");
        grad.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
        grad.addColorStop(1,   "rgba(255,255,255,0)");
        ctx.fillStyle = grad; ctx.fillRect(-60, -h * 0.1, 120, h * 1.2);
        ctx.restore();
      }

      // Orbiting bodies
      for (const body of bodies) {
        body.angle += body.speed * 16;
        const bx = body.cx * w + Math.cos(body.angle) * body.rx * w;
        const by = body.cy * h + Math.sin(body.angle) * body.ry * h;
        body.draw(bx, by);
      }

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#020409]">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Text overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 pointer-events-none">
        {/* Ambient glow behind title */}
        <div
          className="absolute w-[420px] h-[220px] rounded-full blur-[90px] opacity-20 animate-pulse"
          style={{ background: "radial-gradient(ellipse, #4466bb, transparent)" }}
        />

        <p
          className="text-[10px] tracking-[0.45em] text-gray-500 uppercase"
          style={{ fontWeight: 300 }}
        >
          Vāstu Shastra
        </p>

        <h1
          className="text-6xl text-white text-center leading-tight"
          style={{ fontWeight: 200, letterSpacing: "0.04em" }}
        >
          Vāstu Analyser
        </h1>

        <p className="text-sm text-gray-500" style={{ fontWeight: 300 }}>
          Align your space with cosmic order
        </p>

        <button
          onClick={onEnter}
          className="pointer-events-auto mt-6 px-10 py-3 rounded-full border border-gray-600 text-gray-300 text-sm tracking-widest uppercase transition-all duration-300 hover:border-gray-300 hover:text-white hover:bg-white/5 active:scale-95"
          style={{ fontWeight: 300, letterSpacing: "0.2em" }}
        >
          Enter
        </button>
      </div>
    </div>
  );
}
