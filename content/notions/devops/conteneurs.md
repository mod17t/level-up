---
title: Les conteneurs de l'intérieur
level: 3
kind: conceptual
minutes: 7
summary: Une image est une pile de couches en lecture seule, construite instruction par instruction avec un cache ; un conteneur est un processus isolé qui tourne dessus. L'ordre du Dockerfile décide de la vitesse des constructions.
seeAlso: [outillage.docker-compose, devops.compose]
---
## Image, couche, conteneur

- Chaque instruction d'un Dockerfile (`RUN`, `COPY`…) produit une **couche** : les fichiers ajoutés ou modifiés.
- L'**image** est la pile de ces couches, en lecture seule.
- Un **conteneur** est un processus lancé sur l'image, avec une fine couche inscriptible par-dessus, isolé
  (système de fichiers, réseau, processus visibles) mais qui partage le noyau de la machine. Ce n'est pas une
  machine virtuelle.

## Le cache de construction

Docker réutilise une couche si l'instruction est identique **et** si tout ce qui la précède l'est aussi. Pour un
`COPY`, il compare aussi le contenu des fichiers copiés. Dès qu'une couche change, toutes les suivantes sont
reconstruites. D'où l'ordre :

```dockerfile
FROM php:8.3-fpm
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer   # l'image php n'embarque pas Composer
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts     # en cache tant que les dépendances ne changent pas
COPY . .                                       # le code change souvent : en dernier
```

Un `.dockerignore` (`.git`, `vendor`, `node_modules`, `.env`) évite d'envoyer des fichiers inutiles ou secrets.

## Construction en plusieurs étapes

Une étape `AS build` installe les outils (Composer, Node) et produit le résultat ; l'étape finale ne copie que ce
résultat (`COPY --from=build`). L'image finale est petite et sans outils de construction.

## Le processus principal

Le processus lancé par `CMD` est le PID 1 du conteneur : il reçoit le signal d'arrêt (`SIGTERM`) et doit
terminer proprement. Le conteneur vit tant qu'il vit. On fait tourner le processus sous un utilisateur non
`root` (`USER www-data`).
