## Ticket VOL-1444 · Les phases de recharge

`releves` est la liste des niveaux de batterie d'un robot (des entiers positifs), dans l'ordre du temps. Une
**phase de recharge** est une sous-séquence de relevés (pas forcément consécutifs, mais dans l'ordre du temps)
strictement croissante. Dans `releves.py`, écris :

- **`recharge_lente(releves, ecart_max)`** : une plus longue phase de recharge dont chaque hausse, d'un relevé
  de la phase au suivant, vaut **au plus** `ecart_max`. Renvoie la liste de ses valeurs.
- **`recharge_la_plus_forte(releves)`** : `(somme, phase)`, la phase de recharge dont la somme des valeurs est
  la plus grande.

S'il y a plusieurs réponses optimales, n'importe laquelle convient. Liste vide (et somme 0) pour une liste
de relevés vide. Jusqu'à 1000 relevés. La liste reçue ne doit pas être modifiée.
