- **Quatre quarts** : a = 4, b = 4, d = 1, donc bᵈ = 4 = a : chaque niveau coûte n, sur log₄ n niveaux,
  O(n log n). Couper en quatre plutôt qu'en deux ne change que la base du logarithme, donc une constante.
- **2T(n/2) + O(n²)** : le travail par niveau est divisé par deux à chaque niveau (a/bᵈ = 1/2) ; la somme
  n² (1 + 1/2 + 1/4 + …) reste sous 2n² : O(n²).
- **Huit produits de blocs** : a = 8, bᵈ = 4, les feuilles pèsent le plus. Il y en a 8^(log₂ n) = n^(log₂ 8)
  = n³.
- **T(n/2) + O(n)** : a = 1, bᵈ = 2, la racine pèse le plus : O(n). Ce n'est pas la recherche binaire, dont le
  travail par appel est O(1) (d = 0, et alors a = bᵈ = 1).
- **Sept produits** : a = 7 > 4, toujours le cas des feuilles, mais l'exposant devient log₂ 7 ≈ 2,81. Gagner un
  appel sur huit change l'exposant, pas seulement une constante : c'est l'idée de Strassen, comme celle de
  Karatsuba pour les nombres.
- **2T(n − 1) + O(1)** : les parts ont la taille n − 1, pas n/b. L'arbre a n niveaux, et le niveau i a 2ⁱ
  appels : environ 2ⁿ appels en tout.
