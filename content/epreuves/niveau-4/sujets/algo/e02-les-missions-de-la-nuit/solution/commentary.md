**Trier par fin** : une fois les missions triées par heure de fin, la meilleure prime avec les `i` premières se
déduit des précédentes. Soit la mission `i` est refusée (`meilleur[i - 1]`), soit elle est acceptée et s'ajoute à la
meilleure prime des missions qui finissent avant son début.

**Trouver les missions compatibles** : les fins sont triées, donc une recherche binaire (`bisect_right`) donne en
O(log n) combien de missions finissent au plus tard au début de la mission `i`. `bisect_right` et non
`bisect_left` : une mission qui finit pile au début reste compatible. O(n log n) en tout.

**Pourquoi pas glouton** : prendre la plus grosse prime d'abord, ou la mission qui finit le plus tôt, se trompe
dès que les primes diffèrent (une grosse mission contre trois petites). Et essayer tous les sous-ensembles, c'est
2^n.
