## Exemple commenté : les cinq pourquoi

Le classement plante : `Warning: Undefined array key "Cerfs"`. Sam propose :

```php
$points = $table[$team]['points'] ?? 0;
```

En revue, Charlie refuse et déroule les cinq pourquoi : la clé manque parce que le tableau n'est construit qu'à
partir des matchs, et les Cerfs n'ont pas joué (matchs reportés). Avec le correctif de Sam, la page ne plante
plus, mais les Cerfs n'apparaissent toujours pas au classement.

La demande de fusion finale contient :

```
ARE-805 Les équipes sans match apparaissent au classement

- test : test_equipe_sans_match (échouait : les Cerfs absents)
- correctif : le tableau est initialisé à partir de la liste des équipes
```

Et le post-mortem, trois paragraphes : chronologie, impact (une équipe absente du classement pendant deux
semaines), cause racine, actions (le test ajouté, une vérification « autant de lignes que d'équipes inscrites »).

Explique la démarche.
