Trois corrections, chacune liée à une règle :

1. **La durée** : `DateTimeImmutable::diff` compte les mois du calendrier (`y * 12 + m`) au lieu de supposer des
   mois de 30 jours. Du 31 janvier 2023 au 30 janvier 2025, c'est 23 mois complets ; l'ancien calcul en trouvait 24.
2. **La revente** n'était jamais déduite. Elle l'est maintenant, mais seulement si `sold_on` est renseigné : avant
   la vente, `resale` n'est qu'une estimation.
3. **0 km** : la division est gardée par `km > 0` ; sinon `per_km` vaut `null`, que la vue affichera comme « — ».

Le coût au kilomètre est calculé à partir du total **arrondi** : c'est le chiffre affiché à l'écran qu'on divise.

Dans le vrai FlottO, il resterait à faire : appeler `Tco::compute` depuis le contrôleur, et remplacer le
`fetchRow('id = ' . $id)` par `find($id)` (l'injection repérée à l'étape 1), dans un commit séparé.
