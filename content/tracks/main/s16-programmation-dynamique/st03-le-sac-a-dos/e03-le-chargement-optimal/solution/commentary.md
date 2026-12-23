- `remonter` compare chaque case à celle du dessus : si la valeur diffère, le colis était nécessaire ; on
  le note et on continue avec la capacité qu'il laisse. Les noms sortent à l'envers, on les retourne.
- `chargement_exact` réutilise la même table avec une seule différence : la ligne sans colis vaut 0 pour la
  capacité 0 et `-inf` partout ailleurs. `-inf + valeur` reste `-inf`, et perd contre toute valeur réelle dans
  `max` : les cases inatteignables le restent d'elles-mêmes.
- La même remontée fonctionne pour les deux tables, car elle ne suppose rien sur les valeurs de départ.
- Un colis de valeur 0 peut être nécessaire pour remplir exactement : c'est la différence de valeur entre deux
  cases (0 contre `-inf`) qui le révèle.
