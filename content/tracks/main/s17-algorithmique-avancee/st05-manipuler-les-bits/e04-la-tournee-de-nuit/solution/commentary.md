- L'état est `(masque, dernier)` : les arrêts déjà faits et celui où l'on se trouve. L'ordre dans lequel les
  arrêts du masque ont été faits ne change rien à la suite de la tournée.
- Le dépôt est toujours dans le masque : seuls les masques impairs sont utiles, `range(1, 1 << n, 2)`.
- Les masques sont parcourus par ordre croissant : ajouter un arrêt fait grandir le masque, donc chaque case
  est définitive quand on l'étend.
- `precedent` garde l'arrêt d'où vient chaque meilleur chemin ; on reconstruit l'ordre en remontant depuis la
  fin, en retirant à chaque pas l'arrêt du masque.
- 2^11 × 11 états, au plus 10 transitions chacun : environ 225 000 opérations, contre 3,6 millions d'ordres
  pour l'essai exhaustif (et 39 millions pour douze arrêts).
