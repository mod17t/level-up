- Les exécutions sont d'abord regroupées par test, dans l'ordre : chaque verdict ne regarde que l'historique d'un
  test.
- Un tableau `commit => résultats vus` détecte le clignotement dès qu'un commit a les deux résultats.
- Les verdicts sont testés dans l'ordre de priorité de l'énoncé : clignotant, stable, réparé, puis cassé.
- Pour « cassé », on remonte depuis la fin tant que l'exécution précédente échoue.
