---
title: Git au quotidien
level: 1
kind: procedural
minutes: 5
summary: Une branche par ticket, des commits ciblés, puis la publication de la branche pour la merge request.
seeAlso: [outillage.docker-compose]
---
## Le cycle d'un ticket

```shell
git switch main && git pull           # partir d'une base à jour
git switch -c ARE-12-classement       # une branche par ticket
# … modifier le code …
git status                            # qu'est-ce qui a changé ?
git add src/Standings.php tests/StandingsTest.php
git commit -m "ARE-12 Calculer le classement d'un tournoi"
git push -u origin ARE-12-classement  # publier la branche, puis ouvrir la merge request
```

## Lire `git status`

- **Changes to be committed** : ce qui partira dans le prochain commit (ajouté avec `git add`).
- **Changes not staged for commit** : fichiers suivis, modifiés, mais pas encore ajoutés.
- **Untracked files** : fichiers que Git ne suit pas encore.

## Les commandes qui détruisent

`git reset --hard` et `git push --force` effacent du travail. Sur une branche partagée, `--force` écrase celui des
autres. Avant de les taper : `git status`, et une question à toi-même.

## À retenir

- Une branche par ticket, nommée d'après lui.
- `git add` choisit ce qui part dans le commit : ajoute des fichiers précis, pas tout le dossier par réflexe.
