- On retire d'abord un éventuel `\` de tête : `\Flotto\Report` et `Flotto\Report` sont la même classe.
- On garde le **plus long** préfixe qui commence le nom, sans dépendre de l'ordre de déclaration.
- Le constructeur garantit que chaque préfixe finit par `\` : `Flotto\` ne peut donc pas correspondre à
  `FlottoLegacy\Report`. C'est pour ça que Composer exige ce `\` final dans `composer.json`.
- Le reste du nom devient un chemin : `\` remplacés par `/`, plus `.php`. Si rien ne reste, ce n'est pas une classe.
