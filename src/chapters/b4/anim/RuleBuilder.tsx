/*
 * RuleBuilder — § 4, slides 18 et 19 : composer une stratégie de la Femme =
 * remplir deux enveloppes (« si je suis T1… », « si je suis T2… ») AVANT que la
 * Nature tire son type. L'étudiant découvre ainsi les 4 stratégies.
 *
 * RuleCounter — compter les stratégies : la règle du produit de B2.1 appliquée
 * aux types (n actions pour chacun des k types).
 */
import { useState } from "react";
import { cn } from "@/lib/utils";
import { InteractiveCard, SliderControl } from "@/components/course/Interactive";
import { RULES, WOMAN, type Rule } from "../games";
import { ResetButton, SayBox, WButton } from "../widgets-ui";
import { M } from "../ui";

const ruleKey = (r: Rule) => `${r[0]}${r[1]}`;
const TYPES = ["T1", "T2"] as const;

export function RuleBuilder() {
  const [pick, setPick] = useState<Array<number | null>>([null, null]);
  const [found, setFound] = useState<ReadonlySet<string>>(new Set());
  const [opened, setOpened] = useState<number | null>(null);

  const choose = (type: number, action: number) => {
    const next = pick.map((v, k) => (k === type ? action : v));
    setPick(next);
    setOpened(null);
    if (next[0] !== null && next[1] !== null) setFound((f) => new Set(f).add(`${next[0]}${next[1]}`));
  };
  const reset = () => {
    setPick([null, null]);
    setFound(new Set());
    setOpened(null);
  };
  const complete = pick[0] !== null && pick[1] !== null;

  return (
    <InteractiveCard
      title="Compose une stratégie de la Femme"
      subtitle="Elle écrit ses consignes avant de savoir qui elle est : une enveloppe par type. Trouve les 4 stratégies possibles."
      footer={
        <>
          remplir une seule enveloppe ne suffit jamais. « Rouge » n'est pas une stratégie de la Femme ; « Rouge si T1, Blanc
          si T2 » en est une. Même « Rouge si T1, Rouge si T2 » s'écrit en entier.
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {TYPES.map((t, k) => (
          <div
            key={t}
            className={cn(
              "rounded-xl border-2 px-3 py-3 text-center transition-all duration-300",
              opened === k ? "border-emerald-500 bg-emerald-50" : "border-sky-300 bg-sky-50/50",
              opened !== null && opened !== k && "opacity-40",
            )}
          >
            <div className="text-[14px] font-bold">✉️ Si je suis {t}, j'apporte…</div>
            <div className="mt-2 flex justify-center gap-2">
              {WOMAN.map((a, i) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={pick[k] === i}
                  onClick={() => choose(k, i)}
                  className={cn(
                    "rounded-lg border-2 px-4 py-1.5 text-[14px] font-semibold transition-colors",
                    pick[k] === i ? "border-sky-600 bg-sky-600 text-white" : "bg-background hover:border-sky-400",
                  )}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <SayBox>
        {complete ? (
          <>
            <p>
              Ta stratégie :{" "}
              <span className="font-bold text-sky-700">
                « {WOMAN[pick[0]!]} si T1, {WOMAN[pick[1]!]} si T2 »
              </span>
              . C'est une <strong>règle d'action</strong> complète.
            </p>
            {opened !== null ? (
              <p className="mt-1">
                La Nature a tiré {TYPES[opened]} : la Femme ouvre l'enveloppe {TYPES[opened]} et apporte du{" "}
                <strong>{WOMAN[pick[opened]!]}</strong>. L'<em>action</em> jouée est {WOMAN[pick[opened]!]} ; la{" "}
                <em>stratégie</em>, ce sont les deux enveloppes.
              </p>
            ) : null}
          </>
        ) : pick[0] !== null || pick[1] !== null ? (
          <p>
            Il manque une enveloppe : que ferait-elle si elle était <strong>{pick[0] === null ? "T1" : "T2"}</strong> ? Tant
            que les deux ne sont pas remplies, ce n'est pas une stratégie.
          </p>
        ) : (
          <p>Choisis un vin dans chaque enveloppe.</p>
        )}
      </SayBox>

      <div className="mt-3 text-[13.5px] font-semibold">Stratégies trouvées : {found.size} / 4</div>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {RULES.map((r) => {
          const ok = found.has(ruleKey(r));
          return (
            <div
              key={ruleKey(r)}
              className={cn(
                "rounded-lg border px-2 py-1.5 text-center text-[13px] leading-snug transition-colors",
                ok ? "border-emerald-400 bg-emerald-50 font-semibold" : "border-dashed text-muted-foreground",
              )}
            >
              {ok ? (
                <>
                  {WOMAN[r[0]]} si T1,
                  <br />
                  {WOMAN[r[1]]} si T2
                </>
              ) : (
                <>
                  ?<br />?
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <WButton onClick={() => setOpened(Math.random() < 0.5 ? 0 : 1)} disabled={!complete} primary>
          La Nature tire le type
        </WButton>
        <ResetButton onClick={reset} />
      </div>
    </InteractiveCard>
  );
}

export function RuleCounter() {
  const [k, setK] = useState(2);
  const [n, setN] = useState(2);
  const total = n ** k;
  return (
    <InteractiveCard
      title="Compter les stratégies d'un joueur"
      subtitle="Une enveloppe par type ; dans chaque enveloppe, un choix parmi les actions."
      controls={
        <>
          <SliderControl label="Nombre de types" value={k} onChange={setK} min={1} max={4} />
          <SliderControl label="Nombre d'actions" value={n} onChange={setN} min={2} max={4} />
        </>
      }
      footer={
        <>
          on <strong>multiplie</strong> les possibilités enveloppe par enveloppe. Avec un seul type (comme l'Homme), le
          nombre de stratégies redevient le nombre d'actions : on retrouve B1.
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Array.from({ length: k }, (_, t) => (
          <div key={t} className="flex items-center gap-2">
            {t > 0 ? <span className="text-xl font-bold text-muted-foreground">×</span> : null}
            <div className="rounded-xl border-2 border-sky-300 bg-sky-50/60 px-2.5 py-2 text-center">
              <div className="text-[12.5px] font-bold">✉️ type {t + 1}</div>
              <div className="mt-1 flex justify-center gap-1">
                {Array.from({ length: n }, (_, a) => (
                  <span
                    key={a}
                    className="flex h-6 w-6 items-center justify-center rounded-md border bg-background text-[12.5px] font-semibold"
                  >
                    {String.fromCharCode(65 + a)}
                  </span>
                ))}
              </div>
              <div className="mt-1 text-[13px] font-extrabold tabular-nums">{n} choix</div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-[16px]">
        {k > 1 ? (
          <>
            <M tex={`${Array.from({ length: k }, () => n).join(" \\times ")} = ${n}^{${k}} = `} />{" "}
          </>
        ) : null}
        <strong className="tabular-nums">
          {total} stratégie{total > 1 ? "s" : ""}
        </strong>
      </p>
    </InteractiveCard>
  );
}
