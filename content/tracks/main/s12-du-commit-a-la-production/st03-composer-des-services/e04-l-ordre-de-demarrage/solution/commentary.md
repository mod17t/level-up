- Une première passe normalise `depends_on` en `dépendance => condition` et vérifie tout dans l'ordre
  alphabétique : les erreurs sont détectées avant le calcul des vagues.
- Chaque vague prend les services non placés dont les dépendances sont toutes placées : c'est l'algorithme de
  Kahn, par niveaux.
- Une vague vide alors qu'il reste des services signale un cycle ; les services restants sont ceux du cycle et
  ceux qui en dépendent.
- L'ordre d'arrêt inverse les vagues : on n'arrête une base qu'une fois arrêtés ceux qui l'utilisent.
- `array_merge([], ...)` couvre le cas sans vague.
