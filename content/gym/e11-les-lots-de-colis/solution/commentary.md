**Le backtracking** : on construit un lot colis par colis, en ne regardant que les colis **après** le dernier
choisi (chacun sert au plus une fois, et l'ordre ne compte pas). Quand le reste vaut 0, le lot est complet.

**L'élagage** : les poids sont triés ; dès qu'un poids dépasse le reste, tous les suivants aussi : `break`.

**Les doublons** : à une **même place** du lot, deux colis de même poids donnent exactement les mêmes lots. On ne
garde que le premier (`i > debut and tries[i] == tries[i - 1]`). Le second reste utilisable plus loin dans le lot,
ce qui permet `[1, 1, 6]`.

**Pourquoi c'est indispensable** : sur trente colis de poids 1, la recherche sans cette règle parcourt des
millions de sous-ensembles qui donnent tous le même lot ; avec, elle n'en suit qu'un. Dédoublonner **à la fin**
avec un `set` donne la bonne réponse, mais après avoir fait tout ce travail.
