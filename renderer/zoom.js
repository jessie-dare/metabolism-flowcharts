// Also embedded verbatim in the standalone reading tab.
document.addEventListener("click", event => {
  const image = event.target.closest("button.drawing")?.querySelector("img");
  if (!image) return;

  const dialog = document.createElement("dialog");
  dialog.className = "structure-zoom";
  dialog.setAttribute("aria-label", image.alt);
  const close = document.createElement("button");
  close.setAttribute("aria-label", "关闭大图");
  const full = new Image();
  full.src = image.src;
  full.alt = image.alt;
  close.append(full);
  dialog.append(close);
  document.body.append(dialog);
  dialog.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
});
