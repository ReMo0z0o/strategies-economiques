/*
 * NatureDraw — § 2 : la Nature tire le type du prisonnier 2 (slide 4 :
 * 0,8 égoïste / 0,2 altruiste). Le sac contient 10 jetons, 8 et 2. À droite et
 * à gauche, ce que chaque joueur voit : le joueur 2 voit le jeton, le joueur 1
 * ne voit que le sac. Le compteur montre la fréquence sur beaucoup de tirages.
 */
import { useState } from "react";
import { cn } from "@/lib/utils";
import { InteractiveCard } from "@/components/course/Interactive";
import { fmt } from "@/chapters/shared/plot";
import { P_SELFISH } from "../games";
import { WButton } from "../widgets-ui";

const BAG = 10;
const SELFISH_TOKENS = Math.round(P_SELFISH * BAG);
const isSelfish = (token: number) => token < SELFISH_TOKENS;

export function NatureDraw() {
  const [token, setToken] = useState<number | null>(null);
  const [count, setCount] = useState({ ego: 0, alt: 0 });

  const draw = (times: number) => {
    let ego = 0;
    let last = 0;
    for (let i = 0; i < times; i++) {
      last = Math.floor(Math.random() * BAG);
      if (isSelfish(last)) ego += 1;
    }
    setToken(last);
    setCount((c) => ({ ego: c.ego + ego, alt: c.alt + times - ego }));
  };
  const reset = () => {
    setToken(null);
    setCount({ ego: 0, alt: 0 });
  };

  const n = count.ego + count.alt;
  const share = n > 0 ? count.ego / n : 0;

  return (
    <InteractiveCard
      title="La Nature tire le type du prisonnier 2"
      subtitle="Un sac de 10 jetons : 8 « égoïste », 2 « altruiste ». C'est la croyance 0,8 / 0,2 du slide 4."
      footer={
        <>
          le jeton change à chaque tirage pour le prisonnier 2, mais la carte du prisonnier 1 ne change{" "}
          <strong>jamais</strong> : il ne connaît que la composition du sac. Tire 100 fois : la part d'égoïstes se
          rapproche de 80 %.
        </>
      }
    >
      <div className="rounded-xl border border-emerald-300 bg-emerald-50/60 px-3 py-3">
        <div className="mb-2 text-center text-[13.5px] font-bold text-emerald-900">🎲 Le sac de la Nature</div>
        <div className="flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: BAG }, (_, i) => (
            <span
              key={i}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full border-2 text-[14px] font-extrabold transition-all duration-300",
                isSelfish(i) ? "border-slate-500 bg-slate-100 text-slate-800" : "border-pink-400 bg-pink-100 text-pink-900",
                token === i && "scale-125 shadow-[0_0_0_4px_rgba(245,158,11,0.55)]",
              )}
              aria-label={isSelfish(i) ? "jeton égoïste" : "jeton altruiste"}
            >
              {isSelfish(i) ? "É" : "A"}
            </span>
          ))}
        </div>
        <p className="mt-2 text-center text-[12.5px] text-muted-foreground">É = égoïste · A = altruiste</p>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border-2 border-sky-300 bg-sky-50/60 px-3 py-3 text-center" aria-live="polite">
          <div className="text-[13.5px] font-bold text-sky-800">Ce que voit le prisonnier 2 (informé)</div>
          <div className="mt-1.5 text-[16px] font-extrabold">
            {token === null ? "Tire un jeton…" : isSelfish(token) ? "Je suis ÉGOÏSTE" : "Je suis ALTRUISTE"}
          </div>
          <div className="mt-1 text-[13px] text-muted-foreground">Il connaît son propre type.</div>
        </div>
        <div className="rounded-xl border-2 border-rose-300 bg-rose-50/60 px-3 py-3 text-center">
          <div className="text-[13.5px] font-bold text-rose-800">Ce que voit le prisonnier 1 (non informé)</div>
          <div className="mt-1.5 text-[16px] font-extrabold">Égoïste : 80 % · Altruiste : 20 %</div>
          <div className="mt-1 text-[13px] text-muted-foreground">Il ne voit que le sac, jamais le jeton.</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1 flex items-baseline justify-between text-[13px]">
          <span className="font-semibold">
            Part d'égoïstes sur {n} tirage{n > 1 ? "s" : ""}
          </span>
          <span className="font-bold tabular-nums">{n > 0 ? `${fmt(share * 100, 0)} %` : "—"}</span>
        </div>
        <div className="relative h-5 overflow-hidden rounded-full border bg-background">
          <div
            className="h-full rounded-full bg-slate-400 transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: `${share * 100}%` }}
          />
          <div
            className="absolute inset-y-0 border-l-2 border-dashed border-foreground/70"
            style={{ left: `${P_SELFISH * 100}%` }}
            aria-hidden
          />
        </div>
        <div className="mt-1 text-right text-[12.5px] text-muted-foreground">trait pointillé : la croyance, 80 %</div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <WButton onClick={() => draw(1)} primary>
          Tirer un jeton
        </WButton>
        <WButton onClick={() => draw(100)}>Tirer 100 fois</WButton>
        <WButton onClick={reset}>Recommencer</WButton>
      </div>
    </InteractiveCard>
  );
}
