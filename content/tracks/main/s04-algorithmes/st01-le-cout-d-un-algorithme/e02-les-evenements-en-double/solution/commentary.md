**Un seul passage** : `$seen` mémorise les identifiants déjà rencontrés, `$duplicates` ceux rencontrés une seconde
fois. Les deux tests `isset` et les deux écritures coûtent O(1) : O(n) au total, plus O(k log k) pour trier les
k doublons.

**Un doublon une seule fois** : `$duplicates` est lui aussi un tableau associatif ; un identifiant vu trois fois y
est écrit deux fois sur la même clé, sans créer de ligne en plus.

**Le piège des clés numériques** : PHP convertit une clé `'42'` en entier `42`. `array_keys` renverrait alors un
`int`, et `assertSame` le distinguerait de la chaîne `'42'`. `array_map('strval', …)` rétablit des chaînes ; le
test caché « identifiants numériques » le vérifie.

**Alternative** : `array_count_values($ids)`, puis garder les clés dont le compte est ≥ 2. Même coût, une ligne,
même piège des clés numériques.
