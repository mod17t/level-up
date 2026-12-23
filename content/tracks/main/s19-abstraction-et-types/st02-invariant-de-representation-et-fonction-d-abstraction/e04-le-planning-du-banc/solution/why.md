Avant l'appel, l'invariant est vrai : les créneaux sont triés et disjoints. Le créneau modifié garde son début, donc sa place
dans la liste et sa relation avec le voisin précédent ne changent pas. La seule paire de voisins qui peut devenir fausse est
celle qu'il forme avec le suivant. Si la nouvelle fin ne dépasse pas le début de ce voisin, elle ne dépasse pas non plus le
début des créneaux d'après, qui commencent encore plus tard. Un seul test remplace donc cinquante comparaisons. C'est ce que
rapporte un invariant : chaque méthode travaille pour le garder vrai, et toutes les autres en profitent.
