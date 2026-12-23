## Ticket VOL-1414 · Les étiquettes collées

Une ancienne imprimante colle les codes de zone sur les étiquettes, sans séparateur : `GARE` peut se lire
`GA RE`, `GA R E` ou `GAR E` si ces codes existent. Dans `etiquettes.py`, écris :

- **`lectures(etiquette, codes)`** : le nombre de façons de découper l'étiquette en une suite de codes de la
  liste `codes` (chaque code peut servir plusieurs fois). Une étiquette vide se lit d'une seule façon.
- **`lecture_la_plus_courte(etiquette, codes)`** : la lecture qui utilise le moins de codes, sous forme de
  liste ; s'il y en a plusieurs, la plus petite au sens de la comparaison des listes en Python. `None` si
  l'étiquette est illisible, `[]` si elle est vide.

Les codes sont des chaînes non vides. Les étiquettes ont au plus 22 caractères, mais peuvent se lire de
plusieurs millions de façons. La liste `codes` ne doit pas être modifiée.
