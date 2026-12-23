## Le pont avec la saison 1

À la saison 1, la CI était un voyant vert ou rouge sur ta merge request. C'est un programme comme un autre : on
peut le lire, mesurer ce qui le ralentit, et le rendre fiable.

## Stages et needs

```yaml
stages: [build, check, test, deploy]

composer:   { stage: build, script: composer install, artifacts: { paths: [vendor/] } }
phpstan:    { stage: check, needs: [composer], script: vendor/bin/phpstan }
phpcs:      { stage: check, needs: [composer], script: vendor/bin/phpcs }
phpunit:    { stage: test,  needs: [composer], script: vendor/bin/phpunit }
behat:      { stage: test,  script: vendor/bin/behat }
deploy:     { stage: deploy, script: ./deploy.sh }
```

- Un job **sans** `needs` attend que tous les jobs des stages précédents soient finis.
- Un job **avec** `needs` démarre dès que les jobs listés sont finis ; `needs: []` démarre tout de suite.

Ici, `phpunit` démarre à la fin de `composer`, en même temps que `phpstan`. `behat`, sans `needs`, attend
`composer`, `phpstan` et `phpcs`.

## Le chemin critique

Les jobs forment un graphe. La durée du pipeline est celle du **plus long chemin** : `composer` (3 min) →
`phpstan` (2) → `behat` (9) → `deploy` (1), par exemple. Accélérer `phpcs` ne change rien ; découper `behat` en
quatre jobs parallèles fait gagner sept minutes.

## Cache et artefacts

- Le **cache** (`cache: { key: …, paths: [vendor/] }`) garde des fichiers entre pipelines pour aller plus vite.
  Il peut manquer : le job doit fonctionner sans lui.
- Les **artefacts** sont produits par un job et donnés aux suivants du même pipeline, à coup sûr.

## Les tests clignotants

Un test qui passe et échoue sur **le même commit** dépend d'autre chose que du code : l'heure, l'ordre des tests,
un délai réseau, une donnée partagée. Chaque relance « pour voir » apprend à l'équipe à ignorer le rouge. On
regarde l'historique :

- échec sur un commit, succès sur le même commit : **clignotant** ;
- succès, puis échecs à chaque exécution à partir d'un commit : **cassé** par ce commit ;
- échecs, puis succès à nouveau : **réparé**.

Un test clignotant se répare tout de suite, ou part en quarantaine (il tourne, mais n'arrête plus le pipeline)
avec un ticket et une date.
