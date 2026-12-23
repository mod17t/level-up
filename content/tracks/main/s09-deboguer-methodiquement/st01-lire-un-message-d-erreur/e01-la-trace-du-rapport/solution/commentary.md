- Le message dit tout : l'argument n° 2 de `add` devait être un `int`, il a reçu une `string`, et l'appel vient de
  `Import.php` ligne 42. La trace le confirme et montre la valeur : `'3'`, une chaîne.
- `Standings::add` a raison de refuser : c'est son contrat. La valeur est **née** dans l'import, qui lit du texte
  dans un CSV. C'est là qu'on la valide et qu'on la convertit.
- Affaiblir le type ou retirer les types stricts ferait disparaître le message, pas le bug : un score « 3a » passerait
  silencieusement.
