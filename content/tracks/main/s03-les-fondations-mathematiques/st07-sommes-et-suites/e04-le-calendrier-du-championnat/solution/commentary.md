- **`matchsChampionnat`** compte les rencontres « vues d'une équipe » : chacune en a `n − 1`, soit `n(n − 1)` en
  tout. Ce nombre est exactement celui de l'aller-retour (chaque paire joue deux fois) ; le championnat simple en
  est la moitié. Le `max(…, 0)` règle le cas sans équipe, et le produit est nul pour une équipe seule.
- **`matchsElimination`** n'a besoin d'aucun logarithme : chaque match élimine **une** équipe, et le tournoi
  s'arrête quand il n'en reste qu'une. Les exemptions ne sont pas des matchs et ne changent donc rien.
- **`primesCumulees`** est la somme d'une suite arithmétique : nombre de termes × (premier + dernier) / 2. Le
  produit est toujours pair (si le nombre de victoires est impair, `victoires − 1` est pair, donc la parenthèse
  aussi), si bien que `intdiv` tombe juste. Sans victoire, le produit est nul.
- Toutes les opérations restent sous 2⁶³ pour deux milliards d'équipes, à condition de ne pas multiplier par 2
  **après** avoir formé `n(n − 1)` dans l'aller-retour : on renvoie ce produit tel quel.
- Une boucle de deux milliards de tours dépasse le temps alloué : le ticket demande « sans attendre ».
