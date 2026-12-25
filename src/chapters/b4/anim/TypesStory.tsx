/*
 * TypesStory — § 2 : « du doute aux types ». Quatre étapes sur la bataille
 * des sexes (matrices des slides 8 et 9) : payoffs connus → payoffs cachés →
 * deux versions possibles (les types) → une probabilité par version (la
 * croyance).
 */
import { useState, type ReactNode } from "react";
import { InteractiveCard } from "@/components/course/Interactive";
import { BOS_T1, BOS_T2, MAN, WOMAN } from "../games";
import { BayesMatrix, SayBox, StepNav } from "../widgets-ui";

const STEPS: Array<{ title: string; text: ReactNode }> = [
  {
    title: "Avant : tout est connu",
    text: (
      <p>
        Dans les chapitres précédents, l'Homme voit <strong>toute</strong> la matrice : ses payoffs (en rose) et ceux de
        la Femme (en bleu). Il peut donc prévoir ce qu'elle fera : si le plat est Viande, elle compare 1 (Rouge) et 0
        (Blanc), et apporte du Rouge.
      </p>
    ),
  },
  {
    title: "Le problème : ses payoffs sont cachés",
    text: (
      <p>
        Maintenant, l'Homme ne connaît plus les goûts de la Femme. Il voit toujours ses propres payoffs, mais les payoffs
        bleus sont devenus des « ? ». <strong>Impossible de prévoir le vin.</strong> Avec une matrice pleine de points
        d'interrogation, on ne peut rien calculer.
      </p>
    ),
  },
  {
    title: "L'astuce : imaginer les versions possibles",
    text: (
      <p>
        On remplace le « ? » par une <strong>liste de versions possibles</strong> de la Femme, chacune avec sa matrice
        complète. Chaque version s'appelle un <strong>type</strong> : T1 aime le Rouge avec la Viande, T2 aime le Blanc
        avec la Viande. Regarde : seuls les payoffs bleus changent d'une matrice à l'autre.
      </p>
    ),
  },
  {
    title: "Dernière pièce : une probabilité par version",
    text: (
      <p>
        L'Homme ne sait pas quelle version il a invitée, mais il sait qu'une femme sur deux est T1. Il donne donc 50 % à
        chaque matrice : c'est sa <strong>croyance</strong>. On a transformé « je ne sais pas » en{" "}
        <strong>deux matrices et deux probabilités</strong>, et ça, on sait le calculer.
      </p>
    ),
  },
];

export function TypesStory() {
  const [step, setStep] = useState(0);
  const common = { rowPlayer: "Homme", colPlayer: "Femme", rows: MAN, cols: WOMAN } as const;
  return (
    <InteractiveCard
      title="Du doute aux types : comment écrire « je ne connais pas tes payoffs » ?"
      subtitle="Quatre étapes, sur la bataille des sexes du § 5."
      footer={
        <>
          on ne supprime pas l'incertitude, on la <strong>décrit</strong> : une matrice par version possible de
          l'adversaire, et une probabilité sur chaque matrice.
        </>
      }
    >
      <div className="flex min-h-[11rem] flex-wrap items-center justify-center gap-x-8 gap-y-4">
        {step === 0 ? <BayesMatrix {...common} pay={BOS_T1} title="Information complète" /> : null}
        {step === 1 ? <BayesMatrix {...common} pay={BOS_T1} hideCol title="Que veut la Femme ?" /> : null}
        {step >= 2 ? (
          <>
            <BayesMatrix {...common} pay={BOS_T1} title="Si la Femme est T1" badge={step === 3 ? "50 %" : undefined} />
            <BayesMatrix {...common} pay={BOS_T2} title="Si la Femme est T2" badge={step === 3 ? "50 %" : undefined} />
          </>
        ) : null}
      </div>
      <SayBox
        kicker={
          <>
            Étape {step + 1} / {STEPS.length} · {STEPS[step].title}
          </>
        }
      >
        {STEPS[step].text}
      </SayBox>
      <StepNav step={step} last={STEPS.length - 1} onStep={setStep} />
    </InteractiveCard>
  );
}
