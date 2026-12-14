import React, { useEffect, useRef } from 'react';

/**
 * Interactive PCB / Signal Network Background Canvas.
 * Renders orthogonal & 45-degree chamfered traces with traveling signal pulses
 * and smooth cursor-reactive field illumination. Respects prefers-reduced-motion.
 */
export default function HeroSignalCanvas({ onCursorTelemetry }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = true;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
      smoothX: -9999,
      smoothY: -9999,
    };

    const CELL = 76;
    let nodes = [];
    let traces = [];
    let pulses = [];

    function buildNetwork() {
      nodes = [];
      traces = [];
      pulses = [];

      const cols = Math.ceil(width / CELL) + 2;
      const rows = Math.ceil(height / CELL) + 2;
      const offsetX = ((width % CELL) - CELL) / 2;
      const offsetY = ((height % CELL) - CELL) / 2;

      const grid = [];
      for (let r = 0; r < rows; r += 1) {
        grid[r] = [];
        for (let c = 0; c < cols; c += 1) {
          // Deterministic organic micro-jitter so traces stay architectural yet alive
          const hash = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
          const frac = hash - Math.floor(hash);
          const isVia = frac > 0.42;
          const node = {
            x: offsetX + c * CELL,
            y: offsetY + r * CELL,
            r,
            c,
            isVia,
            major: frac > 0.86,
            baseAlpha: isVia ? 0.18 + frac * 0.14 : 0.06,
          };
          grid[r][c] = node;
          nodes.push(node);
        }
      }

      // Build clean circuit traces (horizontal, vertical, and occasional 45-deg bus turns)
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const n = grid[r][c];
          const seed = Math.abs(Math.sin(r * 31.7 + c * 19.3));

          if (c + 1 < cols && seed > 0.28) {
            traces.push({
              x1: n.x,
              y1: n.y,
              x2: grid[r][c + 1].x,
              y2: grid[r][c + 1].y,
              isBus: seed > 0.78,
            });
          }

          if (r + 1 < rows && seed < 0.72) {
            traces.push({
              x1: n.x,
              y1: n.y,
              x2: grid[r + 1][c].x,
              y2: grid[r + 1][c].y,
              isBus: seed < 0.18,
            });
          }

          if (r + 1 < rows && c + 1 < cols && seed > 0.46 && seed < 0.57) {
            traces.push({
              x1: n.x,
              y1: n.y,
              x2: grid[r + 1][c + 1].x,
              y2: grid[r + 1][c + 1].y,
              isBus: true,
            });
          }
        }
      }

      // Create signal packets traveling along bus traces
      const pulseCount = Math.min(28, Math.max(12, Math.floor(traces.length * 0.08)));
      for (let i = 0; i < pulseCount && traces.length > 0; i += 1) {
        const trace = traces[Math.floor((i * traces.length) / pulseCount)];
        pulses.push({
          trace,
          t: (i * 0.37) % 1,
          speed: 0.0045 + (i % 5) * 0.0014,
          dir: i % 2 === 0 ? 1 : -1,
          lime: i % 3 !== 0,
        });
      }
    }

    function resize() {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect?.width || window.innerWidth));
      height = Math.max(500, Math.floor(rect?.height || window.innerHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNetwork();
      if (prefersReduced) {
        drawFrame();
      }
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      if (pointer.active) {
        if (pointer.smoothX < -500) {
          pointer.smoothX = pointer.x;
          pointer.smoothY = pointer.y;
        } else {
          pointer.smoothX += (pointer.x - pointer.smoothX) * 0.14;
          pointer.smoothY += (pointer.y - pointer.smoothY) * 0.14;
        }
      }

      const radius = 230;
      const radiusSq = radius * radius;
      let activeNearby = 0;

      // 1. Draw circuit traces
      for (let i = 0; i < traces.length; i += 1) {
        const tr = traces[i];
        const mx = (tr.x1 + tr.x2) * 0.5;
        const my = (tr.y1 + tr.y2) * 0.5;

        let proximity = 0;
        if (pointer.active) {
          const dx = mx - pointer.smoothX;
          const dy = my - pointer.smoothY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            proximity = 1 - Math.sqrt(distSq) / radius;
          }
        }

        ctx.beginPath();
        ctx.moveTo(tr.x1, tr.y1);
        ctx.lineTo(tr.x2, tr.y2);

        if (proximity > 0.05) {
          ctx.strokeStyle = `rgba(182, 255, 59, ${(0.12 + proximity * 0.42).toFixed(3)})`;
          ctx.lineWidth = tr.isBus ? 1.35 : 1;
        } else {
          ctx.strokeStyle = tr.isBus ? 'rgba(255, 255, 255, 0.085)' : 'rgba(255, 255, 255, 0.04)';
          ctx.lineWidth = tr.isBus ? 1.1 : 0.75;
        }
        ctx.stroke();
      }

      // 2. Draw circuit junction vias + cursor links
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        let proximity = 0;

        if (pointer.active) {
          const dx = node.x - pointer.smoothX;
          const dy = node.y - pointer.smoothY;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            proximity = 1 - Math.sqrt(distSq) / radius;
            if (node.isVia && proximity > 0.25) {
              activeNearby += 1;
            }
          }
        }

        if (!node.isVia && proximity < 0.15) continue;

        if (proximity > 0.52 && node.isVia) {
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(pointer.smoothX, pointer.smoothY);
          ctx.strokeStyle = `rgba(182, 255, 59, ${((proximity - 0.52) * 0.38).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }

        const r = node.major ? 2.4 : 1.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + proximity * 1.4, 0, Math.PI * 2);
        if (proximity > 0.15) {
          ctx.fillStyle = `rgba(182, 255, 59, ${(0.35 + proximity * 0.65).toFixed(3)})`;
        } else {
          ctx.fillStyle = node.major
            ? 'rgba(182, 255, 59, 0.26)'
            : `rgba(154, 164, 178, ${node.baseAlpha.toFixed(2)})`;
        }
        ctx.fill();
      }

      // 3. Draw animated traveling signal packets
      if (!prefersReduced) {
        for (let i = 0; i < pulses.length; i += 1) {
          const p = pulses[i];
          p.t += p.speed * p.dir;
          if (p.t > 1) p.t = 0;
          if (p.t < 0) p.t = 1;

          const px = p.trace.x1 + (p.trace.x2 - p.trace.x1) * p.t;
          const py = p.trace.y1 + (p.trace.y2 - p.trace.y1) * p.t;
          const tailT = Math.max(0, Math.min(1, p.t - 0.22 * p.dir));
          const tx = p.trace.x1 + (p.trace.x2 - p.trace.x1) * tailT;
          const ty = p.trace.y1 + (p.trace.y2 - p.trace.y1) * tailT;

          const grad = ctx.createLinearGradient(tx, ty, px, py);
          if (p.lime) {
            grad.addColorStop(0, 'rgba(182, 255, 59, 0)');
            grad.addColorStop(1, 'rgba(182, 255, 59, 0.88)');
          } else {
            grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
            grad.addColorStop(1, 'rgba(34, 211, 238, 0.65)');
          }

          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(px, py);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = p.lime ? '#B6FF3B' : '#22D3EE';
          ctx.fill();
        }
      }

      if (onCursorTelemetry && pointer.active) {
        onCursorTelemetry(Math.round(pointer.smoothX), Math.round(pointer.smoothY), activeNearby);
      }

      if (!prefersReduced && isVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    const handlePointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      if (onCursorTelemetry) onCursorTelemetry(null, null, 0);
    };

    const handleMotionChange = (e) => {
      prefersReduced = e.matches;
      if (prefersReduced && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        drawFrame();
      } else if (!prefersReduced && !rafId && isVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !prefersReduced && !rafId) {
          rafId = window.requestAnimationFrame(drawFrame);
        } else if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(canvas);
    resize();

    const parent = canvas.parentElement;
    window.addEventListener('resize', resize);
    parent?.addEventListener('pointermove', handlePointerMove, { passive: true });
    parent?.addEventListener('pointerleave', handlePointerLeave);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      parent?.removeEventListener('pointermove', handlePointerMove);
      parent?.removeEventListener('pointerleave', handlePointerLeave);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [onCursorTelemetry]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
