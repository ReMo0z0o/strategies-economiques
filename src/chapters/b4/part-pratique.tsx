/*
 * Chapitre B4 (jeux bayésiens) — PartPratique.
 * § 9 à maîtriser absolument (bilan, pièges, checklist) ·
 * § 10 exercices corrigés (hors slides) et QCM final.
 */

import { Link } from "@tanstack/react-router";
import { Section } from "@/components/course/ChapterShell";
import { Callout } from "@/components/course/Callout";
import { MB } from "@/components/course/Math";
import { Quiz } from "@/components/course/Quiz";
import { PayoffMatrix } from "@/components/course/PayoffMatrix";
import { ExerciseBlock } from "@/components/course/StepSolution";
import { TpRef } from "@/components/course/TpRef";
import { useCourse } from "@/components/course/CourseContext";
import { H4, HorsSlides, J1, J2, Lead, M, MatrixPair, Sub, Tbl, Ul } from "./ui";
import { MasteryChecklist } from "./anim/MasteryChecklist";

export function PartPratique() {
  const { course } = useCourse();
  return (
    <>
      {/* ============================================================ */}
      {/* § 9 — À maîtriser absolument                                  */}
      {/* ============================================================ */}
      <Section id="s9" kicker="§ 9" title="À maîtriser absolument">
        <Lead>Tout le chapitre en deux tableaux et une liste de pièges. À relire la veille de l'examen.</Lead>

        <H4>Les mots à savoir définir</H4>
        <Tbl
          left
          phone={(rows) => ({
            head: ["Notion", "En une phrase"],
            rows: rows.map((r) => [
              <>
                {r[0]}
                <Sub>{r[2]}</Sub>
              </>,
              r[1],
            ]),
          })}
          minW="min-w-[34rem]"
          head={["Notion", "En une phrase", "Où ?"]}
          rows={[
            [
              <strong key="1">Information incomplète</strong>,
              "au moins un joueur est incertain de la fonction de payoffs d'un autre joueur",
              "§ 1",
            ],
            [
              <strong key="1">Type</strong>,
              "une fonction de payoffs possible ; chaque joueur connaît son propre type",
              "§ 2",
            ],
            [
              <strong key="1">Croyance</strong>,
              "une probabilité pour chaque type possible de l'adversaire, donnée dans l'énoncé",
              "§ 2",
            ],
            [<strong key="1">Nature</strong>, "un joueur fictif, sans payoffs, qui tire les types au début du jeu", "§ 2"],
            [
              <strong key="1">Stratégie (jeu bayésien)</strong>,
              "une règle d'action : un plan d'action complet pour chacun de mes types possibles",
              "§ 4",
            ],
            [
              <strong key="1">ENB</strong>,
              "un profil dont les stratégies sont des meilleures réponses mutuelles (en payoffs attendus)",
              "§ 6",
            ],
            [
              <strong key="1">Screening</strong>,
              "le joueur le moins informé propose un menu, le joueur informé s'auto-sélectionne",
              "§ 8",
            ],
            [<strong key="1">Contrainte IC</strong>, "chaque type préfère son offre à celle de l'autre type", "§ 8"],
            [<strong key="1">Contrainte IR</strong>, "chaque type préfère son offre à ne rien acheter", "§ 8"],
          ]}
        />

        <H4>Les résultats à retrouver sans tes notes</H4>
        <Tbl
          left
          phone="cards"
          minW="min-w-[34rem]"
          head={["Jeu", "Résultat", "L'argument clé"]}
          rows={[
            [
              <strong key="1">Les prisonniers</strong>,
              <span key="2">
                (<J1>Confesser</J1>, <J2>(Confesser si égoïste, Se taire si altruiste)</J2>)
              </span>,
              "trois actions dominantes ; la croyance ne sert pas",
            ],
            [
              <strong key="1">Le dîner</strong>,
              <span key="2">
                (<J1>Viande</J1>, <J2>(Rouge si T1, Blanc si T2)</J2>)
              </span>,
              <span key="3">
                l'Homme compare <M tex="1" /> et <M tex="0{,}5" />
              </span>,
            ],
            [
              <strong key="1">L'avion</strong>,
              <span key="2">
                screening (500, 200) si <M tex="\lambda < 1/3" />, P<sub>B</sub> à 700 si <M tex="\lambda > 1/3" />
              </span>,
              <span key="3">
                <M tex="100 + 250\,\lambda" /> contre <M tex="550\,\lambda" />
              </span>,
            ],
          ]}
        />

        <Callout variant="attention" title="Les sept pièges classiques">
          <Ul>
            <li>
              Écrire <strong>une seule action</strong> pour un joueur qui a deux types. Il faut toute la règle : « Rouge si T1,
              Blanc si T2 ».
            </li>
            <li>
              Confondre <strong>incomplète</strong> (je ne connais pas tes payoffs) et <strong>imparfaite</strong> (je ne vois pas
              ton action).
            </li>
            <li>
              Faire une moyenne pour le joueur <strong>informé</strong>. Il connaît son type : il compare des payoffs certains.
            </li>
            <li>
              Changer la règle de la Femme pendant qu'on teste une déviation de l'Homme. Elle reste <strong>fixe</strong>.
            </li>
            <li>
              S'arrêter au premier équilibre trouvé. Il faut tester <strong>tous</strong> les candidats.
            </li>
            <li>
              Donner le résultat observé au lieu de la <strong>stratégie</strong>.
            </li>
            <li>
              Saturer les mauvaises contraintes. Au menu optimal, ce sont <strong>IR du Touriste</strong> et{" "}
              <strong>IC du voyageur Affaires</strong>.
            </li>
          </Ul>
        </Callout>

        <H4>Checklist de maîtrise : coche honnêtement !</H4>
        <MasteryChecklist
          items={[
            <>Je sais définir l'information incomplète, et expliquer pourquoi elle empêche de prévoir l'action de l'autre. (§ 1)</>,
            <>Je sais définir un type et une croyance, et dire qui connaît quoi après le tirage de la Nature. (§ 2)</>,
            <>Je sais écrire la matrice du prisonnier altruiste et trouver l'ENB du jeu. (§ 3)</>,
            <>Je sais écrire toutes les stratégies d'un joueur à deux types, et les compter. (§ 4)</>,
            <>Je sais résoudre la bataille des sexes bayésienne en entier, avec les deux candidats. (§ 5)</>,
            <>Je sais expliquer pourquoi (Poisson, (Blanc si T1, Rouge si T2)) n'est pas un ENB. (§ 5)</>,
            <>Je sais donner la définition de l'ENB et celle d'une meilleure réponse dans un jeu bayésien. (§ 6)</>,
            <>Je sais dessiner l'arbre du slide 14 et justifier chaque pointillé. (§ 7)</>,
            <>Je sais poser les quatre contraintes IC et IR d'un menu à deux billets. (§ 8)</>,
            <>Je sais trouver le menu optimal et dire quelles contraintes sont saturées. (§ 8)</>,
            <>Je sais retrouver le seuil λ = 1/3 et l'expliquer avec des mots. (§ 8)</>,
            <>Je sais dire qui paie le coût de l'asymétrie d'information, et qui en profite. (§ 8)</>,
          ]}
        />
      </Section>

      {/* ============================================================ */}
      {/* § 10 — Exercices corrigés et QCM final                        */}
      {/* ============================================================ */}
      <Section id="s10" kicker="§ 10" title="Exercices corrigés & QCM final">
        <Lead>
          Quatre exercices <HorsSlides />, du plus guidé au plus proche de l'examen, puis six questions rapides. Cherche d'abord
          sur papier : la solution se déplie étape par étape.
        </Lead>

        {/* ------------------------- Exercice 1 ------------------------- */}
        <ExerciseBlock
          scope="b4"
          id="ex1"
          number={1}
          title="Vocabulaire et comptage"
          difficulty={1}
          refs={[
            { chapter: "b4", section: "s2", label: "Types et croyances" },
            { chapter: "b4", section: "s4", label: "Règles d'action" },
          ]}
          statement={
            <>
              <p>
                Dans un jeu bayésien, le joueur 1 a un seul type possible et 3 actions. Le joueur 2 a 2 types possibles
                (« prudent » avec une probabilité de 0,7, « audacieux » avec 0,3) et 2 actions, Gauche et Droite.
              </p>
              <Ul>
                <li>
                  <strong>a)</strong> Qui est le joueur informé ? Que sait exactement le joueur 1 ?
                </li>
                <li>
                  <strong>b)</strong> Combien de stratégies chaque joueur a‑t‑il ?
                </li>
                <li>
                  <strong>c)</strong> « (Action A, Gauche) » peut-il être un profil de stratégies de ce jeu ?
                </li>
              </Ul>
            </>
          }
          steps={[
            {
              title: "a) Qui est informé ?",
              content: (
                <p>
                  Le <J2>joueur 2</J2> : il connaît son propre type. Le <J1>joueur 1</J1> ne connaît pas ce type. Il connaît
                  seulement les probabilités (0,7 et 0,3) et la structure du jeu : les actions possibles et la matrice de chaque
                  type.
                </p>
              ),
            },
            {
              title: "b) Compter les stratégies",
              content: (
                <p>
                  Joueur 1 : un seul type, donc ses stratégies sont ses actions. Il en a <strong>3</strong>. Joueur 2 : 2 choix
                  s'il est prudent, 2 choix s'il est audacieux, donc <M tex="2 \times 2 = 4" /> stratégies : Gauche/Gauche,
                  Gauche/Droite, Droite/Gauche, Droite/Droite (prudent/audacieux).
                </p>
              ),
            },
            {
              title: "c) Un profil valable ?",
              content: (
                <p>
                  <strong>Non.</strong> « Gauche » n'est pas une stratégie du joueur 2, c'est une action. Il faut dire ce que fait
                  chaque type, par exemple « Gauche si prudent, Droite si audacieux ». Même si les deux types jouent pareil, on
                  écrit « Gauche si prudent, Gauche si audacieux ».
                </p>
              ),
            },
          ]}
          result={
            <p>
              Le joueur informé est celui qui connaît son type (le joueur 2). Le joueur 1 a 3 stratégies, le joueur 2 en a 4. Un
              profil contient des <strong>règles complètes</strong>, jamais une action isolée pour un joueur à plusieurs types.
            </p>
          }
        />

        {/* ------------------------- Exercice 2 ------------------------- */}
        <ExerciseBlock
          scope="b4"
          id="ex2"
          number={2}
          title="La bataille des sexes, avec une autre croyance"
          difficulty={2}
          refs={[
            { chapter: "b4", section: "s5", label: "La bataille des sexes bayésienne" },
            { chapter: "b4", section: "s6", label: "La recette" },
          ]}
          statement={
            <>
              <p>
                Reprends la bataille des sexes du § 5, avec les mêmes matrices. Seule la croyance de l'Homme change :{" "}
                <strong>P(T1) = 1/4 et P(T2) = 3/4</strong>.
              </p>
              <Ul>
                <li>
                  <strong>a)</strong> Le profil (Viande, (Rouge si T1, Blanc si T2)) est-il encore un ENB ?
                </li>
                <li>
                  <strong>b)</strong> Et le profil (Poisson, (Blanc si T1, Rouge si T2)) ?
                </li>
                <li>
                  <strong>c)</strong> Que peux-tu en conclure ?
                </li>
              </Ul>
            </>
          }
          steps={[
            {
              title: "a) Le candidat Viande",
              content: (
                <>
                  <p>
                    La règle de la Femme ne change pas : elle connaît son type, la croyance de l'Homme ne la concerne pas. Face à
                    Viande, elle joue toujours (Rouge si T1, Blanc si T2). L'Homme compare :
                  </p>
                  <MB tex="\begin{aligned} E[\text{Viande}] &= \tfrac{1}{4} \times 2 + \tfrac{3}{4} \times 0 = 0{,}5 \\ E[\text{Poisson}] &= \tfrac{1}{4} \times 0 + \tfrac{3}{4} \times 1 = 0{,}75 \end{aligned}" />
                  <p>
                    <M tex="0{,}75 > 0{,}5" /> : l'Homme préfère Poisson. <strong>Ce n'est plus un ENB.</strong> T2 est devenue
                    très probable : avec Viande, il tombe trois fois sur quatre sur un repas mal assorti.
                  </p>
                </>
              ),
            },
            {
              title: "b) Le candidat Poisson",
              content: (
                <>
                  <p>Face à Poisson, la Femme joue (Blanc si T1, Rouge si T2). L'Homme compare :</p>
                  <MB tex="\begin{aligned} E[\text{Viande}] &= \tfrac{1}{4} \times 0 + \tfrac{3}{4} \times 2 = 1{,}5 \\ E[\text{Poisson}] &= \tfrac{1}{4} \times 1 + \tfrac{3}{4} \times 0 = 0{,}25 \end{aligned}" />
                  <p>
                    <M tex="1{,}5 > 0{,}25" /> : l'Homme préfère Viande. <strong>Ce n'est pas un ENB non plus.</strong>
                  </p>
                </>
              ),
            },
            {
              title: "c) Conclusion",
              content: (
                <p>
                  Les deux candidats sont rejetés : avec cette croyance, <strong>aucun ENB en stratégies pures</strong>. C'est
                  cohérent avec l'animation du § 5 : Viande demande <M tex="p \ge 1/3" />, Poisson demande{" "}
                  <M tex="p \ge 2/3" />, et <M tex="1/4" /> est en dessous des deux. (Il existe un équilibre en stratégies mixtes,
                  mais le deck ne le traite pas.)
                </p>
              ),
            },
          ]}
          result={
            <p>
              Aucun des deux profils n'est un ENB quand P(T1) = 1/4. <strong>Les croyances font partie du jeu</strong> : changer
              les probabilités peut faire disparaître un équilibre, même si aucun payoff ne change.
            </p>
          }
        />

        {/* ------------------------- Exercice 3 ------------------------- */}
        <ExerciseBlock
          scope="b4"
          id="ex3"
          number={3}
          title="Le duel de publicité"
          difficulty={2}
          refs={[
            { chapter: "b4", section: "s6", label: "La recette" },
            { chapter: "b1", section: "s3", label: "Stratégies dominantes" },
          ]}
          statement={
            <>
              <p>
                Deux entreprises choisissent en même temps entre une publicité <strong>agressive (A)</strong> et une publicité{" "}
                <strong>douce (D)</strong>. L'entreprise 1 n'a qu'un type possible. L'entreprise 2 est « combative » avec une
                probabilité de 0,5 ou « pacifique » avec une probabilité de 0,5.
              </p>
              <MatrixPair>
                <PayoffMatrix
                  rowPlayer="Entreprise 1"
                  colPlayer="Entreprise 2"
                  rows={["A", "D"]}
                  cols={["A", "D"]}
                  payoffs={[
                    [
                      [3, 3],
                      [1, 0],
                    ],
                    [
                      [0, 4],
                      [2, 1],
                    ],
                  ]}
                  caption={
                    <>
                      Si 2 est <strong>combative</strong> (0,5).
                    </>
                  }
                />
                <PayoffMatrix
                  rowPlayer="Entreprise 1"
                  colPlayer="Entreprise 2"
                  rows={["A", "D"]}
                  cols={["A", "D"]}
                  payoffs={[
                    [
                      [3, 0],
                      [1, 2],
                    ],
                    [
                      [0, 1],
                      [2, 3],
                    ],
                  ]}
                  caption={
                    <>
                      Si 2 est <strong>pacifique</strong> (0,5).
                    </>
                  }
                />
              </MatrixPair>
              <Ul>
                <li>
                  <strong>a)</strong> Montre que chaque type de l'entreprise 2 a une action dominante.
                </li>
                <li>
                  <strong>b)</strong> Déduis-en sa règle d'action, puis trouve l'ENB.
                </li>
                <li>
                  <strong>c)</strong> La croyance de l'entreprise 1 a‑t‑elle servi ?
                </li>
              </Ul>
            </>
          }
          steps={[
            {
              title: "a) Une action dominante par type",
              content: (
                <Ul>
                  <li>
                    Type <strong>combatif</strong> : si 1 joue A, <M tex="3 > 0" />, il joue A ; si 1 joue D, <M tex="4 > 1" />, il
                    joue A. <strong>A est dominante.</strong>
                  </li>
                  <li>
                    Type <strong>pacifique</strong> : si 1 joue A, <M tex="2 > 0" />, il joue D ; si 1 joue D, <M tex="3 > 1" />,
                    il joue D. <strong>D est dominante.</strong>
                  </li>
                </Ul>
              ),
            },
            {
              title: "b) La règle de 2, puis le choix de 1",
              content: (
                <>
                  <p>
                    La règle de l'entreprise 2 est <J2>(A si combative, D si pacifique)</J2>, quel que soit le choix de 1.
                    L'entreprise 1 prend donc la colonne A dans la première matrice et la colonne D dans la deuxième :
                  </p>
                  <MB tex="\begin{aligned} E[A] &= 0{,}5 \times 3 + 0{,}5 \times 1 = 2 \\ E[D] &= 0{,}5 \times 0 + 0{,}5 \times 2 = 1 \end{aligned}" />
                  <p>
                    <M tex="2 > 1" /> : elle joue A. L'ENB est <strong>(A, (A si combative, D si pacifique))</strong>.
                  </p>
                </>
              ),
            },
            {
              title: "c) La croyance a‑t‑elle servi ?",
              content: (
                <>
                  <p>
                    <strong>Oui.</strong> L'entreprise 1 n'a pas d'action dominante : face à A elle préfère A{" "}
                    <M tex="(3 > 0)" />, face à D elle préfère D <M tex="(2 > 1)" />. Elle a besoin des probabilités pour trancher.
                  </p>
                  <p className="mt-2">
                    Pour aller plus loin : si p est la probabilité que 2 soit combative, <M tex="E[A] = 3p + (1-p) = 1 + 2p" /> et{" "}
                    <M tex="E[D] = 2\,(1-p) = 2 - 2p" />. A reste la meilleure réponse tant que <M tex="1 + 2p \ge 2 - 2p" />,
                    c'est-à-dire <M tex="p \ge 1/4" />.
                  </p>
                </>
              ),
            },
          ]}
          result={
            <p>
              <strong>ENB : (A, (A si combative, D si pacifique)).</strong> Comme les deux types de 2 ont une action dominante, il
              n'y a qu'une règle à considérer, donc un seul calcul de payoffs attendus à faire.
            </p>
          }
        />

        {/* ------------------------- Exercice 4 ------------------------- */}
        <ExerciseBlock
          scope="b4"
          id="ex4"
          number={4}
          title="Screening dans le train (type examen)"
          difficulty={2}
          refs={[{ chapter: "b4", section: "s8", label: "Le screening" }]}
          statement={
            <>
              <p>
                Une compagnie ferroviaire vend des billets de <strong>1re classe</strong> (coût : 100 € par passager) et de{" "}
                <strong>2e classe</strong> (coût : 50 €). Elle ne sait pas distinguer deux types de voyageurs. Leurs dispositions à
                payer sont :
              </p>
              <Tbl
                head={["En euros", "1re classe", "2e classe"]}
                rows={[
                  [
                    <span key="a">
                      <strong>Affaires</strong> (part λ)
                    </span>,
                    "500",
                    "250",
                  ],
                  [
                    <span key="l">
                      <strong>Loisir</strong> (part 1 − λ)
                    </span>,
                    "160",
                    "150",
                  ],
                ]}
              />
              <p>
                On note <M tex="y" /> le prix de la 1re classe et <M tex="x" /> celui de la 2e.
              </p>
              <Ul>
                <li>
                  <strong>a)</strong> Écris les quatre contraintes d'un menu qui sépare les deux types.
                </li>
                <li>
                  <strong>b)</strong> Trouve le menu optimal et son profit moyen.
                </li>
                <li>
                  <strong>c)</strong> Combien la compagnie perd-elle par rapport à la discrimination parfaite ?
                </li>
                <li>
                  <strong>d)</strong> À partir de quelle part λ préfère‑t‑elle vendre seulement la 1re classe, à 500 € ?
                </li>
              </Ul>
            </>
          }
          steps={[
            {
              title: "a) Les quatre contraintes",
              content: (
                <Ul>
                  <li>
                    IC Loisir : <M tex="160 - y \le 150 - x" />, donc <M tex="y - x \ge 10" />
                  </li>
                  <li>
                    IC Affaires : <M tex="500 - y \ge 250 - x" />, donc <M tex="y - x \le 250" />
                  </li>
                  <li>
                    IR Loisir : <M tex="x \le 150" />
                  </li>
                  <li>
                    IR Affaires : <M tex="y \le 500" />
                  </li>
                </Ul>
              ),
            },
            {
              title: "b) Le menu optimal",
              content: (
                <>
                  <p>On écrit le profit moyen et on fait apparaître x et l'écart y − x :</p>
                  <MB tex="\begin{aligned} \Pi_{\text{scr}} &= \lambda\,(y - 100) + (1-\lambda)\,(x - 50) \\ &= (x - 50) + \lambda\,(y - x - 50) \end{aligned}" />
                  <p>
                    On pousse x jusqu'à la limite d'<em>IR Loisir</em> : <M tex="x = 150" />. On pousse l'écart jusqu'à la limite
                    d'<em>IC Affaires</em> : <M tex="y = 150 + 250 = 400" />. On vérifie les deux autres :{" "}
                    <M tex="400 < 500" /> ✓ et <M tex="250 > 10" /> ✓.
                  </p>
                  <MB tex="\begin{aligned} \Pi_{\text{scr}} &= (150 - 50) + \lambda\,(400 - 150 - 50) \\ &= 100 + 200\,\lambda \end{aligned}" />
                </>
              ),
            },
            {
              title: "c) La perte par rapport à la discrimination parfaite",
              content: (
                <>
                  <p>
                    Profits par passager. Affaires : 500 − 100 = <strong>400</strong> en 1re, 250 − 50 = 200 en 2e. Loisir : 160 − 100 = 60 en 1re, 150 − 50 = <strong>100</strong> en 2e. Donc :
                  </p>
                  <MB tex="\Pi_{\text{perf}} = 400\,\lambda + 100\,(1-\lambda) = 100 + 300\,\lambda" />
                  <p>
                    La perte est de <M tex="100\,\lambda" /> : c'est le surplus de 500 − 400 = 100 € laissé à chaque voyageur
                    Affaires.
                  </p>
                </>
              ),
            },
            {
              title: "d) Le seuil",
              content: (
                <>
                  <p>
                    En 1re classe seule à 500 €, seuls les voyageurs Affaires achètent, avec une marge de 400. Le profit moyen est
                    de <M tex="400\,\lambda" />. Il dépasse le screening quand :
                  </p>
                  <MB tex="\begin{aligned} & 400\,\lambda > 100 + 200\,\lambda \\ \iff\; & 200\,\lambda > 100 \\ \iff\; & \lambda > \tfrac{1}{2} \end{aligned}" />
                  <p>
                    Si plus d'un voyageur sur deux est un voyageur Affaires, la compagnie abandonne les voyageurs Loisir. Sinon, elle
                    propose le menu (400, 150).
                  </p>
                </>
              ),
            },
          ]}
          result={
            <p>
              Menu optimal : <strong>1re classe à 400 €, 2e classe à 150 €</strong>, profit moyen{" "}
              <M tex="100 + 200\,\lambda" />. La compagnie vend seulement la 1re classe à 500 € dès que{" "}
              <M tex="\lambda > 1/2" />. Comme au cours, les contraintes saturées sont l'IR du type « bas » (Loisir) et l'IC du
              type « haut » (Affaires).
            </p>
          }
        />

        {/* ------------------------- QCM final ------------------------- */}
        <H4>QCM final : six questions sans tes notes</H4>
        <Quiz
          scope="b4"
          id="fin1"
          kicker="QCM final · 1/6"
          question={<p>Dans un jeu bayésien, le « type » d'un joueur, c'est…</p>}
          options={[
            {
              text: <>sa fonction de payoffs.</>,
              correct: true,
              explain: <>Oui (slide 16). Un type = une matrice possible.</>,
            },
            {
              text: <>l'action qu'il va jouer.</>,
              explain: <>Non : l'action est ce qu'il choisit. Le type est ce qu'il <em>est</em> (ses payoffs), avant de choisir.</>,
            },
            {
              text: <>la probabilité que l'autre lui attribue.</>,
              explain: <>Ça, c'est la <em>croyance</em> de l'autre joueur.</>,
            },
          ]}
          explanation={<p>Type = fonction de payoffs. Croyance = probabilités sur les types de l'adversaire.</p>}
        />
        <Quiz
          scope="b4"
          id="fin2"
          kicker="QCM final · 2/6"
          question={
            <p>Au dîner, l'Homme joue Viande et la Femme est T2. Que compare‑t‑elle pour choisir son vin ?</p>
          }
          options={[
            {
              text: <>1 avec Rouge et 0 avec Blanc.</>,
              explain: <>Ce sont les payoffs de T1. Elle doit lire la matrice de son propre type.</>,
            },
            {
              text: <>0,5 avec Rouge et 1 avec Blanc, en moyenne sur les deux types.</>,
              explain: <>Elle ne fait aucune moyenne : elle connaît son type.</>,
            },
            {
              text: <>0 avec Rouge et 2 avec Blanc.</>,
              correct: true,
              explain: <>Oui : la matrice T2, ligne Viande. Elle apporte du Blanc.</>,
            },
          ]}
          explanation={
            <p>
              Le joueur informé lit <strong>une seule</strong> matrice, la sienne. Seul l'Homme fait des moyennes.
            </p>
          }
        />
        <Quiz
          scope="b4"
          id="fin3"
          kicker="QCM final · 3/6"
          question={<p>Comment écrit-on correctement l'ENB du dîner ?</p>}
          options={[
            {
              text: <>(Viande, Rouge)</>,
              explain: <>Il manque ce que ferait T2 : « Rouge » n'est pas une stratégie de la Femme.</>,
            },
            {
              text: <>(Viande, (Rouge si T1, Blanc si T2))</>,
              correct: true,
              explain: <>Oui : une action pour l'Homme, une règle complète pour la Femme (slide 11).</>,
            },
            {
              text: <>(Viande, Rouge avec 50 % et Blanc avec 50 %)</>,
              explain: (
                <>
                  La Femme ne tire pas son vin au sort. Chaque type choisit un vin avec certitude ; c'est le type qui est
                  aléatoire.
                </>
              ),
            },
          ]}
          explanation={<p>Un profil d'ENB contient une stratégie complète par joueur, donc une action par type.</p>}
        />
        <Quiz
          scope="b4"
          id="fin4"
          kicker="QCM final · 4/6"
          question={<p>Dans l'arbre du dîner (slide 14), quel est le nombre d'ensembles d'information de la Femme ?</p>}
          options={[
            {
              text: <>1, parce que le jeu est simultané.</>,
              explain: <>Ce serait le cas si elle ignorait aussi son propre type. Or elle le connaît.</>,
            },
            {
              text: <>2, un par type.</>,
              correct: true,
              explain: <>Oui : elle distingue T1 de T2, mais pas Viande de Poisson. D'où 2 × 2 = 4 stratégies.</>,
            },
            {
              text: <>4, un par nœud.</>,
              explain: <>Elle a bien 4 nœuds, mais ils sont reliés deux par deux : elle ne voit pas le plat.</>,
            },
          ]}
          explanation={<p>Compte les pointillés, pas les nœuds : un ensemble d'information regroupe les nœuds indistinguables.</p>}
        />
        <Quiz
          scope="b4"
          id="fin5"
          kicker="QCM final · 5/6"
          question={<p>Au menu de screening optimal de la compagnie aérienne, quelles contraintes sont saturées ?</p>}
          options={[
            {
              text: <>IR du Touriste et IC du voyageur Affaires.</>,
              correct: true,
              explain: (
                <>
                  Oui : <M tex="x = 200" /> et <M tex="y - x = 300" />.
                </>
              ),
            },
            {
              text: <>Les deux IR : chacun paie sa DAP.</>,
              explain: <>Ce serait la discrimination parfaite (700, 200). Mais alors le voyageur Affaires prendrait l'Économie.</>,
            },
            {
              text: <>IC du Touriste et IR du voyageur Affaires.</>,
              explain: <>C'est l'inverse : ces deux-là ne sont pas saturées (slide 30).</>,
            },
          ]}
          explanation={
            <p>
              On prend au type « bas » (Touriste) tout son surplus, et on laisse au type « haut » (Affaires) juste assez pour qu'il
              ne se déguise pas.
            </p>
          }
        />
        <Quiz
          scope="b4"
          id="fin6"
          kicker="QCM final · 6/6"
          question={
            <p>
              Un voyageur sur quatre est un voyageur Affaires <M tex="(\lambda = 1/4)" />. Que choisit la compagnie, et pour quel
              profit moyen ?
            </p>
          }
          options={[
            {
              text: <>P<sub>B</sub>, le Premium seul à 700 € : 137,5 €.</>,
              explain: (
                <>
                  Le calcul est juste <M tex="(550/4 = 137{,}5)" />, mais le screening rapporte plus.
                </>
              ),
            },
            {
              text: <>Le screening (500, 200) : 162,5 €.</>,
              correct: true,
              explain: (
                <>
                  Oui : <M tex="100 + 250/4 = 162{,}5" />, et <M tex="1/4 < 1/3" />.
                </>
              ),
            },
            {
              text: <>Les prix 700 et 200 : 212,5 €.</>,
              explain: (
                <>
                  C'est le profit de la discrimination parfaite. Il faudrait reconnaître les types. Ici, tout le monde achèterait
                  l'Économie, pour un profit de 100 seulement.
                </>
              ),
            },
          ]}
          explanation={
            <p>
              En dessous du seuil <M tex="\lambda = 1/3" />, le screening gagne : <M tex="162{,}5 > 137{,}5" />.
            </p>
          }
        />

        <Callout variant="retiens" title="🧭 Et après ?">
          <p>
            Bravo : tu as terminé la théorie de la partie B. Le fil rouge de ce chapitre : quand on ne connaît pas l'autre, on{" "}
            <strong>décrit le doute</strong> (types et croyance), puis on cherche des meilleures réponses mutuelles avec des
            payoffs attendus. Et quand on joue avant lui, on peut même construire un menu qui le fait <strong>se révéler</strong>.
          </p>
          <p className="mt-2">Pour t'entraîner, dans l'ordre :</p>
          <Ul>
            <li>
              un duopole où une firme ne connaît pas le coût de l'autre (§ 1 à 6) :{" "}
              <TpRef session={4} exercise="ex1" label="Duopole avec coût privé" />
            </li>
            <li>
              le screening des clients de Dropbox (§ 8) : <TpRef session={4} exercise="ex2" label="Dropbox" />
            </li>
            <li>
              la question 3 de l'
              <Link
                to="/$courseSlug/examens/$examId"
                params={{ courseSlug: course.slug, examId: "p1-blanc-3" }}
                className="font-semibold text-primary underline underline-offset-4"
              >
                examen blanc 3
              </Link>{"\u00a0"}
              : un jeu bayésien complet, comme à l'examen.
            </li>
          </Ul>
        </Callout>
      </Section>
    </>
  );
}
