/*
 * Tableaux de texte des chapitres.
 *
 * Sur téléphone, rien ne défile et aucune colonne n'est cachée : le tableau
 * perd sa largeur minimale et se resserre, ou devient une suite de fiches
 * (`phone="cards"`) quand ses cases contiennent des phrases.
 */

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TblData {
  head: ReactNode[];
  rows: ReactNode[][];
}

/**
 * Version téléphone d'un tableau : fiches (étiquette à gauche, ou au-dessus),
 * lignes et colonnes échangées (en tableau ou en fiches), ou autres colonnes.
 */
export type PhoneTable = "cards" | "stack" | "flip" | "flip-cards" | ((rows: ReactNode[][]) => TblData);

/** Lignes et colonnes échangées. */
export function flipTable({ head, rows }: TblData): TblData {
  return {
    head: [head[0], ...rows.map((r) => r[0])],
    rows: head.slice(1).map((h, j) => [h, ...rows.map((r) => r[j + 1])]),
  };
}

/** Données et présentation à utiliser sur téléphone. */
export function phoneTable(phone: PhoneTable, data: TblData): { data: TblData; cards: boolean; stack: boolean } {
  if (typeof phone === "function") return { data: phone(data.rows), cards: false, stack: false };
  const flip = phone === "flip" || phone === "flip-cards";
  return { data: flip ? flipTable(data) : data, cards: phone !== "flip", stack: phone === "stack" };
}

/** Le même tableau en fiches : une fiche par ligne, une ligne « en-tête : contenu » par colonne. */
export function TblCards({ head, rows, stack = false }: TblData & { stack?: boolean }) {
  return (
    <div className="divide-y rounded-xl border">
      {rows.map((r, i) => (
        <div key={i} className="px-3 py-3 text-[14.5px] leading-snug">
          <div className="font-bold">{r[0]}</div>
          {r.slice(1).map((c, j) =>
            stack ? (
              <div key={j} className="mt-1.5">
                <div className="text-[13px] text-muted-foreground">{head[j + 1]}</div>
                <div>{c}</div>
              </div>
            ) : (
              <div key={j} className="mt-1.5 grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-2">
                <span className="text-[13px] text-muted-foreground">{head[j + 1]}</span>
                <span className="min-w-0">{c}</span>
              </div>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

function Grid({ head, rows, minW, center }: TblData & { minW: number; center: boolean }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table
        className="w-full border-collapse text-[13.5px] max-sm:leading-snug sm:min-w-[var(--tbl-min)] sm:text-[15px]"
        style={{ "--tbl-min": `${minW}px` } as CSSProperties}
      >
        <thead>
          <tr className="bg-muted/60">
            {head.map((h, i) => (
              <th
                key={i}
                className={cn(
                  "px-2 py-2 text-[12.5px] font-bold text-muted-foreground max-sm:leading-snug sm:px-3.5 sm:py-2.5 sm:text-xs sm:uppercase sm:tracking-wide",
                  center ? "text-center" : "text-left",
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
                  className={cn("px-2 py-2 sm:px-3.5 sm:py-2.5", center ? "text-center align-middle" : "align-top")}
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

/** Tableau de texte ; `phone` donne sa version téléphone quand il ne suffit pas de le resserrer. */
export function TextTable({
  head,
  rows,
  phone,
  minW = 520,
  center = false,
}: TblData & {
  phone?: PhoneTable;
  /** largeur minimale (px) à partir de la tablette */
  minW?: number;
  center?: boolean;
}) {
  if (!phone)
    return (
      <div className="my-5">
        <Grid head={head} rows={rows} minW={minW} center={center} />
      </div>
    );
  const small = phoneTable(phone, { head, rows });
  return (
    <div className="my-5">
      {/* data-no-speech : la lecture à voix haute lit déjà le grand tableau */}
      <div className="sm:hidden" data-no-speech="true">
        {small.cards ? (
          <TblCards {...small.data} stack={small.stack} />
        ) : (
          <Grid {...small.data} minW={0} center={center} />
        )}
      </div>
      <div className="hidden sm:block">
        <Grid head={head} rows={rows} minW={minW} center={center} />
      </div>
    </div>
  );
}
