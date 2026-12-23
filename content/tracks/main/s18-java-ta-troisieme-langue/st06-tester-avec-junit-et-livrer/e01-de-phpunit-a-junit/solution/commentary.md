- Un `double` calculé peut différer de la valeur écrite dans le test au dernier chiffre près : la tolérance
  évite un échec qui ne correspond à aucun bogue. `assertSame` de PHPUnit n'a pas ce problème sur `75.0`, mais
  l'aurait sur `66.7`.
- L'ordre des arguments ne change pas le verdict du test, mais il change le message : inversés, ils feraient
  croire que le code renvoie la valeur attendue.
- `assertThrows` encadre exactement l'appel qui doit lever l'exception : une exception levée plus tôt, en
  préparant les données, ferait échouer le test au lieu de le faire passer par erreur.
- Chaque ligne du `@CsvSource` est un test distinct dans le rapport : on voit d'un coup d'œil quelle frontière
  est fausse.
