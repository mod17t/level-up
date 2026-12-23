## Une fraction est une division

`3/4` veut dire « 3 divisé par 4 », soit 0,75 : trois parts d'un tout coupé en quatre. Deux fractions peuvent
désigner la même quantité : `6/8`, `9/12` et `3/4` valent toutes 0,75.

**Simplifier** une fraction, c'est diviser le haut (numérateur) et le bas (dénominateur) par le même nombre, le
plus grand possible : leur **PGCD**, plus grand diviseur commun. Pour `18/24`, le PGCD de 18 et 24 est 6, donc
`18/24 = 3/4`.

Pour trouver le PGCD sans essayer tous les diviseurs, on utilise l'**algorithme d'Euclide** : on remplace le
couple (a, b) par (b, reste de a par b), jusqu'à ce que le reste soit nul.

```text
PGCD(84, 36) → (36, 84 mod 36 = 12) → (12, 36 mod 12 = 0) → PGCD = 12
```

## La règle de trois

Si 4 billets coûtent 30 €, combien coûtent 10 billets ? On revient à **un** billet : 30 / 4 = 7,50 €, puis on
multiplie : 10 × 7,50 = 75 €. En une seule ligne : `30 × 10 / 4`. En entiers, multiplier **avant** de diviser
garde la précision le plus longtemps possible.

## Les pourcentages

« p % » signifie p pour cent, la fraction p/100.

| Question | Calcul | Exemple |
|---|---|---|
| Combien font p % de x ? | x × p / 100 | 15 % de 80 € = 12 € |
| Quelle part représente a dans b ? | a / b × 100 | 18 sur 24 = 75 % |
| x augmente de p % | x × (1 + p/100) | 50 € + 20 % = 60 € |
| x baisse de p % | x × (1 − p/100) | 50 € − 20 % = 40 € |

Les deux dernières lignes sont la clé : une **variation en pourcentage est une multiplication**. +20 %,
c'est × 1,20 ; −25 %, c'est × 0,75.

## Les pourcentages successifs

Une remise de 20 % suivie d'une remise de 10 % : on multiplie par 0,80 puis par 0,90, donc par 0,72. Le prix
baisse de **28 %**, pas de 30 % : la seconde remise s'applique à un prix déjà réduit. Pour la même raison, une
hausse de 50 % suivie d'une baisse de 50 % donne × 1,5 × 0,5 = × 0,75, une perte de 25 %.

## La moyenne pondérée

La moyenne de 12, 15 et 18 vaut (12 + 15 + 18) / 3 = 15. Quand certaines valeurs comptent plus que d'autres, on
les **pondère** : chaque valeur est multipliée par son poids, et on divise par la **somme des poids**, pas par le
nombre de valeurs. Une note de 10 en poule (poids 1) et de 16 en finale (poids 2) donnent
(10 × 1 + 16 × 2) / 3 = 14.

## L'argent, au centime près

Trois règles pour les calculs d'argent :

1. tout en **centimes entiers** ;
2. les calculs intermédiaires restent exacts, et l'on arrondit **une seule fois**, à la fin : arrondir à chaque
   étape accumule de petites erreurs ;
3. quand on **partage** une somme, l'arrondi de chaque part fait apparaître ou disparaître des centimes. Partager
   100 centimes en trois parts égales donne 33 + 33 + 33 = 99 : il faut décider qui reçoit le centime restant.
   Le total distribué doit toujours être exactement le total de départ.
