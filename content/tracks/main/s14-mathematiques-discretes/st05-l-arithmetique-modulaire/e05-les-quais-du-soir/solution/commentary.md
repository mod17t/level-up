- **Codes** : sans contrainte, `Aⁿ` codes. Le défaut j est « le symbole obligatoire j est absent ». Forcer i
  symboles absents laisse `(A − i)ⁿ` codes, avec C(m, i) choix : `Σ (−1)ⁱ C(m, i) (A − i)ⁿ`. `pow(…, n, P)`
  calcule la puissance en O(log n) même pour n = 10¹⁸.
- **Quais** : sans capacité, C(n + k − 1, k − 1). Le défaut j est « le quai j dépasse c ». Forcer i quais à
  dépasser, c'est leur donner d'office c + 1 colis et répartir le reste librement :
  `Σ (−1)ⁱ C(k, i) C(n − i(c + 1) + k − 1, k − 1)`, tant que `i(c + 1) <= n`.
- **Modulo P** : factorielles jusqu'à `n + k`, puis l'inverse de la plus grande par Fermat, et les autres en
  redescendant (`1/(i − 1)! = i × 1/i!`) : un seul `pow` coûteux. Chaque coefficient coûte ensuite deux
  multiplications.
- Le `% P` final ramène la somme alternée entre 0 et P − 1 : en Python, `%` renvoie toujours un reste positif.
