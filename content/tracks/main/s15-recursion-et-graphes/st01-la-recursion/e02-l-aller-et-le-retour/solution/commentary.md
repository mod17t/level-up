- `charger(3)` affiche les trois « aller » à la descente, « quai » au cas de base, puis les « retour » dans
  l'ordre inverse : chaque appel reprend là où il attendait, avec le poids accumulé en dessous.
- `print(charger(3))` n'affiche 6 qu'après toute la récursion.
- `zones` affiche **avant** de descendre (ordre préfixe) ; `reversed` visite sud avant nord ; le préfixe
  s'allonge d'un tiret par niveau.
