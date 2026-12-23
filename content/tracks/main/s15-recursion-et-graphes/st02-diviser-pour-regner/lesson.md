## Ce qui sert des saisons précédentes

Tu sais fusionner deux listes triées en O(n) avec deux pointeurs, et prouver cette fusion (saison 4). Tu sais
écrire une fonction récursive et la prouver par récurrence (étape 1). En les assemblant, on obtient l'un des
algorithmes les plus importants de l'informatique.

## Diviser, régner, combiner

1. **Diviser** le problème en sous-problèmes du même type, plus petits : souvent deux moitiés.
2. **Régner** : les résoudre par des appels récursifs ; un problème minuscule se résout directement.
3. **Combiner** les réponses des sous-problèmes en la réponse du problème entier.

```python
def tri_fusion(valeurs):
    if len(valeurs) <= 1:                 # cas de base : déjà trié
        return list(valeurs)
    milieu = len(valeurs) // 2
    gauche = tri_fusion(valeurs[:milieu])  # régner
    droite = tri_fusion(valeurs[milieu:])
    return fusionner(gauche, droite)       # combiner, en O(n)
```

## Le coût : l'arbre des appels

On note T(n) le coût pour n éléments : deux appels sur n/2, plus la fusion en O(n) :
**T(n) = 2T(n/2) + O(n)**. Pour la résoudre, on dessine l'arbre des appels et on additionne par niveau :

```text
niveau 0 :            n                      → n
niveau 1 :      n/2       n/2                → n
niveau 2 :   n/4  n/4  n/4  n/4              → n
…                                            
niveau log₂ n : n listes d'un élément        → n
```

Chaque niveau fusionne n éléments en tout, et il y a log₂ n niveaux : **O(n log n)**. Avec 100 000 colis, environ
1,7 million d'opérations au lieu de 5 milliards pour comparer toutes les paires.

Le découpage doit être **équilibré** : retirer un seul élément par appel (T(n) = T(n - 1) + O(n)) donne n
niveaux et O(n²). C'est le pire cas du **tri rapide** (saison 17), qui range les éléments de part et d'autre d'un
« pivot » puis trie chaque côté : quand le pivot est toujours le plus petit ou le plus grand, un côté est vide.

## Le théorème maître

Beaucoup d'algorithmes « diviser pour régner » ont la même forme : **a** appels sur des parts de taille **n/b**,
plus un travail **O(nᵈ)** pour découper et combiner. On écrit **T(n) = a T(n/b) + O(nᵈ)**. Le tri fusion :
a = 2, b = 2, d = 1. La recherche binaire de la saison 4 : un seul appel sur la moitié, plus une
comparaison, donc a = 1, b = 2, d = 0 (n⁰ = 1).

Le même arbre des appels donne la réponse. Au niveau i, il y a **aⁱ** appels, chacun sur une part de taille
n/bⁱ, qui coûte (n/bⁱ)ᵈ. Le travail du niveau vaut donc nᵈ × (a/bᵈ)ⁱ : d'un niveau au suivant, il est
**multiplié par a/bᵈ**. Tout se joue sur ce rapport, c'est-à-dire sur la comparaison entre a et bᵈ. L'arbre a **log_b n** niveaux :
le nombre de divisions par b pour passer de n à 1, comme log₂ et log₁₀ en saison 3.

| Cas | Ce qui se passe niveau par niveau | Coût total |
|---|---|---|
| a < bᵈ | le travail diminue : la racine pèse le plus | O(nᵈ) |
| a = bᵈ | chaque niveau coûte nᵈ, sur log_b n niveaux | O(nᵈ log n) |
| a > bᵈ | le travail augmente : les feuilles pèsent le plus | O(n^(log_b a)) |

Le premier cas vient de la somme géométrique (saison 3) : 1 + r + r² + … reste inférieure à 1 / (1 − r)
quand r < 1, donc tout le travail tient dans un multiple de celui de la racine. Dans le dernier cas, on compte
les feuilles : le nombre d'appels est multiplié par a à chaque niveau, sur log_b n niveaux, soit
a^(log_b n) = n^(log_b a) feuilles. Par exemple, pour a = 3, b = 2 et n = 1 024 : 10 niveaux, 3¹⁰ = 59 049
feuilles, et 1 024^1,585 donne bien environ 59 000.

Trois exemples :

- **Recherche binaire** : a = 1, bᵈ = 2⁰ = 1, donc a = bᵈ : O(n⁰ log n) = O(log n).
- **Tri fusion** : a = 2, bᵈ = 2¹ = 2, donc a = bᵈ : O(n log n), comme le tableau de niveaux plus haut.
- **Multiplication de Karatsuba** : pour multiplier deux nombres de n chiffres, on les coupe en deux moitiés.
  La méthode de l'école ferait quatre produits de moitiés ; une astuce de calcul n'en fait que trois, plus des
  additions en O(n). T(n) = 3T(n/2) + O(n) : a = 3 > bᵈ = 2, donc O(n^(log₂ 3)) ≈ O(n^1,58), mieux que le
  O(n²) de l'école.

Le théorème ne s'applique qu'aux parts de **même taille** n/b. T(n) = T(n − 1) + O(n), le découpage
déséquilibré du paragraphe précédent, n'a pas cette forme : on revient à l'arbre des appels, ici n niveaux.

## Personne ne trie mieux en comparant

Un tri qui ne fait que comparer des éléments doit pouvoir produire chacun des **n!** ordres possibles. Chaque
comparaison a deux issues : après k comparaisons, il ne distingue au plus que 2^k cas. Il faut donc
2^k ≥ n!, soit k ≥ log₂(n!) ≈ n log₂ n. Aucun tri par comparaison ne fait mieux que O(n log n) dans le pire cas,
et le tri fusion atteint cette borne. Les tris par comptage y échappent parce qu'ils lisent les valeurs (des
petits entiers) au lieu de les comparer.

## Calculer pendant la fusion

Le schéma sert bien au-delà du tri : on peut calculer une propriété de **toutes les paires** d'éléments sans les
énumérer. Pendant la fusion, quand l'élément de tête à droite est plus petit que celui de gauche, il est plus
petit que **tous** les éléments qui restent à gauche, puisque la moitié gauche est triée. Une seule comparaison
renseigne sur tout un groupe de paires.

## Prouver le tout

Par récurrence : une liste de 0 ou 1 élément est triée ; si les appels trient bien chaque moitié, la fusion,
prouvée en saison 4, produit une liste triée. La progression : chaque appel porte sur une liste strictement plus
courte, dès qu'elle a au moins deux éléments.
