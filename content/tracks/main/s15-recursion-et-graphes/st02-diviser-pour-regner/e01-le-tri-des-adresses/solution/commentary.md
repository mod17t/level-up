- La taille est divisée par deux à chaque niveau : log₂ n + 1 niveaux, 11 pour 1 024 colis.
- Chaque niveau fusionne en tout les n colis : O(n) par niveau, O(n log n) au total.
- La **stabilité** vient du `<=` : à adresse égale, le colis de la moitié gauche (scanné plus tôt) sort d'abord.
  Le tri de Python (`sorted`) est stable lui aussi.
- La mémoire : les copies vivantes à un instant donné suivent un seul chemin de l'arbre, n/2 + n/4 + … < n,
  plus la liste fusionnée : O(n).
- La borne log₂(n!) ≈ n log₂ n vaut pour tout tri qui compare : une promesse en O(n) pour tout ordre est
  forcément fausse, sauf à exploiter la forme des valeurs (tri par comptage sur de petits entiers).
