## Ticket VOL-1433 · Le chargement optimal

Un colis est un triplet `(nom, poids, valeur)`, avec des poids entiers positifs et des valeurs entières
positives ou nulles. Dans `chargement.py`, `table_du_chargement` remplit déjà la table du sac à dos.

- **`chargement(colis, capacite)`** renvoie la meilleure valeur mais pas encore les colis : complète-la pour
  qu'elle renvoie `(valeur, noms)`, où `noms` est la liste des noms des colis d'un chargement optimal, dans
  l'ordre de la liste reçue.
- **`chargement_exact(colis, capacite)`** : la même chose, mais le chargement doit peser **exactement** la
  capacité (par exemple pour équilibrer un robot). `None` si aucun chargement n'y parvient.

S'il existe plusieurs chargements optimaux, n'importe lequel convient. Les soutes vont jusqu'à 500 kg et
60 colis. La liste reçue ne doit pas être modifiée.
