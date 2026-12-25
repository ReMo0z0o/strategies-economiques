/*
 * CourseMap — § 0, slide 22 : les jeux du cours rangés selon deux questions,
 * « en même temps ou l'un après l'autre ? » et « connaît-on les payoffs des
 * autres ? ». Chaque case donne le chapitre et le concept de solution.
 */
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { InteractiveCard } from "@/components/course/Interactive";
import { TheoryRef } from "@/components/course/TheoryRef";
import { SayBox } from "../widgets-ui";

type CellId = "simConnu" | "seqConnu" | "simIncertain" | "seqIncertain";

const CELLS: Record<CellId, { code: string; solution: string; isNew: boolean; text: ReactNode }> = {
  simConnu: {
    code: "B1",
    solution: "ESD · PSS · EN",
    isNew: false,
    text: (
      <>
        <p>
          Les joueurs agissent <strong>simultanément</strong> et connaissent les payoffs de tous. Tes outils : l'ESD,
          les PSS et l'équilibre de Nash (EN), en stratégies pures ou mixtes.
        </p>
        <p className="mt-1.5">
          <TheoryRef chapter="b1" section="s6" label="Trois solutions, un diagramme" />
        </p>
      </>
    ),
  },
  seqConnu: {
    code: "B2.1 · B2.2 · B3",
    solution: "ENPS",
    isNew: false,
    text: (
      <>
        <p>
          Les joueurs agissent <strong>l'un après l'autre</strong> et connaissent les payoffs de tous. Ton outil :
          l'équilibre de Nash parfait en sous-jeux (ENPS), trouvé en partant de la fin. Les contrats (B2.2) et les jeux
          répétés (B3) sont aussi dans cette case.
        </p>
        <p className="mt-1.5">
          <TheoryRef chapter="bseq" section="s4" label="La backward induction" />
        </p>
      </>
    ),
  },
  simIncertain: {
    code: "B4 · § 1 à 7",
    solution: "ENB",
    isNew: true,
    text: (
      <p>
        Les joueurs agissent <strong>simultanément</strong>, mais au moins l'un d'eux n'est <strong>pas sûr</strong> des
        payoffs de l'autre. On parle de jeu bayésien <em>simultané</em> (ou <em>statique</em>). L'outil nouveau :
        l'équilibre de Nash bayésien (ENB). C'est le cœur du chapitre.
      </p>
    ),
  },
  seqIncertain: {
    code: "B4 · § 8",
    solution: "Screening",
    isNew: true,
    text: (
      <p>
        Les joueurs agissent <strong>l'un après l'autre</strong>, et au moins l'un d'eux n'est <strong>pas sûr</strong>{" "}
        des payoffs de l'autre. On parle de jeu bayésien <em>séquentiel</em> (ou <em>dynamique</em>). L'exemple du cours : une compagnie aérienne qui ne sait
        pas combien chaque voyageur est prêt à payer.
      </p>
    ),
  },
};

export function CourseMap() {
  const [sel, setSel] = useState<CellId>("simIncertain");
  const cell = (id: CellId) => {
    const c = CELLS[id];
    const on = sel === id;
    return (
      <button
        type="button"
        onClick={() => setSel(id)}
        aria-pressed={on}
        className={cn(
          "flex min-h-[5.6rem] flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-3 text-center transition-all",
          c.isNew ? "bg-indigo-50" : "bg-background",
          on ? "border-primary shadow-[0_0_0_3px_oklch(0.51_0.19_272_/_0.15)]" : "border-border hover:border-primary/50",
        )}
      >
        <span className="text-[15px] font-extrabold leading-tight">{c.code}</span>
        <span className="text-[13px] font-semibold leading-tight text-muted-foreground">{c.solution}</span>
        {c.isNew ? (
          <span className="rounded-full bg-primary px-2 py-0.5 text-[11.5px] font-bold text-primary-foreground">
            nouveau
          </span>
        ) : null}
      </button>
    );
  };
  const rowLabel = "col-span-2 mt-1.5 text-[13.5px] font-bold";
  return (
    <InteractiveCard
      title="La carte des jeux du cours (slide 22)"
      subtitle="Deux questions suffisent pour ranger un jeu. Clique sur une case."
      footer={
        <>
          la colonne de gauche, tu la connais déjà. Ce chapitre ajoute la colonne de droite : on garde la même distinction
          « en même temps / l'un après l'autre », mais les payoffs des autres deviennent incertains.
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <div className="rounded-lg bg-muted px-2 py-1.5 text-center text-[13px] font-bold leading-tight">
          Payoffs des autres : <span className="text-emerald-700">connus</span>
        </div>
        <div className="rounded-lg bg-muted px-2 py-1.5 text-center text-[13px] font-bold leading-tight">
          Payoffs des autres : <span className="text-rose-700">incertains</span>
        </div>
        <div className={rowLabel}>⏱️ Les joueurs agissent en même temps</div>
        {cell("simConnu")}
        {cell("simIncertain")}
        <div className={rowLabel}>➡️ Les joueurs agissent l'un après l'autre</div>
        {cell("seqConnu")}
        {cell("seqIncertain")}
      </div>
      <SayBox>{CELLS[sel].text}</SayBox>
    </InteractiveCard>
  );
}
