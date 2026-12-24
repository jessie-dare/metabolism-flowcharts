// A path may span the whole diagram. Track the exact click in SVG coordinates.
export function anchorFor(target: Element, event?: MouseEvent) {
  if (!(target instanceof SVGPathElement)) return () => target.getBoundingClientRect();
  const point = event && event.detail
    ? new DOMPoint(event.clientX, event.clientY).matrixTransform(target.getScreenCTM()!.inverse())
    : target.getPointAtLength(target.getTotalLength() / 2);
  return () => {
    const p = point.matrixTransform(target.getScreenCTM()!);
    return new DOMRect(p.x, p.y, 0, 0);
  };
}

export function createBubble(box: HTMLElement, stage: HTMLElement) {
  let anchor: ReturnType<typeof anchorFor> | undefined;
  let animation: Animation | undefined;

  function place() {
    if (!anchor || document.body.classList.contains("reading")) return;
    const r = anchor();
    const bounds = stage.getBoundingClientRect();
    const top = bounds.top + 12, bottom = bounds.bottom - 12;
    const left = 12, right = bounds.right - 12;
    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max));
    const cx = clamp(r.left + r.width / 2, left, right);
    const cy = clamp(r.top + r.height / 2, top, bottom);
    const gap = 26;
    const width = Math.min(380, right - left);
    const east = right - r.right - gap >= width;
    const west = !east && r.left - left - gap >= width;
    const side = east || west;
    const below = bottom - r.bottom >= r.top - top;
    const space = below ? bottom - r.bottom : r.top - top;
    const height = Math.min(482, bottom - top, side ? Infinity : Math.max(180, space - gap));
    const edge = east ? "left" : west ? "right" : below ? "top" : "bottom";
    box.dataset.edge = edge;
    box.style.width = width + "px";
    box.style.setProperty("--limit", height + "px");
    const h = box.offsetHeight;
    const x = clamp(east ? r.right + gap : west ? r.left - gap : cx - width / 2, left, right - width);
    const y = clamp(side ? cy - h / 2 : below ? r.bottom + gap : r.top - gap - h, top, bottom - h);
    box.style.left = x + "px";
    box.style.top = y + "px";
    const offset = side ? clamp(cy - y, 24, h - 24) : clamp(cx - x, 24, width - 24);
    box.style.setProperty("--pointer", offset + "px");
    box.style.transformOrigin = side ? edge + " " + offset + "px" : offset + "px " + edge;
    box.classList.toggle("detached", r.right < left || r.left > right || r.bottom < top || r.top > bottom);
  }

  return {
    place,
    clear() {
      animation?.cancel();
      anchor = undefined;
      box.removeAttribute("data-edge");
    },
    show(next: ReturnType<typeof anchorFor>) {
      anchor = next;
      place();
      animation?.cancel();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        animation = box.animate([
          { opacity: 0, transform: "scale(.94) translateY(4px)" },
          { opacity: 1, transform: "scale(1) translateY(0)" },
        ], { duration: 220, easing: "cubic-bezier(.2,.85,.25,1)" });
      }
    },
  };
}
