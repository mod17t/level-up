## Le pont avec ce que tu connais

Depuis la saison 3, tu sais que `0.1 + 0.2 == 0.3` est faux, en PHP comme en Java. Tu vas voir pourquoi, bit par bit. À
l'étape précédente, 32 bits formaient un entier ; ici, les mêmes 32 bits se partagent en trois champs et désignent un
nombre à virgule.

## La virgule en binaire

À gauche de la virgule, les poids sont 1, 2, 4, 8… ; à droite, on continue de diviser par deux : 1/2, 1/4, 1/8, 1/16.

- 5,5 = 4 + 1 + 1/2 s'écrit `101,1`, et 0,75 = 1/2 + 1/4 s'écrit `0,11`.
- 0,1 ne tombe jamais juste : `0,000110011001100…` sans fin, comme 1/3 = 0,333… en décimal. Seules les fractions dont le
  dénominateur est une puissance de 2 ont une écriture finie. Un ordinateur garde le début, donc un nombre voisin.

Déplacer la virgule d'un rang vers la gauche divise par 2. On écrit donc tout nombre non nul avec **un seul 1** devant la
virgule : `101,1` = `1,011` × 2². C'est la notation scientifique, en base 2. Le 2 en exposant dit de combien la virgule a
glissé.

## Un flottant sur 8 bits

Pour voir les champs, prenons un petit format de 8 bits, inventé pour ce cours : 1 bit de signe, 3 d'exposant, 4 de
fraction. **Coder 5,5** :

1. le signe : 0 pour un positif, 1 pour un négatif. Ici `0` ;
2. l'écriture : `1,011` × 2². L'exposant vrai est 2 ;
3. l'exposant peut être négatif, mais le champ est un entier **sans signe** : on y range l'exposant plus un **biais**
   fixe, ici 3. On range 2 + 3 = 5, soit `101` ;
4. la fraction : ce qui suit la virgule, complété par des zéros à droite : `0110`. Le 1 d'avant la virgule n'est pas
   rangé, car il est toujours là : un bit gagné.

Résultat : `0 101 0110`, soit `0x56`. **Décoder** `1 010 1100` : le signe est négatif, l'exposant vrai vaut 2 − 3 = −1, et
`1,1100` vaut 1 + 1/2 + 1/4 = 1,75. Le nombre est −1,75 × 2⁻¹ = −0,875.

Avec 4 bits de fraction, il y a 16 nombres entre 4 et 8 : ils sont espacés de 4 / 16 = 0,25. Entre 8 et 16, encore 16
nombres, espacés de 0,5. **L'écart double à chaque puissance de 2** : c'est la précision *relative* qui est constante.

## Les cas réservés

Les exposants tout à 0 et tout à 1 ont un sens à part :

| Exposant rangé | Fraction | Catégorie | Valeur |
|---|---|---|---|
| tout à 0 | nulle | zéro | +0 ou −0, égaux pour `==` |
| tout à 0 | non nulle | sous-normal | 0,fraction × 2^(1 − biais) |
| tout à 1 | nulle | infini | trop grand pour le format, ou 1 / 0 |
| tout à 1 | non nulle | NaN | « pas un nombre » : 0 / 0, infini − infini |
| autre | quelconque | normal | 1,fraction × 2^(exposant − biais) |

Les **sous-normaux** remplissent l'espace entre 0 et le plus petit normal : le 1 devant la virgule devient un 0, et
l'exposant reste celui du plus petit normal. Dans notre format, `0 000 0001` vaut 1/16 × 2⁻² = 1/64.

Une liste fixe de cas s'écrit en C avec un `enum` : après `enum feu { VERT, ORANGE, ROUGE };`, le type s'appelle
`enum feu`, et ses noms sont de simples entiers : 0, 1 et 2.

## Les vrais formats

| Type C | Bits | Signe, exposant, fraction | Biais | Chiffres décimaux sûrs |
|---|---|---|---|---|
| `float` | 32 | 1, 8, 23 | 127 | environ 7 |
| `double` | 64 | 1, 11, 52 | 1023 | environ 16 |

En C, `0.1` est un `double` et `0.1f` un `float`. `printf` affiche les deux : `%f` donne 6 décimales, `%.2f` deux, `%g`
garde 6 chiffres sans zéros inutiles, et `%.17g` montre assez de chiffres pour distinguer deux `double` voisins :
`printf("%.17g\n", 0.1 + 0.2)` affiche `0.30000000000000004`. Un entier ou un `float` mélangé à un `double` devient un
`double` : `3 / 2` vaut 1, `3 / 2.0` vaut 1,5.

Pour un `float`, l'écart entre deux voisins est de 0,00000012 près de 1, de 0,0625 près d'un million, de 2 à partir de
16 777 216 (2²⁴) et de 8 vers cent millions.

## Chaque opération arrondit

Le processeur suit la norme IEEE 754 : il rend le flottant **le plus proche** du résultat exact et, à égale distance,
celui dont le dernier bit est 0. En `float`, 16 777 216 + 1 tombe pile entre deux voisins et donne 16 777 216 : le petit
nombre est **absorbé**.

De même, 0,1, 0,2 et 0,3 sont tous arrondis en `double` : la somme des deux premiers tombe un cran au-dessus du troisième,
à environ 5,6 × 10⁻¹⁷ de lui.

L'ordre compte donc : `(1e16 + 1.0) - 1e16` donne 0, mais `(1e16 - 1e16) + 1.0` donne 1. L'addition des flottants n'est
pas associative, et gcc ne réordonne rien de lui-même. En revanche, un résultat qui tient dans le format n'est pas
arrondi : 0,5 + 0,25 fait bien 0,75.

## Comparer

`==` est vrai quand les deux côtés valent exactement le même nombre. Après des calculs, on demande plutôt « assez
proches ? » :

- **tolérance absolue** : l'écart est au plus 0,001. Convient si l'on connaît la taille des nombres. `fabs(x)`, de
  `<math.h>`, donne la valeur absolue ;
- **tolérance relative** : l'écart est au plus un millionième du plus grand des deux, en valeur absolue. Elle suit la
  taille des nombres, mais ne vaut rien autour de zéro : une part de presque rien est presque rien. On accepte souvent si
  l'une **ou** l'autre convient.

**NaN** n'est égal à rien : avec NaN, `==`, `<`, `<=`, `>` et `>=` sont faux, et `!=` est vrai. Un calcul qui reçoit NaN
rend presque toujours NaN. L'infini, lui, est plus grand que tout nombre fini, égal à lui-même, et infini − infini vaut
NaN. `<math.h>` fournit `INFINITY` et `NAN`. Diviser un flottant par zéro donne ainsi l'infini ou NaN, sans erreur ;
diviser un **entier** par zéro reste indéfini.

## Quand les chiffres justes s'annulent

Calculons avec 4 chiffres. 1,2346 et 1,2341 deviennent 1,235 et 1,234 ; leur différence vaut 0,001, le double de la vraie,
0,0005. La soustraction n'a rien arrondi : elle a effacé les chiffres justes, et il ne reste que l'erreur d'avant. C'est
l'**annulation**. Elle guette toute formule qui soustrait deux grands nombres voisins. Le remède : soustraire tôt, quand
les nombres sont encore exacts, au lieu de soustraire deux résultats arrondis.

## Additionner un tableau

```c
double plus_grande(const double t[], size_t n) {
    double plus = t[0];
    for (size_t i = 1; i < n; i++) {
        if (t[i] > plus) {
            plus = t[i];
        }
    }
    return plus;
}
```

`const double t[]` reçoit un tableau que la fonction promet de ne pas modifier. Un tableau C ne connaît pas sa taille : on
la passe à part, dans un `size_t`, l'entier non signé des tailles (`%zu`, `<stddef.h>`). Ici, `n` vaut au moins 1. Lire
`t[n]` serait une faute que ASan signale.

Sur une longue somme, chaque addition perd un peu. L'idée de la **somme compensée** (Kahan) est de garder ce manque et de
le rendre au tour suivant. À la main, avec 3 chiffres, on ajoute quatre fois 0,4 à 100 :

| Mesure + manque | Total exact | Total arrondi | Vraiment ajouté | Nouveau manque |
|---|---|---|---|---|
| 0,4 + 0 = 0,4 | 100,4 | 100 | 0 | 0,4 − 0 = 0,4 |
| 0,4 + 0,4 = 0,8 | 100,8 | 101 | 1 | 0,8 − 1 = −0,2 |
| 0,4 − 0,2 = 0,2 | 101,2 | 101 | 0 | 0,2 − 0 = 0,2 |
| 0,4 + 0,2 = 0,6 | 101,6 | 102 | 1 | 0,6 − 1 = −0,4 |

On obtient 102, le nombre de 3 chiffres le plus proche de 101,6. Sans compensation, le total serait resté à 100.
« Vraiment ajouté » se calcule avec des flottants ordinaires : nouveau total − ancien total. Le manque peut être négatif :
c'est alors un trop-perçu.
