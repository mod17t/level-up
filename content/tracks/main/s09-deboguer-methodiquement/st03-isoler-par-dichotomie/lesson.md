## Le pont avec l'étape précédente

Tu sais écrire un test qui reproduit le bug. Encore faut-il savoir **où** il est. Quand le code était juste hier
et faux aujourd'hui, ou quand le programme plante sur un gros fichier, il existe une méthode qui ne demande aucune
intuition : couper en deux.

## Le principe

Tu cherches un nombre entre 1 et 1 000 et on te répond « plus grand » ou « plus petit ». En visant le milieu à
chaque fois, tu élimines la moitié des candidats par question : 1 000, 500, 250, 125… dix questions suffisent,
car 2¹⁰ = 1 024. C'est la recherche dichotomique, en O(log n).

Elle a une condition : un critère **monotone**. Ici, « le commit contient le bug » est faux pour les vieux commits
et vrai à partir d'un certain commit, sans retour en arrière.

## git bisect

Git applique cette recherche à l'historique :

```bash
git bisect start
git bisect bad HEAD          # la version actuelle est fausse
git bisect good v2.3.0       # celle-ci était juste
# git se place au milieu ; on teste, puis on répond :
git bisect good              # ou : git bisect bad
# … jusqu'à : « 4f2a91c is the first bad commit »
git bisect reset             # revenir où l'on était
```

Et si un test reproduit le bug, Git peut tout faire seul : `git bisect run <commande>` lance la commande à chaque
étape. Un code de sortie 0 veut dire « bon », un code entre 1 et 127 (sauf 125) veut dire « mauvais », 125 veut
dire « impossible à tester, passe ce commit ».

```bash
git bisect run vendor/bin/phpunit --filter test_bonus_de_victoire
```

Le test doit exister à chaque commit testé : on l'écrit dans un fichier hors du dépôt, ou on le copie avant.

## Réduire l'entrée

Même idée pour les données : un import de 5 000 lignes plante. On essaie la première moitié, puis l'autre ; on garde
celle qui plante encore, et on recommence. Quand plus aucune ligne ne peut être retirée sans que le plantage
disparaisse, l'entrée est **minimale** : il ne reste que ce qui provoque le bug. Ce procédé porte un nom, le
*delta debugging*, et les outils de tests par propriétés le font automatiquement (*shrinking*).

## Quand la dichotomie ne marche pas

- Le bug est **intermittent** : un essai « bon » peut mentir. Répéter chaque essai, ou rendre le bug déterministe
  d'abord (étape précédente).
- Plusieurs bugs se superposent : le critère n'est plus monotone. Choisir un test qui ne cible qu'un symptôme.
- Des commits ne compilent pas : `git bisect skip` (ou le code 125) les écarte.
