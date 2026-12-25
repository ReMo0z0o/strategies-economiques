import { useSyncExternalStore } from "react";

/** Largeur d'écran sous laquelle les graphiques passent en version téléphone. */
const QUERY = "(max-width: 560px)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Vrai sur téléphone. Un graphique large réduit à 320 px rendrait ses textes
 * illisibles : il choisit alors un repère plus étroit (≈ 320 unités de large),
 * où les textes gardent leur vraie taille.
 */
export function useCompact(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
