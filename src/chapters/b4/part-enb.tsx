/*
 * Chapitre B4 (jeux bayésiens) — PartEnb, d'après le deck S9.
 * § 5 bataille des sexes bayésienne (slides 8-13) ·
 * § 6 équilibre de Nash bayésien : définition et recette (slides 13, 17, 19, 20) ·
 * § 7 forme étendue (slide 14).
 */

import { Section } from "@/components/course/ChapterShell";
import { Callout } from "@/components/course/Callout";
import { MB, FormulaBox } from "@/components/course/Math";
import { Quiz } from "@/components/course/Quiz";
import { PayoffMatrix } from "@/components/course/PayoffMatrix";
import { TheoryRef } from "@/components/course/TheoryRef";
import { BOS_T1, BOS_T2, MAN, WOMAN, type Matrix } from "./games";
import { CardGrid, H4, Hl, HorsSlides, J1, J2, JN, Lead, M, MatrixPair, Must, Profile, Slide, Steps, Tbl, Ul } from "./ui";
import { EnbSolver } from "./anim/EnbSolver";
import { BeliefExplorer } from "./anim/BeliefExplorer";
import { RuleMatrix } from "./anim/RuleMatrix";
import { TreeReader } from "./anim/TreeReader";

const cells = (m: Matrix): Array<Array<[number, number]>> => m.map((row) => row.map(([a, b]) => [a, b]));

export function PartEnb() {
  return (
    <>
      {/* ============================================================ */}
      {/* § 5 — La bataille des sexes bayésienne (slides 8 à 13)        */}
      {/* ============================================================ */}
      <Section id="s5" kicker="§ 5" title="La bataille des sexes bayésienne">
        <Lead>
          L'exemple central du chapitre. Cette fois, l'<J1>Homme</J1> n'a pas d'action dominante : il a vraiment besoin de sa{" "}
          <strong>croyance</strong>.
        </Lead>

        <H4>
          Le jeu de départ, quand tout est connu <Slide n="8" />
        </H4>
        <p>
          L'<J1>Homme</J1> cuisine Viande ou Poisson. La <J2>Femme</J2> apporte du vin Rouge ou Blanc. Chacun choisit{" "}
          <strong>sans connaître le choix de l'autre</strong>.
        </p>
        <PayoffMatrix
          rowPlayer="Homme"
          colPlayer="Femme"
          rows={[...MAN]}
          cols={[...WOMAN]}
          payoffs={cells(BOS_T1)}
          interactive
          caption="Slide 8 : la bataille des sexes à information complète."
        />
        <p>Lis la matrice avec des mots :</p>
        <Ul>
          <li>
            un repas mal assorti (Viande et Blanc, Poisson et Rouge) rapporte <strong>0</strong> à chacun ;
          </li>
          <li>
            un repas bien assorti plaît aux deux, mais l'<J1>Homme</J1> préfère la Viande (2 contre 1) et la <J2>Femme</J2>{" "}
            préfère le Poisson (2 contre 1).
          </li>
        </Ul>
        <p>
          C'est le jeu de B1, avec des payoffs <strong>divisés par deux</strong> (B1 écrivait 4 et 2). Aucune comparaison ne
          change : il y a deux équilibres de Nash en stratégies pures, (Viande, Rouge) et (Poisson, Blanc).{" "}
          <TheoryRef chapter="b1" section="s5" />
        </p>

        <H4>
          Deux types de Femme <Slide n="9 et 10" />
        </H4>
        <Ul>
          <li>
            <strong>T1</strong> a les goûts qu'on vient de voir : Rouge avec Viande, Blanc avec Poisson ;
          </li>
          <li>
            <strong>T2</strong> a les goûts inverses : <strong>Blanc avec Viande, Rouge avec Poisson</strong>.
          </li>
        </Ul>
        <p>
          L'Homme ne sait pas quel type il a invité. Il sait seulement que c'est T1 avec une probabilité de 50 % et T2 avec une
          probabilité de 50 %.
        </p>
        <MatrixPair>
          <PayoffMatrix
            rowPlayer="Homme"
            colPlayer="Femme"
            rows={[...MAN]}
            cols={[...WOMAN]}
            payoffs={cells(BOS_T1)}
            caption={
              <>
                Si la Femme est <strong>T1</strong> (50 %).
              </>
            }
          />
          <PayoffMatrix
            rowPlayer="Homme"
            colPlayer="Femme"
            rows={[...MAN]}
            cols={[...WOMAN]}
            payoffs={cells(BOS_T2)}
            caption={
              <>
                Si la Femme est <strong>T2</strong> (50 %).
              </>
            }
          />
        </MatrixPair>
        <p>
          Seuls les payoffs <J2>bleus</J2> changent. Pour l'Homme, rien ne bouge : il obtient toujours 2 avec (Viande, Rouge), 1
          avec (Poisson, Blanc) et 0 sinon. Ce qu'il ignore, c'est <strong>le vin qu'elle va apporter</strong>.
        </p>

        <H4>
          La méthode en trois étapes <Slide n="13" />
        </H4>
        <Steps
          items={[
            <p key="1">
              L'Homme n'a que deux stratégies : Viande ou Poisson. <strong>Prends-en une</strong>. C'est ton candidat.
            </p>,
            <p key="2">
              Trouve la meilleure réponse de la Femme à ce candidat, <strong>en fonction de son type</strong>. Tu obtiens une
              règle d'action.
            </p>,
            <p key="3">
              Vérifie si le candidat est une meilleure réponse de l'Homme <strong>à cette règle</strong>. Oui : c'est un
              équilibre. Non : rejeté. Recommence avec l'autre stratégie.
            </p>,
          ]}
        />
        <EnbSolver />

        <H4>
          Premier candidat, rédigé : Viande <Slide n="11" />
        </H4>
        <Steps
          items={[
            <div key="1">
              <p>
                <strong>La meilleure réponse de la Femme à Viande.</strong> Si elle est T1, Rouge lui donne 1 et Blanc 0 :{" "}
                elle choisit Rouge. Si elle est T2, Rouge lui donne 0 et Blanc 2 : elle choisit Blanc. Sa règle est donc{" "}
                <J2>(Rouge si T1, Blanc si T2)</J2>.
              </p>
            </div>,
            <div key="2">
              <p>
                <strong>Le payoff attendu de l'Homme face à cette règle.</strong> S'il joue Viande, il obtient 2 si elle est T1
                et 0 si elle est T2. S'il joue Poisson, il obtient 0 si elle est T1 et 1 si elle est T2 :
              </p>
              <MB tex="\begin{aligned} E[\text{Viande}] &= 0{,}5 \times 2 + 0{,}5 \times 0 = 1 \\ E[\text{Poisson}] &= 0{,}5 \times 0 + 0{,}5 \times 1 = 0{,}5 \end{aligned}" />
              <p className="text-[13.5px] text-muted-foreground">
                <M tex="E[\text{Viande}]" /> se lit « payoff attendu de l'Homme s'il joue Viande ».
              </p>
            </div>,
            <div key="3">
              <p>
                <strong>La comparaison.</strong> Comme <M tex="1 > 0{,}5" />, la meilleure réponse de l'Homme est Viande. C'est
                bien le candidat de départ : personne ne veut changer.
              </p>
            </div>,
          ]}
        />
        <Callout variant="retiens" title="Un équilibre de Nash bayésien trouvé (slide 11)">
          <Profile>
            ( <span className="text-rose-700">Viande</span> ,{" "}
            <span className="text-sky-700">(Rouge si T1, Blanc si T2)</span> )
          </Profile>
          <p className="text-[14px]">
            Petite coquille dans le slide 11 : il écrit « (Man, (Red if T1 and White if T2)) ». Il faut lire « Meat »
            (Viande) à la place de « Man ».
          </p>
        </Callout>

        <Callout variant="attention" title="Quand tu testes Poisson, ne change pas la règle de la Femme">
          <p>
            L'erreur classique, c'est d'écrire : « si l'Homme joue Poisson, la Femme T1 apportera du Blanc, donc il aura 1 ».{" "}
            <strong>C'est faux.</strong> Les deux choisissent en même temps : la Femme ne voit pas le plat, elle ne peut pas
            adapter son vin. Pour tester une déviation, on garde la stratégie de l'autre <strong>fixe</strong>, exactement comme
            pour un équilibre de Nash en B1.
          </p>
        </Callout>

        <H4>
          Deuxième candidat, rédigé : Poisson <Slide n="12" />
        </H4>
        <Steps
          items={[
            <div key="1">
              <p>
                <strong>La meilleure réponse de la Femme à Poisson.</strong> Si elle est T1 : Blanc <M tex="(2 > 0)" />. Si elle
                est T2 : Rouge <M tex="(1 > 0)" />. Sa règle est donc <J2>(Blanc si T1, Rouge si T2)</J2>.
              </p>
            </div>,
            <div key="2">
              <p>
                <strong>Le payoff attendu de l'Homme face à cette règle.</strong>
              </p>
              <MB tex="\begin{aligned} E[\text{Viande}] &= 0{,}5 \times 0 + 0{,}5 \times 2 = 1 \\ E[\text{Poisson}] &= 0{,}5 \times 1 + 0{,}5 \times 0 = 0{,}5 \end{aligned}" />
            </div>,
            <div key="3">
              <p>
                <strong>La comparaison.</strong> Comme <M tex="1 > 0{,}5" />, la meilleure réponse de l'Homme est{" "}
                <strong>Viande, pas Poisson</strong>. Le candidat est rejeté : (Poisson, (Blanc si T1, Rouge si T2)){" "}
                <strong>n'est pas</strong> un équilibre de Nash bayésien.
              </p>
            </div>,
          ]}
        />
        <Callout variant="intuition" title="Que doit donc cuisiner l'Homme ?">
          <p>
            <strong>De la viande.</strong> Une fois sur deux, le vin sera Rouge et il aura son repas préféré (2). Une fois sur
            deux, le vin sera Blanc et il aura 0. En moyenne : 1. Avec du poisson, il n'aurait que 0,5 en moyenne.
          </p>
          <p className="mt-2">
            Remarque le changement par rapport à B1 : quand tout était connu, le jeu avait <strong>deux</strong> équilibres en
            stratégies pures. Avec le doute, il n'en reste <strong>qu'un</strong>.
          </p>
        </Callout>

        <H4>
          Et si l'Homme avait une autre croyance ? <HorsSlides />
        </H4>
        <p>
          La réponse dépend des probabilités : elles font partie du jeu. Fais varier <M tex="p" />, la probabilité que la Femme
          soit T1. Avec <M tex="p = 1" />, on est sûr qu'elle est T1 et on retrouve le jeu de départ, avec ses deux équilibres.
        </p>
        <BeliefExplorer />

        <Quiz
          scope="b4"
          id="q5"
          kicker="Teste-toi"
          question={
            <p>
              Supposons que la Femme soit T1 avec une probabilité de 0,9. Le profil (Viande, (Rouge si T1, Blanc si T2)) est-il
              encore un ENB ?
            </p>
          }
          options={[
            {
              text: <>Oui : E[Viande] = 0,9 × 2 = 1,8 et E[Poisson] = 0,1 × 1 = 0,1.</>,
              correct: true,
              explain: <>Oui : plus T1 est probable, plus l'Homme a de chances d'avoir du Rouge avec sa Viande.</>,
            },
            {
              text: <>Non : avec une autre probabilité, la Femme change de meilleure réponse.</>,
              explain: (
                <>
                  La Femme connaît son type : elle compare des payoffs certains. Sa règle ne dépend <strong>pas</strong> de la
                  croyance de l'Homme.
                </>
              ),
            },
            {
              text: <>On ne peut pas le dire sans connaître le vrai type de la Femme.</>,
              explain: (
                <>
                  Un équilibre se vérifie avec la <strong>croyance</strong> (les probabilités), pas avec le résultat du tirage.
                </>
              ),
            },
          ]}
          explanation={
            <p>
              La règle de la Femme reste (Rouge si T1, Blanc si T2). L'Homme compare <M tex="0{,}9 \times 2 = 1{,}8" /> et{" "}
              <M tex="0{,}1 \times 1 = 0{,}1" /> : il garde Viande. L'équilibre tient même mieux qu'avec 50/50.
            </p>
          }
        />

        <Must n={5}>
          <Ul>
            <li>
              La méthode : fixer un choix de l'Homme, trouver la meilleure réponse de la Femme <strong>pour chaque type</strong>,
              puis vérifier avec les <strong>payoffs attendus</strong> de l'Homme.
            </li>
            <li>
              Candidat Viande : <M tex="1 > 0{,}5" />, donc (Viande, (Rouge si T1, Blanc si T2)) est un ENB.
            </li>
            <li>
              Candidat Poisson : <M tex="1 > 0{,}5" /> en faveur de Viande, donc (Poisson, (Blanc si T1, Rouge si T2)) n'est pas
              un ENB.
            </li>
            <li>Pendant le test, la règle de l'autre joueur reste fixe.</li>
          </Ul>
        </Must>
      </Section>

      {/* ============================================================ */}
      {/* § 6 — L'ENB : définition et recette (slides 13, 17, 19, 20)   */}
      {/* ============================================================ */}
      <Section id="s6" kicker="§ 6" title="L'équilibre de Nash bayésien (ENB)">
        <Lead>
          Tu as déjà trouvé deux ENB, aux § 3 et 5. Il reste à écrire la <strong>définition exacte</strong> et à la comprendre
          mot par mot.
        </Lead>

        <Callout variant="definition" title="Équilibre de Nash bayésien (slide 19)">
          <p>
            Un profil de stratégies est un <strong>équilibre de Nash bayésien (ENB)</strong> si ses stratégies sont des{" "}
            <strong>meilleures réponses mutuelles</strong>.
          </p>
          <p className="mt-2">C'est le concept de solution des jeux bayésiens simultanés.</p>
        </Callout>

        <H4>
          Que veut dire « meilleure réponse » ici ? <Slide n="20" />
        </H4>
        <p>Le slide 20 répond en une seule longue phrase :</p>
        <p className="my-3 rounded-xl border-l-4 border-indigo-300 bg-muted/40 px-4 py-3 italic">
          Dans le profil (S₁, S₂), la stratégie S₁ est une meilleure réponse à S₂ si les actions prévues par S₁ pour le type du
          joueur 1 maximisent les payoffs attendus de 1, étant donné la croyance de 1 sur le type de 2, et étant donné la règle
          d'action de 2.
        </p>
        <p>Découpons-la en quatre morceaux, avec l'Homme dans le rôle du joueur 1 :</p>
        <Tbl
          left
          phone="cards"
          minW="min-w-[36rem]"
          head={["Le morceau", "En clair", "Pour l'Homme (§ 5)"]}
          rows={[
            [
              <strong key="1">« les actions prévues par S₁ pour le type du joueur 1 »</strong>,
              "on vérifie l'action de chaque type, un type à la fois",
              "un seul type : on vérifie Viande",
            ],
            [
              <strong key="1">« maximisent les payoffs attendus »</strong>,
              "aucune autre action ne rapporte plus en moyenne",
              <M key="3" tex="1 > 0{,}5" />,
            ],
            [
              <strong key="1">« étant donné la croyance de 1 sur le type de 2 »</strong>,
              "les poids de la moyenne",
              "50 % et 50 %",
            ],
            [
              <strong key="1">« étant donné la règle d'action de 2 »</strong>,
              "dans chaque matrice, cette règle dit quelle colonne regarder",
              "Rouge si T1, Blanc si T2",
            ],
          ]}
        />
        <FormulaBox
          label="Le payoff attendu du joueur non informé"
          tex="\begin{aligned} E[u_1(a)] ={}& P(T_1) \times u_1\big(a,\, s_2(T_1)\big) \\ &+ P(T_2) \times u_1\big(a,\, s_2(T_2)\big) \end{aligned}"
          caption={
            <>
              <M tex="a" /> = l'action de l'Homme qu'on teste. <M tex="P(T_1)" /> = la probabilité que la Femme soit T1.{" "}
              <M tex="s_2(T_1)" /> = le vin prévu par la règle de la Femme si elle est T1. <M tex="u_1(\dots)" /> = le payoff de
              l'Homme dans cette case. En mots : une case par matrice, pondérée par sa probabilité.
            </>
          }
        />
        <p>
          <strong>Et pour la Femme ?</strong> C'est la même définition, en plus simple. L'Homme n'a qu'un type possible : la
          croyance de la Femme est de 100 %, il n'y a rien à moyenner. On vérifie chaque type séparément, dans sa matrice : T1,
          puis T2.
        </p>

        <H4>
          Un concept nouveau ou pas ? <Slide n="17 et 20" />
        </H4>
        <p>
          Le slide 17 présente l'ENB comme un <em>raffinement</em> de l'équilibre de Nash. Le slide 20 dit que c'est{" "}
          <em>« simplement l'équilibre de Nash habituel : des meilleures réponses mutuelles »</em>. Les deux phrases vont
          ensemble :
        </p>
        <CardGrid
          items={[
            {
              tag: "Ce qui ne change pas",
              title: "La définition",
              body: <>Des meilleures réponses mutuelles : personne ne gagne à changer seul de stratégie.</>,
            },
            {
              tag: "Ce qui change",
              title: "Les objets",
              body: (
                <>
                  Les stratégies sont plus « complexes » (des <strong>règles d'action</strong>) et les payoffs comparés sont des{" "}
                  <strong>payoffs attendus</strong>.
                </>
              ),
            },
          ]}
        />
        <p>
          La preuve en image <HorsSlides /> : on peut écrire le dîner comme une matrice ordinaire, avec{" "}
          <strong>une colonne par règle</strong> de la Femme. La méthode de B1 y retrouve notre ENB.
        </p>
        <RuleMatrix />
        <p className="text-[14.5px] text-muted-foreground">
          Cette matrice contient toutes les stratégies pures : (Viande, (Rouge si T1, Blanc si T2)) est donc le{" "}
          <strong>seul</strong> ENB en stratégies pures. Le deck ne traite pas les stratégies mixtes dans les jeux bayésiens.
        </p>

        <H4>La recette pour l'examen</H4>
        <Steps
          items={[
            <p key="1">
              Écris <strong>une matrice par type</strong> du joueur informé, et sa probabilité à côté.
            </p>,
            <p key="2">
              Choisis un <strong>candidat</strong> : une stratégie du joueur non informé.
            </p>,
            <p key="3">
              Joueur informé : pour <strong>chaque type</strong>, dans sa matrice, à la ligne du candidat, prends son plus grand
              payoff. Écris la règle <strong>complète</strong>.
            </p>,
            <p key="4">
              Joueur non informé : face à cette règle, calcule le <strong>payoff attendu de chacune de ses actions</strong> (une
              case par matrice, pondérée par sa probabilité).
            </p>,
            <p key="5">
              Le candidat a le payoff attendu le plus grand ? <strong>C'est un ENB.</strong> Sinon, il est rejeté.
            </p>,
            <p key="6">
              Recommence avec <strong>chaque</strong> candidat : il peut y avoir plusieurs ENB, ou aucun en stratégies pures.
            </p>,
          ]}
        />
        <Callout variant="methode" title="Le raccourci : cherche d'abord les actions dominantes">
          <p>
            Si chaque type du joueur informé a une action dominante, sa règle est la même face à tous les candidats. Il ne reste
            qu'un calcul à faire. Et si le joueur non informé a lui aussi une action dominante, il n'y a même pas de moyenne à
            calculer : c'est le cas du dilemme du prisonnier (§ 3).
          </p>
        </Callout>

        <H4>
          Simultané ou séquentiel ? <Slide n="17" />
        </H4>
        <p>Jusqu'ici, tous nos jeux bayésiens étaient simultanés. Le cours commence par là parce que c'est plus simple :</p>
        <Tbl
          head={["", "Jeu bayésien simultané (statique)", "Jeu bayésien séquentiel (dynamique)"]}
          rows={[
            [<strong key="1">Qui joue quand ?</strong>, "en même temps", "l'un après l'autre"],
            [
              <strong key="1">Peut-on révéler ou cacher son type ?</strong>,
              "non : personne ne voit l'action de l'autre avant de jouer",
              "oui : une action observée peut trahir le type",
            ],
            [<strong key="1">Dans ce chapitre</strong>, "§ 3 à 7", "§ 8 : le screening"],
          ]}
        />

        <Quiz
          scope="b4"
          id="q6"
          kicker="Teste-toi"
          question={<p>Quelle affirmation est correcte ?</p>}
          options={[
            {
              text: <>L'ENB remplace l'équilibre de Nash : les meilleures réponses ne comptent plus.</>,
              explain: (
                <>
                  Au contraire : l'ENB <em>est</em> un équilibre de Nash, c'est-à-dire des meilleures réponses mutuelles.
                </>
              ),
            },
            {
              text: <>Dans un ENB, le joueur informé calcule une moyenne sur son propre type.</>,
              explain: (
                <>
                  Non : il <em>connaît</em> son type. Il compare des payoffs certains, dans une seule matrice.
                </>
              ),
            },
            {
              text: (
                <>
                  L'ENB est un équilibre de Nash où le joueur non informé compare des payoffs attendus, calculés avec sa croyance.
                </>
              ),
              correct: true,
              explain: <>Oui : des meilleures réponses mutuelles + des moyennes pondérées par la croyance.</>,
            },
          ]}
          explanation={
            <p>
              C'est le joueur <em>non informé</em> qui fait des moyennes, parce qu'il ne connaît pas le type de l'autre. Le joueur
              informé, lui, compare des payoffs certains, type par type.
            </p>
          }
        />

        <Must n={6}>
          <Ul>
            <li>
              <strong>ENB</strong> : un profil dont les stratégies sont des <strong>meilleures réponses mutuelles</strong>.
            </li>
            <li>
              Une meilleure réponse maximise le <strong>payoff attendu</strong>, étant donné sa <strong>croyance</strong> et la{" "}
              <strong>règle d'action</strong> de l'autre.
            </li>
            <li>
              <Hl>Une case par matrice, pondérée par sa probabilité</Hl> : c'est tout le calcul du joueur non informé.
            </li>
            <li>Teste tous les candidats, et écris toujours la règle complète.</li>
          </Ul>
        </Must>
      </Section>

      {/* ============================================================ */}
      {/* § 7 — La forme étendue (slide 14)                             */}
      {/* ============================================================ */}
      <Section id="s7" kicker="§ 7" title="La forme étendue : dessiner l'incertitude">
        <Lead>
          Dessiner l'arbre oblige à répondre à une question précise : <strong>qui sait quoi, au moment de jouer ?</strong> C'est
          le meilleur moyen de vérifier que tu as compris.
        </Lead>
        <p>Deux rappels de B2.1 suffisent :</p>
        <Ul>
          <li>
            un <strong>ensemble d'information</strong> regroupe les nœuds qu'un joueur <strong>ne sait pas distinguer</strong>{" "}
            au moment de jouer. On les relie par un trait en pointillé ;
          </li>
          <li>
            à tous les nœuds d'un même ensemble d'information, le joueur choisit forcément <strong>la même action</strong>.{" "}
            <TheoryRef chapter="bseq" section="s7" />
          </li>
        </Ul>
        <p>
          L'<J1>Homme</J1> et la <J2>Femme</J2> jouent en même temps, mais il faut bien en dessiner un au-dessus de l'autre. Ce
          n'est pas grave : c'est le pointillé qui dit que la Femme <strong>ne voit pas</strong> le plat. Avance étape par
          étape :
        </p>
        <TreeReader />

        <H4>Compter les stratégies sur l'arbre</H4>
        <Tbl
          head={["Joueur", "Ensembles d'information", "Actions dans chacun", "Stratégies"]}
          rows={[
            [<JN key="1">Nature</JN>, "—", "tire T1 ou T2", "aucune : c'est un tirage au sort"],
            [
              <J1 key="1">Homme</J1>,
              <span key="2">
                <strong>1</strong> (il traverse les deux mondes)
              </span>,
              "2",
              <strong key="4">2</strong>,
            ],
            [
              <J2 key="1">Femme</J2>,
              <span key="2">
                <strong>2</strong> (un par type)
              </span>,
              "2",
              <strong key="4">2 × 2 = 4</strong>,
            ],
          ]}
        />
        <p>
          On retrouve le § 4 : « un plan d'action complet spécifie l'action choisie dans <strong>chaque ensemble
          d'information</strong> » (slide 19).
        </p>

        <Quiz
          scope="b4"
          id="q7"
          kicker="Teste-toi"
          question={
            <p>
              Dans l'arbre, pourquoi le pointillé de l'Homme relie-t-il les deux mondes (T1 et T2), alors que ceux de la Femme
              restent chacun dans un seul monde ?
            </p>
          }
          options={[
            {
              text: <>Parce que l'Homme ignore le type tiré par la Nature, alors que la Femme le connaît.</>,
              correct: true,
              explain: <>Oui : l'Homme ne distingue pas les deux mondes, la Femme les distingue.</>,
            },
            {
              text: <>Parce que l'Homme joue avant la Femme.</>,
              explain: (
                <>
                  L'ordre du dessin est une convention : ils jouent en même temps. Un pointillé ne parle pas de l'ordre, il parle
                  de ce que le joueur <strong>sait</strong>.
                </>
              ),
            },
            {
              text: <>Parce que l'Homme a moins d'actions que la Femme.</>,
              explain: <>Ils ont chacun 2 actions. La différence vient de l'information.</>,
            },
          ]}
          explanation={
            <p>
              L'Homme ne sait pas si la Nature a tiré T1 ou T2 : ses deux nœuds sont reliés. La Femme connaît son type : rien ne
              relie la gauche et la droite. Mais dans chaque monde, ses deux nœuds sont reliés, parce qu'elle ne voit pas le plat.
            </p>
          }
        />

        <Must n={7}>
          <Ul>
            <li>
              L'arbre commence par la <JN>Nature</JN>, qui tire le type, avec ses probabilités sur les branches.
            </li>
            <li>
              L'<J1>Homme</J1> : <strong>un</strong> ensemble d'information (il ignore le type), donc 2 stratégies.
            </li>
            <li>
              La <J2>Femme</J2> : <strong>deux</strong> ensembles d'information (elle connaît son type, pas le plat), donc 4
              stratégies.
            </li>
            <li>Savoir redessiner l'arbre du slide 14 avec ses payoffs.</li>
          </Ul>
        </Must>
      </Section>
    </>
  );
}
