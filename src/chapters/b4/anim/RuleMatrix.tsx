/*
 * RuleMatrix — § 6, hors slides : la bataille des sexes bayésienne réécrite
 * comme un jeu ordinaire « 2 stratégies de l'Homme × 4 règles d'action de la
 * Femme », avec des payoffs attendus dans les cases (p = 1/2). La méthode de
 * B1 (meilleures réponses mutuelles) y retrouve exactement l'ENB du slide 11.
 */
import { useState } from "react";
import { cn } from "@/lib/utils";
import { InteractiveCard } from "@/components/course/Interactive";
import { fmt } from "@/chapters/shared/plot";
import { BOS_T1, BOS_T2, MAN, RULES, WOMAN, manExpected, womanExpected } from "../games";
import { SayBox } from "../widgets-ui";
import { M } from "../ui";

const P = 0.5;
const CELLS = MAN.map((_, r) => RULES.map((rule) => [manExpected(r, rule, P), womanExpected(r, rule, P)] as const));
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const bestMan = RULES.map((_, c) => Math.max(...MAN.map((__, r) => CELLS[r][c][0])));
const bestWoman = MAN.map((_, r) => Math.max(...RULES.map((__, c) => CELLS[r][c][1])));
const tx = (v: number) => fmt(v).replace(",", "{,}");

export function RuleMatrix() {
  const [showMan, setShowMan] = useState(false);
  const [showWoman, setShowWoman] = useState(false);
  const [sel, setSel] = useState<[number, number]>([0, 1]);
  const [r, c] = sel;
  const rule = RULES[c];
  const both = showMan && showWoman;
  const toggle = (on: boolean, tone: "rose" | "sky") =>
    cn(
      "rounded-full border px-3 py-1 text-[13px] font-semibold transition-colors",
      on
        ? tone === "rose"
          ? "border-rose-300 bg-rose-100 text-rose-800"
          : "border-sky-300 bg-sky-100 text-sky-800"
        : "text-muted-foreground hover:bg-muted",
    );
  return (
    <InteractiveCard
      title="La preuve : l'ENB est l'EN d'une matrice 2 × 4 (hors slides)"
      subtitle="Une colonne par règle d'action de la Femme. Dans les cases : des payoffs attendus, avec la croyance 50/50."
      footer={
        <>
          allume les deux boutons : une seule case a ses deux payoffs soulignés, (Viande, Rouge si T1 et Blanc si T2). C'est
          l'ENB du slide 11, retrouvé avec la méthode de B1.
        </>
      }
    >
      <div className="overflow-x-auto">
        <table className="mx-auto border-collapse text-[13px] sm:text-[14px]">
          <thead>
            <tr>
              <th className="whitespace-nowrap p-1 text-left align-bottom text-[12px] font-bold text-rose-700">Homme ↓</th>
              <th colSpan={4} className="p-1 text-center text-[12px] font-bold text-sky-700">
                Règle d'action de la Femme →
              </th>
            </tr>
            {[0, 1].map((t) => (
              <tr key={t} className="text-[12.5px] font-semibold leading-tight text-sky-700">
                <th className="whitespace-nowrap px-1 text-right font-semibold">si T{t + 1} :</th>
                {RULES.map((u, j) => (
                  <th key={j} className={cn("px-0.5 text-center font-semibold", j === c && "bg-sky-50", t === 0 ? "pt-1" : "pb-1")}>
                    {WOMAN[u[t]]}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {MAN.map((m, i) => (
              <tr key={m}>
                <th className="px-1 py-1 text-right font-semibold text-rose-700 sm:px-1.5">{m}</th>
                {RULES.map((_, j) => {
                  const manBR = showMan && near(CELLS[i][j][0], bestMan[j]);
                  const womanBR = showWoman && near(CELLS[i][j][1], bestWoman[i]);
                  const isEnb = both && manBR && womanBR;
                  const on = i === r && j === c;
                  return (
                    <td key={j} className="p-px sm:p-0.5">
                      <button
                        type="button"
                        onClick={() => setSel([i, j])}
                        aria-label={`Détail du calcul pour ${m}, ${WOMAN[RULES[j][0]]} si T1, ${WOMAN[RULES[j][1]]} si T2`}
                        className={cn(
                          "w-full whitespace-nowrap rounded-lg border-2 px-0.5 py-2 text-center tabular-nums transition-all sm:min-w-[4.5rem] sm:px-1.5",
                          isEnb
                            ? "border-emerald-500 bg-emerald-50 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]"
                            : on
                              ? "border-amber-400 bg-amber-50"
                              : "border-border bg-background hover:border-primary/50",
                        )}
                      >
                        <span className={cn("font-semibold text-rose-700", manBR && "underline decoration-2 underline-offset-4")}>
                          {fmt(CELLS[i][j][0])}
                        </span>
                        <span className="text-muted-foreground"> ; </span>
                        <span className={cn("font-semibold text-sky-700", womanBR && "underline decoration-2 underline-offset-4")}>
                          {fmt(CELLS[i][j][1])}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button type="button" aria-pressed={showMan} onClick={() => setShowMan((v) => !v)} className={toggle(showMan, "rose")}>
          Meilleures réponses de l'Homme
        </button>
        <button type="button" aria-pressed={showWoman} onClick={() => setShowWoman((v) => !v)} className={toggle(showWoman, "sky")}>
          Meilleures réponses de la Femme
        </button>
      </div>
      <SayBox
        kicker={
          <>
            D'où vient la case ({MAN[r]} ; {WOMAN[rule[0]]} si T1, {WOMAN[rule[1]]} si T2) ? (clique sur une autre case)
          </>
        }
      >
        <p>
          Avec T1, on tombe sur ({MAN[r]},&nbsp;{WOMAN[rule[0]]}) : payoffs {fmt(BOS_T1[r][rule[0]][0])} ; {fmt(BOS_T1[r][rule[0]][1])}.
          Avec T2, sur ({MAN[r]},&nbsp;{WOMAN[rule[1]]}) : payoffs {fmt(BOS_T2[r][rule[1]][0])} ; {fmt(BOS_T2[r][rule[1]][1])}. On fait
          la moyenne :
        </p>
        <div className="mt-1.5 grid gap-1 text-center">
          <span className="text-rose-700">
            Homme :{" "}
            <M tex={`0{,}5 \\times ${tx(BOS_T1[r][rule[0]][0])} + 0{,}5 \\times ${tx(BOS_T2[r][rule[1]][0])} = ${tx(CELLS[r][c][0])}`} />
          </span>
          <span className="text-sky-700">
            Femme :{" "}
            <M tex={`0{,}5 \\times ${tx(BOS_T1[r][rule[0]][1])} + 0{,}5 \\times ${tx(BOS_T2[r][rule[1]][1])} = ${tx(CELLS[r][c][1])}`} />
          </span>
        </div>
      </SayBox>
    </InteractiveCard>
  );
}
