/*
 * Chapitre B4 — briques communes aux animations : matrice à payoffs
 * surlignables, pastilles, boîte d'explication et navigation pas à pas.
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { fmt } from "@/chapters/shared/plot";
import type { Matrix } from "./games";

/* ------------------------------------------------------------------ */
/* Pastilles et boutons                                                */
/* ------------------------------------------------------------------ */

export function Pill({ tone, children }: { tone: "ok" | "ko" | "info" | "wait"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12.5px] font-bold",
        tone === "ok" && "bg-emerald-100 text-emerald-900",
        tone === "ko" && "bg-rose-100 text-rose-900",
        tone === "info" && "bg-indigo-100 text-indigo-900",
        tone === "wait" && "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

export function WButton({
  onClick,
  disabled,
  primary = false,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
  /** nom lu par les lecteurs d'écran, si le texte visible est un symbole */
  label?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors disabled:opacity-40",
        primary ? "bg-primary text-primary-foreground" : "border hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Une même figure en deux tailles : large sur ordinateur, compacte sur
 * téléphone. Une figure large réduite à 320 px rendrait ses textes illisibles.
 */
export function TwoSizes({ wide, compact }: { wide: ReactNode; compact: ReactNode }) {
  return (
    <>
      <div className="hidden sm:block">{wide}</div>
      <div className="sm:hidden">{compact}</div>
    </>
  );
}

/** « Recommencer » : en toutes lettres sur grand écran, ↺ sur téléphone (les boutons tiennent sur une ligne). */
export function ResetButton({ onClick }: { onClick: () => void }) {
  return (
    <WButton onClick={onClick} label="Recommencer">
      <span aria-hidden className="sm:hidden">
        ↺
      </span>
      <span className="hidden sm:inline">Recommencer</span>
    </WButton>
  );
}

/** Boîte d'explication sous une figure (lue par les lecteurs d'écran à chaque étape). */
export function SayBox({ kicker, children }: { kicker?: ReactNode; children: ReactNode }) {
  return (
    <div
      className="mt-3 rounded-xl border bg-muted/30 px-3 py-2.5 text-[14px] leading-relaxed sm:px-4"
      aria-live="polite"
    >
      {kicker ? <div className="mb-1 text-[12.5px] font-semibold text-muted-foreground">{kicker}</div> : null}
      {children}
    </div>
  );
}

/** Navigation « étape précédente / suivante / recommencer ». */
export function StepNav({ step, last, onStep }: { step: number; last: number; onStep: (n: number) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <WButton onClick={() => onStep(Math.max(0, step - 1))} disabled={step === 0}>
        ◀ Retour
      </WButton>
      <WButton onClick={() => onStep(Math.min(last, step + 1))} disabled={step === last} primary>
        Étape suivante ▶
      </WButton>
      <ResetButton onClick={() => onStep(0)} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Matrice                                                             */
/* ------------------------------------------------------------------ */

export type CellTone = "look" | "win" | "lose";

export interface CellMark {
  tone: CellTone;
  /** joueur dont le payoff compte à cette étape (l'autre est atténué) */
  who?: 1 | 2;
}

export interface BayesMatrixProps {
  rowPlayer: string;
  colPlayer: string;
  rows: readonly string[];
  cols: readonly string[];
  pay: Matrix;
  /** ex. « Si la Femme est T1 » */
  title?: ReactNode;
  /** ex. la probabilité « 50 % » */
  badge?: ReactNode;
  /** cases à regarder, clé « ligne,colonne » */
  marks?: Record<string, CellMark>;
  /** remplacer les payoffs du joueur-colonne par « ? » */
  hideCol?: boolean;
  /** atténuer toute la matrice (elle ne sert pas à cette étape) */
  dim?: boolean;
  /** atténuer les cases sans marque quand il y a des marques */
  spotlight?: boolean;
}

/** Matrice de jeu compacte dont on peut mettre des payoffs en lumière. */
export function BayesMatrix({
  rowPlayer,
  colPlayer,
  rows,
  cols,
  pay,
  title,
  badge,
  marks = {},
  hideCol = false,
  dim = false,
  spotlight = true,
}: BayesMatrixProps) {
  const hasMarks = Object.keys(marks).length > 0;
  return (
    <figure className={cn("min-w-0 transition-opacity duration-300", dim && "opacity-35")}>
      {title || badge ? (
        <figcaption className="mb-1.5 flex flex-wrap items-center justify-center gap-2 text-[13.5px] font-semibold">
          {title}
          {badge ? (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[12.5px] font-bold text-emerald-900">
              {badge}
            </span>
          ) : null}
        </figcaption>
      ) : null}
      <table className="mx-auto border-collapse text-[14px]">
        <thead>
          <tr>
            <th className="p-1 text-left align-bottom text-[12px] font-bold leading-tight text-rose-700">
              {rowPlayer} ↓
            </th>
            <th colSpan={cols.length} className="p-1 text-center text-[12px] font-bold text-sky-700">
              {colPlayer} →
            </th>
          </tr>
          <tr>
            <th className="p-1" />
            {cols.map((c) => (
              <th key={c} className="px-1 py-1 text-center font-semibold text-sky-700">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((rl, r) => (
            <tr key={rl}>
              <th className="px-1.5 py-1 text-right font-semibold text-rose-700">{rl}</th>
              {cols.map((_, c) => {
                const mark = marks[`${r},${c}`];
                const off = spotlight && hasMarks && !mark;
                return (
                  <td key={c} className="p-0.5">
                    <div
                      className={cn(
                        "min-w-[4.4rem] whitespace-nowrap rounded-lg border-2 px-2 py-1.5 text-center tabular-nums transition-all duration-300",
                        !mark && "border-border bg-background",
                        mark?.tone === "look" && "border-amber-400 bg-amber-50",
                        mark?.tone === "win" && "border-emerald-500 bg-emerald-50 shadow-[0_0_0_3px_rgba(16,185,129,0.18)]",
                        mark?.tone === "lose" && "border-rose-300 bg-rose-50/60",
                        off && "opacity-40",
                      )}
                    >
                      <span
                        className={cn(
                          "font-semibold text-rose-700 transition-opacity",
                          mark?.who === 2 && "opacity-40",
                          mark?.who === 1 && "text-[16px] font-extrabold",
                        )}
                      >
                        {fmt(pay[r][c][0])}
                      </span>
                      <span className="text-muted-foreground"> ; </span>
                      <span
                        className={cn(
                          "font-semibold text-sky-700 transition-opacity",
                          mark?.who === 1 && "opacity-40",
                          mark?.who === 2 && "text-[16px] font-extrabold",
                        )}
                      >
                        {hideCol ? "?" : fmt(pay[r][c][1])}
                      </span>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
