import panZoom from "svg-pan-zoom";

export function navigation(svg: SVGSVGElement, tip: HTMLElement, reposition: () => void) {
  const points = new Map<number, PointerEvent>();
  let moved = false;
  let fitted = true;
  const camera = panZoom(svg, {
    onUpdatedCTM: reposition,
    maxZoom: 32, minZoom: 0.3, zoomScaleSensitivity: 0.25,
    mouseWheelZoomEnabled: false, dblClickZoomEnabled: false,
    customEventsHandler: {
      haltEventListeners: ["mousedown", "mousemove", "mouseup", "mouseleave",
        "touchstart", "touchmove", "touchend", "touchleave", "touchcancel"],
      init() {}, destroy() {},
    },
  });

  function local(x: number, y: number) {
    const rect = svg.getBoundingClientRect();
    return { x: x - rect.left, y: y - rect.top };
  }

  // Keep one gesture in the same mode despite small changes in direction.
  let lastWheel = -Infinity;
  let horizontal = false;
  svg.addEventListener("wheel", e => {
    if (!e.deltaX && !e.deltaY) return;
    e.preventDefault();
    fitted = false;
    tip.hidden = true;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? svg.clientHeight : 1;
    if (e.timeStamp - lastWheel > 160)
      horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    lastWheel = e.timeStamp;
    if (!e.ctrlKey && (e.shiftKey || horizontal)) {
      camera.panBy({ x: -(e.shiftKey ? e.deltaX || e.deltaY : e.deltaX) * unit, y: e.shiftKey ? 0 : -e.deltaY * unit });
      return;
    }
    // Bound individual wheel notches, retaining fractional trackpad deltas.
    const delta = -e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0016);
    camera.zoomAtPointBy(Math.exp(Math.max(-0.25, Math.min(0.25, delta))), local(e.clientX, e.clientY));
  }, { passive: false });

  function gesture() {
    const [a, b = a] = points.values();
    return {
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      span: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    };
  }
  function beginDrag() {
    moved = true;
    fitted = false;
    tip.hidden = true;
    svg.classList.add("dragging");
    for (const id of points.keys()) svg.setPointerCapture(id);
  }
  svg.onpointerdown = e => {
    if (e.button !== 0 || points.size >= 2) return;
    if (!points.size) moved = false;
    points.set(e.pointerId, e);
    // Keep tap targets intact until a drag or pinch starts.
    if (points.size === 2) beginDrag();
  };
  svg.onpointermove = e => {
    if (!points.has(e.pointerId)) return;
    const prev = gesture();
    if (!moved) {
      if (Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 5) return;
      beginDrag();
    }
    points.set(e.pointerId, e);
    const next = gesture();
    if (prev.span > 1 && next.span > 1)
      camera.zoomAtPointBy(next.span / prev.span, local(prev.x, prev.y));
    camera.panBy({ x: next.x - prev.x, y: next.y - prev.y });
  };
  function release(e: PointerEvent) {
    points.delete(e.pointerId);
    if (!points.size) svg.classList.remove("dragging");
  }
  svg.onpointerup = svg.onpointercancel = release;
  svg.onlostpointercapture = e => { if (e.target === svg) release(e); };
  svg.onpointerleave = e => { if (!svg.hasPointerCapture(e.pointerId)) release(e); };
  svg.addEventListener("click", e => {
    if (moved && e.detail) e.stopImmediatePropagation();
  }, true);

  function reset() {
    fitted = true;
    camera.fit().center();
  }
  return {
    reset,
    zoom(factor: number) {
      fitted = false;
      camera.zoomBy(factor);
    },
    resize() {
      const before = camera.getSizes();
      camera.resize();
      if (fitted) return reset();
      const after = camera.getSizes();
      camera.panBy({ x: (after.width - before.width) / 2, y: (after.height - before.height) / 2 });
    },
    destroy: () => camera.destroy(),
  };
}
