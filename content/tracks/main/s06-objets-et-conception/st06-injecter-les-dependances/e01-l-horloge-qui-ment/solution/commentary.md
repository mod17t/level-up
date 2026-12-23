- L'horloge figée rend le test **déterministe** : il donne le même résultat aujourd'hui, dans un an, et la veille du
  changement d'heure.
- Le faux envoi **enregistre** ce qu'il reçoit : le test vérifie le comportement (qui reçoit quoi) sans effet de bord.
- Les vraies dépendances sont créées à **un seul endroit**. `ReminderService` ne sait pas s'il tourne en test ou en
  production, et n'a pas à le savoir.
- `Price` ou `Booking` sont des valeurs : rien à remplacer, rien à injecter.
