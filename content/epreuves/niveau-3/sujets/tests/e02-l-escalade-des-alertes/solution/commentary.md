**Chaque seuil des deux côtés** : 14 et 15 minutes, 59 et 60, 29 et 30. Un test à 20 ou à 90 minutes ne distingue
pas `>=` de `>`, ni 30 de 45.

**L'acquittement sur une alerte critique** : c'est la règle la plus forte (elle passe avant tout le reste). La tester
seulement sur un avertissement laisse passer un code qui continue d'appeler l'astreinte pour une alerte déjà prise
en charge.

**Les deux bornes de la nuit** : 21:59 et 22:00 pour le début, 05:59 et 06:00 pour la fin. Comme l'heure est une
chaîne, ce sont des comparaisons de chaînes : elles marchent parce que le format `HH:MM` a toujours deux chiffres.

**Ce que la nuit ne change pas** : la règle ne touche que l'e-mail. Un test de nuit où il n'y a personne à prévenir
protège contre un code qui enverrait un SMS pour tout, la nuit.
