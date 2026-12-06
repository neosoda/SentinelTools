// FR tool catalog translations — merged from fr-1..fr-7 chunks.
import fr1 from './fr-1';
import fr2 from './fr-2';
import fr3 from './fr-3';
import fr4 from './fr-4';
import fr5 from './fr-5';
import fr6 from './fr-6';
import fr7 from './fr-7';

export const FR_TOOLS: Record<string, { name: string; desc: string }> = (() => {
  const merged: Record<string, [string, string]> = { ...fr1, ...fr2, ...fr3, ...fr4, ...fr5, ...fr6, ...fr7 };
  const out: Record<string, { name: string; desc: string }> = {};
  for (const [k, v] of Object.entries(merged)) out[k] = { name: v[0], desc: v[1] };
  return out;
})();
