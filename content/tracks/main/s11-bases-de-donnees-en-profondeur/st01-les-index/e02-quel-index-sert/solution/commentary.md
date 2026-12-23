- Le préfixe s'arrête au premier « trou » : sans condition sur `status`, `plate` ne sert plus à chercher.
- Deux colonnes fixées par égalité, puis `plate` dans l'ordre : le tri est déjà fait.
- `IN` sur la première colonne revient à quelques égalités : l'index sert, avec la plage sur la seconde.
- La clé primaire voyage dans chaque index secondaire : un index sur `driver_id` couvre `SELECT id, driver_id`.
- `plate = 482` compare une chaîne à un nombre : MySQL convertit chaque `plate` en nombre, et l'arbre trié sur les
  chaînes ne sert plus. `LIKE 'AB-%'` est une plage, il utilise l'index.
