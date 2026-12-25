import type { ReactNode } from "react";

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
