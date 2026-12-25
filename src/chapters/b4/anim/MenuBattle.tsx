/*
 * MenuBattle — § 8, slides 31 et 32 : profit moyen de chaque menu selon la part
 * λ de voyageurs Affaires. Deux finalistes en couleur (screening 100 + 250 λ et
 * P_B 550 λ, qui se croisent en λ = 1/3), les trois menus toujours battus en
 * gris, et la discrimination parfaite (100 + 450 λ) en pointillé comme repère.
 */
import { useState } from "react";
import { cn } from "@/lib/utils";
import { InteractiveCard, SliderControl } from "@/components/course/Interactive";
import { C, Dot, Frame, Label, PlotSvg, fmt, makePlot, pct, type Plot } from "@/chapters/shared/plot";
import { withSub } from "@/chapters/shared/sub";
import { POOLING, SCREEN, averageProfit, perfectProfit } from "../games";
import { SayBox, TwoSizes } from "../widgets-ui";

const COL_SCREEN = "#4f46e5";
const COL_PB = "#b45309";
const GREY = "#a1a1aa";
const THRESHOLD = 1 / 3;
const WIDE = makePlot({ x: [0, 1], y: [0, 580], w: 520, h: 330, pL: 46, pR: 16, pT: 24, pB: 44 });
const COMPACT = makePlot({ x: [0, 1], y: [0, 580], w: 320, h: 310, pL: 34, pR: 10, pT: 24, pB: 44 });

const ROWS = [
  { id: "screen", name: "Screening", price: "P à 500, E à 200", formula: "100 + 250 λ", color: COL_SCREEN, f: (l: number) => averageProfit(SCREEN, l) },
  ...["P_B", "E_all", "P_all", "E_B"].map((id) => {
    const m = POOLING.find((k) => k.id === id)!;
    const formula = { P_B: "550 λ", E_all: "100", P_all: "70", E_B: "300 λ" }[id]!;
    const price = m.menu.y !== null ? `P à ${m.menu.y}` : `E à ${m.menu.x}`;
    return { id, name: m.label, price, formula, color: id === "P_B" ? COL_PB : GREY, f: (l: number) => averageProfit(m.menu, l) };
  }),
];

export function MenuBattle() {
  const [lambda, setLambda] = useState(0.2);
  const values = ROWS.map((r) => r.f(lambda));
  const max = Math.max(...values);
  const best = values.findIndex((v) => Math.abs(v - max) < 1e-9);
  const perf = perfectProfit(lambda);
  const at = (id: string) => values[ROWS.findIndex((r) => r.id === id)];

  const draw = (plot: Plot, compact: boolean) => (
    <PlotSvg p={plot} label="Profit moyen de chaque menu en fonction de λ. Le screening est le meilleur jusqu'à λ = 1/3, le menu P_B ensuite." maxW={620}>
      <rect x={plot.X(0)} y={plot.pT} width={plot.X(THRESHOLD) - plot.X(0)} height={plot.h - plot.pB - plot.pT} fill={COL_SCREEN} opacity={0.07} />
      <rect x={plot.X(THRESHOLD)} y={plot.pT} width={plot.X(1) - plot.X(THRESHOLD)} height={plot.h - plot.pB - plot.pT} fill={COL_PB} opacity={0.07} />
      <Frame p={plot} xticks={[0, 1 / 3, 0.5, 0.75, 1]} xfmt={(t) => (Math.abs(t - 1 / 3) < 1e-6 ? "1/3" : fmt(t))} yticks={[0, 100, 200, 300, 400, 500]} xlabel="λ" ylabel="profit moyen (€ par client potentiel)" />
      <line x1={plot.X(0)} y1={plot.Y(perfectProfit(0))} x2={plot.X(1)} y2={plot.Y(perfectProfit(1))} stroke={C.ink} strokeWidth={1.5} strokeDasharray="6 4" />
      {[...ROWS].reverse().map((r) => (
        <line
          key={r.id}
          x1={plot.X(0)}
          y1={plot.Y(r.f(0))}
          x2={plot.X(1)}
          y2={plot.Y(r.f(1))}
          stroke={r.color}
          strokeWidth={r.color === GREY ? 1.8 : 2.8}
          strokeLinecap="round"
        />
      ))}
      <line x1={plot.X(lambda)} y1={plot.pT} x2={plot.X(lambda)} y2={plot.h - plot.pB} stroke={C.soft} strokeWidth={1.2} />
      <Dot p={plot} x={lambda} y={at("screen")} fill={COL_SCREEN} r={5.5} />
      <Dot p={plot} x={lambda} y={at("P_B")} fill={COL_PB} r={5.5} />
      <Label p={plot} x={compact ? 0.62 : 0.47} y={perfectProfit(compact ? 0.62 : 0.47)} anchor="end" dx={-6} dy={-6} size={12.5}>
        discrimination parfaite
      </Label>
      <Label p={plot} x={compact ? 0.58 : 0.72} y={550 * (compact ? 0.58 : 0.72)} color={COL_PB} dx={8} dy={16} size={13} weight={800}>
        {withSub("P_B", true)}
      </Label>
      <Label p={plot} x={0.99} y={347} color={COL_SCREEN} anchor="end" dx={0} dy={-12} size={13} weight={800}>
        screening
      </Label>
      <Label p={plot} x={0.86} y={258} color={C.soft} dx={2} dy={18} size={12.5}>
        {withSub("E_B", true)}
      </Label>
      <Label p={plot} x={0.86} y={100} color={C.soft} dx={2} dy={-5} size={12.5}>
        {withSub("E_all", true)}
      </Label>
      <Label p={plot} x={0.86} y={70} color={C.soft} dx={2} dy={16} size={12.5}>
        {withSub("P_all", true)}
      </Label>
    </PlotSvg>
  );

  return (
    <InteractiveCard
      title="Quel menu choisir ? Le match des profits (slides 31 et 32)"
      subtitle="Fais glisser λ, la part de voyageurs Affaires, et regarde quelle ligne est la plus haute."
      controls={<SliderControl label="λ : part de voyageurs Affaires" value={lambda} onChange={setLambda} min={0} max={1} step={0.01} format={(v) => pct(v)} />}
      footer={
        <>
          les trois lignes grises ne sont jamais au-dessus de la ligne du screening : ces menus sont éliminés. Le vrai match se
          joue entre les deux lignes de couleur, et il bascule en λ = 1/3.
        </>
      }
    >
      <TwoSizes wide={draw(WIDE, false)} compact={draw(COMPACT, true)} />

      <div className="mt-3 overflow-x-auto rounded-xl border">
        <table className="w-full border-collapse text-[13.5px]">
          <thead>
            <tr className="bg-muted/60 text-muted-foreground">
              <th className="px-2 py-2 sm:px-3 text-left font-bold">Menu</th>
              <th className="hidden px-2 py-2 sm:px-3 text-left font-bold sm:table-cell">En vente</th>
              <th className="px-2 py-2 sm:px-3 text-right font-bold">Formule</th>
              <th className="px-2 py-2 sm:px-3 text-right font-bold">
                Profit<span className="hidden sm:inline"> pour ce λ</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r.id} className={cn("border-t", i === best && "bg-emerald-50 font-bold")}>
                <td className="whitespace-nowrap px-2 py-1.5 sm:px-3">
                  <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: r.color }} />
                  {withSub(r.name)}
                  {i === best ? " ✓" : ""}
                  <span className="block pl-[18px] text-[12px] font-normal text-muted-foreground sm:hidden">{r.price}</span>
                </td>
                <td className="hidden whitespace-nowrap px-2 py-1.5 sm:px-3 sm:table-cell">{r.price}</td>
                <td className="whitespace-nowrap px-2 py-1.5 sm:px-3 text-right tabular-nums">{r.formula}</td>
                <td className="whitespace-nowrap px-2 py-1.5 sm:px-3 text-right tabular-nums">{fmt(values[i], 1)} €</td>
              </tr>
            ))}
            <tr className="border-t text-muted-foreground">
              <td className="px-2 py-1.5 sm:px-3">Repère : discrimination parfaite</td>
              <td className="hidden whitespace-nowrap px-2 py-1.5 sm:px-3 sm:table-cell">P à 700, E à 200</td>
              <td className="whitespace-nowrap px-2 py-1.5 sm:px-3 text-right tabular-nums">100 + 450 λ</td>
              <td className="whitespace-nowrap px-2 py-1.5 sm:px-3 text-right tabular-nums">{fmt(perf, 1)} €</td>
            </tr>
          </tbody>
        </table>
      </div>

      <SayBox>
        <p>
          Avec {pct(lambda)} de voyageurs Affaires, le meilleur menu est{" "}
          <strong style={{ color: ROWS[best].color }}>{ROWS[best].id === "screen" ? "le screening" : withSub(ROWS[best].name)}</strong>.{" "}
          {lambda < THRESHOLD ? (
            <>
              Ils sont trop peu nombreux : abandonner les Touristes coûterait plus cher que le rabais accordé aux voyageurs
              Affaires.
            </>
          ) : (
            <>
              Ils sont assez nombreux : mieux vaut les faire tous payer 700 € et renoncer aux Touristes que de leur accorder
              un rabais.
            </>
          )}
        </p>
        <p className="mt-1.5 text-muted-foreground">
          Par rapport à la discrimination parfaite, le screening perd 200 λ = {fmt(perf - at("screen"), 1)} € et P<sub>B</sub> perd
          100 (1 − λ) = {fmt(perf - at("P_B"), 1)} €. On choisit la plus petite perte.
        </p>
      </SayBox>
    </InteractiveCard>
  );
}
