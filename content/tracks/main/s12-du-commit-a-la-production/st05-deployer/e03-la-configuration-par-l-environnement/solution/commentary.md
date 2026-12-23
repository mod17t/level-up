- Toutes les règles alimentent la même liste d'erreurs ; l'exception n'est levée qu'à la fin, avec tout ce qui ne
  va pas : on corrige le déploiement en une fois.
- Les messages sur `DATABASE_URL` et `APP_SECRET` ne citent jamais la valeur reçue.
- `filter_var` vérifie la plage ; la comparaison avec le texte d'origine refuse `010` ou ` 10`, que `filter_var`
  accepterait.
- La règle de production vient après la lecture de `DEBUG` : elle s'appuie sur la valeur interprétée.
- Le résumé reconstruit l'URL à partir de ses morceaux, mot de passe remplacé ; le secret n'est jamais affiché.
