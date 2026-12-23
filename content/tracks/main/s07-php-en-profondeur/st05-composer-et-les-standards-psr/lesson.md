## Le pont avec l'étape précédente

Jusqu'ici, chaque challenge chargeait ses classes à la main avec `require`. Dans une application moderne, il
n'y a pas un seul `require` de classe : c'est Composer qui charge tout, et qui installe les bibliothèques des
autres. Autant savoir exactement ce qu'il fait.

## Deux fichiers, deux rôles

```json
{
    "require": { "php": "^8.3", "monolog/monolog": "^3.5" },
    "require-dev": { "phpunit/phpunit": "^11.0", "phpstan/phpstan": "^2.0" },
    "autoload": { "psr-4": { "Flotto\\": "src/" } },
    "autoload-dev": { "psr-4": { "Flotto\\Tests\\": "tests/" } }
}
```

- `composer.json` dit ce que le projet **accepte** : « Monolog 3.5 ou plus, mais pas 4 ».
- `composer.lock` dit ce qui est **installé**, au correctif près, avec une empreinte de chaque paquet. Pour une
  application, **il se committe** : toute l'équipe, la CI et la production ont exactement les mêmes versions.
- `composer install` lit le lock et installe exactement ça. C'est ce qu'on lance en CI et en déploiement, avec
  `--no-dev` en production.
- `composer update` ignore le lock, prend les dernières versions permises, et réécrit le lock. C'est un changement
  de code : il se fait sur une branche, passe la CI et la revue.

## Les contraintes de version

Les paquets suivent SemVer : `MAJEUR.MINEUR.CORRECTIF`. Un changement **majeur** peut casser ton code ; mineur et
correctif, non (en principe).

| Contrainte | Versions acceptées |
|---|---|
| `1.4.2` | exactement 1.4.2 |
| `^1.4` | de 1.4.0 inclus à 2.0.0 exclu |
| `^1.4.2` | de 1.4.2 inclus à 2.0.0 exclu |
| `^0.4` | de 0.4.0 à 0.5.0 exclu : avant 1.0, chaque mineure peut casser |
| `^0.0.3` | de 0.0.3 à 0.0.4 exclu |
| `~1.4` | de 1.4.0 à 2.0.0 exclu |
| `~1.4.2` | de 1.4.2 à 1.5.0 exclu |
| `1.4.*` | de 1.4.0 à 1.5.0 exclu |

`^` est le choix par défaut : il accepte tout ce qui est censé rester compatible.

## L'autoload PSR-4

Quand le code utilise une classe inconnue, PHP appelle l'autoloader de Composer. La règle PSR-4 :

1. trouver le **plus long** préfixe d'espace de noms déclaré qui commence le nom de la classe ;
2. retirer ce préfixe ;
3. remplacer les `\` restants par des `/`, ajouter `.php`, et coller le tout au dossier du préfixe.

`Flotto\Tests\Fleet\VehicleTest` correspond aux deux préfixes ; le plus long, `Flotto\Tests\`, gagne :
`tests/Fleet/VehicleTest.php`.

## Les PSR

Le PHP-FIG publie des standards que suivent les grands frameworks : PSR-4 (autoload), PSR-12 et PER (style),
PSR-3 (journalisation), PSR-7 et PSR-15 (HTTP), PSR-11 (conteneur), PSR-20 (horloge !). Une classe qui reçoit un
`Psr\Log\LoggerInterface` marche avec Monolog comme avec n'importe quel autre journal : c'est l'injection de
dépendances de la saison 6, à l'échelle de l'écosystème.
