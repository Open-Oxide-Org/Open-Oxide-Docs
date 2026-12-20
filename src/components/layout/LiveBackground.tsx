import { useEffect, useRef } from 'react';

const GRID = 72;
const MAX_DPR = 2;
const SPOT_RADIUS = 195;

const NODE_COLORS = ['249, 115, 22', '251, 146, 60', '56, 189, 248'];
const BEAM_COLORS = [
  { head: '253, 186, 116', mid: '249, 115, 22' },
  { head: '251, 146, 60', mid: '249, 115, 22' },
  { head: '244, 244, 245', mid: '161, 161, 170' },
];

interface GridNode {
  x: number;
  y: number;
  age: number;
  life: number;
  peak: number;
  radius: number;
  rgb: string;
}

interface DataBeam {
  horizontal: boolean;
  dir: 1 | -1;
  axis: number;
  start: number;
  span: number;
  length: number;
  speed: number;
  progress: number;
  peak: number;
  palette: { head: string; mid: string };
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
    life: rand(2.6, 4.4),
    peak: rand(0.11, 0.2),
    radius: rand(9, 13),
    rgb: NODE_COLORS[(Math.random() * NODE_COLORS.length) | 0],
  };
}

function createBeam(w: number, h: number, initialProgress = 0): DataBeam {
  const cols = Math.max(2, Math.floor(w / GRID));
  const rows = Math.max(2, Math.floor(h / GRID));
  const horizontal = Math.random() < 0.6;
  const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
  const palette = BEAM_COLORS[(Math.random() * BEAM_COLORS.length) | 0];
  const length = rand(82, 152);
  const speed = rand(105, 175);

  if (horizontal) {
    const row = 1 + ((Math.random() * Math.max(1, rows - 1)) | 0);
    const span = rand(GRID * 3, Math.max(GRID * 4, w * 0.48));
    const startX =
      dir > 0
        ? Math.floor(rand(0, Math.max(1, w - span * 0.5)) / GRID) * GRID
        : Math.ceil(rand(span * 0.5, w) / GRID) * GRID;
    return {
      horizontal: true,
      dir,
      axis: row * GRID,
      start: startX,
      span,
      length,
      speed,
      progress: initialProgress,
      peak: rand(0.16, 0.26),
      palette,
    };
  }

  const col = 1 + ((Math.random() * Math.max(1, cols - 1)) | 0);
  const span = rand(GRID * 3, Math.max(GRID * 4, h * 0.52));
  const startY =
    dir > 0
      ? Math.floor(rand(0, Math.max(1, h - span * 0.5)) / GRID) * GRID
      : Math.ceil(rand(span * 0.5, h) / GRID) * GRID;
  return {
    horizontal: false,
    dir,
    axis: col * GRID,
    start: startY,
    span,
    length,
    speed,
    progress: initialProgress,
    peak: rand(0.14, 0.22),
    palette,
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
    let beamTimer = 0;

    const nodes: GridNode[] = [];
    const beams: DataBeam[] = [];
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
      const themeScale = darkRef.current ? 1 : 0.42;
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

      ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.6, a * 1.4).toFixed(4)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawBeam = (b: DataBeam) => {
      const isDark = darkRef.current;
      const themeScale = isDark ? 1 : 0.36;
      const t = Math.min(1, b.progress / b.span);
      const envelope = Math.sin(t * Math.PI);
      const a = b.peak * envelope * themeScale;
      if (a <= 0.005) return;

      const headPos = b.start + b.dir * b.progress;
      const tailPos = headPos - b.dir * b.length;
      const rgb = isDark ? b.palette : { head: '234, 88, 12', mid: '249, 115, 22' };

      const grad = b.horizontal
        ? ctx.createLinearGradient(tailPos, b.axis, headPos, b.axis)
        : ctx.createLinearGradient(b.axis, tailPos, b.axis, headPos);
      grad.addColorStop(0, `rgba(${rgb.mid}, 0)`);
      grad.addColorStop(0.58, `rgba(${rgb.mid}, ${(a * 0.52).toFixed(4)})`);
      grad.addColorStop(1, `rgba(${rgb.head}, ${a.toFixed(4)})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (b.horizontal) {
        ctx.moveTo(tailPos, b.axis);
        ctx.lineTo(headPos, b.axis);
      } else {
        ctx.moveTo(b.axis, tailPos);
        ctx.lineTo(b.axis, headPos);
      }
      ctx.stroke();

      // Tiny crisp head spark
      ctx.fillStyle = `rgba(${rgb.head}, ${Math.min(0.5, a * 1.45).toFixed(4)})`;
      ctx.beginPath();
      if (b.horizontal) {
        ctx.arc(headPos, b.axis, 1.35, 0, Math.PI * 2);
      } else {
        ctx.arc(b.axis, headPos, 1.35, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const drawSpotlight = () => {
      if (spot.alpha <= 0.005) return;
      const { x: cx, y: cy, alpha } = spot;
      const isDark = darkRef.current;
      const themeScale = isDark ? 1 : 0.32;

      const glowRadius = 250;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
      glow.addColorStop(0, `rgba(249, 115, 22, ${(0.04 * alpha * themeScale).toFixed(4)})`);
      glow.addColorStop(0.5, `rgba(249, 115, 22, ${(0.014 * alpha * themeScale).toFixed(4)})`);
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
        const lineAlpha = 0.088 * falloff * alpha;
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
        const lineAlpha = 0.088 * falloff * alpha;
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

      const maxNodes = w < 640 ? 2 : 4;
      nodeTimer += dt;
      if (nodeTimer >= 1.35) {
        nodeTimer = 0;
        if (nodes.length < maxNodes && Math.random() < 0.65) {
          nodes.push(createNode(w, h));
        }
      }

      const maxBeams = w < 640 ? 1 : 3;
      beamTimer += dt;
      if (beamTimer >= 2.2) {
        beamTimer = 0;
        if (beams.length < maxBeams && Math.random() < 0.72) {
          beams.push(createBeam(w, h));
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

      for (let i = beams.length - 1; i >= 0; i--) {
        const b = beams[i];
        b.progress += b.speed * dt;
        if (b.progress >= b.span) {
          beams.splice(i, 1);
          continue;
        }
        drawBeam(b);
      }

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
      if (beams.length === 0 && w >= 640) {
        beams.push(createBeam(w, h, rand(40, 120)));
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
