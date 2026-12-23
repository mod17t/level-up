- Le test fige le comportement **actuel**, même faux : son rôle est d'alerter si un refactoring le change sans le
  vouloir. Le nom documente l'anomalie pour le futur ticket de correction.
- La valeur attendue vient de l'exécution, pas de la spécification : c'est ce qui distingue un test de
  caractérisation d'un test classique.
- Les meilleures entrées traversent les conditions du code : une de chaque côté de chaque seuil.
- Un test qui échoue après un refactoring a fait son travail : le refactoring n'était pas neutre.
