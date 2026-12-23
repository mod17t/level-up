- **`fuel <> 'diesel'`** : `'essence'` et `'electrique'` sont gardées ; la ligne à `NULL` ne l'est pas
  (inconnu ≠ vrai). Résultat : **2**. Pour l'inclure : `fuel <> 'diesel' OR fuel IS NULL`.
- **`COUNT(*)`** compte 5 lignes ; **`COUNT(fuel)`** ignore le `NULL` (4) ; **`COUNT(DISTINCT fuel)`** compte les
  valeurs non nulles différentes : diesel, essence, electrique (3).
- **`NOT IN (5, NULL)`** équivaut à `driver_id <> 5 AND driver_id <> NULL`. La seconde comparaison est toujours
  inconnue : la condition n'est **jamais** vraie, **0** ligne. Le piège le plus courant avec une sous-requête
  `NOT IN (SELECT …)` qui ramène un `NULL` : préfère `NOT EXISTS`.
