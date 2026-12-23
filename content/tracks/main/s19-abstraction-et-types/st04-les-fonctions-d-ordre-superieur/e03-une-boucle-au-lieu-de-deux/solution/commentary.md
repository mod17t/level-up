**Partie 1.** f agit en premier : 5 devient 15, puis g le double, 30. De même 1 devient 11, puis 22. Dans l'autre ordre,
3 devient 6, puis 16. La loi parle de `g∘f`, pas de `f∘g`.

**Partie 2.** La base est la liste vide : `map(f)([])` vaut `[]` par D0 (réponse D), et `map(g)([])` aussi.

Pour l'hérédité, on suppose la loi pour `reste` (F), une liste plus courte d'un élément. On n'a **pas** le droit de la
supposer pour `x suivi de reste` : c'est ce qu'on démontre. Puis, ligne par ligne :

1. D1 pour f sépare le premier élément : `f(x)` d'un côté, `map(f)(reste)` de l'autre.
2. D1 pour g sépare à nouveau : le premier élément, `f(x)`, devient `g(f(x))` (B).
3. Il reste `map(g)(map(f)(reste))` : c'est le membre de gauche de la loi, écrit pour `reste`. L'hypothèse de récurrence
   (E) permet de le remplacer par `map(g∘f)(reste)`. C'est la seule ligne où elle sert.
4. `g(f(x))` s'écrit aussi `(g∘f)(x)`, par définition de la composée (C).
5. D1 lue de droite à gauche, pour la fonction `g∘f`, recolle les deux morceaux : `map(g∘f)(x suivi de reste)` (A).

**Retour à l'exemple.** Pour `[3, 5, 1]`, la preuve dit : la loi vaut pour `[]`, donc pour `[1]`, donc pour `[5, 1]`, donc
pour `[3, 5, 1]`. Quatre dominos, et le même raisonnement pour un million.

La preuve suppose sans le dire que `f(x)` a la même valeur quel que soit le moment de l'appel. C'est vrai d'une fonction
pure. Avec un effet de bord, l'ordre des appels change (tous les f puis tous les g, ou f et g en alternance), et la
loi ne garantit plus rien.
