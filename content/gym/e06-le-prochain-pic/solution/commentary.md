**La pile des relevés en attente** : elle garde les minutes qui n'ont pas encore trouvé plus haut qu'elles. Leurs
charges **décroissent** du fond vers le sommet (au sens large) : sinon, la plus basse aurait déjà eu sa réponse.

**Un nouveau relevé** répond à toutes les minutes du sommet qui sont strictement plus basses, puis s'empile. Il
s'arrête à la première qui ne l'est pas : celles d'en dessous sont encore plus hautes.

**Pourquoi c'est O(n)** : chaque minute entre une fois dans la pile et en sort au plus une fois. La boucle `while`
imbriquée fait au plus n tours **sur toute la liste** (analyse amortie).

**Le piège** : `<` et non `<=` pour dépiler. Avec `<=`, une minute égale prendrait pour réponse une charge qui n'est
pas strictement plus haute.
