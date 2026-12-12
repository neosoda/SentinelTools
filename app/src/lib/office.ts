// Extraction de texte DOCX / PPTX (OOXML) pour la conversion en PDF — logique pure, testée.
// Limites assumées : texte uniquement (pas de mise en forme riche, d'images, ni de tableaux mis en page).

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export function decodeXml(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const cp = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : m;
    }
    return ENT[e.toLowerCase()] ?? m;
  });
}

export interface Para { text: string; heading: number } // heading 0 = texte courant, 1..3 = titres

/** Texte d'un paragraphe OOXML : runs <t>, tabulations et retours à la ligne. */
function paraText(pxml: string, ns: 'w' | 'a'): string {
  let out = '';
  const re = new RegExp(`<${ns}:t(?:\\s[^>]*)?>([^<]*)</${ns}:t>|<${ns}:tab\\s*/>|<${ns}:br\\s*/>|<${ns}:br\\s[^>]*/>`, 'g');
  for (const m of pxml.matchAll(re)) {
    if (m[1] !== undefined) out += decodeXml(m[1]);
    else out += m[0].startsWith(`<${ns}:tab`) ? '    ' : '\n';
  }
  return out;
}

export function docxParagraphs(xml: string): Para[] {
  const paras: Para[] = [];
  for (const m of xml.matchAll(/<w:p(?:\s[^>]*)?\/>|<w:p[\s>][\s\S]*?<\/w:p>/g)) {
    const p = m[0];
    const text = paraText(p, 'w').replace(/[ \t]+$/g, '');
    const style = p.match(/<w:pStyle\s+w:val="([^"]+)"/)?.[1] ?? '';
    const h = /^(Title)$/i.test(style) ? 1 : style.match(/^Heading\s*([1-6])$/i) ? Math.min(3, +style.match(/(\d)/)![1]) : 0;
    paras.push({ text, heading: h });
  }
  return paras;
}

/** Paragraphes de texte d'une diapositive (ordre du document). */
export function pptxSlideParagraphs(xml: string): string[] {
  const out: string[] = [];
  for (const m of xml.matchAll(/<a:p[\s>][\s\S]*?<\/a:p>/g)) {
    const t = paraText(m[0], 'a').trim();
    if (t) out.push(t);
  }
  return out;
}

/** Tri numérique : slide2 avant slide10. */
export function sortSlideNames(names: string[]): string[] {
  const n = (s: string) => parseInt(s.match(/slide(\d+)\.xml$/)?.[1] ?? '0', 10);
  return [...names].sort((a, b) => n(a) - n(b));
}

/** Césure à maxChars en coupant aux espaces ; les mots plus longs sont coupés. */
export function wrapText(text: string, maxChars: number): string[] {
  const out: string[] = [];
  for (const raw of text.split('\n')) {
    let line = '';
    for (const word of raw.split(/(?<=\s)/)) {
      let w = word;
      while (w.length > maxChars) { if (line) { out.push(line.trimEnd()); line = ''; } out.push(w.slice(0, maxChars)); w = w.slice(maxChars); }
      if ((line + w).trimEnd().length > maxChars) { out.push(line.trimEnd()); line = w; } else line += w;
    }
    out.push(line.trimEnd());
  }
  return out;
}

/** Remplace par « ? » les caractères que la police standard (WinAnsi) ne sait pas dessiner. */
export function toSupportedChars(text: string, supported: Set<number>): string {
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0)!;
    out += cp === 10 || supported.has(cp) ? ch : cp === 0x2019 || cp === 0x2018 ? "'" : cp === 0x201c || cp === 0x201d ? '"' : cp === 0x2013 || cp === 0x2014 ? '-' : cp === 0xa0 ? ' ' : '?';
  }
  return out;
}
