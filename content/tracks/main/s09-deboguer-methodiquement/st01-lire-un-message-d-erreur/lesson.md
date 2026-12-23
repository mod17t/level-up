## Le pont avec la saison 8

Tu as écrit des structures de données qui ne pardonnent pas : un lien oublié, une borne de travers, et tout casse.
Les bugs font partie du métier, y compris chez les meilleurs. Ce qui les distingue, c'est la **méthode** : ils ne
devinent pas, ils lisent, reproduisent, isolent et vérifient. Cette saison, tu apprends cette méthode, en commençant
par le plus simple et le plus négligé : lire le message d'erreur jusqu'au bout.

## L'anatomie d'une erreur

```
PHP Fatal error:  Uncaught DivisionByZeroError: Division by zero in /app/src/TeamStats.php:15
Stack trace:
#0 /app/src/TeamStats.php(22): TeamStats->goalsPerMatch()
#1 /app/src/Report/NightlyReport.php(31): TeamStats->bestAttack()
#2 /app/bin/nightly.php(12): NightlyReport->run()
#3 {main}
```

- **Le type et le message** : `DivisionByZeroError`, une division par zéro.
- **L'endroit** : `TeamStats.php`, ligne 15.
- **La trace** : `nightly.php` a appelé `run`, qui a appelé `bestAttack` (ligne 31), qui a appelé `goalsPerMatch`
  (ligne 22), où la division a échoué. Elle se lit de bas en haut pour suivre l'histoire, de haut en bas pour
  partir de l'erreur.

## De l'erreur à la cause

Ligne 15, on divise par `count($matches)`. Zéro match : une équipe inscrite qui n'a pas encore joué. L'erreur est à
la ligne 15, mais la question à se poser est : **quelle valeur n'aurait pas dû arriver là, et d'où vient-elle ?**
Parfois c'est la ligne 15 qui doit traiter le cas ; parfois c'est l'appelant qui n'aurait jamais dû passer cette
valeur.

## Les avertissements comptent

```
Warning: Undefined array key "Ours" in /app/src/TeamStats.php on line 12
Fatal error: Uncaught TypeError: array_column(): Argument #1 ($array) must be of type array, null given
```

L'avertissement n'arrête rien : la clé absente devient `null`, et l'erreur fatale arrive une ligne plus loin. Lire
seulement la dernière ligne mène à la mauvaise conclusion. En développement, configure PHP pour afficher tous les
avertissements, et traite-les comme des erreurs.

## Une discipline

Avant de toucher au code : lire le message **en entier**, noter le type, l'endroit et la première ligne de ton code
dans la trace, et formuler en une phrase ce qui s'est passé. Cette phrase sera le début de ton rapport de bug.
