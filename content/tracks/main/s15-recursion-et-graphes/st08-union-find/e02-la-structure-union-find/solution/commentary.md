- `trouver` remonte d'abord jusqu'à la racine, puis reparcourt le chemin pour le raccrocher à elle :
  deux boucles, aucune récursion.
- `unir` compare les tailles des **racines** : seule la taille d'une racine est à jour.
- Le nombre de groupes baisse seulement quand une fusion a vraiment lieu.
- `liaisons_redondantes` s'appuie sur la valeur de retour d'`unir` : une liaison est redondante exactement
  quand elle ne fusionne rien.
- Sur une chaîne de 40 000 unions faites dans le pire ordre, l'union par taille garde des arbres plats ; sans
  elle et sans compression, chaque question remonterait toute la chaîne.
