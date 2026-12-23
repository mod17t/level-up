- La correspondance PHPUnit → unittest est presque mot pour mot ; l'ordre `(obtenu, attendu)` est la seule
  vraie différence à retenir.
- `subTest` garde un test lisible tout en rapportant chaque cas séparément.
- Les flottants se comparent avec une tolérance, pas à l'égalité stricte.
- Un `try/except/pass` ne vérifie rien : `assertRaises` échoue si l'exception n'arrive pas.
