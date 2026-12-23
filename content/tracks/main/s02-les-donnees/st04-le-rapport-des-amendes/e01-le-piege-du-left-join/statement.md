## Exemple commenté : la jointure externe

`LEFT JOIN` garde **toutes** les lignes de la table de gauche. Quand une ligne de gauche n'a aucune correspondance à
droite, MySQL la complète par des `NULL` :

| d.last_name | f.id | f.amount | f.paid_at |
|---|---|---|---|
| Morel | 1 | 135.00 | NULL |
| Morel | 2 | 90.00 | 2026-10-02 |
| Garnier | NULL | NULL | NULL |

Garnier n'a pas d'amende, mais il reste là, avec une ligne complétée par des `NULL`. Trois pièges en découlent :
ce que comptent `COUNT(*)` et `COUNT(colonne)`, où placer une condition sur la table de droite, et ce que vaut une
somme sur des `NULL`. Réponds aux questions pour les démonter un par un.
