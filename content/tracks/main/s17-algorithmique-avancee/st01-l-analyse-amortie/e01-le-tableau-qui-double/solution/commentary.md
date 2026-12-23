- Doubler la capacité rend la somme des recopies géométrique : moins de `n` pour `n` ajouts, O(1) amorti.
- Une croissance d'un pas fixe donne une somme arithmétique, O(n²) au total : l'amorti exige une croissance
  proportionnelle à la taille.
- Rétrécir au quart laisse une marge des deux côtés : aucune suite d'opérations ne peut provoquer deux
  recopies rapprochées.
- L'amorti garantit le temps total, pas la latence d'une opération : pour une limite par requête, il faut
  une structure en O(1) dans le pire cas (ou réserver la capacité d'avance).
