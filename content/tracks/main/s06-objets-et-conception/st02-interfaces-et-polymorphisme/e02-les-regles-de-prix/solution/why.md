Parce qu'une règle mal construite ne doit pas pouvoir circuler dans l'application. Si la vérification est dans
apply, une PercentDiscount(120) peut être créée à l'ouverture d'une campagne, stockée, passée de service en service,
et n'échouer que bien plus tard, au moment d'un achat, loin de la ligne qui l'a créée. Vérifiée à la construction,
l'erreur apparaît tout de suite, à l'endroit exact où la valeur invalide est introduite.
