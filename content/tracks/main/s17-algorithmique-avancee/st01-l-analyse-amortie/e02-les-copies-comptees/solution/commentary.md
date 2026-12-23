- Doubler : 1 + 2 + 4 = 7 recopies pour 8 ajouts, 15 pour 9 (l'agrandissement de 8 à 16 vient d'avoir lieu).
  Juste après un doublement, le total frôle `n` ; il ne le dépasse jamais.
- Ajouter 2 : 1 + 3 + 5 + 7 = 16 recopies pour 9 ajouts, déjà plus que le doublement, et l'écart se creuse
  comme `n²`.
- Six incréments font 10 basculements : 1, 2, 1, 3, 1, 2. Le bit `i` bascule une fois tous les `2^i`
  incréments, d'où moins de `2n` basculements au total : O(1) amorti, alors qu'un incrément isolé peut
  basculer tous les bits.
- La pile : chaque indice entre une fois et sort au plus une fois. Le relevé 4 dépile deux indices d'un coup,
  et pourtant le total des dépilements ne dépasse jamais le nombre de relevés.
