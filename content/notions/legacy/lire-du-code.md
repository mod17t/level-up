---
title: Lire et tracer du code
level: 1
kind: procedural
minutes: 4
summary: Exécuter le code « à la main », variable par variable, pour savoir ce qu'il fait vraiment.
seeAlso: [php.syntaxe-moderne]
---
## Pourquoi

Un développeur passe bien plus de temps à lire du code qu'à en écrire. Lire, ce n'est pas survoler : c'est savoir
prédire ce que le code fera sur une entrée donnée.

## La méthode : un tableau de trace

Pour chaque tour de boucle, note la valeur de chaque variable **après** la ligne exécutée.

```php
$best = 0; $streak = 0;
foreach (['V', 'V', 'D', 'V'] as $r) {
    $streak = $r === 'V' ? $streak + 1 : 0;
    $best = max($best, $streak);
}
```

| tour | `$r` | `$streak` | `$best` |
|---|---|---|---|
| 1 | V | 1 | 1 |
| 2 | V | 2 | 2 |
| 3 | D | 0 | 2 |
| 4 | V | 1 | 2 |

## Les questions à se poser

- Que vaut chaque variable **avant** la boucle ?
- Que se passe-t-il avec une liste **vide** ? avec **un seul** élément ?
- Le nom de la fonction dit-il la vérité ? (Souvent, non.)

## À retenir

- Prédire avant d'exécuter : c'est ainsi qu'on repère les bugs en lisant.
- Les cas limites (vide, un seul, égalités) sont là où le code ment.
