## Compter les fautes

L'opérateur a tapé `ru des lillas`, l'adresse connue est `rue des lilas`. Combien de fautes ? Une lettre
manque (`e`), une est en trop (un `l`) : deux modifications. La **distance d'édition** (de Levenshtein) est le
nombre minimal de modifications d'un caractère pour passer d'une chaîne à l'autre, avec trois opérations :

- **insérer** un caractère ;
- **supprimer** un caractère ;
- **remplacer** un caractère par un autre.

## La table

`d[i][j]` : la distance entre les `i` premiers caractères de `a` et les `j` premiers de `b`.

Les bords se lisent directement : `d[i][0] = i` (pour passer à la chaîne vide, on supprime tout) et
`d[0][j] = j` (on insère tout).

Pour une case intérieure, on regarde les derniers caractères `a[i - 1]` et `b[j - 1]` :

- s'ils sont **égaux**, rien à faire : `d[i][j] = d[i - 1][j - 1]` ;
- sinon, la dernière modification est l'une des trois :
  - remplacer `a[i - 1]` par `b[j - 1]` : `d[i - 1][j - 1] + 1` (diagonale) ;
  - supprimer `a[i - 1]` : `d[i - 1][j] + 1` (haut) ;
  - insérer `b[j - 1]` : `d[i][j - 1] + 1` (gauche) ;

  et l'on prend le minimum.

C'est la table de la sous-séquence commune, avec un minimum au lieu d'un maximum et des bords non nuls. Coût :
O(n × m) en temps, et O(m) en mémoire si l'on ne garde que deux lignes pour la seule distance.

## Retrouver les modifications

On remonte depuis `d[n][m]` jusqu'à `d[0][0]`. À chaque case, on cherche d'où vient sa valeur :

| la case vient de… | si… | opération |
|---|---|---|
| la diagonale | caractères égaux et même valeur | aucune (on garde le caractère) |
| la diagonale | valeur + 1 | remplacement |
| le haut | valeur + 1 | suppression de `a[i - 1]` |
| la gauche | valeur + 1 | insertion de `b[j - 1]` |

Sur les bords, il ne reste qu'une direction possible. Plusieurs chemins peuvent expliquer la même valeur : il
faut une **règle de préférence** pour un résultat stable (par exemple : garder, puis remplacer, puis supprimer,
puis insérer).

Une façon lisible de présenter le résultat est l'**alignement** : on écrit les deux chaînes l'une sous l'autre
en insérant un `-` là où un caractère manque.

```text
ru- des lillas
rue des lil-as
```

## Couper le calcul

Pour proposer des corrections, seules les adresses à une distance de 1 ou 2 intéressent. Deux remarques
rendent le calcul bien plus rapide quand on compare une saisie à des milliers d'adresses :

1. La distance vaut au moins `abs(len(a) - len(b))` : si cet écart dépasse la limite, inutile de remplir la
   table.
2. Une case ne peut pas être plus petite que le minimum de la ligne précédente (elle en dérive par un coût
   positif ou nul). Dès que **toute une ligne** dépasse la limite, la distance finale la dépassera aussi : on
   s'arrête.

## D'autres coûts

Si une faute de frappe (remplacement) est plus fréquente qu'une lettre oubliée, on peut donner des coûts
différents à chaque opération. La récurrence reste la même, en remplaçant les `+ 1` par le coût de chaque
opération, et les bords deviennent `i × coût de suppression` et `j × coût d'insertion`. Un remplacement plus
cher qu'une suppression suivie d'une insertion ne sera alors jamais choisi : la table le découvre d'elle-même.
