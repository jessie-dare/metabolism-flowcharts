import type { Index, Reaction } from "./database/index.ts";
// An image's alt text is the corresponding term in the plain-text equation.
export function plainFormula(source: string) {
  return source.replace(
    /!\[([^\]]+)\]\((?:\.\.\/){1,2}assets\/structures\/[\w-]+\.svg\)/g,
    "$1",
  );
}

function span(className: string, text = "") {
  const el = document.createElement("span");
  el.className = className;
  el.textContent = text;
  return el;
}

function molecule(image: HTMLImageElement) {
  const item = span("molecule");
  const drawing = document.createElement("button");
  drawing.className = "drawing";
  drawing.type = "button";
  drawing.title = "放大" + image.alt + "的结构图";
  drawing.setAttribute("aria-label", drawing.title);
  drawing.setAttribute("aria-haspopup", "dialog");
  // The original caption is part of the SVG. Put the actual term (including
  // isomer or compartment) in selectable text at a consistent reading size.
  image.setAttribute("aria-hidden", "true");
  drawing.append(image);
  item.append(drawing, span("compound", image.alt));
  return item;
}

// Group the terms on each side of an arrow. On narrow screens each group
// gets its own row, keeping coefficients, charge signs and cofactors together.
export function layoutReaction(article: HTMLElement) {
  const quote = article.querySelector("blockquote");
  if (!quote) return;
  article.classList.add("reaction");
  for (const p of quote.querySelectorAll("p")) {
    if (!/[→⇌]/.test(p.textContent)) continue; // e.g. the membrane diagram
    let line = document.createElement("p");
    let side = span("terms");
    line.append(side);
    function finishLine() {
      const count = line.querySelectorAll(".molecule").length;
      const reagents = [...line.querySelectorAll(".reagent")].map(
        (el) => el.textContent,
      );
      const text = reagents.join("");
      line.className = "equation";
      if (!count || (count === 2 && !text)) line.classList.add("short");
      if (count >= 4 || (count === 3 && text.length > 10))
        line.classList.add("long");
      // A long list of supporting terms can otherwise shrink a structure to
      // a few pixels even when the overall equation fits its container.
      if (reagents.some((part) => part.length > 22))
        line.classList.add("dense");
      p.before(line);
    }
    for (const node of [...p.childNodes]) {
      if (node instanceof HTMLImageElement) {
        side.append(molecule(node));
      } else if (node instanceof HTMLElement) {
        p.before(node); // optional intermediate-step label
      } else {
        for (const part of node.textContent!.split(/([→⇌；])/)) {
          if (part === "；") {
            finishLine();
            line = document.createElement("p");
            side = span("terms");
            line.append(side);
          } else if (part === "→" || part === "⇌") {
            side = span("terms");
            line.append(span("reaction-arrow", part), side);
          } else if (part) {
            // Preserve the original spacing in copied text and the accessible name.
            side.append(part.trim() ? span("reagent", part) : part);
          }
        }
      }
    }
    finishLine();
    p.remove();
  }
}

// Keep the drawing's zoom action and give the caption its own document link.
// The same anchors work in the flowchart, the guide and the standalone reader.
export function linkEquation(
  article: HTMLElement,
  reaction: Reaction,
  db: Index,
) {
  const names = new Map<string, string>();
  for (const id of [...reaction.inputs, ...reaction.outputs]
    .map((t) => t.compound)
    .concat(reaction.intermediates, reaction.related)) {
    const c = db.get(id);
    for (const name of [c.name, ...c.aliases]) names.set(name, c.path);
  }
  function anchor(name: string) {
    const a = document.createElement("a");
    a.textContent = name;
    a.href = "/" + names.get(name)!;
    return a;
  }
  for (const caption of article.querySelectorAll(".compound")) {
    const name = caption.textContent!;
    if (names.has(name)) caption.replaceChildren(anchor(name));
  }
  for (const reagent of article.querySelectorAll(".reagent")) {
    const parts = reagent.textContent!.split(/(\s+\+\s+|^\s*\+\s+|\s+\+\s*$)/);
    reagent.replaceChildren();
    for (const piece of parts) {
      const [, prefix, name, space] = piece.match(
        /^(\s*(?:\d+\s+)?)(.*?)(\s*)$/s,
      )!;
      if (names.has(name)) {
        const term = span("inline-term", prefix);
        term.append(anchor(name));
        reagent.append(term, space);
      } else reagent.append(piece);
    }
  }
}
