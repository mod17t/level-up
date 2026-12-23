## Ticket SIL-1752 · Combien de valeurs ?

Avant de réécrire les règles de tri, l'équipe relit les types du banc de test : combien de valeurs permettent-ils,
et combien ont un sens ? Rappel : l'enum `Categorie` a quatre constantes (`PREMIUM`, `STANDARD`, `ECO`, `REBUT`), et
`Regle` est celle du cours, dont les cas sont importés (`Non` pour `Regle.Non`, `Constante` pour `Regle.Constante`).

Compte à la main, sur papier s'il le faut : une valeur par ligne, puis cherche le calcul qui va plus vite.
