## Ticket SIL-1703 · La liste persistante

L'équipe garde l'histoire de chaque réglage dans une liste, et recopiait la liste entière à chaque correction.
Complète `Liste<T>`, une liste chaînée persistante. Les deux cas (`Vide` et `Noeud`), `vide()`, `ajout` et
`taille` sont fournis ; il reste quatre méthodes :

- `element(position)` renvoie l'élément à cette position, 0 pour le premier.
- `remplacer(position, element)` renvoie une nouvelle version où l'élément à cette position est remplacé. Elle
  crée au plus **position + 1** nœuds : tout ce qui suit est partagé avec l'ancienne version.
- `suivieDe(autre)` renvoie les éléments de cette liste, puis ceux de `autre`. Elle crée au plus `taille()`
  nœuds : `autre` est partagée en entier.
- `versListe()` renvoie les éléments, dans l'ordre, dans une `List` de Java qui refuse toute modification.

```java
Liste<String> v1 = Liste.<String>vide().ajout("c").ajout("b").ajout("a");
v1.remplacer(1, "X").versListe();   // [a, X, c]
v1.versListe();                     // [a, b, c] : v1 n'a pas changé
```

Pour `element` et `remplacer`, une position négative, ou supérieure ou égale à `taille()`, lève
`IndexOutOfBoundsException` (message libre).

Les éléments ne sont jamais `null` : c'est la part de l'appelant, tu n'as pas à le vérifier. Une liste peut
compter **200 000 éléments**, et on peut en garder des dizaines de milliers de versions : comme `taille`, chaque
méthode doit marcher sur une liste de cette longueur.

Les tests comptent les nœuds créés à partir de l'identité des objets (`==`) : tu peux donc t'organiser comme tu
veux, tant que le partage est là.
