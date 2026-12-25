/*
 * Formule dans le texte, version « typographie soignée » du <M> commun :
 * une formule courte ne se coupe jamais en fin de ligne, une longue garde le
 * droit de passer à la ligne (téléphone). Utilisé par B3 et B4.
 */

import { M as InlineMath } from "@/components/course/Math";

/** Longueur visible d'une formule : une commande TeX compte pour un signe. */
function visibleLength(tex: string): number {
  return tex
    .replace(/\\[,;:! ]/g, "")
    .replace(/\\[a-zA-Z]+/g, "x")
    .replace(/[{}\s]/g, "").length;
}

export function M({ tex }: { tex: string }) {
  if (visibleLength(tex) > 23) return <InlineMath tex={tex} />;
  return (
    <span className="whitespace-nowrap">
      <InlineMath tex={tex} />
    </span>
  );
}
