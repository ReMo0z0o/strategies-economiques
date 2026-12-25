/*
 * ScreeningTree — § 8, slide 33 : forme étendue (partielle) du jeu de la
 * compagnie aérienne, lue et résolue en partant de la fin. Les payoffs sont
 * recalculés à partir des coûts et des dispositions à payer du slide 23.
 */
import { useState, type ReactNode } from "react";
import { InteractiveCard, SliderControl } from "@/components/course/Interactive";
import { GameTreeSvg, leaf, node, type GTGame } from "@/chapters/shared/gametree";
import { fmt, pct } from "@/chapters/shared/plot";
import { withSub } from "@/chapters/shared/sub";
import { POOLING, SCREEN, averageProfit, margin, surplus, travelerChoice, type Menu, type Seat, type Traveler } from "../games";
import { SayBox, StepNav } from "../widgets-ui";
import { M } from "../ui";

const PB = POOLING.find((m) => m.id === "P_B")!.menu;

function build(compact: boolean): GTGame {
  const buy = (t: Traveler, seat: Seat, menu: Menu, id: string) => leaf(id, [margin(seat, menu), surplus(t, seat, menu)!]);
  const world = (t: Traveler) =>
    node(
      `C${t}`,
      0,
      [
        [
          compact ? "500/200" : "Menu 500/200",
          node(`V${t}S`, 1, [
            ["P", buy(t, "P", SCREEN, `${t}SP`)],
            ["E", buy(t, "E", SCREEN, `${t}SE`)],
          ]),
        ],
        [
          compact ? "P_B" : "P_B 700",
          node(`V${t}B`, 1, [
            ["P", buy(t, "P", PB, `${t}BP`)],
            ["Rien", leaf(`${t}BN`, [0, 0])],
          ]),
        ],
      ],
      { info: "C" },
    );
  return {
    players: [
      { name: "Compagnie", color: "#be123c" },
      { name: compact ? "Voy." : "Voyageur", color: "#0369a1" },
      { name: "Nature", color: "#047857" },
    ],
    root: node("N", 2, [
      [compact ? "Aff. λ" : "Affaires (λ)", world("B")],
      [compact ? "Tour. 1−λ" : "Touriste (1 − λ)", world("T")],
    ]),
  };
}
const WIDE = build(false);
const COMPACT = build(true);

/** choix du voyageur à chacun de ses quatre nœuds (0 = branche de gauche) */
const TRAVELER: Record<string, number> = {
  VBS: travelerChoice("B", SCREEN).choice === "P" ? 0 : 1,
  VBB: travelerChoice("B", PB).choice === "P" ? 0 : 1,
  VTS: travelerChoice("T", SCREEN).choice === "P" ? 0 : 1,
  VTB: travelerChoice("T", PB).choice === "P" ? 0 : 1,
};

const TITLES = ["Lire l'arbre", "On part de la fin : le voyageur", "On remonte : la compagnie"];

export function ScreeningTree() {
  const [step, setStep] = useState(0);
  const [lambda, setLambda] = useState(0.2);
  const scr = averageProfit(SCREEN, lambda);
  const pb = averageProfit(PB, lambda);
  const pick = scr >= pb ? 0 : 1;
  const chosen = step === 0 ? {} : step === 1 ? TRAVELER : { ...TRAVELER, CB: pick, CT: pick };
  const props = {
    chosen,
    dimOthers: step > 0,
    infoLabels: { C: "Compagnie" },
    infoLabelPos: "middle" as const,
    ringLeaves: step === 1 ? ["VBS", "VBB", "VTS", "VTB"] : step === 2 ? ["CB", "CT"] : [],
    ariaLabel:
      "Forme étendue partielle du jeu de screening : la Nature tire Affaires ou Touriste, la compagnie propose le menu 500/200 ou le menu P_B à 700 sans connaître le type, le voyageur choisit.",
  };
  const l = fmt(lambda).replace(",", "{,}");
  const m = fmt(1 - lambda).replace(",", "{,}");
  const v = (n: number) => fmt(n, 1).replace(",", "{,}");

  const texts: ReactNode[] = [
    <div key={0}>
      <p>
        En haut, la Nature tire le type. Ensuite la compagnie propose un menu : ses deux nœuds sont reliés par un pointillé,
        elle <strong>ne connaît pas le type</strong>. Enfin le voyageur choisit : il voit le menu et il connaît son type,
        aucun pointillé pour lui.
      </p>
      <p className="mt-1.5">
        Les payoffs : pour la compagnie, <strong>prix − coût</strong> ; pour le voyageur, <strong>son surplus</strong>.
        Exemple tout à gauche : 500 − 150 = 350 et 700 − 500 = 200.
      </p>
    </div>,
    <div key={1}>
      <p>À chacun de ses nœuds, le voyageur prend le plus grand payoff bleu :</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        <li>
          Affaires, menu 500/200 : 200 avec P, 200 avec E. Égalité : il prend P (il suffit de vendre P à 499 €).
        </li>
        <li>Affaires, P<sub>B</sub> : 0 avec P, 0 sans billet. Égalité : il achète (prix juste sous 700).</li>
        <li>Touriste, menu 500/200 : −280 avec P, 0 avec E. Il prend E.</li>
        <li>Touriste, P<sub>B</sub> : −480 avec P, 0 sans billet. Il ne part pas.</li>
      </ul>
    </div>,
    <div key={2}>
      <p>
        La compagnie ignore le type : elle fait la moyenne des deux mondes, avec les poids λ et 1 − λ. Ici λ = {pct(lambda)} :
      </p>
      <div className="mt-1.5 grid gap-1 overflow-x-auto text-center">
        <span>
          Menu 500/200 : <M tex={`${l} \\times 350 + ${m} \\times 100 = ${v(scr)}`} />
        </span>
        <span>
          P<sub>B</sub> : <M tex={`${l} \\times 550 + ${m} \\times 0 = ${v(pb)}`} />
        </span>
      </div>
      <p className="mt-1.5">
        Elle choisit <strong>{pick === 0 ? "le menu 500/200 (screening)" : withSub("P_B, le Premium seul à 700")}</strong>. Fais
        varier λ : le choix change à 1/3.
      </p>
    </div>,
  ];

  return (
    <InteractiveCard
      title="L'arbre du slide 33, résolu en partant de la fin"
      subtitle={
        <>
          Payoffs : <span className="font-semibold text-rose-700">compagnie</span> au-dessus,{" "}
          <span className="font-semibold text-sky-700">voyageur</span> en dessous. P = Premium, E = Économie.
        </>
      }
      controls={
        step === 2 ? (
          <SliderControl label="λ : part de voyageurs Affaires" value={lambda} onChange={setLambda} min={0} max={1} step={0.05} format={(q) => pct(q)} />
        ) : undefined
      }
      footer={
        <>
          c'est la backward induction de B2.1, avec une seule nouveauté : la compagnie ne sait pas dans quel monde elle est,
          donc elle compare des <strong>moyennes</strong>. On retrouve 100 + 250 λ et 550 λ.
        </>
      }
    >
      <div className="hidden sm:block">
        <GameTreeSvg game={WIDE} layout={{ leafGap: 74, levelGap: 84 }} maxW={700} {...props} />
      </div>
      <div className="sm:hidden">
        <GameTreeSvg game={COMPACT} layout={{ leafGap: 43, levelGap: 78 }} maxW={460} {...props} />
      </div>
      <SayBox
        kicker={
          <>
            Étape {step + 1} / {TITLES.length} · {TITLES[step]}
          </>
        }
      >
        {texts[step]}
      </SayBox>
      <StepNav step={step} last={TITLES.length - 1} onStep={setStep} />
    </InteractiveCard>
  );
}
