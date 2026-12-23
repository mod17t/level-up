## Ticket SIL-1653 · Le rapport de lot

Réécris le rapport de fin de lot avec des streams (le record `Puce` et l'enum `Categorie` sont fournis) :

- `moyenneParCategorie(puces)` : la fréquence moyenne des puces de chaque catégorie présente dans le lot.
  La map se parcourt dans l'ordre de l'enum, et une catégorie sans puce n'y figure pas.
- `identifiantsPremium(puces)` : les identifiants des puces `PREMIUM`, triés, séparés par `, ` (une chaîne
  vide s'il n'y en a pas).
- `plusEfficace(puces)` : la puce qui a la meilleure efficacité (fréquence par watt) ; à efficacité égale,
  celle qui vient en premier dans le lot. Pour un lot vide, il n'y a pas de résultat.
- `parPlaquette(puces)` : le nombre de puces de chaque plaquette (la partie de l'identifiant avant le premier
  `-`), plaquettes triées par ordre alphabétique.
- `frequencesDistinctes(puces, seuil)` : les fréquences distinctes au moins égales à `seuil`, de la plus haute
  à la plus basse.
