**Le complément** : pour chaque ticket `j`, la question n'est pas « avec quel ticket fait-il le total ? » mais
« ai-je déjà vu le montant `total - amounts[j]` ? ». Un tableau associatif y répond en O(1) : O(n) au total, au lieu
de O(n²) pour toutes les paires.

**L'ordre de la consigne** : en parcourant `j` dans l'ordre et en s'arrêtant à la première paire trouvée, on obtient
le plus petit `j`. Garder la **première** position de chaque montant (`??=`) donne le plus petit `i`.

**Le piège du même ticket** : on cherche le complément **avant** d'ajouter le ticket courant. Sinon,
`[500]` avec un total de 1 000 trouverait le ticket associé à lui-même.
