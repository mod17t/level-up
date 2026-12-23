- **LIMIT** : l'ordre logique est filtrer, trier, puis couper. Les 5 lignes gardées sont les 5 premières du tri.
- **NULL et `<>`** : comparer `NULL` à 3 ne donne ni vrai ni faux, mais inconnu, et `WHERE` ne garde que le vrai.
  Pour garder les véhicules de pool, il faut ajouter `OR driver_id IS NULL`. Aucune version de MySQL n'y change rien.
- **Jointure interne** : `d.id = NULL` est inconnu, aucun conducteur ne correspond, le véhicule disparaît.
- **`COUNT(*)`** compte les lignes du groupe, et la jointure externe en a produit une, remplie de `NULL` à droite.
  C'est `COUNT(f.id)` qui donne 0.
- **`SUM` sur rien** vaut `NULL` : `COALESCE(SUM(f.amount_cents), 0)` le remplace par 0.
- **Filtre de droite dans `WHERE`** : les lignes de ce conducteur ont toutes un `paid_at` rempli, le `WHERE` les
  écarte toutes, et la jointure externe ne sert plus à rien. Le filtre doit aller dans le `ON`.
- **`HAVING`** filtre des groupes, après le regroupement ; `WHERE` ne connaît pas encore les groupes, et un `ON`
  ne peut pas utiliser une fonction d'agrégat.
- **Requête préparée** : la saisie voyage à part, elle ne peut plus devenir du SQL. `addslashes` dépend de
  l'encodage et s'oublie facilement ; `LIMIT 1` n'empêche pas de lire une ligne qu'on ne devrait pas voir.
- **Jokers** : une requête préparée protège la structure, pas le sens de la valeur. Dans `LIKE`, `_` reste un joker
  qui remplace n'importe quel caractère, d'où l'échappement avec `ESCAPE`.
- **Types stricts** (saison 1) : une chaîne passée à un paramètre `int` n'est pas convertie, PHP lève une `TypeError`.
- **Mutants** (saison 1) : un mutant que les tests font échouer est « tué » ; s'ils passent malgré l'erreur, il a
  survécu, et il manque un test.
