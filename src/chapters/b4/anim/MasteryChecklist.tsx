/* MasteryChecklist — § 9 : cases à cocher pour faire le point avant l'examen. */
import { useState, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function MasteryChecklist({ items }: { items: ReactNode[] }) {
  const [done, setDone] = useState<ReadonlySet<number>>(new Set());
  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });

  return (
    <div className="my-6">
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-700">
        <CheckCircle2 className="h-4 w-4" aria-hidden />
        Progression : {done.size} / {items.length}
        {done.size === items.length ? " 🎉" : ""}
      </div>
      <div className="grid gap-2">
        {items.map((it, i) => (
          <label
            key={i}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-[15px] leading-relaxed transition-colors",
              done.has(i) ? "border-emerald-300 bg-emerald-50" : "bg-card hover:border-emerald-300",
            )}
          >
            <input
              type="checkbox"
              checked={done.has(i)}
              onChange={() => toggle(i)}
              className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
            />
            <span>{it}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
