## Un problème pour commencer

Trois formules de tarif pour un tournoi de n équipes : A coûte `100 × n` euros, B coûte `n²` euros, C coûte `2ⁿ`
euros. Pour 5 équipes, laquelle est la moins chère ? Et pour 50 équipes ? Calcule avant de lire la suite.

## Une machine qui transforme

Une **fonction** prend une entrée et donne **une seule** sortie. On écrit `f(n) = 2n + 3` et on lit « f de n
égale deux n plus trois ». Elle transforme 0 en 3, 1 en 5, 10 en 23.

En PHP, c'est exactement une fonction qui reçoit `$n` et renvoie un résultat sans rien modifier d'autre :

```php
function f(int $n): int
{
    return 2 * $n + 3;
}
```

La meilleure façon de comprendre une fonction inconnue est son **tableau de valeurs** : on calcule la sortie pour
quelques entrées bien choisies, et l'on regarde comment elle évolue.

| n | 1 | 2 | 4 | 8 | 16 |
|---|---|---|---|---|---|
| 2n + 3 | 5 | 7 | 11 | 19 | 35 |
| n² | 1 | 4 | 16 | 64 | 256 |
| 2ⁿ | 2 | 4 | 16 | 256 | 65 536 |

## Les familles à reconnaître

| Famille | Exemple | Ce qui se passe quand n double |
|---|---|---|
| constante | f(n) = 7 | rien |
| logarithmique | f(n) = log₂ n | on ajoute 1 |
| affine | f(n) = 3n + 2 | elle double à peu près |
| carrée | f(n) = n² | elle est multipliée par 4 |
| exponentielle | f(n) = 2ⁿ | elle est élevée au carré |

Une fonction **affine** `f(n) = a × n + b` ajoute toujours la même quantité `a`, la **pente**, quand n augmente
de 1 ; `b` est la valeur de départ, f(0). Un tarif « 5 € de frais de dossier puis 12 € par joueur » est affine :
f(n) = 12n + 5.

## Qui finit par dépasser les autres

Pour le problème du début : avec 5 équipes, A coûte 500 €, B 25 €, C 32 € ; B est la moins chère. Avec 50
équipes, A coûte 5 000 €, B 2 500 €, et C… plus d'un million de milliards d'euros.

Pour de petites valeurs, l'ordre dépend des **constantes** (le 100 de A). Pour de grandes valeurs, il ne dépend
plus que de la **famille**, et il est toujours le même :

```text
log n  ≪  n  ≪  n log n  ≪  n²  ≪  2ⁿ
```

`n log n` se lit « n fois log n » : n multiplié par son logarithme en base 2. Il se place entre n et n², mais
beaucoup plus près de n. Pour n = 1 024, log₂ n = 10 (car 2¹⁰ = 1 024), donc n log₂ n = 1 024 × 10 = 10 240, alors
que n² vaut 1 048 576, environ un million. Pour un million d'éléments, n log₂ n ≈ 20 millions, et n² vaut mille
milliards. C'est le coût d'un bon tri, que tu rencontreras en saison 4.

100n reste plus grand que n² tant que n < 100, puis n² le dépasse pour toujours. C'est l'idée de la saison 4 :
le temps que met un programme est une fonction de la taille de ses données, et quand les données grossissent,
seule sa famille compte.

## Les fonctions par morceaux

Beaucoup de règles métier changent de formule selon les tranches. Un tarif peut valoir 5 € par joueur jusqu'à 10
joueurs, puis 4 € par joueur supplémentaire :

```text
         ⎧ 5 × n                    si n ≤ 10
f(n) =   ⎨
         ⎩ 50 + 4 × (n − 10)        si n > 10
```

Le second morceau commence à 50, la valeur du premier en n = 10 : la fonction ne fait **pas de saut**. En PHP, on
l'écrit avec des conditions, et on teste chaque **frontière** des deux côtés : 10 et 11 joueurs ici. C'est là que
se cachent les `<` qui auraient dû être des `≤`.

## Inverser une fonction croissante

Une fonction est **croissante** si une entrée plus grande donne toujours une sortie au moins aussi grande. Les
tarifs le sont : plus de joueurs, plus cher. La question inverse, « combien de joueurs au plus pour 80 € ? »,
cherche le plus grand n tel que f(n) ≤ 80.

On pourrait essayer n = 0, 1, 2… jusqu'à dépasser, mais avec un gros budget, ce serait des milliards de tours.
On fait mieux en **résolvant l'inégalité morceau par morceau**, comme à l'étape précédente : on repère d'abord le
morceau où tombe le budget (80 € dépasse les 50 € du premier morceau), puis on résout `50 + 4(n − 10) ≤ 80`, soit
`n ≤ 17,5`, et l'on arrondit **vers le bas** : 17 joueurs.

## Partie entière et arrondi supérieur

`⌊x⌋` (la partie entière, `floor`) et `⌈x⌉` (l'arrondi supérieur, `ceil`) sont aussi des fonctions, et les deux
dernières étapes les ont beaucoup utilisées : ⌊17,5⌋ = 17, ⌈17,5⌉ = 18, ⌊17⌋ = ⌈17⌉ = 17. Le plus grand entier
qui respecte un plafond s'obtient vers le bas ; le plus petit qui atteint un objectif, vers le haut.
