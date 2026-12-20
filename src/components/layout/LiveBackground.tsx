import { useEffect, useRef } from 'react';

const GRID = 72;
const MAX_DPR = 2;
const SPOT_RADIUS = 195;

const NODE_COLORS = ['249, 115, 22', '251, 146, 60', '56, 189, 248'];

interface GridNode {
  x: number;
  y: number;
  age: number;
  life: number;
  peak: number;
  radius: number;
  rgb: string;
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function createNode(w: number, h: number): GridNode {
  const cols = Math.max(2, Math.floor(w / GRID));
  const rows = Math.max(2, Math.floor(h / GRID));
  const x = (1 + ((Math.random() * Math.max(1, cols - 1)) | 0)) * GRID;
  const y = (1 + ((Math.random() * Math.max(1, rows - 1)) | 0)) * GRID;
  return {
    x,
    y,
    age: 0,
    life: rand(2.6, 4.2),
    peak: rand(0.12, 0.22),
    radius: rand(9, 14),
    rgb: NODE_COLORS[(Math.random() * NODE_COLORS.length) | 0],
  };
}

export function LiveBackground({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(dark);
  darkRef.current = dark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    let w = 0;
    let h = 0;
    let rafId = 0;
    let lastTime = 0;
    let nodeTimer = 0;

    const nodes: GridNode[] = [];
    const pointer = { x: -999, y: -999, active: 0 };
    const spot = { x: -999, y: -999, alpha: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawNodeDot = (x: number, y: number, rgb: string, alpha: number, glowRadius: number) => {
      const themeScale = darkRef.current ? 1 : 0.45;
      const a = alpha * themeScale;
      if (a <= 0.004) return;

      const grad = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
      grad.addColorStop(0, `rgba(${rgb}, ${(a * 0.65).toFixed(4)})`);
      grad.addColorStop(0.45, `rgba(${rgb}, ${(a * 0.18).toFixed(4)})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.65, a * 1.5).toFixed(4)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.25, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawSpotlight = () => {
      if (spot.alpha <= 0.005) return;
      const { x: cx, y: cy, alpha } = spot;
      const isDark = darkRef.current;
      const themeScale = isDark ? 1 : 0.35;

      const glowRadius = 260;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
      glow.addColorStop(0, `rgba(249, 115, 22, ${(0.042 * alpha * themeScale).toFixed(4)})`);
      glow.addColorStop(0.5, `rgba(249, 115, 22, ${(0.015 * alpha * themeScale).toFixed(4)})`);
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      if (!isDark) return;

      const minCol = Math.max(0, Math.floor((cx - SPOT_RADIUS) / GRID));
      const maxCol = Math.ceil((cx + SPOT_RADIUS) / GRID);
      const minRow = Math.max(0, Math.floor((cy - SPOT_RADIUS) / GRID));
      const maxRow = Math.ceil((cy + SPOT_RADIUS) / GRID);

      ctx.lineWidth = 1;
      ctx.lineCap = 'butt';

      for (let c = minCol; c <= maxCol; c++) {
        const gx = c * GRID;
        const dx = gx - cx;
        const distSq = SPOT_RADIUS * SPOT_RADIUS - dx * dx;
        if (distSq <= 0) continue;
        const span = Math.sqrt(distSq);
        const falloff = 1 - Math.abs(dx) / SPOT_RADIUS;
        const lineAlpha = 0.095 * falloff * alpha;
        if (lineAlpha <= 0.004) continue;

        const y0 = cy - span;
        const y1 = cy + span;
        const grad = ctx.createLinearGradient(gx, y0, gx, y1);
        grad.addColorStop(0, 'rgba(251, 146, 60, 0)');
        grad.addColorStop(0.5, `rgba(251, 146, 60, ${lineAlpha.toFixed(4)})`);
        grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(gx, y0);
        ctx.lineTo(gx, y1);
        ctx.stroke();
      }

      for (let r = minRow; r <= maxRow; r++) {
        const gy = r * GRID;
        const dy = gy - cy;
        const distSq = SPOT_RADIUS * SPOT_RADIUS - dy * dy;
        if (distSq <= 0) continue;
        const span = Math.sqrt(distSq);
        const falloff = 1 - Math.abs(dy) / SPOT_RADIUS;
        const lineAlpha = 0.095 * falloff * alpha;
        if (lineAlpha <= 0.004) continue;

        const x0 = cx - span;
        const x1 = cx + span;
        const grad = ctx.createLinearGradient(x0, gy, x1, gy);
        grad.addColorStop(0, 'rgba(251, 146, 60, 0)');
        grad.addColorStop(0.5, `rgba(251, 146, 60, ${lineAlpha.toFixed(4)})`);
        grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x0, gy);
        ctx.lineTo(x1, gy);
        ctx.stroke();
      }
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, w, h);
    };

    const step = (now: number) => {
      if (document.hidden || reduceQuery.matches) {
        rafId = 0;
        return;
      }
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      const maxNodes = w < 640 ? 3 : 5;
      nodeTimer += dt;
      if (nodeTimer >= 1.2) {
        nodeTimer = 0;
        if (nodes.length < maxNodes && Math.random() < 0.6) {
          nodes.push(createNode(w, h));
        }
      }

      const posLerp = 1 - Math.exp(-8.5 * dt);
      const alphaLerp = 1 - Math.exp(-6.5 * dt);
      if (pointer.active > 0) {
        spot.x += (pointer.x - spot.x) * posLerp;
        spot.y += (pointer.y - spot.y) * posLerp;
      }
      spot.alpha += (pointer.active - spot.alpha) * alphaLerp;

      ctx.clearRect(0, 0, w, h);
      drawSpotlight();

      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        n.age += dt;
        if (n.age >= n.life) {
          nodes.splice(i, 1);
          continue;
        }
        const t = n.age / n.life;
        const alpha = n.peak * Math.sin(t * Math.PI);
        drawNodeDot(n.x, n.y, n.rgb, alpha, n.radius);
      }

      rafId = requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (rafId || document.hidden || reduceQuery.matches) return;
      if (nodes.length === 0) {
        nodes.push(createNode(w, h), createNode(w, h));
      }
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    };

    const stopLoop = () => {
      if (!rafId) return;
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const onResize = () => {
      resize();
      if (reduceQuery.matches) drawStaticFrame();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduceQuery.matches || !finePointerQuery.matches || e.pointerType === 'touch') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (pointer.active === 0 && spot.alpha < 0.02) {
        spot.x = e.clientX;
        spot.y = e.clientY;
      }
      pointer.active = 1;
    };

    const onPointerLeave = () => {
      pointer.active = 0;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (!reduceQuery.matches) startLoop();
    };

    const onMotionChange = () => {
      if (reduceQuery.matches) {
        stopLoop();
        pointer.active = 0;
        spot.alpha = 0;
        drawStaticFrame();
      } else {
        startLoop();
      }
    };

    resize();
    if (reduceQuery.matches) {
      drawStaticFrame();
    } else {
      startLoop();
    }

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.documentElement.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    reduceQuery.addEventListener('change', onMotionChange);

    return () => {
      stopLoop();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reduceQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div className="docs-live-bg" aria-hidden="true">
      <div className="docs-live-bg__aurora docs-live-bg__aurora--rust" />
      <div className="docs-live-bg__aurora docs-live-bg__aurora--cool" />
      <div className="docs-live-bg__grid" />
      <canvas ref={canvasRef} className="docs-live-bg__canvas" />
    </div>
  );
}
