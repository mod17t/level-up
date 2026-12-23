- `final readonly class` : aucune propriété ne peut être réaffectée après le constructeur.
- Le constructeur est **privé** : on ne peut créer un carnet que par `start` (qui vérifie la plaque) ou `record`
  (qui vérifie le relevé). Il n'existe donc aucun carnet invalide.
- `record` construit un nouveau tableau avec l'opérateur `...` et renvoie un nouvel objet. Le tableau d'origine
  n'est pas touché : c'est une valeur, copiée à l'écriture par PHP.
- La vérification « le compteur recule » compare au **dernier** relevé : puisque chaque relevé a été vérifié à son
  ajout, la liste est toujours croissante, et `distance` peut se contenter du premier et du dernier.
