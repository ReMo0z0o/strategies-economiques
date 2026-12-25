/*
 * Chapitre B4 — petits composants de mise en page partagés par les
 * différentes parties du chapitre (jeux bayésiens, deck S9).
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Callout } from "@/components/course/Callout";
import { MB } from "@/components/course/Math";

export { M } from "../shared/inline-math";

/* ------------------------------------------------------------------ */
/* Texte                                                               */
/* ------------------------------------------------------------------ */

/** Sous-titre interne à une section. */
export function H4({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 mt-8 text-lg font-bold tracking-tight">{children}</h3>;
}

/** Paragraphe d'ouverture d'une section. */
export function Lead({ children }: { children: ReactNode }) {
  return <p className="text-[17px] leading-relaxed text-muted-foreground">{children}</p>;
}

/** Liste à puces (la prose du cours ne stylise pas les listes nues). */
export function Ul({ children }: { children: ReactNode }) {
  return <ul className="my-3 list-disc space-y-1.5 pl-6 marker:text-muted-foreground">{children}</ul>;
}

/** Surlignage des phrases-clés. */
export function Hl({ children }: { children: ReactNode }) {
  return <mark className="rounded bg-amber-100 px-1 py-0.5 text-inherit">{children}</mark>;
}

/** Pastille de renvoi au slide (repère pour réviser avec le deck). */
export function Slide({ n }: { n: string }) {
  return (
    <span className="ml-1 inline-flex items-center whitespace-nowrap rounded-md border px-1.5 py-0.5 align-middle text-[11.5px] font-semibold text-muted-foreground">
      {/[-à,]| et /.test(n) ? "slides" : "slide"} {n}
    </span>
  );
}

/** Pastille « hors slides » : utile pour comprendre, mais absent du deck. */
export function HorsSlides() {
  return (
    <span className="ml-1 inline-flex items-center whitespace-nowrap rounded-md border border-dashed border-amber-400 bg-amber-50 px-1.5 py-0.5 align-middle text-[11.5px] font-semibold text-amber-900">
      hors slides
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Joueurs : mêmes couleurs que PayoffMatrix                           */
/* ------------------------------------------------------------------ */

/*
 * <span> et non <strong> : la prose du cours (.course-prose strong) impose la
 * couleur du texte et effacerait celle du joueur.
 */

/** Le joueur 1, non informé (prisonnier 1, Homme, compagnie) : rose. */
export function J1({ children }: { children: ReactNode }) {
  return <span className="font-bold text-rose-700">{children}</span>;
}

/** Le joueur 2, informé (prisonnier 2, Femme, voyageur) : bleu. */
export function J2({ children }: { children: ReactNode }) {
  return <span className="font-bold text-sky-700">{children}</span>;
}

/** La Nature : vert. */
export function JN({ children }: { children: ReactNode }) {
  return <span className="font-bold text-emerald-700">{children}</span>;
}

/** Un profil de stratégies mis en évidence, centré. */
export function Profile({ children }: { children: ReactNode }) {
  return <p className="my-2 text-center text-[1.08rem] font-semibold leading-relaxed">{children}</p>;
}

/* ------------------------------------------------------------------ */
/* Raisonnements                                                       */
/* ------------------------------------------------------------------ */

/** Raisonnement pas à pas, numéroté. */
export function Steps({ items, labels }: { items: ReactNode[]; labels?: string[] }) {
  return (
    <div className="my-4 space-y-3">
      {items.map((it, i) => (
        <div key={i} className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">
            {labels?.[i] ?? i + 1}
          </span>
          <div className="min-w-0 text-[15px] leading-relaxed">{it}</div>
        </div>
      ))}
    </div>
  );
}

/** Calcul ligne par ligne : à gauche la formule, à droite ce qu'on a fait. */
export function Derivation({ rows }: { rows: Array<{ tex: string; why: ReactNode }> }) {
  return (
    <div className="my-4 divide-y overflow-hidden rounded-xl border bg-card">
      {rows.map((r, i) => (
        <div key={i} className="grid items-center gap-x-5 px-4 py-2 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="min-w-0 overflow-x-auto [&_.katex-display]:my-1">
            <MB tex={r.tex} className="my-1" />
          </div>
          <div className="pb-1 text-[13.5px] leading-snug text-muted-foreground sm:pb-0">{r.why}</div>
        </div>
      ))}
    </div>
  );
}

/** Encadré de fin de section : l'essentiel à retenir. */
export function Must({ n, children }: { n: number; children: ReactNode }) {
  return (
    <Callout variant="retiens" title={<>⭐ À maîtriser absolument (§ {n})</>}>
      {children}
    </Callout>
  );
}

/* ------------------------------------------------------------------ */
/* Tableaux et cartes                                                  */
/* ------------------------------------------------------------------ */

/** Deux matrices côte à côte (une par type) ; empilées sur téléphone. */
export function MatrixPair({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-center gap-x-6">{children}</div>;
}

interface TblData {
  head: ReactNode[];
  rows: ReactNode[][];
}

function TblGrid({
  head,
  rows,
  firstLeft = true,
  left = false,
  minW,
}: TblData & { firstLeft?: boolean; left?: boolean; minW?: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className={cn("w-full border-collapse text-[13.5px] sm:text-[14.5px]", minW)}>
        <thead>
          <tr className="bg-muted/60">
            {head.map((h, i) => (
              <th
                key={i}
                className={cn(
                  "px-2 py-2.5 text-[13px] font-bold leading-snug text-muted-foreground sm:px-3",
                  left || (firstLeft && i === 0) ? "text-left" : "text-center",
                )}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t">
              {r.map((c, j) => (
                <td
                  key={j}
                  className={cn(
                    "px-2 py-2.5 align-middle leading-snug sm:px-3",
                    left || (firstLeft && j === 0) ? "text-left" : "text-center",
                  )}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Le même tableau en fiches : une fiche par ligne, une ligne « en-tête : contenu » par colonne. */
function TblCards({ head, rows }: TblData) {
  return (
    <div className="divide-y rounded-xl border">
      {rows.map((r, i) => (
        <div key={i} className="px-3 py-3 text-[14.5px] leading-snug">
          <div className="font-bold">{r[0]}</div>
          {r.slice(1).map((c, j) => (
            <div key={j} className="mt-1.5 grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-2">
              <span className="text-[13px] text-muted-foreground">{head[j + 1]}</span>
              <span>{c}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Tableau simple. Avec `phone`, les tableaux trop larges ont une version téléphone sans colonne cachée. */
export function Tbl({
  head,
  rows,
  caption,
  firstLeft = true,
  left = false,
  minW,
  phone,
}: TblData & {
  caption?: ReactNode;
  firstLeft?: boolean;
  /** aligner toutes les colonnes à gauche (tableaux de texte) */
  left?: boolean;
  /** largeur minimale (sinon le tableau s'adapte au contenu) */
  minW?: string;
  /** sur téléphone : une fiche par ligne, ou les mêmes données dans moins de colonnes */
  phone?: "cards" | ((rows: ReactNode[][]) => TblData);
}) {
  return (
    <figure className="my-5">
      {phone ? (
        // data-no-speech : la lecture à voix haute lit déjà le grand tableau
        <div className="sm:hidden" data-no-speech="true">
          {phone === "cards" ? <TblCards head={head} rows={rows} /> : <TblGrid {...phone(rows)} left={left} />}
        </div>
      ) : null}
      <div className={phone ? "hidden sm:block" : undefined}>
        <TblGrid head={head} rows={rows} firstLeft={firstLeft} left={left} minW={minW} />
      </div>
      {caption ? <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption> : null}
    </figure>
  );
}

/** Deuxième ligne, plus petite, dans une case de tableau. */
export function Sub({ children }: { children: ReactNode }) {
  return <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground">{children}</span>;
}

/** Grille de petites cartes (vocabulaire, comparaisons…). */
export function CardGrid({
  items,
  cols = 2,
}: {
  items: Array<{ tag?: ReactNode; title: ReactNode; body: ReactNode; extra?: ReactNode }>;
  cols?: 2 | 3;
}) {
  return (
    <div className={cn("my-5 grid gap-3", cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {items.map((it, i) => (
        <div key={i} className="rounded-xl border bg-card p-4 shadow-sm">
          {it.tag ? <div className="mb-1 text-[12px] font-bold text-amber-700">{it.tag}</div> : null}
          <div className="text-[15px] font-bold leading-snug">{it.title}</div>
          <div className="mt-1 text-sm leading-relaxed text-muted-foreground">{it.body}</div>
          {it.extra ? (
            <div className="mt-2 border-t pt-2 text-[13.5px] leading-relaxed text-muted-foreground">{it.extra}</div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
