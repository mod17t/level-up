---
title: Ensembles, relations et fonctions
level: 3
kind: conceptual
minutes: 12
summary: Ensembles et opérations, produit cartésien, relations et leurs propriétés (réflexive, symétrique, transitive, antisymétrique), relations d'équivalence et classes, ordres, fonctions injectives, surjectives, bijectives.
seeAlso: [maths.logique, maths.denombrement, algo.union-find]
---
## Ensembles

Union `A ∪ B`, intersection `A ∩ B`, différence `A \ B`, complémentaire, inclusion `A ⊆ B`. En Python :
`a | b`, `a & b`, `a - b`, `a <= b`. Le **produit cartésien** `A × B` contient les couples `(a, b)` ; en notant
`|A|` le nombre d'éléments de A (son cardinal), `|A × B| = |A| × |B|`. L'ensemble des **parties** de A a `2^|A|` éléments.

## Relations

Une relation R sur E est un ensemble de couples de E × E. Elle est :

- **réflexive** si `(x, x) ∈ R` pour tout x de E ;
- **symétrique** si `(x, y) ∈ R` entraîne `(y, x) ∈ R` ;
- **antisymétrique** si `(x, y)` et `(y, x)` dans R entraînent `x = y` ;
- **transitive** si `(x, y)` et `(y, z)` dans R entraînent `(x, z) ∈ R`.

Une relation **d'équivalence** (réflexive, symétrique, transitive) découpe E en **classes** disjointes : « avoir le
même reste modulo 7 », « être reliés par des trottoirs ». Pour ranger des objets par classe, on calcule un
**représentant canonique** de chaque classe et on regroupe par représentant.

Une relation **d'ordre** est réflexive, antisymétrique et transitive : « divise », « est inclus dans ». Un ordre
peut être **partiel** (deux éléments incomparables).

La **fermeture transitive** de R est la plus petite relation transitive qui la contient : « peut atteindre ».

## Fonctions

Une fonction f : A → B associe à chaque a un unique f(a).

- **Injective** : deux éléments distincts ont des images distinctes (pas de collision).
- **Surjective** : tout élément de B est atteint.
- **Bijective** : les deux ; elle a une réciproque, et `|A| = |B|` si les ensembles sont finis.

Une fonction de hachage d'un grand ensemble vers un petit ne peut pas être injective : c'est le principe des
tiroirs.
