- **`jours`** simule les doublements. La boucle paraît naïve, mais elle fait au plus une soixantaine de tours
  pour un objectif de 10¹⁸ : chaque tour multiplie par 2, donc le nombre de tours est un logarithme, comme à
  l'étape suivante. Le cas « déjà atteint » sort tout seul, sans test particulier : la boucle ne tourne pas.
- **`cote`** prend `sqrt` comme **première estimation** seulement. Sur des entiers de 18 chiffres, le nombre à
  virgule n'a pas assez de chiffres exacts : pour 999 999 999² + 1, `sqrt` renvoie exactement 999 999 999, et
  l'arrondi vers le haut ne voit pas le joueur en trop.
- Les deux boucles de correction travaillent en **entiers exacts** : on monte tant que le carré est trop petit,
  puis on descend tant que le côté précédent suffirait encore. Chacune fait au plus un ou deux tours, car
  l'estimation est presque juste. Les produits restent sous 2⁶³ pour des côtés d'un milliard.
