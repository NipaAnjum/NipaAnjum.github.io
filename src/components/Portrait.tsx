import { useEffect, useRef, useState } from "react";
import { asset } from "../model";
import { Icon } from "./UI";

// A single transparent canvas above the illustration. Points follow three
// tilted trajectories. Work stops off screen, in background tabs and on pause.
export function Portrait() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pose = useRef({ clock: 0, x: 0, y: 0 });
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(preference.matches);
    change();
    preference.addEventListener("change", change);
    return () => preference.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    let width = 0,
      height = 0,
      frame = 0,
      visible = false,
      last = 0;
    let { clock, x, y } = pose.current;
    let pointerX = 0,
      pointerY = 0;
    const host = el.parentElement!;
    const motion = !paused && !reduced;
    // Seeded for a stable first frame across devices.
    let seed = 71;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const particles = Array.from({ length: 225 }, () => ({
      x: random(),
      y: random(),
      r: 0.3 + random() * 0.95,
      phase: random() * Math.PI * 2,
    }));
    const rings = [
      [-0.25, 0.413, 0.128, 0.375],
      [-0.06, 0.47, 0.13, 0.54],
      [-0.31, 0.432, 0.124, 0.63],
    ];
    function draw() {
      ctx.clearRect(0, 0, width, height);
      const color = getComputedStyle(host).getPropertyValue("--particle");
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      for (const dot of particles) {
        const t = dot.phase + clock * 0.63;
        const dx = dot.x - 0.5,
          dy = dot.y - 0.5;
        const d = dx * dx + dy * dy * 0.62;
        if (d < 0.07 || d > 0.244) continue;
        ctx.globalAlpha = 0.43 + 0.29 * Math.sin(t);
        ctx.beginPath();
        ctx.arc(
          dot.x * width + Math.sin(t) * 5 + x * dot.r,
          dot.y * height + Math.cos(t * 0.87) * 9 + y * dot.r,
          dot.r,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      rings.forEach(([rotation, rx, ry, cy], i) => {
        ctx.save();
        ctx.translate(width * 0.5 + x * 0.4, height * cy + y * 0.4);
        ctx.rotate(rotation);
        ctx.lineWidth = 0.85;
        ctx.globalAlpha = 0.29;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * width, ry * height, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let j = 0; j < 2; j++) {
          const angle = clock * (0.32 + i * 0.125) + i * 1.77 + j * Math.PI;
          const a = rx * width * Math.cos(angle),
            b = ry * height * Math.sin(angle);
          ctx.globalAlpha = 0.16;
          ctx.beginPath();
          ctx.arc(a, b, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(a, b, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    }
    function tick(t: number) {
      if (t - last > 31) {
        clock += Math.min(t - last, 50) / 1000;
        last = t;
        x += (pointerX - x) * 0.07;
        y += (pointerY - y) * 0.07;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function run() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && motion)
        frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = el.clientWidth;
      height = el.clientHeight;
      el.width = width * ratio;
      el.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, {
      attributeFilter: ["data-theme"],
    });
    resize.observe(el);
    observer.observe(el);
    const point = (ev: PointerEvent) => {
      if (ev.pointerType === "mouse") {
        const rect = el.getBoundingClientRect();
        pointerX = (ev.clientX - rect.left - width / 2) * 0.06;
        pointerY = (ev.clientY - rect.top - height / 2) * 0.06;
      }
    };
    const reset = () => {
      pointerX = pointerY = 0;
    };
    host.addEventListener("pointermove", point);
    host.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", run);
    return () => {
      pose.current = { clock, x, y };
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      theme.disconnect();
      host.removeEventListener("pointermove", point);
      host.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", run);
    };
  }, [paused, reduced]);
  return (
    <div className="portrait">
      <div className="grid-veil" />
      <img
        alt="Point cloud illustration of a person wearing a VR headset"
        src={asset("vr.webp")}
        width="1536"
        height="1024"
        fetchPriority="high"
      />
      <canvas ref={canvas} aria-hidden="true" />
      {!reduced && (
        <button
          className="motion-control"
          aria-label={paused ? "Play animation" : "Pause animation"}
          title={paused ? "Play animation" : "Pause animation"}
          onClick={() => setPaused((v) => !v)}
        >
          <Icon name={paused ? "play" : "pause"} />
        </button>
      )}
    </div>
  );
}
