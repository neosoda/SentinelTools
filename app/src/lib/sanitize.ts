import DOMPurify from 'dompurify';

/**
 * Assainit du HTML produit à partir d'une saisie utilisateur (aperçu Markdown…) avant injection dans le DOM.
 * Sans DOM (rendu serveur), retourne '' : l'appelant doit assainir après montage pour éviter tout décalage d'hydratation.
 */
export function sanitizeHtml(html: string): string {
  if (typeof window === 'undefined' || !DOMPurify.isSupported) return '';
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select', 'iframe', 'object', 'embed'],
    FORBID_ATTR: ['style'],
    ALLOW_DATA_ATTR: false,
  });
}

/** Transforme un SVG en URL de données inerte : affiché via <img>, aucun script ne s'exécute. */
export function svgToDataUrl(svg: string): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
