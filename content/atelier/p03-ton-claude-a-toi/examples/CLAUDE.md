# Le Pendu

Jeu du pendu en PHP 8.4, joué dans le terminal.

## Commandes

- Lancer : `php bin/pendu.php`
- Tests : `vendor/bin/phpunit`
- Analyse : `vendor/bin/phpstan analyse src`

## Architecture

- `src/Game.php` : l'état de la partie (mot, lettres proposées, vies). Aucune entrée-sortie.
- `src/Console.php` : l'affichage et la saisie.
- `data/mots.txt` : un mot par ligne, en minuscules, sans accent.

## Conventions

- `declare(strict_types=1);` dans chaque fichier, classes `final` par défaut.
- Une fonctionnalité = un test d'abord, puis le code.
- Messages du jeu en français ; noms de variables en anglais.
