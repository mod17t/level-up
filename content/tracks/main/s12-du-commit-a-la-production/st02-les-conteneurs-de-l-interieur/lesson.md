## Le pont avec la saison 1

Tu lances `docker compose up` chaque jour. Mais que contient une image, et pourquoi une construction prend-elle
parfois cinq secondes et parfois cinq minutes ? La réponse tient dans les couches et leur cache.

## Image, couche, conteneur

Chaque instruction qui touche aux fichiers (`RUN`, `COPY`, `ADD`) produit une **couche** : les fichiers qu'elle
ajoute ou modifie ; les autres (`ENV`, `WORKDIR`, `CMD`…) n'ajoutent que des métadonnées. L'**image**
est la pile de ces couches, en lecture seule, partagée entre tous les conteneurs qui l'utilisent. Un
**conteneur** est un processus lancé sur cette image, avec une couche inscriptible par-dessus, isolé du reste de
la machine mais sur le même noyau : ce n'est pas une machine virtuelle.

## Le cache

Pour chaque instruction, Docker cherche une couche déjà construite avec :

1. la même couche parente (donc tout ce qui précède est identique) ;
2. la même instruction ;
3. pour `COPY` et `ADD`, le même contenu des fichiers copiés.

Au premier échec, l'instruction est exécutée, et **toutes les suivantes aussi**. Un Dockerfile se range donc du
plus stable au plus changeant : système, dépendances (`composer.json`, `composer.lock`, puis
`composer install`), code en dernier.

## Ce qui entre dans le contexte

`docker build .` envoie le dossier (le **contexte**) au moteur. Le `.dockerignore` en exclut des fichiers : sans
lui, `COPY . .` copie `.git` (qui change à chaque commit), `vendor`, et parfois un `.env` avec des secrets.

## Plusieurs étapes

```dockerfile
FROM composer:2 AS deps
COPY composer.json composer.lock ./
RUN composer install --no-dev --prefer-dist --no-scripts

FROM php:8.3-fpm
COPY --from=deps /app/vendor ./vendor
COPY . .
USER www-data
```

L'image finale ne contient ni Composer ni les fichiers temporaires : elle est plus petite et expose moins
d'outils à un attaquant.
