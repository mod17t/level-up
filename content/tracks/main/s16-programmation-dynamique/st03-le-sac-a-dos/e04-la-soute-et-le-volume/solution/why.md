Avec deux contraintes, décider des colis restants exige de connaître à la fois le poids et le volume encore
disponibles : l'état devient `(i, p, v)`. La table a `(n + 1) × (P + 1) × (V + 1)` cases, environ 150 000 pour
40 colis, 60 kg et 60 litres, et chaque case ne fait que deux lectures.

Pour le réassort, la question « quels modèles reste-t-il à considérer ? » disparaît : tous les modèles restent
toujours disponibles. Il suffit de savoir quelle capacité il reste, d'où une table à une dimension où chaque
capacité essaie chaque modèle comme dernier ajouté.
