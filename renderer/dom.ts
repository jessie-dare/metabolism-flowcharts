export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = "",
  text = "",
) {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
export function button(label: string, action: () => void, cls = "") {
  const b = el("button", cls, label);
  b.onclick = action;
  return b;
}
