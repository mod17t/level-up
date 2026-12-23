- La ligne `ligne[c]` contient, après chaque colis, la meilleure valeur dans la capacité `c` avec les colis vus.
- Parcourir les capacités de la plus grande à la plus petite garantit que `ligne[c - poids]` n'a pas encore été
  mise à jour pour ce colis : elle vaut « sans ce colis », comme la ligne du dessus dans la table complète.
- Dans l'ordre croissant, le colis de 3 kg serait pris trois fois dans 9 kg : 30 au lieu de 10.
- S'arrêter à `poids` évite de parcourir les capacités où le colis ne tient pas ; elles ne changent pas.
