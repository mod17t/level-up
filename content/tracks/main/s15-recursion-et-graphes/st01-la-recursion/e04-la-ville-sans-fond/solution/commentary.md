- Un seul générateur, `_de_haut_en_bas`, fait le parcours ; les trois fonctions ne font que consommer ce qu'il
  produit. Le parcours est écrit une fois, testé trois fois.
- Chaque élément de la pile porte ce dont on a besoin plus tard : la zone, son niveau, son parent. C'est
  exactement ce que la pile d'appels retenait dans la version récursive.
- `reversed` empile les sous-zones à l'envers pour qu'elles ressortent dans l'ordre : c'est ce qui donne « la
  première de haut en bas » pour les égalités et les homonymes.
- Pour le chemin, retenir le parent de chaque zone coûte O(1) par zone ; porter le chemin complet dans chaque
  élément de la pile le recopierait à chaque niveau, soit O(n²) sur une chaîne de 3000 zones.
- Les dicts ne sont pas hachables : on retient les parents par `id(zone)`, valable tant que l'arborescence
  existe.
