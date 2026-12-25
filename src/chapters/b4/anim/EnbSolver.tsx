/*
 * EnbSolver — § 5, slides 11 à 13 : la méthode de résolution pas à pas.
 * On fixe un choix de l'Homme (le candidat), on cherche la meilleure réponse
 * de chaque type de Femme, puis on compare les payoffs attendus de l'Homme
 * face à cette règle. Tout est calculé à partir des matrices du slide 10.
 */
import { useState, type ReactNode } from "react";
import { ChoiceChips, InteractiveCard } from "@/components/course/Interactive";
import { M } from "@/components/course/Math";
import { fmt } from "@/chapters/shared/plot";
import { BOS_T1, BOS_T2, MAN, WOMAN, bestRule, manExpected, type Matrix } from "../games";
import { BayesMatrix, Pill, SayBox, StepNav, type CellMark } from "../widgets-ui";

const P = 0.5;
const MATS: readonly Matrix[] = [BOS_T1, BOS_T2];
const LAST = 5;
/** nombre au format KaTeX français : 0.5 → « 0{,}5 » */
const tx = (v: number) => fmt(v).replace(",", "{,}").replace("−", "-");

export function EnbSolver() {
  const [cand, setCand] = useState<"0" | "1">("0");
  const [step, setStep] = useState(0);
  const man = Number(cand);
  const rule = bestRule(man);
  const other = 1 - man;
  const e = [manExpected(0, rule, P), manExpected(1, rule, P)];
  const bestMan = e[0] > e[1] ? 0 : 1;
  const isEnb = bestMan === man;
  const pick = (v: "0" | "1") => {
    setCand(v);
    setStep(0);
  };

  /** cases à montrer dans la matrice du type t (0 = T1, 1 = T2) */
  const marks = (t: number): Record<string, CellMark> => {
    if (step === 0) return { [`${man},0`]: { tone: "look" }, [`${man},1`]: { tone: "look" } };
    if (step === 1 || step === 2) {
      if (step - 1 !== t) return {};
      return {
        [`${man},${rule[t]}`]: { tone: "win", who: 2 },
        [`${man},${1 - rule[t]}`]: { tone: "lose", who: 2 },
      };
    }
    // étapes 3 et 4 : la case atteinte si l'Homme joue Viande, puis Poisson
    if (step === 3 || step === 4) return { [`${step - 3},${rule[t]}`]: { tone: "look", who: 1 } };
    return {
      [`${bestMan},${rule[t]}`]: { tone: "win", who: 1 },
      [`${1 - bestMan},${rule[t]}`]: { tone: "lose", who: 1 },
    };
  };

  const ruleText = (
    <span className="font-semibold text-sky-700">
      ({WOMAN[rule[0]]} si T1, {WOMAN[rule[1]]} si T2)
    </span>
  );
  const expectedTex = (m: number) =>
    `E[\\text{${MAN[m]}}] = 0{,}5 \\times ${tx(BOS_T1[m][rule[0]][0])} + 0{,}5 \\times ${tx(BOS_T2[m][rule[1]][0])} = ${tx(e[m])}`;

  const typeStep = (t: number): ReactNode => {
    const row = MATS[t][man];
    return (
      <p>
        Mets-toi à la place d'une Femme <strong>T{t + 1}</strong>. Elle connaît son type : elle lit seulement sa matrice, à la
        ligne {MAN[man]}, et compare ses deux payoffs bleus. Rouge lui donne {fmt(row[0][1])}, Blanc lui donne{" "}
        {fmt(row[1][1])}. Elle apporte du <strong>{WOMAN[rule[t]]}</strong>. Aucune probabilité ici.
      </p>
    );
  };

  const TITLES = [
    "Fixer un choix de l'Homme (le candidat)",
    "La meilleure réponse de la Femme si elle est T1",
    "La meilleure réponse de la Femme si elle est T2",
    "Payoff attendu de l'Homme s'il cuisine Viande",
    "Payoff attendu de l'Homme s'il cuisine Poisson",
    "Verdict",
  ];

  const texts: ReactNode[] = [
    <p key={0}>
      On essaie : « et si l'Homme jouait <strong>{MAN[man]}</strong> ? » On regarde donc la ligne {MAN[man]} dans les{" "}
      <strong>deux</strong> matrices. Ce n'est qu'une hypothèse : il faudra vérifier à la fin que l'Homme est content de ce
      choix.
    </p>,
    typeStep(0),
    <div key={2}>
      {typeStep(1)}
      <p className="mt-1.5">
        On a la <strong>règle d'action</strong> de la Femme : {ruleText}.
      </p>
    </div>,
    ...[0, 1].map((m) => (
      <div key={3 + m}>
        <p>
          On passe à l'Homme. La Femme suit la règle {ruleText}. S'il cuisine <strong>{MAN[m]}</strong>, il tombe sur la case
          ({MAN[m]}, {WOMAN[rule[0]]}) si elle est T1, et sur la case ({MAN[m]}, {WOMAN[rule[1]]}) si elle est T2 :
        </p>
        <p className="my-1.5 overflow-x-auto text-center">
          <M tex={expectedTex(m)} />
        </p>
        {m !== man ? (
          <p>C'est l'autre choix possible : on regarde s'il ferait mieux que le candidat.</p>
        ) : (
          <p>C'est ce que rapporte le candidat, en moyenne.</p>
        )}
      </div>
    )),
    isEnb ? (
      <div key={5}>
        <p>
          <M tex={`${tx(e[man])} > ${tx(e[other])}`} /> : face à la règle {ruleText}, la meilleure réponse de l'Homme est bien{" "}
          <strong>{MAN[man]}</strong>. Personne ne veut changer.
        </p>
        <p className="mt-1.5 text-center font-bold">
          ( <span className="text-rose-700">{MAN[man]}</span> , {ruleText} ) est un ENB ✓
        </p>
      </div>
    ) : (
      <div key={5}>
        <p>
          <M tex={`${tx(e[other])} > ${tx(e[man])}`} /> : face à la règle {ruleText}, l'Homme préfère{" "}
          <strong>{MAN[other]}</strong>. Il ne veut pas rester sur {MAN[man]} : le candidat est rejeté.
        </p>
        <p className="mt-1.5 text-center font-bold">
          ( <span className="text-rose-700">{MAN[man]}</span> , {ruleText} ) n'est pas un ENB ✗
        </p>
      </div>
    ),
  ];

  const common = { rowPlayer: "Homme", colPlayer: "Femme", rows: MAN, cols: WOMAN } as const;
  return (
    <InteractiveCard
      title="La méthode pas à pas (slides 11 à 13)"
      subtitle="Choisis un candidat, puis avance étape par étape. Fais les deux candidats !"
      controls={
        <ChoiceChips
          label="Candidat : l'Homme joue…"
          value={cand}
          onChange={pick}
          options={[
            { value: "0", label: "Viande" },
            { value: "1", label: "Poisson" },
          ]}
        />
      }
      footer={
        <>
          la Femme compare des nombres <strong>dans une seule matrice</strong> (elle connaît son type). L'Homme prend une
          case <strong>dans chaque matrice</strong> et fait la moyenne avec sa croyance. C'est toute la différence entre le
          joueur informé et le joueur non informé.
        </>
      }
    >
      <div className="mb-3 flex flex-wrap justify-center gap-1.5">
        <Pill tone="info">Candidat : {MAN[man]}</Pill>
        <Pill tone={step >= 1 ? "ok" : "wait"}>T1 → {step >= 1 ? WOMAN[rule[0]] : "?"}</Pill>
        <Pill tone={step >= 2 ? "ok" : "wait"}>T2 → {step >= 2 ? WOMAN[rule[1]] : "?"}</Pill>
        <Pill tone={step >= 3 ? "ok" : "wait"}>E[Viande] = {step >= 3 ? fmt(e[0]) : "?"}</Pill>
        <Pill tone={step >= 4 ? "ok" : "wait"}>E[Poisson] = {step >= 4 ? fmt(e[1]) : "?"}</Pill>
        {step === LAST ? <Pill tone={isEnb ? "ok" : "ko"}>{isEnb ? "ENB ✓" : "pas un ENB ✗"}</Pill> : null}
      </div>
      <div className="flex flex-wrap items-start justify-center gap-x-8 gap-y-4">
        <BayesMatrix {...common} pay={BOS_T1} title="Si la Femme est T1" badge="50 %" marks={marks(0)} dim={step === 2} />
        <BayesMatrix {...common} pay={BOS_T2} title="Si la Femme est T2" badge="50 %" marks={marks(1)} dim={step === 1} />
      </div>
      <SayBox
        kicker={
          <>
            Étape {step + 1} / {LAST + 1} · {TITLES[step]}
          </>
        }
      >
        {texts[step]}
      </SayBox>
      <StepNav step={step} last={LAST} onStep={setStep} />
    </InteractiveCard>
  );
}
