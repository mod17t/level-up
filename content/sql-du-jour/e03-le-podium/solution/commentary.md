**Trier sur l'agrégat** : `ORDER BY wins DESC` utilise l'alias calculé par le `SELECT`. MySQL l'autorise dans
`ORDER BY` (pas dans `WHERE`, évalué avant le calcul).

**`LEFT JOIN` + `COUNT(m.id)`** : les joueurs sans victoire restent, avec 0. Avec un `JOIN`, un tournoi qui n'a
qu'un seul gagnant n'afficherait qu'une marche sur trois.

**Le second critère** rend le podium déterministe quand deux joueurs ont autant de victoires.
