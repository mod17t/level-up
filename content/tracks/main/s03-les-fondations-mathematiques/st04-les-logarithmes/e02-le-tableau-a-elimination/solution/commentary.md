- **`exempts`** : le tableau a 2 puissance `tours` places, la plus petite puissance de 2 qui accueille toutes les
  équipes. Les places sans équipe sont exactement les exemptions. Réutiliser `tours` évite de recalculer un
  logarithme, et la vérification « au moins une équipe » vient avec.
- **`enLice`** distingue le premier tour, où toutes les équipes inscrites jouent ou sont exemptées, des
  suivants : à partir du deuxième tour, le tableau est plein, et chaque tour divise par 2. Au dernier tour il en
  reste 2 = 2¹ ; en remontant d'un tour, on multiplie par 2. D'où l'exposant `tours - tour + 1`.
- Le contrôle du numéro de tour couvre aussi le tournoi d'une seule équipe, qui n'a aucun tour.
