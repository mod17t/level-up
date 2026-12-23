## Ticket SIL-1742 · La boîte à boucles

L'équipe veut une petite boîte à outils pour ses listes. L'intérêt est d'écrire les boucles toi-même : n'utilise pas les
streams (les tests ne le vérifient pas). Complète `Listes`, sans changer les signatures :

- `transformer(elements, f)` renvoie la liste des `f(x)`, dans l'ordre de `elements`.
- `filtrer(elements, garde)` renvoie la liste des éléments pour lesquels `garde` répond vrai, dans le même ordre.
- `reduire(elements, depart, etape)` part de `depart`, puis absorbe les éléments un à un, du premier au dernier.
  `etape.apply(absorbe, x)` donne le nouvel absorbé. Pour `[a, b]`, le résultat est
  `etape(etape(depart, a), b)`. Pour une liste vide, c'est `depart`.
- `tous(elements, garde)` dit si **tous** les éléments passent le test. Pour une liste vide, la réponse est vrai.
- `produit(facteurs)` renvoie le produit de tous les facteurs. Écris-la avec `reduire`, et choisis l'élément de départ
  pour que la liste vide donne un résultat neutre.

Règles communes :

- `transformer` et `filtrer` renvoient une **nouvelle** liste : modifier ensuite la liste reçue ne la change pas. Qu'elle
  soit modifiable ou non est libre.
- La liste reçue n'est jamais modifiée. Elle peut être non modifiable.
- `transformer`, `filtrer` et `reduire` appellent la fonction reçue **une seule fois** par élément, du premier au
  dernier. `tous` peut s'arrêter dès que la réponse est connue.
- Les listes ne contiennent pas de `null`, et les fonctions n'en renvoient pas. Une liste peut compter plusieurs
  centaines de milliers d'éléments.
