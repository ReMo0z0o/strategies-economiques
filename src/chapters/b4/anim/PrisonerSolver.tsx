/*
 * PrisonerSolver — § 3, slides 4 à 6 : l'étudiant résout lui-même le dilemme
 * du prisonnier bayésien en six petites comparaisons (2 pour chaque type du
 * prisonnier 2, 2 pour le prisonnier 1). Les réponses attendues sont calculées
 * à partir des matrices.
 */
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { InteractiveCard } from "@/components/course/Interactive";
import { fmt } from "@/chapters/shared/plot";
import { PD_ACTIONS, PD_ALTRUIST, PD_SELFISH, type Matrix } from "../games";
import { BayesMatrix, Pill, SayBox, WButton, type CellMark } from "../widgets-ui";

interface Question {
  group: 0 | 1 | 2;
  who: 1 | 2;
  /** action supposée de l'autre joueur */
  other: 0 | 1;
}

const QUESTIONS: Question[] = [
  { group: 0, who: 2, other: 0 },
  { group: 0, who: 2, other: 1 },
  { group: 1, who: 2, other: 0 },
  { group: 1, who: 2, other: 1 },
  { group: 2, who: 1, other: 0 },
  { group: 2, who: 1, other: 1 },
];

const GROUPS: Array<{ label: string; matrix: Matrix; name: string }> = [
  { label: "Prisonnier 2, s'il est égoïste", matrix: PD_SELFISH, name: "le prisonnier 2 égoïste" },
  { label: "Prisonnier 2, s'il est altruiste", matrix: PD_ALTRUIST, name: "le prisonnier 2 altruiste" },
  { label: "Prisonnier 1", matrix: PD_SELFISH, name: "le prisonnier 1" },
];

/** payoff de celui qui choisit, s'il prend l'action a */
function payoffOf(q: Question, a: number): number {
  const m = GROUPS[q.group].matrix;
  return q.who === 2 ? m[q.other][a][1] : m[a][q.other][0];
}
const bestOf = (q: Question) => (payoffOf(q, 0) > payoffOf(q, 1) ? 0 : 1);

/** action dominante du groupe g (la même réponse aux deux questions), sinon null */
function dominantOf(g: number): number | null {
  const [a, b] = QUESTIONS.filter((q) => q.group === g).map(bestOf);
  return a === b ? a : null;
}

export function PrisonerSolver() {
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const done = i >= QUESTIONS.length;
  const q = done ? null : QUESTIONS[i];
  const best = q ? bestOf(q) : 0;

  const marksFor = (matrixIndex: 0 | 1): Record<string, CellMark> => {
    if (!q) return {};
    // le prisonnier 1 a les mêmes payoffs dans les deux matrices : on montre les deux
    if (q.who === 2 && q.group !== matrixIndex) return {};
    const out: Record<string, CellMark> = {};
    [0, 1].forEach((a) => {
      const key = q.who === 2 ? `${q.other},${a}` : `${a},${q.other}`;
      out[key] = { tone: answer === null ? "look" : a === best ? "win" : "lose", who: q.who };
    });
    return out;
  };

  const next = () => {
    setAnswer(null);
    setI((v) => v + 1);
  };
  const reset = () => {
    setAnswer(null);
    setI(0);
  };

  let body: ReactNode;
  if (q) {
    const g = GROUPS[q.group];
    const otherName = q.who === 2 ? "le prisonnier 1" : "le prisonnier 2";
    const isLastOfGroup = i % 2 === 1;
    body = (
      <SayBox
        kicker={
          <>
            Question {i + 1} / {QUESTIONS.length} · {g.label}
          </>
        }
      >
        <p>
          Imagine que {otherName} choisisse « {PD_ACTIONS[q.other]} ». Que préfère {g.name} ? Compare les deux{" "}
          <span className={cn("font-bold", q.who === 2 ? "text-sky-700" : "text-rose-700")}>
            payoffs {q.who === 2 ? "bleus" : "roses"}
          </span>{" "}
          des cases jaunes{q.who === 1 ? " (ce sont les mêmes dans les deux matrices)" : ""}.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PD_ACTIONS.map((a, k) => (
            <button
              key={a}
              type="button"
              disabled={answer !== null}
              onClick={() => setAnswer(k)}
              className={cn(
                "rounded-lg border-2 px-3 py-1.5 text-[13.5px] font-semibold transition-colors",
                answer === null && "hover:border-primary",
                answer !== null && k === best && "border-emerald-500 bg-emerald-50 text-emerald-900",
                answer !== null && k !== best && k === answer && "border-rose-400 bg-rose-50 text-rose-900",
                answer !== null && k !== best && k !== answer && "opacity-50",
              )}
            >
              {a}
            </button>
          ))}
        </div>
        {answer !== null ? (
          <div className="mt-2">
            <p>
              <span className={cn("font-bold", answer === best ? "text-emerald-700" : "text-rose-700")}>
                {answer === best ? "✓ Oui." : "✗ Pas tout à fait."}
              </span>{" "}
              {PD_ACTIONS[0]} lui donne {fmt(payoffOf(q, 0))}, {PD_ACTIONS[1].toLowerCase()} lui donne{" "}
              {fmt(payoffOf(q, 1))}. Comme {fmt(payoffOf(q, best))} {">"} {fmt(payoffOf(q, 1 - best))}, il choisit «{"\u00a0"}
              {PD_ACTIONS[best]} ».
              {Math.min(payoffOf(q, 0), payoffOf(q, 1)) < -1
                ? " (Moins de prison = un nombre plus grand : attention aux signes négatifs.)"
                : ""}
            </p>
            {isLastOfGroup && dominantOf(q.group) !== null ? (
              <p className="mt-1.5">
                Même réponse dans les deux cas : <strong>« {PD_ACTIONS[dominantOf(q.group)!]} » est dominante</strong> pour{" "}
                {g.name}.
              </p>
            ) : null}
          </div>
        ) : null}
      </SayBox>
    );
  } else {
    body = (
      <SayBox kicker="Jeu résolu ✓">
        <p>
          On assemble les trois réponses. Le prisonnier 2 a une action <strong>par type</strong>, le prisonnier 1 une seule :
        </p>
        <p className="my-2 text-center text-[15.5px] font-bold">
          ( <span className="text-rose-700">{PD_ACTIONS[dominantOf(2)!]}</span> ,{" "}
          <span className="text-sky-700">
            ({PD_ACTIONS[dominantOf(0)!]} si égoïste, {PD_ACTIONS[dominantOf(1)!].toLowerCase()} si altruiste)
          </span>{" "}
          )
        </p>
        <p>C'est l'équilibre de Nash bayésien du slide 6.</p>
      </SayBox>
    );
  }

  const found = (g: number) => i > g * 2 + 1 || (i === g * 2 + 1 && answer !== null);

  return (
    <InteractiveCard
      title="À toi de résoudre : le dilemme du prisonnier bayésien"
      subtitle="Six petites comparaisons. À chaque fois : je fixe l'action de l'autre, et je compare deux nombres."
      footer={
        <>
          tu n'as utilisé les probabilités 0,8 et 0,2 à <strong>aucun</strong> moment. Chacun a une action dominante : pas
          besoin de prévoir qui est en face. Ce ne sera plus vrai au § 5.
        </>
      }
    >
      <div className="flex flex-wrap items-start justify-center gap-x-8 gap-y-4">
        <BayesMatrix
          rowPlayer="Pris. 1"
          colPlayer="Prisonnier 2"
          rows={PD_ACTIONS}
          cols={PD_ACTIONS}
          pay={PD_SELFISH}
          title="S'il est égoïste"
          badge="80 %"
          marks={marksFor(0)}
          dim={q?.group === 1}
        />
        <BayesMatrix
          rowPlayer="Pris. 1"
          colPlayer="Prisonnier 2"
          rows={PD_ACTIONS}
          cols={PD_ACTIONS}
          pay={PD_ALTRUIST}
          title="S'il est altruiste"
          badge="20 %"
          marks={marksFor(1)}
          dim={q?.group === 0}
        />
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {GROUPS.map((g, k) => (
          <Pill key={g.label} tone={found(k) ? "ok" : "wait"}>
            {g.label} : {found(k) ? PD_ACTIONS[dominantOf(k)!] : "?"}
          </Pill>
        ))}
      </div>
      {body}
      <div className="mt-3 flex flex-wrap gap-2">
        {!done ? (
          <WButton onClick={next} disabled={answer === null} primary>
            {i === QUESTIONS.length - 1 ? "Voir l'équilibre ▶" : "Question suivante ▶"}
          </WButton>
        ) : null}
        <WButton onClick={reset}>Recommencer</WButton>
      </div>
    </InteractiveCard>
  );
}
