/*
 * Chapitre B4 (jeux bayésiens) — PartBases, d'après le deck S9 « Games of
 * Incomplete Information. Bayesian Nash Equilibrium » (B. Decerf).
 * § 0 où en est-on (slides 2, 22) · § 1 information incomplète (slide 16) ·
 * § 2 types, croyances, Nature (slides 4, 9, 16, 18, 19, 35) ·
 * § 3 dilemme du prisonnier bayésien (slides 3-6) ·
 * § 4 stratégies = règles d'action (slides 18, 19).
 */

import { Section } from "@/components/course/ChapterShell";
import { Callout } from "@/components/course/Callout";
import { MB, FormulaBox } from "@/components/course/Math";
import { Quiz } from "@/components/course/Quiz";
import { PayoffMatrix } from "@/components/course/PayoffMatrix";
import { TheoryRef } from "@/components/course/TheoryRef";
import { PD_ACTIONS, PD_ALTRUIST, PD_SELFISH, type Matrix } from "./games";
import { CardGrid, H4, Hl, HorsSlides, J1, J2, JN, Lead, M, MatrixPair, Must, Profile, Slide, Steps, Tbl, Ul } from "./ui";
import { CourseMap } from "./anim/CourseMap";
import { TypesStory } from "./anim/TypesStory";
import { NatureDraw } from "./anim/NatureDraw";
import { PrisonerSolver } from "./anim/PrisonerSolver";
import { RuleBuilder, RuleCounter } from "./anim/RuleBuilder";

/** PayoffMatrix attend des tableaux modifiables */
const cells = (m: Matrix): Array<Array<[number, number]>> => m.map((row) => row.map(([a, b]) => [a, b]));

const DICO: Array<[string, string]> = [
  ["incomplete information", "information incomplète"],
  ["common knowledge", "connu de tous (et chacun sait que les autres le savent)"],
  ["type", "type"],
  ["belief", "croyance"],
  ["payoff function", "fonction de payoffs"],
  ["expected payoff", "payoff attendu (ou espéré)"],
  ["best response, best reply", "meilleure réponse"],
  ["action rule", "règle d'action"],
  ["complete action plan", "plan d'action complet"],
  ["information set", "ensemble d'information"],
  ["extensive form", "forme étendue (l'arbre du jeu)"],
  ["exogenously given", "exogène : donné dans l'énoncé"],
  ["DSE", "ESD, équilibre en stratégies dominantes"],
  ["SPSIEDS", "PSS, profils survivant à l'élimination itérative"],
  ["NE", "EN, équilibre de Nash"],
  ["SPNE", "ENPS, équilibre de Nash parfait en sous-jeux"],
  ["BNE", "ENB, équilibre de Nash bayésien"],
  ["Mum / Confess", "Se taire / Confesser"],
  ["willingness to pay", "disposition à payer (DAP)"],
  ["screening, self-selection", "screening (« filtrage »), auto-sélection"],
  ["incentive compatibility (IC)", "compatibilité aux incitants"],
  ["individual rationality (IR), participation (PC)", "rationalité individuelle, participation"],
  ["binding / not binding", "saturée / non saturée (« liante » au TP4)"],
  ["pooling", "regroupement : la même offre pour tous"],
];

export function PartBases() {
  return (
    <>
      {/* ============================================================ */}
      {/* § 0 — Où en est-on ? (slides 2, 22)                           */}
      {/* ============================================================ */}
      <Section id="s0" kicker="§ 0" title="Où en est-on dans le cours ?">
        <Lead>
          Jusqu'ici, chaque joueur connaissait les payoffs de tous les autres. Ce chapitre enlève cette hypothèse : au moins
          un joueur <strong>ne sait pas ce que l'autre veut vraiment</strong>. Comment bien jouer quand même ?
        </Lead>

        <Callout variant="exemple" title="L'invitation à dîner (slide 9)">
          <p>
            Un <J1>Homme</J1> invite une <J2>Femme</J2> à dîner. Il cuisine de la viande ou du poisson. Elle apporte du vin
            rouge ou du vin blanc. Certaines femmes préfèrent le rouge avec la viande. Mais{" "}
            <strong>une femme sur deux préfère l'inverse</strong> : du blanc avec la viande, du rouge avec le poisson. L'Homme
            ne connaît pas les goûts de son invitée.
          </p>
          <p className="mt-2">
            <strong>Que doit-il cuisiner ?</strong> Impossible de répondre avec les outils de B1 : la moitié de la matrice est
            inconnue. À la fin du § 5, tu sauras le calculer.
          </p>
        </Callout>

        <H4>
          La carte du cours <Slide n="22" />
        </H4>
        <p>
          Le cours range les jeux avec deux questions. Les joueurs agissent-ils <strong>en même temps</strong> ou{" "}
          <strong>l'un après l'autre</strong> ? Et chacun connaît-il <strong>les payoffs des autres</strong> ?
        </p>
        <CourseMap />

        <H4>Deux outils que tu possèdes déjà</H4>
        <CardGrid
          items={[
            {
              tag: "Chapitre B1",
              title: "L'équilibre de Nash (EN)",
              body: (
                <>
                  Chacun joue une <strong>meilleure réponse</strong> à ce que fait l'autre. Personne ne regrette son choix.
                </>
              ),
              extra: <TheoryRef chapter="b1" section="s5" />,
            },
            {
              tag: "Chapitres A3 et B1 (§ 8)",
              title: "Le payoff attendu",
              body: (
                <>
                  Quand le résultat dépend du hasard, on multiplie chaque payoff par sa probabilité, puis on additionne.
                  Exemple : 2 avec une probabilité de 0,5 et 0 avec une probabilité de 0,5 donnent 2 × 0,5 + 0 × 0,5 ={" "}
                  <strong>1</strong>.
                </>
              ),
              extra: <TheoryRef chapter="a3" section="s2" />,
            },
          ]}
        />
        <p>
          <Hl>L'équilibre de Nash bayésien, ce sont ces deux outils ensemble</Hl> : des meilleures réponses mutuelles,
          calculées avec des payoffs attendus.
        </p>

        <H4>Ce que tu sauras faire à la fin</H4>
        <Ul>
          <li>Expliquer ce qu'est un jeu à information incomplète, un type et une croyance.</li>
          <li>
            Écrire correctement une stratégie dans un jeu bayésien : <strong>une action pour chaque type</strong>.
          </li>
          <li>Trouver un équilibre de Nash bayésien pas à pas, et montrer qu'un profil n'en est pas un.</li>
          <li>Lire et dessiner l'arbre d'un jeu bayésien.</li>
          <li>Résoudre un problème de screening : les quatre contraintes, le meilleur menu, le meilleur choix selon λ.</li>
        </Ul>

        <H4>La feuille de route</H4>
        <Tbl
          left
          head={["§", "Ce qu'on y fait", "Slides"]}
          rows={[
            [<strong key="1">§ 1</strong>, "L'information incomplète, et pourquoi elle complique tout", "16"],
            [<strong key="2">§ 2</strong>, "Trois mots pour décrire le doute : type, croyance, Nature", "16, 18, 19"],
            [<strong key="3">§ 3</strong>, "Premier jeu : le dilemme du prisonnier bayésien", "3 à 6"],
            [<strong key="4">§ 4</strong>, "Les stratégies deviennent des règles d'action", "18, 19"],
            [<strong key="5">§ 5</strong>, "Deuxième jeu : la bataille des sexes bayésienne", "8 à 13"],
            [<strong key="6">§ 6</strong>, "L'équilibre de Nash bayésien : définition et recette", "13, 17, 19, 20"],
            [<strong key="7">§ 7</strong>, "La forme étendue : dessiner qui sait quoi", "14"],
            [<strong key="8">§ 8</strong>, "Le screening : la compagnie aérienne", "21 à 35"],
            [<strong key="9">§ 9 et 10</strong>, "Bilan, exercices corrigés, QCM final", "—"],
          ]}
        />

        <details className="my-5 rounded-xl border bg-card px-4 py-3">
          <summary className="cursor-pointer text-[15px] font-bold">
            📖 Petit dictionnaire anglais → français (les slides de ce chapitre sont en anglais)
          </summary>
          <dl className="mt-3 grid gap-x-8 gap-y-1.5 text-[14px] sm:grid-cols-2">
            {DICO.map(([en, fr]) => (
              <div key={en} className="border-b border-dashed pb-1.5">
                <dt className="font-semibold italic">{en}</dt>
                <dd className="text-muted-foreground">{fr}</dd>
              </div>
            ))}
          </dl>
        </details>
      </Section>

      {/* ============================================================ */}
      {/* § 1 — Information incomplète (slide 16)                       */}
      {/* ============================================================ */}
      <Section id="s1" kicker="§ 1" title="L'information incomplète, c'est quoi ?">
        <Lead>
          Une petite question change tout : et si tu ne savais pas ce que ton adversaire <strong>veut vraiment</strong> ?
        </Lead>

        <H4>Avant : l'information complète</H4>
        <p>
          Tous les jeux vus jusqu'ici étaient à <strong>information complète</strong> : chaque joueur connaît la structure du
          jeu, l'ensemble de stratégies et la <strong>fonction de payoffs</strong> de tous ses adversaires.{" "}
          <TheoryRef chapter="bseq" section="s2" />
        </p>
        <p>
          La <em>fonction de payoffs</em> d'un joueur, c'est la règle qui donne son payoff dans chaque situation.
          Concrètement : <strong>tous ses nombres à lui dans la matrice</strong>. Et ces nombres étaient <em>common
          knowledge</em> : tout le monde les connaît, tout le monde sait que les autres les connaissent, et ainsi de suite.
        </p>

        <H4>Maintenant : on ne connaît plus tous les payoffs</H4>
        <p>Dans la vraie vie, on connaît rarement les payoffs des autres :</p>
        <Ul>
          <li>
            la compagnie aérienne ne sait pas si tu es prêt·e à payer 700 € ou 220 € pour un siège Premium (c'est l'exemple du
            § 8) ;
          </li>
          <li>dans une enchère, tu ne sais pas combien l'objet vaut pour les autres ;</li>
          <li>quand tu négocies une voiture d'occasion, tu ne sais pas jusqu'où le vendeur peut baisser son prix.</li>
        </Ul>
        <Callout variant="definition" title="Information incomplète, jeu bayésien (slide 16)">
          <p>
            Il y a <strong>information incomplète</strong> quand <strong>au moins un joueur est incertain de la fonction de
            payoffs d'un autre joueur</strong>. Les payoffs ne sont alors plus connus de tous (<em>common knowledge</em>).
          </p>
          <p className="mt-2">
            Les jeux à information incomplète s'appellent des <strong>jeux bayésiens</strong>.
          </p>
        </Callout>

        <H4>
          Pourquoi est-ce si gênant ? <Slide n="16" />
        </H4>
        <Steps
          items={[
            <p key="1">
              Pour bien choisir, j'ai besoin de <strong>prévoir ce que fera l'autre</strong>. C'est la base de B1 : je cherche
              ma meilleure réponse à <em>son</em> action.
            </p>,
            <p key="2">
              Un adversaire rationnel choisit son action <strong>en regardant ses payoffs</strong>. Pour le prévoir, je me
              mets à sa place et je compare ses nombres.
            </p>,
            <p key="3">
              Si je ne connais pas ses nombres, <strong>je ne peux plus prévoir son choix à coup sûr</strong>. Je peux
              seulement dire : « avec telle probabilité il fera ceci, avec telle autre il fera cela ».
            </p>,
          ]}
        />

        <Callout variant="attention" title="Piège : incomplète ≠ imparfaite">
          <p>Ces deux mots se ressemblent, mais ils ne parlent pas de la même chose :</p>
          <Ul>
            <li>
              information <strong>incomplète</strong> : je ne connais pas tes <strong>payoffs</strong> ;
            </li>
            <li>
              information <strong>imparfaite</strong> : je ne vois pas ce que tu as <strong>joué</strong>.
            </li>
          </Ul>
        </Callout>
        <Tbl
          head={["Le jeu", "Je connais tes payoffs ?", "Je vois ton action avant de jouer ?"]}
          rows={[
            [
              <span key="a">
                <strong>Le jeu de l'entrée</strong> (B2.1)
              </span>,
              "✓ oui",
              "✓ oui",
            ],
            [
              <span key="b">
                <strong>Les jeux simultanés</strong> (B1), <strong>le marché public</strong> (B2.1)
              </span>,
              "✓ oui",
              "✗ non",
            ],
            [
              <span key="c">
                <strong>Les jeux bayésiens simultanés</strong> (§ 3 à 7)
              </span>,
              <span key="d" className="font-bold text-rose-700">
                ✗ non
              </span>,
              "✗ non",
            ],
          ]}
          caption="Seule la dernière ligne est à information incomplète. C'est la colonne du milieu qui décide."
        />

        <Quiz
          scope="b4"
          id="q1b"
          kicker="Teste-toi · 30 secondes"
          question={
            <p>
              Dans une vente aux enchères, chaque acheteur sait combien l'objet vaut <em>pour lui</em>, mais pas combien il vaut
              pour les autres. Toutes les offres sont criées à voix haute. Pourquoi ce jeu est-il à information incomplète ?
            </p>
          }
          options={[
            {
              text: <>Parce qu'un acheteur ne voit pas les offres des autres.</>,
              explain: (
                <>
                  Ici, il les entend toutes ! Et ne pas voir les <em>actions</em>, ce serait de l'information{" "}
                  <strong>imparfaite</strong>.
                </>
              ),
            },
            {
              text: <>Parce qu'un acheteur ne connaît pas la fonction de payoffs des autres.</>,
              correct: true,
              explain: (
                <>
                  Oui : la valeur de l'objet pour un acheteur détermine ses payoffs. Si tu ne connais pas cette valeur, tu ne
                  connais pas sa fonction de payoffs.
                </>
              ),
            },
            {
              text: <>Parce que personne ne sait qui va gagner.</>,
              explain: (
                <>
                  Ne pas connaître le résultat d'avance ne suffit pas : dans un jeu de B1 non plus, on ne connaît pas toujours
                  le résultat, et pourtant l'information est complète.
                </>
              ),
            },
          ]}
          explanation={
            <p>
              Pour reconnaître un jeu à information incomplète, pose une seule question : « est-ce que chacun connaît{" "}
              <strong>les payoffs</strong> des autres ? ». Ici non : c'est un jeu bayésien.
            </p>
          }
        />

        <Must n={1}>
          <Ul>
            <li>
              Information incomplète = au moins un joueur est incertain de la <strong>fonction de payoffs</strong> d'un autre.
              Ces jeux s'appellent des jeux bayésiens.
            </li>
            <li>
              C'est un problème, parce qu'un adversaire rationnel choisit <strong>en fonction de ses payoffs</strong> : si je
              ne les connais pas, je ne peux plus prévoir son action à coup sûr.
            </li>
            <li>Incomplète = je ne connais pas tes payoffs. Imparfaite = je ne vois pas ton action.</li>
          </Ul>
        </Must>
      </Section>

      {/* ============================================================ */}
      {/* § 2 — Types, croyances, Nature                                */}
      {/* ============================================================ */}
      <Section id="s2" kicker="§ 2" title="Types, croyances & la Nature">
        <Lead>
          On ne peut rien calculer avec un « ? ». On va donc remplacer le doute par trois objets précis : des{" "}
          <strong>types</strong>, une <strong>croyance</strong> et un <strong>tirage au sort</strong>.
        </Lead>
        <TypesStory />

        <H4>
          Le type : « quelle version de l'autre ai-je en face ? » <Slide n="16 et 18" />
        </H4>
        <Callout variant="definition" title="Type">
          <p>
            Le <strong>type</strong> d'un joueur correspond à <strong>sa fonction de payoffs</strong>. Un joueur « de type T1 ou
            T2 », c'est un joueur pour qui il existe deux matrices possibles, dont une seule est la vraie.
          </p>
          <p className="mt-2">
            <strong>Chaque joueur connaît son propre type.</strong> Ce sont les autres qui ne le connaissent pas.
          </p>
        </Callout>
        <p>
          Un joueur dont tout le monde connaît les payoffs n'a qu'<strong>un seul type possible</strong>. C'est le cas de
          l'<J1>Homme</J1> : on sait exactement ce qu'il aime. La <J2>Femme</J2>, elle, a deux types possibles, T1 et T2.
        </p>

        <H4>
          La croyance : « avec quelle probabilité ? » <Slide n="16 et 19" />
        </H4>
        <Callout variant="definition" title="Croyance">
          <p>
            La <strong>croyance</strong> d'un joueur est une <strong>distribution de probabilité</strong> sur les types
            possibles de ses adversaires. En clair : une probabilité pour chaque version possible de l'autre, et le total fait
            100 %.
          </p>
        </Callout>
        <Ul>
          <li>
            L'<J1>Homme</J1> croit que la <J2>Femme</J2> est T1 avec une probabilité de 50 %, et T2 avec une probabilité de
            50 %.
          </li>
          <li>
            La <J2>Femme</J2> connaît les payoffs de l'<J1>Homme</J1> <strong>avec certitude</strong> : sa croyance est de
            100 % sur le seul type possible.
          </li>
          <li>
            Les croyances sont <strong>exogènes</strong> : elles sont données dans l'énoncé. Tu n'as jamais à les deviner.
          </li>
        </Ul>

        <H4>
          La Nature : le tirage au sort du début <Slide n="14 et 35" />
        </H4>
        <p>
          Il reste à mettre tout cela dans un seul jeu. L'astuce : on ajoute un joueur fictif, la <JN>Nature</JN>, qui joue{" "}
          <strong>avant tout le monde</strong>. Elle tire au sort le type du joueur informé, avec les probabilités de la
          croyance. Elle n'a pas de payoffs et ne cherche rien : elle lance seulement les dés.
        </p>
        <p>
          Ensuite, le joueur informé <strong>apprend le résultat</strong> du tirage. L'autre joueur, lui, sait seulement qu'un
          tirage a eu lieu. Essaie avec les prisonniers du § 3 :
        </p>
        <NatureDraw />

        <H4>Les trois jeux du chapitre, dans ce vocabulaire</H4>
        <Tbl
          phone="cards"
          minW="min-w-[34rem]"
          head={["Le jeu", "Joueur non informé", "Joueur informé", "Ses types possibles", "Croyance"]}
          rows={[
            [
              <strong key="1">Les prisonniers (§ 3)</strong>,
              <J1 key="2">prisonnier 1</J1>,
              <J2 key="3">prisonnier 2</J2>,
              "égoïste ou altruiste",
              "0,8 et 0,2",
            ],
            [
              <strong key="1">Le dîner (§ 5)</strong>,
              <J1 key="2">l'Homme</J1>,
              <J2 key="3">la Femme</J2>,
              "T1 ou T2",
              "0,5 et 0,5",
            ],
            [
              <strong key="1">L'avion (§ 8)</strong>,
              <J1 key="2">la compagnie</J1>,
              <J2 key="3">le voyageur</J2>,
              "Affaires ou Touriste",
              <span key="4">
                λ et 1 − λ
              </span>,
            ],
          ]}
          caption="Dans tout le chapitre, le joueur non informé est en rose et le joueur informé en bleu."
        />

        <Callout variant="intuition" title="L'idée à garder en tête : l'information est asymétrique">
          <p>
            Le joueur <J2>informé</J2> connaît son type : il compare des payoffs <strong>certains</strong>, dans une seule
            matrice. Le joueur <J1>non informé</J1> ne connaît que des probabilités : il compare des <strong>moyennes</strong>.
            Toute la mécanique du chapitre tient dans ces deux phrases.
          </p>
        </Callout>

        <Quiz
          scope="b4"
          id="q2"
          kicker="Teste-toi"
          question={
            <p>
              La Nature vient de tirer le type du prisonnier 2 (égoïste avec 0,8, altruiste avec 0,2). Qui connaît le résultat
              du tirage ?
            </p>
          }
          options={[
            {
              text: <>Le prisonnier 2 uniquement. Le prisonnier 1 n'a que sa croyance (0,8 et 0,2).</>,
              correct: true,
              explain: <>Oui : chacun connaît son propre type, les autres n'ont que des probabilités.</>,
            },
            {
              text: <>Personne : c'est le hasard.</>,
              explain: (
                <>
                  Le tirage est aléatoire, mais son <em>résultat</em> est connu de quelqu'un : le prisonnier 2 lui-même.
                </>
              ),
            },
            {
              text: <>Les deux joueurs, puisque les probabilités sont connues de tous.</>,
              explain: (
                <>
                  Ce sont les <em>probabilités</em> (0,8 et 0,2) qui sont connues de tous, pas le <em>résultat</em> du tirage.
                </>
              ),
            },
          ]}
          explanation={
            <p>
              Ne confonds pas la composition du sac (connue de tous) et le jeton tiré (connu du seul prisonnier 2). Le
              prisonnier 2 sait très bien si confesser lui pose un problème moral ou non. Le prisonnier 1 doit jouer sans le
              savoir.
            </p>
          }
        />

        <Must n={2}>
          <Ul>
            <li>
              <strong>Type</strong> = une fonction de payoffs (une matrice possible). Chaque joueur connaît son propre type.
            </li>
            <li>
              <strong>Croyance</strong> = une probabilité pour chaque type possible de l'adversaire. Elle est donnée dans
              l'énoncé (exogène).
            </li>
            <li>
              <strong>Nature</strong> = un joueur fictif sans payoffs, qui tire les types au début du jeu.
            </li>
            <li>Le joueur informé compare des payoffs certains, le joueur non informé compare des payoffs attendus.</li>
          </Ul>
        </Must>
      </Section>

      {/* ============================================================ */}
      {/* § 3 — Le dilemme du prisonnier bayésien (slides 3 à 6)        */}
      {/* ============================================================ */}
      <Section id="s3" kicker="§ 3" title="Le dilemme du prisonnier bayésien">
        <Lead>
          Premier jeu complet. On reprend un jeu que tu connais, et on rend l'un des deux prisonniers{" "}
          <strong>imprévisible</strong>.
        </Lead>

        <H4>
          Le point de départ : tout est connu <Slide n="3" />
        </H4>
        <p>
          Deux suspects sont interrogés dans deux cellules séparées. La police manque de preuves. Elle annonce à chacun les mêmes
          règles :
        </p>
        <Ul>
          <li>
            si <strong>aucun</strong> ne confesse, chacun fait <strong>1 mois</strong> de prison ;
          </li>
          <li>
            si <strong>les deux</strong> confessent, chacun fait <strong>6 mois</strong> ;
          </li>
          <li>
            si <strong>un seul</strong> confesse, il est <strong>libéré</strong>, et l'autre fait <strong>9 mois</strong>.
          </li>
        </Ul>
        <p>
          La prison est une mauvaise chose, donc on compte chaque mois comme −1. Le payoff vaut « moins le nombre de mois » :{" "}
          <strong>plus le nombre est grand, mieux c'est</strong> (−1 est mieux que −9, et 0 est mieux que −1).
        </p>
        <PayoffMatrix
          rowPlayer="Prisonnier 1"
          colPlayer="Prisonnier 2"
          rows={[...PD_ACTIONS]}
          cols={[...PD_ACTIONS]}
          payoffs={cells(PD_SELFISH)}
          interactive
          caption="Slide 3 : le jeu à information complète. Les slides écrivent « Mum » pour Se taire et « Confess » pour Confesser."
        />
        <p>
          C'est l'histoire de B1, avec d'autres chiffres (B1 comptait en années et écrivait « Nier » au lieu de « Se taire »). Le
          résultat est le même : <strong>Confesser est dominante</strong> pour chacun, donc l'équilibre est (Confesser,
          Confesser), alors que (Se taire, Se taire) serait meilleur pour les deux.{" "}
          <TheoryRef chapter="b1" section="s3" />
        </p>

        <H4>
          On rend le prisonnier 2 imprévisible <Slide n="4" />
        </H4>
        <Ul>
          <li>
            Le <J1>prisonnier 1</J1> est toujours <strong>égoïste</strong> : il ne regarde que ses mois de prison. Tout le monde
            le sait.
          </li>
          <li>
            Le <J2>prisonnier 2</J2> peut être de deux types : <strong>égoïste</strong> (comme avant), ou{" "}
            <strong>altruiste</strong>. L'altruiste trouve immoral de confesser. S'il confesse, il en souffre autant que s'il
            faisait <strong>4 mois de prison en plus</strong>.
          </li>
          <li>
            Le prisonnier 1 ne sait pas à qui il a affaire. Il sait qu'environ 80 % des criminels sont égoïstes et environ 20 %
            altruistes. Sa <strong>croyance</strong> est donc : égoïste avec 0,8, altruiste avec 0,2.
          </li>
        </Ul>

        <Callout variant="intuition" title="D'où viennent les payoffs de l'altruiste ?">
          <p>
            On prend la matrice de départ et on <strong>retire 4</strong> au prisonnier 2 chaque fois qu'il{" "}
            <strong>confesse</strong> (la colonne de droite). Rien d'autre ne change :
          </p>
          <div className="mt-2 grid gap-1 text-center sm:grid-cols-2">
            <span>
              1 se tait, 2 confesse : <M tex="0 - 4 = \mathbf{-4}" />
            </span>
            <span>
              les deux confessent : <M tex="-6 - 4 = \mathbf{-10}" />
            </span>
          </div>
        </Callout>

        <MatrixPair>
          <PayoffMatrix
            rowPlayer="Prisonnier 1"
            colPlayer="Prisonnier 2"
            rows={[...PD_ACTIONS]}
            cols={[...PD_ACTIONS]}
            payoffs={cells(PD_SELFISH)}
            caption={
              <>
                Si le prisonnier 2 est <strong>égoïste</strong> (probabilité 0,8).
              </>
            }
          />
          <PayoffMatrix
            rowPlayer="Prisonnier 1"
            colPlayer="Prisonnier 2"
            rows={[...PD_ACTIONS]}
            cols={[...PD_ACTIONS]}
            payoffs={cells(PD_ALTRUIST)}
            caption={
              <>
                Si le prisonnier 2 est <strong>altruiste</strong> (probabilité 0,2).
              </>
            }
          />
        </MatrixPair>
        <p>
          Compare les deux matrices : les payoffs <J1>roses</J1> (prisonnier 1) sont <strong>identiques</strong>. Seuls deux
          payoffs <J2>bleus</J2> ont changé.
        </p>

        <H4>
          À toi de jouer <Slide n="5" />
        </H4>
        <p>
          Le slide 5 pose deux questions. Vu sa croyance, quelle stratégie le prisonnier 1 doit-il choisir ? Et le prisonnier 2,
          s'il est égoïste ? et s'il est altruiste ? Réponds toi-même, une comparaison à la fois :
        </p>
        <PrisonerSolver />

        <H4>
          La solution rédigée, comme à l'examen <Slide n="6" />
        </H4>
        <Steps
          items={[
            <div key="1">
              <p>
                <strong>Prisonnier 2, type égoïste.</strong> Si 1 se tait : <M tex="0 > -1" />, il confesse. Si 1 confesse :{" "}
                <M tex="-6 > -9" />, il confesse. Confesser est donc <strong>dominante</strong> pour ce type.
              </p>
            </div>,
            <div key="2">
              <p>
                <strong>Prisonnier 2, type altruiste.</strong> Si 1 se tait : <M tex="-1 > -4" />, il se tait. Si 1 confesse :{" "}
                <M tex="-9 > -10" />, il se tait. Se taire est donc <strong>dominante</strong> pour ce type.
              </p>
            </div>,
            <div key="3">
              <p>
                <strong>Prisonnier 1.</strong> Si 2 se tait : <M tex="0 > -1" />, il confesse. Si 2 confesse :{" "}
                <M tex="-6 > -9" />, il confesse. Confesser est <strong>dominante</strong>. Le type du prisonnier 2 n'a donc
                aucune importance pour lui.
              </p>
            </div>,
          ]}
        />
        <Callout variant="retiens" title="Le premier équilibre de Nash bayésien (slide 6)">
          <Profile>
            ( <span className="text-rose-700">Confesser</span> ,{" "}
            <span className="text-sky-700">(Confesser si égoïste, Se taire si altruiste)</span> )
          </Profile>
          <p>
            Regarde la forme de la réponse : <strong>une</strong> action pour le prisonnier 1, qui n'a qu'un type, et{" "}
            <strong>une action par type</strong> pour le prisonnier 2.
          </p>
        </Callout>

        <p>
          Pourquoi est-ce un équilibre de Nash ? Parce que ce sont des <strong>meilleures réponses mutuelles</strong> :
        </p>
        <Ul>
          <li>
            Confesser est la meilleure réponse du prisonnier 1 à la règle « Confesser si égoïste, Se taire si altruiste » ;
          </li>
          <li>
            « Confesser si égoïste, Se taire si altruiste » est la meilleure réponse du prisonnier 2 à Confesser.
          </li>
        </Ul>
        <p>
          On l'appelle <strong>équilibre de Nash bayésien</strong> (ENB), parce que le jeu est bayésien.
        </p>

        <details className="my-5 rounded-xl border bg-card px-4 py-3">
          <summary className="cursor-pointer text-[15px] font-bold">
            🔎 Vérifier avec des payoffs attendus (calcul en plus, hors slides)
          </summary>
          <p className="mt-3">
            Face à la règle du prisonnier 2, le prisonnier 1 rencontre un confesseur avec une probabilité de 0,8 et un silencieux
            avec une probabilité de 0,2. Son payoff attendu, noté <M tex="E[\cdot]" />, vaut :
          </p>
          <MB tex="\begin{aligned} E[\text{Confesser}] &= 0{,}8 \times (-6) + 0{,}2 \times 0 = -4{,}8 \\ E[\text{Se taire}] &= 0{,}8 \times (-9) + 0{,}2 \times (-1) = -7{,}4 \end{aligned}" />
          <p>
            Comme <M tex="-4{,}8 > -7{,}4" />, Confesser est bien sa meilleure réponse. On le savait déjà : une action dominante
            gagne avec n'importe quelles probabilités.
          </p>
        </details>

        <Callout variant="attention" title="L'équilibre n'est pas le résultat">
          <p>
            L'équilibre est une paire de <strong>stratégies</strong>. Ce qu'on <strong>observe</strong> dépend du tirage de la
            Nature :
          </p>
          <Ul>
            <li>
              avec une probabilité de 0,8, le prisonnier 2 est égoïste : les deux confessent, 6 mois chacun ;
            </li>
            <li>
              avec une probabilité de 0,2, il est altruiste : il se tait et fait 9 mois, le prisonnier 1 est libéré.
            </li>
          </Ul>
          <p>À l'examen, donne la stratégie complète, pas seulement ce qui arrive.</p>
        </Callout>

        <Quiz
          scope="b4"
          id="q3"
          kicker="Teste-toi"
          question={
            <p>Pourquoi le prisonnier 1 n'a-t-il pas eu besoin de sa croyance (0,8 et 0,2) pour choisir ?</p>
          }
          options={[
            {
              text: <>Parce que les probabilités se compensent exactement.</>,
              explain: <>Non : il n'y a eu aucune compensation. Les probabilités n'ont tout simplement pas servi.</>,
            },
            {
              text: <>Parce que le prisonnier 2 connaît son propre type.</>,
              explain: (
                <>
                  C'est vrai, mais cela n'aide pas le prisonnier 1. Ce qui rend sa croyance inutile, c'est qu'il a une action
                  dominante.
                </>
              ),
            },
            {
              text: (
                <>
                  Parce que Confesser est dominante pour lui dans les deux matrices : le type de l'autre ne change rien à son
                  choix.
                </>
              ),
              correct: true,
              explain: (
                <>
                  Oui : une action meilleure dans <em>tous</em> les cas gagne avec n'importe quelles probabilités.
                </>
              ),
            },
          ]}
          explanation={
            <p>
              Les payoffs du prisonnier 1 sont les mêmes dans les deux matrices, et Confesser y est dominante. C'est un cas
              particulier : dans la bataille des sexes (§ 5), l'Homme n'aura pas d'action dominante, et sa croyance deviendra
              indispensable.
            </p>
          }
        />

        <Must n={3}>
          <Ul>
            <li>
              Écrire la deuxième matrice : retirer 4 au prisonnier 2 altruiste <strong>quand il confesse</strong> (−4 et −10).
            </li>
            <li>
              Résoudre <strong>type par type</strong> : égoïste → Confesser, altruiste → Se taire (deux actions dominantes).
            </li>
            <li>
              Écrire l'ENB en entier : (Confesser, (Confesser si égoïste, Se taire si altruiste)).
            </li>
            <li>
              Expliquer pourquoi la croyance ne sert pas ici : Confesser est dominante pour le prisonnier 1.
            </li>
          </Ul>
        </Must>
      </Section>

      {/* ============================================================ */}
      {/* § 4 — Les stratégies = règles d'action (slides 18, 19)        */}
      {/* ============================================================ */}
      <Section id="s4" kicker="§ 4" title="Les stratégies deviennent des règles d'action">
        <Lead>
          C'est le changement le plus important du chapitre, et la première source d'erreurs. Le mot « stratégie » s'enrichit
          encore une fois.
        </Lead>
        <Tbl
          left
          phone="cards"
          minW="min-w-[32rem]"
          head={["Chapitre", "Une stratégie, c'est…", "Exemple"]}
          rows={[
            [<strong key="1">B1 · jeux simultanés</strong>, "une action", "« Viande »"],
            [
              <strong key="1">B2.1 · jeux séquentiels</strong>,
              <span key="2">
                un <strong>plan d'action complet</strong> : une action pour chaque endroit de l'arbre où je pourrais devoir
                jouer
              </span>,
              "« H après U, B après D »",
            ],
            [
              <strong key="1">B4 · jeux bayésiens</strong>,
              <span key="2">
                une <strong>règle d'action</strong> : un plan d'action complet pour <strong>chacun de mes types possibles</strong>
              </span>,
              "« Rouge si T1, Blanc si T2 »",
            ],
          ]}
        />
        <Callout variant="definition" title="Stratégie dans un jeu bayésien (slides 18 et 19)">
          <p>
            Une stratégie est une <strong>règle d'action</strong>, et pas simplement un plan d'action. Une stratégie du joueur{" "}
            <M tex="i" /> spécifie un <strong>plan d'action complet pour chacun de ses types possibles</strong>.
          </p>
          <p className="mt-2">
            On la définit <strong>« comme si »</strong> le joueur devait la choisir <strong>avant d'apprendre son propre
            type</strong>.
          </p>
        </Callout>

        <Callout variant="intuition" title="Deux enveloppes sur la table">
          <p>
            Imagine que la <J2>Femme</J2> écrive ses consignes la veille du dîner, avant de savoir qui elle est. Elle prépare
            deux enveloppes : « si je suis T1, j'apporte… » et « si je suis T2, j'apporte… ». Le lendemain, elle apprend son
            type, ouvre <strong>la bonne enveloppe</strong> et fait ce qui est écrit.
          </p>
          <p className="mt-2">
            Sa <strong>stratégie</strong>, ce sont les <strong>deux</strong> enveloppes. Son <strong>action</strong>, c'est le
            contenu de celle qu'elle ouvre.
          </p>
        </Callout>

        <p>
          <strong>Mais la Femme connaît son type ! Pourquoi remplir l'enveloppe qui ne servira pas ?</strong> Parce que
          l'<J1>Homme</J1>, lui, ne connaît pas son type. Pour calculer son payoff attendu, il doit savoir ce que ferait T1{" "}
          <strong>et</strong> ce que ferait T2. C'est pour lui qu'on écrit les deux.
        </p>
        <RuleBuilder />

        <H4>
          Les stratégies du dîner <Slide n="18" />
        </H4>
        <Ul>
          <li>
            L'<J1>Homme</J1> n'a qu'un type possible : ses stratégies restent de simples actions. Il en a <strong>2</strong> :
            Viande, Poisson.
          </li>
          <li>
            La <J2>Femme</J2> a deux types possibles : ses stratégies sont des règles. Elle en a <strong>4</strong> : Rouge si T1
            et Rouge si T2 ; Rouge si T1 et Blanc si T2 ; Blanc si T1 et Rouge si T2 ; Blanc si T1 et Blanc si T2.
          </li>
        </Ul>

        <H4>
          Compter sans se tromper <HorsSlides />
        </H4>
        <p>
          Les slides comptent 2 et 4. Pour les autres cas, utilise la règle de B2.1 : on <strong>multiplie</strong> le nombre de
          choix d'une enveloppe à l'autre.
        </p>
        <RuleCounter />
        <FormulaBox
          label="Nombre de stratégies d'un joueur"
          tex="\underbrace{n \times n \times \dots \times n}_{k \text{ fois}} = n^{k}"
          caption={
            <>
              <M tex="n" /> = nombre d'actions, <M tex="k" /> = nombre de types possibles. Pour la Femme :{" "}
              <M tex="2^2 = 4" />. Pour l'Homme : <M tex="2^1 = 2" />.
            </>
          }
        />

        <Quiz
          scope="b4"
          id="q4"
          kicker="Teste-toi"
          question={
            <p>
              Un joueur peut être de 3 types (optimiste, neutre, pessimiste) et choisit entre 3 actions (A, B, C). Combien a-t-il
              de stratégies ?
            </p>
          }
          options={[
            {
              text: <>3 : une par action.</>,
              explain: (
                <>
                  C'est le réflexe de B1. Ici, une stratégie doit dire quoi faire <em>pour chaque type</em> : une seule action ne
                  suffit pas.
                </>
              ),
            },
            {
              text: <>9 : trois types fois trois actions.</>,
              explain: (
                <>
                  9, c'est le nombre de petits couples « type, action ». Une stratégie remplit les <strong>trois</strong>{" "}
                  enveloppes en même temps.
                </>
              ),
            },
            {
              text: <>27 : trois choix pour chacun des trois types.</>,
              correct: true,
              explain: (
                <>
                  Oui : 3 choix dans la première enveloppe × 3 dans la deuxième × 3 dans la troisième ={" "}
                  <M tex="3^3 = 27" />.
                </>
              ),
            },
          ]}
          explanation={
            <p>
              Une stratégie est une liste complète, par exemple « A si optimiste, C si neutre, A si pessimiste ». Il y a{" "}
              <M tex="3 \times 3 \times 3 = 27" /> listes possibles.
            </p>
          }
        />

        <Must n={4}>
          <Ul>
            <li>
              Stratégie = <strong>règle d'action</strong> = une action (un plan complet) pour <strong>chaque</strong> type
              possible, choisie « comme si » le joueur ne connaissait pas encore son type.
            </li>
            <li>
              « Rouge » n'est pas une stratégie de la Femme. « Rouge si T1, Blanc si T2 » en est une.
            </li>
            <li>L'Homme a 2 stratégies, la Femme en a 4.</li>
          </Ul>
        </Must>
      </Section>
    </>
  );
}
