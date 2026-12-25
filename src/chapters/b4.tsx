/*
 * Chapitre B4 — Jeux bayésiens.
 *
 * D'après le deck S9 « Games of Incomplete Information. Bayesian Nash
 * Equilibrium » (B. Decerf, 35 slides, en anglais) :
 *  - bases : information incomplète, types, croyances, Nature, dilemme du
 *    prisonnier bayésien, stratégies = règles d'action (§ 0-4) ;
 *  - ENB : bataille des sexes bayésienne, définition et recette de l'équilibre
 *    de Nash bayésien, forme étendue (§ 5-7) ;
 *  - screening : la compagnie aérienne (§ 8) ;
 *  - pratique : bilan, exercices corrigés, QCM final (§ 9-10).
 * Les données des jeux et les solveurs sont dans b4/games.ts.
 */

import { ChapterShell } from "@/components/course/ChapterShell";
import { PartBases } from "./b4/part-bases";
import { PartEnb } from "./b4/part-enb";
import { PartScreening } from "./b4/part-screening";
import { PartPratique } from "./b4/part-pratique";

export default function Chapter() {
  return (
    <ChapterShell chapterId="b4">
      <PartBases />
      <PartEnb />
      <PartScreening />
      <PartPratique />
    </ChapterShell>
  );
}
