## Ticket SIL-1812 · Cinq portes, une seule brique

La fonderie ne sait graver que la porte NON-ET. Construis avec elle les cinq portes du modèle, dans la classe `Portes`. La seule
primitive fournie est `NonEt.de(a, b)` : elle rend `false` quand `a` et `b` valent `true`, et `true` dans les trois autres cas.

| Méthode | Vaut `true` quand… |
|---|---|
| `non(a)` | `a` vaut `false` |
| `et(a, b)` | `a` et `b` valent `true` |
| `ou(a, b)` | au moins une des deux entrées vaut `true` |
| `ouExclusif(a, b)` | les deux entrées sont différentes |
| `selecteur(choix, a, b)` | l'entrée choisie vaut `true` : c'est `a` si `choix` vaut `false`, et `b` si `choix` vaut `true` |

**La règle du jeu.** Un circuit n'a que des fils et des portes. Tes méthodes n'utilisent donc que :

- des variables `boolean`, et les constantes `true` et `false` si tu en as besoin ;
- des appels à `NonEt.de` et aux méthodes de `Portes` que tu as déjà écrites.

Les opérateurs logiques et les comparaisons de Java (`!`, `&&`, `||`, `^`, `&`, `|`, `==`, `!=`), le `if` et le `? :` sont hors jeu. Un
test le contrôle : il note ce qui entre et sort de chaque porte, et vérifie que chaque valeur donnée à une porte vient d'une entrée,
d'une constante ou d'une autre porte. La sortie du circuit doit elle aussi venir d'une porte.

Le nombre de portes n'est pas limité.
