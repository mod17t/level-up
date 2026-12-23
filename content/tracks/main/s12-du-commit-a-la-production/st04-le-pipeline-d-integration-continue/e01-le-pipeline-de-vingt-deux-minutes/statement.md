## Exemple commenté : le pipeline de vingt-deux minutes

Les jobs et leurs durées, sans aucun `needs` :

| Stage | Job | Durée |
|---|---|---|
| build | composer | 3 min |
| check | phpcs | 1 min |
| check | phpstan | 4 min |
| test | phpunit | 5 min |
| test | behat | 14 min |
| deploy | deploy | 1 min |

Chaque stage attend le plus long job du précédent : 3 + 4 + 14 + 1 = **22 minutes**.

Les corrections :

1. `needs: [composer]` sur `phpcs`, `phpstan`, `phpunit` et `behat` : les quatre démarrent à la minute 3.
2. `behat` découpé en quatre jobs parallèles (`parallel: 4`), environ 4 minutes chacun.
3. `deploy` garde son stage : il attend tous les tests.
4. `vendor/` devient un artefact de `composer` ; le cache reste, pour accélérer `composer` lui-même.

Le chemin critique devient `composer` (3) → `behat` (4) → `deploy` (1)… mais `phpunit` (5) dure plus que
`behat` découpé. Chemin critique réel : `composer` → `phpunit` → `deploy`, soit **9 minutes**. La prochaine
optimisation vise donc `phpunit`, et seulement lui.
