## Ticket SIL-1733 · La recette du matin

Une recette donne, pour certaines catégories, la fréquence minimale (en MHz) à exiger. L'essai de ce matin a
changé toutes les recettes de la journée : elles partageaient la même map. Complète le record
`Recette(String nom, Map<Categorie, Integer> frequencesMin)` pour qu'une recette ne change **jamais** après sa
construction. L'enum `Categorie` est fourni.

- **Construction.** Un nom `null` ou vide (espaces compris) lève `IllegalArgumentException` avec le message
  `nom vide`. Une fréquence nulle ou négative lève `IllegalArgumentException` avec le message
  `fréquence invalide : <fréquence>`. Le nom est vérifié en premier. Une map vide est permise.
- **Indépendance.** Modifier la map donnée au constructeur ne change pas la recette.
- **Lecture.** La map que renvoie `frequencesMin()` refuse toute modification
  (`UnsupportedOperationException`). Son ordre de parcours est libre.
- `frequenceMin(categorie)` renvoie la fréquence fixée par la recette. Si la recette n'en fixe pas pour cette
  catégorie, elle renvoie celle de l'enum (`categorie.frequenceMin()`).
- `avecNom(nom)` renvoie une recette de ce nom, aux mêmes fréquences.
- `avecFrequence(categorie, mhz)` renvoie une recette où la catégorie a cette fréquence, qu'elle ait déjà été
  fixée ou non.
- `sansFrequence(categorie)` renvoie une recette qui ne fixe rien pour cette catégorie. Si elle ne fixait déjà
  rien, le résultat est une recette égale à celle de départ.

Les trois dernières méthodes laissent la recette de départ intacte, et leur résultat respecte les règles de
construction : `avecNom("")` lève la même exception que le constructeur. La map donnée au constructeur n'est jamais
`null` et ne contient pas de `null` : les tests n'essaient pas ces cas.
