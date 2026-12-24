const storageKey = "metabolism-flowcharts.theme";
const system = matchMedia("(prefers-color-scheme: dark)");
const picker = document.querySelector<HTMLSelectElement>("#theme")!;

function applyTheme() {
  const dark =
    picker.value === "system" ? system.matches : picker.value === "dark";
  document.documentElement.classList.toggle("dark", dark);
}

try {
  const saved = localStorage.getItem(storageKey);
  if (saved === "system" || saved === "light" || saved === "dark")
    picker.value = saved;
} catch {
  // Offline files and private browsing may disable storage.
}
applyTheme();
system.addEventListener("change", applyTheme);
picker.onchange = () => {
  applyTheme();
  try {
    localStorage.setItem(storageKey, picker.value);
  } catch {
    // The selection still applies to this session.
  }
};

// Mermaid writes classDef colors as inline !important styles. Keep them as
// fallbacks so theme changes don't require rendering or resetting the camera.
export function themeDiagram(root: SVGSVGElement) {
  for (const el of root.querySelectorAll<SVGElement | HTMLElement>(
    ".node [style], .flowchart-link[style]",
  )) {
    const style = el.style;
    for (const prop of ["fill", "stroke", "color"]) {
      const value = style.getPropertyValue(prop);
      if (!value || value === "none") continue;
      if (el.classList.contains("flowchart-link")) {
        if (prop !== "stroke") continue;
        style.setProperty("--edge-color", value);
        style.setProperty(
          "--dark-edge",
          "color-mix(in srgb, var(--edge-color) 62%, white)",
        );
        style.removeProperty(prop);
      } else {
        style.setProperty(
          prop,
          `var(--node-${prop}, ${value})`,
          style.getPropertyPriority(prop),
        );
      }
    }
  }
}

// Keep the selectors on all three tabs in sync without affecting the diagram.
export function themePicker() {
  const copy = picker.cloneNode(true) as HTMLSelectElement;
  copy.removeAttribute("id");
  copy.value = picker.value;
  copy.onchange = () => {
    picker.value = copy.value;
    picker.dispatchEvent(new Event("change"));
  };
  picker.addEventListener("change", () => {
    copy.value = picker.value;
  });
  return copy;
}
