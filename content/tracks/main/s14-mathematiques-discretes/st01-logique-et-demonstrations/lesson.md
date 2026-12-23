## Ce qui sert des saisons précédentes

Depuis la saison 1, tu écris des conditions : `if ($stock > 0 && !$bloque)`. Depuis la saison 4, tu démontres
qu'une boucle est juste avec un invariant. Cette saison donne un nom et des règles précises à ces raisonnements.
Les entretiens des grandes entreprises et les cours d'informatique des universités les supposent acquis : on y
demande de **justifier** un algorithme, pas seulement de le faire tourner.

## Propositions et tables de vérité

Une **proposition** est vraie ou fausse. On les combine avec `non`, `et`, `ou` (inclusif), `implique` et
`équivaut`. Une **table de vérité** donne la valeur d'une formule pour chaque combinaison de ses variables :

| A | B | A et B | A ou B | A ⇒ B |
|---|---|---|---|---|
| F | F | F | F | **V** |
| F | V | F | V | **V** |
| V | F | F | V | F |
| V | V | V | V | V |

Avec n variables, il y a 2ⁿ lignes. Une formule vraie sur toutes les lignes est une **tautologie** ; deux
formules qui ont la même colonne sont **équivalentes**. En Python, `itertools.product((False, True), repeat=n)`
énumère les lignes.

## L'implication et ses voisines

`A ⇒ B` n'est fausse que si A est vraie et B fausse. Pour `A ⇒ B` :

- la **contraposée** `non B ⇒ non A` lui est **toujours équivalente** ;
- la **réciproque** `B ⇒ A` ne l'est pas : « tout robot en charge est à l'arrêt » ne dit pas que tout robot à
  l'arrêt est en charge ;
- la **négation** est `A et non B`.

Les **lois de De Morgan** : `non (A et B)` équivaut à `(non A) ou (non B)`, et `non (A ou B)` à
`(non A) et (non B)`. C'est ce qu'on applique pour inverser une condition `if` sans se tromper.

## Quantificateurs

« Pour tout x » (∀) et « il existe x » (∃). Nier un énoncé quantifié échange les deux et nie la propriété :
la négation de « tout colis a une adresse » est « il existe un colis sans adresse ». Un seul contre-exemple
réfute donc un énoncé universel ; aucun nombre d'exemples ne le démontre.

## Les quatre démonstrations

- **Directe** : supposer l'hypothèse, enchaîner des étapes justifiées jusqu'à la conclusion.
- **Par contraposée** : démontrer `non B ⇒ non A` quand c'est plus facile. « Si n² est pair, n est pair » :
  si n est impair, n = 2k + 1, n² = 4k² + 4k + 1 est impair.
- **Par l'absurde** : supposer la conclusion fausse et arriver à une contradiction. Il n'existe pas de plus grand
  nombre premier : sinon, le produit de tous les premiers plus 1 n'aurait aucun diviseur premier, alors que tout
  entier ≥ 2 en a au moins un (son plus petit diviseur > 1).
- **Par cas** : couvrir tous les cas (pair, impair) et démontrer chacun.

## Déduire avec des règles

Une **règle** « si A et B alors C » s'applique dès que toutes ses **prémisses** sont connues : C devient alors
connu (c'est le **modus ponens**). En appliquant les règles jusqu'à ne plus rien déduire, on obtient **toutes**
les conséquences des faits de départ, et rien d'autre.

La façon la plus simple, repasser sur toutes les règles tant qu'un passage a déduit quelque chose, peut faire
autant de passages que de règles : O(r²) pour r règles. Le coût linéaire s'obtient en ne réexaminant une règle
que lorsqu'une de ses prémisses vient de devenir vraie, avec un **compteur** de prémisses encore manquantes par
règle.

Une **preuve** d'un fait est une suite de règles à appliquer dans l'ordre : chacune n'utilise que des faits de
départ ou des conclusions des règles précédentes. Elle se **vérifie** en la rejouant, sans refaire la recherche.
