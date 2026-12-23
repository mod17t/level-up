- Trois niveaux de fonctions pour un décorateur à paramètres : les paramètres, la fonction, l'appel.
- Le décorateur s'exécute à l'import du module ; l'enveloppe à chaque appel.
- `try: return …` puis `finally:` mesure tous les appels sans changer leur résultat ni leurs exceptions.
- Oublier les parenthèses d'un décorateur à paramètres est une erreur classique, et silencieuse jusqu'au
  premier appel.
