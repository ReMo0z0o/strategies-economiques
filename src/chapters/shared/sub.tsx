import { Fragment, type ReactNode } from "react";

/**
 * Écrit « P_B » ou « w_ref » avec un vrai indice (P suivi d'un petit B), au
 * lieu du tiret bas. `svg` : pour un texte de dessin (`<text>`), où la balise
 * HTML `<sub>` n'existe pas.
 */
export function withSub(text: string, svg = false): ReactNode {
  const parts = text.split(/([A-Za-zα-ω])_([A-Za-z0-9]+)/);
  if (parts.length === 1) return text;
  // parts = [avant, lettre, indice, suite, lettre, indice, suite…]
  return parts.map((s, i) => {
    if (i % 3 === 1) return <Fragment key={i}>{s}</Fragment>;
    if (i % 3 === 2)
      return svg ? (
        <tspan key={i} dy="0.28em" fontSize="0.75em">
          {s}
        </tspan>
      ) : (
        <sub key={i}>{s}</sub>
      );
    if (!s) return null;
    // après un indice, le texte du dessin remonte sur sa ligne
    return svg && i > 0 ? (
      <tspan key={i} dy="-0.21em">
        {s}
      </tspan>
    ) : (
      <Fragment key={i}>{s}</Fragment>
    );
  });
}
