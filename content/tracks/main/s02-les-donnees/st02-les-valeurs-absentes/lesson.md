## Pourquoi c'est important

`NULL` est la source de bugs SQL la plus fréquente, parce qu'ils sont **silencieux** : la requête s'exécute, ne
lève aucune erreur, et renvoie simplement trop peu de lignes. Comprendre `NULL`, c'est éviter des listes
mystérieusement vides.

## `NULL` veut dire « inconnu »

Dans une table de contacts, `phone` vaut `NULL` quand on ne connaît pas le numéro. Ce n'est ni `0`, ni une chaîne
vide : c'est une **absence** de valeur.

Toute comparaison avec `NULL` donne **inconnu** (`NULL`), jamais vrai ni faux :

| Expression | Résultat |
|---|---|
| `NULL = NULL` | inconnu |
| `NULL <> 5` | inconnu |
| `NULL > 0` | inconnu |
| `phone IS NULL` | vrai ou faux |

Pourquoi ? Deux valeurs inconnues ne sont pas forcément égales : deux contacts sans numéro connu n'ont pas pour
autant le même numéro.

## `WHERE` ne garde que le vrai

`WHERE` garde une ligne seulement si sa condition est **vraie**. « Inconnu » ne suffit pas : la ligne disparaît.

```sql
SELECT name FROM contacts WHERE phone = NULL;     -- toujours vide, sans erreur
SELECT name FROM contacts WHERE phone IS NULL;    -- les contacts sans numéro
SELECT name FROM contacts WHERE phone IS NOT NULL;
```

## La logique à trois valeurs

Avec `AND`, `OR` et `NOT`, l'inconnu se propage, sauf quand le résultat est certain :

- `faux AND inconnu` = faux ; `vrai AND inconnu` = inconnu ;
- `vrai OR inconnu` = vrai ; `faux OR inconnu` = inconnu ;
- `NOT inconnu` = inconnu.

Piège classique : `WHERE city <> 'Lyon'` **exclut aussi** les contacts dont la ville est `NULL`. Pour les garder :
`WHERE city <> 'Lyon' OR city IS NULL`.

## Méthode

Pour chaque colonne qui peut être vide, demande-toi : « que devient ma condition sur une ligne où elle vaut
`NULL` ? ». Écris la réponse (vrai, faux, inconnu) avant d'exécuter.
