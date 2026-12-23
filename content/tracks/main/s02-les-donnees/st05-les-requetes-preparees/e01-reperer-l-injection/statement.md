## Exemple commenté : une saisie devenue du code

```php
$sql = "SELECT plate FROM vehicles WHERE status = 'active' AND plate = '" . $plate . "'";
```

Si l'utilisateur tape `AB-123-CD`, tout va bien. S'il tape `' OR 1=1 -- `, la requête devient :

```sql
SELECT plate FROM vehicles WHERE status = 'active' AND plate = '' OR 1=1 -- '
```

L'apostrophe ferme la chaîne, `OR 1=1` est toujours vrai, et `-- ` transforme la fin en commentaire : tout le parc
s'affiche, véhicules vendus compris. La saisie n'est plus une **donnée**, elle est devenue du **code**.

Une requête préparée envoie d'abord la requête avec un emplacement (`?` ou `:plate`), puis la valeur, séparément :
MySQL ne peut plus la confondre avec du SQL. Réponds aux questions pour vérifier les limites de cette protection.
