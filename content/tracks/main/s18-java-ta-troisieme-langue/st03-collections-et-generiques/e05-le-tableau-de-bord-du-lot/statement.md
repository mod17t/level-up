## Ticket SIL-1635 · Le tableau de bord du lot

Écris la classe `TableauDeBord` (le record `Puce` et l'enum `Categorie` sont fournis) :

- `parCategorie(puces)` renvoie le nombre de puces de chaque catégorie. **Toutes** les catégories y figurent,
  même avec 0, et la map se parcourt dans l'ordre de déclaration de l'enum (`PREMIUM`, `STANDARD`, `ECO`,
  `REBUT`).
- `plusRapides(puces, n)` renvoie les `n` puces les plus rapides, de la plus rapide à la plus lente ; à
  fréquence égale, par identifiant croissant. S'il y a moins de `n` puces, elle les renvoie toutes. Un `n`
  négatif lève `IllegalArgumentException` (`n invalide : <n>`). La liste reçue ne doit pas être modifiée : elle
  peut d'ailleurs être non modifiable.
- `consommationTotale(puces)` renvoie la consommation totale en mW. Un lot peut compter des millions de puces.
