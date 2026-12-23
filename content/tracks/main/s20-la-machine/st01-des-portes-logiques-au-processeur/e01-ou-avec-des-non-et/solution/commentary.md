- Avec `a` = 1 et `b` = 0 : `p` est le contraire de `a`, donc 0 ; `q` est le contraire de `b`, donc 1. La dernière porte reçoit 0 et
  1 : elle rend 1, et « 1 ou 0 » vaut bien 1.
- Sans la porte du bas, la dernière porte reçoit `non a` et `b`. Avec `a` = 0 et `b` = 1, elle reçoit 1 et 1, donc rend 0. Un OU
  devrait rendre 1. Chaque porte compte : on ne peut pas en retirer une sans refaire la table.
- Une table de vérité n'est pas un échantillon. Chaque fil n'a que deux valeurs, donc deux fils n'ont que 2 × 2 = 4 combinaisons :
  les vérifier toutes est une **preuve**, une preuve par cas.
- Une entrée de plus double le nombre de lignes : 2 × 2 × 2 = 8. Avec 16 entrées (deux nombres de 8 bits), on en serait à 65 536
  lignes. C'est pourquoi on assemble de petits circuits déjà vérifiés, au lieu d'en écrire un gros.
- L'égalité utilisée ici, « a ou b = non ((non a) et (non b)) », est une loi de De Morgan : tu l'as rencontrée à la saison 3 en
  écrivant le contraire d'une condition.
