/*
 * Chapitre B4 — les jeux du deck S9, sous forme de données.
 *
 * Tous les widgets du chapitre calculent leurs résultats à partir de ce
 * fichier : aucune solution n'est recopiée à la main dans une figure.
 * Conventions : joueur 1 en lignes, joueur 2 en colonnes, chaque case vaut
 * [payoff du joueur 1, payoff du joueur 2].
 */

export type Pay = readonly [number, number];
export type Matrix = readonly (readonly Pay[])[];

/* ------------------------------------------------------------------ */
/* Dilemme du prisonnier (slides 3 à 6)                                */
/* ------------------------------------------------------------------ */

/** 0 = Se taire (Mum), 1 = Confesser (Confess) */
export const PD_ACTIONS = ["Se taire", "Confesser"] as const;

/** prisonnier 2 égoïste (slide 5, matrice du haut) = information complète (slide 3) */
export const PD_SELFISH: Matrix = [
  [
    [-1, -1],
    [-9, 0],
  ],
  [
    [0, -9],
    [-6, -6],
  ],
];

/** coût moral de la confession pour l'altruiste, en mois de prison (slide 4) */
export const MORAL_COST = 4;

/** prisonnier 2 altruiste (slide 4) : −4 à chaque fois qu'il confesse */
export const PD_ALTRUIST: Matrix = PD_SELFISH.map((row) =>
  row.map(([a, b], c): Pay => [a, c === 1 ? b - MORAL_COST : b]),
);

/** croyance du prisonnier 1 (slide 4) */
export const P_SELFISH = 0.8;

/* ------------------------------------------------------------------ */
/* Bataille des sexes (slides 8 à 14)                                  */
/* ------------------------------------------------------------------ */

/** Homme : 0 = Viande, 1 = Poisson */
export const MAN = ["Viande", "Poisson"] as const;
/** Femme : 0 = Rouge, 1 = Blanc */
export const WOMAN = ["Rouge", "Blanc"] as const;

/** Femme de type T1 (slides 8 et 10) */
export const BOS_T1: Matrix = [
  [
    [2, 1],
    [0, 0],
  ],
  [
    [0, 0],
    [1, 2],
  ],
];

/** Femme de type T2 (slides 9 et 10) */
export const BOS_T2: Matrix = [
  [
    [2, 0],
    [0, 2],
  ],
  [
    [0, 1],
    [1, 0],
  ],
];

/** règle d'action de la Femme : [action si T1, action si T2] */
export type Rule = readonly [number, number];

/** les quatre règles du slide 18, dans le même ordre */
export const RULES: readonly Rule[] = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

/** meilleure réponse de chaque type de Femme à une action de l'Homme */
export function bestRule(man: number): Rule {
  const best = (m: Matrix) => (m[man][0][1] >= m[man][1][1] ? 0 : 1);
  return [best(BOS_T1), best(BOS_T2)];
}

/** payoff attendu de l'Homme : p × (case si T1) + (1 − p) × (case si T2) */
export function manExpected(man: number, rule: Rule, p: number): number {
  return p * BOS_T1[man][rule[0]][0] + (1 - p) * BOS_T2[man][rule[1]][0];
}

/** payoff attendu de la Femme « comme si » elle ignorait encore son type (slide 19) */
export function womanExpected(man: number, rule: Rule, p: number): number {
  return p * BOS_T1[man][rule[0]][1] + (1 - p) * BOS_T2[man][rule[1]][1];
}

/* ------------------------------------------------------------------ */
/* Compagnie aérienne (slides 23 à 33)                                 */
/* ------------------------------------------------------------------ */

export type Seat = "P" | "E";
export type Traveler = "B" | "T";
export type Choice = Seat | "rien";

/** coût de production par passager (slide 23) */
export const COST: Record<Seat, number> = { P: 150, E: 100 };

/** disposition à payer (slide 23) : B = Affaires, T = Touriste */
export const DAP: Record<Traveler, Record<Seat, number>> = {
  B: { P: 700, E: 400 },
  T: { P: 220, E: 200 },
};

/** menu : prix du siège Premium (y) et du siège Économie (x) ; null = pas en vente */
export interface Menu {
  y: number | null;
  x: number | null;
}

/** surplus d'un voyageur avec un siège : disposition à payer − prix */
export function surplus(t: Traveler, seat: Seat, menu: Menu): number | null {
  const price = seat === "P" ? menu.y : menu.x;
  return price === null ? null : DAP[t][seat] - price;
}

/**
 * Choix d'un voyageur : le plus grand surplus. En cas d'égalité il prend le
 * billet prévu pour lui (B → P, T → E) plutôt que l'autre, et il achète
 * plutôt que de partir : c'est le « just under » du slide 25.
 */
export function travelerChoice(t: Traveler, menu: Menu): { choice: Choice; surplus: number } {
  const order: Seat[] = t === "B" ? ["P", "E"] : ["E", "P"];
  let choice: Choice = "rien";
  let best = 0;
  for (const seat of [...order].reverse()) {
    const s = surplus(t, seat, menu);
    if (s !== null && s >= best) {
      choice = seat;
      best = s;
    }
  }
  return { choice, surplus: best };
}

/** marge de la compagnie sur un client qui fait ce choix */
export function margin(choice: Choice, menu: Menu): number {
  if (choice === "P") return (menu.y ?? 0) - COST.P;
  if (choice === "E") return (menu.x ?? 0) - COST.E;
  return 0;
}

/** profit moyen par client potentiel, avec une part λ de voyageurs Affaires */
export function averageProfit(menu: Menu, lambda: number): number {
  return (
    lambda * margin(travelerChoice("B", menu).choice, menu) +
    (1 - lambda) * margin(travelerChoice("T", menu).choice, menu)
  );
}

/** le menu de screening optimal (slide 29) */
export const SCREEN: Menu = { y: 500, x: 200 };

/** les menus à un seul billet (slide 31) */
export const POOLING: ReadonlyArray<{ id: string; label: string; menu: Menu; who: string }> = [
  { id: "P_all", label: "P_all", menu: { y: 220, x: null }, who: "tous" },
  { id: "P_B", label: "P_B", menu: { y: 700, x: null }, who: "Affaires seulement" },
  { id: "E_all", label: "E_all", menu: { y: null, x: 200 }, who: "tous" },
  { id: "E_B", label: "E_B", menu: { y: null, x: 400 }, who: "Affaires seulement" },
];

/** profit de la discrimination parfaite (slide 25) : 550 λ + 100 (1 − λ) */
export function perfectProfit(lambda: number): number {
  return lambda * (DAP.B.P - COST.P) + (1 - lambda) * (DAP.T.E - COST.E);
}
