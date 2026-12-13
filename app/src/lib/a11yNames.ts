// Garantit un nom accessible à chaque champ / bouton d'un moteur d'outil (WCAG 4.1.2 / 1.3.1).
// Priorité : nom existant → texte du libellé voisin → placeholder → valeur générique traduite.
// Fonction pure sur le DOM : appelée par ToolShell (MutationObserver), testée en E2E par axe-core.

const SELECTOR = 'textarea, select, input:not([type=hidden]):not([type=file]), button';

function hasName(el: Element): boolean {
  if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')) return true;
  if (el instanceof HTMLButtonElement) return !!el.textContent?.trim();
  const id = el.getAttribute('id');
  if (id && el.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`)) return true;
  return !!el.closest('label');
}

function neighbourLabel(el: Element): string {
  for (let n: Element | null = el, depth = 0; n && depth < 3; n = n.parentElement, depth++) {
    let p = n.previousElementSibling;
    while (p) {
      const txt = p.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      if (txt && txt.length <= 60 && !p.querySelector(SELECTOR)) return txt;
      if (txt) break;
      p = p.previousElementSibling;
    }
  }
  return '';
}

export interface NameDict { input: string; output: string; action: string }

export function ensureAccessibleNames(root: ParentNode, dict: NameDict): void {
  for (const el of Array.from(root.querySelectorAll(SELECTOR))) {
    if (hasName(el)) continue;
    let name = '';
    if (el instanceof HTMLButtonElement) {
      name = el.getAttribute('role') === 'switch' ? neighbourLabel(el.parentElement ?? el) || dict.action : dict.action;
      // bouton icône seul : s'appuyer sur le libellé voisin s'il existe
      name = neighbourLabel(el) || name;
    } else {
      name = neighbourLabel(el) || el.getAttribute('placeholder') || '';
      if (!name) name = el instanceof HTMLTextAreaElement && el.readOnly ? dict.output : dict.input;
    }
    el.setAttribute('aria-label', name);
  }
}
