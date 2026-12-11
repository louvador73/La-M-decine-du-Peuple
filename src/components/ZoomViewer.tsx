import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

// Visionneuse d'image zoomable façon lame virtuelle : molette, double-clic, pincement à deux doigts, glisser pour se déplacer,
// balayage gauche / droite (sans zoom) pour changer d'image, plein écran. `children` = calques posés sur l'image
// (positionnés en % de l'image : ils suivent le zoom).
export function ZoomViewer({ src, w, h, alt, children, onSwipe, top, className = "" }: {
  src: string; w: number; h: number; alt: string; children?: ReactNode;
  onSwipe?: (dir: 1 | -1) => void; top?: ReactNode; className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ s: 1, x: 0, y: 0, base: 1 });
  const tr = useRef(t);
  tr.current = t;

  const fit = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const cw = el.clientWidth, ch = el.clientHeight;
    const base = Math.min(cw / w, ch / h);
    setT({ s: 1, base, x: (cw - w * base) / 2, y: (ch - h * base) / 2 });
  }, [w, h]);

  const zoom = useCallback((f: number, cx?: number, cy?: number) => {
    const el = box.current;
    if (!el) return;
    const p = tr.current;
    const ns = Math.min(8, Math.max(1, p.s * f));
    if (ns === 1) { fit(); return; }
    const x0 = cx ?? el.clientWidth / 2, y0 = cy ?? el.clientHeight / 2, r = ns / p.s;
    setT({ ...p, s: ns, x: x0 - (x0 - p.x) * r, y: y0 - (y0 - p.y) * r });
  }, [fit]);

  useLayoutEffect(fit, [fit, src]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(el);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { ro.disconnect(); el.removeEventListener("wheel", wheel); };
  }, [fit, zoom]);

  // Pointeurs : un doigt = déplacer (si zoomé) ou balayer, deux doigts = pincer.
  const ptrs = useRef(new Map<number, [number, number]>());
  const g = useRef({ last: [0, 0] as [number, number], dist: 0, sx: 0 });
  const skip = (e: React.PointerEvent) => (e.target as HTMLElement).closest("button, a");
  const down = (e: React.PointerEvent) => {
    if (skip(e)) return;
    box.current?.setPointerCapture(e.pointerId);
    ptrs.current.set(e.pointerId, [e.clientX, e.clientY]);
    g.current.last = [e.clientX, e.clientY];
    g.current.sx = e.clientX;
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()];
      g.current.dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
  };
  const move = (e: React.PointerEvent) => {
    if (!ptrs.current.has(e.pointerId)) return;
    ptrs.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const r = box.current!.getBoundingClientRect();
      if (g.current.dist) zoom(d / g.current.dist, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      g.current.dist = d;
      return;
    }
    const dx = e.clientX - g.current.last[0], dy = e.clientY - g.current.last[1];
    g.current.last = [e.clientX, e.clientY];
    if (tr.current.s > 1) setT((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
  };
  const up = (e: React.PointerEvent) => {
    if (!ptrs.current.has(e.pointerId)) return;
    ptrs.current.delete(e.pointerId);
    if (ptrs.current.size < 2) g.current.dist = 0;
    if (ptrs.current.size === 0 && tr.current.s === 1 && onSwipe && Math.abs(e.clientX - g.current.sx) > 60) onSwipe(e.clientX < g.current.sx ? 1 : -1);
  };
  const dbl = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    const r = box.current!.getBoundingClientRect();
    if (tr.current.s > 1.01) fit(); else zoom(2.5, e.clientX - r.left, e.clientY - r.top);
  };
  const full = () => {
    const el = box.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    if (!el) return;
    try {
      if (document.fullscreenElement) void document.exitFullscreen();
      else if (el.requestFullscreen) void el.requestFullscreen().catch(() => {});
      else el.webkitRequestFullscreen?.();
    } catch { /* plein écran refusé */ }
  };

  return (
    <div ref={box} className={`zv ${className}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={dbl}>
      <div className="zv-stage" style={{ width: w * t.base, height: h * t.base, transform: `translate(${t.x}px, ${t.y}px) scale(${t.s})` }}>
        <img src={src} alt={alt} draggable={false} />
        {children}
      </div>
      {top}
      <div className="zv-tools">
        <button type="button" title="Plein écran" aria-label="Plein écran" onClick={full}>⛶</button>
        <button type="button" title="Zoomer" aria-label="Zoomer" onClick={() => zoom(1.5)}>+</button>
        <button type="button" title="Dézoomer" aria-label="Dézoomer" onClick={() => zoom(1 / 1.5)}>−</button>
        <button type="button" title="Recadrer" aria-label="Recadrer" onClick={fit}>⟲</button>
      </div>
    </div>
  );
}
