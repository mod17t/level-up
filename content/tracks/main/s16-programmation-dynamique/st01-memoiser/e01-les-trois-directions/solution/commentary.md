- Un recouvrement se voit dans l'arbre d'appels : le même nœud y apparaît plusieurs fois.
- Le coût d'une version mémoïsée se compte en états différents, pas en appels : `(l + 1) × (c + 1)` ici.
- Laisser les données fixes hors des arguments rend l'état hachable et le cache propre à chaque plan.
- Mémoïser n'aide que s'il y a recouvrement ; et cela ne retire pas la récursion, donc pas la limite de
  profondeur.
