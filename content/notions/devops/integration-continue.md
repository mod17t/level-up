---
title: L'intégration continue
level: 3
kind: conceptual
minutes: 7
summary: Chaque push déclenche un pipeline - des étapes, des jobs, des dépendances entre jobs, un cache pour aller vite et des artefacts pour transmettre des fichiers. Un pipeline rapide et fiable est un pipeline qu'on écoute.
seeAlso: [devops.deploiement, tests.premier-test-phpunit]
---
## Le vocabulaire (GitLab CI)

```yaml
stages: [build, test, deploy]

composer:
  stage: build
  script: composer install
  cache: { key: { files: [composer.lock] }, paths: [vendor/] }
  artifacts: { paths: [vendor/], expire_in: 1 hour }

phpunit:
  stage: test
  needs: [composer]
  script: vendor/bin/phpunit
```

- Un **job** exécute un script dans un conteneur neuf ; il échoue si une commande renvoie un code non nul.
- Les **stages** s'enchaînent : un stage commence quand tous les jobs du précédent ont réussi.
- `needs` permet à un job de démarrer dès que ses dépendances sont finies, sans attendre tout le stage :
  le pipeline devient un graphe, et sa durée est celle du plus long chemin.
- Le **cache** accélère (dépendances téléchargées), sans garantie d'être là. Les **artefacts** transmettent les
  fichiers produits d'un job aux suivants, de façon garantie.

## Ce qui fait un bon pipeline

- Rapide : les vérifications les plus rapides et les plus souvent cassées d'abord (style, analyse statique).
- Fiable : un test qui échoue une fois sur dix (« clignotant ») apprend à ignorer le rouge. On le répare ou on le
  met en quarantaine, avec un ticket.
- Reproductible : versions fixées (`composer.lock`, image avec un numéro de version), aucune dépendance à l'état
  du poste.
