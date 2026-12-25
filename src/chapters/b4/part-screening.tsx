/*
 * Chapitre B4 (jeux bayésiens) — PartScreening, d'après le deck S9.
 * § 8 le screening de la compagnie aérienne (slides 21 à 35) : idée et ordre
 * du jeu, données, discrimination parfaite, contraintes, menu optimal, coût de
 * l'asymétrie d'information, menus à un seul billet, choix selon λ, arbre,
 * résumé du cours.
 */

import { Section } from "@/components/course/ChapterShell";
import { Callout } from "@/components/course/Callout";
import { MB, FormulaBox } from "@/components/course/Math";
import { Quiz } from "@/components/course/Quiz";
import { TheoryRef } from "@/components/course/TheoryRef";
import {
  CardGrid,
  Derivation,
  H4,
  Hl,
  HorsSlides,
  J1,
  J2,
  JN,
  Lead,
  M,
  Must,
  Slide,
  Steps,
  Sub,
  Tbl,
  Ul,
} from "./ui";
import { MenuBuilder } from "./anim/MenuBuilder";
import { MenuBattle } from "./anim/MenuBattle";
import { ScreeningTree } from "./anim/ScreeningTree";

export function PartScreening() {
  return (
    <Section id="s8" kicker="§ 8" title="Le screening : faire parler l'information">
      <Lead>
        Dernière case de la carte : un jeu bayésien où l'on joue <strong>l'un après l'autre</strong>. Une compagnie aérienne ne
        sait pas combien chaque voyageur est prêt à payer. Elle va le découvrir <strong>sans lui poser la question</strong>.
      </Lead>
      <p>
        C'est le paragraphe le plus long du chapitre. Il suit toujours la même histoire, en trois temps :{" "}
        <strong>le rêve</strong> de la compagnie (points 2 et 3), <strong>le problème et le menu</strong> qui le contourne
        (points 4 à 7), puis <strong>le choix final</strong> entre plusieurs menus (points 8 à 11).
      </p>

      {/* ------------------------------ 1 ------------------------------ */}
      <H4>
        1 · L'idée : laisser le client se trahir <Slide n="35" />
      </H4>
      <p>
        Si la compagnie demande « es-tu prêt·e à payer cher ? », tout le monde répond non. Alors elle ne demande rien. Elle
        propose <strong>plusieurs billets différents</strong>. En choisissant son billet, chaque voyageur montre lui-même qui il
        est.
      </p>
      <Callout variant="definition" title="Screening et auto-sélection (slide 35)">
        <p>
          Dans un jeu de <strong>screening</strong> (« filtrage »), le joueur <strong>le moins informé</strong> conçoit plusieurs
          offres, une par type : c'est le <strong>menu</strong>. Il les conçoit pour que le joueur informé choisisse{" "}
          <strong>de lui-même</strong> l'offre prévue pour son type. On appelle cela l'<strong>auto-sélection</strong>.
        </p>
        <p className="mt-2">
          Le choix du client comble, au moins en partie, le manque d'information de la compagnie.
        </p>
      </Callout>
      <p>L'ordre du jeu :</p>
      <Steps
        items={[
          <p key="1">
            La <JN>Nature</JN> tire le type du joueur 2, le <J2>voyageur</J2>. Il apprend son type.
          </p>,
          <p key="2">
            Le joueur 1, la <J1>compagnie</J1>, ne connaît pas ce type. Elle propose un menu.
          </p>,
          <p key="3">
            Le <J2>voyageur</J2> voit le menu et choisit dedans.
          </p>,
        ]}
      />

      {/* ------------------------------ 2 ------------------------------ */}
      <H4>
        2 · Les données <Slide n="23" />
      </H4>
      <p>
        La compagnie vend des sièges <strong>Premium (P)</strong> et des sièges <strong>Économie (E)</strong>. Il y a deux types
        de voyageurs : <strong>Affaires</strong> (B, pour <em>business</em>) et <strong>Touriste</strong> (T).
      </p>
      <Tbl
        head={["En euros", "Premium (P)", "Économie (E)"]}
        rows={[
          ["Coût de production, par passager", "150", "100"],
          [
            <span key="b">
              Disposition à payer du voyageur <strong>Affaires</strong>
            </span>,
            <strong key="1">700</strong>,
            <strong key="2">400</strong>,
          ],
          [
            <span key="t">
              Disposition à payer du <strong>Touriste</strong>
            </span>,
            <strong key="1">220</strong>,
            <strong key="2">200</strong>,
          ],
        ]}
      />
      <Ul>
        <li>
          La <strong>disposition à payer (DAP)</strong> est le prix maximum que le voyageur accepte de payer.
        </li>
        <li>
          Son <strong>surplus</strong> est ce qu'il gagne dans l'affaire : <strong>surplus = DAP − prix</strong>.
        </li>
        <li>
          Sa règle de choix : il prend le billet qui lui laisse <strong>le plus grand surplus</strong>. Si tous les surplus sont
          négatifs, il ne part pas (surplus 0).
        </li>
        <li>
          <M tex="\lambda" /> (« lambda ») est la <strong>part de voyageurs Affaires</strong>. La part de Touristes est donc{" "}
          <M tex="1 - \lambda" />. C'est la croyance de la compagnie.
        </li>
      </Ul>
      <Callout variant="intuition" title="Le chiffre qui rend tout possible">
        <p>
          Combien chaque type paierait-il <strong>en plus</strong> pour passer de l'Économie au Premium ? Le voyageur Affaires :
          700 − 400 = <strong>300 €</strong>. Le Touriste : 220 − 200 = <strong>20 €</strong> seulement. Le confort du Premium
          compte beaucoup pour l'un, presque pas pour l'autre. C'est grâce à cette différence qu'on pourra les séparer.
        </p>
      </Callout>

      {/* ------------------------------ 3 ------------------------------ */}
      <H4>
        3 · Le rêve : la discrimination parfaite <Slide n="24 et 25" />
      </H4>
      <p>
        Imaginons d'abord que la compagnie <strong>reconnaisse</strong> chaque voyageur, et qu'elle ait le droit de lui fixer un
        prix à lui. C'est le point de comparaison (<em>benchmark</em>). Elle fait alors payer à chacun sa DAP. Le profit maximal
        par passager vaut <strong>DAP − coût</strong> :
      </p>
      <Tbl
        head={["Profit par passager", "Premium (P)", "Économie (E)", "On lui vend…"]}
        rows={[
          [
            <strong key="1">Affaires (B)</strong>,
            <span key="2">
              700 − 150 = <span className="font-bold text-emerald-700">550</span>
            </span>,
            "400 − 100 = 300",
            "Premium, 700 €",
          ],
          [
            <strong key="1">Touriste (T)</strong>,
            "220 − 150 = 70",
            <span key="3">
              200 − 100 = <span className="font-bold text-emerald-700">100</span>
            </span>,
            "Économie, 200 €",
          ],
        ]}
        caption="Attention : le Touriste rapporte plus avec l'Économie (100) qu'avec le Premium (70), même s'il paierait 20 € de plus pour le Premium. Le siège Premium coûte 50 € de plus à produire."
      />
      <p>
        On additionne, avec le poids de chaque type. C'est le profit moyen <strong>par client potentiel</strong> :
      </p>
      <Derivation
        rows={[
          {
            tex: "\\Pi_{\\text{perf}} = 550\\,\\lambda + 100\\,(1-\\lambda)",
            why: "une part λ rapporte 550, une part 1 − λ rapporte 100",
          },
          { tex: "\\Pi_{\\text{perf}} = 550\\,\\lambda + 100 - 100\\,\\lambda", why: "on développe" },
          { tex: "\\Pi_{\\text{perf}} = 100 + 450\\,\\lambda", why: "550 λ − 100 λ = 450 λ" },
        ]}
      />
      <Callout variant="attention" title="« Juste en dessous » de 700">
        <p>
          À 700 € pile, le voyageur Affaires a un surplus de 0 : acheter ou ne pas acheter, c'est pareil pour lui. Les slides
          disent donc <em>just under 700</em> : à 699 €, il achète. Pour simplifier, on écrit 700 et on suppose qu'il achète.
          C'est la même chose pour tous les prix de ce paragraphe.
        </p>
      </Callout>

      {/* ------------------------------ 4 ------------------------------ */}
      <H4>
        4 · Le problème : tout le monde se déguise en touriste <Slide n="26" />
      </H4>
      <p>
        En réalité, la compagnie ne reconnaît personne. Supposons qu'elle affiche quand même les prix du rêve : Premium à 700 €,
        Économie à 200 €. Que fait chaque voyageur ?
      </p>
      <Tbl
        phone={(rows) => ({
          head: ["Surplus", "Premium (700 €)", "Économie (200 €)"],
          rows: rows.map((r) => [
            <>
              {r[0]}
              <Sub>choisit : {r[3]}</Sub>
            </>,
            r[1],
            r[2],
          ]),
        })}
        head={["Surplus", "Premium (700 €)", "Économie (200 €)", "Il choisit"]}
        rows={[
          [
            <strong key="1">Affaires (B)</strong>,
            "700 − 700 = 0",
            <span key="3" className="font-bold text-emerald-700">
              400 − 200 = 200
            </span>,
            "Économie !",
          ],
          [
            <strong key="1">Touriste (T)</strong>,
            "220 − 700 = −480",
            <span key="3" className="font-bold text-emerald-700">
              200 − 200 = 0
            </span>,
            "Économie",
          ],
        ]}
      />
      <p>
        Le voyageur Affaires <strong>se fait passer pour un touriste</strong>, parce qu'il y gagne 200 €. Tout le monde achète
        l'Économie, et la compagnie ne gagne que 200 − 100 = 100 € par client. Le rêve s'écroule.
      </p>

      {/* ------------------------------ 5 ------------------------------ */}
      <H4>
        5 · Les quatre contraintes d'un bon menu <Slide n="27 et 28" />
      </H4>
      <p>
        La compagnie doit donc choisir ses deux prix plus finement. On note <M tex="y" /> le prix du{" "}
        <strong>Premium</strong> et <M tex="x" /> le prix de l'<strong>Économie</strong>. Le menu s'écrit{" "}
        <M tex="(y, x)" />. Pour que chacun prenne « son » billet, il faut deux familles de contraintes :
      </p>
      <CardGrid
        items={[
          {
            tag: "IC · incentive compatibility",
            title: "Compatibilité aux incitants",
            body: (
              <>
                Chaque type préfère <strong>son</strong> billet à <strong>celui de l'autre type</strong>. Personne n'a envie de
                se déguiser.
              </>
            ),
          },
          {
            tag: "IR · individual rationality (ou participation, PC)",
            title: "Rationalité individuelle",
            body: (
              <>
                Chaque type préfère <strong>son</strong> billet à <strong>ne rien acheter</strong>. Personne ne reste chez lui.
              </>
            ),
          },
        ]}
      />
      <p>
        Ce sont les deux familles de contraintes de B2.2 : participation et compatibilité aux incitants.{" "}
        <TheoryRef chapter="b2" section="sec-cas3" />
      </p>
      <p className="text-sm text-muted-foreground">
        Les abréviations changent d'un document à l'autre, pas les idées : <strong>IC et IR</strong> ici (slides en anglais),{" "}
        <strong>CI et CP</strong> en B2.2, <strong>CI et RI</strong> dans le TP4.
      </p>
      <p>
        Deux types et deux familles, cela fait <strong>quatre contraintes</strong> :
      </p>
      <Tbl
        phone="cards"
        minW="min-w-[38rem]"
        head={["Contrainte", "Ce qu'elle dit", "En surplus", "Ce qui revient à"]}
        rows={[
          [
            <strong key="1">IC Touriste</strong>,
            "je préfère l'Économie au Premium",
            <M key="3" tex="220 - y \le 200 - x" />,
            <M key="4" tex="y - x \ge 20" />,
          ],
          [
            <strong key="1">IC Affaires</strong>,
            "je préfère le Premium à l'Économie",
            <M key="3" tex="700 - y \ge 400 - x" />,
            <M key="4" tex="y - x \le 300" />,
          ],
          [
            <strong key="1">IR Touriste</strong>,
            "je préfère l'Économie à ne pas partir",
            <M key="3" tex="200 - x \ge 0" />,
            <M key="4" tex="x \le 200" />,
          ],
          [
            <strong key="1">IR Affaires</strong>,
            "je préfère le Premium à ne pas partir",
            <M key="3" tex="700 - y \ge 0" />,
            <M key="4" tex="y \le 700" />,
          ],
        ]}
        caption="Les slides donnent l'inégalité « en surplus ». La dernière dit la même chose, réarrangée."
      />
      <Callout variant="methode" title="D'où vient la dernière inégalité ?">
        <p>Exemple avec IC Affaires. On ajoute y des deux côtés, puis on retire 400 des deux côtés :</p>
        <MB tex="\begin{aligned} & 700 - y \ge 400 - x \\ \iff\; & 700 \ge 400 + y - x \\ \iff\; & 300 \ge y - x \end{aligned}" />
        <p>
          En mots : l'<strong>écart de prix</strong> <M tex="y - x" /> est le supplément à payer pour passer en Premium. Le
          voyageur Affaires accepte jusqu'à 300 €. Le Touriste n'accepterait que 20 €.{" "}
          <Hl>Un écart entre 20 et 300 sépare donc les deux types.</Hl>
        </p>
      </Callout>
      <p>
        Les quatre contraintes doivent être respectées <strong>toutes en même temps</strong> (slide 28). Cherche maintenant le
        meilleur menu toi-même :
      </p>
      <MenuBuilder />
      <Quiz
        scope="b4"
        id="q9"
        kicker="Teste-toi"
        question={
          <p>
            Voici trois menus (prix du Premium, prix de l'Économie). Lequel sépare les deux types de voyageurs ?
          </p>
        }
        options={[
          {
            text: <>(700, 200)</>,
            explain: (
              <>
                L'écart est de 500, bien plus que 300 : le voyageur Affaires préfère l'Économie. <em>IC Affaires</em> n'est pas
                respectée.
              </>
            ),
          },
          {
            text: <>(450, 190)</>,
            correct: true,
            explain: (
              <>
                Oui. L'écart est de 260 : entre 20 et 300. Et 190 ≤ 200, 450 ≤ 700. Les quatre contraintes sont respectées.
              </>
            ),
          },
          {
            text: <>(210, 200)</>,
            explain: (
              <>
                L'écart n'est que de 10 : même le Touriste passe en Premium (surplus de 220 − 210 = 10, contre 0).{" "}
                <em>IC Touriste</em> n'est pas respectée.
              </>
            ),
          },
        ]}
        explanation={
          <p>
            Regarde d'abord l'écart <M tex="y - x" /> : il doit être entre 20 et 300. Vérifie ensuite les deux plafonds :{" "}
            <M tex="x \le 200" /> et <M tex="y \le 700" />.
          </p>
        }
      />

      {/* ------------------------------ 6 ------------------------------ */}
      <H4>
        6 · Le meilleur menu qui sépare <Slide n="29 et 30" />
      </H4>
      <p>
        Si les types se séparent, une part λ des clients achète le Premium (marge <M tex="y - 150" />) et le reste achète
        l'Économie (marge <M tex="x - 100" />). On réécrit le profit moyen pour voir <strong>ce qu'il faut augmenter</strong> :
      </p>
      <Derivation
        rows={[
          {
            tex: "\\Pi_{\\text{scr}} = \\lambda\\,(y - 150) + (1-\\lambda)\\,(x - 100)",
            why: "la moyenne des deux marges",
          },
          {
            tex: "\\Pi_{\\text{scr}} = \\lambda\\,(y - 150) + (x - 100) - \\lambda\\,(x - 100)",
            why: "on développe (1 − λ)(x − 100)",
          },
          {
            tex: "\\Pi_{\\text{scr}} = (x - 100) + \\lambda\\,(y - x - 50)",
            why: "on regroupe les termes en λ : −150 + 100 = −50",
          },
        ]}
      />
      <p>
        Cette dernière forme se lit très bien : le profit monte quand <M tex="x" /> monte, et il monte quand l'écart{" "}
        <M tex="y - x" /> monte. On pousse donc ces deux nombres <strong>jusqu'à la limite permise</strong> :
      </p>
      <Steps
        items={[
          <p key="1">
            <strong>x le plus grand possible.</strong> <em>IR Touriste</em> dit <M tex="x \le 200" />. On prend{" "}
            <M tex="x = 200" />.
          </p>,
          <p key="2">
            <strong>y − x le plus grand possible.</strong> <em>IC Affaires</em> dit <M tex="y - x \le 300" />. On prend un écart
            de 300, donc <M tex="y = 200 + 300 = 500" />.
          </p>,
          <p key="3">
            <strong>On vérifie les deux autres.</strong> <em>IR Affaires</em> : <M tex="500 < 700" /> ✓. <em>IC Touriste</em> :{" "}
            <M tex="220 - 500 = -280 < 200 - 200 = 0" /> ✓.
          </p>,
        ]}
      />
      <FormulaBox
        label="Le menu de screening optimal"
        tex="\begin{gathered} y = 500, \qquad x = 200 \\ \begin{aligned} \Pi_{\text{scr}} &= (200 - 100) + \lambda\,(500 - 200 - 50) \\ &= 100 + 250\,\lambda \end{aligned} \end{gathered}"
        caption="Premium à 500 €, Économie à 200 €. En pratique « juste en dessous » : 499 € et 199 €."
      />
      <Tbl
        head={["Contrainte", "Au menu (500, 200)", "Saturée ?"]}
        rows={[
          [<strong key="1">IR Touriste</strong>, <M key="2" tex="200 = 200" />, <strong key="3">oui, elle bloque x</strong>],
          [<strong key="1">IC Affaires</strong>, <M key="2" tex="300 = 300" />, <strong key="3">oui, elle bloque l'écart</strong>],
          [<strong key="1">IR Affaires</strong>, <M key="2" tex="500 < 700" />, "non"],
          [<strong key="1">IC Touriste</strong>, <M key="2" tex="300 > 20" />, "non"],
        ]}
        caption="Une contrainte est saturée (« binding » dans les slides, « liante » dans le TP4) quand elle est vérifiée avec un signe = : c'est elle qui empêche d'aller plus loin."
      />

      <Callout variant="intuition" title="Pourquoi laisser 200 € au voyageur Affaires ?">
        <p>
          Parce qu'il peut toujours <strong>menacer de se déguiser</strong>. S'il achète l'Économie à 200 €, il garde un surplus
          de 400 − 200 = 200. Pour qu'il prenne le Premium, il faut lui laisser <strong>au moins autant</strong> :
        </p>
        <MB tex="700 - y \ge 200 \iff y \le 500" />
        <p>
          Le Touriste, lui, ne peut menacer de rien : se déguiser en voyageur Affaires lui coûterait 280 €. La compagnie lui
          prend donc tout son surplus.
        </p>
      </Callout>
      <Callout variant="attention" title="« Pourquoi ne pas monter y à 700 ? » (slide 29)">
        <p>
          Avec un écart maximal de 300, il faudrait monter aussi l'Économie à <M tex="x = 400" />. Mais à 400 €, le Touriste ne
          part plus : on perd un type de client. Le slide 29 écrit que cela demanderait « x {">"} 300 » ; le calcul exact donne{" "}
          <M tex="x \ge 400" />. La conclusion est la même : c'est plus que 200, donc impossible.
        </p>
      </Callout>

      {/* ------------------------------ 7 ------------------------------ */}
      <H4>
        7 · Ce que coûte le manque d'information <Slide n="30 et 34" />
      </H4>
      <p>On compare avec le rêve du point 3 :</p>
      <MB tex="\begin{aligned} \Pi_{\text{perf}} - \Pi_{\text{scr}} &= (100 + 450\,\lambda) - (100 + 250\,\lambda) \\ &= 200\,\lambda \end{aligned}" />
      <Tbl
        phone="cards"
        head={["", "Discrimination parfaite", "Screening", "Qui y gagne ?"]}
        rows={[
          [
            <strong key="1">Voyageur Affaires</strong>,
            "paie 700, surplus 0",
            "paie 500, surplus 200",
            <span key="4" className="font-bold text-emerald-700">
              il gagne 200
            </span>,
          ],
          [<strong key="1">Touriste</strong>, "paie 200, surplus 0", "paie 200, surplus 0", "rien ne change"],
          [
            <strong key="1">Compagnie</strong>,
            <M key="2" tex="100 + 450\,\lambda" />,
            <M key="3" tex="100 + 250\,\lambda" />,
            <span key="4" className="font-bold text-rose-700">
              elle perd 200 λ
            </span>,
          ],
        ]}
      />
      <p>
        <Hl>C'est la compagnie qui supporte le coût de l'asymétrie d'information</Hl>, et ce sont les voyageurs Affaires qui en
        profitent. Leurs 200 € s'appellent souvent la <em>rente d'information</em> (terme du TP4, hors slides).
      </p>
      <p>
        Si λ est grand, la perte 200 λ est grande aussi. La compagnie a alors intérêt à essayer <strong>d'autres menus</strong>{" "}
        (slide 30).
      </p>
      <Quiz
        scope="b4"
        id="q8"
        kicker="Teste-toi"
        question={
          <p>Avec le menu optimal (Premium à 500 €, Économie à 200 €), qui profite de l'asymétrie d'information ?</p>
        }
        options={[
          {
            text: <>Les voyageurs Affaires : ils gardent un surplus de 700 − 500 = 200.</>,
            correct: true,
            explain: <>Oui : si la compagnie voyait leur type, ils paieraient 700 € et n'auraient aucun surplus.</>,
          },
          {
            text: <>La compagnie : elle gagne plus qu'avec la discrimination parfaite.</>,
            explain: (
              <>
                C'est l'inverse : elle perd 200 λ par rapport à la discrimination parfaite. C'est elle qui supporte le coût.
              </>
            ),
          },
          {
            text: <>Les touristes : ils paient l'Économie moins cher.</>,
            explain: <>Non : ils paient 200 €, exactement leur DAP, dans les deux cas. Leur surplus reste nul.</>,
          },
        ]}
        explanation={
          <p>
            Le voyageur Affaires peut se faire passer pour un touriste. Pour l'en dissuader, la compagnie doit lui laisser 200 € de
            surplus. Le Touriste, lui, n'a rien à monnayer.
          </p>
        }
      />

      {/* ------------------------------ 8 ------------------------------ */}
      <H4>
        8 · L'autre solution : ne vendre qu'un seul billet <Slide n="31" />
      </H4>
      <p>
        La compagnie peut aussi renoncer à séparer. Elle vend <strong>un seul type de billet</strong>, à un seul prix. Les slides
        parlent de <em>pooling of types</em> (regroupement des types). Il reste deux décisions : quel billet vendre, et à qui ?
      </p>
      <Ul>
        <li>
          <strong>Vendre à tout le monde</strong> : le prix ne peut pas dépasser la plus petite DAP, celle du Touriste (220 pour
          le Premium, 200 pour l'Économie).
        </li>
        <li>
          <strong>Vendre aux Affaires seulement</strong> : le prix monte jusqu'à leur DAP (700 ou 400). Le Touriste ne part plus,
          et une part λ seulement des clients rapporte quelque chose.
        </li>
      </Ul>
      <Tbl
        phone={(rows) => ({
          head: ["Menu", "Prix", "Marge par client", "Profit moyen"],
          rows: rows.map((r) => [
            <>
              {r[0]}
              <Sub>
                {r[1]}, {r[2]}
              </Sub>
            </>,
            ...r.slice(3),
          ]),
        })}
        minW="min-w-[36rem]"
        head={["Menu", "Billet vendu", "Clients servis", "Prix", "Marge par client", "Profit moyen"]}
        rows={[
          [<strong key="1">P<sub>all</sub></strong>, "Premium", "tous", "220", "220 − 150 = 70", <strong key="6">70</strong>],
          [
            <strong key="1">P<sub>B</sub></strong>,
            "Premium",
            "Affaires seulement",
            "700",
            "700 − 150 = 550",
            <strong key="6">550 λ</strong>,
          ],
          [<strong key="1">E<sub>all</sub></strong>, "Économie", "tous", "200", "200 − 100 = 100", <strong key="6">100</strong>],
          [
            <strong key="1">E<sub>B</sub></strong>,
            "Économie",
            "Affaires seulement",
            "400",
            "400 − 100 = 300",
            <strong key="6">300 λ</strong>,
          ],
        ]}
        caption="Lis les noms ainsi : la lettre dit le billet (P ou E), l'indice dit qui l'achète (all = tous, B = Affaires seulement)."
      />

      {/* ------------------------------ 9 ------------------------------ */}
      <H4>
        9 · Quel menu choisir ? <Slide n="32" />
      </H4>
      <p>On élimine d'abord les menus toujours battus, puis on compare les deux qui restent.</p>
      <Steps
        items={[
          <p key="1">
            <strong>E<sub>all</sub> bat P<sub>all</sub></strong> : <M tex="100 > 70" />. Pour servir tout le monde, l'Économie est toujours mieux.
          </p>,
          <p key="2">
            <strong>Le screening bat E<sub>all</sub></strong> : <M tex="100 + 250\,\lambda > 100" /> dès qu'il y a au moins un voyageur
            Affaires. (Le slide dit « quel que soit λ » ; si <M tex="\lambda = 0" />, il y a égalité.)
          </p>,
          <p key="3">
            <strong>Le screening bat E<sub>B</sub></strong> :{" "}
            <M tex="(100 + 250\,\lambda) - 300\,\lambda = 100 - 50\,\lambda" />, et ce nombre vaut toujours au moins 50, car{" "}
            <M tex="\lambda \le 1" />.
          </p>,
          <div key="4">
            <p>
              <strong>Il reste le screening et P<sub>B</sub>.</strong> P<sub>B</sub> est meilleur quand :
            </p>
            <MB tex="\begin{aligned} & 550\,\lambda > 100 + 250\,\lambda \\ \iff\; & 300\,\lambda > 100 \\ \iff\; & \lambda > \tfrac{1}{3} \end{aligned}" />
          </div>,
        ]}
      />
      <MenuBattle />
      <Callout variant="retiens" title="La règle de décision (slide 32)">
        <Ul>
          <li>
            <M tex="\lambda < 1/3" /> : <strong>screening</strong>, Premium à 500 € et Économie à 200 €.
          </li>
          <li>
            <M tex="\lambda > 1/3" /> : <strong>P<sub>B</sub></strong>, le Premium seul à 700 €. On abandonne les Touristes.
          </li>
          <li>
            <M tex="\lambda = 1/3" /> : les deux rapportent autant, environ 183,33 €.
          </li>
        </Ul>
      </Callout>
      <Callout variant="intuition" title="D'où vient ce seuil ?">
        <p>
          Avec le screening, la compagnie <strong>perd 200 €</strong> sur chaque voyageur Affaires (elle lui vend 500 € au lieu
          de 700 €). Avec P<sub>B</sub>, elle <strong>perd 100 €</strong> sur chaque Touriste (elle ne le sert plus). Elle choisit la plus
          petite perte. Quand les voyageurs Affaires sont rares, mieux vaut leur faire un rabais. Quand ils sont nombreux, mieux
          vaut oublier les Touristes.
        </p>
      </Callout>
      <Quiz
        scope="b4"
        id="q10"
        kicker="Teste-toi"
        question={
          <p>
            Sur une ligne, un voyageur sur deux est un voyageur Affaires <M tex="(\lambda = 0{,}5)" />. Quel est le meilleur menu
            pour la compagnie ?
          </p>
        }
        options={[
          {
            text: <>Le screening (500, 200).</>,
            explain: (
              <>
                Il rapporte <M tex="100 + 250 \times 0{,}5 = 225" />. Il existe mieux.
              </>
            ),
          },
          {
            text: <>E<sub>all</sub> : l'Économie pour tous, à 200 €.</>,
            explain: <>Il ne rapporte que 100. Le screening le bat dès qu'il y a un voyageur Affaires.</>,
          },
          {
            text: <>P<sub>B</sub> : le Premium seul, à 700 €.</>,
            correct: true,
            explain: (
              <>
                Oui : <M tex="550 \times 0{,}5 = 275" />, plus que les 225 du screening. Et <M tex="0{,}5 > 1/3" />.
              </>
            ),
          },
        ]}
        explanation={
          <p>
            Compare toujours λ au seuil. Ici <M tex="0{,}5 > 1/3" /> : les voyageurs Affaires sont assez nombreux pour qu'on ne
            travaille plus que pour eux.
          </p>
        }
      />

      {/* ------------------------------ 10 ----------------------------- */}
      <H4>
        10 · L'arbre du jeu <Slide n="33" />
      </H4>
      <p>
        On retrouve les trois étapes du point 1 : la <JN>Nature</JN>, puis la <J1>compagnie</J1>, puis le <J2>voyageur</J2>. Le
        slide parle d'un arbre <strong>partiel</strong> : il ne dessine que les deux menus finalistes, alors que la compagnie
        pourrait proposer beaucoup d'autres prix.
      </p>
      <ScreeningTree />

      {/* ------------------------------ 11 ----------------------------- */}
      <H4>
        11 · Le résumé du cours <Slide n="34" />
      </H4>
      <Ul>
        <li>
          La compagnie ignore le type de chaque client : c'est une <strong>asymétrie d'information</strong>.
        </li>
        <li>
          Pour combler ce manque, elle peut proposer un <strong>menu de prix</strong> et laisser le client s'auto-sélectionner.
        </li>
        <li>
          Le profit du meilleur menu qui sépare est <strong>plus petit</strong> que celui de la discrimination parfaite.
        </li>
        <li>
          Le coût de l'asymétrie d'information est supporté par <strong>la firme</strong>.
        </li>
        <li>
          Avec le menu qui sépare, les <strong>voyageurs Affaires profitent</strong> de l'asymétrie d'information.
        </li>
        <li>
          Avec le menu P<sub>B</sub>, <strong>aucun client n'en profite</strong> : le voyageur Affaires paie 700 €, le Touriste ne part pas.
        </li>
      </Ul>

      <H4>
        Où voit-on du screening dans la vraie vie ? <HorsSlides />
      </H4>
      <CardGrid
        cols={3}
        items={[
          {
            title: "🚆 Le train",
            body: "La 1re et la 2e classe arrivent à la même heure. Le supplément sépare ceux pour qui le confort compte vraiment.",
          },
          {
            title: "📚 Le livre",
            body: "Le grand format sort d'abord, cher. Le poche sort plus tard, moins cher. Les fans pressés se désignent eux-mêmes.",
          },
          {
            title: "💾 Le logiciel",
            body: "Une version de base et une version pro. L'exercice 2 du TP4 applique exactement cette méthode à Dropbox.",
          },
        ]}
      />

      <Must n={8}>
        <Ul>
          <li>
            <strong>Screening</strong> : le joueur le moins informé propose un menu, et le joueur informé s'auto-sélectionne.
          </li>
          <li>
            Écrire les <strong>quatre contraintes</strong> : IC (je préfère mon billet à celui de l'autre) et IR (je préfère mon
            billet à rien), pour chaque type.
          </li>
          <li>
            Trouver le menu optimal : <M tex="x = 200" /> (<em>IR Touriste</em> saturée) et <M tex="y = 500" /> (<em>IC
            Affaires</em> saturée), avec un profit de <M tex="100 + 250\,\lambda" />.
          </li>
          <li>
            Le comparer à la discrimination parfaite <M tex="(100 + 450\,\lambda)" /> et à P<sub>B</sub> <M tex="(550\,\lambda)" /> : on
            bascule sur P<sub>B</sub> quand <M tex="\lambda > 1/3" />.
          </li>
          <li>Dire qui paie l'asymétrie d'information (la firme) et qui en profite (les voyageurs Affaires).</li>
        </Ul>
      </Must>
    </Section>
  );
}
