## Ticket VOL-1322 · Les chargements exacts

Chaque colis est un tuple `(ident, poids_kg)`. Dans `soute.py` :

- **`chargements_exacts(colis, capacite)`** : toutes les façons de remplir la soute **exactement**, chacune
  sous forme de liste d'identifiants dans l'ordre des colis reçus. Les chargements sont listés dans l'ordre où
  les produit un backtracking qui essaie les colis dans leur ordre d'origine. Le squelette est là : complète
  la boucle.
- **`meilleur_chargement(colis, capacite)`** : le chargement le plus lourd qui tient dans la soute (poids
  total au plus égal à la capacité) ; à poids égal, celui qui a le moins de colis ; s'il en reste plusieurs,
  le premier produit par le même backtracking. Une liste vide si aucun colis ne tient.

Les poids sont des entiers ou des demi-kilos. Une soute reçoit au plus seize colis candidats.
