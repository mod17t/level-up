- **`on null`** : la méthode existe ; c'est l'objet qui manque. On remonte à l'origine de la variable (une recherche
  qui n'a rien trouvé, le plus souvent).
- **Mémoire épuisée** : la petite allocation finale n'est que la goutte qui déborde. La cause est ce qui a rempli la
  mémoire avant (saison 7).
- **Temps dépassé** : la ligne indiquée est celle où le chronomètre a sonné, souvent au milieu d'une boucle trop
  longue. Augmenter la limite cache le problème.
- **Clé absente** : un avertissement qui produit `null`, et des symptômes plus loin. Il faut lire les journaux dans
  l'ordre.
