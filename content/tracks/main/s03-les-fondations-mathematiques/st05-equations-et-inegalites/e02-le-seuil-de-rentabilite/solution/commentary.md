- **`seuil`** : l'inégalité `prix × n ≥ frais + cout × n` devient `marge × n ≥ frais` en retirant `cout × n` des deux
  côtés. Trois cas, dans cet ordre :
  - pas de frais : n = 0 convient déjà, quelle que soit la marge ;
  - marge nulle ou négative : le côté gauche ne grandit jamais, aucun n ne convient ;
  - sinon on divise par la marge, positive, et on arrondit vers le haut avec des entiers.
- L'ordre compte : tester la marge avant les frais renverrait `null` pour un tournoi sans frais, alors que zéro
  joueur suffit.
- **`prixMinimal`** : la même inégalité, avec le prix pour inconnue. Diviser par le nombre de joueurs (positif)
  donne `prix ≥ cout + frais / joueurs`, et le centime minimal est l'arrondi vers le haut de la fraction.
- Une boucle qui essaie n = 0, 1, 2… donnerait la bonne réponse, mais ferait un million de milliards de tours sur
  le cas des frais énormes. Et `ceil($frais / $marge)` passe par un nombre à virgule, qui n'a plus assez de
  chiffres exacts au-delà de 10¹⁶.
