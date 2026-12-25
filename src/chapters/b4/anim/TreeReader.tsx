/*
 * TreeReader — § 7, slide 14 : lire la forme étendue de la bataille des sexes
 * bayésienne en cinq étapes (Nature, ensemble d'information de l'Homme,
 * ensembles d'information de la Femme, puis l'ENB dessiné sur l'arbre).
 *
 * La Nature est modélisée comme un joueur sans payoffs. Sur téléphone, un arbre
 * compact (V, P, R, B) remplace l'arbre complet pour rester lisible.
 */
import { useState, type ReactNode } from "react";
import { ChoiceChips, InteractiveCard } from "@/components/course/Interactive";
import { GameTreeSvg, leaf, node, type GTGame } from "@/chapters/shared/gametree";
import { BOS_T1, BOS_T2, MAN, WOMAN, bestRule, manExpected, type Matrix } from "../games";
import { fmt } from "@/chapters/shared/plot";
import { SayBox, StepNav } from "../widgets-ui";

const ROSE = "#be123c";
const SKY = "#0369a1";
const GREEN = "#047857";

function build(compact: boolean): GTGame {
  const lab = (s: string) => (compact ? s[0] : s);
  const world = (t: 1 | 2, m: Matrix) =>
    node(
      `H${t}`,
      0,
      MAN.map((plat, r) => [
        lab(plat),
        node(
          `F${t}${r}`,
          1,
          WOMAN.map((vin, c) => [lab(vin), leaf(`L${t}${r}${c}`, [...m[r][c]])]),
          { info: `F${t}` },
        ),
      ]),
      { info: "H" },
    );
  return {
    players: [
      { name: "Homme", color: ROSE },
      { name: "Femme", color: SKY },
      { name: "Nature", color: GREEN },
    ],
    root: node("N", 2, [
      [compact ? "T1 50 %" : "T1 (50 %)", world(1, BOS_T1)],
      [compact ? "T2 50 %" : "T2 (50 %)", world(2, BOS_T2)],
    ]),
  };
}

const WIDE = build(false);
const COMPACT = build(true);
const INFO_LABELS = { H: "Homme", F1: "Femme", F2: "Femme" };

/** ENB du slide 11 : Viande, et la meilleure réponse de chaque type à Viande */
const RULE = bestRule(0);
const ENB_CHOICES: Record<string, number> = {
  H1: 0,
  H2: 0,
  F10: RULE[0],
  F11: RULE[0],
  F20: RULE[1],
  F21: RULE[1],
};

const STEPS: Array<{ title: string; text: ReactNode }> = [
  {
    title: "Vue d'ensemble",
    text: (
      <p>
        Lis l'arbre de haut en bas : la Nature, puis l'Homme, puis la Femme. Tout en bas, les payoffs : l'Homme en rose
        au-dessus, la Femme en bleu en dessous. Les traits pointillés relient des nœuds que le joueur ne sait pas
        distinguer.
      </p>
    ),
  },
  {
    title: "La Nature joue en premier",
    text: (
      <p>
        La Nature tire le type de la Femme : T1 avec 50 %, T2 avec 50 %. Elle n'a <strong>pas de payoff</strong> : elle ne
        cherche rien, elle tire au sort. L'arbre se dédouble en deux « mondes ». Ce sont exactement les deux matrices du
        § 5, dessinées côte à côte : seuls les payoffs bleus changent.
      </p>
    ),
  },
  {
    title: "L'ensemble d'information de l'Homme",
    text: (
      <p>
        L'Homme a deux nœuds, un dans chaque monde, reliés par un pointillé : ils forment <strong>un seul</strong> ensemble
        d'information. Il ne sait pas dans quel monde il se trouve, donc il choisit la même action aux deux nœuds.{" "}
        <strong>Un ensemble d'information, 2 actions : 2 stratégies.</strong>
      </p>
    ),
  },
  {
    title: "Les ensembles d'information de la Femme",
    text: (
      <p>
        Dans chaque monde, un pointillé relie les deux nœuds de la Femme : elle ne voit pas le plat (le jeu est simultané).
        Mais <strong>aucun</strong> pointillé ne relie la gauche et la droite : elle connaît son type. Deux ensembles
        d'information, 2 actions dans chacun : <strong>2 × 2 = 4 stratégies</strong>, les quatre règles du slide 18.
      </p>
    ),
  },
  {
    title: "L'ENB, dessiné sur l'arbre",
    text: (
      <p>
        L'Homme joue Viande à ses deux nœuds. La Femme joue Rouge partout dans le monde T1, Blanc partout dans le monde T2.
        Selon le tirage, on arrive sur (2 ; 1) ou sur (0 ; 2). L'Homme obtient donc en moyenne 0,5 × 2 + 0,5 × 0 ={" "}
        {fmt(manExpected(0, RULE, 0.5))}, comme au § 5. Change le tirage pour voir le chemin.
      </p>
    ),
  },
];

const RINGS: Record<number, string[]> = {
  2: ["H1", "H2"],
  3: ["F10", "F11", "F20", "F21"],
};

export function TreeReader() {
  const [step, setStep] = useState(0);
  const [nature, setNature] = useState<"0" | "1">("0");
  const enb = step === 4;
  const props = {
    chosen: enb ? { N: Number(nature), ...ENB_CHOICES } : {},
    dimOthers: enb,
    showPath: enb,
    ringLeaves: RINGS[step] ?? [],
    boxes:
      step === 1
        ? [
            { root: "H1", label: "Monde T1", color: GREEN, pad: 1 },
            { root: "H2", label: "Monde T2", color: GREEN, pad: 1 },
          ]
        : [],
    infoLabels: INFO_LABELS,
    infoLabelPos: { H: "right", F1: "middle", F2: "middle" } as const,
    ariaLabel:
      "Forme étendue de la bataille des sexes bayésienne : la Nature tire T1 ou T2, l'Homme choisit Viande ou Poisson sans connaître le tirage, la Femme choisit Rouge ou Blanc en connaissant son type mais pas le plat.",
  };
  return (
    <InteractiveCard
      title="Lire l'arbre du slide 14, étape par étape"
      subtitle={
        <>
          Payoffs : <span className="font-semibold text-rose-700">Homme</span> au-dessus,{" "}
          <span className="font-semibold text-sky-700">Femme</span> en dessous.
          <span className="sm:hidden"> V = Viande, P = Poisson, R = Rouge, B = Blanc.</span>
        </>
      }
      footer={
        <>
          un pointillé = « je ne sais pas à quel nœud je suis ». Celui de l'Homme traverse les deux mondes (il ignore le
          type) ; ceux de la Femme restent chacun dans un seul monde (elle connaît son type, mais pas le plat).
        </>
      }
    >
      <div className="hidden sm:block">
        <GameTreeSvg game={WIDE} layout={{ leafGap: 74, levelGap: 84 }} maxW={680} {...props} />
      </div>
      <div className="sm:hidden">
        <GameTreeSvg game={COMPACT} layout={{ leafGap: 41, levelGap: 78 }} maxW={460} {...props} />
      </div>
      {enb ? (
        <div className="mt-2 flex justify-center">
          <ChoiceChips
            value={nature}
            onChange={setNature}
            options={[
              { value: "0", label: "La Nature a tiré T1" },
              { value: "1", label: "La Nature a tiré T2" },
            ]}
          />
        </div>
      ) : null}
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
