// Nettoyage du HTML des flashcards (paquets Anki importés par les étudiants) : seules des balises de mise en
// forme sont gardées, sans script, lien javascript:, gestionnaire d'événement ni style arbitraire.
const TAGS = new Set([
  "b", "strong", "i", "em", "u", "s", "sub", "sup", "br", "hr", "p", "div", "span", "ul", "ol", "li",
  "table", "thead", "tbody", "tr", "td", "th", "img", "h1", "h2", "h3", "h4", "blockquote", "pre", "code", "font", "small",
]);
const STYLE_PROPS = new Set(["color", "background-color", "font-weight", "font-style", "font-size", "text-decoration", "text-align"]);

function cleanStyle(style: string): string {
  return style.split(";").map((d) => d.trim()).filter((d) => {
    const [prop, ...v] = d.split(":");
    const value = v.join(":").trim();
    return STYLE_PROPS.has(prop?.trim().toLowerCase()) && value && !/url\(|expression|javascript/i.test(value);
  }).join("; ");
}

export function sanitizeHtml(html: string, imgUrl: (src: string) => string | null = (s) => (/^https:\/\//.test(s) ? s : null)): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild as HTMLElement;
  const walk = (el: Element) => {
    for (const child of [...el.children]) {
      const tag = child.tagName.toLowerCase();
      if (!TAGS.has(tag)) {
        // Balise inconnue : on garde le texte (sauf script, style…), pas la balise.
        if (["script", "style", "iframe", "object", "embed", "svg", "math", "template", "noscript"].includes(tag)) child.remove();
        else { walk(child); child.replaceWith(...child.childNodes); }
        continue;
      }
      for (const attr of [...child.attributes]) {
        const name = attr.name.toLowerCase();
        if (name === "style") { const s = cleanStyle(attr.value); if (s) child.setAttribute("style", s); else child.removeAttribute("style"); }
        else if (tag === "img" && name === "src") {
          const url = imgUrl(attr.value);
          if (url) child.setAttribute("src", url); else child.remove();
        } else if (tag === "img" && name === "alt") { /* gardé */ }
        else if (tag === "font" && name === "color" && /^#?[\w]+$/.test(attr.value)) { /* gardé */ }
        else if ((tag === "td" || tag === "th") && (name === "colspan" || name === "rowspan")) { /* gardé */ }
        else if (name === "class" && attr.value === "cloze") { /* trou des cartes à trous */ }
        else child.removeAttribute(attr.name);
      }
      if (tag === "img" && child.isConnected) child.setAttribute("loading", "lazy");
      walk(child);
    }
  };
  walk(root);
  return root.innerHTML;
}
