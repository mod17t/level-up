- `charger` vérifie d'abord, puis écrit : un retrait refusé ne laisse aucune trace dans les deux arbres.
- La feuille de `minis` est le couple `(charge, quai)` ; les couples se comparent d'abord par la charge, puis
  par le numéro, ce qui règle les égalités sans code particulier.
- Chaque ancêtre est recalculé à partir de ses deux enfants : quand la charge du quai le moins chargé
  remonte, le minimum remonte aussi.
- La requête démarre avec le couple `(inf, inf)`, que n'importe quel quai bat ; une plage vide est refusée
  avant la boucle, sinon elle renverrait ce neutre.
- Chaque opération touche O(log n) cases : des dizaines de milliers d'opérations restent
  instantanées.
