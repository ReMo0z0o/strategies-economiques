/*
 * Formule dans le texte, version « typographie soignée » du <M> commun :
 *  - une formule courte ne se coupe jamais en fin de ligne ;
 *  - une longue peut passer à la ligne (téléphone), mais seulement après un
 *    signe de relation (=, ≈, <, ⇔…), jamais au milieu d'une somme ou d'une
 *    parenthèse.
 * Utilisé par les chapitres A1 à B4.
 */

import { useMemo } from "react";
import { M as InlineMath } from "@/components/course/Math";

/** Largeur (en em) jusqu'à laquelle une formule reste d'un seul tenant : ≈ 220 px. */
const MAX_UNBROKEN = 11;
/** Largeur jusqu'à laquelle un morceau entre deux relations reste entier : ≈ 280 px. */
const MAX_PIECE = 14;

const RELATION =
  /^(?:[=<>]|\\(?:geq?|leq?|lt|gt|approx|iff|Rightarrow|Longrightarrow|Leftrightarrow|Longleftrightarrow|sim|succ|prec|in|neq?|to|equiv)(?![a-zA-Z]))/;
const OPERATOR = /^(?:[+-]|\\(?:times|cdot|div|pm|mp|cup|cap|setminus)(?![a-zA-Z]))/;
const COMMAND = /^\\(?:[a-zA-Z]+|.)/;

/** Fin du groupe { … } qui s'ouvre en position i (ou du signe isolé). */
function groupEnd(tex: string, i: number): number {
  if (tex[i] !== "{") return i + (COMMAND.exec(tex.slice(i))?.[0].length ?? 1);
  let depth = 0;
  for (let j = i; j < tex.length; j++) {
    if (tex[j] === "\\") j++;
    else if (tex[j] === "{") depth++;
    else if (tex[j] === "}" && --depth === 0) return j + 1;
  }
  return tex.length;
}

/** Largeur approchée d'une formule, en em (chasses moyennes de KaTeX). */
export function estimateWidth(tex: string): number {
  let w = 0;
  for (let i = 0; i < tex.length; ) {
    const rest = tex.slice(i);
    const command = COMMAND.exec(rest)?.[0];
    if (/^\\[dt]?frac/.test(rest)) {
      const a = i + command!.length;
      const b = groupEnd(tex, a);
      const c = groupEnd(tex, b);
      const scale = command === "\\dfrac" ? 1 : 0.72;
      w += scale * Math.max(estimateWidth(tex.slice(a, b)), estimateWidth(tex.slice(b, c))) + 0.24;
      i = c;
      continue;
    }
    if (rest[0] === "_" || rest[0] === "^") {
      // indice et exposant superposés : seul le plus large compte
      const end = groupEnd(tex, i + 1);
      let s = estimateWidth(tex.slice(i + 1, end));
      let next = end;
      if (tex[end] === "_" || tex[end] === "^") {
        next = groupEnd(tex, end + 1);
        s = Math.max(s, estimateWidth(tex.slice(end + 1, next)));
      }
      w += 0.72 * s + 0.05;
      i = next;
      continue;
    }
    if (/^\\(?:text|mathrm|mathbf|textbf|operatorname)\s*\{/.test(rest)) {
      const a = i + command!.length;
      const b = groupEnd(tex, a);
      for (const c of tex.slice(a + 1, b - 1)) w += /[A-ZÉ]/.test(c) ? 0.72 : /[ ,.:;'’]/.test(c) ? 0.28 : 0.49;
      i = b;
      continue;
    }
    const relation = RELATION.exec(rest)?.[0];
    const operator = OPERATOR.exec(rest)?.[0];
    if (relation) w += /iff|Long/.test(relation) ? 2.4 : /arrow/.test(relation) ? 1.56 : 1.33;
    else if (operator) w += operator === "\\cdot" ? 0.72 : 1.2;
    else if (command) {
      const space: Record<string, number> = { "\\,": 0.17, "\\:": 0.22, "\\;": 0.28, "\\!": -0.17, "\\ ": 0.25, "\\quad": 1, "\\qquad": 2, "\\nobreak": 0 };
      const word: Record<string, number> = { "\\ln": 0.95, "\\max": 1.9, "\\min": 1.8, "\\log": 1.4, "\\dots": 1.17, "\\ldots": 1.17, "\\cdots": 1.17, "\\big": 0.08, "\\Big": 0.2, "\\left": 0.05, "\\right": 0.05, "\\%": 0.83, "\\{": 0.5, "\\}": 0.5, "\\ast": 0.5 };
      w += space[command] ?? word[command] ?? (/^\\[A-Z]/.test(command) ? 0.72 : 0.57);
    } else if (/[0-9]/.test(rest[0])) w += 0.5;
    else if (/[()[\]]/.test(rest[0])) w += 0.39;
    else if (/[,.;:|'!]/.test(rest[0])) w += 0.28 + (rest[0] === "," && tex[i - 1] !== "{" ? 0.17 : 0);
    else if (/[A-ZΠ]/.test(rest[0])) w += 0.76;
    else if (/[a-zé*/]/.test(rest[0])) w += 0.52;
    i += (relation ?? operator ?? command ?? rest[0]).length;
  }
  return w;
}

/** Largeur sous laquelle un dernier morceau (« 0 », « 4,275 ») garde avec lui celui qui le précède. */
const MIN_TAIL = 3;

/** Découpe une formule après chaque relation ; les morceaux assez courts deviennent insécables. */
function piecesOf(tex: string): string[] {
  const pieces = [{ plain: "", tied: "" }];
  let depth = 0;
  let paren = 0; // dans une parenthèse : ni découpe, ni passage à la ligne
  for (let i = 0; i < tex.length; ) {
    const rest = tex.slice(i);
    const last = pieces[pieces.length - 1];
    const relation = depth === 0 && paren === 0 ? RELATION.exec(rest) : null;
    const operator = depth === 0 && !relation ? OPERATOR.exec(rest) : null;
    const token = relation?.[0] ?? operator?.[0] ?? COMMAND.exec(rest)?.[0] ?? rest[0];
    if (token === "{") depth++;
    if (token === "}") depth--;
    if (depth === 0 && /^(?:[([]|\\\{)$/.test(token)) paren++;
    if (depth === 0 && /^(?:[)\]]|\\\})$/.test(token)) paren = Math.max(0, paren - 1);
    last.plain += operator && paren > 0 ? `${token}\\nobreak ` : token;
    last.tied += operator ? `${token}\\nobreak ` : token;
    if (relation) pieces.push({ plain: "", tied: "" });
    i += token.length;
  }
  return pieces.map((p) => (estimateWidth(p.plain) <= MAX_PIECE ? p.tied : p.plain));
}

/**
 * [début, dernier morceau] d'une longue formule. Le dernier morceau est rendu à
 * part, d'un seul tenant, pour rester collé à la virgule ou au point qui suit.
 */
function splitLong(tex: string): [string, string] {
  const pieces = piecesOf(tex);
  const from = (k: number) => pieces.slice(k).join("");
  let k = pieces.length - 1;
  while (k > 1 && estimateWidth(from(k)) < MIN_TAIL && estimateWidth(from(k - 1)) <= MAX_UNBROKEN) k--;
  const tail = from(k);
  const inseparable = /\\(?:left|begin|displaystyle|color)(?![a-zA-Z])/.test(tex);
  if (inseparable || pieces.length < 2 || !tail.trim() || estimateWidth(tail) > MAX_PIECE) return ["", pieces.join("")];
  return [`${pieces.slice(0, k).join("")}\\;`, tail];
}

/**
 * Gluon invisible (« word joiner ») : sans lui, le navigateur peut renvoyer à la
 * ligne la virgule ou la parenthèse collée à une formule.
 */
const GLUE = "\u2060";

export function M({ tex, className }: { tex: string; className?: string }) {
  const [head, tail] = useMemo(() => (estimateWidth(tex) <= MAX_UNBROKEN ? ["", tex] : splitLong(tex)), [tex]);
  // d'un seul tenant : formule courte, ou dernier morceau d'une formule longue
  const whole = head !== "" || estimateWidth(tail) <= MAX_UNBROKEN;
  return (
    <>
      {head ? (
        <span className={estimateWidth(head) <= MAX_UNBROKEN ? "whitespace-nowrap" : undefined}>
          {GLUE}
          <InlineMath tex={head} className={className} />
        </span>
      ) : null}
      <span className={whole ? "whitespace-nowrap" : undefined}>
        {head ? null : GLUE}
        <InlineMath tex={tail} className={className} />
        {GLUE}
      </span>
    </>
  );
}
