- Le type `?Driver` est une **promesse** : un véhicule peut ne pas avoir de conducteur. Les tests ne l'ont pas
  essayé ; PHPStan, lui, lit le type et pose la question.
- Accéder à une propriété de `null` ne donne jamais le texte attendu : PHP émet un avertissement et la lecture vaut
  `null` ; comme la fonction promet une `string` (en mode strict), le retour lève ensuite une `TypeError`, et le
  rapport du matin s'arrête.
- Après le `if (... === null) return`, PHPStan sait que la valeur n'est plus nulle : c'est l'**affinage de type**.
- `list<Vehicle>` n'existe que pour PHPStan : PHP ne vérifie pas le contenu des tableaux.
