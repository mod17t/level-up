## Ce que la saison t'a appris

Tu sais maintenant lire une base comme un gestionnaire de parc : choisir des colonnes et des lignes (`SELECT`,
`WHERE`), les ranger (`ORDER BY`, `LIMIT`), raisonner avec `NULL`, relier des tables (`INNER JOIN`, `LEFT JOIN`),
compter et additionner par groupe (`GROUP BY`, `HAVING`, `COALESCE`), et exécuter tout cela depuis PHP sans
jamais coller une saisie dans le SQL.

Le ticket final les réunit toutes. Avant, un bilan te dit ce qui est solide et ce qui mérite une relecture.

## Lire le ticket avant d'écrire la requête

Un ticket de rapport se découpe en questions, une par clause :

1. **De qui part-on ?** « Chaque conducteur actif » : c'est la table de gauche, et le filtre `active` porte sur
   elle, donc dans `WHERE`.
2. **Que rattache-t-on ?** « Ses amendes non payées » : une jointure externe, avec la condition sur les amendes
   dans `ON`, pour ne perdre personne.
3. **Que calcule-t-on par groupe ?** Un nombre et un total : `COUNT` d'une colonne de droite, `SUM` protégé par
   `COALESCE`.
4. **Quels groupes garde-t-on ?** Un seuil sur un total : `HAVING`.
5. **Dans quel ordre ?** Un ordre choisi, puis un critère qui départage.

Puis une question de sécurité pour chaque morceau qui vient de l'utilisateur : est-ce une **valeur** (un
paramètre de `execute`) ou un morceau de **requête** (une liste blanche) ?

## Des nombres, pas des chaînes

`execute(['min' => 5000])` envoie chaque valeur **comme une chaîne**. MySQL convertit `'5000'` en nombre quand il
le compare à un nombre ; SQLite, lui, ne convertit pas toujours, en particulier face à un calcul comme une somme,
et considère alors qu'un nombre est toujours plus petit qu'une chaîne. Pour envoyer un vrai entier, on lie la
valeur une par une, avec son type :

```php
$stmt = $db->prepare('SELECT name FROM drivers WHERE agency = :agency LIMIT :n');
$stmt->bindValue('agency', $agency);                 // une chaîne, le type par défaut
$stmt->bindValue('n', $limit, PDO::PARAM_INT);       // un entier
$stmt->execute();
```

Dans l'autre sens, selon le pilote et sa configuration, PDO peut renvoyer un nombre sous forme de chaîne
(`"4500"`). Quand le ticket demande des entiers, convertis-les explicitement en PHP avec `(int)`, pour que
l'écran et les tests reçoivent toujours le même type.
