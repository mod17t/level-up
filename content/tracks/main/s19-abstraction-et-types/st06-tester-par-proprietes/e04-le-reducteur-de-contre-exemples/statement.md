## Ticket SIL-1764 · Le réducteur de contre-exemples

Les tests par propriétés trouvent des échecs sur des lots de milliers de puces : illisible. Écris
`Reducteur.reduire(liste, echoue)`, qui rend l'échec lisible.

- `liste` est l'entrée qui a fait échouer un test ; `echoue` est un prédicat : `echoue.test(l)` répond vrai si la liste
  `l` fait encore échouer le test. Il répond toujours pareil pour la même liste.
- Si `liste` elle-même n'échoue pas, lève `IllegalArgumentException`.
- Sinon, renvoie un **extrait** de `liste` : on a retiré des éléments, sans changer l'ordre des autres ni rien ajouter. Deux
  éléments égaux à deux places restent deux éléments distincts.
- L'extrait **échoue** encore, et il est **minimal** : si l'on en retire un élément, n'importe lequel, le reste n'échoue
  plus. Un extrait vide est permis si la liste vide échoue.
- `liste` n'est pas modifiée.
- Sur une liste de 10 000 éléments dont trois suffisent ensemble à l'échec, `echoue` est appelé au plus **1 000 fois**.

Plusieurs extraits peuvent convenir : par exemple, si `echoue` répond vrai pour toute liste d'au moins trois éléments,
n'importe quel extrait de trois éléments est minimal. Les tests acceptent tous ceux qui respectent ces règles.

Le prédicat peut être capricieux : retirer `c` peut être impossible au début, puis possible une fois `b` retiré.
