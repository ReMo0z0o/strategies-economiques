/*
 * BeliefExplorer — § 5, hors slides : que devient l'équilibre si la croyance
 * de l'Homme n'est plus 50/50 ? p = probabilité que la Femme soit T1.
 *  - candidat Viande, règle (Rouge si T1, Blanc si T2) : E[V] = 2p, E[P] = 1 − p
 *    → meilleure réponse Viande si et seulement si p ≥ 1/3 ;
 *  - candidat Poisson, règle (Blanc si T1, Rouge si T2) : E[V] = 2(1 − p), E[P] = p
 *    → meilleure réponse Poisson si et seulement si p ≥ 2/3.
 */
import { useState } from "react";
import { ChoiceChips, InteractiveCard, SliderControl } from "@/components/course/Interactive";
import { C, Dot, Frame, Label, PlotSvg, fmt, makePlot, type Plot } from "@/chapters/shared/plot";
import { MAN, WOMAN, bestRule, manExpected } from "../games";
import { Pill, SayBox, TwoSizes } from "../widgets-ui";
import { M } from "../ui";

const COLORS = ["#4f46e5", "#b45309"] as const; // Viande, Poisson
const WIDE = makePlot({ x: [0, 1], y: [0, 2.1], w: 520, h: 300, pL: 46, pR: 18, pT: 24, pB: 44 });
const COMPACT = makePlot({ x: [0, 1], y: [0, 2.1], w: 320, h: 260, pL: 34, pR: 14, pT: 24, pB: 44 });

export function BeliefExplorer() {
  const [p, setP] = useState(0.5);
  const [cand, setCand] = useState<"0" | "1">("0");
  const man = Number(cand);
  const rule = bestRule(man);
  const e = [manExpected(0, rule, p), manExpected(1, rule, p)];
  // seuil : le p qui rend l'Homme indifférent face à cette règle (droites en p)
  const at = (m: number, q: number) => manExpected(m, rule, q);
  const slope = at(0, 1) - at(0, 0) - (at(1, 1) - at(1, 0));
  const threshold = (at(1, 0) - at(0, 0)) / slope;
  const equal = Math.abs(e[0] - e[1]) < 1e-9;
  const isEnb = equal || (e[0] > e[1] ? 0 : 1) === man;
  const thTex = man === 0 ? "\\tfrac{1}{3}" : "\\tfrac{2}{3}";

  // chaque nom est posé du côté vide de sa droite
  const names: Array<{ q: number; anchor: "start" | "end" }> =
    man === 0
      ? [
          { q: 0.72, anchor: "end" },
          { q: 0.6, anchor: "start" },
        ]
      : [
          { q: 0.28, anchor: "start" },
          { q: 0.4, anchor: "end" },
        ];
  const draw = (plot: Plot) => (
    <PlotSvg
      p={plot}
      label={`Payoff attendu de l'Homme selon p, face à la règle ${WOMAN[rule[0]]} si T1, ${WOMAN[rule[1]]} si T2. Le candidat est un ENB à partir de p = ${man === 0 ? "1/3" : "2/3"}.`}
    >
      <rect
        x={plot.X(threshold)}
        y={plot.pT}
        width={plot.X(1) - plot.X(threshold)}
        height={plot.h - plot.pB - plot.pT}
        fill={C.green}
        opacity={0.1}
      />
      <Frame p={plot} xticks={[0, 0.25, 0.5, 0.75, 1]} yticks={[0, 0.5, 1, 1.5, 2]} xlabel="p = probabilité de T1" ylabel="payoff attendu de l'Homme" />
      {[0, 1].map((m) => (
        <line
          key={m}
          x1={plot.X(0)}
          y1={plot.Y(at(m, 0))}
          x2={plot.X(1)}
          y2={plot.Y(at(m, 1))}
          stroke={COLORS[m]}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      ))}
      <line x1={plot.X(p)} y1={plot.pT} x2={plot.X(p)} y2={plot.h - plot.pB} stroke={C.ink} strokeWidth={1.4} strokeDasharray="5 4" />
      {[0, 1].map((m) => (
        <Dot key={m} p={plot} x={p} y={e[m]} fill={COLORS[m]} r={5.5} />
      ))}
      {[0, 1].map((m) => (
        <Label
          key={m}
          p={plot}
          x={names[m].q}
          y={at(m, names[m].q)}
          color={COLORS[m]}
          anchor={names[m].anchor}
          dx={names[m].anchor === "end" ? -8 : 8}
          dy={-6}
          size={13}
          weight={700}
        >
          {MAN[m]}
        </Label>
      ))}
      <text x={plot.X((1 + threshold) / 2)} y={plot.pT + 16} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#047857">
        ENB ici
      </text>
    </PlotSvg>
  );

  return (
    <InteractiveCard
      title="Et si la croyance de l'Homme changeait ? (hors slides)"
      subtitle="p = probabilité que la Femme soit T1. Le deck prend p = 0,5."
      controls={
        <>
          <ChoiceChips
            label="Candidat : l'Homme joue…"
            value={cand}
            onChange={setCand}
            options={[
              { value: "0", label: "Viande" },
              { value: "1", label: "Poisson" },
            ]}
          />
          <SliderControl label="p" value={p} onChange={setP} min={0} max={1} step={0.05} format={(v) => fmt(v)} />
        </>
      }
      footer={
        <>
          la règle de la Femme ne bouge pas quand p change (elle connaît son type). Seules les moyennes de l'Homme bougent.
          La zone verte montre où le candidat est un ENB : Viande tient dès que p ≥ 1/3, Poisson seulement si p ≥ 2/3. En
          dessous de 1/3, aucun des deux ne tient.
        </>
      }
    >
      <TwoSizes wide={draw(WIDE)} compact={draw(COMPACT)} />
      <SayBox
        kicker={
          <span className="flex flex-wrap items-center gap-2">
            Règle de la Femme : ({WOMAN[rule[0]]} si T1, {WOMAN[rule[1]]} si T2)
            <Pill tone={isEnb ? "ok" : "ko"}>{isEnb ? "ENB ✓" : "pas un ENB ✗"}</Pill>
          </span>
        }
      >
        <p>
          Viande rapporte <M tex={man === 0 ? "2p" : "2(1-p)"} /> = <strong>{fmt(e[0])}</strong> en moyenne, Poisson{" "}
          <M tex={man === 0 ? "1-p" : "p"} /> = <strong>{fmt(e[1])}</strong>.{" "}
          {equal
            ? "C'est l'égalité : l'Homme est indifférent, le candidat est encore une meilleure réponse."
            : isEnb
              ? `L'Homme garde ${MAN[man]} : le candidat tient.`
              : `L'Homme préfère ${MAN[1 - man]} : le candidat ne tient pas.`}{" "}
          Seuil : <M tex={man === 0 ? "2p \\ge 1-p \\iff p \\ge " + thTex : "p \\ge 2(1-p) \\iff p \\ge " + thTex} />.
        </p>
      </SayBox>
    </InteractiveCard>
  );
}
