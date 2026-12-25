/*
 * MenuBuilder — § 8, slides 26 à 30 : construis le menu (y, x) de la compagnie.
 *  - plan (x, y) avec les quatre contraintes et la zone où les deux types se
 *    séparent (IR Touriste : x ≤ 200 ; IR Affaires : y ≤ 700 ; IC : écart
 *    y − x compris entre 20 et 300) ;
 *  - chaque voyageur choisit le billet qui lui laisse le plus grand surplus ;
 *  - profit moyen par client potentiel, avec une part λ d'Affaires.
 * Les scénarios refont la recherche du slide 29, puis testent y = 700.
 */
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { InteractiveCard, SliderControl } from "@/components/course/Interactive";
import { C, Frame, Label, PlotSvg, fmt, makePlot, pct, polyPath, type Plot } from "@/chapters/shared/plot";
import { DAP, SCREEN, averageProfit, margin, surplus, travelerChoice, type Choice, type Menu, type Traveler } from "../games";
import { Pill, SayBox, TwoSizes } from "../widgets-ui";

const COL_B = "#7c3aed";
const COL_T = "#c2410c";
const WIDE = makePlot({ x: [0, 450], y: [0, 800], w: 520, h: 360, pL: 50, pR: 14, pT: 26, pB: 44 });
const COMPACT = makePlot({ x: [0, 450], y: [0, 800], w: 320, h: 330, pL: 36, pR: 10, pT: 26, pB: 44 });

/** écarts de prix acceptés : ce que chaque type paierait en plus pour passer en Premium */
const GAP_T = DAP.T.P - DAP.T.E;
const GAP_B = DAP.B.P - DAP.B.E;

const SCENARIOS: Array<{ id: string; label: string; y: number; x: number; text: ReactNode }> = [
  {
    id: "reve",
    label: "① Prix du rêve",
    y: 700,
    x: 200,
    text: (
      <>
        Les prix de la discrimination parfaite, proposés à tout le monde. Le voyageur Affaires compare 0 (Premium) et 200
        (Économie) : il prend l'Économie, comme le Touriste.
      </>
    ),
  },
  {
    id: "prudent",
    label: "② Menu prudent",
    y: 300,
    x: 100,
    text: <>On est dans la zone verte : les deux types se séparent. Mais les prix sont bas, le profit aussi.</>,
  },
  {
    id: "xmax",
    label: "③ x au maximum",
    y: 400,
    x: 200,
    text: <>On monte x jusqu'à 200, le plus que le Touriste accepte. Au-delà, il ne prend plus l'avion.</>,
  },
  {
    id: "optimum",
    label: "④ Écart au maximum",
    y: SCREEN.y!,
    x: SCREEN.x!,
    text: (
      <>
        On monte y jusqu'à un écart de 300, le plus que le voyageur Affaires accepte de payer en plus pour le Premium.
        C'est le coin de la zone verte : l'optimum du slide 29.
      </>
    ),
  },
  {
    id: "trop",
    label: "⑤ 10 € de trop",
    y: 510,
    x: 200,
    text: <>L'écart est de 310 : le voyageur Affaires préfère maintenant l'Économie. Tout s'effondre pour 10 €.</>,
  },
  {
    id: "y700",
    label: "⑥ y = 700 quand même",
    y: 700,
    x: 400,
    text: (
      <>
        Pour garder y = 700, l'écart de 300 impose x = 400. Mais à 400 €, le Touriste ne part plus : on ne vend qu'aux
        voyageurs Affaires.
      </>
    ),
  },
];

const NAMES: Record<Traveler, string> = { B: "Voyageur Affaires", T: "Voyageur Touriste" };
const CHOICES: Record<Choice, string> = { P: "Premium", E: "Économie", rien: "n'achète pas" };

function TravelerCard({ t, menu }: { t: Traveler; menu: Menu }) {
  const { choice } = travelerChoice(t, menu);
  const color = t === "B" ? COL_B : COL_T;
  return (
    <div className="rounded-xl border-2 px-3 py-2.5" style={{ borderColor: color }}>
      <div className="text-[14px] font-bold" style={{ color }}>
        {NAMES[t]}
      </div>
      <div className="mt-1 space-y-1 text-[13.5px] tabular-nums">
        {(["P", "E"] as const).map((s) => (
          <div
            key={s}
            className={cn(
              "flex justify-between rounded-md px-2 py-0.5",
              choice === s ? "bg-emerald-100 font-bold text-emerald-950" : "text-muted-foreground",
            )}
          >
            <span>{CHOICES[s]}</span>
            <span>
              {DAP[t][s]} − {s === "P" ? menu.y : menu.x} = {fmt(surplus(t, s, menu)!)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 text-[13.5px]">
        → <strong>{choice === "rien" ? "il n'achète pas" : `il prend ${CHOICES[choice]}`}</strong>
      </div>
    </div>
  );
}

type Spot = { dx: number; dy: number; anchor: "start" | "middle" | "end" };
type Tag = Spot & { text: string; x: number; y: number; color: string };

/** rectangle occupé par une étiquette [gauche, haut, droite, bas], largeur estimée */
function tagBox(p: Plot, t: Omit<Tag, "color">, size: number): [number, number, number, number] {
  const w = t.text.length * size * 0.6;
  const px = p.X(t.x) + t.dx;
  const py = p.Y(t.y) + t.dy;
  const left = t.anchor === "start" ? px : t.anchor === "end" ? px - w : px - w / 2;
  return [left, py - size * 0.85, left + w, py + size * 0.3];
}

/** place de l'étiquette « ton menu » : à côté du point, sans toucher une autre étiquette */
function freeSpot(p: Plot, x: number, y: number, taken: Array<[number, number, number, number]>): Spot {
  const right: Spot = { dx: 12, dy: y > 720 ? 18 : -10, anchor: "start" };
  const left: Spot = { ...right, dx: -12, anchor: "end" };
  const first = x > 300 ? left : right;
  const second = x > 300 ? right : left;
  const other = y > 720 ? -10 : 20;
  const spots: Spot[] = [
    ...[first, second].flatMap((s) => [s, { ...s, dy: other }, { ...s, dy: 4 }]),
    { dx: 0, dy: 26, anchor: "middle" },
    { dx: 0, dy: -14, anchor: "middle" },
  ];
  const free = (s: Spot) => {
    const [l, t, r, b] = tagBox(p, { ...s, text: "ton menu", x, y }, 13);
    if (l < p.pL + 2 || r > p.w - 2 || t < 2 || b > p.h - p.pB) return false;
    return taken.every(([l2, t2, r2, b2]) => l > r2 + 3 || r < l2 - 3 || t > b2 + 1 || b < t2 - 1);
  };
  return spots.find(free) ?? first;
}

export function MenuBuilder() {
  const [y, setY] = useState(700);
  const [x, setX] = useState(200);
  const [lambda, setLambda] = useState(0.25);
  const menu: Menu = { y, x };
  const b = travelerChoice("B", menu).choice;
  const t = travelerChoice("T", menu).choice;
  const separated = b === "P" && t === "E";
  const profit = averageProfit(menu, lambda);
  const bestScreen = averageProfit(SCREEN, lambda);
  const scenario = SCENARIOS.find((s) => s.y === y && s.x === x);

  const constraints: Array<{ ok: boolean; label: string }> = [
    { ok: x <= DAP.T.E, label: "IR Touriste : x ≤ 200" },
    { ok: y <= DAP.B.P, label: "IR Affaires : y ≤ 700" },
    { ok: y - x >= GAP_T, label: "IC Touriste : écart ≥ 20" },
    { ok: y - x <= GAP_B, label: "IC Affaires : écart ≤ 300" },
  ];

  const auto: ReactNode = separated ? (
    <>Les quatre contraintes sont respectées : le Touriste prend l'Économie, le voyageur Affaires le Premium.</>
  ) : (
    <>
      Les deux types ne se séparent pas : {NAMES.B} → {CHOICES[b]}, {NAMES.T} → {CHOICES[t]}. Regarde quelle contrainte est
      en rouge.
    </>
  );
  const draw = (plot: Plot, compact: boolean) => {
    const line = (x1: number, y1: number, x2: number, y2: number, color: string, dashed = false) => (
      <line
        x1={plot.X(x1)}
        y1={plot.Y(y1)}
        x2={plot.X(x2)}
        y2={plot.Y(y2)}
        stroke={color}
        strokeWidth={2}
        strokeDasharray={dashed ? "7 5" : undefined}
      />
    );
    // étiquettes fixes des contraintes et de la zone verte
    const labels: Tag[] = [
      { text: compact ? "x ≤ 200" : "Touriste : x ≤ 200", x: 200, y: 60, dx: 6, dy: -6, anchor: "start", color: COL_T },
      { text: compact ? "y ≤ 700" : "Affaires : y ≤ 700", x: 6, y: 700, dx: 6, dy: -6, anchor: "start", color: COL_B },
      {
        text: compact ? "écart ≤ 300" : "Affaires : écart ≤ 300",
        x: compact ? 322 : 285,
        y: compact ? 600 : 585,
        dx: 8,
        dy: compact ? 18 : 12,
        anchor: "start",
        color: COL_B,
      },
      {
        text: compact ? "écart ≥ 20" : "Touriste : écart ≥ 20",
        x: compact ? 322 : 285,
        y: compact ? 340 : 305,
        dx: 8,
        dy: compact ? 18 : 14,
        anchor: "start",
        color: COL_T,
      },
      { text: "types séparés", x: 100, y: 210, dx: 0, dy: 4, anchor: "middle", color: "#047857" },
    ];
    // titre de l'axe vertical, en haut à gauche : à éviter aussi
    const axisTitle: [number, number, number, number] = [plot.pL, 0, plot.pL + 150, plot.pT - 3];
    const mine = freeSpot(plot, x, y, [axisTitle, ...labels.map((l) => tagBox(plot, l, 12.5))]);
    return (
      <PlotSvg p={plot} label="Plan des prix : x en abscisse, y en ordonnée. La zone verte respecte les quatre contraintes ; son coin supérieur droit est (200, 500)." maxW={620}>
        <path
          d={polyPath(plot, [
            [0, GAP_T],
            [0, GAP_B],
            [DAP.T.E, DAP.T.E + GAP_B],
            [DAP.T.E, DAP.T.E + GAP_T],
          ])}
          fill={C.green}
          opacity={0.18}
        />
        <Frame p={plot} xticks={[0, 100, 200, 300, 400]} yticks={[0, 200, 400, 500, 700]} xlabel="x : prix Économie (€)" ylabel="y : prix Premium (€)" />
        {line(DAP.T.E, 0, DAP.T.E, 800, COL_T)}
        {line(0, DAP.B.P, 450, DAP.B.P, COL_B)}
        {line(0, GAP_B, 450, 450 + GAP_B, COL_B, true)}
        {line(0, GAP_T, 450, 450 + GAP_T, COL_T, true)}
        {labels.map((l) => (
          <Label key={l.text} p={plot} x={l.x} y={l.y} color={l.color} anchor={l.anchor} dx={l.dx} dy={l.dy} size={12.5}>
            {l.text}
          </Label>
        ))}
        <circle cx={plot.X(SCREEN.x!)} cy={plot.Y(SCREEN.y!)} r={9} fill="none" stroke={C.gold} strokeWidth={2.4} />
        <circle cx={plot.X(x)} cy={plot.Y(Math.min(y, 800))} r={6} fill={C.ink} stroke="#fff" strokeWidth={2} />
        <Label p={plot} x={x} y={y} anchor={mine.anchor} dx={mine.dx} dy={mine.dy} size={13} weight={800}>
          ton menu
        </Label>
      </PlotSvg>
    );
  };

  return (
    <InteractiveCard
      title="Construis ton menu de billets (slides 26 à 30)"
      subtitle="Fais varier les deux prix, ou suis les six scénarios dans l'ordre : ils refont la recherche du slide 29."
      controls={
        <>
          <SliderControl label="y : prix du Premium" value={y} onChange={setY} min={150} max={780} step={10} format={(v) => `${v} €`} />
          <SliderControl label="x : prix de l'Économie" value={x} onChange={setX} min={50} max={430} step={10} format={(v) => `${v} €`} />
          <SliderControl label="λ : part de voyageurs Affaires" value={lambda} onChange={setLambda} min={0} max={1} step={0.05} format={(v) => pct(v)} />
        </>
      }
      footer={
        <>
          la zone verte contient tous les menus qui séparent les deux types. Dans cette zone, monter x ou y augmente
          toujours le profit : le meilleur menu est donc le coin en haut à droite, (y, x) = (500, 200), quel que soit λ.
        </>
      }
    >
      <div className="mb-3 flex flex-wrap gap-1.5">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={scenario?.id === s.id}
            onClick={() => {
              setY(s.y);
              setX(s.x);
            }}
            className={cn(
              "rounded-full border px-3 py-1 text-[13px] font-semibold transition-colors",
              scenario?.id === s.id ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <TwoSizes wide={draw(WIDE, false)} compact={draw(COMPACT, true)} />
      <p className="mt-1 text-center text-[12.5px] font-semibold sm:hidden">
        <span style={{ color: COL_B }}>violet : voyageur Affaires</span> ·{" "}
        <span style={{ color: COL_T }}>orange : Touriste</span>
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <TravelerCard t="B" menu={menu} />
        <TravelerCard t="T" menu={menu} />
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {constraints.map((c) => (
          <Pill key={c.label} tone={c.ok ? "ok" : "ko"}>
            {c.ok ? "✓" : "✗"} {c.label}
          </Pill>
        ))}
      </div>

      <SayBox
        kicker={
          <span className="flex flex-wrap items-center gap-2">
            Menu (y, x) = ({y}, {x}) · écart {y - x} €
            <Pill tone={separated ? "ok" : "ko"}>{separated ? "types séparés ✓" : "types non séparés ✗"}</Pill>
          </span>
        }
      >
        <p>{scenario ? scenario.text : auto}</p>
        <p className="mt-1.5">
          Profit moyen : {fmt(lambda)} × {fmt(margin(b, menu))} + {fmt(1 - lambda)} × {fmt(margin(t, menu))} ={" "}
          <strong>{fmt(profit)} €</strong> par client potentiel.{" "}
          <span className="text-muted-foreground">
            (Meilleur menu séparateur, pour ce λ : {fmt(bestScreen)} €.)
          </span>
        </p>
      </SayBox>
    </InteractiveCard>
  );
}
