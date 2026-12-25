/*
 * Chapitre A2 — petits composants de mise en page partagés par
 * les différentes parties du chapitre.
 */

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ChapterShell, Section } from "@/components/course/ChapterShell";
import { Callout } from "@/components/course/Callout";
import { M, MB, FormulaBox } from "@/components/course/Math";
import { Quiz } from "@/components/course/Quiz";
import { ExerciseBlock } from "@/components/course/StepSolution";
import { TheoryRef } from "@/components/course/TheoryRef";
import { TblCards, phoneTable, type PhoneTable, type TblData } from "@/chapters/shared/tables";
import {
  BudgetPlayground,
  CardGrid,
  CommitCase,
  EulerPlayground,
  GoodClassifier,
  MasteryChecklist,
  MiniCard,
  PollCard,
  ReplacementChart,
} from "./widgets";

/* ------------------------------------------------------------------ */
/* Petits helpers de mise en page locaux                               */
/* ------------------------------------------------------------------ */

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 mt-8 text-xl font-bold tracking-tight">{children}</h3>;
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="text-[17px] leading-relaxed text-muted-foreground">{children}</p>;
}

export function Tbl({ children, minW = 540 }: { children: ReactNode; minW?: number }) {
  return (
    <div className="my-5 overflow-x-auto rounded-xl border">
      <table
        className="w-full border-collapse text-[13.5px] max-sm:leading-snug sm:min-w-[var(--tbl-min)] sm:text-[14.5px]"
        style={{ "--tbl-min": `${minW}px` } as CSSProperties}
      >
        {children}
      </table>
    </div>
  );
}

export const TH = "border-b bg-muted/70 px-2 py-2 text-left text-[12.5px] font-bold text-muted-foreground max-sm:leading-snug sm:px-3.5 sm:py-2.5 sm:uppercase sm:tracking-wide";
export const TD = "border-b px-2 py-2 align-top sm:px-3.5 sm:py-2.5";

/** Tableau décrit par ses données, avec une autre présentation sur téléphone. */
export function DataTbl({ head, rows, phone, minW }: TblData & { phone: PhoneTable; minW?: number }) {
  const grid = (d: TblData, tight = "") => (
    <Tbl minW={minW}>
      <thead>
        <tr>
          {d.head.map((h, i) => (
            <th key={i} className={cn(TH, tight)}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {d.rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j} className={cn(TD, tight)}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </Tbl>
  );
  const small = phoneTable(phone, { head, rows });
  return (
    <>
      {/* data-no-speech : la lecture à voix haute lit déjà le grand tableau */}
      <div className="sm:hidden" data-no-speech="true">
        {small.cards ? (
          <div className="my-5">
            <TblCards {...small.data} stack={small.stack} />
          </div>
        ) : (
          grid(small.data, "max-sm:px-1.5")
        )}
      </div>
      <div className="hidden sm:block">{grid({ head, rows })}</div>
    </>
  );
}

/* ================================================================== */
/* Page du chapitre                                                    */
/* ================================================================== */
