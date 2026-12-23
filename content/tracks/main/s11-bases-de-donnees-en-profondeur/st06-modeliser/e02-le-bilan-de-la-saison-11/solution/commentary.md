- L'égalité d'abord, la plage ensuite : l'index sert à chercher et à trier.
- `UPPER(plate)` empêche l'index ; on normalise la donnée à l'écriture pour comparer la colonne nue. Deux autres
  issues existent : avec une collation insensible à la casse (`_ci`, celle par défaut), `plate = ?` ignore déjà
  la casse et la fonction était inutile ; et depuis MySQL 8.0.13, un index fonctionnel sur `(UPPER(plate))` sert
  à cette expression exacte.
- Un N+1 corrigé sans test revient au prochain changement ; le test compte les requêtes sur un grand volume.
- Seul l'appelant valide sa transaction ; le service pose un point de sauvegarde.
- Entre deux requêtes HTTP, aucun verrou ne tient : la version voyage avec le formulaire.
- `RANK` : ex æquo au même rang, puis un saut ; la partition sépare les agences.
- Agréger chaque table de faits à part, puis joindre.
